const axios = require('axios');
const storage = require('./webdavStorage');

const DIRECT_UPLOAD_CLIENT_TTL_MS = 7 * 60 * 1000;
const PCLOUD_AUTH_CACHE_MS = 25 * 60 * 1000;

let pcloudAuthCache = { auth: null, at: 0 };

function getStorageCredentials() {
    const username = String(process.env.STORAGE_USER || '').trim();
    const password = String(process.env.STORAGE_PASS || '').trim();
    if (!username || !password) {
        const err = new Error('Credenciales de almacenamiento no configuradas (STORAGE_USER, STORAGE_PASS)');
        err.code = 'STORAGE_CONFIG';
        throw err;
    }
    return { username, password };
}

function getPcloudApiBase() {
    const fromEnv = String(process.env.PCLOUD_API_URL || '').trim().replace(/\/+$/, '');
    if (fromEnv) return fromEnv;

    const server = String(process.env.STORAGE_SERVER || '').toLowerCase();
    if (/ewebdav\.pcloud\.com/.test(server) || /eapi\.pcloud\.com/.test(server)) {
        return 'https://eapi.pcloud.com';
    }
    return 'https://api.pcloud.com';
}

function resolveRemoteUploadPath({ filename, folder, remote_path }) {
    if (remote_path) {
        return storage.sanitizeRemotePath(remote_path);
    }
    const safeFolder = storage.sanitizeRemotePath(folder || storage.DEFAULT_FOLDER);
    const safeName = String(filename || '')
        .replace(/[/\\]/g, '_')
        .replace(/\s+/g, '_')
        .trim();
    if (!safeName) {
        const err = new Error('Nombre de archivo invalido');
        err.code = 'INVALID_FILENAME';
        throw err;
    }
    return `${safeFolder}/${safeName}`;
}

function assertAllowedUploadPath(remotePath) {
    const safe = storage.sanitizeRemotePath(remotePath);
    const lastSlash = safe.lastIndexOf('/');
    const dir = lastSlash > 0 ? safe.substring(0, lastSlash) : '';
    const allowedRoots = ['/XELASOL', '/OFERTAS', storage.DEFAULT_FOLDER];
    const extra = String(process.env.STORAGE_TRUST_FOLDERS || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    const roots = new Set([...allowedRoots, ...extra].map((p) => storage.sanitizeRemotePath(p)));
    const safeDir = storage.sanitizeRemotePath(dir);
    if (!roots.has(safeDir)) {
        const err = new Error('Ruta de subida no permitida para modo directo');
        err.code = 'INVALID_PATH';
        throw err;
    }
    return safe;
}

async function fetchPcloudAuth() {
    const now = Date.now();
    if (pcloudAuthCache.auth && now - pcloudAuthCache.at < PCLOUD_AUTH_CACHE_MS) {
        return pcloudAuthCache.auth;
    }

    const base = getPcloudApiBase();
    const { username, password } = getStorageCredentials();
    const res = await axios.get(`${base}/userinfo`, {
        params: {
            username,
            password,
            getauth: 1,
            logout: 0,
        },
        timeout: 35000,
        validateStatus: () => true,
    });

    const data = res.data || {};
    if (data.result !== 0 || !data.auth) {
        const err = new Error(data.error || 'No se pudo autenticar en la API de pCloud');
        err.code = res.status === 401 ? 'STORAGE_AUTH' : 'STORAGE_UNAVAILABLE';
        throw err;
    }

    pcloudAuthCache = { auth: String(data.auth), at: now };
    return pcloudAuthCache.auth;
}

function resetPcloudAuthCache() {
    pcloudAuthCache = { auth: null, at: 0 };
}

async function createDirectUploadSession({ filename, folder, remote_path, overwrite = true }) {
    const targetPath = assertAllowedUploadPath(resolveRemoteUploadPath({ filename, folder, remote_path }));
    const auth = await fetchPcloudAuth();
    const doOverwrite = storage.parseOverwriteFlag(overwrite);
    const expiresAt = new Date(Date.now() + DIRECT_UPLOAD_CLIENT_TTL_MS);

    return {
        mode: 'pcloud_api',
        upload_url: `${getPcloudApiBase()}/uploadfile`,
        auth,
        path: targetPath,
        overwrite: doOverwrite,
        filename: targetPath.split('/').pop() || filename,
        expires_at: expiresAt.toISOString(),
        expires_in_sec: Math.round(DIRECT_UPLOAD_CLIENT_TTL_MS / 1000),
        note: 'Suba el archivo directo a pCloud desde el navegador; el token de auth caduca a los 7 minutos para uso en pruebas.',
    };
}

module.exports = {
    DIRECT_UPLOAD_CLIENT_TTL_MS,
    getPcloudApiBase,
    createDirectUploadSession,
    resetPcloudAuthCache,
    fetchPcloudAuth,
};