'use strict';

const RPT_TIPOS_VENTA = `('FAC','FEF','FEC','FCP','FES','FPC')`;

function sqlEsc(v) {
    return String(v == null ? '' : v).replace(/'/g, "''");
}

function sqlInt(v) {
    const n = parseInt(v, 10);
    return Number.isFinite(n) ? n : 0;
}

function tipoConcurso(v) {
    return String(v || '').trim().toUpperCase() === 'PERIODO' ? 'PERIODO' : 'MENSUAL';
}

function parseMesesPeriodo(raw) {
    let parts = [];
    if (Array.isArray(raw)) {
        parts = raw;
    } else if (typeof raw === 'string') {
        parts = raw.split(/[,;|]/);
    }
    const out = [];
    const seen = new Set();
    parts.forEach((x) => {
        const m = sqlInt(x);
        if (m >= 1 && m <= 12 && !seen.has(m)) {
            seen.add(m);
            out.push(m);
        }
    });
    return out.sort((a, b) => a - b);
}

function sqlDocumentoMesesWhere(dAlias, tipo, mes, mesesPeriodo) {
    const a = dAlias || 'D';
    if (tipoConcurso(tipo) === 'PERIODO') {
        const list = parseMesesPeriodo(mesesPeriodo);
        if (!list.length) return '1=0';
        return `${a}.MES IN (${list.join(',')})`;
    }
    const m = sqlInt(mes);
    if (m < 1 || m > 12) return '1=0';
    return `${a}.MES = ${m}`;
}

/**
 * SKUs por tienda (promedio de referencias distintas por cliente facturado),
 * filtrado por sucursal, período, vendedor opcional y marca opcional.
 */
function sqlSkusTiendaPorClienteSubquery(opts) {
    const emp = sqlEsc(String(opts.emp || '').trim());
    const anio = sqlInt(opts.anio);
    const codmarca = sqlInt(opts.codmarca);
    const codemp = sqlInt(opts.codemp);
    const mesWhere = sqlDocumentoMesesWhere('D', opts.tipo, opts.mes, opts.mesesPeriodo);
    const venFilter = codemp > 0 ? `AND D.CODEMP = ${codemp}` : '';
    const marcaFilter = codmarca > 0 ? `AND P.CODMARCA = ${codmarca}` : '';
    const inEmps = Array.isArray(opts.codemps) && opts.codemps.length
        ? opts.codemps.map((x) => sqlInt(x)).filter((x) => x > 0)
        : [];
    const venInFilter = inEmps.length ? `AND D.CODEMP IN (${inEmps.join(',')})` : '';

    return `
        SELECT
            D.CODEMP,
            D.CODCLIENTE,
            COUNT(DISTINCT DP.CODPROD) AS SKUS_CLIE
        FROM DOCUMENTOS D
        INNER JOIN TIPODOCUMENTOS TD ON D.CODDOC = TD.CODDOC AND D.EMPNIT = TD.EMPNIT
        INNER JOIN DOCPRODUCTOS DP
            ON D.EMPNIT = DP.EMPNIT
            AND D.CODDOC = DP.CODDOC
            AND D.CORRELATIVO = DP.CORRELATIVO
        INNER JOIN PRODUCTOS P ON P.CODPROD = DP.CODPROD
        WHERE D.EMPNIT = '${emp}'
            AND D.ANIO = ${anio}
            AND ${mesWhere}
            AND D.STATUS <> 'A'
            AND TD.TIPODOC IN ${RPT_TIPOS_VENTA}
            AND D.CODCLIENTE IS NOT NULL
            AND D.CODCLIENTE > 0
            ${venFilter}
            ${venInFilter}
            ${marcaFilter}
        GROUP BY D.CODEMP, D.CODCLIENTE
    `;
}

function sqlSkusTiendaVendedorMarcaResumen(opts) {
    const emp = sqlEsc(String(opts.emp || '').trim());
    const codmarca = sqlInt(opts.codmarca);
    const inner = sqlSkusTiendaPorClienteSubquery(opts);
    return `
        SELECT
            T.CODEMP,
            ISNULL(E.NOMEMPLEADO, '') AS NOMEMPLEADO,
            ${codmarca} AS CODMARCA,
            ISNULL(M.DESMARCA, '') AS DESMARCA,
            SUM(T.SKUS_CLIE) AS PRODUCTOS,
            COUNT(*) AS CLIENTES,
            CAST(SUM(T.SKUS_CLIE) AS FLOAT) / NULLIF(COUNT(*), 0) AS SKUS_TIENDA
        FROM (${inner}) T
        LEFT JOIN EMPLEADOS E ON E.CODEMPLEADO = T.CODEMP AND E.EMPNIT = '${emp}'
        LEFT JOIN MARCAS M ON M.CODMARCA = ${codmarca}
        GROUP BY T.CODEMP, E.NOMEMPLEADO, M.DESMARCA
    `;
}

/** Subconsulta para LEFT JOIN por CODEMP (una fila por vendedor). */
function sqlSkusTiendaJoinSubquery(opts) {
    const inner = sqlSkusTiendaVendedorMarcaResumen(opts);
    return `
        SELECT CODEMP, SKUS_TIENDA, CLIENTES, PRODUCTOS
        FROM (${inner}) SKQ
    `;
}

/**
 * SKUs por tienda del vendedor en sesión, correlacionado con fila CONCURSOS C (período y marca del concurso).
 * Alias de tabla requerido: C (CONCURSOS).
 */
function sqlSkusTiendaOuterApplyConcurso(codemp) {
    const ven = sqlInt(codemp);
    return `
        OUTER APPLY (
            SELECT
                CAST(SUM(T.SKUS_CLIE) AS FLOAT) / NULLIF(COUNT(*), 0) AS SKUS_TIENDA
            FROM (
                SELECT
                    D.CODCLIENTE,
                    COUNT(DISTINCT DP.CODPROD) AS SKUS_CLIE
                FROM DOCUMENTOS D
                INNER JOIN TIPODOCUMENTOS TD ON D.CODDOC = TD.CODDOC AND D.EMPNIT = TD.EMPNIT
                INNER JOIN DOCPRODUCTOS DP
                    ON D.EMPNIT = DP.EMPNIT
                    AND D.CODDOC = DP.CODDOC
                    AND D.CORRELATIVO = DP.CORRELATIVO
                INNER JOIN PRODUCTOS P ON P.CODPROD = DP.CODPROD
                WHERE D.EMPNIT = C.EMPNIT
                    AND D.ANIO = C.ANIO
                    AND D.CODEMP = ${ven}
                    AND D.STATUS <> 'A'
                    AND TD.TIPODOC IN ${RPT_TIPOS_VENTA}
                    AND D.CODCLIENTE IS NOT NULL
                    AND D.CODCLIENTE > 0
                    AND (
                        (ISNULL(C.TIPO, 'MENSUAL') = 'MENSUAL' AND D.MES = C.MES)
                        OR (
                            ISNULL(C.TIPO, 'MENSUAL') = 'PERIODO'
                            AND EXISTS (
                                SELECT 1 FROM STRING_SPLIT(ISNULL(C.MESES_PERIODO, ''), ',') ss
                                WHERE TRY_CAST(LTRIM(RTRIM(ss.value)) AS INT) = D.MES
                            )
                        )
                    )
                    AND (ISNULL(C.CODMARCA, 0) = 0 OR P.CODMARCA = C.CODMARCA)
                GROUP BY D.CODCLIENTE
            ) T
        ) SK
    `;
}

module.exports = {
    sqlSkusTiendaVendedorMarcaResumen,
    sqlSkusTiendaJoinSubquery,
    sqlSkusTiendaOuterApplyConcurso,
    parseMesesPeriodo,
    tipoConcurso,
    sqlInt,
    sqlEsc,
};