'use strict';

const execute = require('../connection');

function parseMesAnio(mes, anio) {
    const mesNum = parseInt(mes, 10);
    const anioNum = parseInt(anio, 10);
    if (!mesNum || mesNum < 1 || mesNum > 12) {
        const err = new Error('Mes inválido (1-12)');
        err.code = 'INVALID_MES';
        throw err;
    }
    if (!anioNum || anioNum < 1990 || anioNum > 2100) {
        const err = new Error('Año inválido');
        err.code = 'INVALID_ANIO';
        throw err;
    }
    return { mes: mesNum, anio: anioNum };
}

async function countJsonDocProductosMonth(token, mes, anio) {
    const { mes: m, anio: y } = parseMesAnio(mes, anio);
    const qry = `
        SELECT
            COUNT(*) AS TOTAL_DOCS,
            SUM(CASE WHEN ISNULL(JSONDOCPRODUCTOS, N'') <> N'' THEN 1 ELSE 0 END) AS CON_JSON
        FROM DOCUMENTOS
        WHERE MES = ${m} AND ANIO = ${y};
    `;
    const result = await execute.get_data_qry(qry, token);
    const row = result && result.recordset && result.recordset[0];
    return {
        mes: m,
        anio: y,
        total_documentos: Number(row && row.TOTAL_DOCS) || 0,
        con_json: Number(row && row.CON_JSON) || 0,
    };
}

async function clearJsonDocProductosMonth(token, mes, anio) {
    const { mes: m, anio: y } = parseMesAnio(mes, anio);
    const qry = `
        UPDATE DOCUMENTOS
        SET JSONDOCPRODUCTOS = NULL
        WHERE MES = ${m}
          AND ANIO = ${y}
          AND ISNULL(JSONDOCPRODUCTOS, N'') <> N'';
    `;
    const result = await execute.get_data_qry(qry, token);
    const updated = Number(result.rowsAffected && result.rowsAffected[0]) || 0;
    return {
        mes: m,
        anio: y,
        documentos_actualizados: updated,
    };
}

module.exports = {
    countJsonDocProductosMonth,
    clearJsonDocProductosMonth,
};