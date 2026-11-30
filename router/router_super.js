'use strict';

const express = require('express');
const router = express.Router();
const execute = require('../connection');
const superUser = require('../services/superUser');
const presence = require('../services/presence');
const jsonDocBackup = require('../services/documentosJsonBackup');
const settingsGlobal = require('../services/settingsGlobal');
const storage = require('../services/webdavStorage');

const PROCESS_STARTED = Date.now();

function sqlNum(v) {
    if (v == null || v === '') return 0;
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'bigint') return Number(v);
    if (typeof v === 'object') {
        if (typeof v.valueOf === 'function') {
            const inner = v.valueOf();
            if (typeof inner === 'number' && Number.isFinite(inner)) return inner;
        }
        const asText = String(v.toString ? v.toString() : v).replace(/\s/g, '').replace(',', '.');
        const n = parseFloat(asText);
        return Number.isFinite(n) ? n : 0;
    }
    const n = parseFloat(String(v).replace(',', '.'));
    return Number.isFinite(n) ? n : 0;
}

function pagesToMb(pages) {
    return Number(((sqlNum(pages) * 8) / 1024).toFixed(2));
}

function labelToMb(label) {
    const s = String(label == null ? '' : label).trim();
    if (!s) return 0;
    const n = parseFloat(s.replace(/,/g, '').replace(/[^\d.-]/g, ''));
    if (!Number.isFinite(n)) return 0;
    if (/\btb\b/i.test(s)) return Number((n * 1024 * 1024).toFixed(2));
    if (/\bgb\b/i.test(s)) return Number((n * 1024).toFixed(2));
    if (/\bkb\b/i.test(s)) return Number((n / 1024).toFixed(2));
    return Number(n.toFixed(2));
}

async function readFromDatabaseFiles(token) {
    const qry = `
        SELECT
            DB_NAME() AS DB_NAME,
            type_desc AS FILE_TYPE_DESC,
            CAST(size AS BIGINT) AS SIZE_PAGES,
            CAST(ISNULL(FILEPROPERTY(name, 'SpaceUsed'), 0) AS BIGINT) AS USED_PAGES
        FROM sys.database_files
    `;
    const data = await execute.get_data_qry(qry, token);
    const files = (data && data.recordset) ? data.recordset : [];
    if (!files.length) return null;

    let totalPages = 0;
    let usedPages = 0;
    files.forEach((f) => {
        totalPages += sqlNum(f.SIZE_PAGES);
        usedPages += sqlNum(f.USED_PAGES);
    });

    return {
        db_name: (files[0] && files[0].DB_NAME) || '',
        total_mb: pagesToMb(totalPages),
        used_mb: pagesToMb(usedPages),
    };
}

async function readFromSpaceused(token) {
    const data = await execute.get_data_qry('EXEC sp_spaceused', token);
    const row = data && data.recordset && data.recordset[0];
    if (!row) return null;

    const total = labelToMb(row.database_size || row.DATABASE_SIZE);
    const unallocated = labelToMb(row['unallocated space'] || row.unallocated_space || row.UNALLOCATED_SPACE);
    if (!(total > 0)) return null;

    return {
        db_name: row.database_name || row.DATABASE_NAME || '',
        total_mb: total,
        used_mb: Number(Math.max(0, total - unallocated).toFixed(2)),
    };
}

router.post('/db-size', async (req, res) => {
    if (!superUser.requireSuper(req, res)) return;

    const token = req.body && req.body.token;
    let filesInfo = null;
    let spaceInfo = null;

    try {
        filesInfo = await readFromDatabaseFiles(token);
    } catch (err) {
        console.error('[super/db-size] database_files', err && err.message ? err.message : err);
    }

    try {
        spaceInfo = await readFromSpaceused(token);
    } catch (err) {
        console.error('[super/db-size] sp_spaceused', err && err.message ? err.message : err);
    }

    if (!filesInfo && !spaceInfo) {
        return res.send({ ok: false, error: 'No se pudo leer el espacio de la base de datos' });
    }

    const total = Math.max(
        filesInfo ? sqlNum(filesInfo.total_mb) : 0,
        spaceInfo ? sqlNum(spaceInfo.total_mb) : 0
    );
    const used = filesInfo && filesInfo.used_mb > 0
        ? sqlNum(filesInfo.used_mb)
        : (spaceInfo ? sqlNum(spaceInfo.used_mb) : 0);
    const available = Number(Math.max(0, total - used).toFixed(2));

    res.send({
        ok: true,
        db_name: (filesInfo && filesInfo.db_name) || (spaceInfo && spaceInfo.db_name) || '',
        total_mb: Number(total.toFixed(2)),
        used_mb: Number(used.toFixed(2)),
        available_mb: available,
    });
});

