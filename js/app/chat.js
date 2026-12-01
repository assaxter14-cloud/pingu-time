/* Pingu-Time · Chat con Pinwi y asistente que entiende frases en español
   Módulo 6 de 11 — se carga en orden desde app.html (comparten el ámbito global). */
'use strict';

/* ---------- CHAT IA ---------- */
const CHIPS = ['¿Qué tengo hoy?', '¿Qué tengo mañana?', 'Mi semana', '¿Cuándo estoy libre?', 'Agrega estudiar mañana de 15 a 17', 'Ayuda'];
function chatHTML() {
  return `<div class="chat"><div class="msgs"></div><div class="chips">${CHIPS.map(c => `<button class="chip" type="button">${c}</button>`).join('')}</div>
  <form class="chat-in"><input placeholder="Escríbele a Pinwi…" aria-label="Mensaje" enterkeyhint="send"><button type="button" class="mic" title="Hablar" aria-label="Hablar"><img src="img/mic.webp" alt=""></button><button class="send" aria-label="Enviar">➤</button></form></div>`;
}
function mountChat(el) {
  el.innerHTML = chatHTML(); const f = $('form', el), inp = $('input', f);
  f.onsubmit = e => { e.preventDefault(); const t = inp.value; inp.value = ''; sendChat(t); };
  $('.mic', f).onclick = e => listen(inp, e.currentTarget, () => f.requestSubmit());
  $$('.chip', el).forEach(c => c.onclick = () => sendChat(c.textContent));
  renderMsgs();
}
function renderChatView() {
  const d = new Date();
  view().innerHTML = boardHTML('CHAT CON PINWI', `${cap(DIAS[d.getDay()])} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`, '<button class="on">Asistente</button><button id="chClear">Limpiar</button>', '<div class="chat" id="mainChat"></div>', '', 'style="overflow:hidden"');
  mountChat($('#mainChat'));
  $('#chClear').onclick = () => { S.chat = fresh().chat; save(); SFX.click(); renderMsgs(); };
}
const chatEmpty = () => `<div class="chat-empty"><img src="img/peng-wave.webp" alt=""><b>¿Qué organizamos hoy?</b><span>Toca una idea o escríbeme con tus palabras</span><div class="qa">${[['📋', '¿Qué tengo hoy?'], ['🗓️', 'Mi semana'], ['🟢', '¿Cuándo estoy libre?'], ['➕', 'Agrega estudiar mañana de 15 a 17']].map(([i, q]) => `<button type="button" data-q="${q}"><i>${i}</i>${q}</button>`).join('')}</div></div>`;
function renderMsgs() {
  $$('.msgs').forEach(box => {
    box.innerHTML = S.chat.slice(-60).map(m => `<div class="msg ${m.role === 'user' ? 'me' : 'bot'}">${m.role === 'user' ? '<small>Tú</small>' : '<img class="mav" src="img/peng-happy.webp" alt=""><small>Pinwi</small>'}${esc(m.content)}</div>`).join('') + (S.chat.length <= 1 && !busy ? chatEmpty() : '') +
      (busy ? '<div class="msg bot typing"><small>🐧 Pinwi</small><span></span><span></span><span></span></div>' : '');
    $$('.qa button', box).forEach(b => b.onclick = () => sendChat(b.dataset.q));
    box.scrollTop = box.scrollHeight;
  });
}
async function sendChat(text) {
  text = (text || '').trim(); if (!text || busy) return;
  S.chat.push({ role: 'user', content: text }); ensureWk(); S.wk.chat++; busy = true; save(); renderMsgs(); SFX.send();
  await new Promise(r => setTimeout(r, 350 + Math.random() * 350));
  let reply;
  try { reply = localBot(text); } catch (e) { console.error(e); reply = 'Ups, no entendí bien 🐧 Prueba: "Agrega estudiar mañana de 15 a 17".'; }
  const { clean, acts } = extract(reply);
  busy = false; S.chat.push({ role: 'assistant', content: clean || '¡Listo! ❄️' }); S.chat = S.chat.slice(-80); save();
  renderMsgs(); SFX.msg(); speak(clean);
  applyActions(acts);
}
function extract(t) {
  let acts = []; const m = (t || '').match(/<acciones>([\s\S]*?)<\/acciones>/i);
  if (m) { try { acts = JSON.parse(m[1]); if (!Array.isArray(acts)) acts = [acts]; } catch {} }
  return { clean: (t || '').replace(/<acciones>[\s\S]*?<\/acciones>/gi, '').trim(), acts };
}
const okT = t => /^\d{2}:\d{2}$/.test(t || ''), okD = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '');
function applyActions(list) {
  if (!list.length) return;
  let changed = false; const done = [];
  if (list.some(a => (a.tipo || '').toLowerCase() !== 'deshacer' && ['agregar', 'editar', 'eliminar'].includes((a.tipo || '').toLowerCase()))) S.undo = JSON.stringify(S.acts);
  for (const a of list) {
    const tipo = (a.tipo || '').toLowerCase(), ex = S.acts.find(x => x.id === a.id);
    if (tipo === 'deshacer') { try { if (S.undo) { S.acts = JSON.parse(S.undo); S.undo = null; changed = true; } } catch {} }
    else if (tipo === 'agregar' && a.titulo && okT(a.inicio) && okT(a.fin)) {
      S.acts.push({ id: uid(), title: String(a.titulo).slice(0, 40), date: okD(a.fecha) ? a.fecha : today(), start: a.inicio, end: a.fin, cat: CATS[a.categoria] ? a.categoria : 'otro', done: false });
      if (list.filter(x => (x.tipo || '').toLowerCase() === 'agregar').length <= 3) aviso(`Pinwi agregó: ${a.titulo} (${a.inicio}–${a.fin})`, '📅'); changed = true;
    } else if (tipo === 'editar' && ex) {
      if (a.titulo) ex.title = String(a.titulo).slice(0, 40); if (okD(a.fecha)) ex.date = a.fecha; if (okT(a.inicio)) ex.start = a.inicio; if (okT(a.fin)) ex.end = a.fin; if (CATS[a.categoria]) ex.cat = a.categoria;
      changed = true;
    } else if (tipo === 'eliminar' && ex) { S.acts = S.acts.filter(x => x !== ex); if (list.length <= 3) aviso(`Pinwi eliminó: ${ex.title}`, '🗑️'); changed = true; }
    else if (tipo === 'completar' && ex) done.push(ex.id);
  }
  if (changed) { save(); scheduleReminders(); if (tab !== 'chat') render(); else renderSide(); toast('📅 Calendario actualizado'); }
  if (list.length > 3 && changed) aviso(`Pinwi actualizó tu calendario (${list.length} cambios)`, '📅');
  done.forEach((id, i) => setTimeout(() => completeAct(id), i * 1900));
}

