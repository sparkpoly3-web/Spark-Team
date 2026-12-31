/* =========================================================
   Spark Team — Service Worker (PWA)
   - تخزين الخطوط والشعار والملفات الأساسية محلياً للسرعة والعمل دون إنترنت
   - تخزين صور الخطط الدراسية عند أول فتح لها (Cache-First) لتجنب إبطاء التثبيت
   - تحديث بيانات Google Sheet CSV بأسلوب الشبكة أولاً (Network-First)
   - لا يكسر التطبيق أبداً عند الفتح المحلي أو عند غياب الخادم
   ========================================================= */

const CACHE_VERSION = 'spark-team-v20';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const MEDIA_CACHE = `${CACHE_VERSION}-media`;
const DATA_CACHE = `${CACHE_VERSION}-data`;

const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './hotspots.js',
  './app.js',
  './manifest.json',
  './assets/logo.webp',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/splash-screen.jpeg',
  './assets/splash-screen-desktop.jpeg',
  './assets/plan-telecom.svg',
  './assets/plan-power.svg',
  './assets/plan-power-tech.svg',
  './assets/fonts/Tajawal-Regular.ttf',
  './assets/fonts/Tajawal-Medium.ttf',
  './assets/fonts/Tajawal-Bold.ttf',
  './assets/fonts/Tajawal-ExtraBold.ttf',
  './assets/fonts/Juman-Light.ttf'
];

// التثبيت: تخزين الأصول الأساسية بمرونة بحيث لا يفشل التثبيت بسبب ملف واحد
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(async (cache) => {
      await Promise.allSettled(
        CORE_ASSETS.map((url) =>
          fetch(new Request(url, { cache: 'reload' }))
            .then((res) => (res && res.ok ? cache.put(url, res) : null))
            .catch(() => null)
        )
      );
    }).then(() => self.skipWaiting())
  );
});

// التفعيل: حذف إصدارات الكاش القديمة
self.addEventListener('activate', (event) => {
  const validCaches = new Set([STATIC_CACHE, MEDIA_CACHE, DATA_CACHE]);
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => !validCaches.has(key)).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

function isSheetOrCsvRequest(url) {
  const host = url.hostname.toLowerCase();
  const full = url.href.toLowerCase();
  return (
    host.includes('docs.google.com') ||
    host.includes('googleusercontent.com') ||
    full.includes('output=csv') ||
    full.endsWith('.csv')
  );
}

function isFontOrPlanImage(url) {
  const path = url.pathname.toLowerCase();
  return (
    path.includes('/assets/fonts/') ||
    path.endsWith('.ttf') ||
    path.endsWith('.woff2') ||
    path.includes('/assets/plan-') ||
    path.endsWith('/assets/logo.webp') ||
    path.includes('/assets/icon-') ||
    path.endsWith('/assets/splash-screen.jpeg') ||
    path.endsWith('/assets/splash-screen-desktop.jpeg')
  );
}

// استراتيجية الشبكة أولاً (لبيانات Google Sheet وملفات الواجهة HTML/CSS/JS)
async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response && (response.ok || response.type === 'opaque')) {
      if (response.ok) {
        cache.put(request, response.clone()).catch(() => null);
      }
      return response;
    }
    throw new Error('Bad response');
  } catch (err) {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackUrl) {
      const fallback = await caches.match(fallbackUrl);
      if (fallback) return fallback;
    }
    throw err;
  }
}

// استراتيجية الكاش أولاً (للصور والخطوط المحلية للسرعة الفائقة)
async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) {
    return cached;
  }
  const response = await fetch(request);
  if (response && response.ok) {
    cache.put(request, response.clone()).catch(() => null);
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;

  // نكتفي بطلبات GET فقط
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (e) {
    return;
  }

  // تجاهل أي بروتوكول غير http/https (مثل chrome-extension://)
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // لا نتدخل في طلبات http:// الخارجية للروابط الجامعية
  if (url.origin !== self.location.origin) {
    if (isSheetOrCsvRequest(url)) {
      event.respondWith(
        networkFirst(request, DATA_CACHE).catch(() =>
          new Response('', { status: 503, statusText: 'Offline' })
        )
      );
    }
    return;
  }

  // الخطوط وصور الخطط والشعار: من الكاش أولاً
  if (isFontOrPlanImage(url)) {
    event.respondWith(cacheFirst(request, MEDIA_CACHE));
    return;
  }

  // صفحات HTML وملفات الواجهة الأساسية: الشبكة أولاً مع fallback للكاش
  const fallback = request.mode === 'navigate' ? './index.html' : null;
  event.respondWith(
    networkFirst(request, STATIC_CACHE, fallback).catch(async () => {
      const anyMatch = await caches.match(request);
      if (anyMatch) return anyMatch;
      return new Response('', { status: 503, statusText: 'Offline' });
    })
  );
});
