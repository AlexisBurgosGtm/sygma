let botones_menu = {
    menu_principal: ()=>{
        return `
        <div class="sygma-nav-brand hidden-nav-function-minify">
            <div class="sygma-nav-brand__logo">
                <img src="./favicon.png" alt="SYGMA" width="34" height="34">
            </div>
            <div class="sygma-nav-brand__text">
                <span class="sygma-nav-brand__title">SYGMA</span>
                <span class="sygma-nav-brand__sub">Menú general</span>
            </div>
        </div>
        <ul id="js-nav-menu" class="nav-menu sygma-nav-menu">
                            <li>
                                <a href="#" class="text-base" onclick="Navegar.inicio();" data-filter-tags="application intel inicio home">
                                    <i class="fal fa-home"></i>
                                    <span class="nav-link-text" data-i18n="nav.application_intel">INICIO</span>
                                </a>
                            </li>

                            
                             <li>
                                <a title="Application Intel" data-filter-tags="application intel">
                                    <i class="fal fa-chart-pie"></i>
                                    <span class="nav-link-text" data-i18n="nav.application_intel">OPERACIONES</span>
                                </a>
                                
                                <ul>
                                   
                                    <li>
                                        <a title="Facturación" data-filter-tags="application intel introduction facturacion ventas" href="#" onclick="Menu.pos()">
                                            <span class="nav-link-text" data-i18n="nav.application_intel_introduction">FACTURACION</span>
                                        </a>
                                    </li>  
                                    
                                    <li>
                                        <a title="Introduction" data-filter-tags="application intel introduction" href="#" onclick="Menu.devoluciones_clientes()">
                                            <span class="nav-link-text" data-i18n="nav.application_intel_introduction">NOTAS DE CREDITO CLIENTES</span>
                                        </a>
                                    </li>

                                    <li>
                                        <a title="Compras" data-filter-tags="application intel introduction compras" href="#" onclick="Menu.compras2()">
                                            <span class="nav-link-text" data-i18n="nav.application_intel_introduction">COMPRAS</span>
                                        </a>
                                    </li>        
                                    
                                    <li>
                                        <a title="Introduction" data-filter-tags="application intel introduction notas credito proveedores" href="#" onclick="Menu.devoluciones_proveedores()">
                                            <span class="nav-link-text" data-i18n="nav.application_intel_introduction">NOTAS DE CREDITO PROVEEDORES</span>
                                        </a>
                                    </li>

                                    <li>
                                        <a href="#" title="Layout Options" data-filter-tags="theme settings layout options" onclick="Menu.bodega_movinv('ENT')">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_layout_options">ENTRADAS INVENTARIO</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#" title="Skin Options" data-filter-tags="theme settings skin options" onclick="Menu.bodega_movinv('SAL')">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_skin_options">SALIDAS INVENTARIO</span>
                                        </a>
                                    </li>                                   
                                    
                                </ul>
                            </li>

                            <li>
                                <a title="Cuentas CXC CXP" data-filter-tags="cuentas cxc cxp cobrar pagar credito saldo">
                                    <i class="fal fa-dollar-sign"></i>
                                    <span class="nav-link-text" data-i18n="nav.application_intel">CUENTAS CXC CXP</span>
                                </a>
                                <ul>
                                    <li>
                                        <a title="Cuentas por Cobrar" data-filter-tags="cuentas por cobrar cxc credito saldo" href="#" onclick="Menu.cuentas_por_cobrar()">
                                            <span class="nav-link-text" data-i18n="nav.application_intel_introduction">CUENTAS POR COBRAR</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="Cuentas por Pagar" data-filter-tags="cuentas por pagar cxp" href="#" onclick="Menu.cuentas_por_pagar()">
                                            <span class="nav-link-text" data-i18n="nav.application_intel_introduction">CUENTAS POR PAGAR</span>
                                        </a>
                                    </li>
                                </ul>
                            </li>
                            
                            <li>
                                <a title="Application Intel" data-filter-tags="application intel">
                                    <i class="fal fa-warehouse"></i>
                                    <span class="nav-link-text" data-i18n="nav.application_intel">INVENTARIOS</span>
                                </a>
                                <ul>

                                    <li>
                                        <a title="Analytics Dashboard" data-filter-tags="application intel analytics dashboard" href="#" onclick="Menu.bodega_surtido()">
                                            <span class="nav-link-text" data-i18n="nav.application_intel_analytics_dashboard">RELLENO A SUCURSALES</span>
                                        </a>
                                    </li>

                                    <li>
                                        <a title="How it works" data-filter-tags="theme settings how it works" href="#" onclick="Menu.productos()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_how_it_works">PRODUCTOS Y PRECIOS</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="Gestión de ofertas" data-filter-tags="inventarios gestion ofertas clasificacion" href="#" onclick="Menu.gestion_ofertas()">
                                            <span class="nav-link-text">GESTION DE OFERTAS</span>
                                        </a>
                                    </li>
                                 
                                    <li>
                                        <a title="Introduction" data-filter-tags="application intel introduction" href="#" onclick="Menu.compras_gestion_minmax()">
                                            <span class="nav-link-text" data-i18n="nav.application_intel_introduction">MINIMOS Y MAXIMOS</span>
                                        </a>
                                    </li>

                                    <li>
                                        <a title="Introduction" data-filter-tags="application intel introduction" href="#" onclick="Menu.bodega_inv_fisico()">
                                            <span class="nav-link-text" data-i18n="nav.application_intel_introduction">INVENTARIO FISICO</span>
                                        </a>
                                    </li>
                                     <li>
                                        <a title="Introduction" data-filter-tags="application intel introduction" href="#" onclick="Menu.bodega_inv_retroactivo()">
                                            <span class="nav-link-text" data-i18n="nav.application_intel_introduction">INVENTARIO RETROACTIVO</span>
                                        </a>
                                    </li>
                                    
                                    <li>
                                        <a title="Introduction" data-filter-tags="application intel introduction" href="#" onclick="Menu.bodega_lista_precios()">
                                            <span class="nav-link-text" data-i18n="nav.application_intel_introduction">LISTA DE PRECIOS</span>
                                        </a>
                                    </li>
                                                                       
                                    
                                </ul>
                            </li>

                           
                            <li>
                                <a title="Theme Settings" data-filter-tags="theme settings">
                                    <i class="fal fa-chart-pie"></i>
                                    <span class="nav-link-text" data-i18n="nav.theme_settings">OBJETIVOS / REPORTES</span>
                                </a>
                                <ul>
                                    <li>
                                        <a title="Layout Options" data-filter-tags="theme settings layout options" href="#" onclick="Menu.objetivos()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_layout_options">GESTION DE OBJETIVOS</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="Concursos" data-filter-tags="theme settings concursos objetivos" href="#" onclick="Menu.objetivos_concursos()">
                                            <span class="nav-link-text">CONCURSOS</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="How it works" data-filter-tags="theme settings how it works" href="#" onclick="Menu.objetivos_bi()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_how_it_works">LOGRO DE OBJETIVOS</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="How it works" data-filter-tags="theme settings how it works" href="#" onclick="Menu.objetivos_goles()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_how_it_works">GOLES P&G</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="How it works" data-filter-tags="theme settings how it works" href="#" onclick="Menu.objetivos_cobertura()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_how_it_works">COBERTURA CLIENTES</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="How it works" data-filter-tags="theme settings how it works" href="#" onclick="Menu.objetivos_logro_procter()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_how_it_works">LOGRO P&G</span>
                                        </a>
                                    </li>
                                     <li>
                                        <a title="How it works" data-filter-tags="theme settings how it works" href="#" onclick="Menu.empleados_gps()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_how_it_works">UBICACIONES EMPLEADOS (GPS)</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="How it works" data-filter-tags="theme settings how it works" href="#" onclick="Menu.objetivos_visitas_gps()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_how_it_works">VISITAS VENDEDORES GPS</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="How it works" data-filter-tags="theme settings how it works mercaderistas visitas" href="#" onclick="Menu.objetivos_mercaderistas()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_how_it_works">VISITAS MERCADERISTAS</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="How it works" data-filter-tags="theme settings how it works" href="#" onclick="Menu.objetivos_cobertura_municipios()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_how_it_works">COBERTURA MUNICIPIOS</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="Layout Options" data-filter-tags="theme settings layout options" href="#" onclick="Menu.report_ventas_vendedor()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_layout_options">VENTAS VENDEDOR</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="Layout Options" data-filter-tags="theme settings layout options" href="#" onclick="Menu.report_ventas_marcas()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_layout_options">VENTAS POR MARCAS</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="Reporte de compras" data-filter-tags="reportes compras docproductos" href="#" onclick="Menu.reporte_compras()">
                                            <span class="nav-link-text">REPORTE DE COMPRAS</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="Reporte de ofertas" data-filter-tags="reportes ofertas docproductos" href="#" onclick="Menu.reporte_ofertas()">
                                            <span class="nav-link-text">REPORTES DE OFERTAS</span>
                                        </a>
                                    </li>
                                </ul>
                            </li>
                            <li>
                                <a title="Theme Settings" data-filter-tags="theme settings calculos cargas">
                                    <i class="fal fa-calculator"></i>
                                    <span class="nav-link-text" data-i18n="nav.theme_settings">CÁLCULOS</span>
                                </a>
                                <ul>
                                    <li>
                                        <a title="Layout Options" data-filter-tags="theme settings layout options calculos cargas del mes" href="#" onclick="Menu.calculos_cargas_mes()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_layout_options">CARGAS DEL MES</span>
                                        </a>
                                    </li>
                                </ul>
                            </li>
                            <li>
                                <a title="Theme Settings" data-filter-tags="theme settings">
                                    <i class="fal fa-folder-open"></i>
                                    <span class="nav-link-text" data-i18n="nav.theme_settings">ARCHIVO</span>
                                </a>
                                <ul>
                                    <li>
                                        <a title="How it works" data-filter-tags="theme settings how it works" href="#" onclick="Menu.documentos()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_how_it_works">DOCUMENTOS</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="Boletín informativo" data-filter-tags="archivo boletin avisos notificaciones" href="#" onclick="Menu.boletin()">
                                            <span class="nav-link-text">BOLETIN INFORMATIVO</span>
                                        </a>
                                    </li>
                                     <li>
                                        <a title="Layout Options" data-filter-tags="theme settings layout options" href="#" onclick="Menu.ventas_visitas()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_layout_options">CLIENTES NO VISITADOS</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="Layout Options" data-filter-tags="theme settings layout options" href="#" onclick="Menu.reporte_bonificaciones()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_layout_options">REPORTE DE BONIFICACIONES ENTREGADAS</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#" title="Skin Options" data-filter-tags="theme settings skin options" onclick="Menu.pendiente()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_skin_options">DOCUMENTOS ELIMINADOS</span>
                                        </a>
                                    </li>
                                    
                                </ul>
                            </li>

                            <li>
                                <a title="Contabilidad" data-filter-tags="contabilidad facturacion electronica fel">
                                    <i class="fal fa-balance-scale"></i>
                                    <span class="nav-link-text">CONTABILIDAD</span>
                                </a>
                                <ul>
                                    <li>
                                        <a title="Facturación electrónica" data-filter-tags="contabilidad facturacion electronica fel" href="#" onclick="Menu.facturacion_electronica()">
                                            <span class="nav-link-text">FACTURACION ELECTRONICA</span>
                                        </a>
                                    </li>
                                </ul>
                            </li>
        
                            <li>
                                <a title="Theme Settings" data-filter-tags="theme settings">
                                    <i class="fal fa-expand"></i>
                                    <span class="nav-link-text" data-i18n="nav.theme_settings">MANTENIMIENTOS</span>
                                </a>
                                <ul>
                                    <li>
                                        <a title="Skin Options" data-filter-tags="theme settings skin options" href="#" onclick="Menu.mantenimiento_generales()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_skin_options">CLASIFICACIONES GENERALES</span>
                                        </a>
                                    </li>
                                    
                                    <li>
                                        <a title="How it works" data-filter-tags="theme settings how it works" href="#" onclick="Menu.clientes()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_how_it_works">CLIENTES (CENSO)</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="How it works" data-filter-tags="theme settings how it works" href="#" onclick="Menu.clientes_rutas()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_how_it_works">RUTAS CLIENTES</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="How it works" data-filter-tags="theme settings how it works" href="#" onclick="Menu.municipios_departamentos()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_how_it_works">MUNICIPIOS/DEPARTAMENTOS</span>
                                        </a>
                                    </li>
                                     <li>
                                        <a title="Layout Options" data-filter-tags="theme settings layout options" href="#" onclick="Menu.empleados()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_layout_options">EMPLEADOS</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="Layout Options" data-filter-tags="theme settings layout options" href="#" onclick="Menu.proveedores()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_layout_options">PROVEEDORES</span>
                                        </a>
                                    </li>
                                    

                                    <li>
                                        <a title="Skin Options" data-filter-tags="theme settings skin options" href="#" onclick="Menu.medidas()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_skin_options">MEDIDAS</span>
                                        </a>
                                    </li>
                                   
                                </ul>
                            </li>

                            <li>
                                <a title="Theme Settings" data-filter-tags="theme settings">
                                    <i class="fal fa-cog"></i>
                                    <span class="nav-link-text" data-i18n="nav.theme_settings">CONFIGURACIONES</span>
                                </a>
                                <ul>
                                    <li>
                                        <a title="Configuraciones generales" data-filter-tags="theme settings how it works" href="#" onclick="Menu.config_general()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_how_it_works">CONFIGURACIONES GENERALES</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="Bitácora de eliminaciones" data-filter-tags="bitacora eliminaciones auditoria" href="#" onclick="Menu.config_bitacora()">
                                            <span class="nav-link-text">BITÁCORA</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="Skin Options" data-filter-tags="theme settings skin options" href="#" onclick="Menu.config_tipodocumentos()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_skin_options">TIPO DE DOCUMENTOS</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a title="Skin Options" data-filter-tags="theme settings skin options" href="#" onclick="Menu.empresas()">
                                            <span class="nav-link-text" data-i18n="nav.theme_settings_skin_options">EMPRESAS</span>
                                        </a>
                                    </li>
                                    
                                </ul>
                            </li>
                            
        </ul>
                
        `
    },
    menu_general_digitador: () => botones_menu.menu_principal(),
    /** @deprecated usar menu_general_digitador */
    inicio_digitador: () => botones_menu.menu_general_digitador(),
    inicio_gerente: () => botones_menu.menu_principal(),
    inicio_vendedor: () => {
        return `
        <ul id="js-nav-menu_vendedor" class="nav-menu">
            <li>
                <a href="#" class="text-base" data-filter-tags="application intel" onclick="Navegar.inicio();">
                    <i class="fal fa-home"></i>
                    <span class="nav-link-text" data-i18n="nav.application_intel">INICIO</span>
                </a>
            </li>
            <li>
                <a href="#" class="text-base" data-filter-tags="application intel" onclick="Menu.ventas_pedidos()">
                    <i class="fal fa-shopping-cart"></i>
                    <span class="nav-link-text" data-i18n="nav.application_intel">PEDIDOS</span>
                </a>
            </li>
            <li>
                <a href="#" class="text-base" data-filter-tags="application intel" onclick="Menu.ventas_censo()">
                    <i class="fal fa-users"></i>
                    <span class="nav-link-text" data-i18n="nav.application_intel">CENSO</span>
                </a>
            </li>
        </ul>
        `;
    },
    inicio_vendedor_comodin: () => {
        return `
        <ul id="js-nav-menu_vendedor" class="nav-menu">
            <li>
                <a href="#" class="text-base" data-filter-tags="application intel" onclick="Navegar.inicio();">
                    <i class="fal fa-home"></i>
                    <span class="nav-link-text" data-i18n="nav.application_intel">INICIO</span>
                </a>
            </li>
            <li>
                <a href="#" class="text-base" data-filter-tags="application intel" onclick="Menu.ventas_pedidos_comodin()">
                    <i class="fal fa-shopping-cart"></i>
                    <span class="nav-link-text" data-i18n="nav.application_intel">PEDIDOS 2</span>
                </a>
            </li>
            <li>
                <a href="#" class="text-base" data-filter-tags="application intel" onclick="Menu.ventas_censo()">
                    <i class="fal fa-users"></i>
                    <span class="nav-link-text" data-i18n="nav.application_intel">CENSO</span>
                </a>
            </li>
        </ul>
        `;
    },
}
