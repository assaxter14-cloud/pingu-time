/* Pingu-Time · Niveles: mapa de misiones y caminata de Pinwi
   Módulo 3 de 11 — se carga en orden desde app.html (comparten el ámbito global). */
'use strict';

/* ---------- NIVELES: el sendero del Figma ---------- */
const NP = [[712, 268], [640, 325], [520, 372], [390, 402], [275, 440], [226, 500], [262, 556], [380, 592], [520, 630], [630, 688], [640, 735], [540, 790], [400, 838], [290, 890], [258, 935]];
const NPATH = (() => { let d = `M${NP[0]}`; for (let i = 0; i < NP.length - 1; i++) { const a = NP[i - 1] || NP[i], b = NP[i], c = NP[i + 1], e = NP[i + 2] || c; d += ` C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c[0]},${c[1]}`; } return d; })();
const MW = 893, MH = 1008;
const place = (el, pt, dy = 0) => { el.style.left = pt.x / MW * 100 + '%'; el.style.top = (pt.y + dy) / MH * 100 + '%'; };
/* ---------- NIVELES: sendero que continúa al deslizar (3 niveles por tramo) ---------- */
const TW = 776, TH = 786, PER = 3, NODE_AT = [1, 6, 11], OV = 110, STEP = TH - OV;
let TRAIL = null;
function trailGeo(T) {
  const pts = [];
  for (let k = 0; k < T; k++) { const p = NP.map(([x, y]) => [k % 2 ? 893 - x - 60 : x - 60, y - 190 + k * STEP]); if (!k) pts.push([p[0][0], 0]); pts.push(...p); }
  const H = (T - 1) * STEP + TH; pts.push([pts[pts.length - 1][0], H]);
  const segs = pts.slice(0, -1).map((b, i) => { const a = pts[i - 1] || b, c = pts[i + 1], e = pts[i + 2] || c; return `M${b} C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c[0]},${c[1]}`; });
  return { pts, segs, H, d: `M${pts[0]} ` + segs.map(s => s.replace(/^M[^C]*/, '')).join(' ') };
}
const nodeIdx = i => 1 + Math.floor(i / PER) * NP.length + NODE_AT[i % PER];

