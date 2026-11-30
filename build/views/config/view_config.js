(function () {
    'use strict';

    var ROUTE_ID = 'config/general';

    function config_inyectarEstilos() {
        var style = document.getElementById('config-styles');
        if (!style) {
            style = document.createElement('style');
            style.id = 'config-styles';
            document.head.appendChild(style);
        }
        style.textContent = `
        .config-wrap {
            max-width: 100%;
            padding: 0.75rem 0.85rem 2rem;
            background:
                radial-gradient(800px 240px at 0% -10%, rgba(14,165,233,.10), transparent 60%),
                radial-gradient(700px 220px at 100% 0%, rgba(34,197,94,.07), transparent 55%),
                linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%);
            min-height: 65vh;
        }
        .config-hero {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 0.75rem;
            padding: 0.85rem 1rem;
            margin-bottom: 0.85rem;
            border-radius: 14px;
            border: 1px solid rgba(15,23,42,.08);
            background: rgba(255,255,255,.82);
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            box-shadow: 0 8px 24px rgba(15,23,42,.05);
        }
        .config-hero h4 {
            margin: 0;
            font-size: 1.05rem;
            font-weight: 700;
            color: #0f172a;
        }
        .config-hero p {
            margin: 0;
            font-size: 0.75rem;
            color: #64748b;
        }
        .config-panel-card {
            border: 1px solid rgba(15,23,42,.08);
            border-radius: 14px;
            overflow: hidden;
            box-shadow: 0 8px 22px rgba(15,23,42,.05);
            margin-bottom: 0;
            height: 100%;
            background: rgba(255,255,255,.94);
        }
        .config-panel-head {
            background: linear-gradient(135deg, #f8fafc 0%, #eef2f7 100%);
            border-bottom: 1px solid rgba(15,23,42,.06);
            padding: 0.55rem 0.85rem;
            margin: 0;
            font-size: 0.82rem;
            font-weight: 700;
            color: #0f172a;
        }
        .config-panel-card > .card-body { padding: 0.85rem 1rem; }
        .config-panel-card label {
            font-size: 0.72rem;
            color: #64748b;
            margin-bottom: 0.25rem;
        }
        .config-panel-card .form-control {
            font-size: 0.85rem;
            border-radius: 10px;
            min-height: 36px;
        }
        .config-panel-card .btn {
            border-radius: 10px;
            font-size: 0.78rem;
        }
        .config-stock2-box {
            border-top: 1px dashed #dee2e6;
            margin-top: 0.85rem;
            padding-top: 0.75rem;
        }
        .config-stock2-box .negrita { font-size: 0.8rem; }
        .config-clave-input {
            letter-spacing: 0.08em;
            font-weight: 700;
            color: #b45309;
            background: #fffbeb;
        }
        .config-sino-badge {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: 4.6rem;
            padding: 0.42rem 1.15rem;
            border: 0;
            border-radius: 999px;
            font-size: 0.82rem;
            font-weight: 800;
            letter-spacing: 0.08em;
            line-height: 1.2;
            color: #fff;
            cursor: pointer;
            box-shadow: 0 6px 16px rgba(15, 23, 42, 0.12);
            transition: transform .15s ease, box-shadow .15s ease, background-color .15s ease;
        }
        .config-sino-badge:hover {
            transform: translateY(-1px);
            box-shadow: 0 8px 18px rgba(15, 23, 42, 0.16);
        }
        .config-sino-badge:active { transform: translateY(0); }
        .config-sino-badge:disabled { opacity: 0.7; cursor: wait; transform: none; }
        .config-sino-badge--si {
            background: linear-gradient(180deg, #22c55e 0%, #16a34a 100%);
        }
        .config-webdav-out {
            font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
            font-size: 0.78rem;
            line-height: 1.55;
            background: #0f172a;
            color: #e2e8f0;
            border-radius: 10px;
            padding: 0.65rem 0.75rem;
            margin-top: 0.65rem;
            max-height: 220px;
            overflow: auto;
            white-space: pre-wrap;
        }
        .config-webdav-line--ok { color: #4ade80; }
        .config-webdav-line--fail { color: #f87171; }
        .config-webdav-line--result { color: #7dd3fc; margin-top: 0.35rem; }
        .config-sino-badge--no {
            background: linear-gradient(180deg, #f87171 0%, #dc2626 100%);
        }
        body.sygma-dark .config-wrap {
            background:
                radial-gradient(800px 240px at 0% -10%, rgba(14,165,233,.12), transparent 60%),
                radial-gradient(700px 220px at 100% 0%, rgba(34,197,94,.08), transparent 55%),
                linear-gradient(180deg, #0b1220 0%, #0f172a 100%);
            color: #e2e8f0;
        }
        body.sygma-dark .config-hero {
            background: rgba(21, 32, 51, 0.94);
            border-color: rgba(148, 163, 184, 0.18);
            box-shadow: none;
        }
        body.sygma-dark .config-hero h4 { color: #e2e8f0 !important; }
        body.sygma-dark .config-hero p { color: #94a3b8 !important; }
        body.sygma-dark .config-panel-card {
            background: #152033 !important;
            border-color: rgba(148, 163, 184, 0.18);
            box-shadow: none;
            color: #e2e8f0;
        }
        body.sygma-dark .config-panel-head {
            background: linear-gradient(135deg, #1e293b 0%, #152033 100%);
            border-color: rgba(148, 163, 184, 0.14);
            color: #e2e8f0 !important;
        }
        body.sygma-dark .config-panel-card label {
            color: #94a3b8 !important;
        }
        body.sygma-dark .config-panel-card .form-control {
            background-color: #0f172a !important;
            color: #f1f5f9 !important;
            border-color: rgba(148, 163, 184, 0.24) !important;
        }
        body.sygma-dark .config-clave-input {
            background: #1e293b !important;
            color: #fbbf24 !important;
        }
        body.sygma-dark .config-stock2-box {
            border-top-color: rgba(148, 163, 184, 0.22);
        }
        body.sygma-dark .config-wrap .text-muted,
        body.sygma-dark .config-panel-card .text-muted,
        body.sygma-dark .config-wrap small {
            color: #94a3b8 !important;
        }
        .config-empresa-table-wrap {
            max-height: 420px;
            overflow: auto;
            border: 1px solid rgba(15,23,42,.08);
            border-radius: 12px;
        }
        .config-empresa-table {
            margin-bottom: 0;
            font-size: 0.82rem;
        }
        .config-empresa-table thead td {
            position: sticky;
            top: 0;
            z-index: 1;
            background: #f1f5f9;
            font-weight: 700;
            border-bottom: 1px solid rgba(15,23,42,.08);
        }
        body.sygma-dark .config-empresa-table thead td {
            background: #1e293b;
        }
        .config-empresa-table tbody tr:hover {
            background: rgba(59, 125, 221, 0.06);
        }
        `;
    }

    function config_icon_for(opcion) {
        var o = String(opcion || '').toUpperCase();
        if (o.indexOf('PESTAÑ') >= 0 || o.indexOf('PESTAN') >= 0) return 'fa-clone';
        if (o.indexOf('INVENTARIO') >= 0) return 'fa-boxes';
        if (o.indexOf('CLAVE') >= 0) return 'fa-key';
        if (o.indexOf('STOCK') >= 0) return 'fa-warehouse';
        if (o.indexOf('OFERTA') >= 0) return 'fa-tags';
        if (o.indexOf('VENDEDOR') >= 0) return 'fa-user-tie';
        if (o.indexOf('SUBIDA') >= 0 || o.indexOf('FOTO') >= 0) return 'fa-cloud-upload';
        return 'fa-sliders-h';
    }

    function config_is_si_no(opcion, valor) {
        var v = String(valor || '').trim().toUpperCase();
        var o = String(opcion || '').trim().toUpperCase();
        if (v === 'SI' || v === 'NO') return true;
        if (o.indexOf('PERMITE ') === 0) return true;
        if (o.indexOf('APLICA ') === 0) return true;
        if (o.indexOf('SUBIDA ') === 0) return true;
        return false;
    }

    function config_hint_si_no(opcion) {
        var up = String(opcion || '').toUpperCase();
        if (up === 'PERMITE INVENTARIO NEGATIVO') {
            return 'Permite movimientos/ventas que dejen existencia por debajo de cero.';
        }
        if (up === 'PERMITE VISTA PESTAÑAS') {
            return 'Permite abrir vistas en pestañas internas (una pestaña por vista).';
        }
        if (up === 'APLICA OFERTAS EN VENDEDORES') {
            return 'Si está en SI, las ofertas se aplican en pedidos de vendedores.';
        }
        if (up === 'SUBIDA FOTOS DIRECTA/NORMAL') {
            return 'NO = subida actual vía Render/WebDAV. SI = el mercaderista sube el archivo directo a pCloud (API, token ~7 min); Render solo autoriza.';
        }
        return 'Pulse el distintivo para cambiar entre SI y NO. El cambio se guarda al instante.';
    }

    function config_apply_sino_badge(btn, valor) {
        if (!btn) return;
        var isSi = String(valor || '').toUpperCase() === 'SI';
        btn.setAttribute('data-valor', isSi ? 'SI' : 'NO');
        btn.textContent = isSi ? 'SI' : 'NO';
        btn.classList.toggle('config-sino-badge--si', isSi);
        btn.classList.toggle('config-sino-badge--no', !isSi);
    }

    function config_editor_html(row, idx) {
        var opcion = String(row.OPCION || '');
        var valor = String(row.VALOR == null ? '' : row.VALOR);
        var up = opcion.toUpperCase();
        var id = 'cfgSetting_' + idx;
        var opcionAttr = opcion.replace(/"/g, '&quot;');

        if (config_is_si_no(opcion, valor)) {
            var isSi = valor.toUpperCase() === 'SI';
            return `
                <label>Valor</label>
                <div class="mt-1">
                    <button type="button"
                        class="config-sino-badge ${isSi ? 'config-sino-badge--si' : 'config-sino-badge--no'}"
                        id="${id}"
                        data-opcion="${opcionAttr}"
                        data-valor="${isSi ? 'SI' : 'NO'}">${isSi ? 'SI' : 'NO'}</button>
                </div>
                <small class="text-muted d-block mt-2">${config_hint_si_no(opcion)}</small>
            `;
        }

        if (up === 'TIPO DE STOCK A USAR EN REPORTES') {
            var s1 = valor.toUpperCase() === 'STOCK2' ? '' : 'selected';
            var s2 = valor.toUpperCase() === 'STOCK2' ? 'selected' : '';
            return `
                <label for="${id}">Valor</label>
                <select class="form-control negrita border-base" id="${id}" data-opcion="${opcion.replace(/"/g, '&quot;')}">
                    <option value="STOCK1" ${s1}>STOCK1 (view_invsaldo)</option>
                    <option value="STOCK2" ${s2}>STOCK2 (INV_STOCK)</option>
                </select>
                <small class="text-muted d-block mt-2">STOCK1 = saldo clásico. STOCK2 = inventario materializado.</small>
            `;
        }

        if (up.indexOf('CLAVE') >= 0) {
            return `
                <label for="${id}">Clave</label>
                <input type="text"
                    class="form-control config-clave-input"
                    id="${id}"
                    data-opcion="${opcion.replace(/"/g, '&quot;')}"
                    value="${String(valor).replace(/"/g, '&quot;')}"
                    autocomplete="off"
                    autocapitalize="off"
                    autocorrect="off"
                    spellcheck="false"
                    data-lpignore="true"
                    data-form-type="other"
                    readonly
                    onfocus="this.removeAttribute('readonly');">
                <small class="text-muted d-block mt-2">Se muestra en texto claro. No se solicita guardado de contraseñas del navegador.</small>
            `;
        }

        return `
            <label for="${id}">Valor</label>
            <input type="text" class="form-control" id="${id}"
                data-opcion="${opcion.replace(/"/g, '&quot;')}"
                value="${String(valor).replace(/"/g, '&quot;')}"
                autocomplete="off">
        `;
    }

    function getView() {
        config_inyectarEstilos();

        var view = {
            body: function () {
                return `
            <div class="config-wrap">
                <div class="config-hero">
                    <div>
                        <h4><i class="fal fa-cogs mr-1"></i> Configuraciones generales</h4>
                        <p>Opciones desde la tabla SETTINGS</p>
                    </div>
                    <button type="button" class="btn btn-outline-secondary btn-sm hand" id="btnConfigReload">
                        <i class="fal fa-sync mr-1"></i> Recargar
                    </button>
                </div>
                <div class="row" id="configSettingsGrid">
                    <div class="col-12 text-center text-muted py-4">Cargando configuración...</div>
                </div>

                <div class="row mt-1">
                    <div class="col-12 mb-3">
                        <div class="config-panel-card">
                            <div class="config-panel-head">
                                <i class="fal fa-search mr-1"></i> Vendedor — buscar y reasignar cliente (por empresa)
                            </div>
                            <div class="card-body">
                                <small class="text-muted d-block mb-2">
                                    Define en qué sucursales aparece el botón verde (lupa) en Nuevo pedido para buscar clientes y asignarlos a la ruta del vendedor.
                                    Por defecto todas están en <strong>SI</strong>.
                                </small>
                                <div class="config-empresa-table-wrap" id="configReasignEmpresasWrap">
                                    <div class="text-center text-muted py-4">Cargando empresas...</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="row mt-2">
                    <div class="col-lg-6 col-12 mb-3">
                        <div class="config-panel-card">
                            <div class="config-panel-head">
                                <i class="fal fa-sync mr-1"></i> STOCK2 — Recalcular INV_STOCK
                            </div>
                            <div class="card-body">
                                <small class="text-muted d-block mb-2">
                                    Recalcula existencias materializadas desde documentos con impacto de inventario
                                    (INV 1/-1) y STATUS distinto de anulado.
                                </small>
                                <div class="d-flex align-items-center flex-wrap" style="gap:8px">
                                    <button type="button" class="btn btn-outline-primary hand" id="btnStock2Rebuild">
                                        <i class="fal fa-sync mr-1"></i> Recalcular INV_STOCK
                                    </button>
                                    <small class="text-muted" id="lbStock2RebuildStatus"></small>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-lg-6 col-12 mb-3">
                        <div class="config-panel-card">
                            <div class="config-panel-head">
                                <i class="fal fa-cloud-upload mr-1"></i> Almacenamiento WebDAV (pCloud)
                            </div>
                            <div class="card-body">
                                <small class="text-muted d-block mb-2">
                                    Comprueba credenciales, carpetas y subida de prueba (mismo test que el script local).
                                </small>
                                <button type="button" class="btn btn-outline-info hand" id="btnWebdavTest">
                                    <i class="fal fa-stethoscope mr-1"></i> Probar WebDAV
                                </button>
                                <div class="config-webdav-out d-none" id="configWebdavTestOut" aria-live="polite"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="row mt-1">
                    <div class="col-lg-6 col-12 mb-3">
                        <div class="config-panel-card">
                            <div class="config-panel-head">
                                <i class="fal fa-database mr-1"></i> DOCUMENTOS — respaldo JSONDOCPRODUCTOS
                            </div>
                            <div class="card-body">
                                <small class="text-muted d-block mb-2">
                                    Deja en <code>NULL</code> la columna <strong>JSONDOCPRODUCTOS</strong> de todos los documentos del mes/año elegidos.
                                    No borra filas ni modifica <strong>DOCPRODUCTOS</strong>.
                                </small>
                                <div class="row">
                                    <div class="col-6">
                                        <label class="small" for="configJsonBackupMes">Mes</label>
                                        <select class="form-control" id="configJsonBackupMes" aria-label="Mes"></select>
                                    </div>
                                    <div class="col-6">
                                        <label class="small" for="configJsonBackupAnio">Año</label>
                                        <select class="form-control" id="configJsonBackupAnio" aria-label="Año"></select>
                                    </div>
                                </div>
                                <div class="d-flex align-items-center flex-wrap mt-3" style="gap:8px">
                                    <button type="button" class="btn btn-outline-danger hand" id="btnJsonBackupClear">
                                        <i class="fal fa-eraser mr-1"></i> Eliminar backup json
                                    </button>
                                    <small class="text-muted" id="lbJsonBackupClearStatus"></small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
            }
        };

        var rootEl = document.getElementById('root');
        if (!rootEl) return;
        root = rootEl;
        rootEl.innerHTML = view.body();
    }

    function config_merge_defaults(rows) {
        var list = Array.isArray(rows) ? rows.slice() : [];
        var defaults = [
            { OPCION: 'PERMITE VISTA PESTAÑAS', VALOR: 'NO' },
            { OPCION: 'APLICA OFERTAS EN VENDEDORES', VALOR: 'NO' },
            { OPCION: 'SUBIDA FOTOS DIRECTA/NORMAL', VALOR: 'NO' }
        ];
        defaults.forEach(function (def) {
            var exists = list.some(function (r) {
                return String(r.OPCION || '').trim().toUpperCase() === def.OPCION;
            });
            if (!exists) list.push({ OPCION: def.OPCION, VALOR: def.VALOR });
        });
        return list;
    }

    function config_render_cards(rows) {
        var grid = document.getElementById('configSettingsGrid');
        if (!grid) return;

        if (!rows || !rows.length) {
            grid.innerHTML = '<div class="col-12"><div class="alert alert-warning mb-0">No hay filas en SETTINGS.</div></div>';
            return;
        }

        grid.innerHTML = rows.map(function (row, idx) {
            var opcion = String(row.OPCION || 'Opción');
            var icon = config_icon_for(opcion);
            var isSino = config_is_si_no(opcion, row.VALOR);
            return `
                <div class="col-lg-4 col-md-6 col-12 mb-3">
                    <div class="config-panel-card">
                        <div class="config-panel-head">
                            <i class="fal ${icon} mr-1"></i> ${opcion}
                        </div>
                        <div class="card-body">
                            ${config_editor_html(row, idx)}
                            ${isSino ? '' : `
                            <div class="text-right mt-3">
                                <button type="button" class="btn btn-base text-white hand btn-config-save"
                                    data-idx="${idx}" data-opcion="${opcion.replace(/"/g, '&quot;')}">
                                    <i class="fal fa-save mr-1"></i> Guardar
                                </button>
                            </div>`}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        grid.querySelectorAll('.btn-config-save').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var opcion = btn.getAttribute('data-opcion');
                var idx = btn.getAttribute('data-idx');
                var input = document.getElementById('cfgSetting_' + idx);
                if (!input) return;
                config_guardar_setting(opcion, input.value, btn);
            });
        });

        grid.querySelectorAll('.config-sino-badge').forEach(function (btn) {
            btn.addEventListener('click', function () {
                if (btn.disabled) return;
                var actual = String(btn.getAttribute('data-valor') || 'NO').toUpperCase() === 'SI';
                var next = actual ? 'NO' : 'SI';
                var opcion = btn.getAttribute('data-opcion');
                var prev = actual ? 'SI' : 'NO';
                config_apply_sino_badge(btn, next);
                btn.disabled = true;
                config_guardar_setting(opcion, next, null, true)
                    .then(function () {})
                    .catch(function () {
                        config_apply_sino_badge(btn, prev);
                    })
                    .finally(function () {
                        btn.disabled = false;
                    });
            });
        });
    }

    function config_cargar_reasign_empresas() {
        var wrap = document.getElementById('configReasignEmpresasWrap');
        if (wrap) wrap.innerHTML = '<div class="text-center text-muted py-4">Cargando empresas...</div>';

        var loader = (typeof GF !== 'undefined' && typeof GF.get_settings_empresa_reasign === 'function')
            ? GF.get_settings_empresa_reasign()
            : axios.post(GlobalUrlCalls + '/config/settings_empresa_reasign_list', { token: TOKEN }).then(function (r) { return r.data; });

        loader
            .then(function (data) {
                var rows = (data && data.recordset) ? data.recordset : [];
                if (typeof settings_empresa_reasign_aplicar === 'function') settings_empresa_reasign_aplicar(rows);
                config_render_reasign_empresas(rows);
            })
            .catch(function () {
                if (wrap) wrap.innerHTML = '<div class="alert alert-danger mb-0">No se pudo cargar empresas.</div>';
            });
    }

    function config_render_reasign_empresas(rows) {
        var wrap = document.getElementById('configReasignEmpresasWrap');
        if (!wrap) return;
        if (!rows || !rows.length) {
            wrap.innerHTML = '<div class="text-muted py-3 text-center">No hay empresas registradas.</div>';
            return;
        }
        var esc = function (v) {
            return String(v == null ? '' : v)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/"/g, '&quot;');
        };
        var body = rows.map(function (r, idx) {
            var emp = esc(r.EMPNIT);
            var nom = esc(r.NOMBRE);
            var isSi = String(r.VALOR || 'SI').toUpperCase() !== 'NO';
            var id = 'cfgReasignEmp_' + idx;
            return `
                <tr>
                    <td class="negrita">${emp}</td>
                    <td>${nom}</td>
                    <td class="text-center">
                        <button type="button"
                            class="config-sino-badge ${isSi ? 'config-sino-badge--si' : 'config-sino-badge--no'}"
                            id="${id}"
                            data-empnit="${emp}"
                            data-valor="${isSi ? 'SI' : 'NO'}">${isSi ? 'SI' : 'NO'}</button>
                    </td>
                </tr>`;
        }).join('');
        wrap.innerHTML = `
            <table class="table table-sm config-empresa-table">
                <thead>
                    <tr>
                        <td style="width:28%">EMPNIT</td>
                        <td>Empresa</td>
                        <td class="text-center" style="width:120px">¿Activo?</td>
                    </tr>
                </thead>
                <tbody>${body}</tbody>
            </table>`;

        wrap.querySelectorAll('.config-sino-badge[data-empnit]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                if (btn.disabled) return;
                var empnit = btn.getAttribute('data-empnit');
                var actual = String(btn.getAttribute('data-valor') || 'NO').toUpperCase() === 'SI';
                var next = actual ? 'NO' : 'SI';
                var prev = actual ? 'SI' : 'NO';
                config_apply_sino_badge(btn, next);
                btn.disabled = true;
                axios.post(GlobalUrlCalls + '/config/settings_empresa_reasign_update', {
                    token: TOKEN,
                    empnit: empnit,
                    valor: next
                })
                    .then(function (r) {
                        if (r.data === 'error') throw new Error('error');
                        if (typeof set_setting_empresa_reasign_local === 'function') {
                            set_setting_empresa_reasign_local(empnit, next);
                        }
                    })
                    .catch(function () {
                        config_apply_sino_badge(btn, prev);
                        F.AvisoError('No se pudo guardar');
                    })
                    .finally(function () {
                        btn.disabled = false;
                    });
            });
        });
    }

    function config_cargar_settings() {
        var grid = document.getElementById('configSettingsGrid');
        if (grid) grid.innerHTML = '<div class="col-12 text-center text-muted py-4">Cargando configuración...</div>';

        var loader = (typeof GF !== 'undefined' && typeof GF.get_data_settings === 'function')
            ? GF.get_data_settings()
            : axios.post(GlobalUrlCalls + '/config/settings_list', { token: TOKEN }).then(function (r) { return r.data; });

        loader
            .then(function (data) {
                data_settings = config_merge_defaults((data && data.recordset) ? data.recordset : []);
                if (typeof settings_aplicar_globales === 'function') settings_aplicar_globales();
                config_render_cards(data_settings);
            })
            .catch(function () {
                if (grid) {
                    grid.innerHTML = '<div class="col-12"><div class="alert alert-danger mb-0">No se pudo cargar SETTINGS.</div></div>';
                }
            });

        config_cargar_reasign_empresas();
    }

    function config_guardar_setting(opcion, valor, btn, silencioso) {
        if (!opcion) {
            F.AvisoError('Opción no válida');
            return Promise.reject(new Error('opcion'));
        }
        if (btn) {
            btn.disabled = true;
            btn.innerHTML = '<i class="fal fa-sync fa-spin mr-1"></i> Guardando...';
        }

        var saver = (typeof GF !== 'undefined' && typeof GF.update_setting === 'function')
            ? GF.update_setting(opcion, valor)
            : axios.post(GlobalUrlCalls + '/config/settings_update', {
                token: TOKEN,
                opcion: opcion,
                valor: valor
            }).then(function (r) {
                if (r.data === 'error') throw new Error('error');
                return r.data;
            });

        return saver
            .then(function () {
                if (typeof set_setting_local === 'function') set_setting_local(opcion, valor);
                if (!silencioso) F.Aviso('Configuración guardada');
            })
            .catch(function () {
                F.AvisoError('No se pudo guardar');
                throw new Error('save');
            })
            .finally(function () {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = '<i class="fal fa-save mr-1"></i> Guardar';
                }
            });
    }

    function config_render_webdav_report(report) {
        var out = document.getElementById('configWebdavTestOut');
        if (!out) return;
        if (!report || !report.checks) {
            out.classList.remove('d-none');
            out.innerHTML = '<span class="config-webdav-line--fail">Sin datos de prueba</span>';
            return;
        }
        var html = (report.checks || []).map(function (c) {
            var cls = c.ok ? 'config-webdav-line--ok' : 'config-webdav-line--fail';
            var mark = c.ok ? 'OK  ' : 'FAIL';
            var detail = c.detail ? ' — ' + String(c.detail).replace(/</g, '&lt;') : '';
            return '<div class="' + cls + '">' + mark + ' ' + String(c.name).replace(/</g, '&lt;') + detail + '</div>';
        }).join('');
        html += '<div class="config-webdav-line--result">RESULTADO: ' + String(report.resultado || 'UNKNOWN').replace(/</g, '&lt;') + '</div>';
        out.innerHTML = html;
        out.classList.remove('d-none');
    }

    function config_webdav_test() {
        var btn = document.getElementById('btnWebdavTest');
        var out = document.getElementById('configWebdavTestOut');
        if (btn) {
            btn.disabled = true;
            btn.innerHTML = '<i class="fal fa-spinner fa-spin mr-1"></i> Probando...';
        }
        if (out) {
            out.classList.remove('d-none');
            out.textContent = 'Ejecutando comprobaciones...';
        }

        axios.post('/storage/test-webdav', { token: TOKEN }, { timeout: 120000 })
            .then(function (response) {
                var data = response.data || {};
                if (data.ok !== true || !data.report) {
                    throw new Error((data && data.error) || 'error');
                }
                config_render_webdav_report(data.report);
            })
            .catch(function (err) {
                var msg = (err && err.response && err.response.data && err.response.data.error)
                    || (err && err.message)
                    || 'No se pudo ejecutar la prueba';
                if (out) {
                    out.innerHTML = '<span class="config-webdav-line--fail">' + String(msg).replace(/</g, '&lt;') + '</span>';
                    out.classList.remove('d-none');
                }
            })
            .finally(function () {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = '<i class="fal fa-stethoscope mr-1"></i> Probar WebDAV';
                }
            });
    }

    function config_init_json_backup_selects() {
        var selMes = document.getElementById('configJsonBackupMes');
        var selAnio = document.getElementById('configJsonBackupAnio');
        if (!selMes || !selAnio) return;

        var meses = [
            'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
        ];
        var now = new Date();
        var anioActual = now.getFullYear();
        var mesActual = now.getMonth() + 1;

        selMes.innerHTML = meses.map(function (nombre, idx) {
            var val = idx + 1;
            return '<option value="' + val + '">' + nombre + '</option>';
        }).join('');

        var aniosHtml = '';
        var desde = anioActual;
        var hasta = anioActual - 20;
        for (var y = desde; y >= hasta; y--) {
            aniosHtml += '<option value="' + y + '">' + y + '</option>';
        }
        selAnio.innerHTML = aniosHtml;

        var mesPrev = mesActual === 1 ? 12 : mesActual - 1;
        var anioPrev = mesActual === 1 ? anioActual - 1 : anioActual;
        selMes.value = String(mesPrev);
        selAnio.value = String(anioPrev);
    }

    function config_nombre_mes(num) {
        var meses = [
            'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
        ];
        var n = Number(num) || 1;
        return meses[n - 1] || String(num);
    }

    function config_clear_jsondocproductos() {
        var btn = document.getElementById('btnJsonBackupClear');
        var lb = document.getElementById('lbJsonBackupClearStatus');
        var selMes = document.getElementById('configJsonBackupMes');
        var selAnio = document.getElementById('configJsonBackupAnio');
        if (!selMes || !selAnio) return;

        var mes = Number(selMes.value);
        var anio = Number(selAnio.value);
        if (!mes || mes < 1 || mes > 12 || !anio) {
            F.AvisoError('Seleccione mes y año válidos');
            return;
        }

        var titulo = config_nombre_mes(mes) + ' ' + anio;
        F.Confirmacion(
            '¿Vaciar JSONDOCPRODUCTOS en DOCUMENTOS de ' + titulo
            + '? DOCPRODUCTOS y el resto de columnas no cambian. No se puede deshacer.'
        ).then(function (ok) {
            if (ok !== true) return;

            if (btn) {
                btn.disabled = true;
                btn.innerHTML = '<i class="fal fa-spinner fa-spin mr-1"></i> Eliminando...';
            }
            if (lb) lb.textContent = 'Procesando...';

            axios.post(GlobalUrlCalls + '/config/clear_jsondocproductos_month', {
                token: TOKEN,
                mes: mes,
                anio: anio,
            }, { timeout: 600000 })
                .then(function (response) {
                    var data = response.data || {};
                    if (data.ok !== true) throw new Error(data.error || 'error');
                    var n = Number(data.documentos_actualizados) || 0;
                    var msg = 'Listo: ' + n + ' documento(s) sin backup JSON en ' + titulo + '.';
                    if (lb) lb.textContent = msg;
                    F.Aviso(msg);
                })
                .catch(function (err) {
                    var apiMsg = (err && err.response && err.response.data && err.response.data.error)
                        || (err && err.message)
                        || 'No se pudo limpiar JSONDOCPRODUCTOS';
                    if (lb) lb.textContent = 'Error: ' + apiMsg;
                    F.AvisoError(apiMsg);
                })
                .finally(function () {
                    if (btn) {
                        btn.disabled = false;
                        btn.innerHTML = '<i class="fal fa-eraser mr-1"></i> Eliminar backup json';
                    }
                });
        });
    }

    function config_stock2_rebuild() {
        var btn = document.getElementById('btnStock2Rebuild');
        var lb = document.getElementById('lbStock2RebuildStatus');

        F.Confirmacion('¿Recalcular INV_STOCK (STOCK2) desde todos los movimientos de inventario? Puede tardar varios minutos.')
            .then(function (ok) {
                if (ok !== true) return;

                if (btn) {
                    btn.disabled = true;
                    btn.innerHTML = '<i class="fal fa-sync fa-spin mr-1"></i> Recalculando...';
                }
                if (lb) lb.textContent = 'Procesando documentos...';

                axios.post(GlobalUrlCalls + '/inventarios/stock2_rebuild', {
                    token: TOKEN
                }, { timeout: 600000 })
                    .then(function (response) {
                        var data = response.data || {};
                        if (data.ok !== true) {
                            throw new Error(data.error || 'error');
                        }
                        var msg = 'STOCK2 listo: ' + (data.filas || 0) + ' productos actualizados';
                        if (lb) lb.textContent = msg;
                        F.Aviso(msg);
                    })
                    .catch(function (err) {
                        var apiMsg = (err && err.response && err.response.data && (err.response.data.error || err.response.data))
                            || (err && err.message)
                            || 'No se pudo recalcular INV_STOCK';
                        if (typeof apiMsg !== 'string') apiMsg = JSON.stringify(apiMsg);
                        if (lb) lb.textContent = 'Error: ' + apiMsg;
                        F.AvisoError(apiMsg);
                    })
                    .finally(function () {
                        if (btn) {
                            btn.disabled = false;
                            btn.innerHTML = '<i class="fal fa-sync mr-1"></i> Recalcular INV_STOCK';
                        }
                    });
            });
    }

    function addListeners() {
        document.title = 'Configuraciones Generales';
        config_cargar_settings();
        document.getElementById('btnConfigReload')?.addEventListener('click', config_cargar_settings);
        config_init_json_backup_selects();
        document.getElementById('btnStock2Rebuild')?.addEventListener('click', config_stock2_rebuild);
        document.getElementById('btnWebdavTest')?.addEventListener('click', config_webdav_test);
        document.getElementById('btnJsonBackupClear')?.addEventListener('click', config_clear_jsondocproductos);
    }

    function destroyView() {}

    function initView() {
        getView();
        addListeners();
    }

    // Menu.config_general / SpaRouter esperan initView global
    window.initView = initView;
    window.destroyView = destroyView;

    if (typeof window !== 'undefined') {
        window.__spaViewHooks = window.__spaViewHooks || {};
        window.__spaViewHooks[ROUTE_ID] = { initView: initView, destroyView: destroyView };
    }
})();