/* ---------- Asistente local de calendario (funciona sin internet ni API) ---------- */
const N = s => s.toLowerCase().replace(/[áàäâ]/g, 'a').replace(/[éèëê]/g, 'e').replace(/[íìïî]/g, 'i').replace(/[óòöô]/g, 'o').replace(/[úùüû]/g, 'u').replace(/ñ/g, 'n');
const DN = DIAS.map(N), MN = MESES.map(N);
const fmt = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const nice = k => { const d = parseISO(k), t = parseISO(today()), diff = Math.round((d - t) / 864e5);
  if (diff === 0) return 'hoy'; if (diff === 1) return 'mañana'; if (diff === -1) return 'ayer';
  return `el ${DIAS[d.getDay()]} ${d.getDate()}` + (diff < 0 || diff > 6 ? ` de ${MESES[d.getMonth()]}` : '') + (d.getFullYear() !== t.getFullYear() ? ` de ${d.getFullYear()}` : ''); };
const deDia = k => { const n = nice(k); return n.startsWith('el ') ? 'del ' + n.slice(3) : 'de ' + n; };
const aDia = k => { const n = nice(k); return n.startsWith('el ') ? 'al ' + n.slice(3) : 'para ' + n; };
const cap = t => t ? t[0].toUpperCase() + t.slice(1) : t;

