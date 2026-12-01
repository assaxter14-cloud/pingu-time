/* Pingu-Time · Calendario: vistas Día, Semana, Mes y Año y formulario de actividad
   Módulo 5 de 11 — se carga en orden desde app.html (comparten el ámbito global). */
'use strict';

/* ---------- CALENDARIO: vistas Día / Semana / Mes / Año (tablero del Figma) ---------- */
const H0 = 6, H1 = 23, PH = 52;
let calDay = today(), calView = null;
const boardHTML = (sign, left, right, inner, extra = '') => `<div class="bcal">${sign ? `<div class="bsign"><span${sign.length > 10 ? ' style="font-size:38px"' : ''}>${sign}</span></div>` : ''}<div class="btop-l"><span>${left}</span></div><div class="btop-r">${right}</div><div class="bin">${inner}</div>${extra}</div>`;
const isPort = () => $('#stage').classList.contains('port');
const catColor = a => (CATS[a.cat] || CATS.otro)[1];
function actState(a, list) {
  if (a.done) return ['done', `Completada · +${XP} XP`];
  if (a.date === today()) return list.find(m => !m.done) === a ? ['cur', 'Tu misión actual'] : ['next', `Siguiente · +${XP} XP`];
  return ['next', a.date > today() ? `Programada · +${XP} XP` : 'Pendiente'];
}
function heroHTML(acts, isT) {
  const h = new Date().getHours(), d = acts.filter(a => a.done).length, n = acts.length, pct = n ? Math.round(d / n * 100) : 0;
  const nd = new Date(), now = nd.getHours() * 60 + nd.getMinutes(), next = acts.find(a => !a.done && toMin(a.end) > now);
  const hi = isT ? (h < 12 ? '¡Buenos días' : h < 19 ? '¡Buenas tardes' : '¡Buenas noches') + (S.user && S.user !== 'Invitado' ? ', ' + esc(S.user.split(' ')[0]) : '') + '!' : cap(DIAS[parseISO(calDay).getDay()]) + ' ' + parseISO(calDay).getDate();
  const sub = (n ? `${n} ${n === 1 ? 'misión' : 'misiones'} · ${d} ${d === 1 ? 'hecha' : 'hechas'}` : 'Día libre: agrega tu primera misión') + (S.streak ? ` · 🔥 ${S.streak}` : '');
  const nx = isT && next ? (toMin(next.start) > now ? `⏰ ${esc(next.title)} en ${toMin(next.start) - now >= 60 ? Math.floor((toMin(next.start) - now) / 60) + ' h ' : ''}${(toMin(next.start) - now) % 60} min` : `▶ Ahora: ${esc(next.title)}`) : isT && n && d === n ? '🏆 ¡Día completado!' : '';
  return `<div class="hero">${pwHTML('peng-wave', 'wave', 'hero-p')}${buddyHTML('hero-b')}<div class="hero-t"><b>${hi}</b><span>${sub}</span>${nx ? `<em>${nx}</em>` : ''}</div><div class="ring" style="--p:${pct}"><span>${pct}%</span></div></div>`;
}
function renderCal() {
  const v = calView || (isPort() ? 'dia' : 'semana'), d = parseISO(calDay), M3 = cap(MESES[d.getMonth()].slice(0, 3));
  const tabs = [['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes'], ['anio', 'Año']].map(([k, n]) => `<button data-v="${k}" class="${k === v ? 'on' : ''}">${n}</button>`).join('');
  const days = [...Array(7)].map((_, i) => addDays(monday(d), i));
  const label = v === 'dia' ? `${cap(DIAS[d.getDay()])} ${d.getDate()} ${M3.toLowerCase()}` : v === 'semana' ? `${days[0].getDate()}–${days[6].getDate()} ${MESES[days[6].getMonth()].slice(0, 3)}` : v === 'mes' ? cap(MESES[d.getMonth()]) + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '') : `Año ${d.getFullYear()}`;
  const tool = `<div class="ctool"><button class="arr" id="cPrev" aria-label="Anterior">◀</button><b>${label}</b><button class="arr" id="cNext" aria-label="Siguiente">▶</button><span class="sp"></span>${calDay !== today() ? '<button class="btn ghost" id="cToday">Hoy</button>' : ''}<button class="btn" id="cAdd">＋ Agregar</button></div>`;
  let inner = tool;
  if (v === 'dia') {
    inner += `<div class="wstrip">${days.map(x => { const k = iso(x), acts = dayActs(k);
      return `<button class="wd ${k === calDay ? 'on' : ''} ${k === today() ? 'td' : ''} ${holOff(k) ? 'hol' : ''}" data-day="${k}"><small>${DC[x.getDay()]}</small><b>${x.getDate()}</b><i>${acts.slice(0, 3).map(a => `<span style="background:${catColor(a)}"></span>`).join('')}</i></button>`; }).join('')}</div>`;
    const acts = dayActs(calDay), isT = calDay === today(), nd = new Date(), now = nd.getHours() * 60 + nd.getMinutes();
    const rows = acts.map(a => ({ at: toMin(a.start), html: (() => { const [st, s] = actState(a, acts);
      return `<div class="ag-row"><span class="ag-t">${a.start}</span><button class="ag-card ${st}" data-id="${a.id}" style="border-left-color:${catColor(a)}">${a.done ? '✓ ' : ''}${esc(a.title)}<small>${a.start}–${a.end} · ${(CATS[a.cat] || CATS.otro)[0]}</small><span class="s">${s}</span></button></div>`; })() }));
    freeSlots(calDay).forEach(([a, b]) => rows.push({ at: a + .5, html: `<div class="ag-row"><span class="ag-t">${fmt(a)}</span><button class="ag-free" data-s="${fmt(a)}" data-e="${fmt(Math.min(b, a + 60))}">Hueco libre ${fmt(a)}–${fmt(b)} · ＋ Agregar</button></div>` }));
    if (isT) rows.push({ at: now + .2, html: `<div class="ag-now">Ahora · ${fmt(now)}</div>` });
    rows.sort((x, y) => x.at - y.at);
    inner += `<div class="agenda" id="agenda">${holBar(calDay)}${heroHTML(acts, isT)}${acts.length ? '' : `<div class="ag-empty">Sin actividades ${isT ? 'hoy' : 'este día'} ❄️<br><small>Toca un hueco libre o pídeselo a Pinwi.</small></div>`}${rows.map(r => r.html).join('')}</div>`;
  } else if (v === 'semana') {
    let g = `<div><div class="cdh"></div>${[...Array(H1 - H0)].map((_, i) => `<div class="chh">${pad(H0 + i)}:00</div>`).join('')}</div>`;
    days.forEach(x => {
      const k = iso(x), acts = dayActs(k);
      g += `<div class="ccol"><button class="cdh ${k === today() ? 'td' : ''} ${holOff(k) ? 'hol' : ''}" data-day="${k}">${DC[x.getDay()]} ${x.getDate()}</button><div class="cbody" data-date="${k}" style="height:${(H1 - H0) * PH}px">${holOf(k).sort((a, b) => a.o - b.o).slice(0, 1).map(h => `<div class="c-hol ${h.o ? 'o' : ''}" title="${esc(h.n)}">${esc(h.n)}</div>`).join('')}` +
        acts.map(a => `<div class="blk ${a.done ? 'done' : ''}" data-id="${a.id}" style="top:${Math.max(0, (toMin(a.start) - H0 * 60) / 60 * PH)}px;height:${Math.max(26, (toMin(a.end) - toMin(a.start)) / 60 * PH)}px;background:${catColor(a)}"><b class="blk__t">${a.done ? '✓ ' : ''}${esc(a.title)}</b><small>${a.start} - ${a.end}</small></div>`).join('') + `</div></div>`;
    });
    inner += `<div class="cscroll" id="cscroll"><div class="cgrid">${g}</div></div>`;
  } else if (v === 'mes') {
    const first = new Date(d.getFullYear(), d.getMonth(), 1), start = monday(first), cells = [];
    const nCells = Math.ceil((((first.getDay() + 6) % 7) + new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()) / 7) * 7; for (let i = 0; i < nCells; i++) cells.push(addDays(start, i));
    inner += `<div class="mhead">${'Lun Mar Mié Jue Vie Sáb Dom'.split(' ').map(t => `<span>${t}</span>`).join('')}</div><div class="mgrid2">${cells.map(x => { const k = iso(x), acts = dayActs(k);
      return `<button class="mc ${x.getMonth() !== d.getMonth() ? 'out' : ''} ${k === today() ? 'td' : ''} ${k === calDay ? 'on' : ''} ${holOff(k) ? 'hol' : ''}" data-day="${k}">${x.getDate()}<i>${acts.slice(0, 4).map(a => `<span style="background:${catColor(a)}"></span>`).join('')}</i>${holOf(k).sort((a, b) => a.o - b.o).slice(0, 1).map(h => `<small class="mh ${h.o ? 'o' : ''}">${esc(h.n)}</small>`).join('')}</button>`; }).join('')}</div>`;
  } else {
    const Y = d.getFullYear(), HY = holidays(Y), nw = new Date();
    inner += `<div class="ygrid" id="ygrid">${MESES.map((mn, mi) => { const off = (new Date(Y, mi, 1).getDay() + 6) % 7, nd = new Date(Y, mi + 1, 0).getDate(); let c = '<i></i>'.repeat(off);
      for (let dd = 1; dd <= nd; dd++) { const k = iso(new Date(Y, mi, dd)), h = HY[k] || [], na = dayActs(k).length; c += `<b class="${k === today() ? 'td ' : ''}${h.some(x => !x.o) ? 'h ' : h.length ? 'o ' : ''}${na ? 'a' : ''}">${dd}</b>`; }
      const nh = Object.keys(HY).filter(k => +k.slice(5, 7) === mi + 1 && HY[k].some(x => !x.o)).length;
      return `<button class="ym ${mi === nw.getMonth() && Y === nw.getFullYear() ? 'cur' : ''}" data-mon="${mi}"><h4>${cap(mn)}${nh ? `<em>🎉 ${nh}</em>` : ''}</h4><div class="yd">${'LMMJVSD'.split('').map(x => `<u>${x}</u>`).join('')}${c}</div></button>`; }).join('')}</div><div class="ylg"><span><b class="h"></b>Feriado</span><span><b class="o"></b>Especial</span><span><b class="a"></b>Actividades</span>${holSel('yHol')}</div>`;
  }
  view().innerHTML = boardHTML('CALENDARIO', `${M3} - ${d.getFullYear()}`, tabs, inner);
  const go = n => { const x = v === 'dia' ? addDays(d, n) : v === 'semana' ? addDays(d, 7 * n) : v === 'mes' ? new Date(d.getFullYear(), d.getMonth() + n, 1) : new Date(d.getFullYear() + n, d.getMonth(), 1); calDay = iso(x); SFX.click(); renderCal(); };
  $('#cPrev').onclick = () => go(-1); $('#cNext').onclick = () => go(1);
  $('#cToday') && ($('#cToday').onclick = () => { calDay = today(); SFX.click(); renderCal(); });
  $('#cAdd').onclick = () => openForm({ date: calDay });
  $$('.btop-r [data-v]', view()).forEach(b => b.onclick = () => { calView = b.dataset.v; SFX.click(); renderCal(); });
  $$('[data-day]', view()).forEach(b => b.onclick = () => { calDay = b.dataset.day; if (v !== 'dia') calView = 'dia'; SFX.click(); renderCal(); });
  $$('[data-mon]', view()).forEach(b => b.onclick = () => { const mi = +b.dataset.mon, Y = d.getFullYear(), nw = new Date(); calDay = Y === nw.getFullYear() && mi === nw.getMonth() ? today() : iso(new Date(Y, mi, 1)); calView = 'mes'; SFX.click(); renderCal(); });
  $('#yHol') && ($('#yHol').onchange = e => { S.hol = e.target.value; save(); SFX.click(); renderCal(); toast('Feriados: ' + HOL_C[S.hol]); });
  $$('[data-id]', view()).forEach(b => b.onclick = ev => { ev.stopPropagation(); SFX.click(); openForm(S.acts.find(a => a.id === b.dataset.id)); });
  $$('.ag-free', view()).forEach(b => b.onclick = () => openForm({ date: calDay, start: b.dataset.s, end: b.dataset.e }));
  $$('.cbody', view()).forEach(b => b.onclick = ev => {
    const y = (ev.clientY - b.getBoundingClientRect().top) / STAGE.k, hr = Math.min(H1 - 1, H0 + Math.floor(y / PH));
    openForm({ date: b.dataset.date, start: `${pad(hr)}:00`, end: `${pad(Math.min(23, hr + 1))}:00` });
  });
  const sc = $('#cscroll'); if (sc) sc.scrollTop = (7 - H0) * PH;
  const ag = $('#agenda');
  if (ag) {
    ag.scrollTop = 0;
    let x0 = null; ag.ontouchstart = e => { x0 = e.touches[0].clientX; };
    ag.ontouchend = e => { if (x0 == null) return; const dx = (e.changedTouches[0].clientX - x0) / STAGE.k; x0 = null; if (Math.abs(dx) > 90) go(dx < 0 ? 1 : -1); };
  }
}
// hora actual + n minutos (sin pasar de las 23:59) y suma de minutos a una hora "HH:MM"
const hmOf = t => { t = Math.max(0, Math.min(23 * 60 + 59, t)); return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`; };
const nowPlus = (n = 1) => { const d = new Date(); return hmOf(d.getHours() * 60 + d.getMinutes() + n); };
function openForm(a = {}) {
  const ed = !!a.id, m = $('#modal'); SFX.click();
  if (!ed) { // actividad nueva: empieza a la hora actual (+1 minuto) si no se eligió hora o si la elegida ya pasó hoy
    const d0 = a.date && a.date >= today() ? a.date : today(), n1 = nowPlus(1);
    if (!a.start || (d0 === today() && a.start < n1)) { const dur = a.start && a.end ? Math.max(15, toMin(a.end) - toMin(a.start)) : 60; a = { ...a, date: d0, start: n1, end: hmOf(toMin(n1) + dur) }; }
  }
  m.innerHTML = `<form class="card"><h3>${ed ? 'Editar actividad' : 'Nueva actividad'}</h3>
    <label>Título<input name="title" required maxlength="40" value="${esc(a.title || '')}" placeholder="Ej: Estudiar matemáticas"></label>
    <label>Fecha<input type="date" name="date" required ${a.id ? '' : `min="${today()}"`} value="${a.date && (a.id || a.date >= today()) ? a.date : today()}"></label>
    <div class="two"><label>Inicio<input type="time" name="start" required value="${a.start || '09:00'}"></label><label>Fin<input type="time" name="end" required value="${a.end || '10:00'}"></label></div>
    <label>Categoría<select name="cat">${Object.entries(CATS).map(([k, [nm]]) => `<option value="${k}" ${a.cat === k ? 'selected' : ''}>${nm}</option>`).join('')}</select></label>
    <div class="row-btns">${ed ? `<button type="button" class="btn red" id="fDel">Eliminar</button>${a.done ? '' : '<button type="button" class="btn" id="fDone">Completar</button>'}` : ''}<span style="flex:1"></span><button type="button" class="btn ghost" id="fCancel">Cancelar</button><button class="btn blue">${ed ? 'Guardar' : 'Agregar'}</button></div></form>`;
  m.hidden = false; const f = $('form', m); f.title.focus();
  if (!ed) { // si cambia a hoy con una hora que ya pasó, se ajusta sola; el fin sigue al inicio
    f.date.onchange = () => { const n1 = nowPlus(1); if (f.date.value === today() && f.start.value < n1) { f.start.value = n1; f.end.value = hmOf(toMin(n1) + 60); } };
    f.start.onchange = () => { if (f.start.value && (!f.end.value || toMin(f.end.value) <= toMin(f.start.value))) f.end.value = hmOf(toMin(f.start.value) + 60); };
  }
  $('#fCancel').onclick = () => m.hidden = true;
  $('#fDel') && ($('#fDel').onclick = () => { if (!confirm(`¿Eliminar "${a.title}"?`)) return; S.acts = S.acts.filter(x => x.id !== a.id); save(); m.hidden = true; SFX.err(); render(); });
  $('#fDone') && ($('#fDone').onclick = () => { m.hidden = true; completeAct(a.id); });
  m.onclick = e => { if (e.target === m) m.hidden = true; };
  f.onsubmit = e => {
    e.preventDefault(); const v = Object.fromEntries(new FormData(f));
    if (toMin(v.end) <= toMin(v.start)) return toast('La hora de fin debe ser después del inicio');
    // no se puede agendar ni mover una actividad al pasado
    const n = new Date(), nowM = n.getHours() * 60 + n.getMinutes(), changed = !ed || v.date !== a.date || v.start !== a.start;
    if (changed && (v.date < today() || (v.date === today() && toMin(v.start) < nowM))) { SFX.err(); return toast(v.date < today() ? 'Esa fecha ya pasó: elige hoy o un día futuro 📅' : `Esa hora ya pasó (son las ${fmt(nowM)}): elige una hora más tarde ⏰`); }
    if (ed) Object.assign(S.acts.find(x => x.id === a.id), v); else { S.acts.push({ id: uid(), done: false, ...v }); aviso(`Nueva actividad: ${v.title} (${v.start})`, '📅'); }
    save(); m.hidden = true; SFX.done(); scheduleReminders(); render();
  };
}