router.post('/conectados', (req, res) => {
    if (!superUser.requireSuper(req, res)) return;
    res.send({ ok: true, ...presence.snapshot() });
});

router.post('/db-sessions', async (req, res) => {
    if (!superUser.requireSuper(req, res)) return;
    const token = req.body && req.body.token;
    try {
        const qry = `
            SELECT
                s.session_id AS SESSION_ID,
                s.login_name AS LOGIN_NAME,
                s.host_name AS HOST_NAME,
                s.program_name AS PROGRAM_NAME,
                s.status AS STATUS,
                s.login_time AS LOGIN_TIME,
                s.last_request_start_time AS LAST_REQUEST
            FROM sys.dm_exec_sessions s
            WHERE s.database_id = DB_ID()
              AND s.is_user_process = 1
            ORDER BY s.last_request_start_time DESC;
        `;
        const data = await execute.get_data_qry(qry, token);
        const rows = (data && data.recordset) ? data.recordset : [];
        const groups = {};
        rows.forEach((r) => {
            const prog = String(r.program_name || r.PROGRAM_NAME || '(sin programa)').trim() || '(sin programa)';
            const host = String(r.host_name || r.HOST_NAME || '—').trim() || '—';
            const key = `${prog}|||${host}`;
            if (!groups[key]) groups[key] = { program_name: prog, host_name: host, count: 0 };
            groups[key].count += 1;
        });
        res.send({
            ok: true,
            total: rows.length,
            grupos: Object.values(groups).sort((a, b) => b.count - a.count),
            sesiones: rows.map((r) => ({
                session_id: r.session_id || r.SESSION_ID,
                login_name: r.login_name || r.LOGIN_NAME,
                host_name: r.host_name || r.HOST_NAME,
                program_name: r.program_name || r.PROGRAM_NAME,
                status: r.status || r.STATUS,
                last_request: r.last_request || r.LAST_REQUEST,
            })),
        });
    } catch (err) {
        console.error('[super/db-sessions]', err && err.message ? err.message : err);
        res.send({
            ok: false,
            error: 'No se pudo leer sesiones SQL (permisos VIEW SERVER STATE o hosting compartido).',
        });
    }
});

router.post('/jsondocproductos_stats', async (req, res) => {
    if (!superUser.requireSuper(req, res)) return;
    const { token, mes, anio } = req.body || {};
    try {
        const data = await jsonDocBackup.countJsonDocProductosMonth(token || '', mes, anio);
        res.send({ ok: true, ...data });
    } catch (e) {
        const msg = e && e.message ? e.message : 'No se pudo leer estadísticas';
        res.send({ ok: false, error: msg });
    }
});

router.post('/clear_jsondocproductos_month', async (req, res) => {
    if (!superUser.requireSuper(req, res)) return;
    const { token, mes, anio } = req.body || {};
    try {
        const data = await jsonDocBackup.clearJsonDocProductosMonth(token || '', mes, anio);
        res.send({ ok: true, ...data });
    } catch (e) {
        const msg = e && e.message ? e.message : 'No se pudo limpiar JSONDOCPRODUCTOS';
        res.send({ ok: false, error: msg });
    }
});

router.post('/ops-snapshot', async (req, res) => {
    if (!superUser.requireSuper(req, res)) return;
    const token = req.body && req.body.token;
    let subidaDirecta = 'NO';
    let webdav = { ok: false };
    try {
        subidaDirecta = await settingsGlobal.readSettingValor(
            token || '',
            settingsGlobal.OPCION_SUBIDA_FOTOS_DIRECTA
        );
        if (!subidaDirecta) subidaDirecta = 'NO';
    } catch (e) {
        subidaDirecta = '—';
    }
    try {
        const probe = await storage.probeWebdavConnection();
        webdav = {
            ok: !!probe.ok,
            connected: !!probe.webdav_active,
            folder_xelasol: !!probe.ok,
        };
    } catch (e) {
        webdav = { ok: false, error: e.message || 'error' };
    }
    res.send({
        ok: true,
        uptime_sec: Math.floor((Date.now() - PROCESS_STARTED) / 1000),
        node: process.version,
        subida_fotos_directa: String(subidaDirecta).toUpperCase(),
        webdav,
        presence: presence.snapshot(),
    });
});

module.exports = router;
