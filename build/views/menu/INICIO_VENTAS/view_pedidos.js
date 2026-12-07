function pedidos_el(id) {
    const host = window.__pedidosEmbedHost || document.getElementById('ventasPanelEmbed');
    const sid = String(id);
    if (host) {
        if (sid === host.id) return host;
        try {
            const scoped = host.querySelector('#' + CSS.escape(sid));
            if (scoped) return scoped;
        } catch (e) { /* id inválido */ }
        const global = document.getElementById(id);
        if (global) {
            if (global.closest('.ped-modal-detalle')) return global;
            if (sid.startsWith('ped-')) return global;
        }
        return null;
    }
    return document.getElementById(id);
}
window.pedidos_el = pedidos_el;

function pedidos_host() {
    return window.__pedidosEmbedHost || document.getElementById('ventasPanelEmbed');
}

/** Quita modales duplicados (Bootstrap los mueve a body) y vacía el panel embebido. */
function pedidos_purge_dom() {
    const host = pedidos_host();
    try {
        if (typeof $ !== 'undefined') {
            if (host) {
                $(host).find('.modal').modal('hide');
                $(host).find('a[data-toggle="tab"]').off('hide.bs.tab show.bs.tab shown.bs.tab');
            }
            document.querySelectorAll('.ped-modal-detalle').forEach((modal) => {
                try { $(modal).modal('hide'); } catch (e) { /* noop */ }
            });
        }
    } catch (e) { /* bootstrap */ }
    document.querySelectorAll('.ped-modal-detalle').forEach((el) => el.remove());
    if (host) {
        pedidos_resetTabPaneStyles(host);
        host.innerHTML = '';
    }
    try {
        if (typeof $ !== 'undefined') {
            $('.modal-backdrop').remove();
            $('body').removeClass('modal-open ped-modal-blur-open');
        }
    } catch (e) { /* bootstrap */ }
}

function pedidos_embed_reset_state() {
    selected_tab = '';
    pedidos_reasign_cliente_sel = null;
    pedido_boni_ctx = null;
    Selected_codoferta = 0;
    pedido_reabrir_ofertas = false;
    pedido_reabrir_lista_precios = false;
    pedido_ofertas_rows = [];
    pedido_ofertas_catalogo = [];
    pedido_oferta_venta_cache = {};
    pedido_oferta_exist_cache = {};
    pedido_oferta_exist_pending = {};
    pedido_oferta_boni_cache = {};
    pedido_oferta_sesiones = {};
    pedido_oferta_wizard = {
        step: 'lista',
        oferta: null,
        productos: [],
        productosSet: {},
        boni: []
    };
}

function pedidos_resetTabPaneStyles(host) {
    if (!host) return;
    host.querySelectorAll('.tab-pane').forEach((p) => {
        p.classList.remove('show', 'active');
        p.removeAttribute('style');
    });
}

function pedidos_bindTabAnimations(host) {
    if (!host || typeof $ === 'undefined') return;
    $(host).find('a[data-toggle="tab"]').off('hide.bs.tab show.bs.tab shown.bs.tab');
}

