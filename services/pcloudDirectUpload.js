const axios = require('axios');
const FormData = require('form-data');
const storage = require('./webdavStorage');
const settingsGlobal = require('./settingsGlobal');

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

    const dc = String(process.env.PCLOUD_DATACENTER || process.env.PCLOUD_API_REGION || '')
        .trim()
        .toUpperCase();
    if (dc === 'EU' || dc === 'EAPI' || dc === 'EUROPE') {
        return 'https://eapi.pcloud.com';
    }
    if (dc === 'US' || dc === 'API') {
        return 'https://api.pcloud.com';
    }

    const server = String(process.env.STORAGE_SERVER || '').toLowerCase();
    if (/ewebdav\.pcloud\.com/.test(server) || /eapi\.pcloud\.com/.test(server)) {
        return 'https://eapi.pcloud.com';
    }
    return 'https://api.pcloud.com';
}

function pcloudAuthFailureHint(apiBase, data, httpStatus) {
    const server = String(process.env.STORAGE_SERVER || '').toLowerCase();
    const hints = [];
    const pcloudErr = String((data && (data.error || data.errormsg)) || '').trim();

    if (/ewebdav\.pcloud\.com|eapi\.pcloud\.com/.test(server) && /api\.pcloud\.com/.test(apiBase)) {
        hints.push('Cuenta EU (ewebdav): en Render defina PCLOUD_API_URL=https://eapi.pcloud.com o PCLOUD_DATACENTER=EU.');
    }
    if (/^https:\/\/webdav\.pcloud\.com/.test(server) && /eapi\.pcloud\.com/.test(apiBase)) {
        hints.push('STORAGE_SERVER es US (webdav) pero la API usada es EU; unifique región.');
    }
    if (!process.env.PCLOUD_API_URL) {
        hints.push(
            'Subida directa usa la API HTTP (no WebDAV). Si WebDAV funciona pero directa no, casi siempre es región API: PCLOUD_API_URL=https://api.pcloud.com o https://eapi.pcloud.com.'
        );
    }
    if (httpStatus === 403 || /captcha|rate|limit/i.test(pcloudErr)) {
        hints.push('pCloud puede estar limitando peticiones desde la IP de Render; reintente o revise el mensaje exacto de pCloud.');
    }
    if (data && Number(data.result) === 2000) {
        hints.push('result 2000: usuario/contraseña incorrectos o cuenta no válida para esa región de API (US vs EU).');
    }
    if (data && Number(data.result) === 1022) {
        hints.push(
            'result 1022: pCloud exige código de verificación (correo). Defina PCLOUD_AUTH en Render (token) o PCLOUD_LOGIN_CODE una vez. Genere token: node scripts/pcloud-get-auth.js'
        );
    }

    return hints.length ? hints.join(' ') : undefined;
}

function getStaticPcloudAuth() {
    return String(process.env.PCLOUD_AUTH || process.env.PCLOUD_API_AUTH || '').trim() || null;
}

async function validatePcloudAuthToken(auth) {
    const base = getPcloudApiBase();
    const res = await axios.get(`${base}/userinfo`, {
        params: { auth },
        timeout: 35000,
        validateStatus: () => true,
    });
    const data = res.data || {};
    return data.result === 0;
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

    const staticAuth = getStaticPcloudAuth();
    if (staticAuth) {
        try {
            const valid = await validatePcloudAuthToken(staticAuth);
            if (valid) {
                pcloudAuthCache = { auth: staticAuth, at: now };
                return staticAuth;
            }
        } catch (e) {
            const err = new Error(
                `No se pudo validar PCLOUD_AUTH: ${e.message || 'error'}. Ejecute node scripts/pcloud-get-auth.js`
            );
            err.code = 'STORAGE_AUTH';
            err.api_base = getPcloudApiBase();
            throw err;
        }
        const err = new Error(
            'PCLOUD_AUTH expiró o no es válido. Genere uno nuevo: node scripts/pcloud-get-auth.js'
        );
        err.code = 'STORAGE_AUTH';
        err.api_base = getPcloudApiBase();
        err.hint = 'Agregue el token en Render como variable PCLOUD_AUTH (sin comillas).';
        throw err;
    }

    const base = getPcloudApiBase();
    const { username, password } = getStorageCredentials();
    const loginCode = String(process.env.PCLOUD_LOGIN_CODE || '').trim();
    const params = {
        username,
        password,
        getauth: 1,
        logout: 0,
        device: String(process.env.PCLOUD_DEVICE || 'SYGMA-XELASOL-Server').trim(),
    };
    if (loginCode) {
        params.code = loginCode;
    }

    let res;
    try {
        res = await axios.get(`${base}/userinfo`, {
            params,
            timeout: 45000,
            validateStatus: () => true,
        });
    } catch (networkErr) {
        const err = new Error(
            `No se alcanzó la API pCloud en ${base}: ${networkErr.message || 'error de red'}`
        );
        err.code = 'STORAGE_UNAVAILABLE';
        err.api_base = base;
        err.hint =
            'Revise salida a Internet desde Render, firewall y que PCLOUD_API_URL no tenga typo.';
        throw err;
    }

    const data = res.data || {};
    if (data.result !== 0 || !data.auth) {
        const pcloudErr = data.error || data.errormsg || 'No se pudo autenticar en la API de pCloud';
        const err = new Error(`${pcloudErr} (API ${base}, HTTP ${res.status}, result ${data.result})`);
        err.code = res.status === 401 ? 'STORAGE_AUTH' : 'STORAGE_UNAVAILABLE';
        err.api_base = base;
        err.pcloud_result = data.result;
        err.http_status = res.status;
        const hint = pcloudAuthFailureHint(base, data, res.status);
        if (hint) err.hint = hint;
        throw err;
    }

    pcloudAuthCache = { auth: String(data.auth), at: now };
    return pcloudAuthCache.auth;
}

