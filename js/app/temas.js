/* Pingu-Time · Temas de temporada, accesorios y amigos de Pinwi
   Módulo 10 de 11 — se carga en orden desde app.html (comparten el ámbito global). */
'use strict';

/* ---------- Temas de temporada (se desbloquean jugando) ---------- */
const THEMES = [
  ['winter', '❄️', 'Invierno', 'Disponible', () => true, 'linear-gradient(#bfe3f8,#ffffff)', '❄️ ¡Volvió el invierno!'],
  ['spring', '🌸', 'Primavera', 'Disponible', () => true, 'linear-gradient(#ffd3ea,#c4ecaa)', '🌸 ¡Llegó la primavera!'],
  ['summer', '☀️', 'Verano', 'Disponible', () => true, 'linear-gradient(#bfe6ff,#ffe2a0)', '☀️ ¡Bienvenido el verano!'],
  ['autumn', '🍂', 'Otoño', 'Disponible', () => true, 'linear-gradient(#ffc9a6,#f2a874)', '🍂 ¡Llegó el otoño!']
];
function applyTheme(fx, forced) {
  const id = forced || (S && S.theme) || 'winter', st = $('#stage');
  THEMES.forEach(t => st.classList.toggle('t-' + t[0], t[0] === id));
  try { localStorage.setItem('pingu-theme', id); } catch {}
  const sfx = id === 'winter' ? '' : '-' + id, sw = (sel, src) => { const el = $(sel); if (el && el.getAttribute('src') !== src) el.setAttribute('src', src); };
  sw('#app>.cover', `img/mountains${sfx}.webp`);
  if (fx) { const f = document.createElement('i'); f.className = 'theme-flash'; st.appendChild(f); setTimeout(() => f.remove(), 900); }
}
const themesHTML = () => `<div class="pf-themes"><b>🎨 Temas de temporada</b><div>${THEMES.map(([id, ic, n, req, ok, bg]) => { const un = ok(), on = (S.theme || 'winter') === id;
  return `<button class="th ${un ? '' : 'lock'} ${on ? 'on' : ''}" data-theme="${id}" style="--bg:${bg}"><i>${un ? ic : '🔒'}</i><b>${n}</b><small>${on ? '✓ Activo' : un ? 'Usar' : req}</small></button>`; }).join('')}</div></div>`;
function setTheme(id) {
  const t = THEMES.find(x => x[0] === id); if (!t) return;
  if (!t[4]()) { SFX.err(); return toast(`🔒 ${t[2]}: ${t[3].toLowerCase()} para desbloquearlo`); }
  if ((S.theme || 'winter') === id) return;
  S.theme = id; save(); applyTheme(true); SFX.win(); buzz([30, 40, 60]); burst(30); toast(t[6] + (BUDDY[id] ? ` ${BUDDY[id].ic} ${BUDDY[id].name} acompaña a Pinwi` : '')); render();
  $$('.pf-themes').forEach(el => { el.outerHTML = themesHTML(); });
}
function openThemes() { modalFx(`<div class="chal"><h3>Temas de temporada</h3><small>Cambia el paisaje de tu app cuando quieras ✨</small>${themesHTML()}<button class="gold" id="mOk">Listo</button></div>`); }

/* ---------- Accesorios de temporada y sprites pixel (amigos de Pinwi) ---------- */
const SEASON_WEAR = { summer: { eyes: 'shades', hat: 'straw' }, spring: { neck: 'flower' }, autumn: { hat: 'beanie' } };
function spr(map, pal, x, y, c) {
  let s = '';
  map.forEach((row, j) => { let i = 0; while (i < row.length) { const col = pal[row[i]]; if (!col) { i++; continue; } let k = i; while (k < row.length && row[k] === row[i]) k++; s += `<rect x="${x + i * c}" y="${y + j * c}" width="${(k - i) * c}" height="${c}" fill="${col}"/>`; i = k; } });
  return s;
}

/* ---------- Amigos de temporada de Pinwi ---------- */
const BUDDY = {
  spring: { name: 'Coni', ic: '🐰', pal: { K: '#6b6b7a', W: '#ffffff', P: '#ffb6cf', E: '#2b1a0e', N: '#ff8fb0' },
    map: ['..KK....KK..', '.KWPK..KPWK.', '.KWPK..KPWK.', '.KWPK..KPWK.', '..KWKKKKWK..', '.KWWWWWWWWK.', 'KWWEWWWWEWWK', 'KWWWWNNWWWWK', 'KWPWWWWWWPWK', '.KWWWWWWWWK.', '.KWWWWWWWWK.', 'KWWWWWWWWWWK', 'KWWWWWWWWWWK', '.KWWKKKKWWK.', '..KK....KK..'],
    says: ['¡Hola, soy Coni! 🐰', '¡A saltar misiones juntos!', 'Las flores crecen paso a paso 🌸', '¡Pinwi y yo creemos en ti!'] },
  summer: { name: 'Tito', ic: '🐢', pal: { K: '#24402a', S: '#3f9b4f', s: '#2f7a3c', L: '#9ed36a', E: '#1a1a1a' },
    map: ['......KKKKK.......', '....KKSsSsSKK.....', '...KSsSSsSSsSK.KKK', '..KSSsSSSsSSsSKLLLK', '..KSSSsSSSsSSSKLELK', '..KKKKKKKKKKKKKLLLK', '...KLLK....KLLK.KK.', '...KKK......KKK....'],
    says: ['¡Soy Tito! Despacito pero seguro 🐢', '¡Qué buen día de playa para avanzar!', 'Una misión a la vez ☀️', '¡No olvides el bloqueador!'] },
  autumn: { name: 'Zuri', ic: '🐿️', pal: { K: '#5a2e12', O: '#e0782f', o: '#f6b06e', T: '#c9661e', E: '#1a1a1a', N: '#2b1a0e' },
    map: ['.......KKK....', '......KTTTK...', '.KK..KTTOTTK..', 'KOOK.KTOOTTK..', 'KOOOKKTTOTTK..', '.KOOOOKTTTK...', 'KOOEOOOKTTK...', 'KOOOOOOKTK....', '.KONOOoKK.....', '..KOOooOK.....', '..KOoooOK.....', '.KOOoooOOK....', '.KOOK.KOOK....', '..KK...KK.....'],
    says: ['¡Soy Zuri! Guardo tus logros como bellotas 🐿️', '¡Hojitas y misiones, a por ellas! 🍂', 'Paso a paso se llena la despensa', '¡Qué bonito atardecer para avanzar!'] }
};
function buddySVG(key) { const b = BUDDY[key]; if (!b) return ''; const w = Math.max(...b.map.map(r => r.length)), h = b.map.length; return `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${spr(b.map, b.pal, 0, 0, 1)}</svg>`; }
function buddyHTML(cls = '') {
  const b = BUDDY[S.theme]; if (!b) return '';
  const w = Math.max(...b.map.map(r => r.length)), h = b.map.length;
  return `<span class="buddy ${cls}" title="${b.name}"><svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${spr(b.map, b.pal, 0, 0, 1)}</svg></span>`;
}
function buddyTap(el) {
  const b = BUDDY[S.theme]; if (!b) return;
  el.classList.remove('boing'); void el.offsetWidth; el.classList.add('boing'); SFX.squeak();
  toast(`${b.ic} ${b.says[Math.floor(Math.random() * b.says.length)]}`);
}