function getView(mountEl){
    let view = {
        body:()=>{
            return `
                <div class="col-12 p-0">
                    <div class="tab-content" id="pedTabHomeContent">
                        <div class="tab-pane fade show active" id="ped-uno" role="tabpanel" aria-labelledby="dias-tab">
                            ${view.lista_clientes() + view.modal_qr() + view.modal_camara() + view.modal_visita() + view.modal_goles() + view.modal_solicitud_cambio_cliente() + view.modal_buscar_reasignar_cliente() + view.modal_reasignar_dia_visita()}
                        </div> 
                        <div class="tab-pane fade" id="ped-dos" role="tabpanel" aria-labelledby="clientes-tab">
                            ${view.pedido() + view.modal_lista_precios() + view.modal_cantidad() + view.modal_editar_cantidad() + view.modal_ofertas_pedido()}
                        </div>
                        <div class="tab-pane fade" id="ped-tres" role="tabpanel" aria-labelledby="home-tab">
                            ${view.documento()}
                        </div>
                        <div class="tab-pane fade" id="ped-cuatro" role="tabpanel" aria-labelledby="clientes-tab">
                            ${view.modal_lista_documentos()}
                        </div>
                        <div class="tab-pane fade" id="ped-cinco" role="tabpanel" aria-labelledby="clientes-tab">
                            ${view.lista_clientes_mapa() + view.modal_visita_mapa()}
                        </div>
                    </div>

                    <ul class="nav nav-tabs hidden" id="pedTabHome" role="tablist">
                        <li class="nav-item">
                            <a class="nav-link active negrita text-success" id="ped-tab-uno" data-toggle="tab" href="#ped-uno" role="tab" aria-controls="profile" aria-selected="false">
                                <i class="fal fa-list"></i></a>Pedido
                        </li>
                        <li class="nav-item">
                            <a class="nav-link negrita text-danger" id="ped-tab-dos" data-toggle="tab" href="#ped-dos" role="tab" aria-controls="home" aria-selected="true">
                                <i class="fal fa-comments"></i></a>Precios
                        </li> 
                        <li class="nav-item">
                            <a class="nav-link negrita text-info" id="ped-tab-tres" data-toggle="tab" href="#ped-tres" role="tab" aria-controls="home" aria-selected="true">
                                <i class="fal fa-edit"></i></a>Finalizar
                        </li> 
                        <li class="nav-item">
                            <a class="nav-link negrita text-info" id="ped-tab-cuatro" data-toggle="tab" href="#ped-cuatro" role="tab" aria-controls="home" aria-selected="true">
                                <i class="fal fa-edit"></i></a>Finalizar
                        </li>    
                        <li class="nav-item">
                            <a class="nav-link negrita text-info" id="ped-tab-cinco" data-toggle="tab" href="#ped-cinco" role="tab" aria-controls="home" aria-selected="true">
                                <i class="fal fa-edit"></i></a>Finalizar
                        </li>                           
                    </ul>
                </div>

                ${view.modal_historial_cliente() + view.modal_marcas_cliente() + view.modal_objetivo_cliente()}
            `
        },
        pedido:()=>{
            return `
            <div class="ped-toma">
                <div class="ped-toma__header">
                    <div class="ped-toma__cliente">
                        <button type="button" class="btn btn-light btn-sm btn-circle hand shadow-sm mr-2" id="btnAtrasVentasClientesHdr" title="Volver a clientes">
                            <i class="fal fa-arrow-left"></i>
                        </button>
                        <div class="min-width-0">
                            <small class="text-muted d-block">Tomando pedido</small>
                            <div class="negrita text-truncate" id="lbPedidoClienteNombre">Cliente</div>
                            <small class="text-muted" id="lbTotalItems">0 items</small>
                        </div>
                    </div>
                    <div class="ped-toma__totales">
                        <small class="text-muted d-none" id="lbTotalVenta">Q 0.00</small>
                        <small class="text-danger d-none" id="lbTotalDescuento">Q 0.00</small>
                        <div class="ped-toma__total" id="lbTotalVentaDescuento">Q 0.00</div>
                    </div>
                </div>

                <div class="ped-toma__buscar">
                    <div class="input-group">
                        <input type="text" autocomplete="off" class="form-control negrita" placeholder="Buscar producto o código..." id="txtPosCodprod">
                        <select class="custom-select ped-toma__precio" id="cmb_tipo_precio">
                            <option value="PRECIO">PÚBLICO</option>
                            <option value="PRECIO_A">SEMI</option>
                            <option value="PRECIO_B">MAYORISTA</option>
                        </select>
                        <div class="input-group-append">
                            <button class="btn btn-info hand" id="btnBuscarProd" type="button">
                                <i class="fal fa-search"></i>
                            </button>
                        </div>
                    </div>
                    <button type="button" class="btn btn-warning btn-sm hand negrita mt-2 d-none" id="btnOfertasDisponiblesPedido">
                        <i class="fal fa-tags mr-1"></i> Ver Ofertas Activas
                    </button>
                </div>

                <div class="ped-toma__lista" id="tblPosPedido"></div>

                <div class="ped-toma__bar ped-toma__bar--con-menu">
                    <button type="button" class="btn btn-light hand" id="btnAtrasVentasClientes" data-ventas-keep="true">
                        <i class="fal fa-arrow-left mr-1"></i>Clientes
                    </button>
                    <button type="button" class="btn btn-success hand negrita flex-grow-1" id="btnPosCobro">
                        Continuar <i class="fal fa-arrow-right ml-1"></i>
                    </button>
                </div>
            </div>
            `
        },
        modal_lista_precios:()=>{
            return `
            <div class="modal fade ped-modal-detalle ped-modal-detalle--wide ped-modal-detalle--tall" id="modal_lista_precios" tabindex="-1" role="dialog" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered modal-xl" role="document">
                    <div class="modal-content">
                        <div class="ped-modal-detalle__header">
                            <div>
                                <h5 class="negrita mb-0">Buscar producto</h5>
                                <small class="text-muted">Toque una fila para agregar</small>
                            </div>
                            <button type="button" class="btn btn-sm btn-circle ped-modal-detalle__close hand" data-dismiss="modal">
                                <i class="fal fa-times"></i>
                            </button>
                        </div>
                        <div class="modal-body ped-modal-detalle__body">
                            <input type="text" class="form-control form-control-sm mb-2"
                                id="txtBuscarP"
                                placeholder="Filtrar en la lista..."
                                oninput="F.FiltrarTabla('tblProductos','txtBuscarP')">
                            <div class="table-responsive ped-modal-table-wrap">
                                <table class="table table-sm table-hover ped-modal-table" id="tblProductos">
                                    <thead>
                                        <tr>
                                            <td>PRODUCTO</td>
                                            <td>MEDIDA</td>
                                            <td class="text-right">PRECIO</td>
                                            <td class="text-right">EXIST.</td>
                                        </tr>
                                    </thead>
                                    <tbody id="tblDataProductos"></tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`
        },
        modal_ofertas_pedido:()=>{
            return `
            <div class="modal fade ped-modal-detalle ped-modal-detalle--wide ped-modal-detalle--tall" id="modal_ofertas_pedido" tabindex="-1" role="dialog" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered modal-lg" role="document">
                    <div class="modal-content">
                        <div class="ped-modal-detalle__header">
                            <button type="button" class="btn btn-sm btn-circle btn-light hand mr-2 d-none" id="btnOfertaWizardBack" title="Regresar">
                                <i class="fal fa-arrow-left"></i>
                            </button>
                            <div class="min-width-0 flex-grow-1">
                                <h5 class="negrita mb-0" id="lbOfertaWizardTitulo">Ver Ofertas Activas</h5>
                                <small class="text-muted" id="lbOfertaWizardMeta">Toque una oferta para agregar sus productos</small>
                            </div>
                            <button type="button" class="btn btn-sm btn-circle ped-modal-detalle__close hand" data-dismiss="modal">
                                <i class="fal fa-times"></i>
                            </button>
                        </div>
                        <div class="modal-body ped-modal-detalle__body">
                            <input type="search" class="form-control mb-2" id="txtOfertaWizardBuscar" placeholder="Buscar oferta...">
                            <div id="tblOfertasPedidoBody">
                                <div class="text-center text-muted py-3">Cargando...</div>
                            </div>
                        </div>
                        <div class="ped-modal-detalle__footer d-none" id="pedOfertaWizardFooter">
                            <button type="button" class="btn btn-warning hand negrita w-100 d-none" id="btnOfertaAgregarBoni">
                                <i class="fal fa-gift mr-1"></i> Agregar bonificaciones
                            </button>
                        </div>
                    </div>
                </div>
            </div>`
        },
        modal_cantidad:()=>{
            return `
            <div class="modal fade ped-modal-detalle" id="modal_cantidad" tabindex="-1" role="dialog" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered modal-md">
                    <div class="modal-content">
                        <div class="ped-modal-detalle__header">
                            <div>
                                <h5 class="negrita mb-0">Cantidad</h5>
                                <small class="text-muted" id="lbCantidadDesprod">Producto</small>
                            </div>
                            <button type="button" class="btn btn-sm btn-circle ped-modal-detalle__close hand" data-dismiss="modal">
                                <i class="fal fa-times"></i>
                            </button>
                        </div>
                        <div class="modal-body ped-modal-detalle__body">
                            <div id="container_precio"></div>
                            <div class="ped-qty">
                                <button type="button" class="btn btn-light ped-qty__btn" onclick="pedido_step_cantidad('txtMCCantidad',-1)">−</button>
                                <input type="number" inputmode="decimal" class="form-control ped-qty__input negrita" id="txtMCCantidad" placeholder="0">
                                <button type="button" class="btn btn-light ped-qty__btn" onclick="pedido_step_cantidad('txtMCCantidad',1)">+</button>
                            </div>
                            <div class="d-flex justify-content-between mt-3">
                                <small class="text-muted">Precio</small>
                                <span class="negrita" id="lbMCPrecioVista">--</span>
                            </div>
                            <div class="d-flex justify-content-between">
                                <small class="text-muted">Subtotal</small>
                                <span class="negrita text-danger" id="lbMCTotalVista">--</span>
                            </div>
                            <input disabled type="number" class="d-none" id="txtMCPrecio">
                            <input type="number" class="d-none" id="txtMCTotalPrecio" disabled>
                            <input type="number" class="d-none" id="txtMCDescuento" oninput="calcular_descuento('txtMCDescuento','txtMCTotalPrecio','txtMCTotalPrecioDescuento')">
                            <input type="number" class="d-none" id="txtMCTotalPrecioDescuento" disabled>
                        </div>
                        <div class="ped-modal-detalle__footer">
                            <button type="button" class="btn btn-light hand" data-dismiss="modal">Cancelar</button>
                            <button type="button" class="btn btn-success hand negrita" id="btnMCGuardar">
                                <i class="fal fa-check mr-1"></i>Agregar
                            </button>
                        </div>
                    </div>
                </div>
            </div>`
        },
        modal_editar_cantidad:()=>{
            return `
            <div class="modal fade ped-modal-detalle" id="modal_editar_cantidad" tabindex="-1" role="dialog" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered modal-md">
                    <div class="modal-content">
                        <div class="ped-modal-detalle__header">
                            <div>
                                <h5 class="negrita mb-0">Editar cantidad</h5>
                                <small class="text-muted" id="lbCantidadDesprodE">Producto</small>
                            </div>
                            <button type="button" class="btn btn-sm btn-circle ped-modal-detalle__close hand" data-dismiss="modal">
                                <i class="fal fa-times"></i>
                            </button>
                        </div>
                        <div class="modal-body ped-modal-detalle__body">
                            <div class="ped-qty">
                                <button type="button" class="btn btn-light ped-qty__btn" onclick="pedido_step_cantidad('txtMCCantidadE',-1)">−</button>
                                <input type="number" inputmode="decimal" class="form-control ped-qty__input negrita" id="txtMCCantidadE">
                                <button type="button" class="btn btn-light ped-qty__btn" onclick="pedido_step_cantidad('txtMCCantidadE',1)">+</button>
                            </div>
                            <div class="d-flex justify-content-between mt-3">
                                <small class="text-muted">Precio</small>
                                <span class="negrita" id="lbMCPrecioVistaE">--</span>
                            </div>
                            <div class="d-flex justify-content-between">
                                <small class="text-muted">Subtotal</small>
                                <span class="negrita text-danger" id="lbMCTotalVistaE">--</span>
                            </div>
                            <input disabled type="number" class="d-none" id="txtMCPrecioE">
                            <input type="number" class="d-none" id="txtMCTotalPrecioE" disabled>
                            <input type="number" class="d-none" id="txtMCDescuentoE" oninput="calcular_descuento('txtMCDescuentoE','txtMCTotalPrecioE','txtMCTotalPrecioDescuentoE')">
                            <input type="number" class="d-none" id="txtMCTotalPrecioDescuentoE" disabled>
                        </div>
                        <div class="ped-modal-detalle__footer">
                            <button type="button" class="btn btn-light hand" data-dismiss="modal">Cancelar</button>
                            <button type="button" class="btn btn-info hand negrita" id="btnMCGuardarE">
                                <i class="fal fa-check mr-1"></i>Guardar
                            </button>
                        </div>
                    </div>
                </div>
            </div>`
        },
        documento:()=>{
            return `
            <div class="ped-cierre">
                <div class="ped-cierre__header">
                    <div>
                        <small class="text-muted d-block">Confirmar y enviar</small>
                        <div class="ped-cierre__total" id="lbPosCobroTotalPagar">Q 0.00</div>
                    </div>
                </div>
                <div class="ped-cierre__cliente d-none">
                    ${view.documento_card_cliente()}
                </div>
                <div class="ped-cierre__resumen" id="lbCierreClienteResumen">Cliente</div>
                <div class="ped-cierre__card">
                    <div class="form-row">
                        <div class="form-group col-6 mb-2">
                            <label class="small text-muted mb-1">Tipo</label>
                            <select class="form-control form-control-sm negrita" id="cmbTipoDocumento">
                                <option value="FAC">FACTURA</option>
                            </select>
                        </div>
                        <div class="form-group col-6 mb-2">
                            <label class="small text-muted mb-1">Fecha</label>
                            <input type="date" id="txtFecha" class="form-control form-control-sm negrita" disabled>
                        </div>
                    </div>
                    <div class="form-group mb-2">
                        <label class="small text-muted mb-1">Serie</label>
                        <div class="input-group input-group-sm">
                            <select class="form-control" id="cmbCoddoc"></select>
                            <input type="number" id="txtCorrelativo" class="form-control" disabled value="0">
                        </div>
                    </div>
                    <div class="form-group mb-0">
                        <label class="small text-muted mb-1">Observaciones</label>
                        <textarea class="form-control form-control-sm negrita" rows="2" id="txtObs" placeholder="Opcional"></textarea>
                    </div>
                    <div class="hidden">
                        <input class="form-check-input" type="radio" name="inlineRadioOptions" id="inlineRadio1" value="mostrador" checked>
                        <input class="form-check-input" type="radio" name="inlineRadioOptions" id="inlineRadio2" value="domicilio">
                        <input class="form-check-input" type="radio" name="inlineRadioOptions" id="inlineRadio3" value="callcenter">
                    </div>
                </div>
                <div class="ped-toma__bar">
                    <button type="button" class="btn btn-light hand" id="btnPosDocumentoAtrasLbl">
                        <i class="fal fa-arrow-left mr-1"></i>Corregir
                    </button>
                    <button type="button" class="btn btn-info hand negrita flex-grow-1" id="btnGuardarFactura">
                        <i class="fal fa-save mr-1"></i>Enviar pedido
                    </button>
                </div>
                <button class="d-none" id="btnPosDocumentoAtras" data-ventas-keep="true"></button>
                <div class="ped-cierre__loader d-none" id="pedCierreLoader" aria-live="polite">
                    <div class="ped-cierre__loader-card">
                        <i class="fal fa-sync fa-spin"></i>
                        <div class="negrita" id="pedCierreLoaderTxt">Procesando...</div>
                        <small class="text-muted">Espere un momento</small>
                    </div>
                </div>
            </div>
            `
        },
        documento_card_cliente:()=>{
            return `
            <div class="card card-rounded shadow border-base p-4"  style="font-size:80%">
                <div class="card-body">
                            

                            <div class="row">
                                <div class="col-6">
                                    <div class="form-group">
                                        <label class="negrita text-base">CÓDIGO CLIE</label>
                                        <input disabled type="text" class="form-control form-control-md border-base negrita text-verde" id="txtPosCobroNitclie" autocomplete="off">                            
                                    </div>
                                </div>
                                <div class="col-6">
                                   <div class="form-group">
                                        <label class="negrita text-base">NIT / DPI</label>
                                        <div class="input-group">
                                            <input type="text" class="form-control form-control-md border-base negrita text-verde" id="txtPosCobroNit"  disabled="true">
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <br>
                        
                            <div class="form-group">
                                <label class="negrita text-base">CLIENTE</label>
                                <input type="text" class="form-control form-control-md border-base negrita text-verde" id="txtPosCobroNombre" disabled="true">
                            </div>
                            
                            <div class="form-group">
                                <label class="negrita text-base">DIRECCIÓN</label>
                                <input type="text" class="form-control form-control-md border-base negrita text-verde" id="txtPosCobroDireccion" disabled="true">
                            </div>

                            <div class="form-group">
                                <label class="negrita text-base">TELÉFONO/S</label>
                                <input type="text" class="form-control form-control-md border-base negrita text-verde" id="txtPosCobroTelefono" disabled="true">
                            </div>

                            <div class="text-right hidden">
                                <button class="btn btn-verde hand text-white" id="btnNuevoCliente">
                                    <i class="fal fa-plus"></i> Crear Nuevo cliente
                                </button>
                            </div>

                            

                          

                                       


                        </div>
                    </div>
            `   
        },
        lista_clientes:()=>{
            return `
                    <div class="card card-rounded col-12 shadow">            
                        <div class="card-body p-2">
                            <div class="row">
                                <select class="form-control negrita text-danger border-danger" id="cmbDiaCliente">
                                            <option value="LUNES">LUNES</option>
                                            <option value="MARTES">MARTES</option>
                                            <option value="MIERCOLES">MIERCOLES</option>
                                            <option value="JUEVES">JUEVES</option>
                                            <option value="VIERNES">VIERNES</option>
                                            <option value="SABADO">SABADO</option>
                                            <option value="DOMINGO">DOMINGO</option>
                                            <option value="OTROS">OTROS</option>
                                </select>
                                <div class="form-group col-12">
                                    <label class="text-secondary">Búsqueda de Clientes</label>
                                    <div class="input-group">
                                        <input type="search" autocomplete="off" class="form-control border-base negrita col-12" id="txtBuscarClie">
                                       
                                        <button class="btn btn-base hand text-white" id="btnBuscarClie">
                                            <i class="fal fa-search"></i>
                                        </button>
                                    </div>
                                </div>
                                
                               
                            </div>
                            <br>
                            <div class="row">
                                    <div class="col-6">
                                        <h5 class="negrita text-success" id="lbTVisitados"></h5>
                                    </div>
                                    <div class="col-6">
                                        <h5 class="negrita text-danger" id="lbTNoVisitados"></h5>
                                    </div>
                            </div>
                            
                            <div class="ped-clientes-table-wrap">
                                <table class="table table-borderless w-100 mb-0" id="tblClientesPedido">
                                    <thead class="bg-base text-white">
                                        <tr>
                                            <td class="rounded">CLIENTE</td>
                                        </tr>
                                    </thead>
                                    <tbody id="ped-tblDataClientes"></tbody>
                                </table>
                            </div>
                          
                        </div>
                    </div>

                <button class="btn btn-warning btn-xl btn-bottom-l btn-circle shadow hand hidden" id="btnListadoDocumentos">
                    <i class="fal fa-folder"></i>  
                </button>

                
                <button type="button" class="btn btn-circle btn-xl btn-secondary btn-bottom-l hand shadow" data-spa-action="inicio">
                        <i class="fal fa-home"></i>
                </button>

                <button type="button" class="btn btn-circle btn-xl btn-success btn-bottom-ml hand shadow"
                    id="btnBuscarClienteReasignar" title="Buscar cliente en sucursal">
                        <i class="fal fa-search"></i>
                </button>

                <button class="btn btn-circle btn-xl btn-info btn-bottom-middle hand shadow"
                    id="btnMapaClientes">
                        <i class="fal fa-map"></i>
                </button>


                <button class="btn btn-danger btn-xl btn-bottom-r btn-circle shadow hand" id="btnCameraQR">
                    <i class="fal fa-camera"></i>  
                </button>

                    `
        },
        lista_clientes_mapa:()=>{
            return `
                    <div class="card card-rounded col-12 shadow">            
                        <div class="card-body p-0">
                            <div class="row p-4">
                                <select class="form-control negrita text-danger border-danger" id="cmbDiaClienteMapa">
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
                            <br>
                            <div class="row">
                                    <div class="col-6">
                                        <h5 class="negrita text-success" id="lbTVisitadosMapa"></h5>
                                    </div>
                                    <div class="col-6">
                                        <h5 class="negrita text-danger" id="lbTNoVisitadosMapa"></h5>
                                    </div>
                            </div>
                            
                            <div id="container_mapa">

                            


                            </div>
                          
                        </div>
                    </div>

         
                
                <button class="btn btn-circle btn-xl btn-secondary btn-bottom-l hand shadow"
                    onclick="pedidos_el('ped-tab-uno').click()">
                        <i class="fal fa-arrow-left"></i>
                </button>



                    `
        },
        modal_visita_mapa:()=>{
            return `
            <div class="modal fade js-modal-settings modal-backdrop-transparent modal-with-scroll" tabindex="-1" 
                role="dialog" aria-hidden="true" 
                id="modal_visita_mapa">
                <div class="modal-dialog modal-dialog-right modal-xl">
                    <div class="modal-content">
                        <div class="dropdown-header bg-secondary d-flex justify-content-center align-items-center w-100">
                            <h4 class="m-0 text-center color-white" id="">
                                Opciones del Cliente
                            </h4>
                        </div>
                        <div class="modal-body p-4">
                            
                            <div class="card card-rounded">
                                <div class="card-body p-4">

                                   
                                    <h5 class="negrita text-danger" id="lbNegocioclieVisitaMapa"></h5>
                                    <h5 class="negrita text-danger" id="lbNomclieVisitaMapa"></h5>
                                   
                                    <div class="row">
                                        <div class="col-6">
                                            <small>CODIGO:</small>
                                            <h5 class="negrita text-danger" id="lbCodclieVisitaMapa"></h5>
                                        </div>
                                        <div class="col-6">
                                            <small>NIT:</small>
                                            <h5 class="negrita text-danger" id="lbNitclieVisitaMapa"></h5>
                                        </div>
                                    </div>
                                                                  
                                    <small class="negrita text-secondary" id="lbDirclieVisitaMapa"></small>
                                    <br>
                                    <small class="negrita">TELEFONO: </small><small class="negrita text-danger" id="lbTelclieVisitaMapa"></small>

                                </div>
                            </div>
                            <br>

                            <div class="card card-rounded">
                                <div class="card-body p-4">
                                    
                                    <div class="form-group">
                                        <button class="btn btn-lg col-12 hand btn-success shadow" id="btnVenderMapa">
                                            <i class="fal fa-shopping-cart"></i> NUEVA VENTA
                                        </button>
                                    </div>
                                   
                                </div>
                            </div>
                            <br>

                            <div class="card card-rounded">
                                <div class="card-body p-4">
                                    <div class="row">
                                        <div class="col-6">
                                            <div class="form-group">
                                                <button class="btn btn-lg col-12 hand btn-secondary shadow" id="btnHistorialMapa">
                                                    <i class="fal fa-book"></i> HISTORIAL CLIENTE
                                                </button>
                                            </div>
                                        </div>
                                        <div class="col-6">
                                            <div class="form-group">
                                                <button class="btn btn-lg col-12 hand btn-warning shadow" id="btnMarcasMapa">
                                                    <i class="fal fa-list"></i> MARCAS MES
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    
                                   
                                </div>
                            </div>
                            <br>

                            

                            <div class="card card-rounded">
                                <div class="card-body p-4">
                                    
                                    <h5>REGISTRAR VISITA</h5>

                                    <div class="form-group">
                                        <label class="negrita text-secondary">Motivo</label>
                                        <div class="input-group">
                                            <select class="form-control negrita text-danger" id="cmbMotivoNoVisitaMapa">
                                                <option value='NO DINERO'>NO DINERO</option>
                                                <option value='NEGOCIO CERRADO'>NEGOCIO CERRADO</option>
                                                <option value='NO ESTA EL ENCARGADO'>NO ESTA EL ENCARGADO</option>
                                                <option value='TIENE PRODUCTO'>TIENE PRODUCTO</option>
                                                <option value='PASO CERRADO'>PASO CERRADO</option>
                                                <option value='TIENDA NO EXISTE'>TIENDA NO EXISTE</option>
                                            </select>
                                            <button class="btn btn-md btn-info hand shadow" id="btnGuardarVisitaMapa">
                                                <i class="fal fa-paper-plane"></i> Registrar visita
                                            </button>
                                        </div>
                                    </div>

                                   

                                </div>                                
                            </div>                              

                            <button class="btn btn-bottom-l btn-xl btn-info btn-circle hand shadow" data-dismiss="modal">
                                <i class="fal fa-arrow-left"></i>
                            </button>

                        </div>
                    </div>
                </div>
            </div>

            
            `
        },
        modal_lista_documentos:()=>{
            return `
                    <div class="card card-rounded col-12 shadow">
                    
                        <div class="card-body p-4">

                            <div class="row">
                                <div class="col-12">
                                    <div class="form-group">
                                        <label class="negrita text-base">Filtrar documentos por...</label>
                                        <div class="input-group">
                                            <input type="date" class="negrita form-control" id="txtFechaDoc">
                                            <select class="form-control negrita" id="cmbTipoDoc">
                                                <option value="FACTURAS">FACTURAS</option>
                                                <option value="COT">COTIZACIONES</option>
                                            </select>
                                        </div>
                                        
                                    </div>
                                </div>
                            </div>
                            <br>
                            <div class="row" id="tblDocumentos">

                                
                            </div>
                            <button class="btn btn-secondary btn-xl btn-circle hand shadow btn-bottom-l" onclick="pedidos_el('ped-tab-uno').click()">
                                <i class="fal fa-arrow-left"></i>
                            </button>
                        </div>

                    </div>
                `
        },
        modal_qr:()=>{
            return `
            <div class="modal fade js-modal-settings modal-backdrop-transparent modal-with-scroll" tabindex="-1" 
                role="dialog" aria-hidden="true" id="modal_qr">
                <div class="modal-dialog modal-dialog-right modal-xl">
                    <div class="modal-content">
                        <div class="dropdown-header bg-base d-flex justify-content-center align-items-center w-100">
                            <h4 class="m-0 text-center color-white" id="">
                                Codigo QR del Cliente
                            </h4>
                        </div>
                        <div class="modal-body p-4">
                            
                            <div class="card card-rounded" id="print_qr">
                                <div class="card-body p-4">

                                    <h3 class="negrita text-danger" id="lbNomclieQR"></h3>
                                    <h5 class="negrita text-danger" id="lbCodclieQR"></h5>

                                    <div id="container_qr">
                                    </div>

                                </div>

                                <br>
                                
                                <button class="btn btn-xl btn-secondary btn-circle hand shadow" data-dismiss="modal">
                                    <i class="fal fa-arrow-left"></i>
                                </button>
                            </div>                              

                        </div>
                    </div>
                </div>
            </div>

            
            `
        },
        modal_camara:()=>{
            return `
            <div class="modal fade js-modal-settings modal-backdrop-transparent modal-with-scroll" tabindex="-1" 
                role="dialog" aria-hidden="true" id="modal_barcode">
                <div class="modal-dialog modal-dialog-right modal-xl">
                    <div class="modal-content">
                        <div class="dropdown-header bg-danger d-flex justify-content-center align-items-center w-100">
                            <h4 class="m-0 text-center color-white" id="">
                                Lectura de Codigo QR
                            </h4>
                        </div>
                        <div class="modal-body p-4">
                            
                            <div class="card card-rounded" id="">
                                <div class="card-body p-4">

                                   <div class="" id="root_barcode">
                                    </div>

                                </div>

                                <br>
                                
                                <button class="btn btn-xl btn-secondary btn-circle hand shadow" data-dismiss="modal">
                                    <i class="fal fa-arrow-left"></i>
                                </button>
                            </div>                              

                        </div>
                    </div>
                </div>
            </div>

            
            `
        },
        modal_visita:()=>{
            return `
            <div class="modal fade ped-modal-detalle" tabindex="-1" role="dialog" aria-hidden="true" id="modal_visita">
                <div class="modal-dialog modal-dialog-centered modal-lg">
                    <div class="modal-content">
                        <div class="ped-modal-detalle__header">
                            <div>
                                <h5 class="negrita mb-0">Registrar visita</h5>
                                <small class="text-muted">Motivo por el que no se vendió</small>
                            </div>
                            <button type="button" class="btn btn-sm btn-circle ped-modal-detalle__close hand" data-dismiss="modal" aria-label="Cerrar">
                                <i class="fal fa-times"></i>
                            </button>
                        </div>
                        <div class="modal-body ped-modal-detalle__body">
                            <div class="ped-modal-detalle__cliente">
                                <div class="negrita text-base" id="lbNegocioclieVisita"></div>
                                <div class="negrita" id="lbNomclieVisita"></div>
                                <small class="text-muted">Código: <span id="lbCodclieVisita"></span></small>
                            </div>
                            <div class="form-group mb-0">
                                <label class="small text-muted mb-1">Motivo</label>
                                <select class="form-control negrita" id="cmbMotivoNoVisita">
                                    <option value='NO DINERO'>NO DINERO</option>
                                    <option value='NEGOCIO CERRADO'>NEGOCIO CERRADO</option>
                                    <option value='NO ESTA EL ENCARGADO'>NO ESTA EL ENCARGADO</option>
                                    <option value='TIENE PRODUCTO'>TIENE PRODUCTO</option>
                                    <option value='PASO CERRADO'>PASO CERRADO</option>
                                    <option value='TIENDA NO EXISTE'>TIENDA NO EXISTE</option>
                                </select>
                            </div>
                        </div>
                        <div class="ped-modal-detalle__footer">
                            <button type="button" class="btn btn-light hand" data-dismiss="modal">Cancelar</button>
                            <button type="button" class="btn btn-info hand negrita" id="btnGuardarVisita">
                                <i class="fal fa-paper-plane mr-1"></i>Registrar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            `
        },
        modal_historial_cliente:()=>{
            return `
            <div class="modal fade ped-modal-detalle ped-modal-detalle--wide ped-modal-detalle--tall" tabindex="-1" role="dialog" aria-hidden="true" id="modal_historial_cliente">
                <div class="modal-dialog modal-dialog-centered modal-xl">
                    <div class="modal-content">
                        <div class="ped-modal-detalle__header">
                            <div>
                                <h5 class="negrita mb-0">Historial de compras</h5>
                                <small class="text-muted d-block" id="lbNomclieHistorial"></small>
                                <small class="text-muted"><span id="lbNegocioclieHistorial"></span> · <span id="lbCodclieHistorial"></span></small>
                            </div>
                            <button type="button" class="btn btn-sm btn-circle ped-modal-detalle__close hand" data-dismiss="modal" aria-label="Cerrar">
                                <i class="fal fa-times"></i>
                            </button>
                        </div>
                        <div class="modal-body ped-modal-detalle__body">
                            <div class="form-row mb-2">
                                <div class="col-6">
                                    <label class="small text-muted mb-1">Mes</label>
                                    <select class="form-control form-control-sm" id="cmbMesHistorial"></select>
                                </div>
                                <div class="col-6">
                                    <label class="small text-muted mb-1">Año</label>
                                    <select class="form-control form-control-sm" id="cmbAnioHistorial"></select>
                                </div>
                            </div>
                            <div class="table-responsive ped-modal-table-wrap">
                                <table class="table table-sm table-hover ped-modal-table">
                                    <thead>
                                        <tr>
                                            <td>FECHA</td>
                                            <td>PRODUCTO</td>
                                            <td class="text-right">CANTIDAD</td>
                                            <td class="text-right">IMPORTE</td>
                                        </tr>
                                    </thead>
                                    <tbody id="tblDataHistorial"></tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            `
        },
        modal_marcas_cliente:()=>{
            return `
            <div class="modal fade ped-modal-detalle ped-modal-detalle--tall" tabindex="-1" role="dialog" aria-hidden="true" id="modal_marcas_cliente">
                <div class="modal-dialog modal-dialog-centered modal-lg">
                    <div class="modal-content">
                        <div class="ped-modal-detalle__header">
                            <div>
                                <h5 class="negrita mb-0">Marcas del mes</h5>
                                <small class="text-muted d-block" id="lbNomclieMarca"></small>
                                <small class="text-muted">Código: <span id="lbCodclieMarca"></span></small>
                            </div>
                            <button type="button" class="btn btn-sm btn-circle ped-modal-detalle__close hand" data-dismiss="modal" aria-label="Cerrar">
                                <i class="fal fa-times"></i>
                            </button>
                        </div>
                        <div class="modal-body ped-modal-detalle__body">
                            <div class="d-flex align-items-center justify-content-between mb-2">
                                <small class="text-muted mb-0">Compras del mes en curso</small>
                                <span class="negrita text-danger" id="lbTotalClienteMarca">--</span>
                            </div>
                            <div class="table-responsive ped-modal-table-wrap">
                                <table class="table table-sm table-hover ped-modal-table">
                                    <thead>
                                        <tr>
                                            <td>MARCA</td>
                                            <td class="text-right">TOTAL VENDIDO</td>
                                        </tr>
                                    </thead>
                                    <tbody id="tbl_data_marcas_cliente"></tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            `
        },
        modal_objetivo_cliente:()=>{
            return `
            <div class="modal fade ped-modal-detalle ped-modal-detalle--wide" tabindex="-1" role="dialog" aria-hidden="true" id="modal_objetivo_cliente">
                <div class="modal-dialog modal-dialog-centered modal-xl">
                    <div class="modal-content">
                        <div class="ped-modal-detalle__header">
                            <div>
                                <h5 class="negrita mb-0">Objetivo cliente</h5>
                                <small class="text-muted d-block" id="lbNomclieObjetivo"></small>
                                <small class="text-muted" id="lbNegocioclieObjetivo"></small>
                            </div>
                            <button type="button" class="btn btn-sm btn-circle ped-modal-detalle__close hand" data-dismiss="modal" aria-label="Cerrar">
                                <i class="fal fa-times"></i>
                            </button>
                        </div>
                        <div class="modal-body ped-modal-detalle__body">
                            <div class="form-row mb-3">
                                <div class="col-6">
                                    <label class="small text-muted mb-1">Mes</label>
                                    <select class="form-control form-control-sm" id="cmbMesObjetivoCliente"></select>
                                </div>
                                <div class="col-6">
                                    <label class="small text-muted mb-1">Año</label>
                                    <select class="form-control form-control-sm" id="cmbAnioObjetivoCliente"></select>
                                </div>
                            </div>
                            <div class="table-responsive ped-modal-table-wrap">
                                <table class="table table-sm table-hover ped-modal-table" id="tblObjetivoCliente">
                                    <thead>
                                        <tr>
                                            <td>INDICADOR</td>
                                            <td class="text-right">OBJETIVO</td>
                                            <td class="text-right">AVANCE MES</td>
                                            <td class="text-right">LOGRO</td>
                                            <td>PROGRESO</td>
                                        </tr>
                                    </thead>
                                    <tbody id="tblDataObjetivoCliente"></tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            `
        },
        modal_goles:()=>{
            return `
            <div class="modal fade ped-modal-detalle ped-modal-detalle--wide ped-modal-detalle--tall" tabindex="-1" role="dialog" aria-hidden="true" id="modal_goles">
                <div class="modal-dialog modal-dialog-centered modal-xl">
                    <div class="modal-content">
                        <div class="ped-modal-detalle__header">
                            <div>
                                <h5 class="negrita mb-0">Goles P&G del mes</h5>
                                <small class="text-muted d-block" id="lbNomclieVisitaGoles"></small>
                                <small class="text-muted" id="lbNegocioclieVisitaGoles"></small>
                            </div>
                            <button type="button" class="btn btn-sm btn-circle ped-modal-detalle__close hand" data-dismiss="modal" aria-label="Cerrar"
                                onclick="pedidos_el('tblDataGoles').innerHTML='';">
                                <i class="fal fa-times"></i>
                            </button>
                        </div>
                        <div class="modal-body ped-modal-detalle__body">
                            <input type="text" class="form-control form-control-sm mb-2"
                                placeholder="Buscar producto..."
                                id="txtBuscarGol"
                                oninput="F.FiltrarTabla('tblGoles','txtBuscarGol')">
                            <div class="table-responsive ped-modal-table-wrap">
                                <table class="table table-sm table-hover ped-modal-table" id="tblGoles">
                                    <thead>
                                        <tr>
                                            <td>PRODUCTO</td>
                                            <td class="text-right">UNS. VENDIDAS</td>
                                            <td class="text-right">IMPORTE</td>
                                        </tr>
                                    </thead>
                                    <tbody id="tblDataGoles"></tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            `
        },
        modal_solicitud_cambio_cliente: () => `
            <div class="modal fade ped-modal-detalle ped-modal-detalle--tall" tabindex="-1" role="dialog" aria-hidden="true" id="modal_solicitud_cambio_cliente">
                <div class="modal-dialog modal-dialog-centered modal-lg">
                    <div class="modal-content">
                        <div class="ped-modal-detalle__header">
                            <div>
                                <h5 class="negrita mb-0">Solicitar cambios</h5>
                                <small class="text-muted">Actualice los datos del cliente</small>
                            </div>
                            <button type="button" class="btn btn-sm btn-circle ped-modal-detalle__close hand" data-dismiss="modal" aria-label="Cerrar">
                                <i class="fal fa-times"></i>
                            </button>
                        </div>
                        <div class="modal-body ped-modal-detalle__body">
                            <input type="hidden" id="txtSolCambioCodclie">
                            <input type="hidden" id="txtSolCambioTiponegocio">
                            <div class="form-group mb-2">
                                <label class="small text-muted mb-1">NIT</label>
                                <input type="text" class="form-control form-control-sm negrita" id="txtSolCambioNit">
                            </div>
                            <div class="form-group mb-2">
                                <label class="small text-muted mb-1">Nombre</label>
                                <input type="text" class="form-control form-control-sm negrita" id="txtSolCambioNombre">
                            </div>
                            <div class="form-group mb-2">
                                <label class="small text-muted mb-1">Negocio</label>
                                <input type="text" class="form-control form-control-sm negrita" id="txtSolCambioNegocio">
                            </div>
                            <div class="form-group mb-2">
                                <label class="small text-muted mb-1">Dirección</label>
                                <input type="text" class="form-control form-control-sm negrita" id="txtSolCambioDireccion">
                            </div>
                            <div class="form-group mb-2">
                                <label class="small text-muted mb-1">Referencia</label>
                                <input type="text" class="form-control form-control-sm negrita" id="txtSolCambioReferencia">
                            </div>
                            <div class="form-group mb-2">
                                <label class="small text-muted mb-1">Teléfono</label>
                                <input type="text" class="form-control form-control-sm negrita" id="txtSolCambioTelefono">
                            </div>
                            <div class="form-row">
                                <div class="form-group col-6 mb-0">
                                    <label class="small text-muted mb-1">Departamento</label>
                                    <select class="form-control form-control-sm negrita" id="cmbSolCambioDepartamento"></select>
                                </div>
                                <div class="form-group col-6 mb-0">
                                    <label class="small text-muted mb-1">Municipio</label>
                                    <select class="form-control form-control-sm negrita" id="cmbSolCambioMunicipio"></select>
                                </div>
                            </div>
                        </div>
                        <div class="ped-modal-detalle__footer">
                            <button type="button" class="btn btn-light hand" data-dismiss="modal">Cancelar</button>
                            <button type="button" class="btn btn-info hand negrita" id="btnEnviarSolicitudCambioCliente">
                                <i class="fal fa-paper-plane mr-1"></i>Enviar solicitud
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `,
        modal_buscar_reasignar_cliente: () => `
            <div class="modal fade ped-modal-detalle ped-modal-detalle--tall" tabindex="-1" role="dialog" aria-hidden="true" id="modal_buscar_reasignar_cliente" data-backdrop="static">
                <div class="modal-dialog modal-dialog-centered modal-lg">
                    <div class="modal-content">
                        <div class="ped-modal-detalle__header">
                            <div>
                                <h5 class="negrita mb-0">Buscar cliente</h5>
                                <small class="text-muted" id="lbBuscarReasignarSubtitulo">Sucursal: todos los clientes habilitados</small>
                            </div>
                            <button type="button" class="btn btn-sm btn-circle ped-modal-detalle__close hand" data-dismiss="modal" aria-label="Cerrar">
                                <i class="fal fa-times"></i>
                            </button>
                        </div>
                        <div class="modal-body ped-modal-detalle__body">
                            <div id="pedBuscarReasignarFiltrosComodin" class="row mb-3 d-none">
                                <div class="col-6 col-md-5">
                                    <label class="small text-muted mb-1">Día de visita</label>
                                    <select class="form-control form-control-sm negrita" id="cmbBuscarReasignarDia">
                                        <option value="">Todos los días</option>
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
                                <div class="col-6 col-md-7">
                                    <label class="small text-muted mb-1">Vendedor</label>
                                    <select class="form-control form-control-sm negrita" id="cmbBuscarReasignarVendedor">
                                        <option value="0">Todos los vendedores</option>
                                    </select>
                                </div>
                            </div>
                            <div class="input-group mb-3">
                                <input type="search" autocomplete="off" class="form-control negrita" id="txtBuscarClienteReasignar"
                                    placeholder="Nombre, código cliente o NIT">
                                <div class="input-group-append">
                                    <button type="button" class="btn btn-success hand" id="btnEjecutarBuscarClienteReasignar">
                                        <i class="fal fa-search"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="table-responsive ped-modal-table-wrap" style="max-height:55vh;">
                                <table class="table table-sm table-hover ped-modal-table mb-0" id="tblBuscarClienteReasignar">
                                    <thead>
                                        <tr>
                                            <td>Cód.</td>
                                            <td>Negocio / Nombre</td>
                                            <td>Dirección</td>
                                            <td>Municipio</td>
                                            <td class="ped-buscar-col-comodin d-none">Vendedor</td>
                                            <td class="ped-buscar-col-comodin d-none">Día</td>
                                        </tr>
                                    </thead>
                                    <tbody id="tblDataBuscarClienteReasignar"></tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `,
        modal_reasignar_dia_visita: () => `
            <div class="modal fade ped-modal-detalle ped-modal-reasign-confirm" tabindex="-1" role="dialog" aria-hidden="true" id="modal_reasignar_dia_visita" data-backdrop="static" data-keyboard="true">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="ped-modal-detalle__header">
                            <div>
                                <h5 class="negrita mb-0">Asignar a mi ruta</h5>
                                <small class="text-muted d-block" id="lbReasignarClienteResumen"></small>
                            </div>
                            <button type="button" class="btn btn-sm btn-circle ped-modal-detalle__close hand" data-dismiss="modal" aria-label="Cerrar">
                                <i class="fal fa-times"></i>
                            </button>
                        </div>
                        <div class="modal-body ped-modal-detalle__body">
                            <label class="small text-muted mb-1">Día de visita</label>
                            <select class="form-control negrita text-danger border-danger mb-3" id="cmbReasignarDiaVisita">
                                <option value="LUNES">LUNES</option>
                                <option value="MARTES">MARTES</option>
                                <option value="MIERCOLES">MIERCOLES</option>
                                <option value="JUEVES">JUEVES</option>
                                <option value="VIERNES">VIERNES</option>
                                <option value="SABADO">SABADO</option>
                                <option value="DOMINGO">DOMINGO</option>
                                <option value="OTROS">OTROS</option>
                            </select>
                            <p class="small text-muted mb-0">El cliente quedará en su lista con su ruta y vendedor actuales.</p>
                        </div>
                        <div class="ped-modal-detalle__footer">
                            <button type="button" class="btn btn-light hand" data-dismiss="modal">Cancelar</button>
                            <button type="button" class="btn btn-success hand negrita" id="btnConfirmarReasignarCliente">
                                <i class="fal fa-check mr-1"></i>Confirmar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `,
    }

    const target = mountEl
        || window.__pedidosEmbedHost
        || pedidos_el('ventasPanelEmbed')
        || (typeof root !== 'undefined' ? root : null);
    if (!target) {
        console.error('[view_pedidos] getView: contenedor no encontrado');
        return;
    }
    target.innerHTML = view.body();

};

