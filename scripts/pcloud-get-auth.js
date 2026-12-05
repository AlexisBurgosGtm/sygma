'use strict';

/**
 * Obtiene token auth de pCloud para subida directa (PCLOUD_AUTH en Render).
 * Uso: node scripts/pcloud-get-auth.js [codigo-del-correo]
 *
 * Si no llega el correo (1022), use OAuth en su lugar:
 *   node scripts/pcloud-oauth-auth.js
 * (requiere PCLOUD_CLIENT_ID / PCLOUD_CLIENT_SECRET de una app en my.pcloud.com)
 */

const path = require('path');
const readline = require('readline');
const axios = require('axios');

try {
    process.loadEnvFile(path.join(__dirname, '..', '.env'));
} catch (e) {
    /* ignore */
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

function askCode() {
    return new Promise((resolve) => {
        const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
        rl.question('Codigo que envio pCloud por correo: ', (answer) => {
            rl.close();
            resolve(String(answer || '').trim());
        });
    });
}

async function login(code) {
    const base = getPcloudApiBase();
    const username = String(process.env.STORAGE_USER || '').trim();
    const password = String(process.env.STORAGE_PASS || '').trim();
    if (!username || !password) {
        throw new Error('Faltan STORAGE_USER y STORAGE_PASS en .env');
    }

    const params = {
        username,
        password,
        getauth: 1,
        logout: 1,
        device: String(process.env.PCLOUD_DEVICE || 'SYGMA-XELASOL-Server').trim(),
    };
    if (code) params.code = code;

    const res = await axios.get(`${base}/userinfo`, {
        params,
        timeout: 60000,
        validateStatus: () => true,
    });
    const data = res.data || {};
    return { base, data, httpStatus: res.status };
}

async function main() {
    let code = process.argv[2] ? String(process.argv[2]).trim() : '';

    let { base, data } = await login(code);

    if (Number(data.result) === 1022 && !code) {
        console.log('pCloud pide codigo (result 1022). Revise correo y spam.');
        console.log('Si no llega, use OAuth: node scripts/pcloud-oauth-auth.js');
        code = await askCode();
        if (!code) {
            console.error('Sin codigo. Pruebe OAuth o ponga SUBIDA FOTOS DIRECTA/NORMAL = NO (solo WebDAV).');
            process.exit(1);
        }
        ({ base, data } = await login(code));
    }

    if (data.result !== 0 || !data.auth) {
        console.error('FALLO', {
            api: base,
            result: data.result,
            error: data.error || data.errormsg,
        });
        process.exit(1);
    }

    console.log('\nOK. Agregue esto en Render (Environment) y opcionalmente en .env local:\n');
    console.log(`PCLOUD_AUTH=${data.auth}`);
    console.log(`\nAPI usada: ${base}`);
    console.log('Usuario:', data.email || process.env.STORAGE_USER);
    console.log('\nLuego pruebe: GET /storage/health/directa');
}

main().catch((e) => {
    console.error('ERROR', e.message || e);
    process.exit(1);
});