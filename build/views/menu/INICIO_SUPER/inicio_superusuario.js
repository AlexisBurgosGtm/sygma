'use strict';

var super_fotoMonths = [];
var super_conectadosTimer = null;
var super_conectadosHandler = null;

function super_token() {
    return typeof TOKEN !== 'undefined' ? TOKEN : '';
}

function super_inyectarEstilos() {
    var style = document.getElementById('super-hacker-styles');
    if (!style) {
        style = document.createElement('style');
        style.id = 'super-hacker-styles';
        document.head.appendChild(style);
    }
    style.textContent = `
        .super-page--hacker {
            position: relative;
            padding: 0.5rem 0.25rem 1.5rem;
            font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
            color: #c9f7dc;
        }
        .super-page--hacker::before {
            content: "";
            position: fixed;
            inset: 0;
            pointer-events: none;
            z-index: 0;
            opacity: 0.07;
            background: repeating-linear-gradient(0deg, #00ff9d, #00ff9d 1px, transparent 1px, transparent 4px);
        }
        .super-page--hacker > * { position: relative; z-index: 1; }
        .super-hacker-hero {
            border: 1px solid rgba(0, 255, 157, 0.35);
            border-radius: 4px;
            background: linear-gradient(135deg, rgba(0, 20, 12, 0.96), rgba(0, 40, 28, 0.92));
            box-shadow: 0 0 28px rgba(0, 255, 157, 0.12), inset 0 0 40px rgba(0, 255, 157, 0.04);
            padding: 0.85rem 1rem;
            margin-bottom: 1rem;
        }
        .super-hacker-hero h4 {
            color: #6bffb8;
            font-weight: 800;
            letter-spacing: 0.06em;
            margin: 0;
            text-shadow: 0 0 12px rgba(0, 255, 157, 0.45);
        }
        .super-hacker-hero .super-hacker-prompt {
            color: #3dff8f;
            font-size: 0.72rem;
            margin-top: 0.35rem;
        }
        .super-hacker-card {
            border: 1px solid rgba(0, 255, 157, 0.28) !important;
            border-radius: 4px !important;
            background: rgba(2, 12, 8, 0.88) !important;
            box-shadow: 0 0 18px rgba(0, 0, 0, 0.35) !important;
            color: #b8f5d0 !important;
        }
        .super-hacker-card .card-body { padding: 0.65rem 0.75rem; }
        .super-hacker-card h5 { font-size: 0.92rem; }
        .super-page--hacker .super-card__icon {
            width: 34px; height: 34px; font-size: 0.95rem; margin-right: 0.55rem;
        }
        .super-page--hacker .super-fotos-lista {
            max-height: 9.5rem;
            overflow: auto;
        }
        .super-page--hacker .super-online-lista {
            max-height: 8.5rem;
            overflow: auto;
        }
        .super-page--hacker .super-hacker-term {
            max-height: 6.5rem;
            padding: 0.45rem 0.55rem;
            font-size: 0.7rem;
        }
        .super-page--hacker .super-online-kpi {
            min-width: 4.8rem;
            padding: 0.35rem 0.5rem;
        }
        .super-page--hacker .super-online-kpi__n { font-size: 1.05rem; }
        .super-page--hacker .super-online-row,
        .super-page--hacker .super-foto-block {
            padding: 0.4rem 0.5rem;
            margin-bottom: 0.25rem;
        }
        .super-page--hacker .super-db-row { margin-bottom: 0.5rem !important; }
        .super-page--hacker .super-db-available {
            padding: 0.45rem 0.55rem;
            font-size: 0.82rem;
        }
        .super-card-section-divider {
            border-top: 1px dashed rgba(0, 255, 157, 0.28);
            margin: 0.6rem 0 0.55rem;
            padding-top: 0.55rem;
        }
        .super-hacker-card h5, .super-hacker-card .negrita { color: #eafff3 !important; }
        .super-hacker-card .text-muted { color: #5fb88a !important; }
        .super-hacker-card label { color: #7dffb3 !important; font-size: 0.72rem; }
        .super-hacker-card .form-control {
            background: #020a07 !important;
            border-color: rgba(0, 255, 157, 0.35) !important;
            color: #d7ffe8 !important;
            border-radius: 2px;
        }
        .super-hacker-card .btn-outline-secondary {
            border-color: rgba(0, 255, 157, 0.4);
            color: #6bffb8;
        }
        .super-hacker-card .btn-info {
            background: #0a3d2c;
            border-color: #00ff9d;
            color: #e8fff4;
        }
        .super-hacker-card .btn-danger {
            background: #3d0a14;
            border-color: #ff4d6d;
            color: #ffd8e0;
        }
        .super-card__icon--json {
            background: rgba(250, 204, 21, 0.15) !important;
            color: #facc15 !important;
            box-shadow: 0 0 12px rgba(250, 204, 21, 0.2);
        }
        .super-card__icon--sql {
            background: rgba(56, 189, 248, 0.15) !important;
            color: #38bdf8 !important;
            box-shadow: 0 0 12px rgba(56, 189, 248, 0.2);
        }
        .super-hacker-term {
            font-size: 0.74rem;
            line-height: 1.55;
            padding: 0.65rem 0.75rem;
            border-radius: 2px;
            background: #010805;
            border: 1px solid rgba(0, 255, 157, 0.22);
            color: #86efac;
            max-height: 200px;
            overflow: auto;
        }
        .super-hacker-term .super-term-dim { color: #3f7f5c; }
        .super-hacker-term .super-term-warn { color: #fbbf24; }
        .super-hacker-term .super-term-ok { color: #4ade80; }
        .super-hacker-term .super-term-bad { color: #f87171; }
        .super-online-kpi {
            background: rgba(0, 255, 157, 0.06) !important;
            border: 1px solid rgba(0, 255, 157, 0.18);
        }
        .super-online-kpi__n { color: #6bffb8 !important; }
        .super-online-kpi__l { color: #4ade80 !important; }
        .super-online-row, .super-foto-block {
            background: rgba(1, 14, 9, 0.9) !important;
            border-color: rgba(0, 255, 157, 0.22) !important;
            color: #ccf7dd !important;
        }
        .super-online-row .text-muted, .super-foto-block .text-muted { color: #5fb88a !important; }
        .super-db-available {
            background: rgba(0, 255, 157, 0.08) !important;
            color: #6bffb8 !important;
            border: 1px solid rgba(0, 255, 157, 0.2);
        }
        .super-page--hacker .proveedor-header-card { display: none; }
    `;
}