function addListeners(){

    //document.title = "Ventas";
    document.title = `Vendedor - ${GlobalNomEmpresa}`;
    selected_tab = '';
    


    const pedHost = window.__pedidosEmbedHost || pedidos_el('ventasPanelEmbed') || pedidos_el('root');
    pedidos_resetTabPaneStyles(pedHost);
    pedidos_bindTabAnimations(pedHost);

    pedidos_bind_modales_detalle();
    pedidos_aplicar_visibilidad_reasignar_cliente();


    let f = new Date();
    const cmbDiaCliente = pedidos_el('cmbDiaCliente');
    const cmbDiaClienteMapa = pedidos_el('cmbDiaClienteMapa');
    if (!cmbDiaCliente || !cmbDiaClienteMapa) {
        throw new Error('Pedidos: no se encontró el formulario en el panel embebido');
    }
    cmbDiaCliente.value = F.getDiaSemana(f.getDay());
    cmbDiaClienteMapa.value = F.getDiaSemana(f.getDay());


    //-----------------------------
    //HISTORIAL
    //-----------------------------

    pedidos_el('cmbMesHistorial').innerHTML = F.ComboMeses(); pedidos_el('cmbMesHistorial').value = F.get_mes_curso();
    pedidos_el('cmbAnioHistorial').innerHTML = F.ComboAnio(); pedidos_el('cmbAnioHistorial').value = F.get_anio_curso();
    pedidos_el('cmbMesHistorial').addEventListener('change',()=>{
        tbl_historial_cliente();
    })
    pedidos_el('cmbAnioHistorial').addEventListener('change',()=>{
        tbl_historial_cliente();
    })

    pedidos_el('cmbMesObjetivoCliente').innerHTML = F.ComboMeses();
    pedidos_el('cmbMesObjetivoCliente').value = F.get_mes_curso();
    pedidos_el('cmbAnioObjetivoCliente').innerHTML = F.ComboAnio();
    pedidos_el('cmbAnioObjetivoCliente').value = F.get_anio_curso();
    pedidos_el('cmbMesObjetivoCliente').addEventListener('change',()=>{
        tbl_objetivo_cliente();
    })
    pedidos_el('cmbAnioObjetivoCliente').addEventListener('change',()=>{
        tbl_objetivo_cliente();
    })



    //-----------------------------
    //HISTORIAL
    //-----------------------------
    


    //REINICIA EL HANDLE DE LA EMPRESA
    //cmbEmpresa.removeEventListener('change', handle_empresa_change)
    //cmbEmpresa.addEventListener('change', handle_empresa_change)



    // LISTENER DE LA VENTANA DE PEDIDOS
    listener_vista_pedido();

    listener_vista_cobro();

    listener_teclado();

    listener_listado_documentos();
    
    fcnNuevoPedido();

    //get_tbl_pedido();


    pedidos_el('txtFecha').value = F.getFecha();
    


    
    listener_coddoc();

   

    let btnGuardarFactura = pedidos_el('btnGuardarFactura');
    if (!btnGuardarFactura) {
        console.error('[view_pedidos] btnGuardarFactura no encontrado');
        return;
    }
    btnGuardarFactura.addEventListener('click',()=>{

        if (btnGuardarFactura.disabled) return;

        F.Confirmacion("¿Está seguro que desea Guardar esta Venta?")
        .then((value)=>{
            if(value==true){
                pedido_set_enviar_estado(true, 'Obteniendo ubicación...');
                F.ObtenerUbicacion()
                .then((location)=>{
                    let latitud = location.latitude.toString();
                    let longitud = location.longitude.toString();
                    finalizar_pedido(latitud,longitud);
                })
                .catch(()=>{
                    finalizar_pedido(0,0)
                })
            }
        })
    });



    let btnCameraQR = pedidos_el('btnCameraQR');
    btnCameraQR.addEventListener('click',()=>{

        $("#modal_barcode").modal('show');
        iniciar_barcode();

    });


    pedidos_el('btnBuscarClienteReasignar')?.addEventListener('click', pedidos_abrir_buscar_reasignar_cliente);
    pedidos_el('btnEjecutarBuscarClienteReasignar')?.addEventListener('click', pedidos_buscar_clientes_reasignar);
    pedidos_el('txtBuscarClienteReasignar')?.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
            ev.preventDefault();
            pedidos_buscar_clientes_reasignar();
        }
    });
    pedidos_el('btnConfirmarReasignarCliente')?.addEventListener('click', pedidos_confirmar_reasignar_cliente);
    $('#modal_reasignar_dia_visita')
        .off('shown.bs.modal.pedReasignStack hidden.bs.modal.pedReasignStack')
        .on('shown.bs.modal.pedReasignStack', pedidos_modal_reasign_apilar)
        .on('hidden.bs.modal.pedReasignStack', pedidos_modal_reasign_quitar_stack);

    let btnMapaClientes = pedidos_el('btnMapaClientes');
    btnMapaClientes?.addEventListener('click',()=>{

        pedidos_el('ped-tab-cinco').click();
        selected_tab = 'tab_mapa';
        
        tbl_clientes_mapa('');

    });
    pedidos_el('cmbDiaClienteMapa').addEventListener('change',()=>{
        tbl_clientes_mapa('');
    });
    pedidos_el('cmbDiaCliente')?.addEventListener('change', () => {
        tbl_clientes(pedidos_el('txtBuscarClie')?.value || '');
    });
    pedidos_el('btnVenderMapa').addEventListener('click',()=>{


        $("#modal_visita_mapa").modal('hide');



        let nomclie = pedidos_el('lbNomclieVisitaMapa').innerText;
        let codclie = pedidos_el('lbCodclieVisitaMapa').innerText;
        let nit = pedidos_el('lbNitclieVisitaMapa').innerText;
        let dirclie = pedidos_el('lbDirclieVisitaMapa').innerText;
        let telefono = pedidos_el('lbTelclieVisitaMapa').innerText;




        get_datos_cliente_mapa(codclie,nit,nomclie,dirclie,telefono);

    });
    let btnGuardarVisitaMapa = pedidos_el('btnGuardarVisitaMapa');
    btnGuardarVisitaMapa.addEventListener('click',()=>{

                let motivo = pedidos_el('cmbMotivoNoVisitaMapa').value;

                F.Confirmacion('¿Está seguro que desea reportar esta NO VISITA?')
                .then((value)=>{
                    if(value==true){

                        btnGuardarVisitaMapa.disabled = true;
                        btnGuardarVisitaMapa.innerHTML = `<i class="fal fa-paper-plane fa-spin"></i>`;

                            F.showToast('Obteniendo la ubicacion actual...');
                            
                            F.ObtenerUbicacion()
                            .then((location)=>{

                                let latitud = location.latitude.toString();
                                let longitud = location.longitude.toString();

                                insert_visita(selected_cod_cliente,motivo,latitud,longitud)
                                .then(()=>{
                                    F.Aviso('Visita registrada exitosamente!!');
                                    $("#modal_visita_mapa").modal('hide');

                                    btnGuardarVisitaMapa.disabled = false;
                                    btnGuardarVisitaMapa.innerHTML = `<i class="fal fa-paper-plane"></i> Registrar visita`;
                        
                                })
                                .catch(()=>{
                                    F.AvisoError('No se pudo enviar');
                                     btnGuardarVisitaMapa.disabled = false;
                                    btnGuardarVisitaMapa.innerHTML = `<i class="fal fa-paper-plane"></i> Registrar visita`;
                                })

                            })
                            .catch(()=>{
                                
                                let latitud = 0;   //location.latitude.toString();
                                let longitud = 0;   //location.longitude.toString();

                                insert_visita(selected_cod_cliente,motivo,latitud,longitud)
                                .then(()=>{
                                    F.Aviso('Visita registrada exitosamente!!');
                                    $("#modal_visita_mapa").modal('hide');
                                     btnGuardarVisitaMapa.disabled = false;
                                    btnGuardarVisitaMapa.innerHTML = `<i class="fal fa-paper-plane"></i> Registrar visita`;
                                })
                                .catch(()=>{
                                    F.AvisoError('No se pudo enviar');
                                     btnGuardarVisitaMapa.disabled = false;
                                    btnGuardarVisitaMapa.innerHTML = `<i class="fal fa-paper-plane"></i> Registrar visita`;
                                })

                            })



                    }
                })

    });
    pedidos_el('btnHistorialMapa').addEventListener('click',()=>{

        let nomclie = pedidos_el('lbNomclieVisitaMapa').innerText;
        let codclie = pedidos_el('lbCodclieVisitaMapa').innerText;
        
        let negocio = pedidos_el('lbNegocioclieVisitaMapa').innerText;
        let tiponegocio = '';

        get_historial_cliente(selected_cod_cliente,nomclie,tiponegocio,negocio);

    });
    pedidos_el('btnMarcasMapa').addEventListener('click',()=>{

        let nomclie = pedidos_el('lbNomclieVisitaMapa').innerText;
        let codclie = pedidos_el('lbCodclieVisitaMapa').innerText;
        
     
        get_marcas_cliente(codclie, nomclie);
      

    });
    



    let btnGuardarVisita = pedidos_el('btnGuardarVisita');
    btnGuardarVisita.addEventListener('click',()=>{

                let motivo = pedidos_el('cmbMotivoNoVisita').value;

                F.Confirmacion('¿Está seguro que desea reportar esta NO VISITA?')
                .then((value)=>{
                    if(value==true){

                        btnGuardarVisita.disabled = true;
                        btnGuardarVisita.innerHTML = `<i class="fal fa-paper-plane fa-spin"></i>`;

                            F.showToast('Obteniendo la ubicacion actual...');
                            
                            F.ObtenerUbicacion()
                            .then((location)=>{

                                let latitud = location.latitude.toString();
                                let longitud = location.longitude.toString();

                                insert_visita(selected_cod_cliente,motivo,latitud,longitud)
                                .then(()=>{
                                    F.Aviso('Visita registrada exitosamente!!');
                                    $("#modal_visita").modal('hide');

                                    btnGuardarVisita.disabled = false;
                                    btnGuardarVisita.innerHTML = `<i class="fal fa-paper-plane"></i>`;
                        
                                })
                                .catch(()=>{
                                    F.AvisoError('No se pudo enviar');
                                     btnGuardarVisita.disabled = false;
                                    btnGuardarVisita.innerHTML = `<i class="fal fa-paper-plane"></i>`;
                                })

                            })
                            .catch(()=>{
                                
                                let latitud = 0;   //location.latitude.toString();
                                let longitud = 0;   //location.longitude.toString();

                                insert_visita(selected_cod_cliente,motivo,latitud,longitud)
                                .then(()=>{
                                    F.Aviso('Visita registrada exitosamente!!');
                                    $("#modal_visita").modal('hide');
                                     btnGuardarVisita.disabled = false;
                                    btnGuardarVisita.innerHTML = `<i class="fal fa-paper-plane"></i>`;
                                })
                                .catch(()=>{
                                    F.AvisoError('No se pudo enviar');
                                     btnGuardarVisita.disabled = false;
                                    btnGuardarVisita.innerHTML = `<i class="fal fa-paper-plane"></i>`;
                                })

                            })



                    }
                })



    });

    pedidos_el('btnAtrasVentasClientes')?.addEventListener('click', volver_busqueda_clientes);
    pedidos_el('btnAtrasVentasClientesHdr')?.addEventListener('click', volver_busqueda_clientes);

    pedidos_el('btnEnviarSolicitudCambioCliente')?.addEventListener('click', pedidos_enviar_solicitud_cambio_cliente);
    pedidos_el('cmbSolCambioDepartamento')?.addEventListener('change', () => {
        pedidos_cargar_municipios_solicitud(pedidos_el('cmbSolCambioDepartamento').value, '');
    });

    const btnOfertas = pedidos_el('btnOfertasDisponiblesPedido');
    if (btnOfertas) {
        if (pedido_aplica_ofertas()) btnOfertas.classList.remove('d-none');
        btnOfertas.addEventListener('click', pedido_abrir_ofertas_disponibles);
    }
    pedidos_el('btnOfertaWizardBack')?.addEventListener('click', pedido_oferta_wizard_atras);
    pedidos_el('btnOfertaAgregarBoni')?.addEventListener('click', pedido_oferta_ir_boni);
    pedidos_el('txtOfertaWizardBuscar')?.addEventListener('input', pedido_oferta_filtrar_lista);

};

function volver_busqueda_clientes() {
    switch (selected_tab) {
        case 'tab_mapa':
            pedidos_el('ped-tab-cinco').click();
            break;
        case 'tab_lista':
        default:
            pedidos_el('ped-tab-uno').click();
            break;
    }
}



function listener_coddoc(){

    let cmbTipoDocumento = pedidos_el('cmbTipoDocumento')
    cmbTipoDocumento.addEventListener('change',()=>{
        get_coddoc(cmbTipoDocumento.value);
    })

    function get_coddoc(tipo){
        let container = pedidos_el('cmbCoddoc');
        container.innerHTML = '';

        let coddoc = ''
                
                if(tipo=='FAC'){coddoc = `<option value="${Selected_coddoc_env}">${Selected_coddoc_env}</option>`};
                if(tipo=='ENV'){coddoc = `<option value="${Selected_coddoc_env}">${Selected_coddoc_env}</option>`};
                if(tipo=='COT'){coddoc = `<option value="${Selected_coddoc_cot}">${Selected_coddoc_cot}</option>`};

                       
                container.innerHTML = coddoc;
 
                get_correlativo(container.value)
                .then((correlativo)=>{pedidos_el('txtCorrelativo').value = correlativo})
                .catch((correlativo)=>{pedidos_el('txtCorrelativo').value = correlativo})
                
    };

    let cmbCoddoc = pedidos_el('cmbCoddoc');
    cmbCoddoc.addEventListener('change',()=>{
        
        let tipo = pedidos_el('cmbTipoDocumento').value;
        let coddoc = ''
                
        if(tipo=='ENV'){coddoc = `<option value="${Selected_coddoc_env}">${Selected_coddoc_env}</option>`};
        if(tipo=='COT'){coddoc = `<option value="${Selected_coddoc_cot}">${Selected_coddoc_cot}</option>`};
        cmbCoddoc.innerHTML = coddoc;

        get_correlativo(cmbCoddoc.value)
        .then((correlativo)=>{pedidos_el('txtCorrelativo').value = correlativo})
        .catch((correlativo)=>{pedidos_el('txtCorrelativo').value = correlativo})
    })

    get_coddoc(cmbTipoDocumento.value);
};

function get_correlativo(coddoc){
      
    return new Promise((resolve,reject)=>{
        axios.post('/tipodocumentos/correlativo',{
            sucursal:GlobalEmpnit,
            coddoc:coddoc,
            token:TOKEN
        })
        .then((response) => {
            let data = response.data;
            if(Number(data.rowsAffected[0])>0){
                let correlativo = '';
                data.recordset.map((r)=>{
                    correlativo = r.CORRELATIVO
                })
                resolve(correlativo);             
            }else{
                reject('0');
            }                     
        }, (error) => {
            reject('0');
        });
    })

};


function listener_teclado(){
    if (window.__pedidosMousetrapBound) return;
    window.__pedidosMousetrapBound = true;
    //evitando errores
    Mousetrap.bind('f5', function(e) { e.preventDefault(); });
    Mousetrap.bind('f7', function(e) { e.preventDefault(); });

    Mousetrap.bind('f10', function(e) { e.preventDefault(); });
    Mousetrap.bind('f11', function(e) { e.preventDefault(); });
    Mousetrap.bind('f12', function(e) { e.preventDefault(); });
    
    //evitando errores

    Mousetrap.bind('ctrl+right', function() { pedidos_el('btnPosCobro').click() });
    Mousetrap.bind('ctrl+left', function() { pedidos_el('btnPosDocumentoAtras').click() });
    Mousetrap.bind('ctrl+g', function(e) { e.preventDefault(); pedidos_el('btnGuardarFactura').click() });
    


    Mousetrap.bind('f2', function() { 
        pedidos_el('txtPosCodprod').value='';
        pedidos_el('btnPosDocumentoAtras').click();
        pedidos_el('txtPosCodprod').focus();
    });

    
    

    Mousetrap.bind('f7', function(e) {
        e.preventDefault(); 
        pedidos_el('btnCobrarFel').click();
    });

    Mousetrap.bind('f8', function(e) {
        e.preventDefault(); 
        pedidos_el('btnCobrarFactura').click();
    });

    Mousetrap.bind('f9', function(e) {
        e.preventDefault(); 
        pedidos_el('btnCobrarCotizacion').click(); 
    });


};

function listener_vista_pedido(){


    pedidos_el('txtFechaDoc').value = F.getFecha();


    let txtPosCodprod = pedidos_el('txtPosCodprod');
    txtPosCodprod.addEventListener('keyup',(e)=>{

        txtPosCodprod.value = txtPosCodprod.value.toUpperCase();
        let filtro = txtPosCodprod.value || '';
        

        if(filtro==''){return;}

        if (e.code === 'Enter') { 
            pedidos_el('btnBuscarProd').click();
            //get_buscar_producto(filtro);
        };

        if (e.code === 13) { 
            pedidos_el('btnBuscarProd').click();
            //get_buscar_producto(filtro);
        };

        //if (e.keyCode === 13 && !e.shiftKey) {
            //get_buscar_producto(filtro);
        //};

    });

    pedidos_el('btnBuscarProd').addEventListener('click',()=>{
        txtPosCodprod.value = txtPosCodprod.value.toUpperCase();
        let filtro = txtPosCodprod.value || '';

        if(filtro==''){return;}

        get_buscar_producto(filtro);
        
    });
    


    //modal cantidad
    let btnMCGuardar = pedidos_el('btnMCGuardar');
    btnMCGuardar.addEventListener('click',()=>{

        let cantidad = Number(pedidos_el('txtMCCantidad').value || 1);
        let preciounitario = Number(pedidos_el('txtMCPrecio').value||0);
        let descuento = Number(pedidos_el('txtMCDescuento').value||0);

        if(preciounitario==0 && !(pedido_aplica_ofertas() && pedido_es_medida_boni(Selected_codmedida))){
            F.AvisoError('Precio inválido');
            return;
        };


      


        if(!(pedido_aplica_ofertas() && pedido_es_medida_boni(Selected_codmedida)) && Number(preciounitario)<Number(Selected_costo)){

            //PERMITE VENDER ABAJO DEL COSTO
            if(data_config_general[5].VALOR.toString()=="NO"){
                F.AvisoError('Precio menor al costo');
                return;
            }
            
        };

        let TipoP = pedidos_el('cmb_tipo_precio').value; //data_empresa_config.TIPO_PRECIO

        pedido_validar_agregar_boni(Selected_codprod, Selected_codmedida, cantidad, Selected_equivale)
        .then(() => insert_producto_pedido(Selected_codprod,Selected_desprod,Selected_codmedida,Selected_equivale,Selected_costo,preciounitario,cantidad, Selected_exento, Selected_tipoprod, TipoP, Selected_existencia,Selected_bono,descuento, Selected_codoferta))
        .then(()=>{
            pedido_oferta_registrar_agregado(cantidad);
            pedido_boni_ctx = null;
            Selected_codoferta = 0;
            $("#modal_cantidad").modal('hide');

            F.showToast('Producto agregado ' + Selected_desprod);
            get_tbl_pedido();

        })
        .catch((err)=>{
            const msg = String(err || '');
            if (msg === 'sin_existencia' || msg.indexOf('BONI') >= 0 || msg.toLowerCase().indexOf('boni') >= 0 || msg.indexOf('oferta') >= 0) return;
            F.AvisoError('No se pudo agregar');
        })

    });

    pedidos_el('txtMCCantidad').addEventListener('input',()=>{
        CalcularTotalPrecio();  
    });
    pedidos_el('txtMCCantidad').addEventListener('keyup',(e)=>{
        if (e.code === 'Enter') { 
            //pedidos_el('txtMCPrecio').focus();
            pedidos_el('btnMCGuardar').focus();
        };
        if (e.keyCode === 13 && !e.shiftKey) {
            //pedidos_el('txtMCPrecio').focus();
            pedidos_el('btnMCGuardar').focus();
        };  
    });
    pedidos_el('txtMCPrecio').addEventListener('input',()=>{
        CalcularTotalPrecio();  
    });
    pedidos_el('txtMCPrecio').addEventListener('keyup',(e)=>{
        if (e.code === 'Enter') { 
            pedidos_el('btnMCGuardar').focus();
        };
        if (e.keyCode === 13 && !e.shiftKey) {
            pedidos_el('btnMCGuardar').focus();
        };  
    });
        

    //modal editar cantidad
    let btnMCGuardarE = pedidos_el('btnMCGuardarE');
    btnMCGuardarE.addEventListener('click',()=>{

        let cantidad = Number(pedidos_el('txtMCCantidadE').value || 1);
        let preciounitario = Number(pedidos_el('txtMCPrecioE').value||0);
        let descuento =Number(pedidos_el('txtMCDescuentoE').value||0);
        const esBoniOferta = pedido_aplica_ofertas() && pedido_es_medida_boni(Selected_codmedida);

        if(preciounitario==0 && !esBoniOferta){
            F.AvisoError('Precio inválido');
            return;
        };

        if(!esBoniOferta && Number(preciounitario)<Number(Selected_costo)){
            F.AvisoError('Precio menor al costo');
            return;
        };


        if (pedido_linea_es_oferta(Selected_codoferta)) {
            F.AvisoError('Los productos agregados desde una oferta no permiten cambiar cantidades. Elimine la oferta completa del pedido.');
            return;
        }

        let nuevacantidad = Number(cantidad);
        pedido_validar_agregar_boni(Selected_codprod, Selected_codmedida, nuevacantidad, Selected_equivale, Selected_id, Selected_cant_orig)
        .then(() => selectDataRowVentaPOS(Number(Selected_id),nuevacantidad,preciounitario,descuento))
        .then(()=>{
            $("#modal_editar_cantidad").modal('hide');

            F.showToast('Cantidad actualizada');
            get_tbl_pedido();
            pedidos_el('txtPosCodprod').focus();
        })
        .catch((err)=>{
            const msg = String(err || '');
            if (msg.indexOf('BONI') >= 0 || msg.toLowerCase().indexOf('boni') >= 0 || msg.indexOf('oferta') >= 0) return;
            F.AvisoError('No se pudo agregar');
        })



    });

    pedidos_el('txtMCCantidadE').addEventListener('input',()=>{
        CalcularTotalPrecioEditar();  
    });
    pedidos_el('txtMCCantidadE').addEventListener('keyup',(e)=>{
        if (e.code === 'Enter') { 
            //pedidos_el('txtMCPrecioE').focus();
            pedidos_el('btnMCGuardarE').focus();
        };
        if (e.keyCode === 13 && !e.shiftKey) {
            //pedidos_el('txtMCPrecioE').focus();
            pedidos_el('btnMCGuardarE').focus();
        };  
    });
    pedidos_el('txtMCPrecioE').addEventListener('input',()=>{
        CalcularTotalPrecioEditar();  
    });
    pedidos_el('txtMCPrecioE').addEventListener('keyup',(e)=>{
        if (e.code === 'Enter') { 
            pedidos_el('btnMCGuardarE').focus();
        };
        if (e.keyCode === 13 && !e.shiftKey) {
            pedidos_el('btnMCGuardarE').focus();
        };  
    });

    pedidos_el('txtMCDescuentoE').addEventListener('keyup',(e)=>{
        if (e.code === 'Enter') { 
            pedidos_el('btnMCGuardarE').focus();
        };
        if (e.keyCode === 13 && !e.shiftKey) {
            pedidos_el('btnMCGuardarE').focus();
        };  
    });



   
    
};

