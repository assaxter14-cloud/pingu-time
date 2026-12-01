/* Pingu-Time · Avisos, perfil y recordatorios
   Módulo 7 de 11 — se carga en orden desde app.html (comparten el ámbito global). */
'use strict';

/* ---------- AVISOS ---------- */
function renderAvisos() {
  const ms = todayActs().filter(m => !m.done), nd = new Date(), now = nd.getHours() * 60 + nd.getMinutes(), next = ms.find(m => toMin(m.end) > now);
  const list = holAv() + (next ? `<div class="av next"><b>⏰</b><div><b style="font-size:20px">Próxima misión: ${esc(next.title)}</b><small>${toMin(next.start) > now ? `Empieza en ${toMin(next.start) - now} min` : 'En curso ahora'} · ${next.start}–${next.end}</small></div></div>` : '') +
    (S.avisos.map(a => `<div class="av"><b>${a.ic}</b><div>${esc(a.txt)}<small>${new Date(a.t).toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' })}</small></div></div>`).join('') || '<div class="chat-empty"><img src="img/peng-happy.webp" alt=""><b>Todo tranquilo por aquí</b><span>Te avisaré antes de cada misión ❄️</span></div>');
  view().innerHTML = boardHTML('AVISOS', `${S.avisos.length} ${S.avisos.length === 1 ? "aviso" : "avisos"}`, '<button class="on">Todos</button><button id="aClear">Limpiar</button>', `<div class="avl">${list}</div>`);
  $('#aClear').onclick = () => { S.avisos = []; save(); SFX.click(); renderAvisos(); };
}

