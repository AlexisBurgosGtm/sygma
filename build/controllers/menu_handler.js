let Menu = {
    verify:()=>{
        if(Number(GlobalNivelUsuario)==0){return false;}
        if(typeof Navegar !== 'undefined' && Navegar.mostrarMenu){
            Navegar.mostrarMenu();
        }
        return true;
    },
    pendiente:()=>{
        
        if(Number(GlobalNivelUsuario)==0){return false;}
        
        F.AvisoError("Funci├│n no disponible");

        return true;
        
    },
    salidaMenu:()=>{
        $("#modal_menu").modal('hide');
    },
    inicio_admin:()=>{         
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/menu/menu.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    inicio_compras:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/menu/inicio_compras_cxc.js','root')
            .then(()=> F.loadScript('../views/menu/inicio_compras.js','root'))
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    inicio_compras_requisiones:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/menu/inicio_compras_requisiones.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    config_tipodocumentos:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/config_tipodocumentos/config_tipodocumentos.js','root')
            .then(async()=>{

                F.loadClass('../models/classTipodocumentos.js','root')
                .then(async()=>{

                    initView();

                  
                   
                })
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    config_general:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/config/view_config.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    config_bitacora:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/config/view_bitacora.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    productos:()=>{
        
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/compras_productos/view_productos.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
        
    },
    pos:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/ventas_pos/fac2_pos.js','root')
            .then(()=> F.loadScript('../views/ventas_pos/view_facturacion2.js','root'))
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    compras:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/compras/view_compras.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    compras2:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/compras/compras2_pos.js','root')
            .then(()=> F.loadScript('../views/compras/view_compras2.js','root'))
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    gestion_ofertas:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/inventarios_ofertas/view_gestion_ofertas.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    compras_requisiciones:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/compras_cotizaciones/view_compras_requisiciones.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    compras_orden:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/compras_cotizaciones/view_compras_orden.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    compras_gestion_precios:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/compras_gestion_precios/view_compras_precios.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    compras_gestion_bonos:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/compras_gestion_bonos/view_compras_bonos.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    compras_gestion_minmax:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/compras_gestion_minmax/view_compras_minmax.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    bodega_surtido:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bodega_surtido/view_bodega_surtido_sucursales.js','root')
            .then(async()=>{
                
                initView();
                  
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    bodega_surtido_traslado:(sucursal_destino)=>{
        if(Menu.verify()==true)
            {
                Menu.salidaMenu();
            F.loadScript('../views/bodega_surtido/view_traslados.js','root')
            .then(async()=>{
                
                initView('TSL',sucursal_destino);
                  
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    }, 
    bodega_traslados:(tipodoc)=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bodega_traslados/view_traslados.js','root')
            .then(async()=>{
                initView(tipodoc);
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    bodega_movinv:(tipodoc)=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bodega_movinv/movinv2_pos.js','root')
            .then(()=> F.loadScript('../views/bodega_movinv/view_movinv2.js','root'))
            .then(async()=>{
                initView(tipodoc);
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    bodega_inv_fisico:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bodega_inv_fisico/view_inv_fisico.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    bodega_inv_retroactivo:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bodega_inv_fisico/view_inv_retroactivo.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    bodega_lista_precios:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bodega_lista_precios/view_lista_precios.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    documentos:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/archivo_documentos/view_documentos.js','root')
            .then(async()=>{
                F.loadClass('../models/classTipodocumentos.js','root')
                .then(async()=>{

                    initView();
                   
                })
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    boletin:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/archivo_boletin/view_boletin.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    facturacion_electronica:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/contabilidad/view_facturacion_electronica.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    reporte_bonificaciones:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/archivo_reportes/view_reporte_bonificaciones.js','root')
            .then(async()=>{
                F.loadClass('../models/classTipodocumentos.js','root')
                .then(async()=>{

                    initView();
                   
                })
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    mantenimiento_generales:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/mant_clasificaciones_generales/view_mant_generales.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    clientes:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/mant_clientes/view_clientes.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        } 
    },
    clientes_rutas:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/mant_clientes/view_clientes_rutas.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        } 
    },
    municipios_departamentos:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/mant_mundeptos/view_mun_deptos.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        } 
    },
    empleados:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/mant_empleados/view_empleados.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        } 
    },
    empleados_gps:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/mant_empleados/view_empleados_gps.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        } 
    },
    proveedores:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/mant_proveedores/view_proveedores.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    empresas:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/mant_empresas/view_empresas.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    medidas:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/mant_medidas/view_medidas.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    bi_notificaciones:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/administracion/view_tablero_notificaciones.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    ventas_censo:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/ventas_censo/view_censo.js','root')
            .then(async()=>{
                    initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    ventas_pedidos:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/ventas_pedidos/view_pedidos.js','root')
            .then(async()=>{
                    initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    ventas_pedidos_comodin:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/ventas_pedidos/view_pedidos_comodin.js','root')
            .then(async()=>{
                    initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    ventas_visitas:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/ventas_visitas/view_visitas_ventas.js','root')
            .then(async()=>{
                    initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }
    },
    devoluciones_clientes:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/transacciones/view_devoluciones.js','root')
            .then(async()=>{
                    initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    devoluciones_proveedores:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/transacciones/view_devoluciones_proveedores.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    objetivos:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bi_objetivos/view_objetivos.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        } 
    },
    objetivos_concursos:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bi_objetivos/view_concursos.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    objetivos_bi:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bi_objetivos/view_bi_objetivos.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        } 
    },
    objetivos_goles:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bi_objetivos/view_objetivos_goles.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }   
    },
    objetivos_cobertura:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bi_objetivos/view_objetivo_cobertura.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }   
    },
    objetivos_logro_procter:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bi_objetivos/view_avance_procter_vendedor.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }   
    },
    objetivos_visitas_gps:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bi_objetivos/view_visitas_vendedores_gps.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }   
    },
    objetivos_mercaderistas:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bi_objetivos/view_mercaderistas_visitas.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    objetivos_cobertura_municipios:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bi_objetivos/view_cobertura_municipios_mapa.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }   
    },
    report_ventas_vendedor:()=>{
        
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bi_objetivos/view_rpt_ventas_vendedor.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }

    },
    report_ventas_marcas:()=>{
        
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bi_objetivos/view_rpt_ventas_marcas.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta secci├│n');
        }

    },
    reporte_compras:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/compras/view_reporte_compras.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    reporte_ofertas:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            F.loadScript('../views/bi_objetivos/view_reporte_ofertas.js','root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    calculos_cargas_mes:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            const url = '../views/bi_objetivos/view_calculos_cargas_mes.js?_=' + Date.now();
            F.loadScript(url,'root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    cuentas_por_cobrar:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            const url = '../views/cxc_cxp/view_cuentas_cobrar.js?_=' + Date.now();
            F.loadScript(url,'root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
    cuentas_por_pagar:()=>{
        if(Menu.verify()==true){
            Menu.salidaMenu();
            const url = '../views/cxc_cxp/view_cuentas_pagar.js?_=' + Date.now();
            F.loadScript(url,'root')
            .then(async()=>{
                initView();
            })
        }else{
            F.AvisoError('No tiene permitido entrar a esta sección');
        }
    },
}