function listener_vista_cobro(){
    
    //pedidos_el('cmbPosCoddocFecha').value = F.getFecha();
    pedidos_el('txtPosCobroDireccion').value = "CIUDAD";

    pedidos_el('btnPosCobro').addEventListener('click',()=>{
        pedido_pintar_cierre_resumen();
        pedidos_el('ped-tab-tres').click();
    });

    const volverProductosPedido = () => {
        pedidos_el('ped-tab-dos')?.click();
    };
    pedidos_el('btnPosDocumentoAtras')?.addEventListener('click', volverProductosPedido);
    pedidos_el('btnPosDocumentoAtrasLbl')?.addEventListener('click', volverProductosPedido);

    pedidos_el('txtPosCobroNit').addEventListener('keyup',(e)=>{
       
        let nit = pedidos_el('txtPosCobroNit').value.toUpperCase();

            if (e.code === 'Enter') {
                fcn_buscar_cliente(nit)
                .then(()=>{
                        
                })
                .catch(()=>{
                    nit = pedidos_el('txtPosCobroNit').value.replace('-','').replace(" ","");
                    F.GetDataNit(nit)
                    .then((json)=>{

                        pedidos_el('txtPosCobroNitclie').value = '';
                        pedidos_el('txtPosCobroNombre').value = json;
                        pedidos_el('txtPosCobroDireccion').value = "CIUDAD";
                        pedidos_el('txtPosCobroNombre').focus();
                    })
                })
            };
            if (e.keyCode === 13 && !e.shiftKey) {
                fcn_buscar_cliente(nit)
                .then(()=>{
                        
                })
                .catch(()=>{
                    nit = pedidos_el('txtPosCobroNit').value.replace('-','').replace(" ","");
                    F.GetDataNit(nit)
                    .then((json)=>{
                        pedidos_el('txtPosCobroNitclie').value = '';
                        pedidos_el('txtPosCobroNombre').value = json;
                        pedidos_el('txtPosCobroDireccion').value = "CIUDAD";
                        pedidos_el('txtPosCobroNombre').focus();
                    })
                })
            };
     

    });




    pedidos_el('txtBuscarClie').addEventListener('keyup',(e)=>{
        if (e.code === 'Enter') { 
            pedidos_el('btnBuscarClie').click();
        };
        if (e.keyCode === 13 && !e.shiftKey) {
            pedidos_el('btnBuscarClie').click();
        };  
    });

    pedidos_el('btnBuscarClie').addEventListener('click',(e)=>{  
        let filtro = pedidos_el('txtBuscarClie').value || '';
        tbl_clientes(filtro);
        
        //pedidos_el('txtBuscarClie').value='';

    });


    let btnNuevoCliente = pedidos_el('btnNuevoCliente');
    btnNuevoCliente.addEventListener('click',()=>{

            let nit = pedidos_el('txtPosCobroNit').value || 'CF';
            let nombre = pedidos_el('txtPosCobroNombre').value || 'SN';
            let direccion = pedidos_el('txtPosCobroDireccion').value || 'CIUDAD';
            let telefono = pedidos_el('txtPosCobroTelefono').value || '';

            if(nombre=='SN'){
                F.AvisoError('Nombre de cliente no es válido');
                return;
            }

            F.Confirmacion('¿Está seguro que desea crear este nuevo cliente?')
            .then((value)=>{
                if(value==true){
                    btnNuevoCliente.disabled = true;
                    btnNuevoCliente.innerHTML = get_button_loader('Creando cliente nuevo')

                    insert_cliente(nit,nombre,direccion, telefono)
                    .then((data)=>{

                        let codcli = ''
                        data.recordset.map((r)=>{
                            codcli = r.Current_Identity.toString();
                        })
                        pedidos_el('txtPosCobroNitclie').value = codcli;

                        F.Aviso('Cliente creado exitosamente!!');
                        btnNuevoCliente.disabled = false;
                        btnNuevoCliente.innerHTML = `<i class="fal fa-plus"></i> Crear Nuevo cliente`;
                    })
                    .catch(()=>{
                        F.AvisoError('No se pudo crear el cliente nuevo');
                        btnNuevoCliente.disabled = false;
                        btnNuevoCliente.innerHTML = `<i class="fal fa-plus"></i> Crear Nuevo cliente`;
                    })
        
                }
            })
   


    })



};



function listener_listado_documentos(){

    let btnListadoDocumentos = pedidos_el('btnListadoDocumentos');
    btnListadoDocumentos.addEventListener('click',()=>{
        //$("#modal_lista_documentos").modal('show');
        
        pedidos_el('ped-tab-cuatro').click();

        tbl_lista_documentos('ENV');

    });

    pedidos_el('txtFechaDoc').addEventListener('change',()=>{
        tbl_lista_documentos();
    });
    pedidos_el('cmbTipoDoc').addEventListener('change',()=>{
        tbl_lista_documentos();
    });

};

function pedidos_show_tab_lista() {
    const host = pedidos_host();
    if (!host) return;
    const pane = host.querySelector('#ped-uno');
    const link = host.querySelector('#ped-tab-uno');
    host.querySelectorAll('#pedTabHomeContent .tab-pane').forEach((p) => {
        p.classList.remove('show', 'active');
    });
    host.querySelectorAll('#pedTabHome .nav-link').forEach((l) => {
        l.classList.remove('active');
        l.setAttribute('aria-selected', 'false');
    });
    if (pane) {
        pane.classList.add('show', 'active');
    }
    if (link) {
        link.classList.add('active');
        link.setAttribute('aria-selected', 'true');
    }
    selected_tab = 'tab_lista';
}

function pedidos_mount(mountEl) {
    const host = mountEl || document.getElementById('ventasPanelEmbed');
    if (!host) {
        throw new Error('[pedidos] ventasPanelEmbed no encontrado');
    }
    window.__pedidosEmbedHost = host;
    pedidos_embed_reset_state();
    getView(host);
    pedidos_ensure_reasign_modals_en_body();
    addListeners();
    pedidos_show_tab_lista();
    tbl_clientes('');
}

function pedidos_embed_enter(embedHost) {
    pedidos_mount(embedHost);
}

function pedidos_embed_leave() {
    pedidos_purge_dom();
    if (typeof Mousetrap !== 'undefined' && typeof Mousetrap.reset === 'function') {
        Mousetrap.reset();
    }
    window.__pedidosMousetrapBound = false;
    window.__pedidosListenersGen = 0;
    window.__pedidosEmbedHost = null;
}

window.pedidos_embed_enter = pedidos_embed_enter;
window.pedidos_embed_leave = pedidos_embed_leave;

function initView(mountEl) {
    pedidos_mount(mountEl);
}

function destroyView() {
    pedidos_embed_leave();
}



function tbl_clientes_mapa(filtro){
   
  
    let container = pedidos_el('container_mapa');
    container.innerHTML = '';
    container.innerHTML = `<div class="mapcontainer5" id="mapcontainer"></div>`;

    let dia = pedidos_el('cmbDiaClienteMapa').value;

    let varTotalVisitados = 0;
    let varTotalNoVisitados = 0;
    let contador = 0;
    let latInicial =0, longInicial = 0;

   

    try {
        navigator.geolocation.getCurrentPosition(function (location) {
            
            lat = location.coords.latitude.toString();
            long = location.coords.longitude.toString();

            var map = L.map('mapcontainer').setView([Number(lat), Number(long)], 15);

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(map);

            //agrego la ubicacion del usuario
            L.marker([Number(lat), Number(long)],{icon: userIcon})
                .addTo(map)
                .bindPopup(`${GlobalUsuario}`, {closeOnClick: false, autoClose: false})
                .openPopup();


            //agrega los marcadores al mapa


            buscar_cliente_vendedor(dia,filtro)
            .then((data)=>{

                data.recordset.map((r)=>{
                    
                    contador+=1;
                    if(Number(contador)==1){latInicial = Number(r.LATITUD); longInicial=Number(r.LONGITUD)};
                    if(latInicial==0){contador= contador-1};

                    let icono;
                    
             
                    if(F.convertir_fecha(r.LASTSALE,'-').toString()==F.getFechaNormal().toString()){
                        varTotalVisitados+=1
                         icono = greenIcon;
                    }else{
                        varTotalNoVisitados +=1;
                        icono = redIcon;
                    };

                    
                         L.marker([Number(r.LATITUD), Number(r.LONGITUD)],{icon: icono})
                            .addTo(map)
                            .bindPopup(`${r.TIPONEGOCIO}-${r.NEGOCIO}, ${r.NOMBRE}<br><small>${F.limpiarTexto(r.DIRECCION)}</small>`, {closeOnClick: false, autoClose: false})
                            .on('click', function(e){
                                get_visita_cliente_mapa(r.CODCLIENTE,r.NOMBRE,r.TIPONEGOCIO,r.NEGOCIO,r.NIT,F.limpiarTexto(r.DIRECCION),r.TELEFONO)
                            })
                            //.openPopup();

                  

                })

                pedidos_el('lbTVisitadosMapa').innerText = `Vendido: ${varTotalVisitados}`;
                pedidos_el('lbTNoVisitadosMapa').innerText = `No Vendido: ${varTotalNoVisitados}`;


                

                //map.invalidateSize(true);
                setTimeout(function(){ map.invalidateSize();map.flyTo([latInicial,longInicial],15);}, 400)

            })
            .catch(()=>{
                container.innerHTML = 'No se cargaron datos...';
                 pedidos_el('lbTVisitadosMapa').innerText = ``;
                pedidos_el('lbTNoVisitadosMapa').innerText = ``;
            })


             

                               
        })
    } catch (error) {
            F.AvisoError(error.toString());
    };



};
function get_visita_cliente_mapa(codclie,nomclie,tiponegocio,negocio,nit,dirclie,telclie){

    $("#modal_visita_mapa").modal('show');
  
    selected_cod_cliente = codclie;
    

    pedidos_el('lbNegocioclieVisitaMapa').innerText = `${tiponegocio}-${negocio}`;
    pedidos_el('lbNomclieVisitaMapa').innerText = nomclie;
    pedidos_el('lbCodclieVisitaMapa').innerText = codclie;

    pedidos_el('lbNitclieVisitaMapa').innerText = nit;
    pedidos_el('lbDirclieVisitaMapa').innerText = dirclie;
    pedidos_el('lbTelclieVisitaMapa').innerText = telclie;
  
    pedidos_el('cmbMotivoNoVisitaMapa').value = 'NO DINERO';



};

function tbl_clientes(filtro,qr){
   
  
    let url_clientes = '';

    if(qr=='SI'){
        url_clientes = '/clientes/buscar_cliente_vendedor_qr'
    }else{
        url_clientes = '/clientes/buscar_cliente_vendedor'
    };

    let container = pedidos_el('ped-tblDataClientes');
    if (!container) {
        console.error('[tbl_clientes] #ped-tblDataClientes no está en el embed');
        return;
    }
    container.innerHTML = GlobalLoader;

    let str = '';

    let dia = pedidos_el('cmbDiaCliente').value;

    let varTotalVisitados = 0;
    let varTotalNoVisitados = 0;

    const escAttr = (v) => String(v ?? '')
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/"/g, '&quot;')
        .replace(/\r?\n/g, ' ');

    axios.post(url_clientes, {
        token:TOKEN,
        sucursal: GlobalEmpnit,
        filtro:filtro,
        codven:GlobalCodUsuario,
        codruta: (typeof GlobalCodRutaCliente !== 'undefined' ? GlobalCodRutaCliente : 0),
        dia:dia,
        fecha:F.getFecha()
    })
    .then((response) => {        
        if(response.data=='error'){
            F.AvisoError('Error en la solicitud');
            container.innerHTML = 'No day datos....';
        }else{
            const data = response.data.recordset;
            data.map((r)=>{
                
                let strClassVisitado = '';
                if(r.MES_CURSO.toString()==r.MES_ULTIMO.toString()){
                    strClassVisitado='bg-visitado';
                    varTotalVisitados+=1;
                }else{
                    strClassVisitado='bg-novisitado';
                    varTotalNoVisitados+=1;
                };

                const cod = escAttr(r.CODCLIENTE);
                const nit = escAttr(r.NIT);
                const nom = escAttr(r.NOMBRE);
                const dir = escAttr(typeof F.limpiarTexto === 'function' ? F.limpiarTexto(r.DIRECCION) : r.DIRECCION);
                const tel = escAttr(r.TELEFONO);
                const tipo = escAttr(r.TIPONEGOCIO);
                const neg = escAttr(r.NEGOCIO);
                const lat = escAttr(r.LATITUD);
                const lng = escAttr(r.LONGITUD);
                const codmun = escAttr(r.CODMUN);
                const coddepto = escAttr(r.CODDEPTO);
                const ref = escAttr(r.REFERENCIA);
                const panelId = `pedOpc_${r.CODCLIENTE}`;

                str += `
                <tr class="ped-cliente-row border-0">
                    <td>
                        <div class="ped-cliente-card ${strClassVisitado}">
                            <div>
                                <small class="text-base negrita">${r.TIPONEGOCIO || ''}-${r.NEGOCIO || ''}</small>
                                <br>
                                <span class="negrita">${r.NOMBRE || ''}</span>
                                <br>
                                <small>${r.DIRECCION || ''}</small>
                                <br>
                                <small>Ref: ${r.REFERENCIA || ''}</small>
                                <br>
                                <small>Tel: ${r.TELEFONO || ''}</small>
                            </div>
                            <div class="ped-cliente-card__meta">
                                <div class="ped-cliente-card__ids">
                                    <small class="negrita d-block">NIT: ${r.NIT || ''}</small>
                                    <small class="negrita d-block">Cód: ${r.CODCLIENTE || ''}</small>
                                    <small class="text-danger negrita">${r.VISITA || ''}</small>
                                </div>
                                <button type="button" class="btn btn-ped-opciones hand"
                                    onclick="pedidos_toggle_cliente_opciones(this,'${panelId}')">
                                    <i class="fal fa-ellipsis-h mr-1"></i> Opciones
                                </button>
                            </div>
                            <div class="ped-opciones-panel" id="${panelId}">
                                <button type="button" class="btn btn-sm ped-opcion-btn btn-dark hand" title="Solicitar cambios"
                                    onclick="pedidos_abrir_solicitud_cambio('${cod}','${nit}','${nom}','${neg}','${dir}','${ref}','${tel}','${codmun}','${coddepto}','${tipo}')">
                                    <i class="fal fa-edit mr-1"></i>Cambios
                                </button>
                                <button type="button" class="btn btn-sm ped-opcion-btn btn-info hand" title="Mapa"
                                    onclick="F.gotoGoogleMaps('${lat}','${lng}')">
                                    <i class="fal fa-globe mr-1"></i>Mapa
                                </button>
                                <button type="button" class="btn btn-sm ped-opcion-btn ped-opcion-faltantes ped-opcion-faltantes--off hand" title="Faltantes mercaderista"
                                    data-codclie="${cod}"
                                    onclick="pedidos_ver_faltantes_ultima('${cod}','${nom}')">
                                    <i class="fal fa-box mr-1"></i>Faltantes
                                </button>
                                <button type="button" class="btn btn-sm ped-opcion-btn btn-primary hand" title="Goles"
                                    onclick="get_status_goles('${cod}','${nom}','${tipo}','${neg}')">
                                    <i class="fal fa-futbol mr-1"></i>Goles
                                </button>
                                <button type="button" class="btn btn-sm ped-opcion-btn btn-warning hand" title="Objetivo cliente"
                                    onclick="get_objetivo_cliente('${cod}','${nom}','${tipo}','${neg}')">
                                    <i class="fal fa-bullseye mr-1"></i>Objetivo cliente
                                </button>
                                <button type="button" class="btn btn-sm ped-opcion-btn btn-outline-danger hand" title="Visita"
                                    onclick="get_visita('${cod}','${nom}','${tipo}','${neg}')">
                                    <i class="fal fa-history mr-1"></i>Visita
                                </button>
                                <button type="button" class="btn btn-sm ped-opcion-btn btn-secondary hand" title="Historial"
                                    onclick="get_historial_cliente('${cod}','${nom}','${tipo}','${neg}')">
                                    <i class="fal fa-book mr-1"></i>Historial
                                </button>
                                <button type="button" class="btn btn-sm ped-opcion-btn btn-success hand" title="Pedido"
                                    onclick="get_datos_cliente('${cod}','${nit}','${nom}','${dir}','${tel}')">
                                    <i class="fal fa-shopping-cart mr-1"></i>Pedido
                                </button>
                            </div>
                        </div>
                    </td>
                </tr>
                `
            })
            container.innerHTML = str;
            pedidos_el('lbTVisitados').innerText = `Vendido: ${varTotalVisitados}`;
            pedidos_el('lbTNoVisitados').innerText = `No Vendido: ${varTotalNoVisitados}`;
            pedidos_pintar_faltantes_mes();
        }
    }, (error) => {
        F.AvisoError('Error en la solicitud');
        container.innerHTML = 'No day datos....';
        pedidos_el('lbTVisitados').innerText = ``;
            pedidos_el('lbTNoVisitados').innerText = ``;
    });



};

function pedidos_bind_modales_detalle() {
    const host = pedidos_host();
    const $modals = host ? $(host).find('.ped-modal-detalle') : $('.ped-modal-detalle');
    if (!$modals.length) return;
    $modals.off('show.bs.modal.pedBlur hidden.bs.modal.pedBlur');
    $modals.on('show.bs.modal.pedBlur', function () {
        document.body.classList.add('ped-modal-blur-open');
    });
    $modals.on('hidden.bs.modal.pedBlur', function () {
        if (!$('.ped-modal-detalle.show').length) {
            document.body.classList.remove('ped-modal-blur-open');
        }
    });

    $('#modal_cantidad')
        .off('hidden.bs.modal.pedRestoreLista')
        .on('hidden.bs.modal.pedRestoreLista', function () {
            pedido_boni_ctx = null;
            pedidos_restaurar_lista_precios();
            pedido_restaurar_ofertas();
        });
}

function pedidos_toggle_cliente_opciones(btn, panelId) {
    const panel = pedidos_el(panelId);
    if (!panel) return;

    const willOpen = !panel.classList.contains('is-open');

    (pedidos_host()?.querySelectorAll('#ped-tblDataClientes .ped-opciones-panel.is-open') || []).forEach((el) => {
        el.classList.remove('is-open');
    });
    (pedidos_host()?.querySelectorAll('#ped-tblDataClientes .btn-ped-opciones.is-open') || []).forEach((el) => {
        el.classList.remove('is-open');
        el.innerHTML = '<i class="fal fa-ellipsis-h mr-1"></i> Opciones';
    });

    if (willOpen) {
        panel.classList.add('is-open');
        btn.classList.add('is-open');
        btn.innerHTML = '<i class="fal fa-times mr-1"></i> Cerrar';
    }
}

function pedidos_pintar_faltantes_mes() {
    const botones = pedidos_host()?.querySelectorAll('#ped-tblDataClientes .ped-opcion-faltantes') || [];
    if (!botones.length) return;

    const mes = (typeof F.get_mes_curso === 'function') ? F.get_mes_curso() : (new Date().getMonth() + 1);
    const anio = (typeof F.get_anio_curso === 'function') ? F.get_anio_curso() : new Date().getFullYear();

    axios.post('/clientes/vendedor_faltantes_clientes_mes', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        codven: GlobalCodUsuario,
        mes,
        anio
    })
    .then((res) => {
        const rows = (res.data && res.data.recordset) ? res.data.recordset : [];
        const conFaltantes = new Set(rows.map((r) => String(r.CODCLIENTE)));
        botones.forEach((btn) => {
            const tiene = conFaltantes.has(String(btn.dataset.codclie || ''));
            btn.classList.toggle('ped-opcion-faltantes--on', tiene);
            btn.classList.toggle('ped-opcion-faltantes--off', !tiene);
        });
    })
    .catch(() => {});
}

function pedidos_cargar_municipios_solicitud(coddepto, codmunSelected) {
    const cmbMun = pedidos_el('cmbSolCambioMunicipio');
    if (!cmbMun) return Promise.resolve();
    cmbMun.innerHTML = '<option value="">Cargando...</option>';
    if (!coddepto) {
        cmbMun.innerHTML = '<option value="">Seleccione departamento</option>';
        return Promise.resolve();
    }
    return GF.data_municipios(coddepto)
        .then((data) => {
            let str = '';
            (data.recordset || []).forEach((r) => {
                str += `<option value="${r.CODIGO}">${r.DESCRIPCION}</option>`;
            });
            cmbMun.innerHTML = str || '<option value="">Sin municipios</option>';
            if (codmunSelected && Array.from(cmbMun.options).some((o) => String(o.value) === String(codmunSelected))) {
                cmbMun.value = String(codmunSelected);
            }
        })
        .catch(() => {
            cmbMun.innerHTML = '<option value="">No se cargaron municipios</option>';
        });
}

function pedidos_cargar_departamentos_solicitud(coddeptoSelected, codmunSelected) {
    const cmbDep = pedidos_el('cmbSolCambioDepartamento');
    if (!cmbDep) return Promise.resolve();
    cmbDep.innerHTML = '<option value="">Cargando...</option>';
    return GF.data_departamentos()
        .then((data) => {
            let str = '';
            (data.recordset || []).forEach((r) => {
                str += `<option value="${r.CODIGO}">${r.DESCRIPCION}</option>`;
            });
            cmbDep.innerHTML = str || '<option value="">Sin departamentos</option>';
            if (coddeptoSelected && Array.from(cmbDep.options).some((o) => String(o.value) === String(coddeptoSelected))) {
                cmbDep.value = String(coddeptoSelected);
            }
            return pedidos_cargar_municipios_solicitud(cmbDep.value, codmunSelected);
        })
        .catch(() => {
            cmbDep.innerHTML = '<option value="">No se cargaron departamentos</option>';
            const cmbMun = pedidos_el('cmbSolCambioMunicipio');
            if (cmbMun) cmbMun.innerHTML = '<option value="">Sin municipios</option>';
        });
}

var pedidos_reasign_cliente_sel = null;
var pedidos_comodin_vendedores_cargados = false;

function pedidos_es_vendedor_comodin() {
    return Number(typeof GlobalNivelUsuario !== 'undefined' ? GlobalNivelUsuario : 0) === 8;
}

function pedidos_buscar_reasignar_colspan() {
    return pedidos_es_vendedor_comodin() ? 6 : 4;
}

function pedidos_aplicar_visibilidad_reasignar_cliente() {
    const btn = pedidos_el('btnBuscarClienteReasignar');
    if (!btn) return;
    const esComodin = pedidos_es_vendedor_comodin();
    const ok = esComodin || ((typeof vendedor_permite_reasignar_cliente === 'function')
        ? vendedor_permite_reasignar_cliente()
        : true);
    btn.classList.toggle('d-none', !ok);
    if (ok && esComodin) {
        btn.title = 'Buscar cliente (cualquier día o vendedor)';
    }
}