/* ---- Fechas: hoy, mañana, pasado mañana, días de la semana, "el 15 de diciembre", "15/12", "en 3 días", "la próxima semana" ---- */
const MESR = MN.join('|');
function pickDate(s) {
  const d = new Date();
  if (/pasado manana/.test(s)) return { date: iso(addDays(d, 2)), ex: true };
  if (/\bmanana\b/.test(s.replace(/\b(?:en|por|de|a|esta) la manana\b|\besta manana\b|\bde manana\b(?=\s*(?:a|hasta))/g, ''))) return { date: iso(addDays(d, 1)), ex: true };
  if (/\b(hoy|esta (tarde|noche))\b/.test(s)) return { date: today(), ex: true };
  if (/\bayer\b/.test(s)) return { date: iso(addDays(d, -1)), ex: true };
  const rel = s.match(/\b(?:en|dentro de)\s+(\d{1,2}|un|una|dos|tres|cuatro|cinco|seis|siete)\s+(dias?|semanas?)\b/);
  if (rel) { const n = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7 }[rel[1]] || +rel[1]; return { date: iso(addDays(d, /semana/.test(rel[2]) ? n * 7 : n)), ex: true }; }
  const sl = s.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
  const dm = s.match(new RegExp(`\\b(?:el|dia)\\s+(\\d{1,2})(?:\\s+de\\s+(${MESR}))?\\b`)) || s.match(new RegExp(`\\b(\\d{1,2})\\s+de\\s+(${MESR})\\b`));
  if (sl && +sl[1] >= 1 && +sl[1] <= 31 && +sl[2] >= 1 && +sl[2] <= 12) {
    let y = sl[3] ? (+sl[3] < 100 ? 2000 + +sl[3] : +sl[3]) : d.getFullYear(); const t = new Date(y, +sl[2] - 1, +sl[1]);
    if (!sl[3] && iso(t) < today()) t.setFullYear(y + 1); return { date: iso(t), ex: true };
  }
  if (dm && +dm[1] >= 1 && +dm[1] <= 31) {
    let mo = dm[2] ? MN.indexOf(dm[2]) : -1, y = d.getFullYear();
    if (mo < 0) { mo = d.getMonth(); if (+dm[1] < d.getDate()) mo++; } else if (mo < d.getMonth()) y++;
    return { date: iso(new Date(y, mo, +dm[1])), ex: true };
  }
  // día de la semana + número: "martes 24" → el martes 24 más cercano (este mes, el anterior o los siguientes)
  const wn = s.match(new RegExp(`\\b(${DN.join('|')})\\s+(\\d{1,2})\\b(?!\\s*(?:[:.h]\\d|a\\b|al\\b|y\\b|hasta|am\\b|pm\\b|de la|hrs?\\b|horas?\\b))`));
  if (wn && +wn[2] >= 1 && +wn[2] <= 31) {
    const wd = DN.indexOf(wn[1]), n = +wn[2]; let best = null;
    for (let m = -1; m <= 12; m++) { const c = new Date(d.getFullYear(), d.getMonth() + m, n); if (c.getDate() !== n || c.getDay() !== wd) continue; const diff = Math.abs(c - d); if (!best || diff < best[1]) best = [c, diff]; }
    if (!best) { let c = new Date(d.getFullYear(), d.getMonth(), n); if (iso(c) < today()) c = new Date(d.getFullYear(), d.getMonth() + 1, n); best = [c]; }
    return { date: iso(best[0]), ex: true };
  }
  if (/\b(este |el )?fin de semana\b/.test(s)) return { date: iso(addDays(d, (6 - d.getDay() + 7) % 7)), ex: true };
  if (/\b(proximo mes|mes que viene|siguiente mes)\b/.test(s)) return { date: iso(new Date(d.getFullYear(), d.getMonth() + 1, 1)), ex: true };
  const nextWeek = /proxima semana|semana que viene|siguiente semana/.test(s);
  for (let i = 0; i < 7; i++) if (new RegExp('\\b' + DN[i] + 's?\\b').test(s)) {
    if (nextWeek) return { date: iso(addDays(monday(d), 7 + (i + 6) % 7)), ex: true };
    let k = (i - d.getDay() + 7) % 7; if (k === 0 && /proximo|siguiente/.test(s)) k = 7;
    return { date: iso(addDays(d, k)), ex: true };
  }
  if (nextWeek) return { date: iso(addDays(monday(d), 7)), ex: true };
  return { date: today(), ex: false };
}
/** Fechas para actividades que se repiten: "todos los lunes", "todos los días", "de lunes a viernes". */
function repeatDates(s, date) {
  const d0 = parseISO(date), out = [];
  if (/\b(todos los dias|cada dia|diario|diariamente|toda la semana)\b/.test(s)) { for (let i = 0; i < 7; i++) out.push(iso(addDays(d0, i))); return out; }
  if (/\b(de lunes a viernes|entre semana|dias de semana|dias habiles)\b/.test(s)) { for (let i = 0; out.length < 5 && i < 9; i++) { const x = addDays(d0, i); if (x.getDay() % 6) out.push(iso(x)); } return out; }
  const weeks = (() => { const m = s.match(/\b(?:por|durante|x)\s+(\d{1,2}|una|un|dos|tres|cuatro|cinco|seis|ocho|diez|doce)\s+(semanas?|meses|mes)\b/); if (!m) return /\bdurante (?:todo )?(?:el|un) mes\b/.test(s) ? 4 : 4; const n = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, ocho: 8, diez: 10, doce: 12 }[m[1]] || +m[1]; return Math.min(52, /mes/.test(m[2]) ? n * 4 : n); })();
  if (/\b(fines? de semana|sabados? y domingos?)\b/.test(s) && /\b(todos|todas|cada|los|fines)\b/.test(s)) { const wds = [6, 0]; for (let w = 0; w < weeks; w++) wds.forEach(wd => out.push(iso(addDays(new Date(), (wd - new Date().getDay() + 7) % 7 + w * 7)))); return out.sort(); }
  const list = [...s.matchAll(/\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo)s?\b/g)].map(x => DN.indexOf(x[1]));
  const plural = /\b(todos los|todas las|cada|los|las)\s+(lunes|martes|miercoles|jueves|viernes|sabados?|domingos?)\b/.test(s) || /\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo)s\b/.test(s);
  if (list.length && (/\b(todos los|todas las|cada)\b/.test(s) || (list.length > 1 && plural))) {
    const wds = [...new Set(list)]; for (let w = 0; w < weeks; w++) wds.forEach(wd => out.push(iso(addDays(new Date(), (wd - new Date().getDay() + 7) % 7 + w * 7)))); return out.sort();
  }
  const ev = s.match(/\bcada\s+(\d{1,2}|dos|tres|cuatro)\s+dias\b/);
  if (ev) { const n = { dos: 2, tres: 3, cuatro: 4 }[ev[1]] || +ev[1]; for (let i = 0; i < 12; i++) out.push(iso(addDays(d0, i * n))); return out; }
  if (/\b(todo el mes|todos los dias del mes)\b/.test(s)) { const y = d0.getFullYear(), mo = d0.getMonth(), last = new Date(y, mo + 1, 0).getDate(); for (let dd = d0.getDate(); dd <= last; dd++) out.push(iso(new Date(y, mo, dd))); return out; }
  return null;
}
/* ---- Horas: "de las 8 de la mañana hasta las 9", "entre 3 y 5 de la tarde", "a las 7 y media", "al mediodía", "a las 18:30" ---- */
const NUMW = { una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12 };
const padTo = (w, r) => r + ' '.repeat(Math.max(0, w.length - r.length));
/** Normaliza el texto SIN cambiar su largo (así las posiciones siguen sirviendo para sacar el título del texto original). */
function prep(s) {
  return s
    .replace(/\b([ap])\.\s?m\.?/g, (w, x) => padTo(w, x + 'm'))
    .replace(/\b(la|las|de|desde|hasta|a|y|entre)\s+(una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\b(?!\s+(?:horas?|minutos?|dias?|semanas?|veces|personas?|amigos?))/g,
      (w, p, n) => (p === 'la' || n !== 'una') ? p + w.slice(p.length, w.length - n.length) + padTo(n, String(NUMW[n])) : w)
    .replace(/\bmediodia\b/g, '12:00 pm')
    .replace(/\bmedianoche\b/g, '23:59     ');
}
const TM = /(\d{1,2})(?:\s*[:.h]\s*(\d{2}))?(?:\s+y\s+(media|cuarto)|\s+menos\s+(cuarto))?(?:\s*(am|pm|hrs?|horas?)\b)?(?:\s+(?:de|en|por|a|en)\s+la\s+(manana|tarde|noche|madrugada))?/g;
function timeMentions(s) {
  const out = [];
  for (const m of s.matchAll(TM)) {
    const i = m.index, j = i + m[0].length, before = s.slice(Math.max(0, i - 16), i), after = s.slice(j, j + 16);
    if (/(?:\bpor|\bdurante|\bdentro de|\ben)\s+$/.test(before)) continue;                       // duraciones y "en 3 días"
    if (/^\s*(?:de\s+(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)\b|\/|dias?\b|semanas?\b|min)/.test(after)) continue; // fechas
    if (/(?:\bel|\bdia)\s+$/.test(before) || /\d\/$/.test(before)) continue;
    const ctx = /(?:\b(?:a|al|de|desde|hasta|entre|y|como a|tipo|eso de|para)\s+(?:las?\s+)?|\blas?\s+)$/.test(before);
    if (!ctx && !m[2] && !m[5] && !m[6]) continue;
    let h = +m[1], mi = m[2] ? +m[2] : m[3] === 'media' ? 30 : m[3] === 'cuarto' ? 15 : 0;
    if (m[4]) { h = h - 1; mi = 45; }
    if (h > 23 || mi > 59 || h < 0) continue;
    const per = m[5] === 'am' || m[6] === 'manana' || m[6] === 'madrugada' ? 'am' : m[5] === 'pm' || m[6] === 'tarde' || m[6] === 'noche' ? 'pm' : /^h/.test(m[5] || '') ? '24' : null;
    out.push({ i, j, h, m: mi, per });
  }
  return out;
}
const withPer = (h, m, per) => { if (per === 'pm' && h < 12) h += 12; else if (per === 'am' && h === 12) h = 0; return h * 60 + m; };
const guessPer = (h, m) => (h >= 1 && h <= 6 ? h + 12 : h) * 60 + m;   // sin "am/pm": de 1 a 6 se entiende por la tarde
function durMin(s) {
  const m = s.match(/(?:por|durante|de|dura|duracion de)\s+(?:(\d+(?:[.,]\d+)?|una?|media|dos|tres|cuatro|cinco)\s*)?(horas?|hrs?|h|min\w*)\b(\s+y\s+media)?/); if (!m) return 60;
  const n = { un: 1, una: 1, media: .5, dos: 2, tres: 3, cuatro: 4, cinco: 5 }, v = m[1] == null ? 1 : n[m[1]] != null ? n[m[1]] : parseFloat(m[1].replace(',', '.'));
  return Math.max(15, Math.round((/min/.test(m[2]) ? v : v * 60) + (m[3] ? 30 : 0)));
}
const STOP = new Set(('y e o luego despues tambien agrega agregar agregame agregalo anade anadir anademe pon ponme poner ponlo agenda agendar agendame agendalo organiza organizar organizame crea crear creame programa programar programame '
  + 'anota anotar anotame apunta apuntar apuntame registra registrar coloca colocar mete meter reserva reservar separa separar bloquea bloquear recuerdame recordar acuerdate guarda guardar '
  + 'quiero quisiera tengo tener debo deberia necesito voy vamos ir hay a al el la los las lo mi mis tu un una que para hacer nueva nuevo actividad actividades recordatorio evento '
  + 'de del me te en con porfa porfis favor por hoy manana pasado proximo proxima siguiente esta este semana dia dias desde hasta entre como tipo eso pinwi calendario '
  + 'todos todas cada diario diariamente temprano').split(' '));
const isDay = n => DN.includes(n) || DN.includes(n.replace(/s$/, ''));
/** Quita del título las expresiones de fecha ("el viernes", "el 15 de diciembre", "todos los lunes", "la próxima semana"…). */
function dropDates(words) {
  const n = words.map(w => N(w).replace(/[^a-z0-9:/]/g, '')), drop = new Array(words.length).fill(false);
  const LEAD = new Set(['el', 'los', 'las', 'la', 'todos', 'todas', 'cada', 'de', 'a', 'este', 'esta', 'proximo', 'proxima', 'siguiente', 'dia', 'en', 'dentro', 'del', 'entre', 'y']);
  const back = k => { for (let p = k - 1; p >= 0 && (LEAD.has(n[p]) || /^\d{1,2}$/.test(n[p])); p--) drop[p] = true; };
  n.forEach((w, k) => {
    if (isDay(w) || MN.includes(w) || ['hoy', 'manana', 'pasado', 'diario', 'diariamente'].includes(w) || /^\d{1,2}\/\d{1,2}(\/\d{2,4})?$/.test(w)) { drop[k] = true; back(k); }
    if ((w === 'semana' && /^(proxima|siguiente)$/.test(n[k - 1] || '')) || (w === 'semana' && n[k + 1] === 'que' && n[k + 2] === 'viene')) { drop[k] = true; back(k); if (n[k + 1] === 'que') { drop[k + 1] = drop[k + 2] = true; } }
    if ((w === 'dias' || w === 'dia' || w === 'semanas') && /^(\d{1,2}|un|una|dos|tres|cuatro|cinco|seis|siete|los|todos|cada)$/.test(n[k - 1] || '')) { drop[k] = true; back(k); }
    if (w === 'semana' && n[k - 1] === 'entre') { drop[k] = drop[k - 1] = true; }
    if (w === 'semana' && n[k - 1] === 'de' && n[k - 2] === 'fin') { drop[k] = drop[k - 1] = drop[k - 2] = true; back(k - 2); }
    if (w === 'mes' && /^(proximo|siguiente)$/.test(n[k - 1] || '')) { drop[k] = true; back(k); }
    if (w === 'mes' && n[k + 1] === 'que' && n[k + 2] === 'viene') { drop[k] = drop[k + 1] = drop[k + 2] = true; back(k); }
  });
  return words.filter((_, k) => !drop[k]);
}
function cleanTitle(orig) {
  const base = orig.replace(/\b(?:por|durante|de|dura)\s+(?:\d+(?:[.,]\d+)?|una?|media|dos|tres|cuatro|cinco)\s*(?:horas?|hrs?|h|minutos?|min)(?:\s+y\s+media)?\b/gi, ' ').replace(/\b(?:por|durante)\s+(?:\d{1,2}|una|un|dos|tres|cuatro|cinco|seis|ocho|diez|doce)\s+(?:semanas?|meses|mes)\b/gi, ' ').replace(/\b(?:todo el d[ií]a|d[ií]a completo|all day)\b/gi, ' ')
    .replace(/\b(en|a)\s+(el|mi|la|tu)\s+(calendario|agenda)\b/gi, ' ').replace(/\bpor\s+favor\b/gi, ' ');
  const bad = x => { const n = N(x); return STOP.has(n) || isDay(n) || /^\d+$/.test(n) || /^\d{1,2}[:.h]\d{2}$/.test(n); };
  const segs = base.split(/[:;,.!?¿¡\n]/).filter(x => x.trim());
  for (let k = segs.length - 1; k >= 0; k--) {
    let w = dropDates(segs[k].trim().split(/\s+/).filter(Boolean));
    while (w.length && bad(w[0])) w.shift();
    while (w.length && bad(w[w.length - 1])) w.pop();
    if (w.length) return cap(w.join(' ').slice(0, 40));
  }
  return '';
}
function findTimes(s0, orig) {
  const s = prep(s0), ms = timeMentions(s), out = [];
  for (let k = 0; k < ms.length; k++) {
    const a = ms[k], b = ms[k + 1], gap = b ? s.slice(a.j, b.i).trim() : null;
    if (b && /^(?:-|–|a|al|hasta|y|a las?|hasta las?|y las?|al las?)$/.test(gap)) {
      let st = a.per ? withPer(a.h, a.m, a.per) : null, en = b.per ? withPer(b.h, b.m, b.per) : null;
      if (st == null && en != null) { const t = withPer(a.h, a.m, b.per); st = t < en ? t : guessPer(a.h, a.m); }
      if (en == null && st != null) { const t = withPer(b.h, b.m, a.per); en = t > st ? t : guessPer(b.h, b.m); }
      if (st == null) { st = guessPer(a.h, a.m); en = guessPer(b.h, b.m); }
      if (en <= st) en = en + 720 <= 1439 && en + 720 > st ? en + 720 : Math.min(st + 60, 1439);
      out.push({ i: a.i, j: b.j, start: st, end: Math.min(en, 1439), ranged: true, explicit: !!(a.per || b.per) }); k++;
    } else {
      const st = a.per ? withPer(a.h, a.m, a.per) : guessPer(a.h, a.m);
      out.push({ i: a.i, j: a.j, start: st, end: Math.min(st + durMin(s), 1439), ranged: false, explicit: !!a.per });
    }
  }
  out.forEach((t, k) => {
    const prev = k ? out[k - 1].j : 0, next = k + 1 < out.length ? out[k + 1].i : orig.length;
    t.title = cleanTitle(orig.slice(prev, t.i)) || cleanTitle(orig.slice(t.j, next).split(/[:;,.!?\n]|\s+y\s+/)[0] || '');
  });
  return out;
}
function findAct(s, date, ex, pending) {
  let c = S.acts.filter(a => { const t = N(a.title); return s.includes(t) || t.split(/\s+/).some(w => w.length >= 4 && new RegExp('\\b' + reEsc(w) + '\\b').test(s)); });
  if (pending) c = c.filter(a => !a.done);
  if (ex) { const same = c.filter(a => a.date === date); if (same.length) c = same; }
  const t = today(), now = new Date(), score = a => a.date === t ? 0 : a.date > t ? 1 + (parseISO(a.date) - now) / 864e5 : 100 + (now - parseISO(a.date)) / 864e5;
  return c.sort((a, b) => score(a) - score(b))[0];
}
const clash = (date, st, en, skip) => S.acts.filter(a => a.date === date && a.id !== skip && toMin(a.start) < en && st < toMin(a.end));
function freeSlots(date) {
  let cur = 7 * 60; const out = [];
  if (date === today()) { const n = new Date(); cur = Math.max(cur, Math.ceil((n.getHours() * 60 + n.getMinutes()) / 30) * 30); }
  for (const a of dayActs(date)) { const st = toMin(a.start), en = toMin(a.end); if (st - cur >= 30) out.push([cur, st]); cur = Math.max(cur, en); }
  if (22 * 60 - cur >= 30) out.push([cur, 22 * 60]);
  return out;
}
function listDay(k) {
  const ms = dayActs(k); if (!ms.length) return `No tienes nada ${nice(k)} 🗓️ ¿Agendamos algo? Ej: "estudiar ${nice(k)} de 15 a 17".`;
  const p = ms.find(m => !m.done);
  return `Tus niveles ${deDia(k)}:\n${ms.map(m => `${m.done ? '✅' : m === p && k === today() ? '👉' : '⬜'} ${m.start}–${m.end} ${m.title}`).join('\n')}` +
    (k === today() ? (p ? `\nTu misión actual: "${p.title}". ¡Vamos! 🐧` : '\n¡Completaste todo hoy! 🏆') : '');
}
function listWeek() {
  const m = monday(new Date()), lines = [];
  for (let i = 0; i < 7; i++) { const d = addDays(m, i), ms = dayActs(iso(d)); if (ms.length) lines.push(`📅 ${cap(DIAS[d.getDay()])} ${d.getDate()}: ${ms.map(a => `${a.start} ${a.title}${a.done ? ' ✅' : ''}`).join(', ')}`); }
  return lines.length ? 'Tu semana:\n' + lines.join('\n') : 'Tu semana está libre ❄️ Dime tus actividades con horario y las agendo.';
}
const HELP = 'Soy Pinwi, tu asistente de calendario 📅🐧 Hago todo lo que me pidas en tu calendario:\n• Agendar: "cocinar el martes 24 de 7 a 8", "yoga martes y jueves a las 7 de la mañana por 4 semanas", "cumpleaños el 12 de diciembre todo el día" (también fechas pasadas)\n• Ver: "¿qué tengo mañana?", "mi semana", "qué tengo en diciembre", "¿qué sigue?"\n• Mover o cambiar: "mueve estudiar a las 18", "pasa todo de mañana al viernes", "cocinar hasta las 9", "cambia el nombre de leer a lectura"\n• Copiar: "copia cocinar al viernes" · Categoría: "cambia la categoría de leer a estudio"\n• Completar: "terminé deporte" o "completé todo" · Eliminar: "elimina leer", "borra todo lo del lunes", "vacía mi semana", "borra todos los yoga"\n• Deshacer: "deshaz" · Huecos: "¿cuándo estoy libre hoy?"\n• Otros: "¿qué feriados vienen?", "¿cómo voy?", "¿qué hora es?"';
const guessCat = t => /univ|clase|curso|colegio|escuela|lab|ingles|catedra/.test(t) ? 'clases' : /estud|tarea|leer|lectura|repas|examen|prueba|proyecto/.test(t) ? 'estudio' : /deport|gym|gimnas|correr|futbol|nadar|natacion|yoga|entren|caminar|bici|basquet|tenis/.test(t) ? 'deporte' : 'otro';
const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
/** Siguiente actividad pendiente (hoy desde ahora o en los próximos días). */
function nextAct() {
  const t = today(), n = nowMin();
  return S.acts.filter(a => !a.done && (a.date > t || (a.date === t && toMin(a.end) > n))).sort((a, b) => a.date === b.date ? toMin(a.start) - toMin(b.start) : a.date < b.date ? -1 : 1)[0];
}
/** Todas las actividades cuyo nombre aparece en el texto (opcionalmente solo las de una fecha). */
function matchActs(s, date, ex) {
  let c = S.acts.filter(a => { const t = N(a.title); return s.includes(t) || t.split(/\s+/).some(w => w.length >= 4 && new RegExp('\\b' + reEsc(w) + '\\b').test(s)); });
  if (ex) c = c.filter(a => a.date === date);
  return c;
}
const monthActs = (y, mo) => S.acts.filter(a => { const d = parseISO(a.date); return d.getFullYear() === y && d.getMonth() === mo; }).sort((a, b) => a.date === b.date ? toMin(a.start) - toMin(b.start) : a.date < b.date ? -1 : 1);
function listMonth(y, mo) {
  const ms = monthActs(y, mo); if (!ms.length) return `No tienes nada en ${MESES[mo]} ${y} 🗓️`;
  const by = {}; ms.forEach(a => (by[a.date] = by[a.date] || []).push(a));
  return `Tu ${MESES[mo]}:\n` + Object.keys(by).map(k => { const d = parseISO(k); return `📅 ${cap(DIAS[d.getDay()])} ${d.getDate()}: ${by[k].map(a => `${a.start} ${a.title}${a.done ? ' ✅' : ''}`).join(', ')}`; }).join('\n');
}
const weekRange = d => { const m = monday(d); return [iso(m), iso(addDays(m, 6))]; };
const VERB_ADD = /\b(agrega\w*|anade\w*|pon|ponme|agenda\w*|crea|programa\w*|recuerdame|anota\w*|apunta\w*|registra\w*|reserva\w*|coloca\w*)\b/;

/**
 * Asistente local: entiende frases en español para agendar, consultar, mover, completar y eliminar actividades.
 * Recuerda el contexto de la conversación (si falta la hora, la pregunta y usa la siguiente respuesta).
 * @param {string} text  mensaje del usuario
 * @param {boolean} dry  true = solo evaluar (no guarda contexto); se usa para elegir la mejor interpretación del dictado por voz
 */
function localBot(text, dry) {
  const s = N(text).replace(/[¿?¡!]/g, ' ').replace(/\s+/g, ' ').trim(), pd = pickDate(s), times = findTimes(s, text);
  let { date, ex } = pd;
  const ctx = S.botCtx && Date.now() - S.botCtx.t < 10 * 60e3 ? S.botCtx : null;
  const setCtx = c => { if (!dry) S.botCtx = c ? { ...c, t: Date.now() } : null; };
  const past = k => k < today() ? '\n⚠️ Ojo: esa fecha ya pasó.' : '';

  if (/\b(ayuda|que puedes|que sabes|que haces|como funciona|como te uso|comandos)\b/.test(s)) return HELP;
  if (/\b(quien eres|como te llamas|que eres)\b/.test(s)) return 'Soy Pinwi 🐧 tu asistente de calendario. Convierto tus actividades en niveles y te aviso antes de cada una. Escribe "ayuda" para ver ejemplos.';
  if (/feriado|festivo|puente/.test(s)) { const c = holCountry(); if (c === 'none') return 'Aún no elegiste país para los feriados. Hazlo en Perfil → Feriados 🎉'; const u = holUpcoming(5); return `Próximos feriados en ${HOL_C[c]} 🎉\n${u.map(([k, n]) => `• ${cap(fechaLarga(k))}: ${n}`).join('\n')}`; }
  if (/\b(que hora es|me dices la hora|hora actual)\b/.test(s) && !/\ba que hora\b/.test(s)) return `Son las ${fmt(nowMin())} 🕐`;
  if (/\b(que (dia|fecha) es|que dia estamos|fecha de hoy|a que fecha estamos)\b/.test(s)) return `Hoy es ${fechaLarga(today())} 📅`;
  if (/\b(como voy|mi progreso|mi nivel|mi racha|cuant[oa]s? (xp|copos|experiencia)|mis copos|mis puntos)\b/.test(s)) {
    const l = lvlOf(S.xp), hoy = todayActs();
    return `Vas en el nivel ${l} (${rankOf(l)}) con ${S.xp} XP ⭐\n• Racha: ${S.streak || 0} ${S.streak === 1 ? 'día' : 'días'} 🔥\n• Copos: ${S.coins || 0} ❄\n• Hoy: ${hoy.filter(a => a.done).length} de ${hoy.length} misiones hechas`;
  }
  // ¿Qué sigue? / próxima actividad
  if (/\b(que sigue|que me toca ahora|que hago ahora|siguiente (actividad|mision|nivel)|proxima (actividad|mision)|que viene)\b/.test(s)) {
    const a = nextAct(); if (!a) return 'No tienes actividades pendientes 🏆 ¿Agendamos algo?';
    const st = toMin(a.start), n = nowMin(), now = a.date === today() && st <= n;
    return now ? `Ahora mismo: "${a.title}" hasta las ${a.end} ▶` : `Lo siguiente es "${a.title}" ${nice(a.date)} a las ${a.start}${a.date === today() ? ` (en ${st - n >= 60 ? Math.floor((st - n) / 60) + ' h ' : ''}${(st - n) % 60} min)` : ''} ⏰`;
  }
  // ¿A qué hora es X? / ¿cuándo es X?
  if (/\b(a que hora|cuando) (es|era|tengo|empieza|comienza|toca|sera)\b/.test(s)) {
    const a = findAct(s, date, ex); if (a) return `"${a.title}" es ${nice(a.date)} de ${a.start} a ${a.end} 📅${a.done ? ' (ya la completaste ✅)' : ''}`;
    if (!/\blibre\b/.test(s)) return 'No encontré esa actividad 🤔 Dime su nombre, por ejemplo: "¿a qué hora es deporte?"';
  }
  // ¿Cuántas actividades tengo?
  if (/\bcuant[ao]s? (actividades|misiones|cosas|tareas|niveles|pendientes)\b/.test(s)) {
    const ms = dayActs(date), p = ms.filter(a => !a.done).length;
    return ms.length ? `${cap(nice(date))} tienes ${ms.length} ${ms.length === 1 ? 'actividad' : 'actividades'} (${p} pendiente${p === 1 ? '' : 's'}).` : `${cap(nice(date))} no tienes actividades 🗓️`;
  }
  // ¿Tengo algo a las 5? / ¿estoy libre a las 5?
  if (/\b(tengo algo|hay algo|estoy (libre|ocupad\w*|disponible))\b/.test(s) && times.length) {
    const t = times[0], c = clash(date, t.start, t.end);
    return c.length ? `${cap(nice(date))} a las ${fmt(t.start)} tienes: ${c.map(x => `"${x.title}" (${x.start}–${x.end})`).join(', ')}.` : `Estás libre ${nice(date)} a las ${fmt(t.start)} 🟢 ¿Agendo algo?`;
  }
  // Cambiar el nombre: "cambia el nombre de leer a lectura", "renombra leer como lectura"
  const rn = text.match(/(?:cambia\w*\s+(?:el\s+)?nombre\s+(?:de|a)\s+|renombra\w*\s+)(.+?)\s+(?:a|por|como|para que diga)\s+["“]?([^"”]+)["”]?\s*$/i);
  if (rn) { const a = findAct(N(rn[1]), date, false); if (a) { const nt = cap(rn[2].trim().slice(0, 40)); return `Listo, "${a.title}" ahora se llama "${nt}" ✏️<acciones>[${JSON.stringify({ tipo: 'editar', id: a.id, titulo: nt })}]</acciones>`; } }
  // Eliminar: una actividad, todas las que se llamen igual, un día, la semana, el mes o todo el calendario
  if (/\b(elimina\w*|borra\w*|quita\w*|cancela\w*|saca\w*|remueve|descarta\w*|vacia\w*|limpia\w*|resetea\w*)\b|\bya no (voy|ire|hare|tengo)\b/.test(s)) {
    const del = (list, txt) => list.length ? `${txt} (${list.length} ${list.length === 1 ? 'actividad' : 'actividades'}) 🗑️<acciones>${JSON.stringify(list.map(a => ({ tipo: 'eliminar', id: a.id })))}</acciones>` : null;
    const all = /\b(todo|todas|todos)\b/.test(s), byName = matchActs(s, date, ex);
    if (/\b(todo (mi |el )?calendario|todas mis actividades|todas las actividades|absolutamente todo|todo todo|todo lo que tengo|calendario completo)\b/.test(s) && !byName.length)
      return del([...S.acts], 'Listo, vacié todo tu calendario') || 'Tu calendario ya está vacío ❄️';
    if (/\b(mi semana|esta semana|toda la semana|la semana)\b/.test(s) && !/proxima semana|semana que viene/.test(s) && !byName.length) { const [a0, b0] = weekRange(new Date()); return del(S.acts.filter(x => x.date >= a0 && x.date <= b0), 'Listo, vacié tu semana') || 'Tu semana ya está libre ❄️'; }
    if (/\b(proxima semana|semana que viene)\b/.test(s) && !byName.length) { const [a0, b0] = weekRange(addDays(new Date(), 7)); return del(S.acts.filter(x => x.date >= a0 && x.date <= b0), 'Listo, vacié la próxima semana') || 'La próxima semana ya está libre ❄️'; }
    if (/\b(este mes|el mes|mi mes|todo el mes)\b/.test(s) && !byName.length) { const d = new Date(); return del(monthActs(d.getFullYear(), d.getMonth()), 'Listo, vacié este mes') || 'Este mes ya está libre ❄️'; }
    if (all && byName.length) return del(byName, `Listo, eliminé todas las de "${byName[0].title}"${ex ? ' ' + deDia(date) : ''}`);
    if (all || (/\b(lo|las actividades|actividades|tareas|cosas)\b/.test(s) && ex && !byName.length)) { const ms = dayActs(date); return del(ms, `Listo, vacié tu día ${deDia(date)}`) || `No hay nada ${nice(date)} para eliminar.`; }
    const a = findAct(s, date, ex);
    return a ? `Hecho, eliminé "${a.title}" (${nice(a.date)}, ${a.start}) 🗑️<acciones>[{"tipo":"eliminar","id":"${a.id}"}]</acciones>` : '¿Qué actividad elimino? Dime su nombre, por ejemplo: "elimina deporte", "borra todo lo del lunes" o "vacía mi semana".';
  }
  // Completar
  if (/\b(complet\w*|termine|terminado|termina|hice|acabe|cumpli|ya fui|ya hice|ya lo hice)\b|marca\w* como (hech|list|complet)/.test(s)) {
    if (/\b(todo|todas|todos)\b/.test(s)) { const ms = dayActs(date).filter(x => !x.done); if (!ms.length) return `No tienes nada pendiente ${nice(date)} 🏆`; return `¡Genial! Marqué ${ms.length} ${ms.length === 1 ? 'actividad' : 'actividades'} como completadas ⭐<acciones>${JSON.stringify(ms.map(x => ({ tipo: 'completar', id: x.id })))}</acciones>`; }
    const a = findAct(s, date, ex, true);
    if (a) return `¡Genial! Marco "${a.title}" como completada ⭐ +${XP} XP<acciones>[{"tipo":"completar","id":"${a.id}"}]</acciones>`;
    if (!times.length) { const p = todayActs().find(m => !m.done); return p ? `¿Cuál completaste? Tu misión actual es "${p.title}". Dime: "terminé ${p.title.toLowerCase()}".` : 'No tienes misiones pendientes hoy 🏆'; }
  }
  // Alargar: "cocinar hasta las 9", "alarga estudiar hasta las 18"
  if (times.length === 1 && !times[0].ranged && /\bhasta\b/.test(s.slice(0, times[0].i)) && !VERB_ADD.test(s)) {
    const a = findAct(s, date, false);
    if (a && times[0].start > toMin(a.start)) return `Listo, "${a.title}" ahora termina a las ${fmt(times[0].start)} ⏱️<acciones>[${JSON.stringify({ tipo: 'editar', id: a.id, fin: fmt(times[0].start) })}]</acciones>`;
  }
  // Deshacer el último cambio hecho en el calendario
  if (/\b(deshaz\w*|deshacer|undo|revierte\w*|vuelve atras|me equivoque|restaura\w*)\b/.test(s)) {
    if (!S.undo) return 'No tengo nada que deshacer 🐧';
    return `Listo, deshice el último cambio ↩️<acciones>[{"tipo":"deshacer"}]</acciones>`;
  }
  // Mover todo un día a otro: "pasa todo de mañana al viernes", "mueve todo del lunes para el martes"
  const mv = s.match(/\b(?:mueve\w*|pasa\w*|cambia\w*|reprograma\w*|lleva\w*)\s+(?:todo|todas?|todos)\s+(?:lo\s+|las\s+actividades\s+)?(?:de|del)\s+(.+?)\s+(?:a|al|para|hacia)\s+(?:el\s+|la\s+)?(.+)$/);
  if (mv) {
    const d1 = pickDate(mv[1]), d2 = pickDate(mv[2]);
    if (d1.ex && d2.ex) { const ms = dayActs(d1.date); if (!ms.length) return `No tienes nada ${nice(d1.date)} para mover 🗓️`;
      return `Listo, moví ${ms.length} ${ms.length === 1 ? 'actividad' : 'actividades'} ${deDia(d1.date)} ${aDia(d2.date)} 📅<acciones>${JSON.stringify(ms.map(x => ({ tipo: 'editar', id: x.id, fecha: d2.date })))}</acciones>`; }
  }
  // Cambiar categoría: "cambia la categoría de leer a estudio"
  const cm = s.match(/\b(?:categoria|tipo)\s+(?:de\s+)?(.+?)\s+(?:a|como|por)\s+(clases|estudio|deporte|otro)\b/);
  if (cm) { const a = findAct(cm[1], date, false); if (a) return `Listo, "${a.title}" ahora es de ${CATS[cm[2]][0]} 🎨<acciones>[${JSON.stringify({ tipo: 'editar', id: a.id, categoria: cm[2] })}]</acciones>`; }
  // Duplicar / repetir una actividad en otro día
  if (/\b(copia\w*|duplica\w*|clona\w*|repite|repetir|repitelo)\b/.test(s) && !times.some(t => t.ranged)) {
    const a = findAct(s.replace(/\b(copia\w*|duplica\w*|clona\w*|repite|repetir|repitelo)\b/g, ' '), date, false);
    if (a) { const dates = repeatDates(s, ex ? date : iso(addDays(parseISO(a.date), 1))) || [ex ? date : iso(addDays(parseISO(a.date), 1))], t = times[0], st = t ? fmt(t.start) : a.start, en = t ? fmt(t.ranged ? t.end : Math.min(t.start + (toMin(a.end) - toMin(a.start)), 1439)) : a.end;
      return `Listo, copié "${a.title}" ${dates.length > 1 ? 'a ' + dates.length + ' días' : aDia(dates[0])} (${st}–${en}) 📋<acciones>${JSON.stringify(dates.map(dd => ({ tipo: 'agregar', titulo: a.title, fecha: dd, inicio: st, fin: en, categoria: a.cat })))}</acciones>`; }
  }
  // Ver el mes: "mi mes", "qué tengo en diciembre"
  if (!VERB_ADD.test(s) && (/\b(mi mes|este mes|el mes)\b/.test(s) || new RegExp(`\\b(?:en|de|para|durante)\\s+(${MESR})\\b`).test(s) && /que tengo|que hay|agenda|mi |planes|ver|muestra|dime/.test(s) && !/\b(el|dia)\s+\d{1,2}\b|\d{1,2}\s+de\b/.test(s))) {
    const mm = s.match(new RegExp(`\\b(${MESR})\\b`)), d = new Date(), mo = mm ? MN.indexOf(mm[1]) : d.getMonth(), y = mm && mo < d.getMonth() ? d.getFullYear() + 1 : d.getFullYear();
    return listMonth(y, mo);
  }
  // Mover / cambiar
  if (/\b(mueve\w*|mover|cambia\w*|pasa|pasar|pasalo|reprograma\w*|posterga\w*|adelanta\w*|atrasa\w*|aplaza\w*|corre\w*|recorre\w*)\b/.test(s)) {
    const a = findAct(s, date, false);
    if (a) {
      const t = times[0], dur = toMin(a.end) - toMin(a.start);
      if (!t && !ex) return `¿A qué día u hora muevo "${a.title}"? Ej: "mueve ${a.title.toLowerCase()} a las 19" o "al viernes".`;
      const st = t ? t.start : toMin(a.start), en = t ? (t.ranged ? t.end : Math.min(st + dur, 1439)) : toMin(a.end), nd = ex ? date : a.date, c = clash(nd, st, en, a.id);
      return `Listo, moví "${a.title}" ${aDia(nd)}, ${fmt(st)}–${fmt(en)} 📅${c.length ? `\n⚠️ Ojo: choca con ${c.map(x => x.title).join(', ')}.` : ''}${past(nd)}<acciones>[${JSON.stringify({ tipo: 'editar', id: a.id, fecha: nd, inicio: fmt(st), fin: fmt(en) })}]</acciones>`;
    }
  }
  // "todo el día": bloque completo de 07:00 a 22:00
  if (!times.length && /\b(todo el dia|dia completo|all day|dia entero)\b/.test(s) && (VERB_ADD.test(s) || cleanTitle(text))) {
    const title = cleanTitle(text) || 'Todo el día', days = repeatDates(s, date) || [date];
    const adds = days.map(dd => ({ tipo: 'agregar', titulo: title, fecha: dd, inicio: '07:00', fin: '22:00', categoria: guessCat(N(title)) })); setCtx(null);
    return `¡Listo! Agendé "${title}" todo el día ${days.length > 1 ? `(${days.length} días, desde ${nice(days[0])})` : nice(days[0])} 🗓️${date < today() && days.length === 1 ? '\n📌 Esa fecha ya pasó, pero la agendé igual.' : ''}<acciones>${JSON.stringify(adds)}</acciones>`;
  }
  // Agregar (si antes faltaba la hora, se usa la actividad que quedó pendiente)
  if (times.length) {
    if (ctx && ctx.want === 'time' && times.every(t => !t.title)) { times.forEach(t => { t.title = ctx.title; }); if (!ex) date = ctx.date; }
    // hoy: si la hora ya pasó y no dijo "de la mañana", se entiende por la tarde/noche ("cena a las 8" → 20:00)
    if (date === today()) times.forEach(t => { if (!t.explicit && t.start < nowMin() && t.start < 720 && t.end + 720 <= 1439) { t.start += 720; t.end += 720; } });
    const isPast = (dd, t) => dd < today() || (dd === today() && t.start < nowMin());
    let days = repeatDates(s, date) || [date];
    const adds = [], notes = [];
    days.forEach(dd => times.forEach(t => {
      const title = t.title || 'Actividad';
      adds.push({ tipo: 'agregar', titulo: title, fecha: dd, inicio: fmt(t.start), fin: fmt(t.end), categoria: guessCat(N(title)) });
      const c = clash(dd, t.start, t.end); if (c.length) notes.push(`⚠️ "${title}" (${nice(dd)}) choca con ${c.map(x => x.title).join(', ')}`); if (isPast(dd, t) && !notes.some(n => n.startsWith('📌'))) notes.push('📌 Esa fecha ya pasó, pero la agendé igual como pediste.');
    }));
    setCtx(null);
    const head = days.length > 1 ? `¡Listo! Agendé ${adds.length} actividades (${days.length} días, desde ${nice(days[0])})` : `¡Listo! Agendé para ${nice(days[0])}`;
    return `${head}:\n${times.map(t => `• ${fmt(t.start)}–${fmt(t.end)} ${t.title || 'Actividad'}`).join('\n')}${notes.length ? '\n' + notes.slice(0, 3).join('\n') : ''}\n¡Cada actividad es un nivel nuevo! 🐧<acciones>${JSON.stringify(adds)}</acciones>`;
  }
  // Falta la hora: se pregunta y se recuerda la actividad
  const askTime = (title, dd) => {
    setCtx({ want: 'time', title, date: dd });
    const f = freeSlots(dd).slice(0, 3);
    return `¿A qué hora agendo "${title}" ${nice(dd)}? 🕐 Dime por ejemplo "a las 18" o "de 15 a 17".${f.length ? `\nTienes libre: ${f.map(([a, b]) => `${fmt(a)}–${fmt(b)}`).join(', ')}.` : ''}`;
  };
  if (VERB_ADD.test(s)) return askTime(cleanTitle(text) || (ctx && ctx.title) || 'Actividad', date);
  if (ctx && ctx.want === 'time' && pd.ex && !/\b(que|cuando|libre)\b/.test(s)) return askTime(ctx.title, date);
  // Consultas
  if (/libre|disponible|hueco|tiempo para|espacio/.test(s)) {
    const f = freeSlots(date);
    return f.length ? `Tienes libre ${nice(date)}:\n${f.map(([a, b]) => `🟢 ${fmt(a)}–${fmt(b)}`).join('\n')}\n¿Agendo algo ahí?` : `${cap(nice(date))} tienes el día lleno 😅`;
  }
  if (/\b(mi semana|esta semana|la semana|semana)\b/.test(s) && !/proxima semana|semana que viene/.test(s)) return listWeek();
  if (/que tengo|que hay|que me toca|toca|agenda|pendiente|planes|organiza|mi dia|mi horario|horario|niveles|misiones|\bhoy\b|\bmanana\b|\bayer\b|lunes|martes|miercoles|jueves|viernes|sabado|domingo|proxima semana|semana que viene|fin de semana/.test(s)) {
    let r = listDay(date);
    if (/organiza/.test(s)) { const f = freeSlots(date).slice(0, 3); if (f.length) r += `\nHuecos libres: ${f.map(([a, b]) => `${fmt(a)}–${fmt(b)}`).join(', ')}. Dime qué agendo ahí.`; }
    return r;
  }
  if (/animo|motiva|cansad|triste|estres|no puedo|flojera/.test(s)) return ['Paso a pasito, como un pingüino 🐧 Haz solo 10 minutos de tu siguiente nivel.', `Ya llevas ${S.xp} XP ❄️ ¡Eres más constante de lo que crees!`, 'Cada nivel cuenta. Termina el siguiente y celebramos juntos ⭐'][Math.floor(Math.random() * 3)];
  if (/consejo|estudiar mejor|tecnica|concentr|pomodoro/.test(s)) return 'Prueba bloques de 25 min de foco + 5 de descanso 🍅 Dime "estudiar de 16 a 18" y te lo agendo como nivel.';
  if (/\b(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|holi|saludos)\b/.test(s)) return `¡Hola${S.user && S.user !== 'Invitado' ? ' ' + S.user : ''}! 🐧 Dime tus actividades con horario y las convierto en niveles. Ej: "universidad de 8 a 10".`;
  if (/\b(gracias|genial|perfecto|excelente)\b/.test(s)) return '¡De nada! 🐧❄️';
  if (/^(si|sii|ok|okay|dale|listo|claro|bueno|ya|de acuerdo|si porfa|si por favor)$/.test(s) && ctx && ctx.want === 'confirm') {
    setCtx(null); const a = ctx.adds;
    return `¡Listo! Agendé para ${nice(a[0].fecha)}:\n${a.map(x => `• ${x.inicio}–${x.fin} ${x.titulo}`).join('\n')}\n¡Cada actividad es un nivel nuevo! 🐧<acciones>${JSON.stringify(a)}</acciones>`;
  }
  if (/^(no|nop|mejor no|cancela)$/.test(s) && ctx) { setCtx(null); return 'Ok, no agendo nada 👍 Dime otro día u hora cuando quieras.'; }
  if (/^(si|ok|dale|listo|claro|bueno|ya)$/.test(s)) return ctx ? `¡Va! Dime la hora para "${ctx.title}", por ejemplo "a las 18".` : '¡Perfecto! 🐧 ¿Qué agendamos?';
  // Frase corta sin hora: probablemente una actividad → se pregunta cuándo
  const t0 = cleanTitle(text);
  if (t0 && t0.split(/\s+/).length <= 8 && !/\b(que|como|cuando|donde|por que|cual|quien|cuanto)\b/.test(s)) return askTime(t0, date);
  return 'No entendí 🐧 Soy tu asistente de calendario. Prueba:\n• "Agrega estudiar mañana de 15 a 17"\n• "¿Qué tengo hoy?"\n• "Mueve deporte a las 19"\n• "¿Qué sigue?"';
}

/* Voz → texto */
function listen(input, btn, done) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return toast('Tu navegador no permite dictado por voz. Prueba con Chrome.');
  if (btn.classList.contains('rec')) { try { listen.r && listen.r.stop(); } catch {} return; }
  const r = new SR(), lang = (navigator.language || '').toLowerCase().startsWith('es') ? navigator.language : 'es-ES';
  listen.r = r; r.lang = lang; r.interimResults = true; r.maxAlternatives = 4; r.continuous = false;
  btn.classList.add('rec'); SFX.click(); const ph = input.placeholder; input.placeholder = 'Te escucho…';
  const understood = t => !/^No entendí/.test(localBot(t, true));
  r.onresult = e => {
    const res = e.results[e.results.length - 1];
    if (!res.isFinal) { input.value = res[0].transcript; return; }
    const alts = Array.from(res, a => a.transcript.trim()).filter(Boolean);
    input.value = alts.find(understood) || alts[0] || ''; done && done();
  };
  r.onerror = e => { const m = { 'not-allowed': 'Permite el micrófono para hablar con Pinwi', 'service-not-allowed': 'Permite el micrófono para hablar con Pinwi', 'no-speech': 'No te escuché, intenta de nuevo', network: 'El dictado necesita internet', 'audio-capture': 'No se encontró micrófono' }[e.error]; if (m) toast(m); };
  r.onend = () => { btn.classList.remove('rec'); input.placeholder = ph; };
  try { r.start(); } catch { btn.classList.remove('rec'); input.placeholder = ph; }
}
function speak(t) { const s = $('#speech'); if (!s) return; let x = String(t).split(/\n|Prueba:|•/)[0].trim(); if (x.length > 92) x = x.slice(0, x.lastIndexOf(' ', 89)) + '…'; s.innerHTML = `<span class="sp-t">${esc(x)}</span>`; s.classList.toggle('long', x.length > 56); s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); }

/* Burbuja flotante */
function openSheet(prefill) {
  const sh = $('#sheet'); sh.classList.add('open'); mountChat($('#sheetChat')); SFX.msg();
  if (prefill) sendChat(prefill); else setTimeout(() => $('#sheetChat input')?.focus(), 100);
}
function closeSheet() { $('#sheet').classList.remove('open'); $('#sheetChat').innerHTML = ''; }
window.openSheet = openSheet; window.openForm = openForm;
