var mercaderista_currentPane = 'uno';
var mercaderista_cliente_sel = null;
var mercaderista_detalle_actual = null;
var mercaderista_faltantes_productos = [];
var mercaderista_precios_cache = [];
var mercaderista_act_fotos = {
    ota_antes: null, ota_despues: null,
    vitrinas_antes: null, vitrinas_despues: null,
    detergentes_antes: null, detergentes_despues: null,
    pop_antes: null, pop_despues: null,
};
var mercaderista_barcode_stream = null;
var mercaderista_alcance = 'PROPIOS';
var MERC_VISITAS_CORE_URL = '../views/shared/view_mercaderistas_visitas_core.js';

function mercaderista_setActiveCard(cardId) {
    document.querySelectorAll('.proveedor-menu-card').forEach((el) => {
        el.classList.toggle('proveedor-menu-card--active', !!cardId && el.id === cardId);
    });
}

function mercaderista_toggleSidebar(forceOpen) {
    const sidebar = document.getElementById('mercaderistaSidebar');
    const backdrop = document.getElementById('mercaderistaSidebarBackdrop');
    if (!sidebar) return;
    const open = typeof forceOpen === 'boolean' ? forceOpen : !sidebar.classList.contains('proveedor-sidebar--open');
    sidebar.classList.toggle('proveedor-sidebar--open', open);
    backdrop?.classList.toggle('proveedor-sidebar-backdrop--visible', open);
    document.body.classList.toggle('proveedor-sidebar-open', open);
}

function mercaderista_closeSidebarMobile() {
    if (window.innerWidth < 768) mercaderista_toggleSidebar(false);
}

function mercaderista_showPanel(paneId, cardId, afterShow) {
    mercaderista_currentPane = paneId;
    mercaderista_closeSidebarMobile();
    document.querySelectorAll('#myTabHomeContent .tab-pane').forEach((p) => {
        p.classList.remove('show', 'active');
    });
    const pane = document.getElementById(paneId);
    if (pane) pane.classList.add('show', 'active');
    document.querySelectorAll('#myTabHome .nav-link').forEach((l) => {
        l.classList.remove('active');
        l.setAttribute('aria-selected', 'false');
    });
    const tabLink = document.querySelector(`#myTabHome a[href="#${paneId}"]`);
    if (tabLink) {
        tabLink.classList.add('active');
        tabLink.setAttribute('aria-selected', 'true');
    }
    mercaderista_setActiveCard(cardId);
    if (typeof afterShow === 'function') afterShow();
}

function mercaderista_showHome() {
    mercaderista_teardown_resumen();
    mercaderista_showPanel('uno', 'btnMenuMercHome', () => {
        mercaderista_toggle_qr_btn(true);
        mercaderista_cargar_clientes();
    });
}

function mercaderista_showPrecios() {
    mercaderista_teardown_resumen();
    mercaderista_showPanel('dos', 'btnMenuMercPrecios', () => {
        mercaderista_toggle_qr_btn(false);
        mercaderista_cargar_precios();
    });
}

function mercaderista_ensure_visitas_core() {
    if (window.MercVisitasCore) return Promise.resolve();
    return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = MERC_VISITAS_CORE_URL + '?_se=' + Date.now();
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
    });
}

function mercaderista_teardown_resumen() {
    if (window.MercVisitasCore) {
        try { MercVisitasCore.destroy(); } catch (e) { /* ignore */ }
    }
    const host = document.getElementById('mercaderistaResumenHost');
    if (host) host.innerHTML = '';
}

function mercaderista_showResumen() {
    mercaderista_showPanel('tres', 'btnMenuMercResumen', () => {
        mercaderista_toggle_qr_btn(false);
        const host = document.getElementById('mercaderistaResumenHost');
        if (host) host.innerHTML = `<div class="text-center py-4">${GlobalLoader}</div>`;
        mercaderista_ensure_visitas_core()
            .then(() => {
                const hostEl = document.getElementById('mercaderistaResumenHost');
                if (!hostEl || !window.MercVisitasCore) return;
                const savedRoot = root;
                root = hostEl;
                MercVisitasCore.init({
                    prefix: 'SelfMerc',
                    titulo: 'Mi resumen de visitas',
                    lockEmpleado: true,
                    getSucursal: () => GlobalEmpnit || '%',
                    getCodemp: () => Number(GlobalCodUsuario) || 0,
                });
                root = savedRoot;
            })
            .catch(() => {
                const hostEl = document.getElementById('mercaderistaResumenHost');
                if (hostEl) hostEl.innerHTML = '<div class="text-center text-danger py-4">No se pudo cargar el resumen de visitas</div>';
            });
    });
}

function mercaderista_toggle_qr_btn(visible) {
    const btn = document.getElementById('btnMercaderistaCameraQR');
    if (btn) btn.style.display = visible ? '' : 'none';
}

