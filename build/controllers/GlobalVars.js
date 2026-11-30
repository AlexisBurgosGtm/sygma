
// &nbsp
  
let map; //mapa de leaflet


let GlobalUrlCalls = '';
let GlobalUrlServicioLocal = 'http://192.168.1.16:8080'
let GlobalUrlPrinter = 'http://192.168.0.250:9000'
let TOKEN = '';
let GlobalEmpnitBodega = '';


let GlobalEmpnit ='';
let GlobalNomEmpresa = '';
let Global_latitud_empresa = 0;
let Global_longitud_empresa = 0;

let selected_latitud = 0;
let selected_longitud = 0;

let selected_codigo = 0;

let GlobalUsuario = '';
let GlobalPass = '';
let GlobalNivelUsuario = 0;
let GlobalCodUsuario = 0;
/** Super usuario anclado en código (no figura en listas). */
let GlobalSuperUsuario = false;
let GlobalSuperKey = '';
/** CODRUTA del vendedor en RUTAS_CLIENTES (CODEMP = GlobalCodUsuario). */
let GlobalCodRutaCliente = 0;
/** CODRUTA del mercaderista en RUTAS_MERCADERISTAS (CODEMP = GlobalCodUsuario). */
let GlobalCodRutaMercaderista = 0;

function cargar_ruta_vendedor_sesion() {
    GlobalCodRutaCliente = 0;
    if (!GlobalCodUsuario || !GlobalEmpnit) return Promise.resolve(0);

    return axios.post('/clientes/ruta_por_empleado', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        codemp: GlobalCodUsuario,
    }).then((res) => {
        if (res.status.toString() === '200' && res.data && res.data.toString() !== 'error') {
            const row = (res.data.recordset || [])[0];
            GlobalCodRutaCliente = Number(row && row.CODRUTA) || 0;
        }
        return GlobalCodRutaCliente;
    }).catch(() => {
        GlobalCodRutaCliente = 0;
        return 0;
    });
}

function cargar_ruta_mercaderista_sesion() {
    GlobalCodRutaMercaderista = 0;
    if (!GlobalCodUsuario || !GlobalEmpnit) return Promise.resolve(0);

    return axios.post('/clientes/ruta_mercaderista_por_empleado', {
        token: TOKEN,
        sucursal: GlobalEmpnit,
        codemp: GlobalCodUsuario,
    }).then((res) => {
        if (res.status.toString() === '200' && res.data && res.data.toString() !== 'error') {
            const row = (res.data.recordset || [])[0];
            GlobalCodRutaMercaderista = Number(row && row.CODRUTA) || 0;
        }
        return GlobalCodRutaMercaderista;
    }).catch(() => {
        GlobalCodRutaMercaderista = 0;
        return 0;
    });
}

let GlobalBolEditando = false;
let GlobalSignoMoneda = 'Q'

/** Nombre oficial del reporte de productos consolidados por embarque (usar en todo el proyecto). */
let GlobalRptPicking = 'Picking';
let GlobalRptEstadoCuentaCliente = 'Estado de Cuenta de Cliente';
let GlobalRptEstadoCuentaProveedor = 'Estado de Cuenta de Proveedor';

let data_config_general = [];
/** Filas de SETTINGS (OPCION/VALOR) cargadas al iniciar sesión. */
let data_settings = [];
let data_settings_map = {};
//0 = 1) permite venta sin existencia (sino)
//
//
//
//
//
//

let data_empresa_config = [];
let data_usuario_config = [];
/** Mapa EMPNIT -> OBJETIVO_SKUS (cargado al iniciar sesión). */
let GlobalObjetivoSkus = {};
/** Mapa EMPNIT -> SI/NO: botón reasignar cliente en pedido vendedor (default SI si no existe). */
let GlobalSettingsEmpresaReasign = {};

/**
 * Proceso de inventario activo en lecturas de UI.
 * STOCK1 = view_invsaldo (actual)
 * STOCK2 = INV_STOCK materializado (paralelo)
 */
let GlobalStockProceso = 'STOCK1';

function settings_aplicar_globales() {
    data_settings_map = {};
    (data_settings || []).forEach((r) => {
        const k = String(r.OPCION || '').trim().toUpperCase();
        if (k) data_settings_map[k] = String(r.VALOR == null ? '' : r.VALOR);
    });
    const tipo = String(get_setting('TIPO DE STOCK A USAR EN REPORTES') || 'STOCK1').toUpperCase();
    GlobalStockProceso = (tipo === 'STOCK2') ? 'STOCK2' : 'STOCK1';
}

function get_setting(opcion, fallback) {
    const k = String(opcion || '').trim().toUpperCase();
    if (k && data_settings_map && Object.prototype.hasOwnProperty.call(data_settings_map, k)) {
        return data_settings_map[k];
    }
    const row = (data_settings || []).find((r) => String(r.OPCION || '').trim().toUpperCase() === k);
    if (row) return String(row.VALOR == null ? '' : row.VALOR);
    return fallback == null ? '' : fallback;
}

