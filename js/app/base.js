/* Pingu-Time · Utilidades, estado guardado y sonidos
   Módulo 1 de 11 — se carga en orden desde app.html (comparten el ámbito global). */
'use strict';

/* Pingu-Time · app de Pinwi el pingüino */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const monday = d => addDays(new Date(d.getFullYear(), d.getMonth(), d.getDate()), -((d.getDay() + 6) % 7));
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DC = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const CATS = { clases: ['Clases', '#86b9e6'], estudio: ['Estudio', '#93cf8c'], deporte: ['Deporte', '#ee8f77'], otro: ['Otro', '#cdb6ea'] };
const XP = 50;
const today = () => iso(new Date());

/* ---------- Estado ---------- */
let KEY = 'pingu-time-v1';
let S = load(), tab = 'niveles', weekStart = monday(new Date()), selId = null, busy = false, fb = null, fbUser = null, pendingName = '';
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.acts) return s; } catch {}
  return fresh();
}
function fresh() {
  const t = today();
  return {
    user: null, sound: true, xp: 0, streak: 0, lastStreak: null, seen: 0,
    acts: [
      { id: uid(), title: 'Universidad', date: t, start: '08:00', end: '10:00', cat: 'clases', done: false },
      { id: uid(), title: 'Estudiar', date: t, start: '11:00', end: '12:00', cat: 'estudio', done: false },
      { id: uid(), title: 'Deporte', date: t, start: '16:00', end: '18:00', cat: 'deporte', done: false }
    ],
    chat: [{ role: 'assistant', content: '¡Hola! Soy Pinwi 🐧 tu asistente de calendario. Dime tus actividades con horario y las convierto en niveles. Escribe "ayuda" para ver qué puedo hacer.' }],
    avisos: [{ t: Date.now(), ic: '❄️', txt: '¡Bienvenido a Pingu-Time! Completa tus misiones para que Pinwi avance por el camino.' }]
  };
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} syncRemote(); };
const dayActs = k => S.acts.filter(a => a.date === k).sort((a, b) => toMin(a.start) - toMin(b.start));
const todayActs = () => dayActs(today());
let nivDate = today();
function aviso(txt, ic = '🔔') { S.avisos.unshift({ t: Date.now(), ic, txt }); S.avisos = S.avisos.slice(0, 60); save(); badge(); }

/* ---------- Sonido (sintetizado, sin archivos) ---------- */
let AC;
function tone(f, d = .1, type = 'square', vol = .06, when = 0, slide) {
  if (!S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .03);
  } catch {}
}
let stepAlt = 0;
const SFX = {
  click: () => tone(720, .05, 'square', .04),
  step: () => { stepAlt ^= 1; tone(stepAlt ? 190 : 150, .07, 'triangle', .22, 0, 90); },
  done: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .16, 'square', .06, i * .085)),
  msg: () => { tone(988, .07, 'sine', .08); tone(1319, .09, 'sine', .07, .07); },
  send: () => tone(500, .08, 'triangle', .07, 0, 900),
  win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i === 6 ? .5 : .14, 'square', .06, i * .12)),
  err: () => tone(220, .2, 'sawtooth', .05, 0, 110)
};
