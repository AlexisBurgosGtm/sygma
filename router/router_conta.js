const execute = require('./../connection');
const express = require('express');
const router = express.Router();

const DDL_FEL_COLUMNS = `
IF COL_LENGTH('dbo.DOCUMENTOS', 'FACTURADO') IS NULL
    ALTER TABLE dbo.DOCUMENTOS ADD FACTURADO NVARCHAR(2) NULL;
IF COL_LENGTH('dbo.DOCUMENTOS', 'IDFACTURADO') IS NULL
    ALTER TABLE dbo.DOCUMENTOS ADD IDFACTURADO NVARCHAR(250) NULL;
`;

async function ensureFelColumns(token) {
    await execute.get_data_qry(DDL_FEL_COLUMNS, token);
}

function parseMesAnio(mes, anio) {
    const mesNum = parseInt(mes, 10);
    const anioNum = parseInt(anio, 10);
    if (!mesNum || mesNum < 1 || mesNum > 12) {
        const err = new Error('Mes inválido');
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

function escSql(val) {
    if (val === null || val === undefined) return '';
    return String(val).replace(/'/g, "''");
}

router.post('/listado_formatos', async (req, res) => {
    const { token } = req.body;
    const qry = `SELECT CODFORMATO, DESCRIPCION FROM CONTA_FORMATOS`;
    execute.QueryToken(res, qry, token);
});

router.post('/fel_list_fac', async (req, res) => {
    const { token, mes, anio } = req.body || {};
    const dbToken = token != null && String(token).trim() !== '' ? token : '';
    let period;
    try {
        period = parseMesAnio(mes, anio);
        await ensureFelColumns(dbToken);
    } catch (e) {
        res.send({ ok: false, error: e.message || 'error', recordset: [] });
        return;
    }

    const qry = `
        SELECT
            D.EMPNIT AS SUCURSAL,
            ISNULL(E.NOMBRE, D.EMPNIT) AS NOMBRE_SUCURSAL,
            D.FECHA,
            D.CODDOC,
            D.CORRELATIVO,
            ISNULL(D.DOC_NOMCLIE, '') AS CLIENTE,
            ISNULL(D.TOTALPRECIO, 0) AS IMPORTE,
            CASE
                WHEN UPPER(LTRIM(RTRIM(ISNULL(D.FACTURADO, '')))) = 'SI' THEN 'SI'
                ELSE 'NO'
            END AS FACTURADO,
            ISNULL(D.IDFACTURADO, '') AS IDFACTURADO
        FROM DOCUMENTOS D
        INNER JOIN TIPODOCUMENTOS T
            ON D.CODDOC = T.CODDOC
           AND D.EMPNIT = T.EMPNIT
        LEFT JOIN EMPRESAS E
            ON D.EMPNIT = E.EMPNIT
        WHERE T.TIPODOC = 'FAC'
          AND D.STATUS <> 'A'
          AND D.MES = ${period.mes}
          AND D.ANIO = ${period.anio}
        ORDER BY D.EMPNIT, D.FECHA DESC, D.CORRELATIVO DESC;
    `;

    try {
        const data = await execute.get_data_qry(qry, dbToken);
        const rows = (data && data.recordset) ? data.recordset : [];
        res.send({ ok: true, mes: period.mes, anio: period.anio, recordset: rows });
    } catch (e) {
        console.error('[conta/fel_list_fac]', e && e.message ? e.message : e);
        res.send({ ok: false, error: 'No se pudo cargar facturas', recordset: [] });
    }
});

router.post('/fel_update_documento', async (req, res) => {
    const {
        token, sucursal, coddoc, correlativo,
        facturado, idfacturado,
    } = req.body || {};

    const emp = escSql(String(sucursal || '').trim());
    const doc = escSql(String(coddoc || '').trim());
    const corr = parseInt(correlativo, 10);
    const fac = String(facturado || '').trim().toUpperCase() === 'SI' ? 'SI' : 'NO';
    const idFel = escSql(String(idfacturado == null ? '' : idfacturado).trim());

    const dbToken = token != null && String(token).trim() !== '' ? token : '';

    if (!emp || !doc || !corr) {
        res.send({ ok: false, error: 'Datos incompletos' });
        return;
    }

    try {
        await ensureFelColumns(dbToken);
        const qry = `
            UPDATE DOCUMENTOS
            SET FACTURADO = '${fac}',
                IDFACTURADO = N'${idFel}'
            WHERE EMPNIT = '${emp}'
              AND CODDOC = '${doc}'
              AND CORRELATIVO = ${corr};
        `;
        await execute.get_data_qry(qry, dbToken);
        res.send({ ok: true, facturado: fac, idfacturado: String(idfacturado || '').trim() });
    } catch (e) {
        console.error('[conta/fel_update_documento]', e && e.message ? e.message : e);
        res.send({ ok: false, error: 'No se pudo actualizar el documento' });
    }
});

module.exports = router;