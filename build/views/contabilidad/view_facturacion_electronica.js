'use strict';

var fel_rows_all = [];
var fel_rows = [];
var fel_checked = {};

function fel_api_token() {
    if (typeof TOKEN !== 'undefined' && TOKEN != null && String(TOKEN).trim() !== '') {
        return TOKEN;
    }
    if (typeof GlobalEmpnit !== 'undefined' && GlobalEmpnit) {
        return GlobalEmpnit;
    }
    return '';
}

function fel_esc(s) {
    return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/"/g, '&quot;');
}

function fel_money(n) {
    const v = Number(n) || 0;
    return v.toLocaleString('es-GT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fel_fmt_fecha(val) {
    if (val == null || val === '') return '';
    if (val instanceof Date && !isNaN(val.getTime())) {
        const dd = String(val.getDate()).padStart(2, '0');
        const mm = String(val.getMonth() + 1).padStart(2, '0');
        const yy = val.getFullYear();
        return dd + '/' + mm + '/' + yy;
    }
    const s = String(val).trim();
    const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) return iso[3] + '/' + iso[2] + '/' + iso[1];
    const slash = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (slash) {
        return String(slash[1]).padStart(2, '0') + '/' + String(slash[2]).padStart(2, '0') + '/' + slash[3];
    }
  const d = new Date(s);
    if (!isNaN(d.getTime())) {
        return String(d.getDate()).padStart(2, '0') + '/'
            + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
    }
    return s.substring(0, 10);
}

function fel_facturadoBadge(val) {
    const isSi = String(val || '').trim().toUpperCase() === 'SI';
    const cls = isSi ? 'fel-badge fel-badge--si' : 'fel-badge fel-badge--no';
    return '<span class="' + cls + '">' + (isSi ? 'SI' : 'NO') + '</span>';
}

function fel_inyectarEstilos() {
    if (document.getElementById('fel-styles')) return;
    const style = document.createElement('style');
    style.id = 'fel-styles';
    style.textContent = `
        .fel-wrap { padding: 0.65rem 0.75rem 1.25rem; }
        .fel-panel {
            border: 1px solid rgba(15,23,42,.1);
            border-radius: 12px;
            background: #fff;
            box-shadow: 0 6px 18px rgba(15,23,42,.05);
            height: calc(100vh - 272px);
            min-height: 280px;
            max-height: 640px;
            display: flex;
            flex-direction: column;
        }
        .fel-panel--filters {
            height: auto;
            min-height: 0;
            max-height: none;
            margin-bottom: 0.75rem;
        }
        .fel-panel--filters .fel-panel__head { border-bottom: none; }
        .fel-table-wrap { flex: 1 1 auto; overflow: auto; min-height: 120px; }
        .fel-placeholder {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            min-height: 200px;
            color: #94a3b8;
            text-align: center;
            padding: 1.5rem;
        }
        .fel-placeholder__title { font-size: 1rem; font-weight: 800; color: #64748b; margin-bottom: 0.35rem; }
        .fel-panel__head {
            padding: 0.55rem 0.75rem;
            border-bottom: 1px solid rgba(15,23,42,.08);
            flex-shrink: 0;
        }
        .fel-panel__body {
            padding: 0.65rem 0.85rem;
            overflow: auto;
            flex: 1 1 auto;
        }
        .fel-filters-row {
            display: flex;
            flex-wrap: wrap;
            align-items: flex-end;
            gap: 0.4rem 0.5rem;
        }
        .fel-filters-row .form-group { margin-bottom: 0; }
        .fel-filters-row label { font-size: 0.68rem; margin-bottom: 0.1rem; }
        .fel-filters-row .form-control { font-size: 0.72rem; min-height: 30px; padding: 0.2rem 0.45rem; }
        .fel-filters-row .fel-fg-mes { min-width: 5.5rem; }
        .fel-filters-row .fel-fg-anio { min-width: 4.6rem; }
        .fel-filters-row .fel-fg-suc { min-width: 8.5rem; max-width: 11rem; }
        .fel-filters-row .fel-fg-fac { min-width: 5.2rem; }
        .fel-filters-row .fel-fg-buscar { flex: 1 1 7rem; min-width: 6rem; max-width: 14rem; }
        .fel-panel__subhead {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 0.5rem;
            margin-top: 0.45rem;
            padding-top: 0.45rem;
            border-top: 1px dashed rgba(15,23,42,.1);
        }
        .fel-panel__subhead--solo {
            margin-top: 0;
            padding-top: 0;
            border-top: none;
        }
        .fel-table { font-size: 0.66rem; margin-bottom: 0; }
        .fel-table thead th {
            position: sticky; top: 0; z-index: 1;
            background: #1e3a5f; color: #fff;
            border: none; white-space: nowrap;
            font-size: 0.65rem;
            padding: 0.35rem 0.4rem;
        }
        .fel-table td { padding: 0.28rem 0.4rem; vertical-align: middle; }
        .fel-table tbody tr { cursor: pointer; }
        .fel-table tbody tr.is-selected {
            background: rgba(14, 165, 233, 0.12) !important;
        }
        .fel-badge {
            display: inline-block;
            padding: 0.15rem 0.45rem;
            border-radius: 999px;
            font-size: 0.62rem;
            font-weight: 800;
        }
        .fel-badge--si { background: #16a34a; color: #fff; }
        .fel-badge--no { background: #dc2626; color: #fff; }
        .fel-kpi {
            border-radius: 10px;
            padding: 0.55rem 0.65rem;
            background: rgba(15,23,42,.04);
            margin-bottom: 0.5rem;
        }
        .fel-kpi__n { font-size: 1.2rem; font-weight: 800; line-height: 1.1; }
        .fel-kpi__l { font-size: 0.7rem; color: #64748b; font-weight: 700; }
        .fel-suma-sel { font-size: 0.9rem; font-weight: 800; color: #dc2626 !important; }
        body.sygma-dark .fel-panel { background: #152033; border-color: rgba(148,163,184,.2); color: #e2e8f0; }
        body.sygma-dark .fel-table tbody tr { color: #e2e8f0; }
        body.sygma-dark .fel-kpi { background: rgba(148,163,184,.1); }
        .fel-table .fel-col-chk { width: 2rem; text-align: center; padding-left: 0.25rem; padding-right: 0.25rem; }
        .fel-table .fel-col-chk input { cursor: pointer; }
    `;
    document.head.appendChild(style);
}