function set_setting_local(opcion, valor) {
    const k = String(opcion || '').trim();
    if (!k) return;
    const up = k.toUpperCase();
    let found = false;
    data_settings = (data_settings || []).map((r) => {
        if (String(r.OPCION || '').trim().toUpperCase() === up) {
            found = true;
            return { OPCION: r.OPCION, VALOR: String(valor == null ? '' : valor) };
        }
        return r;
    });
    if (!found) data_settings.push({ OPCION: k, VALOR: String(valor == null ? '' : valor) });
    settings_aplicar_globales();
}

function permite_inventario_negativo() {
    return String(get_setting('PERMITE INVENTARIO NEGATIVO', 'NO')).toUpperCase() === 'SI';
}

function permite_vista_pestanas() {
    return String(get_setting('PERMITE VISTA PESTAÑAS', 'NO')).toUpperCase() === 'SI';
}

/** SI = fotos del mercaderista directo a pCloud API; NO = proxy Render/WebDAV (default). */
function subida_fotos_directa_activa() {
    return String(get_setting('SUBIDA FOTOS DIRECTA/NORMAL', 'NO')).toUpperCase() === 'SI';
}

function settings_empresa_reasign_aplicar(rows) {
    GlobalSettingsEmpresaReasign = {};
    (rows || []).forEach((r) => {
        const key = String(r.EMPNIT || '').trim();
        if (!key) return;
        GlobalSettingsEmpresaReasign[key] = String(r.VALOR || 'SI').trim().toUpperCase() === 'NO' ? 'NO' : 'SI';
    });
}

function set_setting_empresa_reasign_local(empnit, valor) {
    const key = String(empnit || '').trim();
    if (!key) return;
    GlobalSettingsEmpresaReasign[key] = String(valor || 'SI').trim().toUpperCase() === 'NO' ? 'NO' : 'SI';
}

function vendedor_permite_reasignar_cliente(empnit) {
    const key = String(empnit != null ? empnit : (typeof GlobalEmpnit !== 'undefined' ? GlobalEmpnit : '')).trim();
    if (!key) return true;
    if (GlobalSettingsEmpresaReasign && Object.prototype.hasOwnProperty.call(GlobalSettingsEmpresaReasign, key)) {
        return GlobalSettingsEmpresaReasign[key] === 'SI';
    }
    return true;
}

function aplica_ofertas_vendedores() {
    // TEMP DEV: forzar ofertas en pedido vendedor sin tocar SETTINGS de producción.
    // Quitar este bloque cuando se habilite de forma permanente en configuración.
    try {
        const h = String(location && location.hostname ? location.hostname : '').toLowerCase();
        if (h === 'localhost' || h === '127.0.0.1' || h === '::1') return true;
    } catch (e) {}
    return String(get_setting('APLICA OFERTAS EN VENDEDORES', 'NO')).toUpperCase() === 'SI';
}

/**
 * Valida cantidad vs stock al agregar líneas a facturas/pedidos.
 * @param {number|string} cantidad - cantidad en la medida seleccionada
 * @param {number|string} equivale - factor a unidades base
 * @param {number|string} existencia - stock (base o en medida, según modo)
 * @param {'base'|'medida'} [modo='base'] - 'medida' si viene de F.get_existencia(); 'base' si es EXISTENCIA cruda
 * @param {boolean} [mostrarAviso=true]
 * @returns {boolean} true si se permite agregar
 */
function validar_cantidad_vs_existencia(cantidad, equivale, existencia, modo, mostrarAviso) {
    if (permite_inventario_negativo()) return true;

    var totalUnidades = Number(cantidad || 0) * Number(equivale || 1);
    var ex = Number(existencia || 0);
    var eq = Number(equivale || 1) || 1;
    var stockBase = (String(modo || 'base').toLowerCase() === 'medida') ? (ex * eq) : ex;

    if (totalUnidades > stockBase) {
        if (mostrarAviso !== false && typeof F !== 'undefined' && F.AvisoError) {
            F.AvisoError('Existencia menor a la cantidad pedida');
        }
        return false;
    }
    return true;
}

function cargar_objetivos_skus_sesion() {
    GlobalObjetivoSkus = {};
    return GF.get_data_empresas()
        .then((data) => {
            (data.recordset || []).forEach((r) => {
                GlobalObjetivoSkus[String(r.EMPNIT)] = Number(r.OBJETIVO_SKUS) || 0;
            });
            return GlobalObjetivoSkus;
        })
        .catch(() => {
            GlobalObjetivoSkus = {};
            return GlobalObjetivoSkus;
        });
}

function get_objetivo_skus(sucursal) {
    const key = String(sucursal || '');
    if (key && GlobalObjetivoSkus && Object.prototype.hasOwnProperty.call(GlobalObjetivoSkus, key)) {
        return Number(GlobalObjetivoSkus[key]) || 0;
    }
    if (typeof data_empresa_config !== 'undefined'
        && data_empresa_config
        && String(data_empresa_config.EMPNIT || '') === key) {
        return Number(data_empresa_config.OBJETIVO_SKUS) || 0;
    }
    return 0;
}