function pedidos_cargar_vendedores_buscar_comodin() {
    const cmb = pedidos_el('cmbBuscarReasignarVendedor');
    if (!cmb) return;
    if (pedidos_comodin_vendedores_cargados && cmb.options.length > 1) return;
    cmb.innerHTML = '<option value="0">Todos los vendedores</option>';
    if (typeof GF === 'undefined' || !GF.get_data_empleados_tipo_emp) return;
    GF.get_data_empleados_tipo_emp(300, GlobalEmpnit)
        .then((data) => {
            const rows = (data && data.recordset) ? data.recordset : [];
            rows
                .filter((r) => {
                    const p = Number(r.CODPUESTO);
                    return p === 3 || p === 8;
                })
                .forEach((r) => {
                    const cod = String(r.CODEMPLEADO ?? '').replace(/"/g, '&quot;');
                    const nom = String(r.NOMEMPLEADO ?? '').replace(/</g, '&lt;');
                    cmb.innerHTML += `<option value="${cod}">${nom}</option>`;
                });
            pedidos_comodin_vendedores_cargados = true;
        })
        .catch(() => {});
}

function pedidos_preparar_modal_buscar_reasignar() {
    const esComodin = pedidos_es_vendedor_comodin();
    pedidos_el('pedBuscarReasignarFiltrosComodin')?.classList.toggle('d-none', !esComodin);
    (pedidos_host()?.querySelectorAll('.ped-buscar-col-comodin') || []).forEach((el) => {
        el.classList.toggle('d-none', !esComodin);
    });
    const sub = pedidos_el('lbBuscarReasignarSubtitulo');
    if (sub) {
        sub.textContent = esComodin
            ? 'Filtre por día y vendedor; al elegir un cliente inicia el pedido'
            : 'Sucursal: todos los clientes habilitados';
    }
    const txt = pedidos_el('txtBuscarClienteReasignar');
    if (txt) {
        txt.placeholder = esComodin
            ? 'Opcional: nombre, código o NIT (o use solo filtros)'
            : 'Nombre, código cliente o NIT';
    }
    if (esComodin) pedidos_cargar_vendedores_buscar_comodin();
}

function pedidos_comodin_iniciar_pedido_desde_busqueda(tr) {
    if (!tr) return;
    const cod = tr.getAttribute('data-codclie') || '';
    const nit = tr.getAttribute('data-nit') || '';
    const nom = tr.getAttribute('data-nombre') || '';
    const dir = tr.getAttribute('data-direccion') || '';
    const tel = tr.getAttribute('data-telefono') || '';
    if (!cod) return;
    $('#modal_buscar_reasignar_cliente').modal('hide');
    get_datos_cliente(cod, nit, nom, dir, tel);
}

function pedidos_modal_reasign_apilar() {
    document.body.classList.add('ped-modal-reasign-stack');
    const $buscar = $('#modal_buscar_reasignar_cliente');
    const $confirm = $('#modal_reasignar_dia_visita');
    $buscar.css('z-index', 2050);
    $confirm.css('z-index', 2070);
    const backs = $('.modal-backdrop');
    if (backs.length >= 1) backs.eq(0).css('z-index', 2040);
    if (backs.length >= 2) backs.eq(1).css('z-index', 2060);
}

function pedidos_modal_reasign_quitar_stack() {
    document.body.classList.remove('ped-modal-reasign-stack');
    $('#modal_buscar_reasignar_cliente').css('z-index', '');
    $('#modal_reasignar_dia_visita').css('z-index', '');
}

function pedidos_ensure_reasign_modals_en_body() {
    ['modal_buscar_reasignar_cliente', 'modal_reasignar_dia_visita'].forEach((id) => {
        const el = pedidos_el(id);
        if (el && el.parentElement !== document.body) {
            document.body.appendChild(el);
        }
    });
}

function pedidos_abrir_buscar_reasignar_cliente() {
    pedidos_ensure_reasign_modals_en_body();
    pedidos_preparar_modal_buscar_reasignar();
    const tbody = pedidos_el('tblDataBuscarClienteReasignar');
    const txt = pedidos_el('txtBuscarClienteReasignar');
    if (tbody) tbody.innerHTML = '';
    if (txt) {
        txt.value = '';
        setTimeout(() => txt.focus(), 400);
    }
    pedidos_reasign_cliente_sel = null;
    $('#modal_buscar_reasignar_cliente').modal('show');
}

function pedidos_buscar_clientes_reasignar() {
    const filtro = String(pedidos_el('txtBuscarClienteReasignar')?.value || '').trim();
    const tbody = pedidos_el('tblDataBuscarClienteReasignar');
    const esComodin = pedidos_es_vendedor_comodin();
    const colspan = pedidos_buscar_reasignar_colspan();
    if (!esComodin && !filtro) {
        F.AvisoError('Escriba nombre, código o NIT');
        return;
    }
    if (tbody) tbody.innerHTML = `<tr><td colspan="${colspan}">${GlobalLoader}</td></tr>`;

    const url = esComodin ? '/clientes/buscar_cliente_comodin_pedido' : '/clientes/buscar_cliente_sucursal_vendedor';
    const payload = {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        filtro,
    };
    if (esComodin) {
        payload.dia = pedidos_el('cmbBuscarReasignarDia')?.value || '';
        payload.codven = Number(pedidos_el('cmbBuscarReasignarVendedor')?.value || 0);
    }

    axios.post(url, payload)
        .then((response) => {
            if (response.data === 'error') throw new Error('error');
            const rows = response.data.recordset || [];
            if (!rows.length) {
                if (tbody) tbody.innerHTML = `<tr><td colspan="${colspan}" class="text-muted text-center py-3">Sin resultados</td></tr>`;
                return;
            }
            const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
            let html = '';
            rows.forEach((r) => {
                const neg = esc(`${r.TIPONEGOCIO || ''}-${r.NEGOCIO || ''}`.replace(/^-/, ''));
                const nom = esc(r.NOMBRE || '');
                const dir = esc(r.DIRECCION || '');
                const mun = esc(r.DESMUN || '');
                const nit = esc(r.NIT || '');
                const tel = esc(r.TELEFONO || '');
                const vendedor = esc(r.NOMEMPLEADO || '');
                const visita = esc(r.VISITA || '');
                const extraComodin = esComodin
                    ? `<td class="ped-buscar-col-comodin"><small>${vendedor || '—'}</small></td>
                       <td class="ped-buscar-col-comodin"><small>${visita || '—'}</small></td>`
                    : '';
                html += `
                    <tr class="hand ped-reasign-row" data-codclie="${esc(r.CODCLIENTE)}"
                        data-nit="${nit}" data-telefono="${tel}"
                        data-nombre="${nom}" data-negocio="${neg}" data-direccion="${dir}" data-municipio="${mun}">
                        <td class="negrita">${esc(r.CODCLIENTE)}</td>
                        <td><small class="d-block text-muted">${neg}</small><span class="negrita">${nom}</span></td>
                        <td><small>${dir}</small></td>
                        <td><small>${mun}</small></td>
                        ${extraComodin}
                    </tr>`;
            });
            if (tbody) {
                tbody.innerHTML = html;
                tbody.querySelectorAll('.ped-reasign-row').forEach((tr) => {
                    tr.addEventListener('click', () => {
                        if (pedidos_es_vendedor_comodin()) {
                            pedidos_comodin_iniciar_pedido_desde_busqueda(tr);
                        } else {
                            pedidos_abrir_modal_dia_reasignar(tr);
                        }
                    });
                });
            }
        })
        .catch(() => {
            if (tbody) tbody.innerHTML = '';
            F.AvisoError('No se pudo buscar');
        });
}

function pedidos_abrir_modal_dia_reasignar(tr) {
    if (!tr) return;
    pedidos_reasign_cliente_sel = {
        codclie: tr.getAttribute('data-codclie'),
        nombre: tr.getAttribute('data-nombre') || '',
        negocio: tr.getAttribute('data-negocio') || '',
        direccion: tr.getAttribute('data-direccion') || '',
        municipio: tr.getAttribute('data-municipio') || '',
    };
    const lb = pedidos_el('lbReasignarClienteResumen');
    if (lb) {
        lb.textContent = `${pedidos_reasign_cliente_sel.negocio ? pedidos_reasign_cliente_sel.negocio + ' · ' : ''}${pedidos_reasign_cliente_sel.nombre} (Cód. ${pedidos_reasign_cliente_sel.codclie})`;
    }
    const cmb = pedidos_el('cmbReasignarDiaVisita');
    if (cmb) {
        const f = new Date();
        cmb.value = F.getDiaSemana(f.getDay());
    }
    $('#modal_reasignar_dia_visita').modal('show');
}

function pedidos_confirmar_reasignar_cliente() {
    const sel = pedidos_reasign_cliente_sel;
    if (!sel || !sel.codclie) {
        F.AvisoError('Seleccione un cliente');
        return;
    }
    const dia = pedidos_el('cmbReasignarDiaVisita')?.value || '';
    const btn = pedidos_el('btnConfirmarReasignarCliente');
    const htmlOrig = btn ? btn.innerHTML : '';
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fal fa-spinner fa-spin mr-1"></i> Guardando...';
    }

    axios.post('/clientes/vendedor_reasignar_cliente', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        codclie: sel.codclie,
        codven: GlobalCodUsuario,
        codruta: (typeof GlobalCodRutaCliente !== 'undefined' ? GlobalCodRutaCliente : 0),
        dia,
    })
        .then((response) => {
            const data = response.data || {};
            if (!data.ok) throw new Error(data.error || 'error');
            F.Aviso('Cliente asignado a su ruta');
            $('#modal_reasignar_dia_visita').modal('hide');
            $('#modal_buscar_reasignar_cliente').modal('hide');
            const diaLista = pedidos_el('cmbDiaCliente')?.value || '';
            if (diaLista === (data.dia || dia)) {
                tbl_clientes(pedidos_el('txtBuscarClie')?.value || '');
            } else if (pedidos_el('cmbDiaCliente')) {
                pedidos_el('cmbDiaCliente').value = data.dia || dia;
                tbl_clientes('');
            }
        })
        .catch((err) => {
            const msg = err && err.message && err.message !== 'error' ? err.message : 'No se pudo reasignar el cliente';
            F.AvisoError(msg);
        })
        .finally(() => {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = htmlOrig || '<i class="fal fa-check mr-1"></i>Confirmar';
            }
        });
}

function pedidos_abrir_solicitud_cambio(codclie, nit, nombre, negocio, direccion, referencia, telefono, codmun, coddepto, tiponegocio) {
    pedidos_el('txtSolCambioCodclie').value = codclie || '';
    pedidos_el('txtSolCambioTiponegocio').value = tiponegocio || '';
    pedidos_el('txtSolCambioNit').value = nit || '';
    pedidos_el('txtSolCambioNombre').value = nombre || '';
    pedidos_el('txtSolCambioNegocio').value = negocio || '';
    pedidos_el('txtSolCambioDireccion').value = direccion || '';
    pedidos_el('txtSolCambioReferencia').value = referencia || '';
    pedidos_el('txtSolCambioTelefono').value = telefono || '';
    pedidos_cargar_departamentos_solicitud(coddepto, codmun);
    $('#modal_solicitud_cambio_cliente').modal('show');
}

function pedidos_enviar_solicitud_cambio_cliente() {
    const btn = pedidos_el('btnEnviarSolicitudCambioCliente');
    const cmbDep = pedidos_el('cmbSolCambioDepartamento');
    const cmbMun = pedidos_el('cmbSolCambioMunicipio');
    const detalles = {
        empnit: GlobalEmpnit || '',
        codcliente: pedidos_el('txtSolCambioCodclie')?.value || '',
        tiponegocio: pedidos_el('txtSolCambioTiponegocio')?.value || '',
        nit: pedidos_el('txtSolCambioNit')?.value || '',
        nombre: pedidos_el('txtSolCambioNombre')?.value || '',
        negocio: pedidos_el('txtSolCambioNegocio')?.value || '',
        direccion: pedidos_el('txtSolCambioDireccion')?.value || '',
        referencia: pedidos_el('txtSolCambioReferencia')?.value || '',
        telefono: pedidos_el('txtSolCambioTelefono')?.value || '',
        coddepto: cmbDep?.value || '',
        departamento: cmbDep?.options?.[cmbDep.selectedIndex]?.text || '',
        codmun: cmbMun?.value || '',
        municipio: cmbMun?.options?.[cmbMun.selectedIndex]?.text || '',
    };

    if (!String(detalles.nombre || '').trim()) {
        F.AvisoError('Indique el nombre del cliente');
        return;
    }
    if (!detalles.coddepto) {
        F.AvisoError('Seleccione el departamento');
        return;
    }
    if (!detalles.codmun) {
        F.AvisoError('Seleccione el municipio');
        return;
    }

    const htmlOriginal = btn ? btn.innerHTML : '';
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fal fa-spinner fa-spin mr-1"></i> Enviando...';
    }

    axios.post('/clientes/solicitud_cambio_cliente', {
        token: TOKEN,
        empnit: GlobalEmpnit || '',
        usuario: GlobalUsuario || '',
        fecha: F.getFecha(),
        detalles: JSON.stringify(detalles),
    })
        .then((response) => {
            if (response.data === 'error') throw new Error('error');
            F.Aviso('Solicitud enviada correctamente');
            $('#modal_solicitud_cambio_cliente').modal('hide');
        })
        .catch(() => {
            F.AvisoError('No se pudo enviar la solicitud');
        })
        .finally(() => {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = htmlOriginal || '<i class="fal fa-paper-plane mr-1"></i> Enviar Solicitud';
            }
        });
}
function get_historial_cliente(codclie,nomclie,tiponegocio,negocio){

    $("#modal_historial_cliente").modal('show');

     selected_cod_cliente = codclie;
    

    pedidos_el('lbNegocioclieHistorial').innerText = `${tiponegocio}-${negocio}`;
    pedidos_el('lbNomclieHistorial').innerText = nomclie;
    pedidos_el('lbCodclieHistorial').innerText = codclie;


    tbl_historial_cliente();

};
function tbl_historial_cliente(){

    let container = pedidos_el('tblDataHistorial');
    container.innerHTML = GlobalLoader;

    
    let mes = pedidos_el('cmbMesHistorial').value;
    let anio = pedidos_el('cmbAnioHistorial').value;

    

    GF.data_cliente_historial_mes(GlobalEmpnit,selected_cod_cliente,mes,anio)
    .then((data)=>{

        let str = '';
        data.recordset.map((r)=>{
            str += `
            <tr>
                <td class="text-nowrap">${F.convertDateNormal(r.FECHA)}</td>
                <td>
                    <div class="negrita">${r.DESPROD || ''}</div>
                    <small class="text-muted">${r.CODPROD || ''}</small>
                </td>
                <td class="text-right">
                    <div class="negrita">${r.CANTIDAD}</div>
                    <small class="text-muted">${r.CODMEDIDA || ''}</small>
                </td>
                <td class="text-right negrita">${F.setMoneda(r.TOTALPRECIO,'Q')}</td>
            </tr>
            `
        })
        container.innerHTML = str; 

    })
    .catch(()=>{
        container.innerHTML = 'No se cargaron datos...';
    })

};
function get_marcas_cliente(codclie, nomclie){

    
    $("#modal_marcas_cliente").modal('show');

    pedidos_el('lbNomclieMarca').innerText = nomclie;
    pedidos_el('lbCodclieMarca').innerText = codclie;
    

    let container = pedidos_el('tbl_data_marcas_cliente');
    container.innerHTML = GlobalLoader;

    let varTotal = 0;

    GF.get_data_marcas_cliente(GlobalEmpnit,codclie,F.getFecha())
    .then((data)=>{

        let str = '';
        data.recordset.map((r)=>{
            let strClass = '';
            if(Number(r.TOTALPRECIO)==0){strClass='bg-nologrado'}else{strClass='bg-logrado'};
            varTotal += Number(r.TOTALPRECIO);
            str += `
                <tr class="${strClass}">
                    <td class="negrita">${r.DESMARCA || ''}</td>
                    <td class="text-right negrita">${F.setMoneda(r.TOTALPRECIO,'Q')}</td>
                </tr>
            `
        })
        container.innerHTML = str;
        pedidos_el('lbTotalClienteMarca').innerText = F.setMoneda(varTotal,'Q');

    })
    .catch(()=>{
        container.innerHTML = 'No se cargaron datos...';
        pedidos_el('lbTotalClienteMarca').innerText = 'Q 0.00';
    })

    



};


function buscar_cliente_vendedor(dia,filtro){

    return new Promise((resolve, reject) => {
        

            axios.post('/clientes/buscar_cliente_vendedor', {
                token:TOKEN,
                sucursal: GlobalEmpnit,
                filtro:filtro,
                codven:GlobalCodUsuario,
                codruta: (typeof GlobalCodRutaCliente !== 'undefined' ? GlobalCodRutaCliente : 0),
                dia:dia,
                fecha:F.getFecha()
            })
             .then(res => {
                
                if(res.status.toString()=='200'){
                    let data = res.data;

                    if(data.toString()=="error"){
                        reject();
                    }else{
                        if(Number(data.rowsAffected[0])>0){
                            resolve(data);             
                        }else{
                            reject();
                        } 
                    }             
                }else{
                    reject();
                } 
            })
            .catch(()=>{
                reject();
            })
   

    })

}



function get_visita(codclie,nomclie,tiponegocio,negocio){

    $("#modal_visita").modal('show');

    selected_cod_cliente = codclie;
    

    pedidos_el('lbNegocioclieVisita').innerText = `${tiponegocio}-${negocio}`;
    pedidos_el('lbNomclieVisita').innerText = nomclie;
    pedidos_el('lbCodclieVisita').innerText = codclie;
  
    pedidos_el('cmbMotivoNoVisita').value = 'NO DINERO';


};

function insert_visita(codclie,motivo,latitud,longitud){


    return new Promise((resolve,reject)=>{


        let fecha = F.getFecha();
        let hora = F.getHora();

        
                axios.post(GlobalUrlCalls + '/despacho/insert_visita',
                {
                    sucursal:GlobalEmpnit,
                    token:TOKEN,
                    codclie:codclie,
                    codemp:GlobalCodUsuario,
                    motivo:motivo,
                    hora:hora,
                    fecha:fecha,
                    lat: latitud,
                    long: longitud
                })
                .then((response) => {
                    if(response.status.toString()=='200'){
                        let data = response.data;
                        if(Number(data.rowsAffected[0])>0){
                            resolve(data);
                        }else{
                            reject();
                        }            
                    }else{
                        reject();
                    }             
                }, (error) => {
                    reject();
                });
    })

};



function get_objetivo_cliente(codclie,nomclie,tiponegocio,negocio){

    selected_cod_cliente = codclie;
    $("#modal_objetivo_cliente").modal('show');

    pedidos_el('lbNomclieObjetivo').innerText = nomclie || '';
    pedidos_el('lbNegocioclieObjetivo').innerText = `${tiponegocio || ''}-${negocio || ''}`;

    tbl_objetivo_cliente();

};

function pedidos_obj_pct(avance, objetivo){
    const obj = Number(objetivo) || 0;
    const av = Number(avance) || 0;
    if(obj <= 0){
        return av > 0 ? 100 : 0;
    }
    return (av / obj) * 100;
};

function pedidos_obj_bar_class(pct){
    if(pct >= 100){ return 'bg-success'; }
    if(pct >= 70){ return 'bg-info'; }
    if(pct >= 40){ return 'bg-warning'; }
    return 'bg-danger';
};

function pedidos_fmt_skus(n){
    const v = Number(n) || 0;
    if(Math.abs(v - Math.round(v)) < 0.005){
        return String(Math.round(v));
    }
    return v.toFixed(2);
};

function pedidos_obj_row(label, objetivoTxt, avanceTxt, pct){
    const barPct = Math.max(0, Math.min(100, pct));
    const cls = pedidos_obj_bar_class(pct);
    const pctTxt = `${pct.toFixed(1)}%`;
    return `
        <tr>
            <td class="negrita">${label}</td>
            <td class="text-right negrita">${objetivoTxt}</td>
            <td class="text-right negrita">${avanceTxt}</td>
            <td class="text-right negrita ${cls === 'bg-success' ? 'text-success' : ''}">${pctTxt}</td>
            <td>
                <div class="ped-obj-progress-wrap">
                    <div class="progress ped-obj-progress">
                        <div class="progress-bar ${cls}" role="progressbar" style="width:${barPct}%;" aria-valuenow="${barPct}" aria-valuemin="0" aria-valuemax="100"></div>
                    </div>
                </div>
            </td>
        </tr>
    `;
};

