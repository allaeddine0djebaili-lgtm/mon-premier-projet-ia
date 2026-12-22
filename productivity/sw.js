/* Intajiyati service worker — يجعل التطبيق قابلاً للتثبيت ويعمل بدون إنترنت */
const VERSION = 'v3';
const CACHE = 'intajiyati-' + VERSION;
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/icon.svg',
  './ui.css?v=3',
  './ui.js?v=3',
  './fonts/readex-pro-arabic-wght-normal.woff2',
  './fonts/readex-pro-latin-wght-normal.woff2',
  './fonts/reem-kufi-arabic-wght-normal.woff2',
  './fonts/reem-kufi-latin-wght-normal.woff2'
];
// مكتبات خارجية تُحمَّل مسبقاً حتى يفتح التطبيق بدون إنترنت
const EXTERNAL = [
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(CORE);
    await Promise.all(EXTERNAL.map(u => fetch(u, { mode: 'no-cors' }).then(r => c.put(u, r)).catch(() => {})));
  }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('intajiyati-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const STATIC_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'];

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // بيانات Supabase وأي طلب API: دائماً من الشبكة، لا تُخزَّن
  if (url.hostname.endsWith('supabase.co') || url.hostname.endsWith('supabase.in')) return;

  // صفحة التطبيق: الشبكة أولاً (لتصلك التحديثات)، ثم النسخة المخزنة عند انقطاع الإنترنت
  if (req.mode === 'navigate') {
    // صفحة التطبيق فقط تُحفظ كنسخة بدون إنترنت؛ الصفحات الأخرى (مثل approve.html) لا تُخزَّن
    const scope = new URL(self.registration.scope);
    const isApp = url.origin === scope.origin && (url.pathname === scope.pathname || url.pathname === scope.pathname + 'index.html');
    if (!isApp) return;
    e.respondWith(
      fetch(req)
        .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); } return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // ملفات ثابتة (الخطوط، مكتبة Supabase، الأيقونات): من التخزين فوراً مع تحديث في الخلفية
  if (url.pathname.endsWith('/approve.html')) return;
  if (url.origin === self.location.origin || STATIC_HOSTS.includes(url.hostname)) {
    e.respondWith(
      caches.open(CACHE).then(async c => {
        const hit = await c.match(req);
        const net = fetch(req).then(res => {
          if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone());
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
  }
});
