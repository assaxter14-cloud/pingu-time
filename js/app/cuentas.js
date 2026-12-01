/* Pingu-Time · Cuentas: Firebase, Google, correo e invitado
   Módulo 8 de 11 — se carga en orden desde app.html (comparten el ámbito global). */
'use strict';

/* ---------- Firebase (opcional: login + guardado en la nube) ---------- */
const FBV = '10.12.2'; let syncT;
async function initFirebase() {
  const cfg = window.FIREBASE_CONFIG; if (!cfg || !cfg.apiKey) return false;
  try {
    const b = `https://www.gstatic.com/firebasejs/${FBV}/`;
    const [{ initializeApp }, A, F] = await Promise.all([import(b + 'firebase-app.js'), import(b + 'firebase-auth.js'), import(b + 'firebase-firestore.js')]);
    const app = initializeApp(cfg);
    fb = { A, F, auth: A.getAuth(app), db: F.getFirestore(app) };
    return true;
  } catch (e) { console.warn('Firebase no disponible, se usa modo local', e); fb = null; return false; }
}
function syncRemote(now) {
  if (!fb || !fbUser) return Promise.resolve();
  clearTimeout(syncT);
  const push = () => fb.F.setDoc(fb.F.doc(fb.db, 'users', fbUser.uid), { state: JSON.stringify({ ...S, chat: S.chat.slice(-30) }), updated: Date.now() }).catch(e => console.warn('No se pudo sincronizar', e));
  if (now) return push();
  syncT = setTimeout(push, 800); return Promise.resolve();
}
async function loadRemote(u) {
  try { const snap = await fb.F.getDoc(fb.F.doc(fb.db, 'users', u.uid)); if (snap.exists()) { const st = JSON.parse(snap.data().state); if (st && st.acts) return st; } } catch (e) { console.warn(e); }
  return null;
}
const FB_ERR = { 'auth/invalid-credential': 'Correo o contraseña incorrectos', 'auth/wrong-password': 'Correo o contraseña incorrectos', 'auth/user-not-found': 'No existe una cuenta con ese correo', 'auth/email-already-in-use': 'Ese correo ya tiene una cuenta', 'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres', 'auth/invalid-email': 'El correo no es válido', 'auth/network-request-failed': 'Sin conexión a internet', 'auth/operation-not-allowed': 'Activa este método de inicio en Firebase Authentication', 'auth/too-many-requests': 'Demasiados intentos, espera un momento', 'auth/configuration-not-found': 'Falta activar Authentication en la consola de Firebase', 'auth/operation-not-allowed': 'Falta activar este método en Firebase Authentication', 'auth/internal-error': 'Firebase no respondió, intenta de nuevo', 'auth/credential-already-in-use': 'Esa cuenta ya está en uso', 'auth/unauthorized-domain': 'Este dominio no está autorizado en Firebase', 'auth/account-exists-with-different-credential': 'Ese correo ya entró con otro método' };