function getView() {
    const view = {
        body: () => `
            <div class="proveedor-layout">
                <div class="proveedor-header-card card shadow-sm mb-3">
                    <div class="card-body py-2 px-3">
                        <div class="row align-items-center no-gutters">
                            <div class="col-auto pr-2">
                                <img src="./favicon.png" width="50" height="50" alt="Logo">
                            </div>
                            <div class="col">
                                <h5 class="negrita text-white mb-0">INICIO MERCADERISTA</h5>
                                <small class="text-white-50 negrita d-block" id="lbMercaderistaEmpresa"></small>
                            </div>
                        </div>
                    </div>
                </div>
                <button type="button" class="btn proveedor-menu-toggle d-md-none" id="btnMercaderistaMenuToggle" title="Menú de opciones">
                    <i class="fal fa-bars"></i><span>Menú</span>
                </button>
                <div class="proveedor-sidebar-backdrop d-md-none" id="mercaderistaSidebarBackdrop"></div>

                <div class="row proveedor-main-row">
                    <div class="col-12 col-md-2 proveedor-sidebar" id="mercaderistaSidebar">
                        <div class="proveedor-sidebar__scroll">
                            ${view.menu()}
                        </div>
                    </div>
                    <div class="col-12 col-md-10 proveedor-tab-area">
                        <div class="tab-content" id="myTabHomeContent">
                            <div class="tab-pane fade show active" id="uno" role="tabpanel">
                                ${view.vista_inicio()}
                            </div>
                            <div class="tab-pane fade" id="dos" role="tabpanel">
                                ${view.vista_precios()}
                            </div>
                            <div class="tab-pane fade" id="tres" role="tabpanel">
                                <div id="mercaderistaResumenHost"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <ul class="nav nav-tabs hidden" id="myTabHome" role="tablist">
                    <li class="nav-item"><a class="nav-link active" id="tab-uno" data-toggle="tab" href="#uno"></a></li>
                    <li class="nav-item"><a class="nav-link" id="tab-dos" data-toggle="tab" href="#dos"></a></li>
                    <li class="nav-item"><a class="nav-link" id="tab-tres" data-toggle="tab" href="#tres"></a></li>
                </ul>

                ${view.modal_actividades()}
                ${view.modal_no_visitado()}
                ${view.modal_faltantes()}
                ${view.modal_detalle_visita()}
                ${view.modal_fotos_actividad()}
                ${view.modal_faltantes_lista()}
                ${view.modal_camara_qr()}

                <button type="button" class="btn btn-danger btn-xl btn-bottom-middle btn-circle shadow hand"
                    id="btnMercaderistaCameraQR" title="Buscar cliente por QR">
                    <i class="fal fa-camera"></i>
                </button>
            </div>
        `,
        menu: () => {
            const items = [
                { id: 'btnMenuMercHome', label: 'Inicio', icon: 'fa-home', color: 'primary' },
                { id: 'btnMenuMercResumen', label: 'Resumen visitas', icon: 'fa-clipboard-list', color: 'info' },
                { id: 'btnMenuMercPrecios', label: 'Precios', icon: 'fa-tags', color: 'success' },
            ];
            return items.map((item) => `
                <div class="card proveedor-menu-card hand" id="${item.id}">
                    <div class="card-body d-flex align-items-center flex-wrap">
                        <i class="fal ${item.icon} text-${item.color} mr-2 proveedor-menu-icon"></i>
                        <span class="negrita proveedor-menu-label">${item.label}</span>
                    </div>
                </div>
            `).join('');
        },
        vista_inicio: () => `
            <div class="row mb-2">
                <div class="col-6 mb-2">
                    <div class="card card-rounded shadow h-100 border-0">
                        <div class="card-body p-3">
                            <label class="negrita text-secondary small mb-1" for="txtMercaderistaFecha">Fecha del día</label>
                            <input type="date" class="form-control negrita text-base border-base" id="txtMercaderistaFecha">
                        </div>
                    </div>
                </div>
                <div class="col-6 mb-2">
                    <div class="card card-rounded shadow h-100 border-0 bg-base">
                        <div class="card-body p-3 text-white">
                            <h6 class="negrita text-secondary mb-1">Clientes del día</h6>
                            <h3 class="negrita text-secondary mb-0" id="lbMercaderistaTotalClientes">0</h3>
                            <small class="text-info-50 text-info" id="lbMercaderistaDiaLabel">--</small>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card card-rounded shadow border-0">
                <div class="card-body p-2 p-md-3">

                    <div class="row align-items-end mb-2">
                        <div class="col-6">
                            <label class="negrita text-secondary small mb-1" for="cmbMercaderistaDia">Día de visita</label>
                            <select class="form-control negrita text-danger border-danger" id="cmbMercaderistaDia">
                                <option value="LUNES">LUNES</option>
                                <option value="MARTES">MARTES</option>
                                <option value="MIERCOLES">MIERCOLES</option>
                                <option value="JUEVES">JUEVES</option>
                                <option value="VIERNES">VIERNES</option>
                                <option value="SABADO">SABADO</option>
                                <option value="DOMINGO">DOMINGO</option>
                                <option value="OTROS">OTROS</option>
                            </select>
                        </div>
                        <div class="col-6">
                            <label class="negrita text-secondary small mb-1" for="cmbMercaderistaEstadoVisita">Estado</label>
                            <select class="form-control negrita text-base" id="cmbMercaderistaEstadoVisita">
                                <option value="PENDIENTE" selected>PENDIENTE</option>
                                <option value="ENCURSO">EN CURSO</option>
                                <option value="VISITADO">FINALIZADO</option>
                            </select>
                        </div>
                   
                    </div>

                    <div class="row align-items-end mb-2">
                        <div class="col-12">
                            <label class="negrita text-secondary small mb-1" for="txtMercaderistaBuscar">Buscar</label>
                            <div class="d-flex align-items-stretch">
                                <span id="btnMercaderistaAlcance" class="merc-alcance-badge merc-alcance-badge--propios hand"
                                    title="Cambiar entre clientes propios y ajenos"
                                    onclick="mercaderista_toggle_alcance()">PROPIOS</span>
                                <input type="search" class="form-control merc-alcance-buscar" id="txtMercaderistaBuscar"
                                    placeholder="Buscar por código, cliente, negocio o dirección..."
                                    oninput="mercaderista_filtrar_clientes()"
                                    onkeydown="mercaderista_on_buscar_keydown(event)">
                            </div>
                            <style>
                                .merc-alcance-badge {
                                    display: inline-flex;
                                    align-items: center;
                                    justify-content: center;
                                    min-width: 92px;
                                    padding: 0 12px;
                                    font-size: 0.8rem;
                                    font-weight: 700;
                                    letter-spacing: 0.03em;
                                    border-radius: 4px 0 0 4px;
                                    white-space: nowrap;
                                    user-select: none;
                                    flex-shrink: 0;
                                }
                                .merc-alcance-badge--propios { background: #28a745; color: #fff; }
                                .merc-alcance-badge--ajenos { background: #dc3545; color: #fff; }
                                .merc-alcance-buscar {
                                    border-top-left-radius: 0;
                                    border-bottom-left-radius: 0;
                                }
                            </style>
                        </div>
                    </div>

                    <div id="tblMercaderistaClientesCards" class="d-md-none"></div>

                    <div class="table-responsive d-none d-md-block">
                        <table class="table table-sm table-bordered table-hover mb-0" id="tblMercaderistaClientes" style="min-width:720px">
                            <thead class="bg-base text-white">
                                <tr>
                                    <th>TIPO</th>
                                    <th>NEGOCIO</th>
                                    <th>CLIENTE</th>
                                    <th>DIRECCIÓN</th>
                                    <th>MUNICIPIO</th>
                                    <th class="text-center">ACCIONES</th>
                                </tr>
                            </thead>
                            <tbody id="tblDataMercaderistaClientes"></tbody>
                        </table>
                    </div>
                </div>
            </div>
        `,
        vista_precios: () => `
            <div class="card card-rounded shadow border-0">
                <div class="card-body p-2 p-md-3">
                    <div class="row align-items-end mb-2">
                        <div class="col-12">
                            <label class="negrita text-secondary small mb-1" for="txtMercaderistaBuscarPrecios">Buscar</label>
                            <input type="search" class="form-control" id="txtMercaderistaBuscarPrecios"
                                placeholder="Buscar por código, producto o medida..."
                                oninput="mercaderista_filtrar_precios()">
                        </div>
                    </div>
                    <div id="tblMercaderistaPreciosCards" class="d-md-none"></div>

                    <div class="table-responsive d-none d-md-block">
                        <table class="table table-sm table-bordered table-hover mb-0" id="tblMercaderistaPrecios" style="min-width:640px">
                            <thead class="bg-base text-white">
                                <tr>
                                    <th>PRODUCTO</th>
                                    <th>MEDIDA</th>
                                    <th class="text-center">EQUIVALE</th>
                                    <th class="text-right">PRECIO</th>
                                </tr>
                            </thead>
                            <tbody id="tblDataMercaderistaPrecios">
                                <tr><td colspan="4" class="text-center text-muted py-3">Cargando precios...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `,
        modal_actividades: () => `
            <div class="modal fade" id="modalMercaderistaActividades" tabindex="-1" role="dialog" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered modal-lg" role="document">
                    <div class="modal-content border-0 shadow">
                        <div class="modal-header bg-info py-2">
                            <h5 class="modal-title text-white negrita mb-0">Actividades</h5>
                            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Cerrar"><span>&times;</span></button>
                        </div>
                        <div class="modal-body p-3">
                            <p class="negrita mb-3" id="lbMercActividadesCliente"></p>

                            <div class="card border shadow-sm mb-3">
                                <div class="card-body p-2">
                                    <div class="d-flex align-items-center mb-2">
                                        <i class="fal fa-warehouse fa-2x text-info mr-2"></i>
                                        <span class="negrita text-base">OTA</span>
                                    </div>
                                    <div class="row">
                                        <div class="col-6">
                                            <label class="small negrita text-secondary">Foto antes</label>
                                            <input type="file" accept="image/*" class="form-control-file" id="fileMercOtaAntes"
                                                onchange="mercaderista_act_foto_change('ota_antes', this)">
                                            <small class="text-muted" id="lblMercOtaAntes"></small>
                                        </div>
                                        <div class="col-6">
                                            <label class="small negrita text-secondary">Foto después</label>
                                            <input type="file" accept="image/*" class="form-control-file" id="fileMercOtaDespues"
                                                onchange="mercaderista_act_foto_change('ota_despues', this)">
                                            <small class="text-muted" id="lblMercOtaDespues"></small>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="card border shadow-sm mb-3">
                                <div class="card-body p-2">
                                    <div class="d-flex align-items-center mb-2">
                                        <i class="fal fa-window-maximize fa-2x text-success mr-2"></i>
                                        <span class="negrita text-base">VITRINAS</span>
                                    </div>
                                    <div class="row">
                                        <div class="col-6">
                                            <label class="small negrita text-secondary">Foto antes</label>
                                            <input type="file" accept="image/*" class="form-control-file" id="fileMercVitrinasAntes"
                                                onchange="mercaderista_act_foto_change('vitrinas_antes', this)">
                                            <small class="text-muted" id="lblMercVitrinasAntes"></small>
                                        </div>
                                        <div class="col-6">
                                            <label class="small negrita text-secondary">Foto después</label>
                                            <input type="file" accept="image/*" class="form-control-file" id="fileMercVitrinasDespues"
                                                onchange="mercaderista_act_foto_change('vitrinas_despues', this)">
                                            <small class="text-muted" id="lblMercVitrinasDespues"></small>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="card border shadow-sm mb-3">
                                <div class="card-body p-2">
                                    <div class="d-flex align-items-center mb-2">
                                        <i class="fal fa-tint fa-2x text-primary mr-2"></i>
                                        <span class="negrita text-base">DETERGENTES</span>
                                    </div>
                                    <div class="row">
                                        <div class="col-6">
                                            <label class="small negrita text-secondary">Foto antes</label>
                                            <input type="file" accept="image/*" class="form-control-file" id="fileMercDetergentesAntes"
                                                onchange="mercaderista_act_foto_change('detergentes_antes', this)">
                                            <small class="text-muted" id="lblMercDetergentesAntes"></small>
                                        </div>
                                        <div class="col-6">
                                            <label class="small negrita text-secondary">Foto después</label>
                                            <input type="file" accept="image/*" class="form-control-file" id="fileMercDetergentesDespues"
                                                onchange="mercaderista_act_foto_change('detergentes_despues', this)">
                                            <small class="text-muted" id="lblMercDetergentesDespues"></small>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="card border shadow-sm mb-2">
                                <div class="card-body p-2">
                                    <div class="d-flex align-items-center mb-2">
                                        <i class="fal fa-bullhorn fa-2x text-warning mr-2"></i>
                                        <span class="negrita text-base">POP</span>
                                    </div>
                                    <div class="row">
                                        <div class="col-6">
                                            <label class="small negrita text-secondary">Foto antes</label>
                                            <input type="file" accept="image/*" class="form-control-file" id="fileMercPopAntes"
                                                onchange="mercaderista_act_foto_change('pop_antes', this)">
                                            <small class="text-muted" id="lblMercPopAntes"></small>
                                        </div>
                                        <div class="col-6">
                                            <label class="small negrita text-secondary">Foto después</label>
                                            <input type="file" accept="image/*" class="form-control-file" id="fileMercPopDespues"
                                                onchange="mercaderista_act_foto_change('pop_despues', this)">
                                            <small class="text-muted" id="lblMercPopDespues"></small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer py-2 d-flex justify-content-between">
                            <button type="button" class="btn btn-secondary btn-sm" id="btnMercaderistaCancelarActividades">Cancelar</button>
                            <button type="button" class="btn btn-info btn-sm hand" id="btnMercaderistaGuardarActividades">
                                <i class="fal fa-save mr-1"></i> Guardar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `,
        modal_no_visitado: () => `
            <div class="modal fade" id="modalMercaderistaNoVisitado" tabindex="-1" role="dialog" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered" role="document">
                    <div class="modal-content border-0 shadow">
                        <div class="modal-header bg-warning py-2">
                            <h5 class="modal-title negrita mb-0">No visitado</h5>
                            <button type="button" class="close" data-dismiss="modal" aria-label="Cerrar"><span>&times;</span></button>
                        </div>
                        <div class="modal-body p-3">
                            <p class="negrita mb-2" id="lbMercNoVisitadoCliente"></p>
                            <div class="form-group mb-0">
                                <label class="negrita text-secondary" for="cmbMercaderistaMotivoNoVisita">Motivo por el que no se visitó</label>
                                <select class="form-control negrita" id="cmbMercaderistaMotivoNoVisita">
                                    <option value="TIENDA CERRADA">TIENDA CERRADA</option>
                                    <option value="NO ESTA EL ENCARGADO">NO ESTA EL ENCARGADO</option>
                                    <option value="PASO BLOQUEADO">PASO BLOQUEADO</option>
                                    <option value="CLIENTE NO PERMITIO">CLIENTE NO PERMITIO</option>
                                    <option value="NO SE LLEGO">NO SE LLEGO</option>
                                </select>
                            </div>
                        </div>
                        <div class="modal-footer py-2">
                            <button type="button" class="btn btn-secondary btn-sm" data-dismiss="modal">Cancelar</button>
                            <button type="button" class="btn btn-warning btn-sm hand" id="btnMercaderistaGuardarNoVisita">
                                <i class="fal fa-check mr-1"></i> Registrar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `,
        modal_faltantes: () => `
            <div class="modal fade" id="modalMercaderistaFaltantes" tabindex="-1" role="dialog" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered modal-xl" role="document">
                    <div class="modal-content border-0 shadow">
                        <div class="modal-header bg-primary py-2">
                            <h5 class="modal-title text-white negrita mb-0">Faltantes</h5>
                            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Cerrar"><span>&times;</span></button>
                        </div>
                        <div class="modal-body p-3">
                            <p class="negrita mb-2" id="lbMercFaltantesCliente"></p>
                            <p class="text-muted small mb-3">Marque los productos faltantes del cliente.</p>
                            <div class="table-responsive" style="max-height:55vh;overflow-y:auto">
                                <table class="table table-sm table-bordered table-hover mb-0">
                                    <thead class="bg-base text-white">
                                        <tr>
                                            <th class="text-center" style="width:48px"></th>
                                            <th>CÓDIGO</th>
                                            <th>PRODUCTO</th>
                                            <th>MARCA</th>
                                        </tr>
                                    </thead>
                                    <tbody id="tblMercaderistaFaltantes">
                                        <tr><td colspan="4" class="text-center text-muted py-4">Cargando productos...</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div class="modal-footer py-2 d-flex justify-content-between">
                            <button type="button" class="btn btn-secondary btn-sm" data-dismiss="modal">Cancelar</button>
                            <button type="button" class="btn btn-primary btn-sm hand" id="btnMercaderistaGuardarFaltantes">
                                <i class="fal fa-save mr-1"></i> Guardar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `,
        modal_detalle_visita: () => `
            <div class="modal fade" id="modalMercaderistaDetalleVisita" tabindex="-1" role="dialog" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered" role="document">
                    <div class="modal-content border-0 shadow">
                        <div class="modal-header bg-secondary py-2">
                            <h5 class="modal-title text-white negrita mb-0">Detalle de visita</h5>
                            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Cerrar"><span>&times;</span></button>
                        </div>
                        <div class="modal-body p-3" id="bodyMercaderistaDetalleVisita">
                            <div class="text-center text-muted py-3">Cargando...</div>
                        </div>
                        <div class="modal-footer py-2">
                            <button type="button" class="btn btn-secondary btn-sm" data-dismiss="modal">Cerrar</button>
                        </div>
                    </div>
                </div>
            </div>
        `,
        modal_fotos_actividad: () => `
            <div class="modal fade" id="modalMercaderistaFotosActividad" tabindex="-1" role="dialog" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered modal-lg" role="document">
                    <div class="modal-content border-0 shadow">
                        <div class="modal-header bg-info py-2">
                            <h5 class="modal-title text-white negrita mb-0" id="lbMercaderistaFotosTitulo">Fotos</h5>
                            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Cerrar"><span>&times;</span></button>
                        </div>
                        <div class="modal-body p-3" id="bodyMercaderistaFotosActividad"></div>
                        <div class="modal-footer py-2">
                            <button type="button" class="btn btn-secondary btn-sm" data-dismiss="modal">Cerrar</button>
                        </div>
                    </div>
                </div>
            </div>
        `,
        modal_faltantes_lista: () => `
            <div class="modal fade" id="modalMercaderistaFaltantesLista" tabindex="-1" role="dialog" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered modal-lg" role="document">
                    <div class="modal-content border-0 shadow">
                        <div class="modal-header bg-primary py-2">
                            <h5 class="modal-title text-white negrita mb-0">Faltantes registrados</h5>
                            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Cerrar"><span>&times;</span></button>
                        </div>
                        <div class="modal-body p-3" id="bodyMercaderistaFaltantesLista"></div>
                        <div class="modal-footer py-2">
                            <button type="button" class="btn btn-secondary btn-sm" data-dismiss="modal">Cerrar</button>
                        </div>
                    </div>
                </div>
            </div>
        `,
        modal_camara_qr: () => `
            <div class="modal fade" id="modalMercaderistaBarcode" tabindex="-1" role="dialog" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered modal-lg" role="document">
                    <div class="modal-content border-0 shadow">
                        <div class="modal-header bg-danger py-2">
                            <h5 class="modal-title text-white negrita mb-0">Lectura de código QR</h5>
                            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Cerrar"><span>&times;</span></button>
                        </div>
                        <div class="modal-body p-3">
                            <div id="rootMercaderistaBarcode" class="text-center"></div>
                        </div>
                        <div class="modal-footer py-2">
                            <button type="button" class="btn btn-secondary btn-sm" data-dismiss="modal">Cerrar</button>
                        </div>
                    </div>
                </div>
            </div>
        `,
    };

    const root = document.getElementById('root');
    root.innerHTML = view.body();
}

