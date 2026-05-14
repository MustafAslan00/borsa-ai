/* ══════════════════════════════════════
   AI Borsa Analizi — Service Worker v7.7
   Offline çalışma + PWA cache
══════════════════════════════════════ */

const CACHE_NAME = 'borsa-ai-v7.7';

// Cache'lenecek dosyalar (tüm local dosyalar)
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/data.js',
  './js/core.js',
  './js/models.js',
  './js/market.js',
  './js/technical.js',
  './js/render.js',
  './js/ai.js',
  './js/news.js',
  './js/analysis.js',
  './js/portfolio.js',
  './js/extras.js',
  './js/backtest.js',
  './js/utils.js',
  './icon-192.png',
  './icon-512.png',
];

// Kurulum: tüm dosyaları cache'e al
self.addEventListener('install', event => {
  console.log('[SW] Kurulum başladı');
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('[SW] Dosyalar cache\'leniyor...');
      return cache.addAll(ASSETS).catch(err => {
        console.warn('[SW] Bazı dosyalar cache\'lenemedi (normal):', err);
      });
    })
  );
  self.skipWaiting();
});

// Aktivasyon: eski cache'leri temizle
self.addEventListener('activate', event => {
  console.log('[SW] Aktif');
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => {
          console.log('[SW] Eski cache siliniyor:', k);
          return caches.delete(k);
        })
      )
    )
  );
  self.clients.claim();
});

// Fetch: Cache-first (local), Network-first (API)
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // API çağrıları (Yahoo Finance, OpenRouter vb.) → her zaman network
  if (
    url.hostname.includes('openrouter.ai') ||
    url.hostname.includes('yahoo') ||
    url.hostname.includes('googleapis.com') ||
    url.hostname.includes('cdnjs.cloudflare.com') ||
    url.hostname.includes('kap.org.tr')
  ) {
    event.respondWith(
      fetch(event.request).catch(() => {
        // Network yoksa boş response döndür
        return new Response('{}', { headers: { 'Content-Type': 'application/json' } });
      })
    );
    return;
  }

  // Local dosyalar → Cache-first
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        // Başarılı response'u cache'e ekle
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      });
    })
  );
});