/* ---------- PERFIL ---------- */
async function logout() {
  if (!confirm(fbUser && fbUser.isAnonymous ? '¿Salir? Como invitado en la nube, no podrás recuperar estos datos.' : '¿Cerrar sesión?')) return;
  if (fb && fbUser) { if (!fbUser.isAnonymous) await syncRemote(true); clearTimeout(syncT); await fb.A.signOut(fb.auth); }
  try { localStorage.removeItem(SES); } catch {} location.reload();
}
function renderPerfil() {
  const done = S.acts.filter(a => a.done).length, perm = 'Notification' in window ? Notification.permission : 'na';
  const acct = fbUser ? (fbUser.isAnonymous ? 'Invitado · sin vincular' : esc(fbUser.email || '') + ' · ☁️ respaldado') : (S.guest ? 'Invitado · datos solo en este dispositivo' : 'Cuenta en este dispositivo');
  const row = (ic, t, btn) => `<div class="pf-row"><span>${ic} ${t}</span>${btn}</div>`;
  const n = new Date(), months = [2, 1, 0].map(k => { const d = new Date(n.getFullYear(), n.getMonth() - k, 1), key = iso(d).slice(0, 7); return [cap(MESES[d.getMonth()].slice(0, 3)), S.acts.filter(a => a.done && a.date.startsWith(key)).length]; });
  const mx = Math.max(1, ...months.map(m => m[1]));
  const link = S.linked
    ? `<div class="pf-link ok">☁️ <b>Cuenta vinculada</b> · tu progreso está respaldado<br>🧊 Hielo protector: <b>${S.freezes || 0}</b> disponible esta semana</div>`
    : fb ? `<div class="pf-link"><b>Vincula tu cuenta y gana:</b>${PERKS}<div class="row-btns" style="justify-content:flex-start"><button class="gbtn" id="pfGoogle">${GLOGO} Google</button><button class="btn" id="pfMail">Con correo</button></div></div>` : '';
  view().innerHTML = boardHTML('PERFIL', esc(S.user || 'Invitado'), '<button id="pOut">Salir</button>', `<div class="perf">
    <div class="pf-rank">Nivel ${lvlOf(S.xp)} · ${rankOf(lvlOf(S.xp))}<i style="width:${(S.xp % 150) / 150 * 100}%"></i><small>${150 - S.xp % 150} XP para el siguiente nivel</small></div><div class="pf-head">${pwHTML('peng-wave', 'wave', 'pf-av')}<div><h3>${esc(S.user || 'Invitado')}</h3><p>${acct}</p></div></div>
    ${link}
    ${actBtns()}
    <div class="pf-stats"><div><b>${S.xp}</b><span>XP total</span></div><div><b>${S.streak}</b><span>Racha actual</span></div><div><b>${Math.max(S.best || 0, S.streak)}</b><span>Mejor racha</span></div><div><b>${done}</b><span>Niveles hechos</span></div></div>
    ${badgesHTML()}${themesHTML()}<div class="pf-hist"><b>Niveles completados por mes</b>${months.map(([m, c]) => `<div class="hrow"><span>${m}</span><i style="width:${c / mx * 100}%"></i><em>${c}</em></div>`).join('')}</div>
    ${row('🔊', 'Sonido', `<button class="btn ${S.sound ? 'blue' : 'ghost'}" id="pSnd">${S.sound ? 'Activado' : 'Apagado'}</button>`)}
    ${row('🔔', 'Recordatorios 10 min antes', notifBtn())}
    ${row('🎉', 'Feriados del calendario', holSel('pHol'))}
    ${row('💬', 'Conversación con Pinwi', '<button class="btn ghost" id="pClr">Borrar</button>')}
    ${row('🚪', 'Cerrar sesión', '<button class="btn red" id="pOut2">Salir</button>')}</div>`);
  $('#pSnd').onclick = e => { S.sound = !S.sound; save(); SFX.click(); const b = e.currentTarget; b.textContent = S.sound ? 'Activado' : 'Apagado'; b.className = 'btn ' + (S.sound ? 'blue' : 'ghost'); renderSide(); };
  $('#pNot').onclick = e => toggleNotif(e.currentTarget);
  $('#pHol').onchange = e => { S.hol = e.target.value; save(); SFX.click(); toast('Feriados: ' + HOL_C[S.hol]); };
  $('#pClr').onclick = () => { S.chat = fresh().chat; save(); SFX.click(); toast('Conversación borrada'); };
  $('#pfGoogle') && ($('#pfGoogle').onclick = linkGoogle);
  $('#pfMail') && ($('#pfMail').onclick = openLinkMail);
  $('#pOut').onclick = $('#pOut2').onclick = logout;
}
/* ---------- Recordatorios (notificaciones vía service worker: funcionan en Android/PWA) ---------- */
const notifState = () => !('Notification' in window) ? 'na' : Notification.permission === 'granted' ? (S.notif === false ? 'off' : 'on') : Notification.permission;
const notifBtn = () => { const [cls, txt] = { on: ['blue', '✓ Activados'], off: ['ghost', 'Desactivados'], default: ['', 'Activar'], denied: ['ghost', 'Bloqueados'], na: ['ghost', 'No disponible'] }[notifState()]; return `<button class="btn ${cls}" id="pNot">${txt}</button>`; };
async function notify(title, body) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const opt = { body, icon: 'img/icon-192.png', badge: 'img/icon-192.png', vibrate: [120, 60, 120], tag: 'pingu-' + Date.now(), lang: 'es' };
  try { const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (reg) return await reg.showNotification(title, opt); } catch {}
  try { new Notification(title, opt); } catch {}
}
async function toggleNotif(btn) {
  const st = notifState();
  if (st === 'na') { SFX.err(); return toast(/iPhone|iPad/.test(navigator.userAgent) ? 'En iPhone: instala la app (Compartir → Agregar a inicio) para activar avisos' : 'Este navegador no permite notificaciones'); }
  if (st === 'denied') { SFX.err(); return toast('Bloqueaste los avisos: actívalos en Ajustes del navegador → Notificaciones'); }
  if (st === 'default') {
    const p = await Notification.requestPermission();
    if (p === 'granted') { S.notif = true; save(); SFX.done(); notify('¡Recordatorios activados! 🐧', 'Te avisaré 10 minutos antes de cada misión.'); toast('🔔 Recordatorios activados'); }
    else { SFX.err(); toast('Sin permiso no puedo avisarte 🐧'); }
  } else { S.notif = st === 'off'; save(); SFX.click(); toast(S.notif ? '🔔 Recordatorios activados' : '🔕 Recordatorios desactivados'); }
  scheduleReminders();
  const nb = document.createElement('div'); nb.innerHTML = notifBtn(); const fresh = nb.firstChild; btn.replaceWith(fresh); fresh.onclick = e => toggleNotif(e.currentTarget);
}
let remTimer = null;
function scheduleReminders() { clearInterval(remTimer); remTimer = setInterval(checkReminders, 30000); checkReminders(); }
function checkReminders() {
  if ($('#app').hidden) return;
  if (!S.rem || S.rem.d !== today()) S.rem = { d: today(), k: {} };
  const n = new Date(), now = n.getHours() * 60 + n.getMinutes();
  todayActs().filter(m => !m.done).forEach(m => {
    const left = toMin(m.start) - now;
    if (left > 0 && left <= 10 && !S.rem.k[m.id]) {
      S.rem.k[m.id] = 1; save();
      const txt = `En ${left} min: ${m.title} (${m.start})`;
      aviso(txt, '⏰'); SFX.msg(); toast('⏰ ' + txt);
      if (S.notif !== false) notify(`⏰ ${m.title} en ${left} min`, `Tu próximo nivel empieza a las ${m.start}. ¡Vamos! 🐧`);
      if (tab === 'avisos') renderAvisos();
    }
  });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkReminders(); });

let tt; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('show'), 2600); }