function mercaderista_esc(val) {
    return String(val == null ? '' : val)
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'");
}

function mercaderista_hora_actual() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function mercaderista_fecha_partes() {
    const fecha = document.getElementById('txtMercaderistaFecha')?.value || F.getFecha();
    const p = fecha.split('-');
    return {
        fecha,
        mes: Number(p[1]) || 0,
        anio: Number(p[0]) || 0,
    };
}

function mercaderista_limpiar_fotos_actividades() {
    mercaderista_act_fotos = {
        ota_antes: null, ota_despues: null,
        vitrinas_antes: null, vitrinas_despues: null,
        detergentes_antes: null, detergentes_despues: null,
        pop_antes: null, pop_despues: null,
    };
    ['fileMercOtaAntes', 'fileMercOtaDespues', 'fileMercVitrinasAntes', 'fileMercVitrinasDespues', 'fileMercDetergentesAntes', 'fileMercDetergentesDespues', 'fileMercPopAntes', 'fileMercPopDespues']
        .forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
    ['lblMercOtaAntes', 'lblMercOtaDespues', 'lblMercVitrinasAntes', 'lblMercVitrinasDespues', 'lblMercDetergentesAntes', 'lblMercDetergentesDespues', 'lblMercPopAntes', 'lblMercPopDespues']
        .forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.innerText = '';
        });
}

function mercaderista_act_foto_change(key, input) {
    const file = input?.files?.[0] || null;
    mercaderista_act_fotos[key] = file;
    const lblMap = {
        ota_antes: 'lblMercOtaAntes',
        ota_despues: 'lblMercOtaDespues',
        vitrinas_antes: 'lblMercVitrinasAntes',
        vitrinas_despues: 'lblMercVitrinasDespues',
        detergentes_antes: 'lblMercDetergentesAntes',
        detergentes_despues: 'lblMercDetergentesDespues',
        pop_antes: 'lblMercPopAntes',
        pop_despues: 'lblMercPopDespues',
    };
    const lbl = document.getElementById(lblMap[key]);
    if (lbl) lbl.innerText = file ? file.name : '';
}

function mercaderista_actividad_tiene_foto(prefijo) {
    return !!(mercaderista_act_fotos[`${prefijo}_antes`] && mercaderista_act_fotos[`${prefijo}_despues`]);
}

function mercaderista_actividad_validar_pares_foto() {
    const grupos = [
        { key: 'ota', label: 'OTA' },
        { key: 'vitrinas', label: 'VITRINAS' },
        { key: 'detergentes', label: 'DETERGENTES' },
        { key: 'pop', label: 'POP' },
    ];

    for (const g of grupos) {
        const antes = !!mercaderista_act_fotos[`${g.key}_antes`];
        const despues = !!mercaderista_act_fotos[`${g.key}_despues`];
        if (antes && !despues) {
            return `En ${g.label} agregó la foto ANTES; también debe agregar la foto DESPUÉS.`;
        }
        if (despues && !antes) {
            return `En ${g.label} agregó la foto DESPUÉS; también debe agregar la foto ANTES.`;
        }
    }

    const completo = grupos.some((g) => mercaderista_actividad_tiene_foto(g.key));
    if (!completo) {
        return 'Debe completar al menos una actividad con foto ANTES y DESPUÉS (OTA, Vitrinas, Detergentes o POP).';
    }
    return '';
}

// Carpeta destino en pCloud (webdav) para las fotos del mercaderista
var MERCADERISTA_STORAGE_FOLDER = '/XELASOL';
var MERCADERISTA_FOTO_MAX_MB = 10;
var MERCADERISTA_FOTO_ORIGEN_MAX_MB = 50;
var MERCADERISTA_FOTO_MAX_LADO = 1920;

function mercaderista_fecha_ddmmyy(fecha) {
    // fecha llega como YYYY-MM-DD
    const p = String(fecha || '').split('-');
    if (p.length < 3) return String(fecha || '');
    const yy = String(p[0]).slice(-2);
    return `${p[2]}-${p[1]}-${yy}`;
}

function mercaderista_file_ext(file) {
    const name = (file && file.name) || '';
    const dot = name.lastIndexOf('.');
    let ext = dot >= 0 ? name.slice(dot).toLowerCase() : '';
    if (!ext) ext = '.jpg';
    return ext;
}

function mercaderista_load_image(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(url);
            resolve(img);
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('No se pudo leer la imagen'));
        };
        img.src = url;
    });
}

function mercaderista_canvas_to_blob(canvas, quality) {
    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (!blob) reject(new Error('No se pudo comprimir la imagen'));
            else resolve(blob);
        }, 'image/jpeg', quality);
    });
}

function mercaderista_draw_scaled(img, maxLado) {
    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;
    if (!width || !height) throw new Error('Dimensiones de imagen invalidas');

    const scale = Math.min(1, maxLado / Math.max(width, height));
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    return canvas;
}

/** Reduce la foto a JPEG <= 10MB (redimensiona y baja calidad si hace falta). */
async function mercaderista_comprimir_foto(file) {
    if (!file) throw new Error('foto requerida');

    const origenMax = MERCADERISTA_FOTO_ORIGEN_MAX_MB * 1024 * 1024;
    if (file.size > origenMax) {
        throw new Error(`La foto ${file.name || ''} supera ${MERCADERISTA_FOTO_ORIGEN_MAX_MB}MB y no se puede procesar`);
    }

    const maxBytes = MERCADERISTA_FOTO_MAX_MB * 1024 * 1024;
    const img = await mercaderista_load_image(file);

    let maxLado = MERCADERISTA_FOTO_MAX_LADO;
    let bestBlob = null;

    for (let intento = 0; intento < 4; intento++) {
        const canvas = mercaderista_draw_scaled(img, maxLado);
        let quality = 0.82;
        for (let q = 0; q < 6; q++) {
            const blob = await mercaderista_canvas_to_blob(canvas, quality);
            bestBlob = blob;
            if (blob.size <= maxBytes) {
                const baseName = String(file.name || 'foto').replace(/\.[^.]+$/, '');
                try {
                    return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg', lastModified: Date.now() });
                } catch (e) {
                    blob.name = `${baseName}.jpg`;
                    return blob;
                }
            }
            quality = Math.max(0.45, quality - 0.08);
        }
        maxLado = Math.max(960, Math.round(maxLado * 0.75));
    }

    if (bestBlob && bestBlob.size <= maxBytes) {
        const baseName = String(file.name || 'foto').replace(/\.[^.]+$/, '');
        try {
            return new File([bestBlob], `${baseName}.jpg`, { type: 'image/jpeg', lastModified: Date.now() });
        } catch (e) {
            bestBlob.name = `${baseName}.jpg`;
            return bestBlob;
        }
    }

    throw new Error(`No se pudo reducir la foto ${file.name || ''} a ${MERCADERISTA_FOTO_MAX_MB}MB`);
}

function mercaderista_blob_to_hex(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const bytes = new Uint8Array(reader.result);
            const hexParts = new Array(bytes.length);
            for (let i = 0; i < bytes.length; i++) {
                hexParts[i] = bytes[i].toString(16).padStart(2, '0');
            }
            resolve(hexParts.join(''));
        };
        reader.onerror = (e) => reject(e);
        reader.readAsArrayBuffer(blob);
    });
}

function mercaderista_subir_foto_hex(fileComp, nameOut) {
    return mercaderista_blob_to_hex(fileComp).then((hex) => axios.post('/storage/upload', {
        hex,
        filename: nameOut,
        folder: MERCADERISTA_STORAGE_FOLDER,
        overwrite: true,
    }, { timeout: 300000 })).then((resp) => {
        if (!resp.data || resp.data.ok !== true) throw new Error(resp.data?.error || 'upload');
        return nameOut;
    });
}

