const C = 'pingu-time-v80', FILES = ['./', 'index.html', 'app.html', 'css/app.css', 'css/landing.css', 'js/pixicons.js', 'js/firebase-config.js', 'js/landing.js', 'js/app/base.js', 'js/app/render.js', 'js/app/niveles.js', 'js/app/feriados.js', 'js/app/calendario.js', 'js/app/chat.js', 'js/app/avisos-perfil.js', 'js/app/cuentas.js', 'js/app/juego.js', 'js/app/temas.js', 'js/app/inicio.js', 'icon.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.pathname.startsWith('/api/') || u.origin !== location.origin) return;
  if (u.pathname.startsWith('/img/') || u.pathname.startsWith('/fonts/')) return e.respondWith(caches.match(e.request).then(c => c || fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(x => x.put(e.request, cp)); return r; })));
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { const c = cs.find(x => 'focus' in x); return c ? c.focus() : self.clients.openWindow('./app.html#calendario'); }));
});
