'use strict';

/**
 * Obtiene PCLOUD_AUTH vía OAuth 2.0 (sin codigo por correo del login password).
 *
 * 1) Cree una app en https://my.pcloud.com (o https://e.pcloud.com si cuenta EU):
 *    Perfil → API / My apps → cree app con redirect URI exacta:
 *    http://127.0.0.1:3847/
 * 2) En .env:
 *    PCLOUD_CLIENT_ID=...
 *    PCLOUD_CLIENT_SECRET=...
 *    PCLOUD_OAUTH_REDIRECT_URI=http://127.0.0.1:3847/   (opcional, ese es el default)
 *    PCLOUD_OAUTH_HOST=https://my.pcloud.com             (EU: https://e.pcloud.com)
 * 3) node scripts/pcloud-oauth-auth.js
 *    Se abre el flujo en el navegador; al autorizar, imprime PCLOUD_AUTH=...
 */

const http = require('http');
const path = require('path');
const { exec } = require('child_process');
const axios = require('axios');

try {
    process.loadEnvFile(path.join(__dirname, '..', '.env'));
} catch (e) {
    /* ignore */
}

const REDIRECT_URI = String(process.env.PCLOUD_OAUTH_REDIRECT_URI || 'http://127.0.0.1:3847/').trim();
const OAUTH_HOST = String(process.env.PCLOUD_OAUTH_HOST || 'https://my.pcloud.com').trim().replace(/\/+$/, '');
const CLIENT_ID = String(process.env.PCLOUD_CLIENT_ID || '').trim();
const CLIENT_SECRET = String(process.env.PCLOUD_CLIENT_SECRET || '').trim();
const PORT = Number(new URL(REDIRECT_URI).port || 3847);
const STATE = `sygma_${Date.now()}`;

function openBrowser(url) {
    const cmd = process.platform === 'win32'
        ? `start "" "${url}"`
        : process.platform === 'darwin'
            ? `open "${url}"`
            : `xdg-open "${url}"`;
    exec(cmd, () => {});
}

function parseRedirectQuery(urlStr) {
    try {
        const u = new URL(urlStr);
        const q = u.searchParams;
        return {
            code: q.get('code') || '',
            state: q.get('state') || '',
            locationid: q.get('locationid') || '',
            hostname: q.get('hostname') || '',
        };
    } catch (e) {
        return { code: '', state: '', locationid: '', hostname: '' };
    }
}

function apiBaseFromHostname(hostname) {
    const h = String(hostname || '').trim().toLowerCase();
    if (h === 'eapi.pcloud.com') return 'https://eapi.pcloud.com';
    if (h === 'api.pcloud.com') return 'https://api.pcloud.com';
    return String(process.env.PCLOUD_API_URL || 'https://api.pcloud.com').trim().replace(/\/+$/, '');
}

async function exchangeCode(code, apiBase) {
    const res = await axios.get(`${apiBase}/oauth2_token`, {
        params: {
            client_id: CLIENT_ID,
            client_secret: CLIENT_SECRET,
            code,
        },
        timeout: 60000,
        validateStatus: () => true,
    });
    return res.data || {};
}

function writeOkPage(res, message) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<html><body style="font-family:sans-serif;padding:2rem"><h2>${message}</h2><p>Puede cerrar esta ventana y volver a la consola.</p></body></html>`);
}

async function main() {
    if (!CLIENT_ID || !CLIENT_SECRET) {
        console.error('Faltan PCLOUD_CLIENT_ID y PCLOUD_CLIENT_SECRET en .env');
        console.error('Cree una app OAuth en pCloud con redirect:', REDIRECT_URI);
        process.exit(1);
    }

    const authorizeUrl =
        `${OAUTH_HOST}/oauth2/authorize?client_id=${encodeURIComponent(CLIENT_ID)}`
        + `&response_type=code&redirect_uri=${encodeURIComponent(REDIRECT_URI)}`
        + `&state=${encodeURIComponent(STATE)}`;

    console.log('Abra esta URL (o espere que se abra el navegador):\n');
    console.log(authorizeUrl);
    console.log('\nEsperando autorizacion en', REDIRECT_URI, '...\n');

    const server = http.createServer(async (req, res) => {
        const fullUrl = `${REDIRECT_URI.replace(/\/$/, '')}${req.url}`;
        const { code, state, hostname } = parseRedirectQuery(fullUrl);

        if (!req.url || req.url.indexOf('?') < 0) {
            writeOkPage(res, 'Redireccion recibida');
            return;
        }

        if (state && state !== STATE) {
            writeOkPage(res, 'State no coincide');
            res.destroy();
            server.close();
            console.error('STATE invalido en redirect');
            process.exit(1);
        }

        if (!code) {
            writeOkPage(res, 'Sin codigo en la URL');
            return;
        }

        const apiBase = apiBaseFromHostname(hostname);
        writeOkPage(res, 'Autorizado. Token en consola.');

        try {
            const data = await exchangeCode(code, apiBase);
            server.close();

            if (data.result !== 0 || !data.access_token) {
                console.error('oauth2_token fallo:', data);
                process.exit(1);
            }

            console.log('\nOK. Variables para .env y Render:\n');
            console.log(`PCLOUD_AUTH=${data.access_token}`);
            console.log(`PCLOUD_API_URL=${apiBase}`);
            console.log('\nUsuario uid:', data.uid);
            console.log('Pruebe: GET /storage/health/directa');
            process.exit(0);
        } catch (err) {
            console.error('Error al canjear codigo:', err.message || err);
            process.exit(1);
        }
    });

    server.listen(PORT, '127.0.0.1', () => {
        openBrowser(authorizeUrl);
    });
}

main().catch((e) => {
    console.error('ERROR', e.message || e);
    process.exit(1);
});