function mercaderista_subir_foto_normal(fileComp, nameOut) {
    const formData = new FormData();
    formData.append('file', fileComp, nameOut);
    formData.append('filename', nameOut);
    formData.append('folder', MERCADERISTA_STORAGE_FOLDER);
    formData.append('overwrite', 'true');

    return axios.post('/storage/upload-file', formData, {
        timeout: 300000,
    }).then((resp) => {
        if (!resp.data || resp.data.ok !== true) throw new Error(resp.data?.error || 'upload');
        return nameOut;
    }).catch((err) => {
        console.warn('[mercaderista] upload-file fallo, intentando hex', err?.response?.status || err?.message);
        return mercaderista_subir_foto_hex(fileComp, nameOut);
    });
}

function mercaderista_subir_foto_directa(fileComp, nameOut) {
    return axios.post('/storage/direct-upload-init', {
        token: TOKEN,
        filename: nameOut,
        folder: MERCADERISTA_STORAGE_FOLDER,
        overwrite: true,
    }, { timeout: 60000 }).then((resp) => {
        if (!resp.data || resp.data.ok !== true) {
            throw new Error(resp.data?.error || 'direct-upload-init');
        }
        const d = resp.data;
        const params = new URLSearchParams();
        params.set('auth', d.auth);
        params.set('path', d.path);
        params.set('overwrite', d.overwrite ? '1' : '0');
        const uploadUrl = `${d.upload_url}?${params.toString()}`;

        const fd = new FormData();
        fd.append('filename', nameOut);
        fd.append('file', fileComp, nameOut);

        return axios.post(uploadUrl, fd, {
            timeout: 120000,
            withCredentials: false,
        }).then((upResp) => {
            const body = upResp && upResp.data;
            if (body && Number(body.result) === 0) return nameOut;
            const msg = body && (body.error || body.errormsg) ? (body.error || body.errormsg) : 'pCloud upload';
            throw new Error(msg);
        });
    });
}

function mercaderista_subir_foto(file, filename) {
    if (!file) return Promise.reject(new Error('foto requerida'));

    return mercaderista_comprimir_foto(file).then((fileComp) => {
        const nameOut = String(filename || fileComp.name || 'foto.jpg').replace(/\.[^.]+$/, '.jpg');
        const useDirect = typeof subida_fotos_directa_activa === 'function'
            ? subida_fotos_directa_activa()
            : (String(get_setting('SUBIDA FOTOS DIRECTA/NORMAL', 'NO')).toUpperCase() === 'SI');

        if (!useDirect) {
            return mercaderista_subir_foto_normal(fileComp, nameOut);
        }

        return mercaderista_subir_foto_directa(fileComp, nameOut).catch((err) => {
            console.warn('[mercaderista] subida directa fallo, modo normal', err?.response?.status || err?.message || err);
            return mercaderista_subir_foto_normal(fileComp, nameOut);
        });
    });
}

function mercaderista_guardar_visita(payload) {
    return axios.post('/clientes/mercaderista_visita_guardar', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        codemp: GlobalCodUsuario,
        ...payload,
    });
}

function mercaderista_iniciar_visita_api(payload) {
    return axios.post('/clientes/mercaderista_visita_iniciar', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        codemp: GlobalCodUsuario,
        ...payload,
    });
}

function mercaderista_mensaje_error_visita(errOrResponse, fallback) {
    const data = errOrResponse && errOrResponse.data
        ? errOrResponse.data
        : errOrResponse && errOrResponse.response
            ? errOrResponse.response.data
            : errOrResponse;
    if (data && typeof data === 'object') {
        const rs = data.recordset && data.recordset[0];
        if (rs && rs.MENSAJE) return String(rs.MENSAJE);
        if (rs && rs.RESULT === 'existe') return 'Ya hay una visita para este cliente en la fecha seleccionada';
        if (rs && rs.RESULT === 'sin_cliente') return 'El cliente no existe en esta sucursal';
        if (rs && rs.RESULT === 'error') return 'No se pudo iniciar la visita';
    }
    if (data === 'error') return fallback || 'No se pudo iniciar la visita';
    if (errOrResponse && errOrResponse.message && errOrResponse.message !== 'error') {
        return String(errOrResponse.message);
    }
    return fallback || 'No se pudo iniciar la visita';
}

function mercaderista_aviso_error_detalle(titulo, detalle) {
    const text = String(detalle || '').trim();
    if (typeof Swal !== 'undefined' && Swal.fire) {
        Swal.fire({
            type: 'error',
            title: titulo || 'Error',
            text: text || titulo || 'Ocurrió un error',
            showConfirmButton: true,
            confirmButtonText: 'Entendido',
        });
        return;
    }
    F.AvisoError(text || titulo || 'Ocurrió un error');
}

function mercaderista_finalizar_visita_api(payload) {
    return axios.post('/clientes/mercaderista_visita_finalizar', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        codemp: GlobalCodUsuario,
        ...payload,
    });
}

function mercaderista_sanitize_filename(filename) {
    return String(filename || '')
        .replace(/[/\\]/g, '_')
        .replace(/\s+/g, '_')
        .trim();
}

function mercaderista_remote_path(filename) {
    const name = mercaderista_sanitize_filename(filename);
    if (!name) return '';
    return `${MERCADERISTA_STORAGE_FOLDER}/${name}`;
}

function mercaderista_cargar_foto_pcloud(filename) {
    const rp = mercaderista_remote_path(filename);
    if (!rp) return Promise.resolve(null);
    return axios.post('/storage/file', { remote_path: rp, as_base64: true })
        .then((resp) => {
            if (!resp.data || resp.data.ok !== true || !resp.data.data_base64) return null;
            const mime = resp.data.mime_type || 'image/jpeg';
            return `data:${mime};base64,${resp.data.data_base64}`;
        })
        .catch(() => null);
}

function mercaderista_foto_bloque_html(label, dataUrl, filename) {
    if (!dataUrl) {
        const hint = String(filename || '').trim()
            ? `<small class="text-muted d-block mt-1">${String(filename).trim()}</small>`
            : '';
        return `
            <div class="col-6 mb-2">
                <label class="small negrita text-secondary d-block mb-1">${label}</label>
                <div class="border rounded text-center text-muted py-4 small">Sin foto en pCloud${hint}</div>
            </div>`;
    }
    return `
        <div class="col-6 mb-2">
            <label class="small negrita text-secondary d-block mb-1">${label}</label>
            <img src="${dataUrl}" alt="${label}"
                class="img-fluid rounded border shadow-sm merc-foto-preview hand"
                title="Doble clic para ver a tamaño completo"
                style="max-height:280px;object-fit:contain;width:100%;cursor:zoom-in"
                data-merc-foto-label="${String(label).replace(/"/g, '&quot;')}">
            <small class="text-muted d-block mt-1">Doble clic para ampliar</small>
        </div>`;
}