let tbl_etiquetas = [
    {valor:"BAJA",color:"bg-info"},
    {valor:"MEDIA",color:"bg-warning"},
    {valor:"ALTA",color:"bg-danger"},
]



let root = document.getElementById('root');
let rootErrores = document.getElementById('rootErrores');


let navmenu = document.getElementById('js-nav-menu');


//let GlobalLoader = special_loader_puntos_saltando; //`<b class="negrita text-base">Cargando... </b> ${special_loader_puntos}`;


let GlobalLoader = `
<div class="sygma-loader" role="status" aria-live="polite" aria-label="Cargando">
    <div class="sygma-loader__spinner">
        <span class="sygma-loader__dot"></span>
    </div>
    <span class="sygma-loader__label">Cargando</span>
</div>`
               
function get_button_loader(texto){
    let str = '';

    str = `${texto}<div>
                <div class="spinner-border text-base" role="status"><span class="sr-only">Loading...</span></div>
                <div class="spinner-grow text-base" role="status"><span class="sr-only">Loading...</span></div>
                <div class="spinner-grow text-base" role="status"><span class="sr-only">Loading...</span></div>
            </div>`


    return str;

}


// VARIABLES
let GlobalSelected_empnit = '';

let GlobalSelected_codmedida = '';
let GlobalSelected_Codprod = '';
let GlobalSelected_Desprod = '';
let GlobalSelected_Desprod2 = '';
let GlobalSelected_Costo = 0;
let GlobalSelected_Status = '';

let Selected_exento =0; 
let Selected_tipoprod = '';
let Selected_existencia = 0;
let Selected_bono = 0;
let Selected_cantidad_original = 0;

/** Producto seleccionado en POS / pedidos (view_pos, view_pos2, bodega, etc.) */
let Selected_codprod = '';
let Selected_desprod = '';
let Selected_codmedida = '';
let Selected_equivale = 1;
let Selected_costo = 0;
let Selected_precio = 0;
let Selected_descuento = 0;
let Selected_id = 0;

let GlobalSelectedCodclie = 0;
let GlobalSelectedNomCliente = '';
let GlobalSelectedDirCliente = '';
let selected_cod_cliente = 0;
let GlobalSelectedNoOrden = 0;
let GlobalSelectedCodEquipo = 0;
let GlobalConfigIVA = 1.12;

let GlobalCodBodega  = 0;


let GlobalTotalDocumento = 0;
let GlobalTotalCostoDocumento = 0;
let GlobalTotalDescuento = 0;
let GlobalTotalItems = 0;

let Selected_coddoc_env = '';
let Selected_coddoc_cot = '';

let selected_coddoc = '';
let selected_correlativo = 0;


let selected_ped_coddoc = '';
let selected_ped_correlativo = '';
let selected_ped_codembarque = '';
let selected_codembarque = '';


let Selected_desprod2 = '';

let selected_id_element = '';


let selected_universo_clientes_sucursal = 0;

let selected_tab = '';


function getRandomColor() {
    var letters = '0123456789ABCDEF'.split('');
    var color = '#';
    for (var i = 0; i < 6; i++ ) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
};



let global_var_total_costo = 0;
let global_var_total_precio = 0;
let global_var_dias_objetivo = 0;




function get_color_logro(porcentaje){

    let strClass = '';

    let f = new Date();
    let diastranscurridos = Number(f.getDate());
    let diasmes = global_var_dias_objetivo;

    let porcentaje_diario = (Number(porcentaje) / Number(diastranscurridos));
    
  
    let proyeccion = (Number(diasmes)*Number(porcentaje_diario));

         
    if(Number(proyeccion)>=100){
        //console.log('verde');
        strClass = 'bg-logrado';
    }
    if(Number(proyeccion)>= 80 && Number(proyeccion) < 100){
        //console.log('amarillo');
        strClass='bg-falta';
    }
    if(Number(proyeccion)<90){
        //console.log('rojo');
        strClass = 'bg-nologrado';
    }
    

    return strClass;
    

};
function get_color_logro_pg(porcentaje,laborales,actuales){

    let strClass = '';

    let f = new Date();
    let diastranscurridos = actuales; //Number(f.getDate());
    let diasmes = laborales; //global_var_dias_objetivo;

    let porcentaje_diario = (Number(porcentaje) / Number(diastranscurridos));
    
  
    let proyeccion = (Number(diasmes)*Number(porcentaje_diario));

         
    if(Number(proyeccion)>=100){
        //console.log('verde');
        strClass = 'bg-logrado';
    }
    if(Number(proyeccion)>= 80 && Number(proyeccion) < 100){
        //console.log('amarillo');
        strClass='bg-falta';
    }
    if(Number(proyeccion)<90){
        //console.log('rojo');
        strClass = 'bg-nologrado';
    }
    

    return strClass;
    

};