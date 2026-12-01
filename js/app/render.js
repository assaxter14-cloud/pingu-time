/* Pingu-Time · Render general de pestañas y barra lateral
   Módulo 2 de 11 — se carga en orden desde app.html (comparten el ámbito global). */
'use strict';

/* ---------- Render general ---------- */
const view = () => $('#view');
const fillPeng = () => {};
function setTab(t) {
  tab = t; $$('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  $('#fab').hidden = t === 'chat'; if (t === 'chat') closeSheet();
  if (t === 'avisos') { S.seen = S.avisos.length ? S.avisos[0].t : 0; save(); }
  badge(); render(); view().scrollTop = 0; swapAnim();
}
function render() {
  ({ niveles: renderNiveles, calendario: renderCal, chat: renderChatView, avisos: renderAvisos, perfil: renderPerfil })[tab]();
  renderSide(); checkBadges(); checkChallenges(); applyLooks();
}
function progressHTML() {
  const ms = todayActs(), d = ms.filter(m => m.done).length, n = ms.length;
  return `<div class="prog"><h4>TU PROGRESO DE HOY</h4><p>${d} de ${n} misiones completadas</p>
  <div class="bar"><i style="width:${n ? d / n * 100 : 0}%"></i></div>
  <div class="prow"><span>${d * XP} / ${n * XP} XP</span><span>Racha: ${S.streak} ${S.streak === 1 ? 'día' : 'días'}</span></div>${actBtns()}</div>`;
}
function minicalHTML() {
  const n = new Date(), first = new Date(n.getFullYear(), n.getMonth(), 1), off = (first.getDay() + 6) % 7, days = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate(), has = new Set(S.acts.map(a => a.date));
  let g = 'LMMJVSD'.split('').map(c => `<span>${c}</span>`).join('') + '<span></span>'.repeat(off);
  for (let i = 1; i <= days; i++) { const k = iso(new Date(n.getFullYear(), n.getMonth(), i)); g += `<span class="${i === n.getDate() ? 'td' : ''} ${has.has(k) ? 'has' : ''}">${i}</span>`; }
  return `<div class="minical"><h4>${cap(MESES[n.getMonth()])} ${n.getFullYear()}</h4><div class="mgrid">${g}</div></div>`;
}
function renderSide() {
  { const l = lvlOf(S.xp); $('#hudXp').innerHTML = `<b>Nv ${l}</b> ⭐ ${S.xp} XP<i style="width:${(S.xp % 150) / 150 * 100}%"></i>`; $('#hudXp').title = rankOf(l); const bs = $('#brandSub'); if (bs) bs.title = 'XP: puntos de experiencia. Ganas XP al completar misiones; cada 150 XP subes de nivel'; bs.innerHTML = `<span>Nv ${l} · ${rankOf(l)} · ⭐ ${S.xp} XP</span><i><b style="width:${(S.xp % 150) / 150 * 100}%"></b></i>`; } $('#sndBtn').textContent = S.sound ? '🔊' : '🔇';
  const ms = todayActs(), d = ms.filter(m => m.done).length;
  $('#sideBottom').innerHTML = tab === 'niveles' ? progressHTML() : minicalHTML() +
    `<div class="cats"><b>CATEGORÍAS</b>${['clases', 'estudio', 'deporte'].map(k => `<span><i style="background:${CATS[k][1]}"></i>${CATS[k][0]}</span>`).join('')}<span class="xp">${d * XP} / ${ms.length * XP} XP hoy</span></div>`;
}
function badge() { const n = S.avisos.filter(a => a.t > (S.seen || 0)).length; $$('.avb').forEach(b => { b.hidden = !n || tab === 'avisos'; b.textContent = n; }); }