function mercaderista_ensure_lightbox() {
    if (document.getElementById('mercFotoLightbox')) return;
    const wrap = document.createElement('div');
    wrap.id = 'mercFotoLightbox';
    wrap.innerHTML = `
        <style>
            #mercFotoLightbox {
                display: none;
                position: fixed;
                inset: 0;
                z-index: 20000;
                background: rgba(15, 23, 42, 0.88);
                backdrop-filter: blur(6px);
                -webkit-backdrop-filter: blur(6px);
                align-items: center;
                justify-content: center;
                padding: 1rem;
            }
            #mercFotoLightbox.is-open { display: flex; }
            #mercFotoLightbox img {
                max-width: 96vw;
                max-height: 90vh;
                object-fit: contain;
                border-radius: 8px;
                box-shadow: 0 16px 48px rgba(0,0,0,.45);
                background: #111;
            }
            #mercFotoLightbox .merc-lb-caption {
                position: absolute;
                top: 12px;
                left: 50%;
                transform: translateX(-50%);
                color: #fff;
                font-weight: 700;
                font-size: 0.95rem;
                text-shadow: 0 1px 3px rgba(0,0,0,.6);
            }
            #mercFotoLightbox .merc-lb-close {
                position: absolute;
                top: 10px;
                right: 14px;
                border: 0;
                background: rgba(255,255,255,.15);
                color: #fff;
                width: 40px;
                height: 40px;
                border-radius: 50%;
                font-size: 1.25rem;
                cursor: pointer;
            }
        </style>
        <button type="button" class="merc-lb-close" title="Cerrar" aria-label="Cerrar">&times;</button>
        <div class="merc-lb-caption" id="mercFotoLightboxCaption"></div>
        <img id="mercFotoLightboxImg" alt="Foto ampliada" src="">
    `;
    document.body.appendChild(wrap);
    wrap.addEventListener('click', (e) => {
        if (e.target === wrap || e.target.classList.contains('merc-lb-close')) {
            mercaderista_cerrar_foto_completa();
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') mercaderista_cerrar_foto_completa();
    });
}

function mercaderista_ver_foto_completa(src, label) {
    if (!src) return;
    mercaderista_ensure_lightbox();
    const box = document.getElementById('mercFotoLightbox');
    const img = document.getElementById('mercFotoLightboxImg');
    const cap = document.getElementById('mercFotoLightboxCaption');
    if (img) img.src = src;
    if (cap) cap.textContent = label || 'Foto';
    if (box) box.classList.add('is-open');
}

function mercaderista_cerrar_foto_completa() {
    const box = document.getElementById('mercFotoLightbox');
    const img = document.getElementById('mercFotoLightboxImg');
    if (box) box.classList.remove('is-open');
    if (img) img.removeAttribute('src');
}

function mercaderista_on_fotos_dblclick(e) {
    const img = e.target.closest('img.merc-foto-preview');
    if (!img || !img.src) return;
    mercaderista_ver_foto_completa(img.src, img.getAttribute('data-merc-foto-label') || img.alt || 'Foto');
}

function mercaderista_celda_actividad_detalle(val, tipo, etiquetaBtn) {
    const si = Number(val) ? true : false;
    const btn = si
        ? `<button type="button" class="btn btn-outline-info btn-sm py-0 ml-2 merc-merc-btn-extra" data-tipo="${tipo}" title="${etiquetaBtn}">
                <i class="fal fa-eye mr-1"></i> Ver
           </button>`
        : '';
    return `
        <div class="d-flex align-items-center flex-wrap">
            ${mercaderista_fmt_si_no_html(si ? 1 : 0)}
            ${btn}
        </div>`;
}

function mercaderista_parse_faltantes_json(val) {
    const s = (val || '').trim();
    if (!s) return [];
    try {
        const arr = JSON.parse(s);
        return Array.isArray(arr) ? arr : [];
    } catch (e) {
        return [];
    }
}

function mercaderista_ver_fotos_actividad(tipo) {
    const r = mercaderista_detalle_actual;
    if (!r) return;
    const map = {
        ota: { titulo: 'Fotos OTA', antes: r.OTA_F_ANTES, despues: r.OTA_F_DESPUES },
        vitrinas: { titulo: 'Fotos Vitrinas', antes: r.VITRINAS_F_ANTES, despues: r.VITRINAS_F_DESPUES },
        detergentes: { titulo: 'Fotos Detergentes', antes: r.DETERGENTES_F_ANTES, despues: r.DETERGENTES_F_DESPUES },
        pop: { titulo: 'Fotos POP', antes: r.POP_F_ANTES, despues: r.POP_F_DESPUES },
    };
    const c = map[tipo];
    if (!c) return;
    const lb = document.getElementById('lbMercaderistaFotosTitulo');
    const body = document.getElementById('bodyMercaderistaFotosActividad');
    if (lb) lb.innerText = c.titulo;
    if (body) body.innerHTML = `<div class="text-center py-4">${GlobalLoader}</div>`;
    $('#modalMercaderistaFotosActividad').modal('show');
    Promise.all([mercaderista_cargar_foto_pcloud(c.antes), mercaderista_cargar_foto_pcloud(c.despues)])
        .then(([urlAntes, urlDespues]) => {
            if (body) {
                body.innerHTML = `
                    <div class="row">
                        ${mercaderista_foto_bloque_html('Antes', urlAntes, c.antes)}
                        ${mercaderista_foto_bloque_html('Después', urlDespues, c.despues)}
                    </div>`;
            }
        });
}

function mercaderista_ver_faltantes_lista() {
    const r = mercaderista_detalle_actual;
    if (!r) return;
    const items = mercaderista_parse_faltantes_json(r.FALTANTES);
    const body = document.getElementById('bodyMercaderistaFaltantesLista');
    if (!items.length) {
        if (body) body.innerHTML = '<div class="text-center text-muted py-3">No hay faltantes registrados</div>';
    } else if (body) {
        body.innerHTML = `
            <div class="table-responsive" style="max-height:55vh;overflow-y:auto">
                <table class="table table-sm table-bordered table-hover mb-0">
                    <thead class="bg-base text-white">
                        <tr><th>CÓDIGO</th><th>PRODUCTO</th></tr>
                    </thead>
                    <tbody>
                        ${items.map((p) => `<tr><td>${p.CODPROD || ''}</td><td>${p.DESPROD || ''}</td></tr>`).join('')}
                    </tbody>
                </table>
            </div>`;
    }
    $('#modalMercaderistaFaltantesLista').modal('show');
}

function mercaderista_on_detalle_extra_click(e) {
    const btn = e.target.closest('.merc-merc-btn-extra');
    if (!btn) return;
    const tipo = btn.getAttribute('data-tipo');
    if (tipo === 'faltantes') mercaderista_ver_faltantes_lista();
    else if (tipo === 'ota' || tipo === 'vitrinas' || tipo === 'detergentes' || tipo === 'pop') mercaderista_ver_fotos_actividad(tipo);
}

function mercaderista_filtrar_clientes() {
    if (mercaderista_alcance === 'AJENOS') return;
    const q = (document.getElementById('txtMercaderistaBuscar')?.value || '').toLowerCase().trim();
    document.querySelectorAll('#tblDataMercaderistaClientes tr').forEach((tr) => {
        tr.style.display = !q || tr.innerText.toLowerCase().includes(q) ? '' : 'none';
    });
    document.querySelectorAll('#tblMercaderistaClientesCards .merc-cliente-card').forEach((card) => {
        card.style.display = !q || card.innerText.toLowerCase().includes(q) ? '' : 'none';
    });
}

function mercaderista_sync_alcance_ui() {
    const badge = document.getElementById('btnMercaderistaAlcance');
    const txt = document.getElementById('txtMercaderistaBuscar');
    const esPropios = mercaderista_alcance !== 'AJENOS';
    if (badge) {
        badge.textContent = esPropios ? 'PROPIOS' : 'AJENOS';
        badge.classList.toggle('merc-alcance-badge--propios', esPropios);
        badge.classList.toggle('merc-alcance-badge--ajenos', !esPropios);
    }
    if (txt) {
        txt.placeholder = esPropios
            ? 'Buscar por código, cliente, negocio o dirección...'
            : 'Escriba y presione Enter para buscar en toda la sucursal...';
    }
}

function mercaderista_toggle_alcance() {
    mercaderista_alcance = mercaderista_alcance === 'PROPIOS' ? 'AJENOS' : 'PROPIOS';
    mercaderista_sync_alcance_ui();
    const txt = document.getElementById('txtMercaderistaBuscar');
    if (txt) txt.value = '';
    if (mercaderista_alcance === 'PROPIOS') {
        mercaderista_cargar_clientes();
        return;
    }
    mercaderista_pintar_clientes([], 'Busque un cliente y presione Enter');
}

function mercaderista_on_buscar_keydown(e) {
    if (e.key !== 'Enter' && e.keyCode !== 13) return;
    e.preventDefault();
    if (mercaderista_alcance === 'AJENOS') mercaderista_buscar_ajenos();
}

function mercaderista_pintar_clientes(rows, emptyMsg) {
    const container = document.getElementById('tblDataMercaderistaClientes');
    const cards = document.getElementById('tblMercaderistaClientesCards');
    const lbTotal = document.getElementById('lbMercaderistaTotalClientes');
    const estado = document.getElementById('cmbMercaderistaEstadoVisita')?.value || 'PENDIENTE';
    const vacio = emptyMsg || 'No hay clientes para este día';
    const list = rows || [];
    let str = '';
    let strCards = '';

    list.forEach((r) => {
        const acciones = mercaderista_acciones(r);
        const horaInicio = (estado === 'ENCURSO' && r.HORA_INICIO)
            ? `<div class="small text-info negrita mb-1"><i class="fal fa-clock mr-1"></i>Inicio ${r.HORA_INICIO}</div>`
            : '';
        const clienteHtml = mercaderista_cliente_celda_html(r);
        const codCard = `<div class="small text-muted mb-1">Cód. ${r.CODCLIENTE || ''}</div>`;
        str += `
                <tr>
                    <td>${r.TIPONEGOCIO || ''}</td>
                    <td>${r.NEGOCIO || ''}</td>
                    <td>${clienteHtml}</td>
                    <td>${r.DIRECCION || ''}</td>
                    <td>${r.DESMUN || ''}</td>
                    <td class="text-center">${acciones}</td>
                </tr>`;
        strCards += `
                <div class="card merc-cliente-card shadow-sm mb-2 border">
                    <div class="card-body p-2">
                        <div class="negrita text-base">${r.NOMBRE || ''}</div>
                        ${codCard}
                        <div class="small text-muted">${r.TIPONEGOCIO || ''} · ${r.NEGOCIO || ''}</div>
                        <div class="small">${r.DIRECCION || ''}</div>
                        <div class="small text-muted mb-2">${r.DESMUN || ''}</div>
                        ${horaInicio}
                        ${acciones}
                    </div>
                </div>`;
    });

    if (container) {
        container.innerHTML = str || `<tr><td colspan="6" class="text-center text-muted py-3">${vacio}</td></tr>`;
    }
    if (cards) {
        cards.innerHTML = strCards || `<div class="text-center text-muted py-3">${vacio}</div>`;
    }
    if (lbTotal) lbTotal.innerText = String(list.length);
}

function mercaderista_buscar_ajenos() {
    const filtro = (document.getElementById('txtMercaderistaBuscar')?.value || '').trim();
    if (!filtro) {
        F.AvisoError('Escriba un código, nombre, negocio o dirección y presione Enter');
        return;
    }

    const container = document.getElementById('tblDataMercaderistaClientes');
    const cards = document.getElementById('tblMercaderistaClientesCards');
    const { fecha } = mercaderista_fecha_partes();
    if (container) container.innerHTML = `<tr><td colspan="6" class="text-center py-3">${GlobalLoader}</td></tr>`;
    if (cards) cards.innerHTML = GlobalLoader;

    axios.post('/clientes/buscar_cliente_mercaderista', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        codemp: GlobalCodUsuario,
        fecha,
        alcance: 'AJENOS',
        filtro,
    })
        .then((response) => {
            if (response.data === 'error') {
                mercaderista_pintar_clientes([], 'Error al buscar');
                return;
            }
            const rows = response.data.recordset || [];
            mercaderista_pintar_clientes(rows, 'No se encontraron clientes');
        })
        .catch(() => {
            mercaderista_pintar_clientes([], 'No se encontraron clientes');
        });
}

function mercaderista_detener_barcode() {
    if (mercaderista_barcode_stream) {
        mercaderista_barcode_stream.getTracks().forEach((track) => track.stop());
        mercaderista_barcode_stream = null;
    }
    const root = document.getElementById('rootMercaderistaBarcode');
    if (root) root.innerHTML = '';
}

function mercaderista_abrir_camara_qr() {
    $('#modalMercaderistaBarcode').modal('show');
    mercaderista_iniciar_barcode();
}

async function mercaderista_iniciar_barcode() {
    const root = document.getElementById('rootMercaderistaBarcode');
    if (!root) return;

    mercaderista_detener_barcode();

    if (!('BarcodeDetector' in window)) {
        root.innerHTML = '<div class="text-danger py-3">No se puede usar el lector QR en este dispositivo</div>';
        return;
    }

    root.innerHTML = GlobalLoader;

    try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' },
        });
        mercaderista_barcode_stream = mediaStream;

        const barcodeDetector = new BarcodeDetector({
            formats: ['code_39', 'codabar', 'ean_13', 'code_128', 'qr_code'],
        });

        const video = document.createElement('video');
        video.width = 400;
        video.height = 500;
        video.srcObject = mediaStream;
        video.autoplay = true;
        video.id = 'mercaderista_barcode_video';
        video.className = 'img-fluid rounded border shadow-sm';
        root.innerHTML = '';
        root.appendChild(video);

        let leido = false;
        const render = () => {
            if (leido) return;
            barcodeDetector.detect(video)
                .then((barcodes) => {
                    if (!barcodes.length || leido) return;
                    leido = true;
                    const cod = String(barcodes[0].rawValue || '').replace(/XELASOL-/gi, '').trim();
                    $('#modalMercaderistaBarcode').modal('hide');
                    mercaderista_detener_barcode();
                    mercaderista_procesar_qr_codigo(cod);
                })
                .catch(() => {});
        };

        const renderLoop = () => {
            if (!leido && mercaderista_barcode_stream) {
                requestAnimationFrame(renderLoop);
                render();
            }
        };
        renderLoop();
    } catch (e) {
        root.innerHTML = '<div class="text-danger py-3">No se pudo acceder a la cámara</div>';
    }
}

function mercaderista_procesar_qr_codigo(codStr) {
    const cod = Number(String(codStr || '').replace(/XELASOL-/gi, '').trim());
    if (!cod) {
        F.AvisoError('Código QR no válido');
        return;
    }

    F.showToast('Buscando cliente...');

    axios.post('/clientes/buscar_cliente_mercaderista_qr', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        filtro: cod,
    })
        .then((response) => {
            if (response.data === 'error' || !response.data?.recordset?.length) {
                throw new Error('no encontrado');
            }
            const r = response.data.recordset[0];
            mercaderista_qr_iniciar_visita(r.CODCLIENTE, r.NOMBRE);
        })
        .catch(() => {
            F.AvisoError('Cliente no encontrado');
        });
}

