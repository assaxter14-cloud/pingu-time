/* Pingu-Time · Feriados por país (calculados en el dispositivo)
   Módulo 4 de 11 — se carga en orden desde app.html (comparten el ámbito global). */
'use strict';

/* ---------- FERIADOS (como Google Calendar): calculados en el dispositivo según el país ---------- */
const HOL_C = { MX: 'México', PE: 'Perú', CL: 'Chile', CO: 'Colombia', AR: 'Argentina', EC: 'Ecuador', BO: 'Bolivia', VE: 'Venezuela', UY: 'Uruguay', PY: 'Paraguay', GT: 'Guatemala', CR: 'Costa Rica', DO: 'Rep. Dominicana', ES: 'España', US: 'Estados Unidos', none: 'Sin feriados' };
function holCountry() {
  if (S.hol && HOL_C[S.hol]) return S.hol;
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch {}
  const T = { Lima: 'PE', Santiago: 'CL', Punta_Arenas: 'CL', Easter: 'CL', Bogota: 'CO', Guayaquil: 'EC', Galapagos: 'EC', La_Paz: 'BO', Caracas: 'VE', Montevideo: 'UY', Asuncion: 'PY', Guatemala: 'GT', Costa_Rica: 'CR', Santo_Domingo: 'DO', Madrid: 'ES', Canary: 'ES', Ceuta: 'ES' }, city = tz.split('/').pop();
  if (T[city]) return T[city];
  if (/Argentina|Buenos_Aires|Cordoba|Mendoza/.test(tz)) return 'AR';
  if (/Mexico_City|Monterrey|Merida|Cancun|Chihuahua|Hermosillo|Mazatlan|Tijuana|Bahia_Banderas|Matamoros|Ojinaga|Ciudad_Juarez/.test(tz)) return 'MX';
  if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Indiana|Kentucky|Boise|Juneau)|Honolulu/.test(tz)) return 'US';
  const r = (navigator.language || '').split('-')[1]; return r && HOL_C[r.toUpperCase()] ? r.toUpperCase() : 'none';
}
const _hol = {};
function holidays(y, c = holCountry()) {
  const ck = c + y; if (_hol[ck]) return _hol[ck];
  const H = {}, D = (m, d) => new Date(y, m - 1, d);
  const add = (dt, n, o) => { const k = iso(dt); (H[k] = H[k] || []); if (!H[k].some(x => x.n === n)) H[k].push({ n, o: !!o }); };
  const f = (m, d, n, o) => add(D(m, d), n, o);
  // Domingo de Pascua (algoritmo gregoriano)
  const a = y % 19, b = Math.floor(y / 100), c2 = y % 100, d4 = Math.floor(b / 4), e = b % 4, ff = Math.floor((b + 8) / 25), g = Math.floor((b - ff + 1) / 3),
    h = (19 * a + b - d4 - g + 15) % 30, i = Math.floor(c2 / 4), k = c2 % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), q = h + l - 7 * m + 114;
  const E = new Date(y, Math.floor(q / 31) - 1, q % 31 + 1), eo = n => addDays(E, n);
  const nth = (mo, wd, n) => { const x = D(mo, 1); x.setDate(1 + (wd - x.getDay() + 7) % 7 + (n - 1) * 7); return x; };
  const last = (mo, wd) => { const x = new Date(y, mo, 0); x.setDate(x.getDate() - (x.getDay() - wd + 7) % 7); return x; };
  const toMon = dt => { const w = dt.getDay(); return w === 1 ? dt : addDays(dt, (8 - w) % 7); };            // Colombia (Ley Emiliani)
  const arMv = dt => { const w = dt.getDay(); return w === 2 || w === 3 ? addDays(dt, 1 - w) : w === 4 || w === 5 ? addDays(dt, 8 - w) : dt; };
  const clMv = dt => { const w = dt.getDay(); return w >= 2 && w <= 4 ? addDays(dt, 1 - w) : w === 5 ? addDays(dt, 3) : dt; };
  const clEv = dt => { const w = dt.getDay(); return w === 2 ? addDays(dt, -4) : w === 3 ? addDays(dt, 2) : dt; };
  const clSol = () => { const t = new Date(Date.UTC(2024, 5, 20, 20, 51) + (y - 2024) * 365.2422 * 864e5 - 4 * 36e5); return D(t.getUTCMonth() + 1, t.getUTCDate()); };
  const JS = o => add(eo(-3), 'Jueves Santo', o), VS = o => add(eo(-2), 'Viernes Santo', o), CAR = () => { add(eo(-48), 'Carnaval'); add(eo(-47), 'Carnaval'); };
  const MAD = dt => add(dt, 'Día de la Madre', 1), PAD = dt => add(dt, 'Día del Padre', 1);
  const R = {
    MX: () => { f(1, 1, 'Año Nuevo'); add(nth(2, 1, 1), 'Día de la Constitución'); add(nth(3, 1, 3), 'Natalicio de Benito Juárez'); JS(1); VS(1); f(5, 1, 'Día del Trabajo'); f(9, 16, 'Día de la Independencia'); if ((y - 2024) % 6 === 0) f(10, 1, 'Transmisión del Poder Ejecutivo'); add(nth(11, 1, 3), 'Día de la Revolución'); f(12, 25, 'Navidad'); f(11, 2, 'Día de Muertos', 1); f(12, 12, 'Virgen de Guadalupe', 1); f(5, 10, 'Día de las Madres', 1); PAD(nth(6, 0, 3)); },
    PE: () => { f(1, 1, 'Año Nuevo'); JS(); VS(); f(5, 1, 'Día del Trabajo'); f(6, 7, 'Batalla de Arica y Día de la Bandera'); f(6, 29, 'San Pedro y San Pablo'); f(7, 23, 'Día de la Fuerza Aérea'); f(7, 28, 'Fiestas Patrias'); f(7, 29, 'Fiestas Patrias'); f(8, 6, 'Batalla de Junín'); f(8, 30, 'Santa Rosa de Lima'); f(10, 8, 'Combate de Angamos'); f(11, 1, 'Todos los Santos'); f(12, 8, 'Inmaculada Concepción'); f(12, 9, 'Batalla de Ayacucho'); f(12, 25, 'Navidad'); MAD(nth(5, 0, 2)); PAD(nth(6, 0, 3)); },
    CL: () => { f(1, 1, 'Año Nuevo'); VS(); add(eo(-1), 'Sábado Santo'); f(5, 1, 'Día del Trabajo'); f(5, 21, 'Glorias Navales'); add(clSol(), 'Día de los Pueblos Indígenas'); add(clMv(D(6, 29)), 'San Pedro y San Pablo'); f(7, 16, 'Virgen del Carmen'); f(8, 15, 'Asunción de la Virgen'); f(9, 18, 'Independencia Nacional'); f(9, 19, 'Glorias del Ejército'); add(clMv(D(10, 12)), 'Encuentro de Dos Mundos'); add(clEv(D(10, 31)), 'Día de las Iglesias Evangélicas'); f(11, 1, 'Todos los Santos'); f(12, 8, 'Inmaculada Concepción'); f(12, 25, 'Navidad'); MAD(nth(5, 0, 2)); PAD(nth(6, 0, 3)); },
    CO: () => { f(1, 1, 'Año Nuevo'); add(toMon(D(1, 6)), 'Día de los Reyes Magos'); add(toMon(D(3, 19)), 'Día de San José'); JS(); VS(); f(5, 1, 'Día del Trabajo'); add(eo(43), 'Ascensión del Señor'); add(eo(64), 'Corpus Christi'); add(eo(71), 'Sagrado Corazón'); add(toMon(D(6, 29)), 'San Pedro y San Pablo'); f(7, 20, 'Día de la Independencia'); f(8, 7, 'Batalla de Boyacá'); add(toMon(D(8, 15)), 'Asunción de la Virgen'); add(toMon(D(10, 12)), 'Día de la Raza'); add(toMon(D(11, 1)), 'Todos los Santos'); add(toMon(D(11, 11)), 'Independencia de Cartagena'); f(12, 8, 'Inmaculada Concepción'); f(12, 25, 'Navidad'); MAD(nth(5, 0, 2)); PAD(nth(6, 0, 3)); },
    AR: () => { f(1, 1, 'Año Nuevo'); CAR(); f(3, 24, 'Día de la Memoria'); f(4, 2, 'Día de Malvinas'); JS(1); VS(); f(5, 1, 'Día del Trabajo'); f(5, 25, 'Revolución de Mayo'); add(arMv(D(6, 17)), 'Paso a la Inmortalidad de Güemes'); f(6, 20, 'Día de la Bandera'); f(7, 9, 'Día de la Independencia'); add(arMv(D(8, 17)), 'Paso a la Inmortalidad de San Martín'); add(arMv(D(10, 12)), 'Día de la Diversidad Cultural'); add(arMv(D(11, 20)), 'Día de la Soberanía Nacional'); f(12, 8, 'Inmaculada Concepción'); f(12, 25, 'Navidad'); MAD(nth(10, 0, 3)); PAD(nth(6, 0, 3)); },
    EC: () => { f(1, 1, 'Año Nuevo'); CAR(); VS(); f(5, 1, 'Día del Trabajo'); f(5, 24, 'Batalla de Pichincha'); f(8, 10, 'Primer Grito de Independencia'); f(10, 9, 'Independencia de Guayaquil'); f(11, 2, 'Día de los Difuntos'); f(11, 3, 'Independencia de Cuenca'); f(12, 25, 'Navidad'); MAD(nth(5, 0, 2)); PAD(nth(6, 0, 3)); },
    BO: () => { f(1, 1, 'Año Nuevo'); f(1, 22, 'Estado Plurinacional'); CAR(); VS(); f(5, 1, 'Día del Trabajo'); add(eo(60), 'Corpus Christi'); f(6, 21, 'Año Nuevo Andino Amazónico'); f(8, 6, 'Día de la Independencia'); f(11, 2, 'Todos Santos'); f(12, 25, 'Navidad'); f(5, 27, 'Día de la Madre', 1); f(3, 19, 'Día del Padre', 1); },
    VE: () => { f(1, 1, 'Año Nuevo'); CAR(); JS(); VS(); f(4, 19, 'Declaración de la Independencia'); f(5, 1, 'Día del Trabajo'); f(6, 24, 'Batalla de Carabobo'); f(7, 5, 'Día de la Independencia'); f(7, 24, 'Natalicio de Simón Bolívar'); f(10, 12, 'Día de la Resistencia Indígena'); f(12, 24, 'Nochebuena'); f(12, 25, 'Navidad'); f(12, 31, 'Fin de Año'); MAD(nth(5, 0, 2)); PAD(nth(6, 0, 3)); },
    UY: () => { f(1, 1, 'Año Nuevo'); f(1, 6, 'Día de Reyes'); CAR(); add(eo(-3), 'Semana de Turismo'); add(eo(-2), 'Semana de Turismo'); f(4, 19, 'Desembarco de los 33 Orientales'); f(5, 1, 'Día del Trabajo'); f(5, 18, 'Batalla de Las Piedras'); f(6, 19, 'Natalicio de Artigas'); f(7, 18, 'Jura de la Constitución'); f(8, 25, 'Declaratoria de la Independencia'); f(10, 12, 'Día de la Diversidad Cultural'); f(11, 2, 'Día de los Difuntos'); f(12, 25, 'Día de la Familia'); MAD(nth(5, 0, 2)); PAD(nth(7, 0, 2)); },
    PY: () => { f(1, 1, 'Año Nuevo'); f(3, 1, 'Día de los Héroes'); JS(); VS(); f(5, 1, 'Día del Trabajo'); f(5, 14, 'Independencia Nacional'); f(5, 15, 'Independencia · Día de la Madre'); f(6, 12, 'Paz del Chaco'); f(8, 15, 'Fundación de Asunción'); f(9, 29, 'Batalla de Boquerón'); f(12, 8, 'Virgen de Caacupé'); f(12, 25, 'Navidad'); PAD(nth(6, 0, 2)); },
    GT: () => { f(1, 1, 'Año Nuevo'); JS(); VS(); add(eo(-1), 'Sábado Santo'); f(5, 1, 'Día del Trabajo'); f(6, 30, 'Día del Ejército'); f(9, 15, 'Día de la Independencia'); f(10, 20, 'Revolución de 1944'); f(11, 1, 'Todos los Santos'); f(12, 24, 'Nochebuena'); f(12, 25, 'Navidad'); f(12, 31, 'Fin de Año'); f(5, 10, 'Día de la Madre', 1); f(6, 17, 'Día del Padre', 1); },
    CR: () => { f(1, 1, 'Año Nuevo'); JS(); VS(); f(4, 11, 'Día de Juan Santamaría'); f(5, 1, 'Día del Trabajo'); f(7, 25, 'Anexión de Guanacaste'); f(8, 2, 'Virgen de los Ángeles'); f(8, 15, 'Día de la Madre'); f(8, 31, 'Día de la Persona Negra'); f(9, 15, 'Día de la Independencia'); f(12, 1, 'Abolición del Ejército'); f(12, 25, 'Navidad'); PAD(nth(6, 0, 3)); },
    DO: () => { f(1, 1, 'Año Nuevo'); f(1, 6, 'Día de Reyes'); f(1, 21, 'Virgen de la Altagracia'); f(1, 26, 'Día de Duarte'); f(2, 27, 'Día de la Independencia'); VS(); f(5, 1, 'Día del Trabajo'); add(eo(60), 'Corpus Christi'); f(8, 16, 'Día de la Restauración'); f(9, 24, 'Virgen de las Mercedes'); f(11, 6, 'Día de la Constitución'); f(12, 25, 'Navidad'); MAD(last(5, 0)); PAD(last(7, 0)); },
    ES: () => { f(1, 1, 'Año Nuevo'); f(1, 6, 'Día de Reyes'); JS(); VS(); f(5, 1, 'Día del Trabajo'); f(8, 15, 'Asunción de la Virgen'); f(10, 12, 'Fiesta Nacional de España'); f(11, 1, 'Todos los Santos'); f(12, 6, 'Día de la Constitución'); f(12, 8, 'Inmaculada Concepción'); f(12, 25, 'Navidad'); MAD(nth(5, 0, 1)); f(3, 19, 'Día del Padre', 1); },
    US: () => { f(1, 1, 'Año Nuevo'); add(nth(1, 1, 3), 'Día de Martin Luther King'); add(nth(2, 1, 3), 'Día de los Presidentes'); add(last(5, 1), 'Día de los Caídos'); f(6, 19, 'Juneteenth'); f(7, 4, 'Día de la Independencia'); add(nth(9, 1, 1), 'Día del Trabajo'); add(nth(10, 1, 2), 'Día de la Raza'); f(11, 11, 'Día de los Veteranos'); add(nth(11, 4, 4), 'Acción de Gracias'); f(12, 25, 'Navidad'); MAD(nth(5, 0, 2)); PAD(nth(6, 0, 3)); }
  };
  if (R[c]) { R[c](); f(2, 14, 'San Valentín', 1); add(E, 'Domingo de Pascua', 1); f(10, 31, 'Halloween', 1); f(12, 24, 'Nochebuena', 1); f(12, 31, 'Fin de Año', 1); }
  return (_hol[ck] = H);
}
const holOf = k => holidays(+k.slice(0, 4))[k] || [];
const holOff = k => holOf(k).some(x => !x.o);
function holUpcoming(n = 6) {
  const out = []; for (let i = 0; i < 400 && out.length < n; i++) { const k = iso(addDays(new Date(), i)), h = holOf(k).filter(x => !x.o); if (h.length) out.push([k, h.map(x => x.n).join(' · ')]); }
  return out;
}

const holBar = k => holOf(k).sort((a, b) => a.o - b.o).map(x => `<div class="ag-hol ${x.o ? 'o' : ''}">${x.o ? '📌' : '🎉'} <b>${x.o ? 'Fecha especial' : 'Feriado'}</b> ${esc(x.n)}</div>`).join('');
const holSel = id => `<select class="hsel" id="${id}" aria-label="País de los feriados">${Object.entries(HOL_C).map(([k, n]) => `<option value="${k}"${k === holCountry() ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
const holAv = () => { const t = holOf(today()).filter(x => !x.o), m = holOf(iso(addDays(new Date(), 1))).filter(x => !x.o); return (t.length ? `<div class="av next"><b>🎉</b><div><b style="font-size:20px">Hoy es feriado: ${esc(t[0].n)}</b><small>¡Disfruta tu día libre!</small></div></div>` : '') + (m.length ? `<div class="av"><b>🎉</b><div>Mañana es feriado: ${esc(m[0].n)}<small>Planifica tu día con Pinwi</small></div></div>` : ''); };
const fechaLarga = k => { const d = parseISO(k); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