function resetPcloudAuthCache() {
    pcloudAuthCache = { auth: null, at: 0 };
}

/** GET /storage/health/directa — misma ruta que direct-upload-init + uploadfile pCloud (sin TOKEN de app). */
async function probeDirectUploadHealth() {
    const checks = [];
    const tested_at = new Date().toISOString();
    const apiBase = getPcloudApiBase();

    try {
        getStorageCredentials();
        checks.push({
            name: 'config',
            ok: true,
            detail: `${apiBase} (user ${String(process.env.STORAGE_USER || '').slice(0, 3)}***)`,
        });
    } catch (err) {
        checks.push({ name: 'config', ok: false, detail: err.message || 'STORAGE_CONFIG' });
        return {
            ok: false,
            mode: 'directa',
            description: 'Subida directa cliente → API pCloud (/storage/direct-upload-init)',
            api_base: apiBase,
            checks,
            tested_at,
        };
    }

    let settingValor = '';
    let settingOk = null;
    try {
        settingValor = await settingsGlobal.readSettingValor('', settingsGlobal.OPCION_SUBIDA_FOTOS_DIRECTA);
        const enabled = String(settingValor || 'NO').toUpperCase() === 'SI';
        settingOk = enabled;
        checks.push({
            name: 'setting_subida_directa',
            ok: enabled,
            detail: String(settingValor || 'NO').toUpperCase() || 'NO',
        });
    } catch (err) {
        settingOk = null;
        checks.push({
            name: 'setting_subida_directa',
            ok: false,
            detail: `no consultable: ${err.message || 'error'}`,
        });
    }

    const probeName = `_xelasol_health_direct_${Date.now()}.txt`;
    let remotePath = null;

    try {
        resetPcloudAuthCache();
        const session = await createDirectUploadSession({
            filename: probeName,
            folder: storage.DEFAULT_FOLDER,
            overwrite: true,
        });
        checks.push({ name: 'direct_upload_init', ok: true, detail: session.path });

        const params = new URLSearchParams();
        params.set('auth', session.auth);
        params.set('path', session.path);
        params.set('overwrite', session.overwrite ? '1' : '0');
        const uploadUrl = `${session.upload_url}?${params.toString()}`;

        const fd = new FormData();
        fd.append('filename', probeName);
        fd.append('file', Buffer.from('xelasol-direct-health', 'utf8'), {
            filename: probeName,
            contentType: 'text/plain',
        });

        const upResp = await axios.post(uploadUrl, fd, {
            headers: fd.getHeaders(),
            timeout: 120000,
            maxBodyLength: Infinity,
            validateStatus: () => true,
        });
        const body = upResp.data || {};
        const uploadOk = Number(body.result) === 0;
        if (!uploadOk) {
            const msg = body.error || body.errormsg || `HTTP ${upResp.status}`;
            checks.push({ name: 'pcloud_uploadfile', ok: false, detail: msg });
            return {
                ok: false,
                mode: 'directa',
                description: 'Subida directa cliente → API pCloud (/storage/direct-upload-init)',
                api_base: apiBase,
                upload_url: session.upload_url,
                subida_directa_activa: settingOk,
                setting_valor: settingValor || null,
                checks,
                tested_at,
            };
        }

        remotePath = session.path;
        checks.push({ name: 'pcloud_uploadfile', ok: true, detail: remotePath });

        let probeRemoved = false;
        try {
            await storage.deleteFile({ remote_path: remotePath });
            probeRemoved = true;
            checks.push({ name: 'cleanup', ok: true, detail: 'archivo de prueba eliminado' });
        } catch (cleanupErr) {
            checks.push({
                name: 'cleanup',
                ok: false,
                detail: cleanupErr.code || cleanupErr.message || 'no se pudo borrar',
            });
        }

        const coreOk = checks
            .filter((c) => ['config', 'direct_upload_init', 'pcloud_uploadfile'].includes(c.name))
            .every((c) => c.ok);

        return {
            ok: coreOk,
            mode: 'directa',
            description: 'Subida directa cliente → API pCloud (/storage/direct-upload-init)',
            api_base: apiBase,
            upload_url: session.upload_url,
            subida_directa_activa: settingOk,
            setting_valor: settingValor || null,
            probe_file: probeRemoved ? null : remotePath,
            probe_removed: probeRemoved,
            checks,
            tested_at,
        };
    } catch (err) {
        if (remotePath) {
            try {
                await storage.deleteFile({ remote_path: remotePath });
            } catch (e) {
                /* ignore */
            }
        }
        checks.push({
            name: 'pcloud_direct',
            ok: false,
            detail: err.code || err.message || 'error',
        });
        if (err.api_base) {
            checks.push({ name: 'api_base', ok: false, detail: err.api_base });
        }
        if (err.pcloud_result != null) {
            checks.push({ name: 'pcloud_result', ok: false, detail: String(err.pcloud_result) });
        }
        return {
            ok: false,
            mode: 'directa',
            description: 'Subida directa cliente → API pCloud (/storage/direct-upload-init)',
            api_base: err.api_base || apiBase,
            hint: err.hint || null,
            error_code: err.code || null,
            subida_directa_activa: settingOk,
            setting_valor: settingValor || null,
            checks,
            tested_at,
        };
    }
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
    probeDirectUploadHealth,
};