function mercaderista_qr_iniciar_visita(codclie, nombre) {
    const { fecha, mes, anio } = mercaderista_fecha_partes();
    const hora = mercaderista_hora_actual();
    const label = nombre || `Cliente ${codclie}`;

    axios.post('/clientes/mercaderista_visita_detalle', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        codemp: GlobalCodUsuario,
        codclie,
        fecha,
    })
        .then((det) => {
            const visita = det.data?.recordset?.[0];
            if (visita) {
                const fin = (visita.HORA_FIN || '').trim();
                if (fin) {
                    F.AvisoError(`La visita de ${label} ya fue finalizada hoy`);
                    return null;
                }
                return 'encurso';
            }
            return mercaderista_iniciar_visita_api({
                codclie,
                fecha,
                mes,
                anio,
                hora_inicio: hora,
            }).then((response) => {
                const rs = response.data?.recordset?.[0];
                if (response.data === 'error' || (rs && rs.RESULT && rs.RESULT !== 'ok')) {
                    throw Object.assign(new Error(mercaderista_mensaje_error_visita(response)), { data: response.data });
                }
                return 'iniciada';
            });
        })
        .then((result) => {
            if (!result) return;
            F.Aviso(result === 'iniciada' ? `Visita iniciada: ${label}` : `Cliente en curso: ${label}`);
            const cmbEstado = document.getElementById('cmbMercaderistaEstadoVisita');
            if (cmbEstado) cmbEstado.value = 'ENCURSO';
            const txtBuscar = document.getElementById('txtMercaderistaBuscar');
            if (txtBuscar) txtBuscar.value = String(codclie);
            mercaderista_cargar_clientes();
        })
        .catch((err) => {
            mercaderista_aviso_error_detalle('No se pudo iniciar la visita', mercaderista_mensaje_error_visita(err));
        });
}

function mercaderista_cliente_celda_html(r) {
    return `
        <div class="negrita text-base">${r.NOMBRE || ''}</div>
        <small class="text-muted">Cód. ${r.CODCLIENTE || ''}</small>`;
}

function mercaderista_precio_card_html(r) {
    return `
        <div class="card merc-precio-card shadow-sm mb-2 border">
            <div class="card-body p-2">
                <div class="negrita text-base">${r.DESPROD || ''}</div>
                <small class="text-muted d-block mb-1">${r.CODPROD || ''}</small>
                <div class="d-flex justify-content-between align-items-center small">
                    <span>${r.CODMEDIDA || ''} · Eq. ${r.EQUIVALE != null ? r.EQUIVALE : ''}</span>
                    <span class="negrita text-success">${F.setMoneda(r.PRECIO, 'Q')}</span>
                </div>
            </div>
        </div>`;
}

function mercaderista_render_precios(rows) {
    const tbody = document.getElementById('tblDataMercaderistaPrecios');
    const cards = document.getElementById('tblMercaderistaPreciosCards');

    if (!rows.length) {
        const msg = '<tr><td colspan="4" class="text-center text-muted py-3">No hay precios para mostrar</td></tr>';
        const msgCard = '<div class="text-center text-muted py-3">No hay precios para mostrar</div>';
        if (tbody) tbody.innerHTML = msg;
        if (cards) cards.innerHTML = msgCard;
        return;
    }

    if (tbody) {
        tbody.innerHTML = rows.map((r) => `
            <tr>
                <td>
                    <div class="negrita text-base">${r.DESPROD || ''}</div>
                    <small class="text-muted">${r.CODPROD || ''}</small>
                </td>
                <td class="align-middle">${r.CODMEDIDA || ''}</td>
                <td class="text-center align-middle">${r.EQUIVALE != null ? r.EQUIVALE : ''}</td>
                <td class="text-right align-middle negrita">${F.setMoneda(r.PRECIO, 'Q')}</td>
            </tr>
        `).join('');
    }

    if (cards) {
        cards.innerHTML = rows.map((r) => mercaderista_precio_card_html(r)).join('');
    }
}

function mercaderista_filtrar_precios() {
    const q = (document.getElementById('txtMercaderistaBuscarPrecios')?.value || '').toLowerCase().trim();
    const filtrados = !q
        ? mercaderista_precios_cache
        : mercaderista_precios_cache.filter((r) => {
            const txt = `${r.CODPROD || ''} ${r.DESPROD || ''} ${r.CODMEDIDA || ''}`.toLowerCase();
            return txt.includes(q);
        });
    mercaderista_render_precios(filtrados);
}

function mercaderista_cargar_precios() {
    const tbody = document.getElementById('tblDataMercaderistaPrecios');
    const cards = document.getElementById('tblMercaderistaPreciosCards');
    if (tbody) tbody.innerHTML = `<tr><td colspan="4" class="text-center py-3">${GlobalLoader}</td></tr>`;
    if (cards) cards.innerHTML = GlobalLoader;
    mercaderista_precios_cache = [];

    axios.post('/clientes/mercaderista_lista_precios', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
    })
        .then((response) => {
            if (response.data === 'error') throw new Error('error');
            mercaderista_precios_cache = response.data.recordset || [];
            mercaderista_filtrar_precios();
        })
        .catch(() => {
            if (tbody) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center text-danger py-3">No se pudieron cargar los precios</td></tr>';
            }
            if (cards) {
                cards.innerHTML = '<div class="text-center text-danger py-3">No se pudieron cargar los precios</div>';
            }
        });
}

function mercaderista_acciones(r) {
    const lat = r.LATITUD || '0';
    const lng = r.LONGITUD || '0';
    const cod = r.CODCLIENTE;
    const nombre = mercaderista_esc(r.NOMBRE || '');
    const estado = (document.getElementById('cmbMercaderistaEstadoVisita')?.value || 'PENDIENTE').toUpperCase();
    const mapaBtn = `
            <button type="button" class="btn btn-sm btn-secondary hand shadow w-100"
                title="Ubicación"
                onclick="mercaderista_abrir_ubicacion('${mercaderista_esc(lat)}','${mercaderista_esc(lng)}')">
                <i class="fal fa-map-marker-alt mr-1"></i> Mapa
            </button>`;

    if (estado === 'VISITADO') {
        return `
        <div class="merc-cliente-acciones merc-cliente-acciones--visitado w-100">
            <button type="button" class="btn btn-sm btn-info hand shadow w-100"
                title="Ver detalles"
                onclick="mercaderista_ver_detalle_visita(${cod},'${nombre}')">
                <i class="fal fa-eye mr-1"></i> Ver detalles
            </button>
            <button type="button" class="btn btn-sm btn-danger hand shadow w-100"
                id="btnMercEliminarVisita${cod}"
                title="Eliminar visita"
                onclick="mercaderista_eliminar_visita(${cod},'${nombre}', this)">
                <i class="fal fa-trash mr-1"></i> Eliminar visita
            </button>
        </div>`;
    }

    if (estado === 'ENCURSO') {
        return `
        <div class="merc-cliente-acciones w-100">
            <button type="button" class="btn btn-sm btn-info hand shadow w-100"
                title="Actividades"
                onclick="mercaderista_abrir_actividades(${cod},'${nombre}')">
                <i class="fal fa-tasks mr-1"></i> Actividades
            </button>
            <button type="button" class="btn btn-sm btn-primary hand shadow w-100"
                title="Faltantes"
                onclick="mercaderista_abrir_faltantes(${cod},'${nombre}')">
                <i class="fal fa-clipboard-list mr-1"></i> Faltantes
            </button>
            <button type="button" class="btn btn-sm btn-success hand shadow w-100"
                id="btnMercFinalizarVisita${cod}"
                title="Finalizar visita"
                onclick="mercaderista_finalizar_visita(${cod},'${nombre}', this)">
                <i class="fal fa-flag-checkered mr-1"></i> Finalizar visita
            </button>
        </div>`;
    }

    return `
        <div class="merc-cliente-acciones w-100">
            <button type="button" class="btn btn-sm btn-success hand shadow w-100"
                id="btnMercIniciarVisita${cod}"
                title="Iniciar visita"
                onclick="mercaderista_iniciar_visita(${cod},'${nombre}', this)">
                <i class="fal fa-play mr-1"></i> Iniciar visita
            </button>
            <button type="button" class="btn btn-sm btn-warning hand shadow w-100"
                title="No visitado"
                onclick="mercaderista_abrir_no_visitado(${cod},'${nombre}')">
                <i class="fal fa-times-circle mr-1"></i> No visitado
            </button>
            ${mapaBtn}
        </div>
    `;
}

function mercaderista_iniciar_visita(codclie, nombre, btnEl) {
    const label = nombre || `Cliente ${codclie}`;
    const btn = btnEl || document.getElementById(`btnMercIniciarVisita${codclie}`);
    const btnHtmlOriginal = btn ? btn.innerHTML : '';

    F.Confirmacion(`¿Desea INICIAR la visita de ${label}?`)
        .then((ok) => {
            if (!ok) return;

            const { fecha, mes, anio } = mercaderista_fecha_partes();
            const hora = mercaderista_hora_actual();

            if (btn) {
                btn.disabled = true;
                btn.innerHTML = '<i class="fal fa-spinner fa-spin mr-1"></i> Iniciando...';
            }

            mercaderista_iniciar_visita_api({ codclie, fecha, mes, anio, hora_inicio: hora })
                .then((response) => {
                    const rs = response.data?.recordset?.[0];
                    if (response.data === 'error' || (rs && rs.RESULT && rs.RESULT !== 'ok')) {
                        throw Object.assign(new Error(mercaderista_mensaje_error_visita(response)), { data: response.data });
                    }
                    F.Aviso('Visita iniciada correctamente');
                    const cmbEstado = document.getElementById('cmbMercaderistaEstadoVisita');
                    if (cmbEstado) cmbEstado.value = 'ENCURSO';
                    mercaderista_cargar_clientes();
                })
                .catch((err) => {
                    mercaderista_aviso_error_detalle('No se pudo iniciar la visita', mercaderista_mensaje_error_visita(err));
                    if (btn) {
                        btn.disabled = false;
                        btn.innerHTML = btnHtmlOriginal || '<i class="fal fa-play mr-1"></i> Iniciar visita';
                    }
                });
        });
}

function mercaderista_finalizar_visita(codclie, nombre, btnEl) {
    const label = nombre || `Cliente ${codclie}`;
    const btn = btnEl || document.getElementById(`btnMercFinalizarVisita${codclie}`);
    const btnHtmlOriginal = btn ? btn.innerHTML : '';

    F.Confirmacion(`¿Desea FINALIZAR la visita de ${label}?`)
        .then((ok) => {
            if (!ok) return;

            const { fecha } = mercaderista_fecha_partes();
            const hora = mercaderista_hora_actual();

            if (btn) {
                btn.disabled = true;
                btn.innerHTML = '<i class="fal fa-spinner fa-spin mr-1"></i> Finalizando...';
            }

            mercaderista_finalizar_visita_api({ codclie, fecha, hora_fin: hora })
                .then((response) => {
                    if (response.data === 'error') throw new Error('error');
                    F.Aviso('Visita finalizada correctamente');
                    mercaderista_cargar_clientes();
                })
                .catch(() => {
                    F.AvisoError('No se pudo finalizar la visita');
                    if (btn) {
                        btn.disabled = false;
                        btn.innerHTML = btnHtmlOriginal || '<i class="fal fa-flag-checkered mr-1"></i> Finalizar visita';
                    }
                });
        });
}

