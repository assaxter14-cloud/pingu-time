/* Pingu-Time · Gamificación: niveles de jugador, regalo diario, insignias, tienda y retos
   Módulo 9 de 11 — se carga en orden desde app.html (comparten el ámbito global). */
'use strict';

/* ---------- Toque premium: niveles de jugador, regalo diario, insignias, Pinwi interactivo ---------- */
// Vibra solo si el usuario ya tocó la pantalla (los navegadores bloquean la vibración antes de eso)
const buzz = p => { try { if (S.sound && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch {} };
Object.assign(SFX, {
  click: () => { tone(880, .04, 'triangle', .05); buzz(8); },
  done: () => { [659, 784, 988, 1319].forEach((f, i) => tone(f, .18, 'triangle', .08, i * .08)); tone(1319, .35, 'sine', .04, .32); buzz([18, 40, 28]); },
  coin: () => { tone(988, .07, 'square', .04); tone(1319, .16, 'square', .04, .07); },
  squeak: () => { tone(700, .12, 'sine', .07, 0, 1200); tone(1100, .1, 'sine', .05, .1, 800); buzz(12); },
  badge: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .2, 'triangle', .07, i * .1)); buzz([30, 50, 30, 50, 60]); },
  err: () => { tone(260, .16, 'triangle', .06, 0, 160); buzz(60); }
});
const RANKS = ['Pingüino novato', 'Explorador del hielo', 'Guardián del iglú', 'Maestro polar', 'Leyenda de la aurora'];
const lvlOf = xp => Math.floor((xp || 0) / 150) + 1;
const rankOf = l => RANKS[Math.min(RANKS.length - 1, Math.floor((l - 1) / 2))];
function gainXP(n) { const before = lvlOf(S.xp); S.xp += n; S.coins = (S.coins || 0) + n; if (lvlOf(S.xp) > before) setTimeout(showLevelUp, 2300); }
function modalFx(html, onOk) {
  const m = $('#modal'); m.innerHTML = `<div class="fx">${html}</div>`; m.hidden = false;
  const close = () => { m.hidden = true; onOk && onOk(); };
  $('#mOk') && ($('#mOk').onclick = close); m.onclick = e => { if (e.target === m) close(); };
}
function burst(n = 46) {
  const cs = ['#f0b93e', '#a6dcef', '#ffffff', '#f0a38a', '#a8d5a0'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i'); c.className = 'confetti';
    c.style.cssText = `left:${STAGE.w / 2}px;top:${STAGE.h * .42}px;background:${cs[i % 5]};--dx:${(Math.random() - .5) * 1000}px;--dy:${(Math.random() - .25) * 800}px;${i % 3 ? '' : 'border-radius:50%'}`;
    $('#stage').appendChild(c); setTimeout(() => c.remove(), 1700);
  }
}
function showLevelUp() {
  if (!$('#modal').hidden) return setTimeout(showLevelUp, 1500);
  const l = lvlOf(S.xp);
  modalFx(`<div class="lvlup"><div class="rays"></div><img src="img/peng-happy.webp" alt=""><small>¡Subiste de nivel!</small><h3>Nivel ${l}</h3><p>Ahora eres <b>${rankOf(l)}</b></p><button class="gold" id="mOk">¡Genial!</button></div>`);
  SFX.win(); buzz([40, 60, 40, 60, 120]); burst();
}
// Regalo diario: cuanto más seguido entras, mejor premio
function dailyReward() {
  if (S.daily === today() || $('#app').hidden) return;
  if (!$('#modal').hidden) return setTimeout(dailyReward, 2500);
  const ds = S.daily === iso(addDays(new Date(), -1)) ? (S.dailyStreak || 0) + 1 : 1, gift = Math.min(7, ds) * 5;
  modalFx(`<div class="daily"><small>Regalo diario · Día ${ds}</small><h3>¡Pinwi te trajo algo!</h3>
    <div class="week">${[1, 2, 3, 4, 5, 6, 7].map(d => `<span class="${d < Math.min(7, ds) ? 'got' : d === Math.min(7, ds) ? 'now' : ''}">${d === 7 ? '💎' : '❄'}<em>${d * 5}</em></span>`).join('')}</div>
    <button class="chest" id="chest" aria-label="Abrir regalo">🎁</button><p id="dTxt">Toca el regalo para abrirlo</p><button class="gold" id="mOk" hidden>¡Gracias, Pinwi!</button></div>`);
  $('#chest').onclick = () => {
    const c = $('#chest'); if (c.classList.contains('open')) return;
    c.classList.add('open'); c.textContent = '✨'; S.daily = today(); S.dailyStreak = ds; ensureWk(); S.wk.gifts++; gainXP(gift); save(); renderSide();
    $('#dTxt').innerHTML = `<b class="plus">+${gift} XP</b><br>Vuelve mañana por más 🐧`; $('#mOk').hidden = false;
    SFX.coin(); setTimeout(SFX.done, 150); burst(30);
  };
}
// Insignias
const BADGES = [
  ['first', '🐣', 'Primer paso', 'Completa tu primera misión', s => s.acts.some(a => a.done)],
  ['day', '🏆', 'Día perfecto', 'Completa todas las misiones de un día', s => !!s.lastStreak],
  ['early', '🌅', 'Madrugador', 'Completa una misión antes de las 9', s => !!s.early],
  ['plan', '🗓️', 'Organizado', 'Ten 6 actividades agendadas', s => s.acts.length >= 6],
  ['s3', '🔥', 'En llamas', 'Racha de 3 días', s => Math.max(s.best || 0, s.streak) >= 3],
  ['n10', '⭐', 'Imparable', 'Completa 10 misiones', s => s.acts.filter(a => a.done).length >= 10],
  ['s7', '💎', 'Leyenda', 'Racha de 7 días', s => Math.max(s.best || 0, s.streak) >= 7],
  ['link', '☁️', 'A salvo', 'Vincula tu cuenta', s => !!s.linked]
];
function checkBadges() {
  S.badges = S.badges || {};
  const nw = BADGES.filter(b => !S.badges[b[0]] && b[4](S)); if (!nw.length) return;
  nw.forEach((b, i) => { S.badges[b[0]] = today(); setTimeout(() => { SFX.badge(); toast(`🏅 ¡Insignia nueva! ${b[1]} ${b[2]}`); aviso(`Ganaste la insignia ${b[1]} ${b[2]}`, '🏅'); }, 1400 + i * 2200); });
  save();
}
const badgesHTML = () => `<div class="pf-badges"><b>Insignias · ${Object.keys(S.badges || {}).length}/${BADGES.length}</b><div>${BADGES.map(b => `<span class="${S.badges && S.badges[b[0]] ? 'on' : ''}" title="${b[3]}"><i>${b[1]}</i>${b[2]}<small>${b[3]}</small></span>`).join('')}</div></div>`;
// Pinwi reacciona al tocarlo
const PHRASES = ['¡Hola! 🐧', '¡Tú puedes con todo hoy!', '¿Organizamos algo juntos?', '¡Me haces cosquillas! ❄️', 'Cada misión cuenta ⭐', 'Un pasito a la vez 🐾', '¡Vamos por esa racha! 🔥', 'Recuerda tomar agua 💧'];
function pinwiTap(el) {
  el.classList.remove('boing'); void el.offsetWidth; el.classList.add('boing'); SFX.squeak();
  const p = PHRASES[Math.floor(Math.random() * PHRASES.length)];
  if (!isPort() && !$('#app').hidden) speak(p); else toast(p);
}
// Modo noche automático (19:00–6:00) con estrellas
function applyTime() { const h = new Date().getHours(); $('#stage').classList.toggle('night', h >= 19 || h < 6); }
function swapAnim() { const v = view(); v.classList.remove('swap'); void v.offsetWidth; v.classList.add('swap'); }
// Pantalla de carga: precarga lo esencial y desaparece suave
const ALL_IMG = ['mountains', ...(S.theme && S.theme !== 'winter' ? [`mountains-${S.theme}`, `map-niveles-${S.theme}`] : []), 'map-niveles', 'board-cal', 'banner', 'bubble', 'mic', 'peng', 'peng-wave', 'peng-happy', 'cabin', 'board-login'];
const warmed = [];
function warmAll() {
  const go = () => ALL_IMG.forEach((f, i) => setTimeout(() => { const im = new Image(); im.decoding = 'async'; im.src = `img/${f.includes('.') ? f : f + '.webp'}`; (im.decode ? im.decode() : Promise.resolve()).catch(() => {}); warmed.push(im); }, i * 60));
  'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 300);
}
async function splash() {
  const sp = $('#splash'), bar = $('#splash i'), list = ['sky', 'planet', 'logo-start-pixel', 'peng-happy', 'board-login', 'cabin'];
  if (/[?&](demo|captura)\b/.test(location.search)) { sp.remove(); warmAll(); return; }   // modo demo / capturas: sin pantalla de carga
  let n = 0;
  await Promise.race([Promise.all(list.map(f => new Promise(r => { const im = new Image(); im.onload = im.onerror = () => { n++; bar.style.width = n / list.length * 100 + '%'; r(); }; im.src = `img/${f.includes('.') ? f : f + '.webp'}`; }))), new Promise(r => setTimeout(r, 3500))]);
  bar.style.width = '100%'; setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 600); }, 250);
  warmAll();
}