function super_mesNombre(mes) {
    const nombres = ['', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return nombres[Number(mes)] || String(mes);
}

function super_fmtMb(n) {
    const v = Number(n) || 0;
    return v.toLocaleString('es-GT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' MB';
}

function super_fmtUptime(sec) {
    const s = Math.max(0, Number(sec) || 0);
    if (s < 60) return s + 's';
    if (s < 3600) return Math.floor(s / 60) + 'm';
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return h + 'h ' + m + 'm';
}

function super_perfilTxt(r) {
    if (r && r.super) return 'Super usuario';
    switch (Number(r && r.nivel)) {
        case 1: return 'Gerencia';
        case 2: return 'Supervisor';
        case 3: return 'Vendedor';
        case 4: return 'Despacho';
        case 5: return 'Digitador';
        case 6: return 'Compras';
        case 7: return 'Proveedor';
        case 8: return 'Vendedor';
        case 9: return 'Mercaderista';
        default: return 'Usuario';
    }
}

function super_fmtHace(ts) {
    const s = Math.max(0, Math.floor((Date.now() - Number(ts || 0)) / 1000));
    if (s < 45) return 'ahora';
    if (s < 3600) return Math.floor(s / 60) + ' min';
    const h = Math.floor(s / 3600);
    return h + (h === 1 ? ' h' : ' h');
}

function super_esc(s) {
    return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function super_renderConectados(data) {
    const box = document.getElementById('superOnlineLista');
    const lbU = document.getElementById('lbSuperOnlineUsers');
    const lbS = document.getElementById('lbSuperOnlineSes');
    const lbL = document.getElementById('lbSuperOnlineLogin');
    const snap = data || {};
    if (lbU) lbU.textContent = String(Number(snap.total_usuarios) || 0);
    if (lbS) lbS.textContent = String(Number(snap.total_sesiones) || 0);
    if (lbL) lbL.textContent = String(Number(snap.en_login) || 0);
    if (!box) return;
    const rows = snap.usuarios || [];
    if (!rows.length) {
        box.innerHTML = '<div class="text-muted small">Nadie con sesión en esta instancia Node.</div>';
        return;
    }
    box.innerHTML = rows.map((r) => `
        <div class="super-online-row">
            <span class="super-online-dot"></span>
            <div class="flex-grow-1 min-width-0">
                <div class="negrita">${super_esc(r.usuario)}</div>
                <small class="text-muted">${super_esc(super_perfilTxt(r))} · ${super_esc(r.empresa || r.empnit || '—')}</small>
            </div>
            <div class="text-right small">
                <div class="negrita">${Number(r.sesiones) || 1} ses.</div>
                <span class="text-muted">${super_esc(super_fmtHace(r.desde))}</span>
            </div>
        </div>
    `).join('');
}

function super_renderDbSessions(data) {
    const box = document.getElementById('superSqlLista');
    const lbT = document.getElementById('lbSuperSqlTotal');
    const lbG = document.getElementById('lbSuperSqlGrupos');
    const snap = data || {};
    if (!snap.ok) {
        if (lbT) lbT.textContent = '—';
        if (lbG) lbG.textContent = '—';
        if (box) {
            box.innerHTML = '<div class="text-muted small">' + super_esc(snap.error || 'No disponible') + '</div>';
        }
        return;
    }
    if (lbT) lbT.textContent = String(Number(snap.total) || 0);
    const grupos = snap.grupos || [];
    if (lbG) lbG.textContent = String(grupos.length);
    if (!box) return;
    if (!grupos.length) {
        box.innerHTML = '<div class="text-muted small">Sin sesiones de usuario en esta base.</div>';
        return;
    }
    box.innerHTML = grupos.map((g) => `
        <div class="super-online-row">
            <span class="super-online-dot" style="background:#38bdf8;box-shadow:0 0 0 4px rgba(56,189,248,.2)"></span>
            <div class="flex-grow-1 min-width-0">
                <div class="negrita small">${super_esc(g.program_name || '—')}</div>
                <small class="text-muted">host: ${super_esc(g.host_name || '—')}</small>
            </div>
            <div class="text-right negrita">${Number(g.count) || 0}</div>
        </div>
    `).join('');
}

function super_cargarConectados() {
    if (!GlobalSuperUsuario) return;
    axios.post('/super/conectados', { super_key: GlobalSuperKey, token: super_token() })
        .then((res) => {
            const data = res.data || {};
            if (!data.ok) throw new Error(data.error || 'error');
            super_renderConectados(data);
        })
        .catch(() => {
            const box = document.getElementById('superOnlineLista');
            if (box) box.innerHTML = '<div class="text-muted small">No se pudieron leer las conexiones.</div>';
        });
}

function super_cargarDbSessions() {
    if (!GlobalSuperUsuario) return;
    axios.post('/super/db-sessions', { super_key: GlobalSuperKey, token: super_token() })
        .then((res) => super_renderDbSessions(res.data || {}))
        .catch(() => super_renderDbSessions({ ok: false, error: 'Error de red' }));
}

function super_cargarLive() {
    super_cargarConectados();
    super_cargarDbSessions();
}

function super_startConectados() {
    super_stopConectados();
    super_cargarLive();
    super_conectadosTimer = setInterval(super_cargarLive, 8000);
    if (typeof socket !== 'undefined' && socket && typeof socket.on === 'function') {
        super_conectadosHandler = (snap) => super_renderConectados(snap);
        socket.on('usuarios_conectados', super_conectadosHandler);
    }
}

function super_stopConectados() {
    if (super_conectadosTimer) {
        clearInterval(super_conectadosTimer);
        super_conectadosTimer = null;
    }
    if (super_conectadosHandler && typeof socket !== 'undefined' && socket && typeof socket.off === 'function') {
        socket.off('usuarios_conectados', super_conectadosHandler);
    }
    super_conectadosHandler = null;
}

function super_busy(on, label) {
    const el = document.getElementById('superBusy');
    if (!el) return;
    const text = el.querySelector('.sygma-loader__label');
    if (text) text.textContent = label || 'Cargando';
    el.classList.toggle('hidden', !on);
    el.setAttribute('aria-hidden', on ? 'false' : 'true');
}

function getView() {
    super_inyectarEstilos();

    const view = {
        body: () => `
            <div class="super-page super-page--hacker">
                <div class="super-hacker-hero d-flex align-items-center flex-wrap justify-content-between">
                    <div>
                        <h4><i class="fal fa-terminal mr-1"></i> SYGMA // SUPER ROOT</h4>
                        <div class="super-hacker-prompt">[${typeof versionapp !== 'undefined' ? versionapp : '—'}] multi-instancia · SQL · WebDAV · ops</div>
                    </div>
                    <button type="button" class="btn btn-sm btn-outline-secondary negrita" id="btnSuperSalir">
                        <i class="fal fa-power-off mr-1"></i> logout
                    </button>
                </div>

                <div class="row align-items-start">
                    <div class="col-12 col-lg-7 mb-3">
                        ${view.card_webdav_y_json()}
                    </div>
                    <div class="col-12 col-lg-5 mb-3">
                        ${view.card_db()}
                        <div class="mt-2">${view.card_ops()}</div>
                    </div>
                </div>
                <div class="row align-items-start">
                    <div class="col-12 col-lg-6 mb-3">
                        ${view.card_conectados()}
                    </div>
                    <div class="col-12 col-lg-6 mb-3">
                        ${view.card_sql_sessions()}
                    </div>
                </div>
            </div>
            <div id="superBusy" class="calculos-cargas-overlay hidden" aria-hidden="true">
                ${typeof GlobalLoader !== 'undefined' ? GlobalLoader : '<div class="text-center text-white">Cargando...</div>'}
            </div>
        `,
        card_webdav_y_json: () => `
            <div class="card card-rounded shadow super-card super-hacker-card">
                <div class="card-body py-2 px-3">
                    <div class="d-flex align-items-start mb-2">
                        <span class="super-card__icon"><i class="fal fa-images"></i></span>
                        <div>
                            <h5 class="negrita mb-0">Fotos WebDAV</h5>
                            <small class="text-muted">Listado y borrado por mes en pCloud</small>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-6 col-md-4">
                            <label class="mb-0">Mes</label>
                            <select class="form-control form-control-sm negrita" id="cmbSuperMes"></select>
                        </div>
                        <div class="col-6 col-md-4">
                            <label class="mb-0">Año</label>
                            <select class="form-control form-control-sm negrita" id="cmbSuperAnio"></select>
                        </div>
                        <div class="col-12 col-md-4 d-flex align-items-end">
                            <button type="button" class="btn btn-info btn-sm negrita mb-0 w-100" id="btnSuperLeerFotos">
                                <i class="fal fa-search mr-1"></i> Leer fotos
                            </button>
                        </div>
                    </div>
                    <div id="superFotosResumen" class="small text-muted mt-1 mb-1">Seleccione mes/año y pulse Leer fotos.</div>
                    <div id="superFotosLista" class="super-fotos-lista"></div>

                    <div class="super-card-section-divider">
                        <div class="d-flex align-items-start mb-2">
                            <span class="super-card__icon super-card__icon--json"><i class="fal fa-file-code"></i></span>
                            <div>
                                <h5 class="negrita mb-0">JSONDOCPRODUCTOS</h5>
                                <small class="text-muted">Vaciar respaldo JSON (DOCPRODUCTOS intacto)</small>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col-6">
                                <label class="mb-0">Mes</label>
                                <select class="form-control form-control-sm negrita" id="cmbSuperJsonMes"></select>
                            </div>
                            <div class="col-6">
                                <label class="mb-0">Año</label>
                                <select class="form-control form-control-sm negrita" id="cmbSuperJsonAnio"></select>
                            </div>
                        </div>
                        <div id="superJsonStats" class="small text-muted my-1">—</div>
                        <button type="button" class="btn btn-danger btn-sm negrita w-100" id="btnSuperJsonClear">
                            <i class="fal fa-eraser mr-1"></i> Eliminar backup json
                        </button>
                    </div>
                </div>
            </div>
        `,
        card_db: () => `
            <div class="card card-rounded shadow super-card super-hacker-card">
                <div class="card-body py-2 px-3">
                    <div class="d-flex align-items-start mb-2">
                        <span class="super-card__icon super-card__icon--db"><i class="fal fa-database"></i></span>
                        <div>
                            <h5 class="negrita mb-0">Espacio SQL</h5>
                            <small class="text-muted" id="lbSuperDbNombre">SQL Server</small>
                        </div>
                    </div>
                    <div class="super-db-row mb-2">
                        <div class="d-flex justify-content-between small mb-1">
                            <span class="negrita">Tamaño total</span>
                            <span id="lbSuperDbTotal">-- MB</span>
                        </div>
                        <div class="super-db-bar">
                            <div class="super-db-bar__fill super-db-bar__fill--total" id="barSuperDbTotal"></div>
                        </div>
                    </div>
                    <div class="super-db-row mb-2">
                        <div class="d-flex justify-content-between small mb-1">
                            <span class="negrita">Usado</span>
                            <span id="lbSuperDbUsed">-- MB</span>
                        </div>
                        <div class="super-db-bar">
                            <div class="super-db-bar__fill super-db-bar__fill--used" id="barSuperDbUsed"></div>
                        </div>
                    </div>
                    <div class="super-db-available">
                        Libre: <strong id="lbSuperDbFree">-- MB</strong>
                    </div>
                </div>
            </div>
        `,
        card_ops: () => `
            <div class="card card-rounded shadow super-card super-hacker-card">
                <div class="card-body py-2 px-3">
                    <form class="d-flex align-items-start mb-1" onsubmit="return false;">
                        <span class="super-card__icon super-card__icon--online"><i class="fal fa-microchip"></i></span>
                        <div class="flex-grow-1">
                            <h5 class="negrita mb-0">Nodo / flags</h5>
                            <small class="text-muted">Estado de este proceso y ajustes críticos</small>
                        </div>
                        <button type="button" class="btn btn-sm btn-outline-secondary" id="btnSuperOpsRefresh" title="Actualizar">
                            <i class="fal fa-sync"></i>
                        </button>
                    </form>
                    <div class="super-hacker-term" id="superOpsTerm">
                        <div class="super-term-dim">$ awaiting telemetry...</div>
                    </div>
                </div>
            </div>
        `,
        card_conectados: () => `
            <div class="card card-rounded shadow super-card super-hacker-card">
                <div class="card-body py-2 px-3">
                    <div class="d-flex align-items-start justify-content-between flex-wrap mb-2">
                        <div class="d-flex align-items-start">
                            <span class="super-card__icon super-card__icon--online"><i class="fal fa-wifi"></i></span>
                            <div>
                                <h5 class="negrita mb-0">App · conectados</h5>
                                <small class="text-muted">Socket/presence en esta instancia</small>
                            </div>
                        </div>
                        <button type="button" class="btn btn-sm btn-outline-secondary negrita" id="btnSuperConectados">
                            <i class="fal fa-sync mr-1"></i> sync
                        </button>
                    </div>
                    <div class="d-flex flex-wrap super-online-kpis mb-2">
                        <div class="super-online-kpi">
                            <div class="super-online-kpi__n" id="lbSuperOnlineUsers">0</div>
                            <div class="super-online-kpi__l">Usuarios</div>
                        </div>
                        <div class="super-online-kpi">
                            <div class="super-online-kpi__n" id="lbSuperOnlineSes">0</div>
                            <div class="super-online-kpi__l">Sesiones</div>
                        </div>
                        <div class="super-online-kpi">
                            <div class="super-online-kpi__n" id="lbSuperOnlineLogin">0</div>
                            <div class="super-online-kpi__l">En login</div>
                        </div>
                    </div>
                    <div id="superOnlineLista" class="super-online-lista">
                        <div class="text-muted small">Cargando...</div>
                    </div>
                </div>
            </div>
        `,
        card_sql_sessions: () => `
            <div class="card card-rounded shadow super-card super-hacker-card">
                <div class="card-body py-2 px-3">
                    <div class="d-flex align-items-start justify-content-between flex-wrap mb-2">
                        <div class="d-flex align-items-start">
                            <span class="super-card__icon super-card__icon--sql"><i class="fal fa-server"></i></span>
                            <div>
                                <h5 class="negrita mb-0">SQL · sesiones</h5>
                                <small class="text-muted">Todas las instancias que usan esta BD</small>
                            </div>
                        </div>
                        <button type="button" class="btn btn-sm btn-outline-secondary negrita" id="btnSuperSqlRefresh">
                            <i class="fal fa-sync mr-1"></i> sync
                        </button>
                    </div>
                    <div class="d-flex flex-wrap super-online-kpis mb-2">
                        <div class="super-online-kpi">
                            <div class="super-online-kpi__n" id="lbSuperSqlTotal">0</div>
                            <div class="super-online-kpi__l">Sesiones</div>
                        </div>
                        <div class="super-online-kpi">
                            <div class="super-online-kpi__n" id="lbSuperSqlGrupos">0</div>
                            <div class="super-online-kpi__l">Orígenes</div>
                        </div>
                    </div>
                    <div id="superSqlLista" class="super-online-lista">
                        <div class="text-muted small">Cargando sesiones SQL...</div>
                    </div>
                </div>
            </div>
        `,
    };

    root.innerHTML = view.body();
}

function super_renderFotos(months) {
    const box = document.getElementById('superFotosLista');
    const resumen = document.getElementById('superFotosResumen');
    super_fotoMonths = months || [];

    const selMes = Number(document.getElementById('cmbSuperMes')?.value);
    const selAnio = Number(document.getElementById('cmbSuperAnio')?.value);
    const totalFotos = super_fotoMonths.reduce((a, m) => a + (m.count || 0), 0);
    const totalMb = super_fotoMonths.reduce((a, m) => a + (Number(m.size_mb) || 0), 0);

    if (!super_fotoMonths.length) {
        if (resumen) resumen.textContent = 'No se encontraron fotos en WebDAV.';
        if (box) box.innerHTML = '<div class="text-muted small">Sin bloques para mostrar.</div>';
        return;
    }

    if (resumen) {
        resumen.textContent = `${totalFotos} foto(s) · ${super_fmtMb(totalMb)} en ${super_fotoMonths.length} bloque(s) de mes.`;
    }

    if (!box) return;
    box.innerHTML = super_fotoMonths.map((m) => {
        const selected = Number(m.month) === selMes && Number(m.year) === selAnio;
        const unknown = !m.year || !m.month;
        const titulo = unknown ? 'Sin fecha' : `${super_mesNombre(m.month)} ${m.year}`;
        return `
            <div class="super-foto-block ${selected ? 'is-selected' : ''}">
                <div>
                    <div class="negrita">${titulo}</div>
                    <small class="text-muted">${m.count} foto(s) · ${super_fmtMb(m.size_mb)}</small>
                </div>
                <button type="button" class="btn btn-sm btn-danger negrita" data-super-del-mes="${m.month}" data-super-del-anio="${m.year}" ${unknown ? 'disabled' : ''}>
                    <i class="fal fa-trash-alt mr-1"></i> Eliminar mes
                </button>
            </div>
        `;
    }).join('');
}

function super_init_json_selects() {
    const cmbMes = document.getElementById('cmbSuperJsonMes');
    const cmbAnio = document.getElementById('cmbSuperJsonAnio');
    if (!cmbMes || !cmbAnio) return;
    cmbMes.innerHTML = F.ComboMeses();
    cmbAnio.innerHTML = F.ComboAnio();
    const now = new Date();
    const mesActual = now.getMonth() + 1;
    const mesPrev = mesActual === 1 ? 12 : mesActual - 1;
    const anioPrev = mesActual === 1 ? now.getFullYear() - 1 : now.getFullYear();
    cmbMes.value = String(mesPrev);
    cmbAnio.value = String(anioPrev);
    super_json_stats();
}

function super_json_stats() {
    const cmbMes = document.getElementById('cmbSuperJsonMes');
    const cmbAnio = document.getElementById('cmbSuperJsonAnio');
    const lb = document.getElementById('superJsonStats');
    if (!cmbMes || !cmbAnio || !lb) return;
    const mes = Number(cmbMes.value);
    const anio = Number(cmbAnio.value);
    lb.textContent = 'Leyendo estadísticas...';
    axios.post('/super/jsondocproductos_stats', {
        super_key: GlobalSuperKey,
        token: super_token(),
        mes,
        anio,
    })
        .then((res) => {
            const d = res.data || {};
            if (!d.ok) throw new Error(d.error || 'error');
            lb.textContent = `${super_mesNombre(mes)} ${anio}: ${d.con_json} doc(s) con JSON de ${d.total_documentos} en DOCUMENTOS.`;
        })
        .catch(() => {
            lb.textContent = 'No se pudieron leer estadísticas.';
        });
}

function super_clear_json_backup() {
    if (!GlobalSuperUsuario) return;
    const cmbMes = document.getElementById('cmbSuperJsonMes');
    const cmbAnio = document.getElementById('cmbSuperJsonAnio');
    const btn = document.getElementById('btnSuperJsonClear');
    const mes = Number(cmbMes && cmbMes.value);
    const anio = Number(cmbAnio && cmbAnio.value);
    const titulo = super_mesNombre(mes) + ' ' + anio;

    F.Confirmacion('¿Vaciar JSONDOCPRODUCTOS en DOCUMENTOS de ' + titulo + '? DOCPRODUCTOS no cambia.')
        .then((ok) => {
            if (ok !== true) return;
            if (btn) {
                btn.disabled = true;
                btn.innerHTML = '<i class="fal fa-spinner fa-spin mr-1"></i> Eliminando...';
            }
            axios.post('/super/clear_jsondocproductos_month', {
                super_key: GlobalSuperKey,
                token: super_token(),
                mes,
                anio,
            }, { timeout: 600000 })
                .then((res) => {
                    const d = res.data || {};
                    if (!d.ok) throw new Error(d.error || 'error');
                    F.Aviso('Listo: ' + (d.documentos_actualizados || 0) + ' documento(s) sin backup JSON.');
                    super_json_stats();
                })
                .catch((err) => {
                    F.AvisoError((err && err.response && err.response.data && err.response.data.error)
                        || (err && err.message) || 'Error al limpiar');
                })
                .finally(() => {
                    if (btn) {
                        btn.disabled = false;
                        btn.innerHTML = '<i class="fal fa-eraser mr-1"></i> Eliminar backup json';
                    }
                });
        });
}

function super_renderOps(data) {
    const term = document.getElementById('superOpsTerm');
    if (!term) return;
    const d = data || {};
    if (!d.ok) {
        term.innerHTML = '<div class="super-term-bad">telemetry error</div>';
        return;
    }
    const w = d.webdav || {};
    const p = d.presence || {};
    const wClass = w.ok ? 'super-term-ok' : 'super-term-bad';
    const direct = String(d.subida_fotos_directa || 'NO').toUpperCase() === 'SI' ? 'ON' : 'OFF';
    term.innerHTML = `
        <div><span class="super-term-dim">uptime</span> <span class="super-term-ok">${super_esc(super_fmtUptime(d.uptime_sec))}</span> · <span class="super-term-dim">node</span> ${super_esc(d.node || '—')}</div>
        <div><span class="super-term-dim">build</span> ${super_esc(typeof versionapp !== 'undefined' ? versionapp : '—')}</div>
        <div><span class="super-term-dim">SUBIDA_FOTOS_DIRECTA</span> <span class="${direct === 'ON' ? 'super-term-ok' : 'super-term-warn'}">${direct}</span></div>
        <div><span class="super-term-dim">webdav</span> <span class="${wClass}">${w.ok ? 'LINK OK' : 'DOWN'}</span> · folder XELASOL: ${w.folder_xelasol ? 'si' : 'no'}</div>
        <div><span class="super-term-dim">presence</span> users=${Number(p.total_usuarios) || 0} ses=${Number(p.total_sesiones) || 0} login=${Number(p.en_login) || 0}</div>
    `;
}

function super_cargarOps() {
    if (!GlobalSuperUsuario) return;
    axios.post('/super/ops-snapshot', { super_key: GlobalSuperKey, token: super_token() })
        .then((res) => super_renderOps(res.data))
        .catch(() => {
            const term = document.getElementById('superOpsTerm');
            if (term) term.innerHTML = '<div class="super-term-bad">No se pudo leer ops-snapshot.</div>';
        });
}

function super_leerFotos() {
    if (!GlobalSuperUsuario) return;
    super_busy(true, 'Leyendo fotos de WebDAV');
    axios.post('/storage/list-photos', { super_key: GlobalSuperKey })
        .then((res) => {
            const data = res.data || {};
            if (!data.ok) throw new Error(data.error || 'error');
            super_renderFotos(data.months || []);
        })
        .catch((err) => {
            F.AvisoError((err && err.message) || 'No se pudieron leer las fotos');
            super_renderFotos([]);
        })
        .then(() => super_busy(false));
}

function super_eliminarMes(year, month) {
    if (!GlobalSuperUsuario) return;
    const titulo = `${super_mesNombre(month)} ${year}`;
    F.Confirmacion(`¿Eliminar todas las fotos de ${titulo} en WebDAV? Esta acción no se puede deshacer.`)
        .then((ok) => {
            if (ok !== true) return;
            super_busy(true, `Eliminando fotos de ${titulo}`);
            axios.post('/storage/delete-photos-month', {
                super_key: GlobalSuperKey,
                year,
                month,
            })
                .then((res) => {
                    const data = res.data || {};
                    if (!data.ok) throw new Error(data.error || 'error');
                    F.Aviso(`Eliminadas: ${data.deleted || 0}. Fallidas: ${data.failed || 0}.`);
                    super_leerFotos();
                })
                .catch((err) => {
                    F.AvisoError((err && err.message) || 'No se pudieron eliminar las fotos');
                    super_busy(false);
                });
        });
}

function super_cargarDb() {
    if (!GlobalSuperUsuario) return;
    axios.post('/super/db-size', { super_key: GlobalSuperKey, token: super_token() })
        .then((res) => {
            const data = res.data || {};
            if (!data.ok) throw new Error(data.error || 'error');
            const total = Number(data.total_mb) || 0;
            const used = Number(data.used_mb) || 0;
            const free = Number(data.available_mb) || 0;
            const usedPct = total > 0 ? Math.min(100, Math.max(0, (used / total) * 100)) : 0;

            const nom = document.getElementById('lbSuperDbNombre');
            if (nom) nom.textContent = data.db_name || 'SQL Server';
            const lbT = document.getElementById('lbSuperDbTotal');
            const lbU = document.getElementById('lbSuperDbUsed');
            const lbF = document.getElementById('lbSuperDbFree');
            if (lbT) lbT.textContent = super_fmtMb(total);
            if (lbU) lbU.textContent = super_fmtMb(used);
            if (lbF) lbF.textContent = super_fmtMb(free);

            const barT = document.getElementById('barSuperDbTotal');
            const barU = document.getElementById('barSuperDbUsed');
            if (barT) barT.style.width = '100%';
            if (barU) barU.style.width = usedPct.toFixed(1) + '%';
        })
        .catch((err) => {
            const msg = (err && err.response && err.response.data && err.response.data.error)
                || (err && err.message)
                || 'No disponible';
            const lbF = document.getElementById('lbSuperDbFree');
            if (lbF) lbF.textContent = msg;
        });
}

function addListeners() {
    document.title = 'Super usuario';

    const cmbMes = document.getElementById('cmbSuperMes');
    const cmbAnio = document.getElementById('cmbSuperAnio');
    if (cmbMes) {
        cmbMes.innerHTML = F.ComboMeses();
        cmbMes.value = String(F.get_mes_curso());
    }
    if (cmbAnio) {
        cmbAnio.innerHTML = F.ComboAnio();
        cmbAnio.value = String(F.get_anio_curso());
    }

    super_init_json_selects();

    document.getElementById('btnSuperSalir')?.addEventListener('click', () => Navegar.salir());
    document.getElementById('btnSuperLeerFotos')?.addEventListener('click', super_leerFotos);
    document.getElementById('btnSuperConectados')?.addEventListener('click', super_cargarLive);
    document.getElementById('btnSuperSqlRefresh')?.addEventListener('click', super_cargarDbSessions);
    document.getElementById('btnSuperOpsRefresh')?.addEventListener('click', super_cargarOps);
    document.getElementById('btnSuperJsonClear')?.addEventListener('click', super_clear_json_backup);
    document.getElementById('cmbSuperJsonMes')?.addEventListener('change', super_json_stats);
    document.getElementById('cmbSuperJsonAnio')?.addEventListener('change', super_json_stats);

    document.getElementById('superFotosLista')?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-super-del-mes]');
        if (!btn || btn.disabled) return;
        super_eliminarMes(Number(btn.getAttribute('data-super-del-anio')), Number(btn.getAttribute('data-super-del-mes')));
    });

    const refreshSel = () => {
        if (super_fotoMonths.length) super_renderFotos(super_fotoMonths);
    };
    cmbMes?.addEventListener('change', refreshSel);
    cmbAnio?.addEventListener('change', refreshSel);

    super_cargarDb();
    super_cargarOps();
    super_startConectados();
}

function initView() {
    getView();
    addListeners();
}

function destroyView() {
    super_fotoMonths = [];
    super_busy(false);
    super_stopConectados();
    const style = document.getElementById('super-hacker-styles');
    if (style) style.remove();
}