function mercaderista_abrir_actividades(codclie, nombre) {
    mercaderista_cliente_sel = { codclie, nombre };
    mercaderista_limpiar_fotos_actividades();
    const lb = document.getElementById('lbMercActividadesCliente');
    if (lb) lb.innerText = nombre || `Cliente ${codclie}`;
    $('#modalMercaderistaActividades').modal('show');
}

function mercaderista_limpiar_campo_faltante(val) {
    return String(val == null ? '' : val)
        .replace(/[\u0000-\u001F\u007F-\u009F"\\']/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function mercaderista_render_faltantes(productos) {
    const tbody = document.getElementById('tblMercaderistaFaltantes');
    if (!tbody) return;

    if (!productos.length) {
        tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-4">No hay productos configurados</td></tr>';
        return;
    }

    tbody.innerHTML = productos.map((p, idx) => `
        <tr>
            <td class="text-center align-middle">
                <input type="checkbox" class="merc-faltante-chk" data-idx="${idx}">
            </td>
            <td class="align-middle">${p.CODPROD || ''}</td>
            <td class="align-middle">${p.DESPROD || ''}</td>
            <td class="align-middle">${p.DESMARCA || ''}</td>
        </tr>
    `).join('');
}

function mercaderista_cargar_productos_faltantes() {
    const tbody = document.getElementById('tblMercaderistaFaltantes');
    if (tbody) tbody.innerHTML = `<tr><td colspan="4" class="text-center py-3">${GlobalLoader}</td></tr>`;
    mercaderista_faltantes_productos = [];

    return axios.post('/clientes/mercaderista_productos_faltantes', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
    })
        .then((response) => {
            if (response.data === 'error') throw new Error('error');
            mercaderista_faltantes_productos = response.data.recordset || [];
            mercaderista_render_faltantes(mercaderista_faltantes_productos);
        })
        .catch(() => {
            if (tbody) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center text-danger py-4">No se pudo cargar el catálogo de productos</td></tr>';
            }
        });
}

function mercaderista_abrir_faltantes(codclie, nombre) {
    mercaderista_cliente_sel = { codclie, nombre };
    const lb = document.getElementById('lbMercFaltantesCliente');
    if (lb) lb.innerText = nombre || `Cliente ${codclie}`;
    $('#modalMercaderistaFaltantes').modal('show');
    mercaderista_cargar_productos_faltantes();
}

function mercaderista_abrir_no_visitado(codclie, nombre) {
    mercaderista_cliente_sel = { codclie, nombre };
    const lb = document.getElementById('lbMercNoVisitadoCliente');
    if (lb) lb.innerText = nombre || `Cliente ${codclie}`;
    const cmb = document.getElementById('cmbMercaderistaMotivoNoVisita');
    if (cmb) cmb.selectedIndex = 0;
    $('#modalMercaderistaNoVisitado').modal('show');
}

function mercaderista_abrir_ubicacion(lat, lng) {
    const la = Number(lat);
    const lo = Number(lng);
    if (!la && !lo) {
        F.AvisoError('Este cliente no tiene ubicación GPS registrada.');
        return;
    }
    F.gotoGoogleMaps(la, lo);
}

function mercaderista_fmt_si_no(val) {
    return Number(val) ? 'SI' : 'NO';
}

function mercaderista_fmt_si_no_html(val) {
    const si = Number(val) ? true : false;
    const texto = si ? 'SI' : 'NO';
    const cls = si ? 'text-success negrita' : 'text-danger negrita';
    return `<span class="${cls}">${texto}</span>`;
}

function mercaderista_tiene_faltantes(val) {
    const s = (val || '').trim();
    if (!s) return false;
    try {
        const arr = JSON.parse(s);
        return Array.isArray(arr) && arr.length > 0;
    } catch (e) {
        return false;
    }
}

function mercaderista_fmt_fecha_detalle(fecha) {
    if (!fecha) return '--';
    if (typeof fecha === 'string' && fecha.includes('-')) {
        const p = fecha.substring(0, 10).split('-');
        if (p.length === 3) return `${p[2]}/${p[1]}/${p[0]}`;
        return fecha.substring(0, 10);
    }
    try {
        const d = new Date(fecha);
        if (!isNaN(d.getTime())) {
            return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
        }
    } catch (e) { /* ignore */ }
    return String(fecha);
}

function mercaderista_ver_detalle_visita(codclie, nombre) {
    const { fecha } = mercaderista_fecha_partes();
    const body = document.getElementById('bodyMercaderistaDetalleVisita');
    if (body) body.innerHTML = `<div class="text-center py-3">${GlobalLoader}</div>`;
    mercaderista_detalle_actual = null;
    $('#modalMercaderistaDetalleVisita').modal('show');

    axios.post('/clientes/mercaderista_visita_detalle', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        codemp: GlobalCodUsuario,
        codclie,
        fecha,
    })
        .then((response) => {
            if (response.data === 'error' || !response.data?.recordset?.length) {
                throw new Error('sin datos');
            }
            const r = response.data.recordset[0];
            mercaderista_detalle_actual = r;
            const nom = r.NOMBRE || nombre || `Cliente ${codclie}`;
            const motivo = (r.NOVISITADO || '').trim();
            const hayFaltantes = mercaderista_tiene_faltantes(r.FALTANTES);
            if (body) {
                body.innerHTML = `
                    <div class="mb-2">
                        <div class="negrita text-base">${nom}</div>
                        <div class="small text-muted">${r.NEGOCIO || ''} · Cod ${r.CODCLIENTE || codclie}</div>
                    </div>
                    <div class="table-responsive">
                        <table class="table table-sm table-bordered mb-0">
                            <tbody>
                                <tr><th class="bg-light" style="width:42%">Fecha</th><td>${mercaderista_fmt_fecha_detalle(r.FECHA)}</td></tr>
                                <tr><th class="bg-light">Mes / Año</th><td>${r.MES || '--'} / ${r.ANIO || '--'}</td></tr>
                                <tr><th class="bg-light">Hora inicio</th><td>${r.HORA_INICIO || '--'}</td></tr>
                                <tr><th class="bg-light">Hora fin</th><td>${r.HORA_FIN || '--'}</td></tr>
                                <tr><th class="bg-light">No visitado</th><td>${motivo || '—'}</td></tr>
                                <tr><th class="bg-light">OTA</th><td>${mercaderista_celda_actividad_detalle(r.OTA, 'ota', 'Ver fotos OTA')}</td></tr>
                                <tr><th class="bg-light">Vitrinas</th><td>${mercaderista_celda_actividad_detalle(r.VITRINAS, 'vitrinas', 'Ver fotos Vitrinas')}</td></tr>
                                <tr><th class="bg-light">Detergentes</th><td>${mercaderista_celda_actividad_detalle(r.DETERGENTES, 'detergentes', 'Ver fotos Detergentes')}</td></tr>
                                <tr><th class="bg-light">POP</th><td>${mercaderista_celda_actividad_detalle(r.POP, 'pop', 'Ver fotos POP')}</td></tr>
                                <tr><th class="bg-light">Faltantes</th><td>${mercaderista_celda_actividad_detalle(hayFaltantes ? 1 : 0, 'faltantes', 'Ver faltantes')}</td></tr>
                            </tbody>
                        </table>
                    </div>
                `;
            }
        })
        .catch(() => {
            mercaderista_detalle_actual = null;
            if (body) {
                body.innerHTML = '<div class="text-center text-danger py-3">No se pudo cargar el detalle de la visita</div>';
            }
        });
}

function mercaderista_eliminar_visita(codclie, nombre, btnEl) {
    const { fecha } = mercaderista_fecha_partes();
    const label = nombre || `Cliente ${codclie}`;
    const btn = btnEl || document.getElementById(`btnMercEliminarVisita${codclie}`);
    const btnHtmlOriginal = btn ? btn.innerHTML : '';

    F.Confirmacion(`¿Está seguro que desea ELIMINAR la visita de ${label}? Se borrarán también las fotos asociadas.`)
        .then((ok) => {
            if (!ok) return;

            if (btn) {
                btn.disabled = true;
                btn.innerHTML = '<i class="fal fa-spinner fa-spin mr-1"></i> Eliminando...';
            }
            F.showToast('Eliminando visita y fotos...');

            axios.post('/clientes/mercaderista_visita_eliminar', {
                token: TOKEN,
                sucursal: GlobalEmpnit,
                codemp: GlobalCodUsuario,
                codclie,
                fecha,
                usuario: (typeof GlobalUsuario !== 'undefined' ? GlobalUsuario : ''),
            })
                .then((response) => {
                    if (!response.data || response.data.ok !== true) throw new Error('error');
                    F.Aviso('Visita eliminada correctamente');
                    mercaderista_cargar_clientes();
                })
                .catch(() => {
                    F.AvisoError('No se pudo eliminar la visita');
                    if (btn) {
                        btn.disabled = false;
                        btn.innerHTML = btnHtmlOriginal || '<i class="fal fa-trash mr-1"></i> Eliminar visita';
                    }
                });
        });
}

function mercaderista_registrar_no_visita() {
    if (!mercaderista_cliente_sel) return;
    const motivo = document.getElementById('cmbMercaderistaMotivoNoVisita')?.value || '';
    if (!motivo) {
        F.AvisoError('Seleccione un motivo');
        return;
    }

    const btn = document.getElementById('btnMercaderistaGuardarNoVisita');
    const { fecha, mes, anio } = mercaderista_fecha_partes();
    const hora = mercaderista_hora_actual();

    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fal fa-spinner fa-spin"></i>';
    }

    mercaderista_guardar_visita({
        codclie: mercaderista_cliente_sel.codclie,
        fecha,
        mes,
        anio,
        hora_inicio: hora,
        hora_fin: hora,
        novisitado: motivo,
        ota: 0,
        vitrinas: 0,
        detergentes: 0,
        pop: 0,
    })
        .then((response) => {
            if (response.data === 'error') throw new Error('error');
            F.Aviso('No visitado registrado correctamente');
            $('#modalMercaderistaNoVisitado').modal('hide');
            mercaderista_cliente_sel = null;
            mercaderista_cargar_clientes();
        })
        .catch(() => {
            F.AvisoError('No se pudo registrar la visita');
        })
        .finally(() => {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = '<i class="fal fa-check mr-1"></i> Registrar';
            }
        });
}