function tileHTML(k, T, H) {
  const t = S.theme || 'winter';
  return `<div class="tile ${k % 2 ? 'mir' : ''}" style="top:${k * STEP / H * 100}%;height:${TH / H * 100}%"></div>`;
}
function renderNiveles(walkFrom = null) {
  const ms = dayActs(nivDate), n = ms.length, d = parseISO(nivDate), isT = nivDate === today();
  const cur = ms.findIndex(m => !m.done), at = cur === -1 ? Math.max(0, n - 1) : cur, all = n > 0 && cur === -1;
  const T = Math.max(2, Math.ceil(n / PER)), G = trailGeo(T); TRAIL = G;
  const pc = (x, y) => `left:${x / TW * 100}%;top:${y / G.H * 100}%`;
  let body = '';
  for (let k = 0; k < T; k++) body += tileHTML(k, T, G.H);
  const PC = { winter: ['#c9dceb', '#edf5fb', '#3d6e8f'], summer: ['#e0bd7c', '#f6e2b4', '#3d6e8f'], spring: ['#8fcf6c', '#c5eb9f', '#3d6e8f'], autumn: ['#e2a050', '#f6cf86', '#7a3a14'] }[S.theme || 'winter'];
  body += `<svg class="tpath" viewBox="0 0 ${TW} ${G.H}" preserveAspectRatio="none" aria-hidden="true"><path d="${G.d}" fill="none" stroke="${PC[0]}" stroke-width="96" stroke-linecap="round" stroke-linejoin="round"/><path d="${G.d}" fill="none" stroke="${PC[1]}" stroke-width="76" stroke-linecap="round" stroke-linejoin="round"/><path d="${G.d}" fill="none" stroke="${PC[2]}" stroke-width="8" stroke-dasharray="12 20" stroke-linecap="round"/></svg>`;
  body += `<svg class="tsegs" viewBox="0 0 ${TW} ${G.H}" aria-hidden="true">${G.segs.map((s, i) => `<path id="tseg${i}" d="${s}" fill="none"/>`).join('')}</svg>`;
  ms.forEach((m, i) => {
    const [x, y] = G.pts[nodeIdx(i)], st = m.done ? 'done' : i === cur && isT ? 'cur' : 'next';
    let left = x / TW + .06; if (left + .38 > .97) left = Math.max(.03, x / TW - .06 - .38);
    body += `<div class="node ${st}" style="${pc(x, y)}">${m.done ? '✓' : i + 1}</div>
      <div class="mcard ${st}" style="left:${left * 100}%;top:${y / G.H * 100}%"><h4>${esc(m.title)}</h4><div class="t">${m.start}–${m.end}</div>
      <div class="s">${st === 'done' ? `Completada · +${XP} XP` : st === 'cur' ? 'Tu misión actual' : `${isT ? 'Siguiente' : nivDate > today() ? 'Programada' : 'Pendiente'} · +${XP} XP`}</div>
      ${st === 'cur' ? `<button class="done-btn" data-done="${m.id}">Completar · +${XP} XP</button>` : ''}</div>`;
  });
  if (n) { const [wx, wy] = G.pts[nodeIdx(walkFrom ?? at)]; body += `<div class="walker" id="walker" style="${pc(wx, wy - 30)}">${buddyHTML()}<div class="wbody pw" data-p="stand"><img src="img/peng.webp" alt="Pinwi"><i class="scarf"></i><span class="accs">${accHTML()}</span></div></div>`; }
  else body += `<div class="empty"><b>¡No hay niveles ${isT ? 'hoy' : 'este día'}!</b><br>Cada actividad del día es un nivel.<div class="row"><button class="btn blue" onclick="openSheet('Organiza mi día')">💬 Pinwi</button><button class="btn" onclick="openForm({date:'${nivDate}'})">＋ Actividad</button></div></div>`;
  const dn = ms.filter(m => m.done).length;
  view().innerHTML = `<div class="p-mob">${actBtns()}</div><div class="trail">
    <div class="trail-head"><div class="tsign"><span>NIVELES</span></div><div class="ribbon"><button id="nPrev" aria-label="Día anterior">◀</button>${DIAS[d.getDay()].toUpperCase()} ${d.getDate()} · ${isT ? 'TU AVENTURA DE HOY' : 'NIVELES DEL DÍA'}<button id="nNext" aria-label="Día siguiente">▶</button></div></div>
    <div class="trail-body" id="tbody"><div class="trail-inner" style="aspect-ratio:${TW}/${G.H}">${body}</div></div>${n > PER ? '<div class="more-hint" id="moreHint">Desliza para ver más ▼</div>' : ''}
    <div class="goal ${all ? 'win' : ''}"><h3>${all ? '🏆 ¡DÍA COMPLETADO!' : '🏁 META DEL DÍA'}</h3><p>${all ? `¡Increíble! Reuniste ${n * XP} XP.` : n ? `Termina tus ${n} ${n === 1 ? 'misión' : 'misiones'} y reúne ${n * XP} XP.` : 'Agrega actividades para crear tus niveles.'}</p>${n ? `<span class="gbar"><b style="width:${dn / n * 100}%"></b></span><span class="gcount">${dn} de ${n} · ⭐ ${dn * XP} / ${n * XP} XP</span>` : ''}</div></div>`;
  $('#nPrev').onclick = () => { nivDate = iso(addDays(d, -1)); SFX.click(); renderNiveles(); };
  $('#nNext').onclick = () => { nivDate = iso(addDays(d, 1)); SFX.click(); renderNiveles(); };
  $$('[data-done]', view()).forEach(b => b.onclick = () => completeAct(b.dataset.done));
  const tb = $('#tbody'), mh = $('#moreHint') || document.createElement('i'); if (tb) { const upd = () => mh.classList.toggle('gone', tb.scrollTop + tb.clientHeight >= tb.scrollHeight - 30); tb.addEventListener('scroll', () => { upd(); tb.classList.add('scrolling'); clearTimeout(tb._t); tb._t = setTimeout(() => tb.classList.remove('scrolling'), 180); }, { passive: true }); setTimeout(upd, 400); }
  if (walkFrom != null && walkFrom !== at) walk(walkFrom, at).then(() => all && celebrate());
  else {
    if (walkFrom != null && all) celebrate();
    if (walkFrom == null && n > PER) { const nd = $('.node.cur', view()) || $$('.node', view()).pop(); if (nd) requestAnimationFrame(() => nd.scrollIntoView({ block: 'center' })); }
  }
}
async function walk(fromI, toI) {
  const w = $('#walker'); if (!w || !TRAIL) return;
  const a = nodeIdx(fromI), b = nodeIdx(toI), tgt = $$('.node', view())[toI];
  w.classList.add('walking');
  if (tgt) tgt.scrollIntoView({ block: 'center', behavior: 'smooth' });
  for (let s = a; s < b; s++) {
    const p = $('#tseg' + s); if (!p) break;
    const L = p.getTotalLength(), dur = Math.max(240, L * 3.4), t0 = performance.now(); let last = 0;
    await new Promise(res => {
      const f = now => {
        if (!document.body.contains(w)) return res();
        const k = Math.min(1, (now - t0) / dur), pt = p.getPointAtLength(k * L);
        w.style.left = pt.x / TW * 100 + '%'; w.style.top = (pt.y - 30) / TRAIL.H * 100 + '%';
        if (now - last > 280) { last = now; SFX.step(); }
        k < 1 ? requestAnimationFrame(f) : res();
      };
      requestAnimationFrame(f);
    });
  }
  w.classList.remove('walking');
}
function celebrate() {
  const w = $('#walker'); if (w) { const im = $('img', w); im.src = 'img/peng-happy.webp'; w.classList.add('happy'); setTimeout(() => { w.classList.remove('happy'); im.src = 'img/peng.webp'; }, 1900); }
  SFX.win(); toast('🏆 ¡Día completado! Racha: ' + S.streak + ' 🔥');
  const cs = ['#f0b93e', '#a6dcef', '#a8d5a0', '#f0a38a', '#fff'];
  for (let i = 0; i < 40; i++) {
    const c = document.createElement('i'); c.className = 'confetti';
    c.style.cssText = `left:${STAGE.w / 2}px;top:${STAGE.h * .4}px;background:${cs[i % 5]};--dx:${(Math.random() - .5) * 900}px;--dy:${(Math.random() - .2) * 700}px`;
    $('#stage').appendChild(c); setTimeout(() => c.remove(), 1700);
  }
}
function floatXP(txt = `+${XP} XP`) {
  const e = document.createElement('div'); e.className = 'xpf'; e.textContent = txt;
  e.style.left = STAGE.w / 2 - 70 + 'px'; e.style.top = STAGE.h / 2 + 'px';
  $('#stage').appendChild(e); setTimeout(() => e.remove(), 1300);
}
function completeAct(id) {
  const a = S.acts.find(x => x.id === id); if (!a || a.done) return;
  const isToday = a.date === today(), ms = todayActs(), prev = ms.findIndex(m => !m.done);
  a.done = true; a.doneAt = Date.now(); gainXP(XP); if (new Date().getHours() < 9) S.early = true; aviso(`¡Misión "${a.title}" completada! +${XP} XP`, '⭐');
  const all = isToday && ms.every(m => m.done);
  if (all && S.lastStreak !== today()) { S.streak++; S.lastStreak = today(); S.best = Math.max(S.best || 0, S.streak); aviso(`¡Día completado! Racha de ${S.streak} ${S.streak === 1 ? 'día' : 'días'} 🔥`, '🏆'); }
  save(); SFX.done(); floatXP();
  if (all && !S.linked && fb && S.promoDay !== today()) { S.promoDay = today(); save(); setTimeout(openLinkPromo, 3200); }
  speak(all ? '¡Lo lograste! Completaste todas tus misiones de hoy. 🏆' : `¡Bien hecho! "${a.title}" completada. ¡Sigamos!`);
  if (tab === 'niveles' && isToday && nivDate === today() && prev > -1) { renderNiveles(prev); renderSide(); }
  else render();
}
