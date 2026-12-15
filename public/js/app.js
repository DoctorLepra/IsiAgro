import { api } from './api.js';

// Catálogo oficial de los 27 municipios de Caldas
const MUNICIPIOS_CALDAS = [
    'Aguadas', 'Anserma', 'Aranzazu', 'Belalcázar', 'Chinchiná',
    'Filadelfia', 'La Dorada', 'La Merced', 'Manizales', 'Manzanares',
    'Marmato', 'Marquetalia', 'Marulanda', 'Neira', 'Norcasia',
    'Pácora', 'Palestina', 'Pensilvania', 'Riosucio', 'Risaralda',
    'Salamina', 'Samaná', 'San José', 'Supía', 'Victoria',
    'Villamaría', 'Viterbo'
];

// Definición de elementos del DOM
const alertContainer = document.getElementById('alerta-global');
const vistaFincas = document.getElementById('vista-fincas');
const vistaLotes = document.getElementById('vista-lotes');
const mensajeSinFincas = document.getElementById('mensaje-sin-fincas');
const contenedorFincas = document.getElementById('contenedor-fincas');
const contenedorLotes = document.getElementById('contenedor-lotes');
const fincaActivaNombre = document.getElementById('finca-activa-nombre');
const fincaActivaUbicacion = document.getElementById('finca-activa-ubicacion');

// Formularios y diálogos
const dialogFinca = document.getElementById('dialogFinca');
const formFinca = document.getElementById('form-finca');
const inputNombreFinca = document.getElementById('nombre_finca');
const inputDepartamento = document.getElementById('departamento');
const selectMunicipio = document.getElementById('municipio');

const dialogLote = document.getElementById('dialogLote');
const formLote = document.getElementById('form-lote');
const subtituloDialogLote = document.getElementById('subtitulo-dialog-lote');
const inputNombreLote = document.getElementById('nombre_lote');
const inputCodigoMuestra = document.getElementById('codigo_muestra');
const inputCodigoSica = document.getElementById('codigo_sica');
const inputFechaMuestreo = document.getElementById('fecha_muestreo');
const selectEtapa = document.getElementById('etapa');
const inputEdadMeses = document.getElementById('edad_meses');
const inputDensidad = document.getElementById('densidad');
const inputSombrio = document.getElementById('sombrio');
const selectTextura = document.getElementById('textura');
const inputPh = document.getElementById('ph');
const inputMo = document.getElementById('mo');
const inputP = document.getElementById('p');
const inputK = document.getElementById('k');
const inputMg = document.getElementById('mg');
const inputCa = document.getElementById('ca');
const inputAl = document.getElementById('al');
const inputS = document.getElementById('s');

const dialogDetalleLote = document.getElementById('dialogDetalleLote');
const tituloDetalleLote = document.getElementById('tituloDetalleLote');
const contenidoDetalleLote = document.getElementById('contenido-detalle-lote');

// Definición de botones
const brandHome = document.getElementById('brand-home');
const btnAbrirFinca = document.getElementById('btn-abrir-finca');
const btnVolverFincas = document.getElementById('btn-volver-fincas');
const btnAbrirLote = document.getElementById('btn-abrir-lote');
const btnDatosPrueba = document.getElementById('btn-datos-prueba');

// Variables de estado
let listaFincas = [];
let listaLotes = [];
let fincaSeleccionada = null;

// Controlar la carga de la página
document.addEventListener('DOMContentLoaded', () => {
    cargarMunicipios();
    cargarDatos();
});

// Eventos de navegación y apertura de modales
brandHome.addEventListener('click', volverAFincas);
btnVolverFincas.addEventListener('click', volverAFincas);
btnAbrirFinca.addEventListener('click', abrirModalFinca);
btnAbrirLote.addEventListener('click', abrirModalLote);
btnDatosPrueba.addEventListener('click', cargarDatosPrueba);

// Eventos para el envío de formularios
formFinca.addEventListener('submit', guardarFinca);
formLote.addEventListener('submit', guardarLote);

// Botones para cerrar diálogos
document.querySelectorAll('[data-close-dialog]').forEach((boton) => {
    boton.addEventListener('click', () => {
        const idDialog = boton.getAttribute('data-close-dialog');
        document.getElementById(idDialog).close();
    });
});