function mercaderista_registrar_actividades() {
    if (!mercaderista_cliente_sel) return;

    // [key en mercaderista_act_fotos, grupo, momento]
    const fotosOpcionales = [
        ['ota_antes', 'ota', 'antes'],
        ['ota_despues', 'ota', 'despues'],
        ['vitrinas_antes', 'vitrinas', 'antes'],
        ['vitrinas_despues', 'vitrinas', 'despues'],
        ['detergentes_antes', 'detergentes', 'antes'],
        ['detergentes_despues', 'detergentes', 'despues'],
        ['pop_antes', 'pop', 'antes'],
        ['pop_despues', 'pop', 'despues'],
    ];

    const errorFotos = mercaderista_actividad_validar_pares_foto();
    if (errorFotos) {
        F.AvisoError(errorFotos);
        return;
    }

    const conFoto = fotosOpcionales.filter(([key]) => mercaderista_act_fotos[key]);

    const { fecha, mes, anio } = mercaderista_fecha_partes();
    const cod = mercaderista_cliente_sel.codclie;
    const ddmmyy = mercaderista_fecha_ddmmyy(fecha);

    F.Confirmacion('¿Está seguro que desea enviar la información?')
        .then((ok) => {
            if (!ok) return;

            const btn = document.getElementById('btnMercaderistaGuardarActividades');
            const cancelarBtn = document.getElementById('btnMercaderistaCancelarActividades');
            if (btn) {
                btn.disabled = true;
                btn.innerHTML = '<i class="fal fa-spinner fa-spin mr-1"></i> Subiendo fotos...';
            }
            if (cancelarBtn) cancelarBtn.disabled = true;
            F.showToast('Comprimiendo y subiendo las fotos, espere por favor...');

            const nombres = {};
            const subidas = conFoto.map(([key, grupo, momento]) => {
                const file = mercaderista_act_fotos[key];
                const filename = `${cod} - ${ddmmyy} - ${grupo} - ${momento}.jpg`;
                return mercaderista_subir_foto(file, filename).then((nombre) => {
                    nombres[`${grupo}_${momento}`] = nombre;
                });
            });

            Promise.all(subidas)
                .then(() => mercaderista_guardar_visita({
                    codclie: cod,
                    fecha,
                    mes,
                    anio,
                    novisitado: '',
                    ota: mercaderista_actividad_tiene_foto('ota') ? 1 : 0,
                    vitrinas: mercaderista_actividad_tiene_foto('vitrinas') ? 1 : 0,
                    detergentes: mercaderista_actividad_tiene_foto('detergentes') ? 1 : 0,
                    pop: mercaderista_actividad_tiene_foto('pop') ? 1 : 0,
                    ota_f_antes: nombres['ota_antes'] || '',
                    ota_f_despues: nombres['ota_despues'] || '',
                    vitrinas_f_antes: nombres['vitrinas_antes'] || '',
                    vitrinas_f_despues: nombres['vitrinas_despues'] || '',
                    detergentes_f_antes: nombres['detergentes_antes'] || '',
                    detergentes_f_despues: nombres['detergentes_despues'] || '',
                    pop_f_antes: nombres['pop_antes'] || '',
                    pop_f_despues: nombres['pop_despues'] || '',
                    actualizar_solo: true,
                    modo: 'actividades',
                }))
                .then((response) => {
                    if (response.data === 'error') throw new Error('error');
                    F.Aviso('Actividades registradas correctamente');
                    mercaderista_limpiar_fotos_actividades();
                    $('#modalMercaderistaActividades').modal('hide');
                    mercaderista_cliente_sel = null;
                })
                .catch((err) => {
                    const apiMsg = err?.response?.data?.error;
                    const msg = apiMsg
                        || (err && err.message && err.message !== 'upload' ? err.message : null)
                        || 'No se pudo subir las fotos o guardar la información';
                    F.AvisoError(msg);
                })
                .finally(() => {
                    if (btn) {
                        btn.disabled = false;
                        btn.innerHTML = '<i class="fal fa-save mr-1"></i> Guardar';
                    }
                    if (cancelarBtn) cancelarBtn.disabled = false;
                });
        });
}

function mercaderista_cancelar_actividades() {
    mercaderista_limpiar_fotos_actividades();
    $('#modalMercaderistaActividades').modal('hide');
}

function mercaderista_guardar_faltantes() {
    if (!mercaderista_cliente_sel) return;

    const seleccionados = [];
    document.querySelectorAll('#tblMercaderistaFaltantes .merc-faltante-chk:checked').forEach((chk) => {
        const idx = Number(chk.getAttribute('data-idx'));
        const prod = mercaderista_faltantes_productos[idx];
        if (!prod) return;
        seleccionados.push({
            CODPROD: mercaderista_limpiar_campo_faltante(prod.CODPROD),
            DESPROD: mercaderista_limpiar_campo_faltante(prod.DESPROD),
        });
    });

    if (!seleccionados.length) {
        F.AvisoError('Seleccione al menos un producto faltante');
        return;
    }

    const btn = document.getElementById('btnMercaderistaGuardarFaltantes');
    const { fecha, mes, anio } = mercaderista_fecha_partes();
    const faltantesJson = JSON.stringify(seleccionados);

    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fal fa-spinner fa-spin mr-1"></i> Guardando...';
    }

    mercaderista_guardar_visita({
        codclie: mercaderista_cliente_sel.codclie,
        fecha,
        mes,
        anio,
        faltantes: faltantesJson,
        actualizar_solo: true,
        modo: 'faltantes',
    })
        .then((response) => {
            if (response.data === 'error') throw new Error('error');
            F.Aviso('Faltantes registrados correctamente');
            $('#modalMercaderistaFaltantes').modal('hide');
            mercaderista_cliente_sel = null;
        })
        .catch(() => {
            F.AvisoError('No se pudo registrar los faltantes');
        })
        .finally(() => {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = '<i class="fal fa-save mr-1"></i> Guardar';
            }
        });
}

function mercaderista_cargar_clientes() {
    const container = document.getElementById('tblDataMercaderistaClientes');
    const cards = document.getElementById('tblMercaderistaClientesCards');
    const dia = document.getElementById('cmbMercaderistaDia')?.value || '';
    const estado = document.getElementById('cmbMercaderistaEstadoVisita')?.value || 'PENDIENTE';
    const { fecha } = mercaderista_fecha_partes();
    const lbDia = document.getElementById('lbMercaderistaDiaLabel');

    if (lbDia) lbDia.innerText = `${dia || '--'} · ${estado}`;

    if (mercaderista_alcance === 'AJENOS' && String(estado).toUpperCase() === 'PENDIENTE') {
        mercaderista_pintar_clientes([], 'Busque un cliente y presione Enter');
        return;
    }

    if (container) container.innerHTML = `<tr><td colspan="6" class="text-center py-3">${GlobalLoader}</td></tr>`;
    if (cards) cards.innerHTML = GlobalLoader;

    axios.post('/clientes/buscar_cliente_mercaderista', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        codemp: GlobalCodUsuario,
        codruta: (typeof GlobalCodRutaMercaderista !== 'undefined' ? GlobalCodRutaMercaderista : 0),
        dia,
        fecha,
        estado,
    })
        .then((response) => {
            if (response.data === 'error') {
                mercaderista_pintar_clientes([], 'Error al cargar');
                return;
            }
            mercaderista_pintar_clientes(response.data.recordset || [], 'No hay clientes para este día');
            mercaderista_filtrar_clientes();
        })
        .catch(() => {
            mercaderista_pintar_clientes([], 'No se cargaron datos');
        });
}

function addListeners() {
    document.getElementById('btnMercaderistaMenuToggle')?.addEventListener('click', () => {
        mercaderista_toggleSidebar();
    });
    document.getElementById('mercaderistaSidebarBackdrop')?.addEventListener('click', () => {
        mercaderista_toggleSidebar(false);
    });
    document.getElementById('mercaderistaSidebar')?.addEventListener('click', (e) => {
        if (e.target.closest('.proveedor-menu-card')) mercaderista_closeSidebarMobile();
    });

    document.title = `Mercaderista - ${GlobalNomEmpresa || ''}`;
    const lbEmpresa = document.getElementById('lbMercaderistaEmpresa');
    if (lbEmpresa) lbEmpresa.innerText = GlobalNomEmpresa || '';

    const txtFecha = document.getElementById('txtMercaderistaFecha');
    if (txtFecha) {
        txtFecha.value = F.getFecha();
        txtFecha.addEventListener('change', () => mercaderista_cargar_clientes());
    }

    const cmbDia = document.getElementById('cmbMercaderistaDia');
    if (cmbDia) {
        cmbDia.value = F.getDiaSemana(new Date().getDay());
        cmbDia.addEventListener('change', () => mercaderista_cargar_clientes());
    }

    document.getElementById('cmbMercaderistaEstadoVisita')?.addEventListener('change', () => mercaderista_cargar_clientes());

    document.getElementById('btnMenuMercHome')?.addEventListener('click', () => mercaderista_showHome());
    document.getElementById('btnMenuMercResumen')?.addEventListener('click', () => mercaderista_showResumen());
    document.getElementById('btnMenuMercPrecios')?.addEventListener('click', () => mercaderista_showPrecios());

    document.getElementById('btnMercaderistaGuardarNoVisita')?.addEventListener('click', mercaderista_registrar_no_visita);
    document.getElementById('btnMercaderistaGuardarActividades')?.addEventListener('click', mercaderista_registrar_actividades);
    document.getElementById('btnMercaderistaCancelarActividades')?.addEventListener('click', mercaderista_cancelar_actividades);
    document.getElementById('btnMercaderistaGuardarFaltantes')?.addEventListener('click', mercaderista_guardar_faltantes);
    document.getElementById('bodyMercaderistaDetalleVisita')?.addEventListener('click', mercaderista_on_detalle_extra_click);
    document.getElementById('bodyMercaderistaFotosActividad')?.addEventListener('dblclick', mercaderista_on_fotos_dblclick);

    document.getElementById('btnMercaderistaCameraQR')?.addEventListener('click', mercaderista_abrir_camara_qr);
    $('#modalMercaderistaBarcode').on('hidden.bs.modal', mercaderista_detener_barcode);

    mercaderista_toggle_qr_btn(true);
    mercaderista_setActiveCard('btnMenuMercHome');
    mercaderista_alcance = 'PROPIOS';
    mercaderista_sync_alcance_ui();
}

function initView() {
    document.getElementById('js-page-content')?.classList.add('proveedor-page');
    getView();
    addListeners();
    mercaderista_cargar_clientes();
}

function destroyView() {
    mercaderista_teardown_resumen();
    mercaderista_toggleSidebar(false);
    document.body.classList.remove('proveedor-sidebar-open');
    document.getElementById('js-page-content')?.classList.remove('proveedor-page');
    mercaderista_detalle_actual = null;
    mercaderista_detener_barcode();
    mercaderista_cerrar_foto_completa();
    $('#modalMercaderistaDetalleVisita').modal('hide');
    $('#modalMercaderistaFotosActividad').modal('hide');
    $('#modalMercaderistaFaltantesLista').modal('hide');
    $('#modalMercaderistaBarcode').modal('hide');
}

window._mercaderistaCore = { initView, destroyView, getView, addListeners };
