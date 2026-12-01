/* Pingu-Time · Escenario, inicio de sesión, bienvenida y arranque de la app
   Módulo 11 de 11 — se carga en orden desde app.html (comparten el ámbito global). */
'use strict';

/* ---------- Escenario, cuentas e inicio ---------- */
let STAGE = { w: 1280, h: 720, k: 1 }, lgMode = 'login';
const ACC = 'pingu-accounts', SES = 'pingu-session';
const accts = () => { try { return JSON.parse(localStorage.getItem(ACC)) || {}; } catch { return {}; } };
const weakHash = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of s) { const k = c.codePointAt(0); a = Math.imul(a ^ k, 2654435761); b = Math.imul(b ^ k, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (b >>> 0).toString(16) + (a >>> 0).toString(16); };
async function hashPw(pw, salt) {
  if (window.crypto && crypto.subtle) { const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pw)); return 's' + [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  return 'w' + weakHash(salt + ':' + pw);
}
function useKey(k) { KEY = 'pingu-time-v1:' + k; S = load(); }
const ZOOM = window.CSS && CSS.supports('zoom', '0.5');
function fit() {
  const W = innerWidth, H = innerHeight, port = W / H < .85, st = $('#stage');
  const sw = port ? 720 : Math.max(1180, Math.round(720 * W / H)), sh = port ? Math.max(1100, Math.round(720 * H / W)) : 720, k = Math.min(W / sw, H / sh);
  if (ZOOM) Object.assign(st.style, { width: sw + 'px', height: sh + 'px', transform: 'none', zoom: k, left: (W - sw * k) / 2 / k + 'px', top: (H - sh * k) / 2 / k + 'px' });
  else Object.assign(st.style, { width: sw + 'px', height: sh + 'px', transform: `scale(${k})`, left: (W - sw * k) / 2 + 'px', top: (H - sh * k) / 2 + 'px' });
  const was = st.classList.contains('port'); st.classList.toggle('port', port); st.classList.add('ready'); STAGE = { w: sw, h: sh, k }; if (was !== port && !$('#app').hidden) render();
}
function showScreen(id) { ['welcome', 'login', 'app'].forEach(s => { $('#' + s).hidden = s !== id; }); }
function startApp() {
  showScreen('app'); if (S.coins == null) S.coins = S.xp || 0; checkStreak(); applyLooks(); applyTime(); setTimeout(dailyReward, 1100); nivDate = today(); calDay = today(); calView = null; setTab('calendario'); scheduleReminders();
  const p = todayActs().find(m => !m.done);
  speak(`¡Hola${S.user && S.user !== 'Invitado' ? ' ' + S.user : ''}! ${p ? 'Tu siguiente misión es ' + p.title.toLowerCase() + '.' : 'Escríbeme o háblame y organizamos tu semana juntos.'}`);
}
function setMode(m) {
  lgMode = m; const f = $('#lgForm'), c = m === 'create', on = !!fb;
  $('#login').classList.toggle('create', c);
  $('.t1', f).classList.toggle('on', !c); $('.t2', f).classList.toggle('on', c);
  f.user.placeholder = !c && on ? 'Correo o usuario' : 'Usuario'; f.user.type = 'text'; f.user.inputMode = !c && on ? 'email' : 'text';
  f.pass.placeholder = c ? 'Gmail' : 'Contraseña'; f.pass.type = c ? 'email' : 'password'; f.pass.autocomplete = c ? 'email' : 'current-password';
  f.pass2.hidden = !c; $('#lgEnter').hidden = c;
  f.user.value = f.pass.value = f.pass2.value = '';
}
const bad = msg => { toast(msg); SFX.err(); };
async function doLogin() {
  const f = $('#lgForm'), u = f.user.value.trim(), pw = f.pass.value;
  if (!u || !pw) return bad('Completa usuario y contraseña');
  if (fb) {
    let mail = u; if (!u.includes('@')) { let m = {}; try { m = JSON.parse(localStorage.getItem('pingu-unames') || '{}'); } catch {} mail = m[u.toLowerCase()];
      if (!mail) return bad('Escribe el correo con el que creaste tu cuenta (ej: nombre@gmail.com). Si entraste con Google, toca "Continuar con Google".'); }
    try { await fb.A.signInWithEmailAndPassword(fb.auth, mail, pw); SFX.win(); } catch (x) { bad(FB_ERR[x.code] || 'No se pudo entrar'); } return;
  }
  const id = u.toLowerCase(), a = accts()[id];
  if (!a) return bad('Ese usuario no existe. Toca REGISTRARSE');
  if (a.h !== await hashPw(pw, a.s)) return bad('Contraseña incorrecta');
  try { localStorage.setItem(SES, id); } catch {}
  useKey(id); S.user = S.user || a.name; save(); SFX.win(); startApp();
}
async function doCreate() {
  const f = $('#lgForm'), u = f.user.value.trim(), mail = f.pass.value.trim(), pw = f.pass2.value;
  if (u.length < 2) return bad('Elige un usuario (mínimo 2 letras)');
  if ((fb || mail) && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) return bad('Escribe un Gmail válido');
  if (pw.length < (fb ? 6 : 4)) return bad(`La contraseña necesita al menos ${fb ? 6 : 4} caracteres`);
  if (fb) { try { pendingName = u; try { const m = JSON.parse(localStorage.getItem('pingu-unames') || '{}'); m[u.toLowerCase()] = mail; localStorage.setItem('pingu-unames', JSON.stringify(m)); } catch {} const c = await fb.A.createUserWithEmailAndPassword(fb.auth, mail, pw); await fb.A.updateProfile(c.user, { displayName: u }); SFX.win(); } catch (x) { bad(FB_ERR[x.code] || 'No se pudo crear la cuenta'); } return; }
  const all = accts(), id = u.toLowerCase(); if (all[id]) return bad('Ese usuario ya existe');
  const s = Math.random().toString(36).slice(2, 10); all[id] = { name: u, mail, s, h: await hashPw(pw, s) };
  try { localStorage.setItem(ACC, JSON.stringify(all)); localStorage.setItem(SES, id); } catch {}
  useKey(id); S.user = u; save(); SFX.win(); startApp();
}
async function doGuest() {
  if (fb) { try { await fb.A.signInAnonymously(fb.auth); SFX.win(); return; } catch (x) { console.warn('Invitado en la nube no disponible', x); } }
  try { localStorage.setItem(SES, '__guest'); } catch {}
  useKey('__guest'); S.user = 'Invitado'; S.guest = true; save(); SFX.win(); startApp();
}
/* ---------- Bienvenida: el mundo de Pinwi (las cuatro estaciones, para cualquier persona del mundo) ---------- */
const W_SEAS = [['winter', '❄️', 'Invierno'], ['spring', '🌸', 'Primavera'], ['summer', '☀️', 'Verano'], ['autumn', '🍂', 'Otoño']];
const W_HI = ['¡Hola!', 'Hello!', 'Olá!', 'Bonjour!', 'Ciao!', 'Hallo!', 'こんにちは!', '안녕!', '你好!', 'Привет!', 'Namaste!', 'Merhaba!', 'Jambo!', 'Hej!', 'Kamisaraki!'];
const W_TAGS = [['🌎', 'Tu tiempo, en cualquier lugar del mundo'], ['🌱', 'Pequeños pasos, grandes logros'], ['⏰', 'Hoy es un buen día para empezar'], ['🐧', 'Pinwi te acompaña en cada misión'],
  ['✨', 'Organiza tu día, disfruta tu tiempo'], ['🌸', 'Cada estación, una nueva meta'], ['🏆', 'Un plan a la vez, un logro a la vez'], ['☀️', 'Tu día, a tu ritmo'],
  ['📅', 'Lo que se planea, se logra'], ['❄️', 'Con calma y constancia, todo se puede'], ['🍂', 'Hoy siembras, mañana cosechas'], ['💙', 'Hecho para cualquier persona del mundo']];
function welcomeTag() {
  const el = $('.w-tag'); if (!el) return;
  let last = -1; try { last = +localStorage.getItem('pingu-tag'); } catch {}
  let i = Math.floor(Math.random() * W_TAGS.length); if (i === last) i = (i + 1 + Math.floor(Math.random() * (W_TAGS.length - 1))) % W_TAGS.length;
  try { localStorage.setItem('pingu-tag', i); } catch {}
  el.innerHTML = `<span>${W_TAGS[i][0]}</span>${W_TAGS[i][1]}`;
}
function welcomeSeasons() {
  welcomeTag();
  const pl = $('.w-planet'), bud = $('#wBuddy'), hi = $('#wHi'); if (!pl || !bud) return;
  let last = -1, h = 0;
  const tick = () => {
    if ($('#welcome').hidden || document.hidden) return;
    const an = pl.getAnimations ? pl.getAnimations()[0] : null, dur = an && an.effect ? an.effect.getTiming().duration : 96000, t = an && an.currentTime != null ? an.currentTime : 0;
    const k = Math.floor((45 + (t % dur) / dur * 360) / 90) % 4; if (k === last) return; last = k;
    bud.classList.remove('in'); setTimeout(() => { bud.innerHTML = buddySVG(W_SEAS[k][0]); bud.classList.toggle('in', !!bud.innerHTML); }, 260);
  };
  tick(); setInterval(tick, 400);
  setInterval(() => { if ($('#welcome').hidden || document.hidden) return; h = (h + 1) % W_HI.length; hi.classList.remove('pop'); void hi.offsetWidth; hi.textContent = W_HI[h]; hi.classList.add('pop'); }, 2300);
}
function pixelIcons() {
  const root = $('#stage'); let q = false; const run = () => { q = false; try { PIX.pixelize(root); } catch {} };
  new MutationObserver(() => { if (!q) { q = true; requestAnimationFrame(run); } }).observe(root, { childList: true, subtree: true, characterData: true });
  run();
}
async function init() {
  fit(); addEventListener('resize', fit); addEventListener('load', fit); if (window.visualViewport) visualViewport.addEventListener('resize', fit); setTimeout(fit, 400); try { applyTheme(false, localStorage.getItem('pingu-theme')); } catch {} splash(); applyTime(); setInterval(applyTime, 300000);
  $('#stage').addEventListener('click', e => { const p = e.target.closest('.s-peng,.hero-p,.pf-av,.w-peng,.l-peng,.walker'); if (p) return pinwiTap(p); const bd = e.target.closest('.buddy'); if (bd) return buddyTap(bd); const o = e.target.closest('[data-open]'); if (o) { SFX.click(); ({ tienda: openShop, retos: openChallenges, temas: openThemes })[o.dataset.open](); return; } const th = e.target.closest('[data-theme]'); if (th) setTheme(th.dataset.theme); });
  $$('.snow').forEach(el => el.innerHTML = Array.from({ length: 22 }, () => `<i style="left:${Math.random() * 100}%;animation-duration:${7 + Math.random() * 7}s;animation-delay:-${Math.random() * 14}s;opacity:${.5 + Math.random() * .5}"></i>`).join(''));
  $$('[data-tab]').forEach(b => b.onclick = () => { SFX.click(); setTab(b.dataset.tab); });
  $('#sndBtn').onclick = () => { S.sound = !S.sound; save(); renderSide(); SFX.click(); };
  $('#fab').onclick = () => $('#sheet').classList.contains('open') ? closeSheet() : openSheet();
  $('#sheetX').onclick = closeSheet;
  $('#profBtn').onclick = () => { SFX.click(); setTab('perfil'); };
  const q = $('#quick'), qi = $('input', q);
  q.onsubmit = e => { e.preventDefault(); const t = qi.value; qi.value = ''; if (t.trim()) { speak('Pensando… 🐧'); sendChat(t); } };
  $('.mic', q).onclick = e => listen(qi, e.currentTarget, () => q.requestSubmit());
  $('#btnStart').onclick = () => {
    SFX.win(); const ses = localStorage.getItem(SES);
    if (fb ? fbUser : ses) { if (!fb) useKey(ses); startApp(); } else { setMode('login'); showScreen('login'); }
  };
  $$('.ltab').forEach(b => b.onclick = () => { SFX.click(); setMode(b.dataset.m); });
  $('#lgForm').onsubmit = e => { e.preventDefault(); lgMode === 'login' ? doLogin() : doCreate(); };
  $('#lgReg').onclick = () => { SFX.click(); lgMode === 'login' ? setMode('create') : doCreate(); };
  $('#lgGuest').onclick = doGuest;
  $('#lgGoogle').onclick = googleIn;
  showScreen('welcome'); welcomeSeasons(); pixelIcons();
  { // el Pinwi del inicio de sesión lleva los accesorios de la temporada elegida
    const lp = $('#login .l-peng .accs'), th = localStorage.getItem('pingu-theme') || 'winter', w = SEASON_WEAR[th] || {};
    if (lp) lp.innerHTML = Object.entries(w).map(([sl, e]) => `<i class="acc ${sl} a-${e}">${PIX.acc(e)}</i>`).join('');
  }
  const deep = location.hash.slice(1), TABS = ['niveles', 'calendario', 'chat', 'avisos', 'perfil'], EXTRA = ['tienda', 'retos', 'temas'];
  // Modo demo (app.html?demo): invitado local con actividades de ejemplo, ideal para presentar sin iniciar sesión
  if (new URLSearchParams(location.search).has('demo')) {
    try { localStorage.setItem(SES, '__demo'); } catch {}
    useKey('__demo');
    if (!S.demoSeed) { const t1 = iso(addDays(new Date(), 1)), t2 = iso(addDays(new Date(), 2));
      S.demoSeed = 1; S.user = 'Invitado'; S.guest = true; S.daily = today(); S.xp = 105; S.coins = 105;
      S.acts.push({ id: uid(), title: 'Presentación del proyecto', date: t1, start: '09:00', end: '11:00', cat: 'clases', done: false },
        { id: uid(), title: 'Repasar Bootstrap', date: t1, start: '15:00', end: '16:30', cat: 'estudio', done: false },
        { id: uid(), title: 'Fútbol con amigos', date: t2, start: '17:00', end: '18:30', cat: 'deporte', done: false });
      save(); }
  }
  const ses0 = localStorage.getItem(SES);
  if (ses0 && TABS.includes(deep)) { useKey(ses0); startApp(); setTab(deep); }
  else if (ses0 === '__demo') { useKey(ses0); startApp(); }
  if (deep === 'login') showScreen('login');
  if (ses0 && EXTRA.includes(deep)) { useKey(ses0); startApp(); setTimeout(({ tienda: openShop, retos: openChallenges, temas: openThemes })[deep], 300); }
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const had = !!navigator.serviceWorker.controller; let pend = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!had || pend) return; pend = true;
      const idle = () => $('#app').hidden || ($('#modal').hidden && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || ''));
      if (idle()) { toast('✨ Pingu-Time se actualizó'); setTimeout(() => location.reload(), 1200); }
    });
    setInterval(() => navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {}), 5 * 60e3);
    document.addEventListener('visibilitychange', () => { if (pend && document.visibilityState === 'visible') location.reload(); });
    navigator.serviceWorker.register('sw.js').then(r => r.update && r.update()).catch(() => {});
  }
  const hasFB = await initFirebase();
  $('#social').hidden = !hasFB; $('#lgNote').textContent = hasFB ? 'Tu cuenta se guarda en la nube ☁️' : 'Las cuentas se guardan en este dispositivo';
  setMode('login');
  if (!hasFB) return;
  fb.A.onAuthStateChanged(fb.auth, async u => {
    fbUser = u; if (!u) return;
    useKey('fb:' + u.uid);
    const remote = await loadRemote(u);
    if (remote) S = remote;
    if (carry) { S = mergeState(remote, carry); carry = null; }
    if (!S.user || S.user === 'Invitado') S.user = pendingName || u.displayName || (u.isAnonymous ? 'Invitado' : (u.email || '').split('@')[0]) || 'Amigo';
    S.guest = u.isAnonymous; pendingName = '';
    if (!u.isAnonymous) grantLinkRewards();
    save(); syncRemote(true);
    if (!$('#login').hidden) startApp(); else if (!$('#app').hidden) { applyLooks(); render(); }
  });
}
init();