/* ---------- Tienda de Pinwi (❄ copos) y retos semanales ---------- */
const ITEMS = [
  ['bow', 'hat', 'bow', 'Moño', 60], ['cap', 'hat', 'cap', 'Gorra', 80], ['top', 'hat', 'top', 'Sombrero de copa', 120],
  ['phones', 'hat', 'phones', 'Audífonos', 140], ['grad', 'hat', 'grad', 'Birrete', 150], ['crown', 'hat', 'crown', 'Corona real', 300],
  ['nerd', 'eyes', 'nerd', 'Lentes', 70], ['shades', 'eyes', 'shades', 'Lentes de sol', 100],
  ['flower', 'neck', 'flower', 'Flor', 50], ['medal', 'neck', 'medal', 'Medalla', 200]
];
const accHTML = () => { const out = {}; Object.entries((typeof SEASON_WEAR !== 'undefined' && SEASON_WEAR[S.theme]) || {}).forEach(([sl, e]) => { out[sl] = e; }); Object.entries(S.equip || {}).forEach(([sl, id]) => { const it = ITEMS.find(i => i[0] === id); if (it) out[sl] = it[2]; }); return Object.entries(out).map(([sl, e]) => `<i class="acc ${sl} a-${e}">${PIX.acc(e)}</i>`).join(''); };
const pwHTML = (img, p, cls = '') => `<div class="pw ${cls}" data-p="${p}"><img src="img/${img}.webp" alt=""><i class="scarf"></i><span class="accs">${accHTML()}</span></div>`;
function openShop() {
  S.owned = S.owned || {}; S.equip = S.equip || {};
  modalFx(`<div class="shop"><div class="shop-top">${pwHTML('peng-wave', 'wave', 'big')}<div><h3>Tienda de Pinwi</h3><p class="coins">❄ ${S.coins || 0} copos</p><small>Pinwi lo lleva puesto en el botón de abajo, el mapa, la Agenda y tu Perfil. Ganas 1 copo por cada XP.</small></div></div>
    <div class="items">${ITEMS.map(([id, slot, ic, name, price]) => { const own = S.owned[id], eq = S.equip[slot] === id;
      return `<button class="item ${own ? 'own' : ''} ${eq ? 'eq' : ''}" data-it="${id}"><i>${PIX.acc(ic, 'it-ic')}</i><b>${name}</b><span>${eq ? '✓ Usando' : own ? 'Usar' : '❄ ' + price}</span></button>`; }).join('')}</div>
    <button class="gold" id="mOk">Listo</button></div>`);
  $$('.item', $('#modal')).forEach(b => b.onclick = () => {
    const [id, slot, ic, name, price] = ITEMS.find(i => i[0] === b.dataset.it);
    if (S.equip[slot] === id) { delete S.equip[slot]; SFX.click(); }
    else if (S.owned[id]) { S.equip[slot] = id; SFX.squeak(); }
    else if ((S.coins || 0) >= price) { S.coins -= price; S.owned[id] = true; S.equip[slot] = id; SFX.coin(); setTimeout(SFX.done, 120); burst(24); toast(`${ic} ¡Pinwi ya lo lleva puesto! Míralo abajo 👇`); }
    else { SFX.err(); return toast(`Te faltan ❄ ${price - (S.coins || 0)} copos`); }
    save(); applyLooks(); renderSide(); openShop();
    const pin = $('.bnav .pin'); if (pin) { pin.classList.remove('boing'); void pin.offsetWidth; pin.classList.add('boing'); }
  });
}
const wkKey = () => iso(monday(new Date()));
function ensureWk() { if (!S.wk || S.wk.id !== wkKey()) S.wk = { id: wkKey(), chat: 0, gifts: 0, claimed: {}, told: {} }; }
const inWk = d => { const a = wkKey(), b = iso(addDays(monday(new Date()), 6)); return d >= a && d <= b; };
const CH_POOL = [
  { id: 'n10', ic: '⭐', t: 'Completa 10 niveles', goal: 10, r: 60, p: () => S.acts.filter(a => a.done && inWk(a.date)).length },
  { id: 'ag8', ic: '🗓️', t: 'Agenda 8 actividades', goal: 8, r: 40, p: () => S.acts.filter(a => inWk(a.date)).length },
  { id: 'pd3', ic: '🏆', t: 'Logra 3 días perfectos', goal: 3, r: 80, p: () => { let c = 0; const m = monday(new Date()); for (let i = 0; i < 7; i++) { const l = dayActs(iso(addDays(m, i))); if (l.length && l.every(a => a.done)) c++; } return c; } },
  { id: 'chat5', ic: '💬', t: 'Pídele 5 cosas a Pinwi', goal: 5, r: 30, p: () => S.wk.chat || 0 },
  { id: 'early2', ic: '🌅', t: 'Completa 2 misiones antes de las 9', goal: 2, r: 70, p: () => S.acts.filter(a => a.doneAt && inWk(a.date) && new Date(a.doneAt).getHours() < 9).length },
  { id: 'gift5', ic: '🎁', t: 'Abre 5 regalos diarios', goal: 5, r: 50, p: () => S.wk.gifts || 0 }
];
function weekChallenges() { ensureWk(); const w = Math.floor((monday(new Date()).getTime() + 3 * 864e5) / 6048e5); return [0, 1, 2].map(i => CH_POOL[(w + i * 2) % CH_POOL.length]); }
const chStat = c => { const v = Math.min(c.goal, c.p()); return { v, ok: v >= c.goal, got: !!S.wk.claimed[c.id] }; };
function checkChallenges() {
  weekChallenges().forEach(c => { const s = chStat(c); if (s.ok && !s.got && !S.wk.told[c.id]) { S.wk.told[c.id] = 1; save(); setTimeout(() => { SFX.badge(); toast(`🏆 ¡Reto cumplido! ${c.ic} Reclama ❄ ${c.r}`); }, 1600); } });
}
function openChallenges() {
  const list = weekChallenges(), left = 7 - ((new Date().getDay() + 6) % 7);
  modalFx(`<div class="chal"><h3>Retos de la semana</h3><small>Se renuevan cada lunes · ${left === 1 ? 'último día' : `quedan ${left} días`}</small>
    ${list.map(c => { const s = chStat(c); return `<div class="ch ${s.ok ? 'ok' : ''}"><i>${c.ic}</i><div><b>${c.t}</b><div class="cbar"><span style="width:${s.v / c.goal * 100}%"></span></div><small>${s.v} / ${c.goal}</small></div>${s.got ? '<em>✓ Hecho</em>' : s.ok ? `<button class="btn blue" data-claim="${c.id}">+❄ ${c.r}</button>` : `<em>❄ ${c.r}</em>`}</div>`; }).join('')}
    <button class="gold" id="mOk">Cerrar</button></div>`);
  $$('[data-claim]', $('#modal')).forEach(b => b.onclick = () => {
    const c = CH_POOL.find(x => x.id === b.dataset.claim); S.wk.claimed[c.id] = 1; S.chDone = (S.chDone || 0) + 1; S.coins = (S.coins || 0) + c.r; gainXP(20);
    aviso(`Reto cumplido: ${c.t}. +❄ ${c.r} y +20 XP`, '🏆'); save(); SFX.coin(); setTimeout(SFX.win, 150); burst(36); renderSide(); openChallenges();
  });
}
const actBtns = () => { ensureWk(); const n = weekChallenges().filter(c => chStat(c).ok).length; return `<div class="prog-act"><button class="btn" data-open="retos">🏆 Retos <em>${n}/3</em></button><button class="btn" data-open="tienda">🛍️ Tienda</button><button class="btn" data-open="temas">🎨 Temas</button></div>`; };
