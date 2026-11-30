const execute = require('../connection');

const OPCION_SUBIDA_FOTOS_DIRECTA = 'SUBIDA FOTOS DIRECTA/NORMAL';
const SETTING_CACHE_MS = 20000;

let subidaDirectaCache = { at: 0, valor: null };

function escSql(val) {
    if (val === null || val === undefined) return '';
    return String(val).replace(/'/g, "''");
}

function invalidateSubidaFotosDirectaCache() {
    subidaDirectaCache = { at: 0, valor: null };
}

async function readSettingValor(token, opcion) {
    const opc = escSql(String(opcion || '').trim());
    if (!opc) return '';
    const qry = `
        SELECT TOP 1 VALOR
        FROM SETTINGS
        WHERE UPPER(LTRIM(RTRIM(OPCION))) = UPPER(LTRIM(RTRIM(N'${opc}')))
    `;
    const result = await execute.get_data_qry(qry, token);
    const row = result && result.recordset && result.recordset[0];
    return row ? String(row.VALOR == null ? '' : row.VALOR).trim() : '';
}

async function isSubidaFotosDirectaEnabled(token) {
    const now = Date.now();
    if (subidaDirectaCache.valor != null && now - subidaDirectaCache.at < SETTING_CACHE_MS) {
        return subidaDirectaCache.valor;
    }
    let valor = '';
    try {
        valor = await readSettingValor(token, OPCION_SUBIDA_FOTOS_DIRECTA);
    } catch (e) {
        console.error('[settingsGlobal] isSubidaFotosDirectaEnabled', e && e.message ? e.message : e);
        return false;
    }
    const enabled = String(valor || 'NO').toUpperCase() === 'SI';
    subidaDirectaCache = { at: now, valor: enabled };
    return enabled;
}

module.exports = {
    OPCION_SUBIDA_FOTOS_DIRECTA,
    isSubidaFotosDirectaEnabled,
    invalidateSubidaFotosDirectaCache,
    readSettingValor,
};