/* ---------- Cuenta: Google, vincular y beneficios ---------- */
const GLOGO = '<svg class="glogo" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
let carry = null;
const gProv = () => { const p = new fb.A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p; };
const quiet = x => /popup-closed|cancelled-popup/.test(x.code || '');
const clone = o => JSON.parse(JSON.stringify(o));
async function googleIn() {
  if (!fb) return bad('Necesitas internet para entrar con Google');
  try { await fb.A.signInWithPopup(fb.auth, gProv()); SFX.win(); }
  catch (x) { if (/popup-blocked|operation-not-supported/.test(x.code)) return fb.A.signInWithRedirect(fb.auth, gProv()); if (!quiet(x)) bad(FB_ERR[x.code] || 'No se pudo entrar con Google (' + (x.code || 'error') + ')'); }
}
// Une el progreso de invitado con el de la cuenta (no se pierde nada)
function mergeState(remote, guest) {
  if (!remote) return { ...guest, user: guest.user === 'Invitado' ? '' : guest.user };
  const ids = new Set(remote.acts.map(a => a.id));
  return { ...remote, acts: remote.acts.concat(guest.acts.filter(a => !ids.has(a.id))), xp: (remote.xp || 0) + (guest.xp || 0), streak: Math.max(remote.streak || 0, guest.streak || 0), best: Math.max(remote.best || 0, guest.best || 0, guest.streak || 0), avisos: guest.avisos.concat(remote.avisos).slice(0, 60) };
}
function grantLinkRewards() {
  if (S.linked) return;
  S.linked = true; gainXP(100); S.scarf = true; S.freezes = Math.max(1, S.freezes || 0); S.freezeWeek = iso(monday(new Date()));
  aviso('¡Cuenta vinculada! +100 XP, bufanda para Pinwi y 1 hielo protector por semana 🧊', '🎁');
  setTimeout(() => { SFX.win(); floatXP('+100 XP'); toast('🎁 ¡Bufanda desbloqueada para Pinwi!'); applyLooks(); }, 500);
}
function afterLink() {
  fbUser = fb.auth.currentUser; S.guest = false;
  if (!S.user || S.user === 'Invitado') S.user = fbUser.displayName || (fbUser.email || '').split('@')[0] || 'Amigo';
  grantLinkRewards(); save(); syncRemote(true); $('#modal').hidden = true; render();
}
async function linkGoogle() {
  if (!fb) return bad('Necesitas internet para vincular tu cuenta');
  try {
    if (fbUser && fbUser.isAnonymous) { await fb.A.linkWithPopup(fbUser, gProv()); afterLink(); }
    else { carry = clone(S); await fb.A.signInWithPopup(fb.auth, gProv()); $('#modal').hidden = true; }
  } catch (x) {
    if (x.code === 'auth/credential-already-in-use') { carry = clone(S); const c = fb.A.GoogleAuthProvider.credentialFromError(x); if (c) { await fb.A.signInWithCredential(fb.auth, c); $('#modal').hidden = true; return; } }
    if (/popup-blocked|operation-not-supported/.test(x.code)) return fbUser && fbUser.isAnonymous ? fb.A.linkWithRedirect(fbUser, gProv()) : fb.A.signInWithRedirect(fb.auth, gProv());
    carry = null; if (!quiet(x)) bad(FB_ERR[x.code] || 'No se pudo vincular');
  }
}
function openLinkMail() {
  const m = $('#modal');
  m.innerHTML = `<form class="card"><h3>Vincular con correo</h3><label>Gmail<input type="email" name="mail" required autocomplete="email"></label><label>Contraseña (mínimo 6)<input type="password" name="pw" required minlength="6" autocomplete="new-password"></label><div class="row-btns"><span style="flex:1"></span><button type="button" class="btn ghost" id="lmCancel">Cancelar</button><button class="btn blue">Vincular</button></div></form>`;
  m.hidden = false; const f = $('form', m);
  $('#lmCancel').onclick = () => m.hidden = true;
  f.onsubmit = async e => {
    e.preventDefault(); const mail = f.mail.value.trim(), pw = f.pw.value;
    try {
      if (fbUser && fbUser.isAnonymous) { await fb.A.linkWithCredential(fbUser, fb.A.EmailAuthProvider.credential(mail, pw)); afterLink(); }
      else { carry = clone(S); pendingName = S.user && S.user !== 'Invitado' ? S.user : mail.split('@')[0]; await fb.A.createUserWithEmailAndPassword(fb.auth, mail, pw); m.hidden = true; }
    } catch (x) { carry = null; bad(FB_ERR[x.code] || 'No se pudo vincular'); }
  };
}
const PERKS = `<ul class="perks"><li>🧣 <b>Bufanda para Pinwi</b></li><li>⭐ <b>+100 XP</b> de regalo</li><li>🧊 <b>1 hielo protector por semana:</b> si fallas un día, tu racha no se rompe</li><li>☁️ <b>Respaldo en la nube</b> y uso en celular y computador</li></ul>`;
function openLinkPromo() {
  if (S.linked || !fb) return;
  const m = $('#modal');
  m.innerHTML = `<form class="card promo" onsubmit="return false"><img src="img/peng-wave.webp" alt=""><h3>¡Guarda tu progreso!</h3><p>Vincula tu cuenta y gana:</p>${PERKS}<div class="row-btns"><button type="button" class="btn ghost" id="lpLater">Ahora no</button><span style="flex:1"></span><button type="button" class="btn" id="lpMail">Con correo</button><button type="button" class="gbtn" id="lpGoogle">${GLOGO} Google</button></div></form>`;
  m.hidden = false; SFX.msg();
  $('#lpLater').onclick = () => m.hidden = true;
  $('#lpMail').onclick = openLinkMail;
  $('#lpGoogle').onclick = linkGoogle;
}
const applyLooks = () => { applyTheme(); $('#stage').classList.toggle('scarfed', !!S.scarf); const key = JSON.stringify([S.theme, S.equip]); $$('.accs').forEach(el => { if (el.dataset.k !== key) { el.innerHTML = accHTML(); el.dataset.k = key; } }); };   // cada lugar con su propia copia (ids únicos)
// Racha: el hielo protector la salva si fallaste días (solo con cuenta vinculada)
function checkStreak() {
  if (S.linked && S.freezeWeek !== iso(monday(new Date()))) { S.freezes = 1; S.freezeWeek = iso(monday(new Date())); }
  if (!S.lastStreak || !S.streak) return;
  const gap = Math.round((parseISO(today()) - parseISO(S.lastStreak)) / 864e5) - 1;
  if (gap <= 0) return;
  if ((S.freezes || 0) >= gap) { S.freezes -= gap; S.lastStreak = iso(addDays(new Date(), -1)); aviso(`🧊 Tu hielo protector salvó tu racha de ${S.streak} ${S.streak === 1 ? 'día' : 'días'}`, '🧊'); }
  else { aviso(`Tu racha de ${S.streak} ${S.streak === 1 ? 'día' : 'días'} se reinició. ¡Hoy empieza otra! ❄️`, '❄️'); S.streak = 0; }
  save();
}
