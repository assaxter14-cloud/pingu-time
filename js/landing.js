/* =========================================================
   Pingu-Time · Página principal
   Interactividad con Bootstrap 5: menú, formulario validado
   en un Modal, alertas, toast y botón "volver arriba".
   ========================================================= */
'use strict';

const CLAVE_SUGERENCIAS = 'pingu-sugerencias';
const REGLAS = {
  nombre: { validar: valor => /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]{2,40}$/.test(valor.trim()), mensaje: 'Escribe tu nombre (solo letras, mínimo 2).' },
  correo: { validar: valor => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor.trim()), mensaje: 'Escribe un correo válido, por ejemplo nombre@gmail.com.' },
  tipo: { validar: valor => valor !== '', mensaje: 'Elige el tipo de mensaje.' },
  mensaje: { validar: valor => valor.trim().length >= 10, mensaje: 'El mensaje debe tener al menos 10 caracteres.' }
};

/** Si la página se abre como app instalada, va directo a la aplicación. */
function redirigirSiEsAppInstalada() {
  const instalada = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (instalada) window.location.replace('app.html');
}

/** Año actual en el pie de página. */
function iniciarAnio() {
  const anio = document.getElementById('anioActual');
  if (anio) anio.textContent = String(new Date().getFullYear());
}

/** En celular, el menú colapsable se cierra al elegir una sección. */
function iniciarMenu() {
  const menu = document.getElementById('menuPrincipal');
  if (!menu || typeof bootstrap === 'undefined') return;
  const colapso = bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false });
  menu.querySelectorAll('a.nav-link, button.nav-link').forEach(enlace => {
    enlace.addEventListener('click', () => {
      if (menu.classList.contains('show')) colapso.hide();
    });
  });
}

/** Botón flotante para volver arriba (aparece al bajar). */
function iniciarVolverArriba() {
  const boton = document.getElementById('volverArriba');
  if (!boton) return;
  const actualizar = () => boton.classList.toggle('back-to-top--visible', window.scrollY > 500);
  window.addEventListener('scroll', actualizar, { passive: true });
  actualizar();
}

/** Crea una alerta de Bootstrap (success, danger, warning) dentro de un contenedor. */
function mostrarAlerta(contenedor, tipo, titulo, items = []) {
  const iconos = { success: 'bi-check-circle-fill', danger: 'bi-exclamation-triangle-fill', warning: 'bi-info-circle-fill' };
  const alerta = document.createElement('div');
  alerta.className = `alert alert-${tipo} alert-dismissible fade show`;
  alerta.setAttribute('role', tipo === 'danger' ? 'alert' : 'status');
  const encabezado = document.createElement('strong');
  encabezado.innerHTML = `<i class="bi ${iconos[tipo]}" aria-hidden="true"></i> `;
  encabezado.append(titulo);
  alerta.append(encabezado);
  if (items.length) {
    const lista = document.createElement('ul');
    lista.className = 'mb-0 mt-1';
    items.forEach(texto => { const li = document.createElement('li'); li.textContent = texto; lista.append(li); });
    alerta.append(lista);
  }
  const cerrar = document.createElement('button');
  cerrar.type = 'button';
  cerrar.className = 'btn-close';
  cerrar.setAttribute('data-bs-dismiss', 'alert');
  cerrar.setAttribute('aria-label', 'Cerrar');
  alerta.append(cerrar);
  contenedor.replaceChildren(alerta);
}

/** Marca un campo como válido o inválido y devuelve el error (o null). */
function validarCampo(campo) {
  const regla = REGLAS[campo.name];
  let error = null;
  if (regla && !regla.validar(campo.value)) error = regla.mensaje;
  if (campo.type === 'checkbox' && !campo.checked) error = 'Debes aceptar para enviar.';
  campo.classList.toggle('is-invalid', Boolean(error));
  campo.classList.toggle('is-valid', !error);
  campo.setAttribute('aria-invalid', String(Boolean(error)));
  return error;
}

/** Guarda la sugerencia en el navegador (sin servidor). Devuelve true si pudo guardarla. */
function guardarSugerencia(datos) {
  try {
    const previas = JSON.parse(localStorage.getItem(CLAVE_SUGERENCIAS) || '[]');
    previas.push({ ...datos, fecha: new Date().toISOString() });
    localStorage.setItem(CLAVE_SUGERENCIAS, JSON.stringify(previas));
    return true;
  } catch (error) {
    console.warn('No se pudo guardar la sugerencia', error);
    return false;
  }
}

/** Formulario de contacto del Modal: validación, alertas y toast. */
function iniciarFormularioContacto() {
  const formulario = document.getElementById('formContacto');
  const zonaAlerta = document.getElementById('alertaFormulario');
  const mensaje = document.getElementById('campoMensaje');
  const contador = document.getElementById('contadorMensaje');
  const modal = document.getElementById('modalContacto');
  if (!formulario || !zonaAlerta) return;

  const campos = Array.from(formulario.querySelectorAll('input, select, textarea'));

  mensaje.addEventListener('input', () => { contador.textContent = `${mensaje.value.length} / 500 caracteres`; });
  campos.forEach(campo => {
    const evento = campo.tagName === 'SELECT' || campo.type === 'checkbox' ? 'change' : 'blur';
    campo.addEventListener(evento, () => validarCampo(campo));
  });

  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    const errores = campos.map(validarCampo).filter(Boolean);
    if (errores.length) {
      mostrarAlerta(zonaAlerta, 'danger', 'Revisa estos campos:', errores);
      formulario.querySelector('.is-invalid')?.focus();
      return;
    }
    const datos = Object.fromEntries(new FormData(formulario));
    const guardado = guardarSugerencia(datos);
    if (guardado) mostrarAlerta(zonaAlerta, 'success', `¡Gracias, ${datos.nombre.trim()}! Recibimos tu mensaje.`);
    else mostrarAlerta(zonaAlerta, 'warning', 'Tu navegador no permitió guardar el mensaje. Intenta de nuevo más tarde.');
    if (!guardado) return;
    const toast = document.getElementById('toastEnvio');
    if (toast && typeof bootstrap !== 'undefined') bootstrap.Toast.getOrCreateInstance(toast).show();
    setTimeout(() => {
      formulario.reset();
      campos.forEach(campo => campo.classList.remove('is-valid', 'is-invalid'));
      contador.textContent = '0 / 500 caracteres';
      if (modal && typeof bootstrap !== 'undefined') bootstrap.Modal.getOrCreateInstance(modal).hide();
    }, 1400);
  });

  // Al abrir de nuevo el modal, empieza limpio
  modal?.addEventListener('show.bs.modal', () => zonaAlerta.replaceChildren());
  // Enlace directo: index.html#contacto abre el formulario
  if (window.location.hash === '#contacto' && modal && typeof bootstrap !== 'undefined') bootstrap.Modal.getOrCreateInstance(modal).show();
}

document.addEventListener('DOMContentLoaded', () => {
  redirigirSiEsAppInstalada();
  iniciarAnio();
  iniciarMenu();
  iniciarVolverArriba();
  iniciarFormularioContacto();
});