function getView() {
    fel_inyectarEstilos();
    document.title = 'Facturación electrónica';
    root.innerHTML = `
        <div class="fel-wrap">
            <div class="mb-2">
                <h5 class="negrita mb-0"><i class="fal fa-file-certificate mr-1 text-base"></i> Facturación electrónica</h5>
            </div>
            <div class="fel-panel fel-panel--filters">
                <div class="fel-panel__head">
                    <div class="fel-filters-row">
                        <div class="form-group fel-fg-mes">
                            <label class="negrita mb-0">Mes</label>
                            <select class="form-control form-control-sm negrita" id="felCmbMes"></select>
                        </div>
                        <div class="form-group fel-fg-anio">
                            <label class="negrita mb-0">Año</label>
                            <select class="form-control form-control-sm negrita" id="felCmbAnio"></select>
                        </div>
                        <div class="form-group fel-fg-suc">
                            <label class="negrita mb-0">Sucursal</label>
                            <select class="form-control form-control-sm" id="felCmbSucursal">
                                <option value="">TODAS</option>
                            </select>
                        </div>
                        <div class="form-group fel-fg-fac">
                            <label class="negrita mb-0">Facturado</label>
                            <select class="form-control form-control-sm" id="felCmbFacturado">
                                <option value="">TODAS</option>
                                <option value="SI">SI</option>
                                <option value="NO">NO</option>
                            </select>
                        </div>
                        <div class="form-group fel-fg-buscar">
                            <label class="negrita mb-0">Buscar</label>
                            <input type="search" class="form-control form-control-sm" id="felTxtBuscar"
                                placeholder="Cliente, doc, sucursal..." autocomplete="off">
                        </div>
                        <button type="button" class="btn btn-base btn-sm text-white negrita" id="btnFelCargar" title="Cargar">
                            <i class="fal fa-sync"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-12 col-lg-6 mb-3">
                    <div class="fel-panel fel-panel--list">
                        <div class="fel-panel__head">
                            <div class="fel-panel__subhead fel-panel__subhead--solo">
                                <span class="negrita small">Listado FAC</span>
                                <span class="text-muted small" id="felLbConteo">0 documento(s)</span>
                                <span class="fel-suma-sel d-none" id="felLbSumaSel">Q 0.00</span>
                                <button type="button" class="btn btn-warning btn-sm negrita ml-auto d-none" id="btnFelAgregar">
                                    <i class="fal fa-plus-circle mr-1"></i> Agregar a factura
                                </button>
                            </div>
                        </div>
                        <div class="fel-panel__body p-0">
                            <div class="table-responsive fel-table-wrap">
                                <table class="table table-sm table-hover fel-table" id="felTblFac">
                                    <thead>
                                        <tr>
                                            <th class="fel-col-chk">
                                                <input type="checkbox" id="felChkAll" title="Seleccionar visibles" aria-label="Seleccionar visibles">
                                            </th>
                                            <th>SUCURSAL</th>
                                            <th>FECHA</th>
                                            <th>CODDOC</th>
                                            <th>CORR.</th>
                                            <th>CLIENTE</th>
                                            <th class="text-right">IMPORTE</th>
                                            <th class="text-center">FACTURADO</th>
                                        </tr>
                                    </thead>
                                    <tbody id="felTblBody">
                                        <tr><td colspan="8" class="text-center text-muted py-4">Seleccione mes/año y cargue.</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-lg-6 mb-3">
                    <div class="fel-panel fel-panel--generadas">
                        <div class="fel-panel__head negrita small">Facturas generadas</div>
                        <div class="fel-panel__body p-0">
                            <div class="fel-placeholder">
                                <i class="fal fa-file-invoice fa-2x mb-2 opacity-50"></i>
                                <div class="fel-placeholder__title">Facturas generadas</div>
                                <p class="small mb-0">Aquí aparecerán las facturas electrónicas que cree a partir del listado.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="modal fade" id="modalFelAgregar" tabindex="-1" role="dialog" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered" role="document">
                <div class="modal-content">
                    <div class="modal-header py-2">
                        <h6 class="modal-title negrita mb-0">Agregar a factura</h6>
                        <button type="button" class="close" data-dismiss="modal" aria-label="Cerrar"><span>&times;</span></button>
                    </div>
                    <div class="modal-body">
                        <div class="form-group mb-2">
                            <label class="small negrita">NIT</label>
                            <input type="text" class="form-control form-control-sm" id="felModalNit" value="CF" autocomplete="off">
                        </div>
                        <div class="form-group mb-2">
                            <label class="small negrita">Nombre de cliente</label>
                            <input type="text" class="form-control form-control-sm" id="felModalNombre" value="CONSUMIDOR FINAL" autocomplete="off">
                        </div>
                        <div class="form-group mb-0">
                            <label class="small negrita">Dirección del cliente</label>
                            <input type="text" class="form-control form-control-sm" id="felModalDireccion" autocomplete="off" placeholder="Ciudad, zona, dirección...">
                        </div>
                    </div>
                    <div class="modal-footer py-2">
                        <button type="button" class="btn btn-secondary btn-sm" data-dismiss="modal">Cancelar</button>
                        <button type="button" class="btn btn-base btn-sm text-white negrita" id="btnFelModalAceptar">Aceptar</button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function fel_keyRow(r) {
    return String(r.SUCURSAL) + '|' + String(r.CODDOC) + '|' + String(r.CORRELATIVO);
}

function fel_rowMatchBuscar(r, q) {
    if (!q) return true;
    const blob = [
        r.SUCURSAL, r.NOMBRE_SUCURSAL, r.CLIENTE, r.CODDOC, r.CORRELATIVO, r.FECHA, r.IDFACTURADO,
    ].join(' ').toLowerCase();
    return blob.indexOf(q) >= 0;
}

function fel_applyFilters() {
    const suc = String(document.getElementById('felCmbSucursal')?.value || '');
    const fac = String(document.getElementById('felCmbFacturado')?.value || '').toUpperCase();
    const q = String(document.getElementById('felTxtBuscar')?.value || '').trim().toLowerCase();

    fel_rows = (fel_rows_all || []).filter((r) => {
        if (suc && String(r.SUCURSAL) !== suc) return false;
        const rf = String(r.FACTURADO || 'NO').toUpperCase() === 'SI' ? 'SI' : 'NO';
        if (fac === 'SI' && rf !== 'SI') return false;
        if (fac === 'NO' && rf !== 'NO') return false;
        return fel_rowMatchBuscar(r, q);
    });

    fel_renderTabla();
}

function fel_checkedCount() {
    return Object.keys(fel_checked).filter((k) => fel_checked[k]).length;
}

function fel_sumSeleccion() {
    let sum = 0;
    (fel_rows_all || []).forEach((r) => {
        const k = fel_keyRow(r);
        if (!fel_checked[k]) return;
        sum += Number(r.IMPORTE) || 0;
    });
    return sum;
}

function fel_updateSelectionUi() {
    const nSel = fel_checkedCount();
    const lb = document.getElementById('felLbConteo');
    const lbS = document.getElementById('felLbSumaSel');
    const btn = document.getElementById('btnFelAgregar');

    if (lb) {
        const base = fel_rows.length + ' visible(s) · ' + (fel_rows_all.length || 0) + ' total';
        lb.textContent = nSel > 0 ? base + ' · ' + nSel + ' sel.' : base;
    }
    if (lbS) {
        if (nSel > 0) {
            lbS.textContent = 'Q ' + fel_money(fel_sumSeleccion());
            lbS.classList.remove('d-none');
        } else {
            lbS.classList.add('d-none');
        }
    }
    if (btn) {
        btn.classList.toggle('d-none', nSel <= 0);
    }
    fel_syncChkAll();
}

function fel_syncChkAll() {
    const chkAll = document.getElementById('felChkAll');
    if (!chkAll || !fel_rows.length) {
        if (chkAll) {
            chkAll.checked = false;
            chkAll.indeterminate = false;
        }
        return;
    }
    let nVis = 0;
    fel_rows.forEach((r) => {
        if (fel_checked[fel_keyRow(r)]) nVis += 1;
    });
    chkAll.checked = nVis > 0 && nVis === fel_rows.length;
    chkAll.indeterminate = nVis > 0 && nVis < fel_rows.length;
}

function fel_toggleAll(checked) {
    fel_rows.forEach((r) => {
        const k = fel_keyRow(r);
        if (checked) fel_checked[k] = true;
        else delete fel_checked[k];
    });
    fel_renderTabla();
}

function fel_renderTabla() {
    const tbody = document.getElementById('felTblBody');
    if (!tbody) return;

    if (!fel_rows.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted py-4">Sin facturas para los filtros actuales.</td></tr>';
        fel_updateSelectionUi();
        return;
    }

    tbody.innerHTML = fel_rows.map((r) => {
        const key = fel_keyRow(r);
        const selected = fel_checked[key] ? ' is-selected' : '';
        const suc = fel_esc(r.NOMBRE_SUCURSAL || r.SUCURSAL);
        const chk = fel_checked[key] ? 'checked' : '';
        return `
            <tr class="${selected}" data-fel-key="${fel_esc(key)}">
                <td class="fel-col-chk" onclick="event.stopPropagation()">
                    <input type="checkbox" class="fel-row-chk" data-fel-key="${fel_esc(key)}" ${chk} aria-label="Seleccionar documento">
                </td>
                <td>${suc}</td>
                <td class="text-nowrap">${fel_esc(fel_fmt_fecha(r.FECHA))}</td>
                <td>${fel_esc(r.CODDOC)}</td>
                <td>${fel_esc(r.CORRELATIVO)}</td>
                <td>${fel_esc(r.CLIENTE)}</td>
                <td class="text-right negrita">Q ${fel_money(r.IMPORTE)}</td>
                <td class="text-center">${fel_facturadoBadge(r.FACTURADO)}</td>
            </tr>`;
    }).join('');

    fel_updateSelectionUi();
}

function fel_cargar() {
    const mes = Number(document.getElementById('felCmbMes')?.value);
    const anio = Number(document.getElementById('felCmbAnio')?.value);
    const btn = document.getElementById('btnFelCargar');
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fal fa-spinner fa-spin"></i>';
    }
    axios.post('/conta/fel_list_fac', { token: fel_api_token(), mes, anio })
        .then((res) => {
            const data = res.data || {};
            if (!data.ok) throw new Error(data.error || 'error');
            fel_checked = {};
            fel_rows_all = data.recordset || [];
            fel_applyFilters();
        })
        .catch((err) => {
            F.AvisoError((err && err.response && err.response.data && err.response.data.error)
                || (err && err.message) || 'No se pudo cargar');
            fel_rows_all = [];
            fel_applyFilters();
        })
        .finally(() => {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = '<i class="fal fa-sync"></i>';
            }
        });
}

function fel_onRowClick(e) {
    if (e.target && (e.target.matches('input.fel-row-chk') || e.target.closest('.fel-col-chk'))) return;
    const tr = e.target.closest('tr[data-fel-key]');
    if (!tr) return;
    const key = tr.getAttribute('data-fel-key');
    if (!key) return;
    if (fel_checked[key]) delete fel_checked[key];
    else fel_checked[key] = true;
    fel_renderTabla();
}

function fel_cargar_sucursales() {
    const cmb = document.getElementById('felCmbSucursal');
    if (!cmb) return;
    const fallback = '<option value="">TODAS</option>';
    if (typeof GF === 'undefined' || !GF.get_data_empresas) {
        cmb.innerHTML = fallback;
        return;
    }
    GF.get_data_empresas()
        .then((data) => {
            let html = fallback;
            (data.recordset || []).forEach((r) => {
                html += '<option value="' + fel_esc(r.EMPNIT) + '">' + fel_esc(r.NOMBRE) + '</option>';
            });
            cmb.innerHTML = html;
        })
        .catch(() => {
            cmb.innerHTML = fallback;
        });
}

function fel_abrirModalAgregar() {
    if (fel_checkedCount() <= 0) return;
    const nit = document.getElementById('felModalNit');
    const nom = document.getElementById('felModalNombre');
    const dir = document.getElementById('felModalDireccion');
    if (nit) nit.value = 'CF';
    if (nom) nom.value = 'CONSUMIDOR FINAL';
    if (dir) dir.value = '';
    if (typeof $ !== 'undefined' && $('#modalFelAgregar').modal) {
        $('#modalFelAgregar').modal('show');
    }
}

function fel_modalAceptar() {
    if (typeof $ !== 'undefined' && $('#modalFelAgregar').modal) {
        $('#modalFelAgregar').modal('hide');
    }
}

function addListeners() {
    const cmbMes = document.getElementById('felCmbMes');
    const cmbAnio = document.getElementById('felCmbAnio');
    if (cmbMes) {
        cmbMes.innerHTML = F.ComboMeses();
        cmbMes.value = String(F.get_mes_curso());
    }
    if (cmbAnio) {
        cmbAnio.innerHTML = F.ComboAnio();
        cmbAnio.value = String(F.get_anio_curso());
    }

    fel_cargar_sucursales();

    document.getElementById('btnFelCargar')?.addEventListener('click', fel_cargar);
    document.getElementById('felCmbSucursal')?.addEventListener('change', fel_applyFilters);
    document.getElementById('felCmbFacturado')?.addEventListener('change', fel_applyFilters);
    document.getElementById('felTxtBuscar')?.addEventListener('input', fel_applyFilters);

    document.getElementById('felTblBody')?.addEventListener('click', fel_onRowClick);
    document.getElementById('felTblBody')?.addEventListener('change', (e) => {
        const inp = e.target && e.target.closest('input.fel-row-chk');
        if (!inp) return;
        const key = inp.getAttribute('data-fel-key');
        if (!key) return;
        if (inp.checked) fel_checked[key] = true;
        else delete fel_checked[key];
        const tr = inp.closest('tr[data-fel-key]');
        if (tr) tr.classList.toggle('is-selected', !!inp.checked);
        fel_updateSelectionUi();
    });
    document.getElementById('felChkAll')?.addEventListener('change', (e) => {
        fel_toggleAll(!!e.target.checked);
    });
    document.getElementById('btnFelAgregar')?.addEventListener('click', fel_abrirModalAgregar);
    document.getElementById('btnFelModalAceptar')?.addEventListener('click', fel_modalAceptar);
}

function initView() {
    getView();
    addListeners();
    fel_cargar();
}

function destroyView() {
    fel_rows_all = [];
    fel_rows = [];
    fel_checked = {};
    const st = document.getElementById('fel-styles');
    if (st) st.remove();
}