// Manejo de mensajes y utilidades
function mostrarAlerta(mensaje, tipo = 'success') {
    alertContainer.innerHTML = `
        <div class="alert theme-${tipo} alert-dismissible fade show position-relative pe-5" role="alert">
            ${mensaje}
            <button type="button" class="btn-close position-absolute top-50 end-0 translate-middle-y me-2" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;

    // Ocultar alertas de forma automática
    setTimeout(() => {
        alertContainer.innerHTML = '';
    }, 4000);
}

function cargarMunicipios() {
    MUNICIPIOS_CALDAS.forEach((municipio) => {
        const opcion = document.createElement('option');
        opcion.value = municipio;
        opcion.textContent = municipio;
        selectMunicipio.appendChild(opcion);
    });
}

function formatearFecha(fecha) {
    if (!fecha) return 'Sin fecha';
    return new Date(fecha).toLocaleDateString('es-CO');
}

function obtenerInfoEtapa(codigoEtapa) {
    const etapa = Number(codigoEtapa);
    if (etapa === 0) return { texto: 'Crecimiento', clase: 'etapa-crecimiento' };
    if (etapa === 1) return { texto: 'Zoca', clase: 'etapa-zoca' };
    return { texto: 'Producción', clase: 'etapa-produccion' };
}

// Carga general de datos
async function cargarDatos() {
    try {
        listaFincas = await api.getFincas();
        listaLotes = await api.getLotes();

        renderizarFincas(listaFincas);

        if (fincaSeleccionada) {
            renderizarTablaLotes();
        }
    } catch (error) {
        console.error('Error al cargar datos del servidor:', error);
        mostrarAlerta('No se pudo establecer conexión con el servidor backend', 'danger');
    }
}

// Gestión de fincas
function renderizarFincas(fincas) {
    if (fincas.length === 0) {
        mensajeSinFincas.classList.remove('d-none');
        contenedorFincas.classList.add('d-none');
        contenedorFincas.innerHTML = '';
        return;
    }

    mensajeSinFincas.classList.add('d-none');
    contenedorFincas.classList.remove('d-none');

    let htmlCards = '';
    fincas.forEach((finca) => {
        const totalLotes = listaLotes.filter((lote) => Number(lote.fincaId) === Number(finca.id)).length;
        const fechaFormateada = formatearFecha(finca.created_at);

        htmlCards += `
            <div class="col">
                <div class="card card-finca h-100">
                    <div class="card-finca-media">
                        <img src="/img/bg-finca.jpeg" alt="Finca ${finca.nombreFinca}" class="card-finca-img" loading="lazy">
                        <div class="card-finca-overlay">
                            <span class="badge-ubicacion-img">
                                <i class="bi bi-geo-alt-fill text-danger me-1"></i>${finca.municipio}, ${finca.departamento}
                            </span>
                            <span class="badge-lotes-img">
                                <i class="bi bi-layers-fill me-1"></i>${totalLotes} ${totalLotes === 1 ? 'Lote' : 'Lotes'}
                            </span>
                        </div>
                    </div>

                    <div class="card-body d-flex flex-column justify-content-between gap-3">
                        <div>
                            <h3 class="h5 fw-bold mb-1 section-title">${finca.nombreFinca}</h3>
                            <small class="text-secondary">
                                <i class="bi bi-calendar3 me-1"></i>Registrada: ${fechaFormateada}
                            </small>
                        </div>

                        <div class="d-flex justify-content-between align-items-center pt-2 border-top">
                            <button type="button" class="btn btn-agro btn-sm px-3" onclick="abrirVistaLotes(${finca.id})">
                                <i class="bi bi-arrow-right-circle me-1"></i> Ver Lotes
                            </button>
                            <button type="button" class="btn btn-danger-soft btn-sm" onclick="eliminarFinca(${finca.id})" title="Eliminar finca">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    contenedorFincas.innerHTML = htmlCards;
}

function abrirModalFinca() {
    limpiarFormularioFinca();
    dialogFinca.showModal();
}

async function guardarFinca(event) {
    event.preventDefault();

    const datosFinca = {
        nombre_finca: inputNombreFinca.value.trim(),
        departamento: inputDepartamento.value.trim(),
        municipio: selectMunicipio.value
    };

    try {
        await api.createFinca(datosFinca);
        dialogFinca.close();
        limpiarFormularioFinca();
        mostrarAlerta('Finca creada exitosamente', 'success');
        cargarDatos();
    } catch (error) {
        console.error('Error al guardar la finca:', error);
        mostrarAlerta(error.message, 'danger');
    }
}

async function eliminarFinca(id) {
    const confirmar = window.confirm('¿Estás seguro de eliminar esta finca y todos sus lotes asociados?');
    if (!confirmar) return;

    try {
        await api.deleteFinca(id);
        mostrarAlerta('Finca eliminada correctamente', 'success');
        cargarDatos();
    } catch (error) {
        console.error('Error al eliminar la finca:', error);
        mostrarAlerta(error.message, 'danger');
    }
}

function limpiarFormularioFinca() {
    formFinca.reset();
    inputDepartamento.value = 'Caldas';
}