function tbl_objetivo_cliente(){

    let container = pedidos_el('tblDataObjetivoCliente');
    if(!container){ return; }
    container.innerHTML = GlobalLoader;

    let mes = pedidos_el('cmbMesObjetivoCliente').value;
    let anio = pedidos_el('cmbAnioObjetivoCliente').value;

    GF.get_data_objetivo_cliente_mes(GlobalEmpnit, selected_cod_cliente, mes, anio)
    .then((data)=>{
        const r = (data.recordset && data.recordset[0]) ? data.recordset[0] : {};
        const objSkus = Number(r.OBJ_SKUS) || 0;
        const skusMes = Number(r.SKUS_MES) || 0;
        const objCompra = Number(r.OBJ_COMPRA) || 0;
        const compraMes = Number(r.TOTALPRECIO_MES) || 0;
        const pctSkus = pedidos_obj_pct(skusMes, objSkus);
        const pctCompra = pedidos_obj_pct(compraMes, objCompra);

        container.innerHTML =
            pedidos_obj_row('Objetivo SKUs', pedidos_fmt_skus(objSkus), pedidos_fmt_skus(skusMes), pctSkus) +
            pedidos_obj_row('Objetivo compra', F.setMoneda(objCompra,'Q'), F.setMoneda(compraMes,'Q'), pctCompra);
    })
    .catch(()=>{
        container.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No se cargaron los objetivos del cliente</td></tr>`;
    })

};

function get_status_goles(codclie,nomclie,tiponegocio,negocio){

    $("#modal_goles").modal('show');

    selected_cod_cliente = codclie;
    
    pedidos_el('lbNegocioclieVisitaGoles').innerText = `${tiponegocio}-${negocio}`;
    pedidos_el('lbNomclieVisitaGoles').innerText = nomclie;
  
    tbl_status_goles(codclie)

};
function tbl_status_goles(codclie){

    let container = pedidos_el('tblDataGoles');
    container.innerHTML = GlobalLoader;

 

    GF.get_data_goles_cliente(GlobalEmpnit,codclie)
    .then((data)=>{

        let str = '';
        data.recordset.map((r)=>{
          str+= `
            <tr>
                <td>
                    <div class="negrita">${F.limpiarTexto(r.DESPROD)}</div>
                    <small class="text-muted">${r.CODPROD || ''}</small>
                </td>
                <td class="text-right negrita">${r.TOTALUNIDADES}</td>
                <td class="text-right negrita">${F.setMoneda(r.TOTALPRECIO,'Q')}</td>
            </tr>
            ` 
        })
        container.innerHTML = str;
    })
    .catch((error)=>{
        container.innerHTML = 'No se cargaron datos...';
    })


};




function pedidos_ver_faltantes_ultima(codclie, nom) {
    if (typeof ventas_ver_faltantes_visita === 'function') {
        ventas_ver_faltantes_visita(Number(codclie) || 0, '', nom || '');
        return;
    }
    F.AvisoError('No se pudo abrir los faltantes del mercaderista');
}

function create_qr_code(codigo,nomclie){


    $("#modal_qr").modal('show');

    pedidos_el('lbNomclieQR').innerText = nomclie;
    pedidos_el('lbCodclieQR').innerText = `Codigo: ${codigo}`

    F.create_qr_code(codigo,'container_qr');

}

async function iniciar_barcode() {

    let root_barcode = pedidos_el('root_barcode');

    try {
        let child = pedidos_el('barcode_video');
        root_barcode.removeChild(child)        
    } catch (error) {
        
    }
    
    let txtCodprod = pedidos_el('txtBuscarClie')
    

    if('BarcodeDetector' in window ){
        
    }else{
        root_barcode.innerHTML = 'No se puede usar Barcode en este dispositivo';
        return;
    };

    
    const barcodeDetector = new BarcodeDetector({
        formats: ["code_39", "codabar", "ean_13",'code_128','qr_code'],
    });

    
    const mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" }
    });
  
    const video = document.createElement("video");
    video.width=400;
    video.height=500;
    video.srcObject = mediaStream;
    video.autoplay = true;
    video.id = "barcode_video"
  
    //list.before(video);

    root_barcode.appendChild(video);
    let codproducto = '';

    let contador = 0;
    function render() {
      barcodeDetector
        .detect(video)
        .then((barcodes) => {
            
          barcodes.forEach((barcode) => {
                contador+=1;
                    if(contador==1){
                        codproducto = barcode.rawValue;
                        //esto para evitar que busque muchas veces el mismo código
                        txtCodprod.value = codproducto.replace('XELASOL-','');
                        $("#modal_barcode").modal('hide');
                        pedidos_el('btnBuscarClie').click();
                    }
                    
          });
        })
        .catch(console.error);
    }
  
    (function renderLoop() {
      requestAnimationFrame(renderLoop);
      render();
    })();
};




function insert_cliente(nit,nombre,direccion,telefono){

    return new Promise((resolve,reject)=>{
        axios.post('/clientes/insert_cliente',{
            fecha:F.getFecha(),
            sucursal: GlobalEmpnit,
            nit: nit,
            nombre: nombre,
            direccion: direccion,
            coddepto: '1',
            codmunicipio: '1',
            telefono: telefono,
            email: 'SN',
            lat: '0',
            long: '0'
        })
        .then((response) => {
            let data = response.data;
            if(Number(data.rowsAffected[0])>0){
                resolve(data);             
            }else{
                reject();
            }                     
        }, (error) => {
            reject();
        });
    })

};

function fcn_buscar_cliente(nit){
   
    return new Promise((resolve, reject)=>{
        if(nit==''){
            F.AvisoError('Escriba un nombre o nit válidos');
            reject();
            return;
        };
    
        axios.post('/pos/buscar_cliente_nit', {
            sucursal: GlobalEmpnit,
            nit:nit
        })
        .then((response) => {        
            if(response=='error'){
                F.AvisoError('Error en la solicitud');
                reject();
            }else{
                const data = response.data.recordset;
                if(response.data.rowsAffected[0].toString()=='0'){
                    reject();
                    return;
                }
                data.map((r)=>{
                    pedidos_el('txtPosCobroNit').value = r.NIT;
                    pedidos_el('txtPosCobroNitclie').value = r.NITCLIE;
                    pedidos_el('txtPosCobroNombre').value = r.NOMCLIE;
                    pedidos_el('txtPosCobroDireccion').value = r.DIRCLIE;
                })
                resolve();
            }
        }, (error) => {
            F.AvisoError('Error en la solicitud');
            reject();
        });
    
    })
    


};

//IR AL PEDIDO
function pedido_esc_html(valor){
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function pedido_esc_js(valor){
    return String(valor ?? '')
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/\r?\n/g, ' ');
}

function pedido_aplica_ofertas(){
    return typeof aplica_ofertas_vendedores === 'function' && aplica_ofertas_vendedores() === true;
}

function pedido_es_medida_boni(codmedida){
    return String(codmedida || '').trim().toUpperCase() === 'BONI';
}

var pedido_boni_ctx = null;
var Selected_codoferta = 0;
var pedido_reabrir_ofertas = false;
var pedido_ofertas_rows = [];
var pedido_ofertas_catalogo = [];
var pedido_oferta_venta_cache = {};
var pedido_oferta_exist_cache = {};
var pedido_oferta_exist_pending = {};
var pedido_oferta_boni_cache = {};
var pedido_oferta_sesiones = {};
var pedido_oferta_wizard = {
    step: 'lista',
    oferta: null,
    productos: [],
    productosSet: {},
    boni: []
};

function pedido_precio_tipo(row){
    const tipo = String(pedidos_el('cmb_tipo_precio')?.value || 'PRECIO').toUpperCase();
    if (tipo === 'PRECIO_A') return Number(row.PRECIO_A) || 0;
    if (tipo === 'PRECIO_B') return Number(row.PRECIO_B) || 0;
    return Number(row.PRECIO) || 0;
}

function pedido_group_ofertas(rows){
    const map = {};
    (rows || []).forEach((r) => {
        const id = Number(r.CODOFERTA) || 0;
        if (!id) return;
        if (!map[id]) {
            map[id] = {
                CODOFERTA: id,
                DESOFERTA: r.DESOFERTA || ('Oferta ' + id),
                UNIDADES: Number(r.UNIDADES) || 0,
                CANTIDAD_BONIF: Number(r.CANTIDAD_BONIF) || 0,
                productos: {},
                boniProds: {},
                boni: []
            };
        }
        const cod = String(r.CODPROD || '').trim();
        if (!cod) return;
        const tipo = String(r.TIPO || 'PROD').toUpperCase() === 'BONI' ? 'BONI' : 'PROD';
        if (tipo === 'BONI') {
            map[id].boniProds[cod] = true;
            if (!map[id].boni.some((b) => String(b.CODPROD) === cod)) {
                map[id].boni.push(r);
            }
            return;
        }
        map[id].productos[cod] = true;
    });
    return Object.keys(map).map((k) => map[k]);
}

function pedido_oferta_sesion(id){
    const k = String(Number(id) || 0);
    if (!pedido_oferta_sesiones[k]) {
        pedido_oferta_sesiones[k] = { sessionUnidades: 0, sessionBoni: 0 };
    }
    return pedido_oferta_sesiones[k];
}

function pedido_oferta_sesion_reset(id){
    const k = String(Number(id) || 0);
    pedido_oferta_sesiones[k] = { sessionUnidades: 0, sessionBoni: 0 };
    return pedido_oferta_sesiones[k];
}

function pedido_oferta_existencia(r, equivale){
    const eq = Number(equivale != null ? equivale : r && r.EQUIVALE) || 1;
    if (typeof F.get_existencia === 'function') {
        return F.get_existencia(Number(r && r.EXISTENCIA) || 0, eq);
    }
    return Number(r && r.EXISTENCIA) || 0;
}

function pedido_oferta_eval_sesion(oferta, ses){
    const o = oferta || pedido_oferta_wizard.oferta || {};
    const s = ses || (o.CODOFERTA ? pedido_oferta_sesion(o.CODOFERTA) : { sessionUnidades: 0, sessionBoni: 0 });
    const req = Number(o.UNIDADES != null ? o.UNIDADES : s.UNIDADES) || 0;
    const porBoni = Number(o.CANTIDAD_BONIF != null ? o.CANTIDAD_BONIF : s.CANTIDAD_BONIF) || 0;
    const unidades = Number(s.sessionUnidades) || 0;
    const boniUsada = Number(s.sessionBoni) || 0;
    const veces = req > 0 ? Math.floor((unidades + 0.0001) / req) : 0;
    const cupoBoni = veces * porBoni;
    return {
        unidades,
        boniUsada,
        veces,
        cupoBoni,
        aplica: veces > 0,
        restante: Math.max(0, cupoBoni - boniUsada)
    };
}

function pedido_oferta_header(titulo, meta, showBack, showSearch, showBoni){
    const t = pedidos_el('lbOfertaWizardTitulo');
    const m = pedidos_el('lbOfertaWizardMeta');
    const back = pedidos_el('btnOfertaWizardBack');
    const buscar = pedidos_el('txtOfertaWizardBuscar');
    const btnBoni = pedidos_el('btnOfertaAgregarBoni');
    const foot = pedidos_el('pedOfertaWizardFooter');
    if (t) t.textContent = titulo || 'Ver Ofertas Activas';
    if (m) m.textContent = meta || '';
    if (back) back.classList.toggle('d-none', !showBack);
    if (buscar) buscar.classList.toggle('d-none', !showSearch);
    if (btnBoni) btnBoni.classList.toggle('d-none', !showBoni);
    if (foot) foot.classList.toggle('d-none', !showBoni);
}

function pedido_oferta_wizard_atras(){
    if (pedido_oferta_wizard.step === 'boni') {
        pedido_oferta_pintar_productos();
        return;
    }
    pedido_oferta_wizard.step = 'lista';
    pedido_oferta_wizard.oferta = null;
    pedido_oferta_pintar_lista();
}

function pedido_cargar_ofertas_rows(){
    return axios.post(GlobalUrlCalls + '/ofertas/vendedor_disponibles', {
        token: TOKEN,
        sucursal: GlobalEmpnit
    }).then((res) => {
        if (!res.data || res.data.ok === false) throw new Error('ofertas');
        pedido_ofertas_rows = res.data.recordset || [];
        return pedido_ofertas_rows;
    });
}

function pedido_cargar_ofertas_catalogo(){
    return axios.post(GlobalUrlCalls + '/ofertas/catalogo', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        perfil: 'vendedor'
    }).then((res) => {
        if (!res.data || res.data.ok === false) throw new Error('ofertas');
        pedido_ofertas_catalogo = res.data.recordset || [];
        return pedido_ofertas_catalogo;
    });
}

function pedido_oferta_guardar_venta(rows){
    (rows || []).forEach((r) => {
        const id = Number(r.CODOFERTA) || 0;
        if (!id) return;
        if (!pedido_oferta_venta_cache[id]) pedido_oferta_venta_cache[id] = [];
        const cod = String(r.CODPROD || '').trim();
        const med = String(r.CODMEDIDA || '').trim();
        if (!cod || !med) return;
        if (pedido_oferta_venta_cache[id].some((x) => String(x.CODPROD || '').trim() === cod && String(x.CODMEDIDA || '').trim() === med)) return;
        pedido_oferta_venta_cache[id].push(r);
    });
}

function pedido_prefetch_venta(){
    return axios.post(GlobalUrlCalls + '/ofertas/pedido_venta', {
        token: TOKEN,
        sucursal: GlobalEmpnit
    }).then((res) => {
        if (!res.data || res.data.ok === false) return;
        pedido_oferta_guardar_venta(res.data.recordset || []);
    }).catch(() => {});
}

function pedido_cargar_venta_oferta(id){
    if (pedido_oferta_venta_cache[id] && pedido_oferta_venta_cache[id].length) {
        return Promise.resolve(pedido_oferta_venta_cache[id]);
    }
    return axios.post(GlobalUrlCalls + '/ofertas/pedido_venta', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        codoferta: id
    }).then((res) => {
        if (!res.data || res.data.ok === false) throw new Error('ofertas');
        const rows = (res.data.recordset || []).map((r) => ({ ...r, CODOFERTA: id }));
        pedido_oferta_venta_cache[id] = rows;
        return rows;
    });
}

function pedido_oferta_enriquecer_exist(id){
    if (pedido_oferta_exist_cache[id]) {
        pedido_oferta_aplicar_exist(id, pedido_oferta_exist_cache[id]);
        return Promise.resolve(pedido_oferta_exist_cache[id]);
    }
    if (pedido_oferta_exist_pending[id]) return pedido_oferta_exist_pending[id];
    pedido_oferta_exist_pending[id] = axios.post(GlobalUrlCalls + '/ofertas/pedido_existencias', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        codoferta: id
    }).then((res) => {
        const map = {};
        ((res.data && res.data.recordset) ? res.data.recordset : []).forEach((r) => {
            map[String(r.CODPROD || '').trim()] = Number(r.EXISTENCIA) || 0;
        });
        pedido_oferta_exist_cache[id] = map;
        pedido_oferta_aplicar_exist(id, map);
        return map;
    }).catch(() => {
        return null;
    }).finally(() => {
        delete pedido_oferta_exist_pending[id];
    });
    return pedido_oferta_exist_pending[id];
}

function pedido_oferta_aplicar_exist(id, map){
    const rows = pedido_oferta_venta_cache[id] || pedido_oferta_wizard.productos || [];
    rows.forEach((p) => {
        const cod = String(p.CODPROD || '').trim();
        if (map && Object.prototype.hasOwnProperty.call(map, cod)) {
            p.EXISTENCIA = map[cod];
            p._existReady = true;
        }
    });
    if (pedido_oferta_wizard.step === 'prod' && Number(pedido_oferta_wizard.oferta && pedido_oferta_wizard.oferta.CODOFERTA) === Number(id)) {
        pedido_oferta_wizard.productos = rows;
        pedido_oferta_pintar_productos();
    }
}

function pedido_oferta_montar(id, cab, productos, ses){
    const set = {};
    (productos || []).forEach((r) => { set[String(r.CODPROD || '').trim()] = true; });
    pedido_oferta_wizard.oferta = {
        CODOFERTA: id,
        DESOFERTA: (cab && cab.DESOFERTA) || ('Oferta ' + id),
        UNIDADES: Number(cab && cab.UNIDADES) || 0,
        CANTIDAD_BONIF: Number(cab && cab.CANTIDAD_BONIF) || 0,
        productos: set,
        boniProds: (ses && ses.boniProds) || {}
    };
    pedido_oferta_wizard.productos = productos || [];
    pedido_oferta_wizard.productosSet = set;
    pedido_oferta_wizard.boni = pedido_oferta_boni_cache[id] || [];
    if (ses) {
        ses.UNIDADES = pedido_oferta_wizard.oferta.UNIDADES;
        ses.CANTIDAD_BONIF = pedido_oferta_wizard.oferta.CANTIDAD_BONIF;
        ses.productos = set;
    }
    const buscar = pedidos_el('txtOfertaWizardBuscar');
    if (buscar) buscar.value = '';
    pedido_oferta_pintar_productos();
    pedido_oferta_enriquecer_exist(id);
}

function pedido_abrir_ofertas_disponibles(){
    if (!pedido_aplica_ofertas()) {
        F.AvisoError('Las ofertas de vendedor no están activas');
        return;
    }
    pedido_oferta_wizard.step = 'lista';
    const buscar = pedidos_el('txtOfertaWizardBuscar');
    if (buscar) buscar.value = '';
    const body = pedidos_el('tblOfertasPedidoBody');
    if (body) body.innerHTML = `<div class="text-center text-muted py-3">${typeof GlobalLoader !== 'undefined' ? GlobalLoader : 'Cargando...'}</div>`;
    pedido_oferta_header('Ver Ofertas Activas', 'Toque una oferta para agregar sus productos', false, true, false);
    $('#modal_ofertas_pedido').modal('show');
    pedido_prefetch_venta();
    pedido_cargar_ofertas_catalogo()
        .then(() => pedido_oferta_pintar_lista())
        .catch(() => {
            if (body) body.innerHTML = '<div class="text-center text-muted py-3">No se pudieron cargar las ofertas.</div>';
        });
}

function pedido_oferta_filtrar_lista(){
    if (pedido_oferta_wizard.step === 'prod') {
        pedido_oferta_pintar_productos();
        return;
    }
    if (pedido_oferta_wizard.step !== 'lista') return;
    pedido_oferta_pintar_lista();
}

function pedido_oferta_pintar_lista(){
    const body = pedidos_el('tblOfertasPedidoBody');
    if (!body) return;
    pedido_oferta_wizard.step = 'lista';
    pedido_oferta_header('Ver Ofertas Activas', 'Toque una oferta para agregar sus productos', false, true, false);
    const buscar = pedidos_el('txtOfertaWizardBuscar');
    if (buscar) buscar.placeholder = 'Buscar oferta...';
    const q = String(buscar?.value || '').toLowerCase().trim();
    const rows = (pedido_ofertas_catalogo || []).filter((r) => {
        if (!q) return true;
        return String(r.DESOFERTA || '').toLowerCase().indexOf(q) >= 0
            || String(r.CODOFERTA || '').indexOf(q) >= 0;
    });
    if (!rows.length) {
        body.innerHTML = '<div class="text-center text-muted py-3">No hay ofertas activas para esta sede.</div>';
        return;
    }
    body.innerHTML = rows.map((r) => {
        const id = Number(r.CODOFERTA) || 0;
        const vig = String(r.TIPO_VIGENCIA || '').toUpperCase() === 'VENCIMIENTO'
            ? `${String(r.FECHA_DEL || '').slice(0, 10)} al ${String(r.FECHA_AL || '').slice(0, 10)}`
            : 'Vigente';
        return `
            <div class="ped-oferta-card hand" onclick="pedido_oferta_entrar(${id})">
                <div class="ped-oferta-card__title">${pedido_esc_html(r.DESOFERTA)}</div>
                <div class="ped-oferta-card__meta">
                    ${pedido_esc_html(vig)}
                    · Unid. ${Number(r.UNIDADES) || 0}
                    · Bonif. ${Number(r.CANTIDAD_BONIF) || 0}
                    · ${Number(r.NPROD) || 0} venta · ${Number(r.NBONI) || 0} BONI
                </div>
            </div>`;
    }).join('');
}

function pedido_oferta_entrar(codoferta){
    const id = Number(codoferta) || 0;
    const cab = (pedido_ofertas_catalogo || []).find((r) => Number(r.CODOFERTA) === id);
    if (!id || !cab) {
        F.AvisoError('No se encontró la oferta');
        return;
    }
    const ses = pedido_oferta_sesion_reset(id);
    const cached = pedido_oferta_venta_cache[id];
    if (cached && cached.length) {
        pedido_oferta_montar(id, cab, cached, ses);
        return;
    }
    const body = pedidos_el('tblOfertasPedidoBody');
    if (body) body.innerHTML = `<div class="text-center text-muted py-3">${typeof GlobalLoader !== 'undefined' ? GlobalLoader : 'Cargando...'}</div>`;
    pedido_cargar_venta_oferta(id)
        .then((rows) => pedido_oferta_montar(id, cab, rows, ses))
        .catch(() => {
            if (body) body.innerHTML = '<div class="text-center text-muted py-3">No se pudieron cargar los productos de la oferta.</div>';
        });
}

function pedido_oferta_pintar_productos(){
    const body = pedidos_el('tblOfertasPedidoBody');
    if (!body) return;
    const o = pedido_oferta_wizard.oferta;
    if (!o) {
        pedido_oferta_pintar_lista();
        return;
    }
    pedido_oferta_wizard.step = 'prod';
    const ev = pedido_oferta_eval_sesion(o);
    pedido_oferta_header(
        o.DESOFERTA,
        `Mínimo ${o.UNIDADES} unid. · Bonif. ${o.CANTIDAD_BONIF} · En esta oferta: ${ev.unidades}`,
        true,
        true,
        ev.aplica
    );
    const buscar = pedidos_el('txtOfertaWizardBuscar');
    if (buscar) buscar.placeholder = 'Buscar producto, código, marca...';
    const q = String(buscar?.value || '').toLowerCase().trim();
    const rows = (pedido_oferta_wizard.productos || []).filter((r) => {
        if (!q) return true;
        const cod = String(r.CODPROD || '').toLowerCase();
        const des = String(r.DESPROD || '').toLowerCase();
        const mar = String(r.DESMARCA || '').toLowerCase();
        const med = String(r.CODMEDIDA || '').toLowerCase();
        return cod.indexOf(q) >= 0 || des.indexOf(q) >= 0 || mar.indexOf(q) >= 0 || med.indexOf(q) >= 0;
    });
    if (!rows.length) {
        const msg = q
            ? 'Ningún producto coincide con la búsqueda.'
            : 'Esta oferta no tiene productos de venta.';
        body.innerHTML = `<div class="text-center text-muted py-3">${msg}</div>`;
        return;
    }
    body.innerHTML = rows.map((r) => {
        const ready = r._existReady || r.EXISTENCIA != null;
        const exist = ready ? pedido_oferta_existencia(r) : '…';
        const existClass = ready && Number(exist) <= 0 ? 'text-danger' : 'text-secondary';
        const precio = pedido_precio_tipo(r);
        const eq = Number(r.EQUIVALE) || 1;
        const med = pedido_esc_js(String(r.CODMEDIDA || '').trim());
        const cod = pedido_esc_js(String(r.CODPROD || '').trim());
        return `
        <div class="ped-oferta-hit" onclick="pedido_oferta_abrir_prod('${cod}','${med}')">
            <div>
                <div class="ped-oferta-hit__nom">${pedido_esc_html(r.DESPROD || r.CODPROD)}</div>
                <div class="ped-oferta-hit__cod">${pedido_esc_html(r.CODPROD)} · ${pedido_esc_html(r.CODMEDIDA)} · Eq: ${eq}${r.DESMARCA ? ' · ' + pedido_esc_html(r.DESMARCA) : ''}</div>
                <div class="${existClass} small negrita">Existencia: ${exist} · ${F.setMoneda(precio, 'Q')}</div>
            </div>
            <span class="badge badge-info">Agregar</span>
        </div>`;
    }).join('');
}

function pedido_oferta_ir_boni(){
    const o = pedido_oferta_wizard.oferta;
    if (!o) return;
    const ev = pedido_oferta_eval_sesion(o);
    if (!ev.aplica) {
        F.AvisoError('Agregue el mínimo de venta de esta oferta para ver bonificaciones');
        return;
    }
    const id = Number(o.CODOFERTA) || 0;
    if (pedido_oferta_boni_cache[id]) {
        pedido_oferta_wizard.boni = pedido_oferta_boni_cache[id];
        const set = {};
        pedido_oferta_wizard.boni.forEach((r) => { set[String(r.CODPROD || '').trim()] = true; });
        o.boniProds = set;
        const ses = pedido_oferta_sesion(id);
        ses.boniProds = set;
        pedido_oferta_pintar_boni();
        return;
    }
    const body = pedidos_el('tblOfertasPedidoBody');
    if (body) body.innerHTML = `<div class="text-center text-muted py-3">${typeof GlobalLoader !== 'undefined' ? GlobalLoader : 'Cargando...'}</div>`;
    axios.post(GlobalUrlCalls + '/ofertas/pedido_boni', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        codoferta: id
    }).then((res) => {
        if (!res.data || res.data.ok === false) throw new Error('boni');
        const rows = res.data.recordset || [];
        pedido_oferta_boni_cache[id] = rows;
        pedido_oferta_wizard.boni = rows;
        const set = {};
        rows.forEach((r) => { set[String(r.CODPROD || '').trim()] = true; });
        o.boniProds = set;
        const ses = pedido_oferta_sesion(id);
        ses.boniProds = set;
        pedido_oferta_pintar_boni();
    }).catch(() => {
        if (body) body.innerHTML = '<div class="text-center text-muted py-3">No se pudieron cargar las bonificaciones.</div>';
    });
}

function pedido_oferta_pintar_boni(){
    const body = pedidos_el('tblOfertasPedidoBody');
    if (!body) return;
    const o = pedido_oferta_wizard.oferta;
    if (!o) {
        pedido_oferta_pintar_lista();
        return;
    }
    pedido_oferta_wizard.step = 'boni';
    const ev = pedido_oferta_eval_sesion(o);
    pedido_oferta_header(
        'Bonificaciones · ' + o.DESOFERTA,
        `Cupo ${ev.cupoBoni} · Usado ${ev.boniUsada} · Disponible ${ev.restante}`,
        true,
        false,
        false
    );
    const rows = pedido_oferta_wizard.boni || [];
    if (!rows.length) {
        body.innerHTML = '<div class="text-center text-muted py-3">Esta oferta no tiene productos BONI.</div>';
        return;
    }
    body.innerHTML = rows.map((r) => {
        const sinMedida = Number(r.TIENE_BONI) !== 1;
        const off = ev.restante <= 0.0001 || sinMedida;
        const exist = pedido_oferta_existencia(r, r.EQUIVALE);
        const existClass = Number(exist) <= 0 ? 'text-danger' : 'text-secondary';
        return `
            <div class="ped-oferta-hit${off ? ' is-off' : ''}" ${off ? '' : `onclick="pedido_oferta_abrir_boni('${pedido_esc_js(r.CODPROD)}')"`}>
                <div>
                    <div class="ped-oferta-hit__nom">${pedido_esc_html(r.DESPROD)}</div>
                    <div class="ped-oferta-hit__cod">${pedido_esc_html(r.CODPROD)} · BONI · Eq:${Number(r.EQUIVALE) || 1}</div>
                    <div class="${existClass} small negrita">Existencia: ${exist}</div>
                </div>
                <span class="badge badge-${sinMedida ? 'warning' : (off ? 'secondary' : 'success')}">${sinMedida ? 'Sin medida BONI' : (off ? 'Cupo lleno' : 'Agregar')}</span>
            </div>`;
    }).join('');
}

function pedido_oferta_hide_then(fn){
    pedido_reabrir_ofertas = true;
    const $ofe = $('#modal_ofertas_pedido');
    if ($ofe.hasClass('show')) {
        $ofe.off('hidden.bs.modal.pedReopenOfe');
        $ofe.one('hidden.bs.modal.pedReopenOfe', fn);
        $ofe.modal('hide');
        return;
    }
    fn();
}

function pedido_oferta_abrir_prod(codprod, codmedida){
    const abrir = () => {
        const cod = String(codprod || '').trim();
        const med = String(codmedida || '').trim();
        const r = (pedido_oferta_wizard.productos || []).find((x) => String(x.CODPROD || '').trim() === cod && String(x.CODMEDIDA || '').trim() === med);
        if (!r) {
            F.AvisoError('No se encontró el producto');
            return;
        }
        if (!med) {
            F.AvisoError('No hay medida de venta para este producto');
            return;
        }
        const idOferta = Number(pedido_oferta_wizard.oferta && pedido_oferta_wizard.oferta.CODOFERTA) || 0;
        const existencia = pedido_oferta_existencia(r);
        pedido_oferta_hide_then(() => {
            get_producto(r.CODPROD, r.DESPROD, r.CODMEDIDA, r.EQUIVALE, r.COSTO, pedido_precio_tipo(r), r.TIPOPROD, r.EXENTO, existencia, r.BONO, idOferta);
        });
    };
    const id = Number(pedido_oferta_wizard.oferta && pedido_oferta_wizard.oferta.CODOFERTA) || 0;
    const r0 = (pedido_oferta_wizard.productos || []).find((x) => {
        return String(x.CODPROD || '').trim() === String(codprod || '').trim()
            && String(x.CODMEDIDA || '').trim() === String(codmedida || '').trim();
    });
    if (r0 && r0.EXISTENCIA == null && pedido_oferta_exist_pending[id]) {
        pedido_oferta_exist_pending[id].then(abrir).catch(abrir);
        return;
    }
    abrir();
}

function pedido_oferta_abrir_boni(codprod){
    const o = pedido_oferta_wizard.oferta;
    if (!o) return;
    const ev = pedido_oferta_eval_sesion(o);
    if (ev.restante <= 0.0001) {
        F.AvisoError('Ya se agregó la bonificación autorizada para esta oferta');
        return;
    }
    const r = (pedido_oferta_wizard.boni || []).find((x) => String(x.CODPROD || '').trim() === String(codprod || '').trim());
    if (!r) {
        F.AvisoError('No se encontró el producto BONI');
        return;
    }
    if (Number(r.TIENE_BONI) !== 1) {
        F.AvisoError('Este producto no tiene medida BONI');
        return;
    }
    pedido_boni_ctx = { codoferta: o.CODOFERTA, remaining: ev.restante };
    const existencia = F.get_existencia(Number(r.EXISTENCIA) || 0, Number(r.EQUIVALE) || 1);
    const idOferta = Number(o.CODOFERTA) || 0;
    pedido_oferta_hide_then(() => {
        get_producto(r.CODPROD, r.DESPROD, 'BONI', r.EQUIVALE, r.COSTO, pedido_precio_tipo(r), r.TIPOPROD, r.EXENTO, existencia, r.BONO, idOferta);
    });
}

function pedido_oferta_sync_sesion_desde_carrito(codoferta){
    const id = Number(codoferta) || 0;
    if (!id) return Promise.resolve();
    return selectTempVentasPOS(GlobalEmpnit)
        .then((lines) => {
            const ses = pedido_oferta_sesion(id);
            let un = 0;
            let bo = 0;
            (lines || []).filter((l) => Number(l.CODOFERTA) === id).forEach((l) => {
                const tu = Number(l.TOTALUNIDADES) || 0;
                if (pedido_es_medida_boni(l.CODMEDIDA)) bo += tu;
                else un += tu;
            });
            ses.sessionUnidades = un;
            ses.sessionBoni = bo;
        })
        .catch(() => {
            const ses = pedido_oferta_sesion(id);
            ses.sessionUnidades = 0;
            ses.sessionBoni = 0;
        });
}

function pedido_linea_es_oferta(codoferta){
    return Number(codoferta) > 0;
}

function pedido_oferta_registrar_agregado(cantidad){
    const o = pedido_oferta_wizard.oferta;
    if (!o) return;
    const un = (Number(cantidad) || 0) * (Number(Selected_equivale) || 1);
    if (un <= 0) return;
    const ses = pedido_oferta_sesion(o.CODOFERTA);
    const cod = String(Selected_codprod || '').trim();
    if (pedido_es_medida_boni(Selected_codmedida)) {
        if (o.boniProds[cod] || pedido_oferta_wizard.step === 'boni') {
            ses.sessionBoni += un;
        }
        return;
    }
    if (pedido_oferta_wizard.step === 'prod' && pedido_oferta_wizard.productosSet[cod]) {
        ses.sessionUnidades += un;
    }
}

function pedido_cupo_boni_producto(lines, codprod, codmedida, cantidad, equivale, excludeId, cantidadAnterior){
    if (!pedido_aplica_ofertas() || !pedido_es_medida_boni(codmedida)) {
        return { ok: true, restante: 999999 };
    }
    const prod = String(codprod || '').trim();
    const need = Number(cantidad) * Number(equivale || 1);
    let ev = null;
    const o = pedido_oferta_wizard.oferta;
    if (o && (o.boniProds[prod] || pedido_oferta_wizard.step === 'boni')) {
        ev = pedido_oferta_eval_sesion(o);
    } else {
        Object.keys(pedido_oferta_sesiones).forEach((id) => {
            const ses = pedido_oferta_sesiones[id];
            if (!ses || !ses.boniProds || !ses.boniProds[prod]) return;
            const cur = pedido_oferta_eval_sesion({
                CODOFERTA: id,
                UNIDADES: ses.UNIDADES,
                CANTIDAD_BONIF: ses.CANTIDAD_BONIF
            }, ses);
            if (!ev || cur.restante > ev.restante) ev = cur;
        });
    }
    if (!ev || !ev.aplica) {
        return { ok: false, restante: 0, error: 'La medida BONI solo se agrega desde Ver Ofertas Activas' };
    }
    const oldNeed = excludeId ? (Number(cantidadAnterior) || 0) * (Number(equivale) || 1) : 0;
    if (need - (ev.restante + oldNeed) > 0.0001) {
        return { ok: false, restante: ev.restante, error: 'Solo puede agregar ' + ev.restante + ' unidad(es) de BONI en esta oferta' };
    }
    return { ok: true, restante: ev.restante };
}

function pedido_validar_agregar_boni(codprod, codmedida, cantidad, equivale, excludeId, cantidadAnterior){
    return new Promise((resolve, reject) => {
        if (!pedido_aplica_ofertas() || !pedido_es_medida_boni(codmedida)) {
            resolve(true);
            return;
        }
        const chk = pedido_cupo_boni_producto(null, codprod, codmedida, cantidad, equivale, excludeId, cantidadAnterior);
        if (!chk.ok) {
            F.AvisoError(chk.error);
            reject(chk.error);
            return;
        }
        resolve(true);
    });
}

function pedido_restaurar_ofertas(){
    if (!pedido_reabrir_ofertas) return;
    pedido_reabrir_ofertas = false;
    const $ofe = $('#modal_ofertas_pedido');
    const pintar = () => {
        if (pedido_oferta_wizard.step === 'boni') {
            pedido_oferta_pintar_boni();
            return;
        }
        if (pedido_oferta_wizard.oferta) {
            pedido_oferta_pintar_productos();
            return;
        }
        pedido_oferta_pintar_lista();
    };
    if ($ofe.hasClass('show')) {
        pintar();
        return;
    }
    $ofe.off('shown.bs.modal.pedRestoreOfe');
    $ofe.one('shown.bs.modal.pedRestoreOfe', pintar);
    $ofe.modal('show');
}

function pedido_pintar_cliente(nomclie, nitclie){
    const nombre = nomclie || 'Cliente';
    const lbNombre = pedidos_el('lbPedidoClienteNombre');
    if (lbNombre) lbNombre.innerText = nombre;
    pedido_pintar_cierre_resumen(nombre, nitclie);
}

function pedido_pintar_cierre_resumen(nombre, nitclie){
    const lb = pedidos_el('lbCierreClienteResumen');
    if (!lb) return;
    const nom = nombre || pedidos_el('txtPosCobroNombre')?.value || 'Cliente';
    const cod = nitclie || pedidos_el('txtPosCobroNitclie')?.value || '';
    const nit = pedidos_el('txtPosCobroNit')?.value || '';
    const extra = [cod, nit].filter(Boolean).join(' · ');
    lb.innerText = extra ? `${nom} · ${extra}` : nom;
}

function get_datos_cliente(nitclie,nit,nomclie,dirclie,telefono){

    pedidos_el('txtPosCobroNit').value = nit;
    pedidos_el('txtPosCobroNitclie').value = nitclie;
    pedidos_el('txtPosCobroNombre').value = nomclie;
    pedidos_el('txtPosCobroDireccion').value = dirclie;
    pedidos_el('txtPosCobroTelefono').value = telefono;
    pedidos_el('txtBuscarClie').value='';
    pedido_pintar_cliente(nomclie, nitclie);

    selected_tab = 'tab_lista';
    pedidos_el('ped-tab-dos').click();
    get_tbl_pedido();
    pedidos_el('txtPosCodprod').focus();
};

function get_datos_cliente_mapa(nitclie,nit,nomclie,dirclie,telefono){

    pedidos_el('txtPosCobroNit').value = nit;
    pedidos_el('txtPosCobroNitclie').value = nitclie;
    pedidos_el('txtPosCobroNombre').value = nomclie;
    pedidos_el('txtPosCobroDireccion').value = dirclie;
    pedidos_el('txtPosCobroTelefono').value = telefono;
    pedidos_el('txtBuscarClie').value='';
    pedido_pintar_cliente(nomclie, nitclie);

    selected_tab = 'tab_mapa';
    pedidos_el('ped-tab-dos').click();
    get_tbl_pedido();
    pedidos_el('txtPosCodprod').focus();
};

function pedido_sync_vista_cantidad(idCantidad, idPrecio, idLbPrecio, idLbTotal){
    const cantidad = Number(pedidos_el(idCantidad)?.value || 0);
    const precio = Number(pedidos_el(idPrecio)?.value || 0);
    const total = cantidad * precio;
    const lbP = pedidos_el(idLbPrecio);
    const lbT = pedidos_el(idLbTotal);
    if (lbP) lbP.innerText = F.setMoneda(precio, 'Q');
    if (lbT) lbT.innerText = F.setMoneda(total, 'Q');
}

function pedido_step_cantidad(inputId, delta){
    const el = pedidos_el(inputId);
    if (!el) return;
    let valor = Number(el.value || 0) + Number(delta);
    if (valor < 1) valor = 1;
    el.value = valor;
    if (inputId === 'txtMCCantidadE') {
        CalcularTotalPrecioEditar();
    } else {
        CalcularTotalPrecio();
    }
}

function pedido_ajustar_cantidad(id, cantidadActual, precio, descuento, delta, codoferta){
    if (pedido_linea_es_oferta(codoferta)) {
        F.AvisoError('Los productos de oferta no permiten cambiar cantidades. Use eliminar para quitar toda la oferta.');
        return;
    }
    const nueva = Number(cantidadActual) + Number(delta);
    if (nueva <= 0) {
        deleteItemVentaPOS(id)
        .then(()=>{
            F.showToast('Producto quitado');
            get_tbl_pedido();
        })
        .catch(()=>{
            F.AvisoError('No se pudo quitar este producto');
        });
        return;
    }

    const apply = () => {
        selectDataRowVentaPOS(Number(id), nueva, Number(precio), Number(descuento || 0))
        .then(()=>{
            get_tbl_pedido();
        })
        .catch(()=>{
            F.AvisoError('No se pudo actualizar la cantidad');
        });
    };

    if (!pedido_aplica_ofertas()) {
        apply();
        return;
    }

    selectTempVentasPOS(GlobalEmpnit)
        .then((lines) => {
            const row = (lines || []).find((r) => String(r.ID) === String(id));
            if (row && pedido_linea_es_oferta(row.CODOFERTA)) {
                F.AvisoError('Los productos de oferta no permiten cambiar cantidades.');
                return;
            }
            if (!row || !pedido_es_medida_boni(row.CODMEDIDA)) {
                apply();
                return;
            }
            return pedido_validar_agregar_boni(row.CODPROD, row.CODMEDIDA, nueva, row.EQUIVALE, row.ID, cantidadActual)
                .then(apply);
        })
        .catch(()=>{
            F.AvisoError('No se pudo actualizar la cantidad');
        });
}

function CalcularTotalPrecio(){

    let cantidad = pedidos_el('txtMCCantidad').value || 1;
    let precio = pedidos_el('txtMCPrecio').value;
    
    pedidos_el('txtMCTotalPrecio').value = (Number(cantidad)*Number(precio));
    pedido_sync_vista_cantidad('txtMCCantidad','txtMCPrecio','lbMCPrecioVista','lbMCTotalVista');

};

function CalcularTotalPrecioEditar(){

    let cantidad = pedidos_el('txtMCCantidadE').value || 1;
    let precio = pedidos_el('txtMCPrecioE').value;
    
    pedidos_el('txtMCTotalPrecioE').value = (Number(cantidad)*Number(precio));
    pedido_sync_vista_cantidad('txtMCCantidadE','txtMCPrecioE','lbMCPrecioVistaE','lbMCTotalVistaE');

};

function get_buscar_producto(filtro){

    $("#modal_lista_precios").modal('show');

    let container = pedidos_el('tblDataProductos');
    container.innerHTML = GlobalLoader;

    pedidos_el('btnBuscarProd').innerHTML = '<i class="fal fa-sync fa-spin"></i>';
    pedidos_el('btnBuscarProd').disabled=true;

    let str = '';

    let idf = 'first-element'; let i =0;

    let tipoP = pedidos_el('cmb_tipo_precio').value;

    axios.post('/pos/productos_filtro', {
        sucursal: GlobalEmpnit,
        token:TOKEN,
        filtro:filtro,
        tipoprecio: tipoP //data_empresa_config.TIPO_PRECIO
    })
    .then((response) => {        
        if(response=='error'){
            F.AvisoError('Error en la solicitud');
            container.innerHTML = 'No day datos....';
        }else{
            const data = response.data.recordset;
            data.map((r)=>{
                
                let EXISTENCIA = F.get_existencia(Number(r.EXISTENCIA),Number(r.EQUIVALE)); //r.EXISTENCIA


                let strClassIps = '';
                if(r.BONO.toString()=='0'){}else{}strClassIps = 'negrita text-base'
                let strClassExistencia = '';
                let existencia = Number(EXISTENCIA);
                if(existencia<=0){strClassExistencia='bg-danger text-white'};

                if(r.CODMEDIDA.toString()==r.CODMEDIDA_DESHABILITADA.toString()){
                    //si la medida es igual al precio, no aparece
                }else if(pedido_aplica_ofertas() && pedido_es_medida_boni(r.CODMEDIDA)){
                    // BONI solo por Ver Ofertas Activas
                }else{
                    str += `
                    <tr class="hand" onclick="get_producto('${r.CODPROD}','${pedido_esc_js(r.DESPROD)}','${r.CODMEDIDA}','${r.EQUIVALE}','${r.COSTO}','${r.PRECIO}','${r.TIPOPROD}','${r.EXENTO}','${EXISTENCIA}','${r.BONO}')">
                        <td><b style="color:${r.COLOR}">${pedido_esc_html(r.DESPROD)}</b>
                            <br>
                            <small class="negrita text-danger">Cód:${r.CODPROD}</small>
                        </td>
                        <td>${r.CODMEDIDA} <small class="text-muted">Eq:${r.EQUIVALE}</small></td>
                        <td class="text-right negrita">${F.setMoneda(r.PRECIO,'Q')}</td>
                        <td class="text-right negrita ${strClassExistencia}">${F.setMoneda(EXISTENCIA,'')}</td>
                    </tr>
                    `
                }
                
                
                        })
            container.innerHTML = str;
            
            pedidos_el('btnBuscarProd').innerHTML = '<i class="fal fa-search"></i>';
            pedidos_el('btnBuscarProd').disabled=false;

            //getMoveTable();
        }
    }, (error) => {
        F.AvisoError('Error en la solicitud');
        container.innerHTML = 'No day datos....';
        pedidos_el('btnBuscarProd').innerHTML = '<i class="fal fa-search"></i>';
        pedidos_el('btnBuscarProd').disabled=false;
    });



};





function getMoveTable(){

    return;

        let start = pedidos_el('first-element');
        start.focus();
        start.style.backgroundColor = '#50b988';
        start.style.color = 'white';

        const changeStyle = (sibling) => {
            if (sibling !== null) {
                start.focus();
                start.style.backgroundColor = '';
                start.style.color = '';
                sibling.focus();
                sibling.style.backgroundColor = '#50b988';
                sibling.style.color = 'white';
                start = sibling;
            }
        };

        const checkKey = (event) => {
            event = event || window.event;
            const idx = start.cellIndex;

            if (event.keyCode === 38) {
                // up arrow
                const previousSibling = start.previousElementSibling;
                changeStyle(previousSibling);
                
                //const previousRow = start.parentElement.previousElementSibling;
                //if (previousRow !== null) {
                //const previousSibling = previousRow.cells[idx];
                //changeStyle(previousSibling);
                //}

            } else if (event.keyCode === 40) {
                // down arrow
                const nextsibling = start.nextElementSibling;
                changeStyle(nextsibling);
                
                //const nextRow = start.parentElement.nextElementSibling;
                //if (nextRow !== null) {
                //const nextSibling = nextRow.cells[idx];
                //changeStyle(nextSibling); 
                //}

            } else if (event.keyCode === 37) {
                // left arrow
                //const previousSibling = start.previousElementSibling;
                //changeStyle(previousSibling);
            } else if (event.keyCode === 39) {
                // right arrow
                
                //const nextsibling = start.nextElementSibling;
                //changeStyle(nextsibling);
                
                
                console.log(start.onclick());

            }
        };

        document.onkeydown = checkKey;

};

function get_tbl_productos_clasificacion(codigo){

    let container = pedidos_el('tblPosProductosCategoria');
    container.innerHTML = GlobalLoader;

    let str = '';

    axios.post('/pos/productos_categoria', {
        sucursal: GlobalEmpnit,
        codigo:codigo
    })
    .then((response) => {        
        if(response=='error'){
            F.AvisoError('Error en la solicitud');
            container.innerHTML = 'No day datos....';
        }else{
            const data = response.data.recordset;
            data.map((r)=>{
                if (pedido_aplica_ofertas() && pedido_es_medida_boni(r.CODMEDIDA)) return;
                str += `
                <tr class="hand border-secondary border-top-0 border-left-0 border-right-0" onclick="get_data_producto_categoria('${r.CODPROD}','${r.DESPROD}','${r.CODMEDIDA}','${r.EQUIVALE}','${r.COSTO}','${r.PRECIO}')">
                    <td>
                        ${F.limpiarTexto(r.DESPROD)}
                        <br>
                        <small>Código: <b class="text-danger">${r.CODPROD}</b></small>
                        <br>
                        <small>Marca: <b class="text-secondary">${r.DESMARCA}</b></small>
                    </td>
                    <td>
                        ${r.CODMEDIDA} 
                        <br>
                        <small>Equivale: <b class="text-danger">${r.EQUIVALE}</b></small>
                    </td>
                    <td><b class="h4">${F.setMoneda(r.PRECIO ||0,'Q')}</b></td>
                </tr>
                `
            })
            container.innerHTML = str;
        }
    }, (error) => {
        F.AvisoError('Error en la solicitud');
        container.innerHTML = 'No day datos....';
    });


};


function get_producto(codprod,desprod,codmedida,equivale,costo,precio,tipoprod,exento,existencia,bono,codoferta){

            Selected_codoferta = Number(codoferta) || 0;

            if (pedido_aplica_ofertas() && pedido_es_medida_boni(codmedida) && !pedido_boni_ctx) {
                F.AvisoError('La medida BONI solo se agrega desde Ver Ofertas Activas');
                return;
            }

            let container = pedidos_el('container_precio');
            if (container) container.innerHTML = '';

            pedidos_el('btnMCGuardar').disabled = true;

            Selected_codprod = codprod;
            Selected_desprod = desprod;
            Selected_codmedida = codmedida;
            Selected_equivale = Number(equivale);
            Selected_costo = Number(costo);
            Selected_precio = Number(precio);
            Selected_tipoprod = tipoprod;
            Selected_exento = Number(exento);
            Selected_existencia = Number(existencia);
            Selected_bono = Number(bono);

            let cantIni = 1;
            if (pedido_boni_ctx) {
                const eq = Number(equivale) || 1;
                const maxUn = Number(pedido_boni_ctx.remaining) || 0;
                if (eq > maxUn + 0.0001) {
                    F.AvisoError('No hay cupo suficiente de BONI para esta medida');
                    pedido_boni_ctx = null;
                    pedidos_el('btnMCGuardar').disabled = false;
                    pedido_restaurar_ofertas();
                    return;
                }
                cantIni = 1;
            }

            pedidos_el('lbCantidadDesprod').innerText = `${desprod} (${codmedida} - Eq: ${equivale})`;
            pedidos_el('txtMCCantidad').value = cantIni;
            pedidos_el('txtMCPrecio').value = precio;
            pedidos_el('txtMCDescuento').value = 0;

            CalcularTotalPrecio();

            pedidos_el('txtPosCodprod').value = '';
            pedidos_el('btnMCGuardar').disabled = false;

            pedidos_abrir_cantidad_sobre_lista();
};

var pedido_reabrir_lista_precios = false;

function pedidos_abrir_cantidad_sobre_lista(){
    const $lista = $("#modal_lista_precios");
    const listaVisible = $lista.hasClass('show');
    pedido_reabrir_lista_precios = listaVisible;

    const abrirCantidad = () => {
        $("#modal_cantidad").modal('show');
        const inp = pedidos_el('txtMCCantidad');
        if (inp) {
            inp.focus();
            inp.select();
        }
    };

    if (listaVisible) {
        $lista.off('hidden.bs.modal.pedReopenQty');
        $lista.one('hidden.bs.modal.pedReopenQty', abrirCantidad);
        $lista.modal('hide');
        return;
    }

    abrirCantidad();
};

function pedidos_restaurar_lista_precios(){
    if (pedido_reabrir_ofertas) return;
    if (!pedido_reabrir_lista_precios) {
        const txtProd = pedidos_el('txtPosCodprod');
        if (txtProd) txtProd.focus();
        return;
    }

    pedido_reabrir_lista_precios = false;
    const $lista = $("#modal_lista_precios");
    $lista.modal('show');

    const filtroLista = pedidos_el('txtBuscarP');
    if (filtroLista && filtroLista.value) {
        F.FiltrarTabla('tblProductos', 'txtBuscarP');
    }
    setTimeout(() => {
        if (filtroLista) filtroLista.focus();
    }, 180);
};

function get_datos_precio(codprod,codmedida){

    return new Promise((resolve,reject)=>{

        axios.post('/pos/productos_precio', {
            sucursal: GlobalEmpnit,
            token:TOKEN,
            codprod:codprod,
            codmedida:codmedida
        })
        .then((response) => {
            if(response=='error'){
                F.AvisoError('Error en la solicitud');
            }else{
                const data = response.data;
                resolve(data);
            }
        }, (error) => {
            F.AvisoError('Error en la solicitud');
        });

    })

};


function calcular_descuento(idDescuento,idTotalPrecio,idTotalPrecioDescuento){

    try {
        let descuento = Number(pedidos_el(idDescuento).value || 0) ;
        let totalprecio = Number(pedidos_el(idTotalPrecio).value || 0);
        pedidos_el(idTotalPrecioDescuento).value = (totalprecio - descuento) 

    } catch (error) {
        pedidos_el(idTotalPrecioDescuento).value = totalprecio;
    }

};


function insert_producto_pedido(codprod,desprod,codmedida,equivale,costo,precio,cantidad,exento,tipoprod,tipoprecio,existencia,bono,descuento,codoferta){
    

    //RUTINA QUE COMPARA EXISTENCIA CON CANTIDAD
    // existencia viene en medida (F.get_existencia)
        let varTotalUnidades = Number(cantidad * equivale);

        if (!validar_cantidad_vs_existencia(cantidad, equivale, existencia, 'medida')) {
            return Promise.reject('sin_existencia');
        };

      
    

    let datos = 
        {
            CODSUCURSAL:GlobalEmpnit.toString(),
            EMPNIT:GlobalEmpnit.toString(),
            USUARIO:'',
            CODPROD:codprod.toString(),
            DESPROD:desprod.toString(),
            CODMEDIDA:codmedida.toString(),
            EQUIVALE:Number(equivale),
            COSTO:Number(costo),
            TOTALCOSTO:Number(costo)*Number(cantidad),
            PRECIO:Number(precio),
            CANTIDAD:Number(cantidad),
            TOTALUNIDADES: varTotalUnidades, //Number(cantidad * equivale),
            TOTALPRECIO:Number(precio)*Number(cantidad),
            EXENTO:Number(exento),
            TIPOPROD:tipoprod,
            TIPOPRECIO:tipoprecio,
            EXISTENCIA:Number(existencia),
            BONO:Number(bono),
            DESCUENTO:Number(descuento),
            CODOFERTA: Number(codoferta) || 0
        };

    

    return new Promise((resolve,reject)=>{
        insertTempVentasPOS(datos)
        .then(()=>{
            resolve();
        }) 
        .catch(()=>{
            reject();
        }) 
    });

};



function get_tbl_pedido(){

    let container = pedidos_el('tblPosPedido');
    if (!container) return;
    container.innerHTML = GlobalLoader;

    let varTotalItems = 0;
    let varTotalVenta = 0;
    let varTotalCosto = 0;
    let varTotalDescuento = 0;

    const pintarTotales = () => {
        GlobalTotalCostoDocumento = varTotalCosto;
        GlobalTotalDocumento = varTotalVenta;
        GlobalTotalDescuento = varTotalDescuento;
        const neto = varTotalVenta - varTotalDescuento;
        const lbItems = pedidos_el('lbTotalItems');
        if (lbItems) lbItems.innerText = `${varTotalItems} ${varTotalItems === 1 ? 'item' : 'items'}`;
        const lbVenta = pedidos_el('lbTotalVenta');
        if (lbVenta) lbVenta.innerText = F.setMoneda(varTotalVenta,'Q');
        const lbDesc = pedidos_el('lbTotalDescuento');
        if (lbDesc) lbDesc.innerText = `- ${F.setMoneda(varTotalDescuento,'Q')}`;
        const lbNeto = pedidos_el('lbTotalVentaDescuento');
        if (lbNeto) lbNeto.innerText = F.setMoneda(neto,'Q');
        const lbPagar = pedidos_el('lbPosCobroTotalPagar');
        if (lbPagar) lbPagar.innerText = F.setMoneda(neto,'Q');
    };

    selectTempVentasPOS(GlobalEmpnit)
    .then((data)=>{
        let datos = data.map((rows)=>{
            varTotalItems += 1;
            varTotalVenta = varTotalVenta + Number(rows.TOTALPRECIO);
            varTotalCosto = varTotalCosto + Number(rows.TOTALCOSTO);
            varTotalDescuento += Number(rows.DESCUENTO);
            const desJs = pedido_esc_js(rows.DESPROD);
            const idOferta = Number(rows.CODOFERTA) || 0;
            const esOferta = pedido_linea_es_oferta(idOferta);
            const ofertaBadge = esOferta ? `<span class="badge badge-warning ml-1">Oferta ${idOferta}</span>` : '';
            const qtyBlock = esOferta
                ? `<div class="ped-item__cant ped-item__cant--locked negrita" title="Cantidad fija (oferta)">${rows.CANTIDAD}</div>`
                : `<div class="ped-item__step">
                        <button type="button" class="btn btn-light ped-item__btn hand" onclick="pedido_ajustar_cantidad('${rows.ID}',${rows.CANTIDAD},${rows.PRECIO},${rows.DESCUENTO || 0},-1,0)">−</button>
                        <button type="button" class="btn btn-link ped-item__cant hand" title="Editar cantidad" onclick="edit_item_pedido('${rows.ID}','${rows.CODPROD}','${desJs}','${rows.CODMEDIDA}','${rows.EQUIVALE}','${rows.CANTIDAD}','${rows.COSTO}','${rows.PRECIO}','${rows.TIPOPROD}','${rows.EXENTO}','${rows.EXISTENCIA}','${rows.BONO}','${rows.DESCUENTO || 0}',0)">${rows.CANTIDAD}</button>
                        <button type="button" class="btn btn-light ped-item__btn hand" onclick="pedido_ajustar_cantidad('${rows.ID}',${rows.CANTIDAD},${rows.PRECIO},${rows.DESCUENTO || 0},1,0)">+</button>
                    </div>`;
            const delTitle = esOferta ? 'Quitar todos los productos de esta oferta' : 'Quitar';
            return `
            <div class="ped-item${esOferta ? ' ped-item--oferta' : ''}">
                <div class="ped-item__top">
                    <div class="ped-item__info">
                        <div class="ped-item__nom">${pedido_esc_html(rows.DESPROD)}${ofertaBadge}</div>
                        <small class="text-muted">${rows.CODPROD} · ${rows.CODMEDIDA} · Eq:${rows.EQUIVALE} · ${F.get_tipo_precio(rows.TIPOPRECIO)} · Unid:${rows.TOTALUNIDADES || 0}</small>
                    </div>
                    <button type="button" class="btn btn-sm btn-circle btn-light ped-item__del hand" title="${delTitle}" onclick="delete_item_pedido('${rows.ID}',${idOferta})">
                        <i class="fal fa-trash"></i>
                    </button>
                </div>
                <div class="ped-item__bottom">
                    ${qtyBlock}
                    <div class="ped-item__montos">
                        <small class="text-muted">${F.setMoneda(rows.PRECIO,'Q')} c/u</small>
                        <div class="ped-item__total">${F.setMoneda(rows.TOTALPRECIO,'Q')}</div>
                    </div>
                </div>
            </div>`;
       }).join('\n');
        container.innerHTML = datos;
        pintarTotales();
    })
    .catch((error)=>{
        console.log(error)
        container.innerHTML = `
            <div class="ped-toma__vacio">
                <i class="fal fa-box-open mb-2"></i>
                <div class="negrita">Sin productos</div>
                <small>Busque y toque un producto para agregarlo</small>
            </div>`;
        varTotalItems = 0;
        varTotalVenta = 0;
        varTotalCosto = 0;
        varTotalDescuento = 0;
        pintarTotales();
    })


};



function edit_item_pedido(id,codprod,desprod,codmedida,equivale,cantidad,costo,precio,tipoprod,exento,existencia,bono,descuento,codoferta){

    Selected_codoferta = Number(codoferta) || 0;
    if (pedido_linea_es_oferta(Selected_codoferta)) {
        F.AvisoError('Los productos agregados desde una oferta no permiten cambiar cantidades.');
        return;
    }

    $("#modal_editar_cantidad").modal('show');

    Selected_id = id;
    Selected_codprod = codprod;
    Selected_desprod = desprod;
    Selected_codmedida = codmedida;
    Selected_equivale = Number(equivale);
    Selected_costo = Number(costo);
    Selected_precio = Number(precio);
    Selected_tipoprod = tipoprod;
    Selected_exento = Number(exento);
    Selected_existencia = Number(existencia);
    Selected_bono = Number(bono);
    Selected_cant_orig = Number(cantidad) || 0;

    pedidos_el('lbCantidadDesprodE').innerText = `${desprod} (${codmedida} - Eq: ${equivale})`;

    pedidos_el('txtMCCantidadE').value = cantidad;
    pedidos_el('txtMCPrecioE').value = precio;
    pedidos_el('txtMCDescuentoE').value = descuento;

    CalcularTotalPrecioEditar();

    const inpE = pedidos_el('txtMCCantidadE');
    inpE.focus();
    inpE.select();
};

function delete_item_pedido(id, codoferta){

    const idO = Number(codoferta) || 0;
    const msg = idO
        ? '¿Quitar del pedido todos los productos de esta oferta (venta y bonificación)?'
        : '¿Está seguro que desea quitar este item?';

    F.Confirmacion(msg)
    .then((value)=>{
        if(value==true){
            const prom = idO
                ? deleteItemsVentaPOSByOferta(idO, GlobalEmpnit).then(() => pedido_oferta_sync_sesion_desde_carrito(idO))
                : deleteItemVentaPOS(id);
            prom
            .then(()=>{
                F.showToast(idO ? 'Oferta eliminada del pedido' : 'Item eliminado');
                get_tbl_pedido();
            })
            .catch(()=>{
                F.AvisoError(idO ? 'No se pudo quitar la oferta' : 'No se pudo quitar este item');
            })
        }
    })
    
};

function get_coddoc(tipo){
    return new Promise((resolve, reject)=>{
        axios.post('/tipodocumentos/series_doc', {
            sucursal: GlobalEmpnit,
            tipo:tipo
        })
        .then((response) => {
            if(response=='error'){
                F.AvisoError('Error en la solicitud');
            }else{
                const data = response.data;
                resolve(data);
            }
        }, (error) => {
            F.AvisoError('Error en la solicitud');
        });
    })
};

function get_correlativo_coddoc(coddoc){
    return new Promise((resolve,reject)=>{
        axios.post('/tipodocumentos/correlativo',{
            sucursal:GlobalEmpnit,
            coddoc:coddoc,
            token:TOKEN
        })
        .then((response) => {
            let data = response.data;
            if(Number(data.rowsAffected[0])>0){
                let correlativo = '';
                data.recordset.map((r)=>{
                    correlativo = r.CORRELATIVO
                })
                resolve(correlativo);             
            }else{
                reject('0');
            }                     
        }, (error) => {
            reject('0');
        });
    })
};



function pedido_set_enviar_estado(bloqueado, texto){
    const btn = pedidos_el('btnGuardarFactura');
    const btnAtras = pedidos_el('btnPosDocumentoAtrasLbl');
    const loader = pedidos_el('pedCierreLoader');
    const loaderTxt = pedidos_el('pedCierreLoaderTxt');
    if (btn) {
        btn.disabled = !!bloqueado;
        btn.innerHTML = bloqueado
            ? `<i class="fal fa-sync fa-spin mr-1"></i>${texto || 'Procesando...'}`
            : `<i class="fal fa-save mr-1"></i>Enviar pedido`;
    }
    if (btnAtras) btnAtras.disabled = !!bloqueado;
    if (loader) loader.classList.toggle('d-none', !bloqueado);
    if (loaderTxt && texto) loaderTxt.textContent = texto;
}

function finalizar_pedido(latitud,longitud){

    let coddoc = pedidos_el('cmbCoddoc').value;
    let correlativoDoc = pedidos_el('txtCorrelativo').value;

    pedido_set_enviar_estado(true, 'Obteniendo correlativo...');

    get_correlativo_coddoc(coddoc)
    .then((correlativo)=>{

        pedidos_el('txtCorrelativo').value = correlativo;
        correlativoDoc = correlativo;


        let codcliente = pedidos_el('txtPosCobroNitclie').value || ''; //GlobalSelectedCodCliente;
        if(codcliente==''){
            F.AvisoError('Seleccione un cliente');
            pedido_set_enviar_estado(false);
            return;
        };
    
        let nit = pedidos_el('txtPosCobroNit').value || 'CF';
        let ClienteNombre = pedidos_el('txtPosCobroNombre').value;
        GlobalSelectedNomCliente = ClienteNombre;
        let dirclie = pedidos_el('txtPosCobroDireccion').value;
        GlobalSelectedDirCliente = dirclie;
        let obs = F.limpiarTexto(pedidos_el('txtObs').value) || '';  
        let direntrega = "SN"; 
        let codbodega = GlobalCodBodega;
        let cmbTipoEntrega = ''; 
        
        let txtFecha = new Date(pedidos_el('txtFecha').value);
        let anio = txtFecha.getFullYear();
        let mes = txtFecha.getUTCMonth()+1;
        let dia = txtFecha.getUTCDate() 
        let fecha = F.devuelveFecha('txtFecha'); //F.getFecha() //anio + '-' + mes + '-' + d; 
        
        let hora = F.getHora();
    
    
       
        let latdoc = latitud;
        let longdoc = longitud;
    
        let tipo_pago = 'CON'; 
        let tipo_doc = '';
        
        let var_mostrador = pedidos_el('inlineRadio1').checked.toString();
        let var_domicilio = pedidos_el('inlineRadio2').checked.toString();
        let var_callcenter = pedidos_el('inlineRadio3').checked.toString();
        if(var_mostrador=="true"){tipo_doc='MOSTRADOR'};
        if(var_domicilio=="true"){tipo_doc='DOMICILIO'};
        if(var_callcenter=="true"){tipo_doc='CALLCENTER'};
    
    
        let entrega_contacto = ClienteNombre;
        let entrega_telefono = ''; 
        let entrega_direccion = ''; 
        let entrega_referencia = ''; 
        let entrega_lat = '0';
        let entrega_long = '0';
    
        if(Number(GlobalTotalDocumento)==0){
            F.AvisoError('No hay productos agregados');
            pedido_set_enviar_estado(false);
            return;
        }

        pedido_set_enviar_estado(true, 'Enviando pedido...');
    
            selectTempVentasPOS(GlobalEmpnit)
            .then((response)=>{
                const productosLimpios = (response || []).map((r) => ({
                    CODPROD: String(r.CODPROD || ''),
                    DESPROD: String(r.DESPROD || ''),
                    CODMEDIDA: String(r.CODMEDIDA || ''),
                    CANTIDAD: Number(r.CANTIDAD) || 0,
                    EQUIVALE: Number(r.EQUIVALE) || 0,
                    TOTALUNIDADES: Number(r.TOTALUNIDADES) || 0,
                    COSTO: Number(r.COSTO) || 0,
                    PRECIO: Number(r.PRECIO) || 0,
                    TOTALCOSTO: Number(r.TOTALCOSTO) || 0,
                    DESCUENTO: Number(r.DESCUENTO) || 0,
                    TOTALPRECIO: Number(r.TOTALPRECIO) || 0,
                    EXENTO: Number(r.EXENTO) || 0,
                    TIPOPROD: String(r.TIPOPROD || ''),
                    TIPOPRECIO: String(r.TIPOPRECIO || ''),
                    EXISTENCIA: Number(r.EXISTENCIA) || 0,
                    BONO: Number(r.BONO) || 0,
                    CODOFERTA: Number(r.CODOFERTA) || 0,
                }));
                if (!productosLimpios.length) {
                    F.AvisoError('No hay productos agregados');
                    pedido_set_enviar_estado(false);
                    return;
                }
                axios.post('/pos/insertventa_factura', {
                    jsondocproductos:JSON.stringify(productosLimpios),
                    sucursal:GlobalEmpnit,
                    coddoc:coddoc,
                    correlativo: correlativoDoc,
                    anio:anio,
                    mes:mes,
                    fecha:fecha,
                    fechaentrega:fecha,
                    formaentrega:cmbTipoEntrega,
                    codbodega:codbodega,
                    codcaja: 0, //cmbCaja.value,
                    codcliente: codcliente, //x
                    nomclie:ClienteNombre,
                    totalcosto:GlobalTotalCostoDocumento,
                    totalprecio:GlobalTotalDocumento,
                    totaldescuento:GlobalTotalDescuento,
                    nitclie:nit,
                    dirclie:dirclie,
                    obs:obs,
                    direntrega:direntrega,
                    usuario:GlobalUsuario,
                    codven: GlobalCodUsuario, //cmbVendedor.value,
                    lat:latdoc,
                    long:longdoc,
                    hora:hora,
                    tipo_pago:tipo_pago,
                    tipo_doc:tipo_doc,
                    entrega_contacto:entrega_contacto,
                    entrega_telefono:entrega_telefono,
                    entrega_direccion:entrega_direccion,
                    entrega_referencia:entrega_referencia,
                    entrega_lat:entrega_lat,
                    entrega_long:entrega_long,
                    iva:GlobalConfigIVA
                })
                .then((response) => {
                    const data = response.data;
                    if (data=='error'){
                        F.AvisoError('No se pudo guardar');
                        pedido_set_enviar_estado(false);
                    }else{
                        F.Aviso('Generado Exitosamente !!!')
                        pedido_set_enviar_estado(false);
                        deleteTempVenta_pos(GlobalUsuario);
                        fcnNuevoPedido();
                    }
                }, (error) => {
                    console.log(error);
                    F.AvisoError('No se pudo guardar');
                    pedido_set_enviar_estado(false);
                });        
            })
            .catch((error)=>{
                console.log(error);
                F.AvisoError('No se pudo guardar');
                pedido_set_enviar_estado(false);
            })
    

    })
    .catch(()=>{
        pedidos_el('txtCorrelativo').value = '0';
        F.AvisoError('No se pudo obtener el correlativo del documento... intentelo de nuevo');
        pedido_set_enviar_estado(false);
    })





            
};



function fcnNuevoPedido(){
  
        GlobalTotalDocumento =0;
        GlobalTotalDescuento =0;
        GlobalTotalCostoDocumento=0;
        
        
        pedidos_el('txtObs').value = '';
        
        pedidos_el('inlineRadio1').checked = true;

        pedidos_el('txtPosCobroNit').value = 'CF';
        pedidos_el('txtPosCobroNitclie').value = 0;
        pedidos_el('txtPosCobroNombre').value = 'CONSUMIDOR FINAL';
        pedidos_el('txtPosCobroDireccion').value = 'CIUDAD';
       
        //pedidos_el('btnPosDocumentoAtras').click();


        get_tbl_pedido();

        let cmbCoddoc = pedidos_el('cmbCoddoc');
        get_correlativo(cmbCoddoc.value)
        .then((correlativo)=>{pedidos_el('txtCorrelativo').value = correlativo})
        .catch((correlativo)=>{pedidos_el('txtCorrelativo').value = correlativo})
    
        pedidos_el('ped-tab-uno').click();

};


//---------------------------
//editar pedido
//---------------------------
function tbl_lista_documentos(){

    let tipo = pedidos_el('cmbTipoDoc').value;
    let fecha = F.devuelveFecha('txtFechaDoc');

    let container = pedidos_el('tblDocumentos');
    container.innerHTML = GlobalLoader;
    

    let coddoc = pedidos_el('cmbCoddoc').value;
  
   
    let tableheader = `<table class="table table-responsive table-hover table-striped table-bordered h-full">
                        <thead class="bg-base text-white">
                            <tr>
                                <td>HORA</td>
                                <td>DOCUMENTO</td>
                                <td>CLIENTE</td>
                                <td>IMPORTE</td>
                                <td>ST</td>
                                <td>CERTIFICACION</td>
                                <td></td>
                                <td></td>
                            </tr>
                        </thead>
                        <tbody id="tblListaPedidos">`;
    let tablefoooter ='</tbody></table>';

    let strdata = '';
    let totalpedidos = 0;
    
    axios.post('/pos/lista_documentos_temporales', {
        sucursal: GlobalEmpnit,
        tipo:tipo,
        fecha:fecha,
        coddoc:coddoc   
    })
    .then((response) => {
        const data = response.data.recordset;
        let total =0;
        data.map((rows)=>{
                let strClassAnulado = ''; if(rows.ST.toString()=='A'){strClassAnulado='text-danger'};
                let idBtnDownload = `btnDownload${rows.CODDOC + '-' + rows.CORRELATIVO}`
                let idBtnAnular = `btnAnular${rows.CODDOC + '-' + rows.CORRELATIVO}`
                total = total + Number(rows.TOTALPRECIO);
                totalpedidos = totalpedidos + 1;
                strdata = strdata + `
                        <tr>
                            <td>${rows.HORA}</td>
                            <td>
                                <b class="text-danger">${rows.CODDOC + '-' + rows.CORRELATIVO}</b>
                            </td>
                            <td>${rows.NOMCLIE}</td>
                            <td class="${strClassAnulado}"><b>${F.setMoneda(rows.TOTALPRECIO,'Q')}</b></td>
                            <td class="negrita ${strClassAnulado}">${rows.ST}</td>
                            <td>${rows.FEL_UUDI}</td>
                            <td>
                                <button class="btn btn-circle btn-verde btn-md hand shadow" id="${idBtnDownload}" onclick="get_pdf('${rows.CODDOC}','${rows.CORRELATIVO}','${idBtnDownload}')">
                                    <i class="fal fa-download"></i>
                                </button>
                            </td>
                            <td>
                                <button class="btn btn-circle btn-danger btn-md hand shadow" id="${idBtnAnular}" onclick="anular_factura('${rows.CODDOC}','${rows.CORRELATIVO}','${rows.ST}','${idBtnAnular}')">
                                    <i class="fal fa-sync"></i>
                                </button>
                            </td>
                        </tr>`
        })
        container.innerHTML = tableheader + strdata + tablefoooter;
    }, (error) => {
        F.AvisoError('Error en la solicitud');
        strdata = '';
        container.innerHTML = '';
    });
    


};

function get_pdf(coddoc, correlativo, idbtn){

    let btn = pedidos_el(idbtn);
    
    btn.innerHTML = '<i class="fal fa-download fa-spin"></i>';
    btn.disabled = true;

    axios.post('/pdf',{
        sucursal:GlobalEmpnit,
        coddoc:coddoc,
        correlativo:correlativo
     })
     .then((response) => {
        let base = response.data;
        base = base.replace('data:application/pdf;base64,','');
        var link = document.createElement('a');
        link.innerHTML = 'Download PDF file';
        link.download ='DOCUMENTO_' + coddoc.toString() + correlativo.toString() + '.pdf';
        link.href = 'data:application/octet-stream;base64,' + base;
        //document.body.appendChild(link);
        link.click();
        link.remove();
        //desbloquea el botón para que deje de dar vueltas
        btn.innerHTML = '<i class="fal fa-download"></i>';
        btn.disabled = false;
        
     }, (error) => {
        console.log(error);
        
        btn.innerHTML = '<i class="fal fa-download"></i>';
        btn.disabled = false;

        F.AvisoError('No se logró crear el pdf')
     });     

};

function cargarPedidoEdicion(codclie,nit,nombre,direccion,coddoc,correlativo){

    $("#modal_lista_documentos").modal('hide');

    F.Confirmacion('¿Está seguro que desea EDITAR este documento, no se podrá deshacer lo que haga?')
    .then((value)=>{
        if(value==true){
            F.solicitarClave()
                    .then((clave)=>{
                        if(clave==GlobalPassUsuario){
        
                            F.showToast('Cargando Documento....');
    
                            pedidos_el('txtPosCobroNit').value = nit;
                            pedidos_el('txtPosCobroNitclie').value = codclie;
                            pedidos_el('txtPosCobroNombre').value = nombre;
                            pedidos_el('txtPosCobroDireccion').value = direccion;
                        
                                                    
                            deleteTempVenta_pos(GlobalUsuario)
                            .then(()=>{

                                //descarga el pedido y lo inserta en el indexed
                                loadDetallePedido(coddoc,correlativo)
                                .then(()=>{
                                    
                                    F.showToast('Documento cargado...');
                                    get_tbl_pedido();


                                    //ACTUALIZO EL DOC_ESTATUS=A PARA QUE YA NO SE PUEDA FACTURAR Y NO LO ELIMINO
                                    anular_pedido(coddoc,correlativo)
                                    .then(()=>{    
                                        F.showToast('Documento anterior eliminado con éxito!!');
                                    })
                                    .catch(()=>{
                                        F.AvisoError('No se pudo eliminar el pedido anterior');
                                    })

    
                                })
                                .catch((error)=>{
                                    F.AvisoError('No se pudo cargar el pedido. Error: ' + error);
                                })
                            })
                            .catch(()=>{
                                F.AvisoError('No se pudo limpiar el pedido')
                            })
                        }
                    })
        }
    })

};

//SELECCIONA EL DETALLE DEL PEDIDO Y LO CARGA
function loadDetallePedido(coddoc,correlativo){
    
    return new Promise((resolve,reject)=>{
        axios.post('/ventas/loadpedido_edicion', {
            sucursal:GlobalEmpnit,
            coddoc: coddoc,
            correlativo: correlativo,
            usuario:GlobalUsuario
        })
        .then((response) => {
            const data = response.data;
           data.recordset.map((rows)=>{
                insertTempVentasPOS(rows);
           })
            resolve();
        }, (error) => {
            //F.AvisoError('Error en la solicitud');
            reject('Error de solicitud');
        });

    })
    
    
};



//---------------------------
//editar pedido
//---------------------------



//OPCIONES DEL DOCUMENTO
function anular_factura(coddoc,correlativo,status,idbtn){


    F.Confirmacion("¿Está seguro que desea ANULAR/DESANULAR este documento?")
    
    .then((value)=>{
        if(value==true){

            GF.get_anulacion_documento(coddoc,correlativo,status)
            .then(()=>{
                F.Aviso('Documento anulado exitosamente!!');
                socket.emit('ANULACION',`Se ha anulado el documento: ${coddoc}-${correlativo} en la sede ${GlobalEmpnit}`);
                tbl_lista_documentos();
            })
            .catch(()=>{
                F.AvisoError('No se pudo anular')
            })

        }
    })
   

};