// Gestión de lotes
function abrirVistaLotes(fincaId) {
    const finca = listaFincas.find((item) => Number(item.id) === Number(fincaId));
    if (!finca) return;

    fincaSeleccionada = finca;
    fincaActivaNombre.textContent = finca.nombreFinca;
    fincaActivaUbicacion.innerHTML = `<i class="bi bi-pin-map-fill me-1"></i> ${finca.municipio}, ${finca.departamento}`;

    vistaFincas.classList.add('d-none');
    vistaLotes.classList.remove('d-none');

    renderizarTablaLotes();
}

function volverAFincas(event) {
    if (event) event.preventDefault();
    fincaSeleccionada = null;
    vistaLotes.classList.add('d-none');
    vistaFincas.classList.remove('d-none');
    renderizarFincas(listaFincas);
}

function renderizarTablaLotes() {
    if (!fincaSeleccionada) return;

    const lotesDeFinca = listaLotes.filter(
        (lote) => Number(lote.fincaId) === Number(fincaSeleccionada.id)
    );

    if (lotesDeFinca.length === 0) {
        contenedorLotes.innerHTML = `
            <div class="fincas-panel">
                <p class="empty-fincas-text mb-0">
                    No hay lotes creados en esta finca aún, haz clic en el botón "Nuevo Lote"
                </p>
            </div>
        `;
        return;
    }

    let htmlFilas = '';
    lotesDeFinca.forEach((lote) => {
        const etapa = obtenerInfoEtapa(lote.etapa);
        const fechaFormateada = formatearFecha(lote.fechaMuestreo);

        htmlFilas += `
            <tr>
                <td>
                    <div class="fw-bold">${lote.nombreLote}</div>
                    <small class="text-secondary">Muestra: ${lote.codigoMuestra || 'Sin código'}</small>
                </td>
                <td>${fechaFormateada}</td>
                <td>
                    <span class="badge-etapa ${etapa.clase}">${etapa.texto}</span>
                    <div class="small text-secondary mt-1">
                        ${lote.edadMeses} meses · ${lote.densidad} árb/ha · ${lote.sombrio}% sombrío
                    </div>
                </td>
                <td>
                    <span class="chem-pill"><strong>pH:</strong> ${lote.ph}</span>
                    <span class="chem-pill"><strong>MO:</strong> ${lote.mo}%</span>
                    <span class="chem-pill"><strong>P:</strong> ${lote.p}</span>
                    <span class="chem-pill"><strong>K:</strong> ${lote.k}</span>
                    <span class="chem-pill"><strong>Mg:</strong> ${lote.mg}</span>
                    <span class="chem-pill"><strong>Ca:</strong> ${lote.ca}</span>
                </td>
                <td class="text-end">
                    <button class="btn btn-sm btn-agro-outline me-1" onclick="verDetalleLote(${lote.id})">
                        <i class="bi bi-eye me-1"></i>Detalle
                    </button>
                    <button class="btn btn-sm btn-danger-soft" onclick="eliminarLote(${lote.id})" title="Eliminar lote">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });

    contenedorLotes.innerHTML = `
        <div class="card-table-lotes shadow-sm">
            <div class="table-responsive">
                <table class="table table-agro mb-0">
                    <thead>
                        <tr>
                            <th>Lote / Muestra</th>
                            <th>Fecha Muestreo</th>
                            <th>Cultivo</th>
                            <th>Resumen Físico-Químico</th>
                            <th class="text-end">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${htmlFilas}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function abrirModalLote() {
    if (!fincaSeleccionada) return;
    limpiarFormularioLote();
    subtituloDialogLote.textContent = `Finca: ${fincaSeleccionada.nombreFinca} (${fincaSeleccionada.municipio})`;
    dialogLote.showModal();
}

async function guardarLote(event) {
    event.preventDefault();
    if (!fincaSeleccionada) return;

    const datosLote = {
        finca_id: Number(fincaSeleccionada.id),
        nombre_lote: inputNombreLote.value.trim(),
        codigo_sica: inputCodigoSica.value.trim() || null,
        codigo_muestra: inputCodigoMuestra.value.trim(),
        fecha_muestreo: inputFechaMuestreo.value,
        etapa: Number(selectEtapa.value),
        edad_meses: Number(inputEdadMeses.value),
        densidad: Number(inputDensidad.value),
        sombrio: Number(inputSombrio.value),
        ph: Number(inputPh.value),
        mo: Number(inputMo.value),
        p: Number(inputP.value),
        k: Number(inputK.value),
        mg: Number(inputMg.value),
        ca: Number(inputCa.value),
        al: inputAl.value === '' ? -1 : Number(inputAl.value),
        s: inputS.value === '' ? -1 : Number(inputS.value),
        textura: selectTextura.value
    };

    try {
        await api.createLote(datosLote);
        dialogLote.close();
        limpiarFormularioLote();
        mostrarAlerta('Lote y análisis registrados exitosamente', 'success');
        cargarDatos();
    } catch (error) {
        console.error('Error al guardar el lote:', error);
        mostrarAlerta(error.message, 'danger');
    }
}

async function eliminarLote(id) {
    const confirmar = window.confirm(`¿Estás seguro de eliminar el lote #${id}?`);
    if (!confirmar) return;

    try {
        await api.deleteLote(id);
        mostrarAlerta('Lote eliminado exitosamente', 'success');
        cargarDatos();
    } catch (error) {
        console.error('Error al eliminar el lote:', error);
        mostrarAlerta(error.message, 'danger');
    }
}

function verDetalleLote(id) {
    const lote = listaLotes.find((item) => Number(item.id) === Number(id));
    if (!lote) return;

    const etapa = obtenerInfoEtapa(lote.etapa);
    tituloDetalleLote.textContent = `Estudio: ${lote.nombreLote}`;

    contenidoDetalleLote.innerHTML = `
        <div class="row g-3 mb-4">
            <div class="col-6 md:col-4"><strong>Código Muestra:</strong><br>${lote.codigoMuestra || '—'}</div>
            <div class="col-6 md:col-4"><strong>Código SICA:</strong><br>${lote.codigoSica || 'No registrado'}</div>
            <div class="col-6 md:col-4"><strong>Fecha Muestreo:</strong><br>${formatearFecha(lote.fechaMuestreo)}</div>
            <div class="col-6 md:col-4"><strong>Etapa:</strong><br><span class="badge-etapa ${etapa.clase}">${etapa.texto}</span> (${lote.edadMeses} meses)</div>
            <div class="col-6 md:col-4"><strong>Densidad / Sombrío:</strong><br>${lote.densidad} árb/ha · ${lote.sombrio}%</div>
            <div class="col-6 md:col-4"><strong>Textura:</strong><br>${lote.textura || '—'}</div>
        </div>
        <h4 class="form-block-title">Variables de Laboratorio</h4>
        <div class="row g-2">
            <div class="col-6 md:col-3"><div class="p-2 border rounded-3 h-100"><strong>pH:</strong><br>${lote.ph}</div></div>
            <div class="col-6 md:col-3"><div class="p-2 border rounded-3 h-100"><strong>M.O.:</strong><br>${lote.mo} %</div></div>
            <div class="col-6 md:col-3"><div class="p-2 border rounded-3 h-100"><strong>Fósforo (P):</strong><br>${lote.p} mg/kg</div></div>
            <div class="col-6 md:col-3"><div class="p-2 border rounded-3 h-100"><strong>Potasio (K):</strong><br>${lote.k} cmol/kg</div></div>
            <div class="col-6 md:col-3"><div class="p-2 border rounded-3 h-100"><strong>Magnesio (Mg):</strong><br>${lote.mg} cmol/kg</div></div>
            <div class="col-6 md:col-3"><div class="p-2 border rounded-3 h-100"><strong>Calcio (Ca):</strong><br>${lote.ca} cmol/kg</div></div>
            <div class="col-6 md:col-3"><div class="p-2 border rounded-3 h-100"><strong>Aluminio (Al):</strong><br>${Number(lote.al) < 0 ? 'No solicitado' : `${lote.al} cmol/kg`}</div></div>
            <div class="col-6 md:col-3"><div class="p-2 border rounded-3 h-100"><strong>Azufre (S):</strong><br>${Number(lote.s) < 0 ? 'No solicitado' : `${lote.s} mg/kg`}</div></div>
        </div>
    `;

    dialogDetalleLote.showModal();
}

function limpiarFormularioLote() {
    formLote.reset();
    inputAl.value = '-1';
    inputS.value = '-1';
    inputFechaMuestreo.value = new Date().toISOString().slice(0, 10);
}

function cargarDatosPrueba() {
    inputNombreLote.value = 'Lote El Cafetal 1';
    inputCodigoMuestra.value = 'M-2026-001';
    inputCodigoSica.value = '1717400123';
    inputFechaMuestreo.value = new Date().toISOString().slice(0, 10);
    selectEtapa.value = '2';
    inputEdadMeses.value = '36';
    inputDensidad.value = '5500';
    inputSombrio.value = '15';
    selectTextura.value = 'Franco';
    inputPh.value = '4.80';
    inputMo.value = '6.50';
    inputP.value = '12.0';
    inputK.value = '0.22';
    inputMg.value = '0.50';
    inputCa.value = '1.40';
    inputAl.value = '1.10';
    inputS.value = '9.00';
}

// Exponer funciones para los botones onclick del HTML
window.abrirVistaLotes = abrirVistaLotes;
window.eliminarFinca = eliminarFinca;
window.verDetalleLote = verDetalleLote;
window.eliminarLote = eliminarLote;
