const CACHE_NAME = 'pca-offline-cache-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/index.tsx',
  'https://cdn.tailwindcss.com',
  'https://cdn.tailwindcss.com?plugins=typography'
];

// Install Event - Pre-cache core shell resources
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Pre-caching static assets');
      return cache.addAll(STATIC_ASSETS).catch(err => {
        console.warn('[Service Worker] Non-fatal pre-cache warning:', err);
      });
    })
  );
});

// Activate Event - Clean up stale cache keys
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[Service Worker] Removing stale cache:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event - Handle intercepting and caching
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // 1. Intercept API Calls when offline
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(event.request).catch(async (error) => {
        console.warn('[Service Worker] Network request failed for API. Serving mock/offline response:', url.pathname);

        // API Endpoint: chat
        if (url.pathname === '/api/chat') {
          return new Response(
            JSON.stringify({
              success: true,
              role: 'model',
              text: `⚠️ **Offline Mode Active**\n\nYou are currently offline or have an unstable connection. Your local chat sessions and drafted documents are fully readable from local storage, and new messages will persist on your device.\n\nOnce a stable connection is restored, full AI consultation capabilities will automatically resume!`,
              content: `⚠️ **Offline Mode Active**\n\nYou are currently offline or have an unstable connection. Your local chat sessions and drafted documents are fully readable from local storage, and new messages will persist on your device.\n\nOnce a stable connection is restored, full AI consultation capabilities will automatically resume!`,
              isOfflineMessage: true
            }),
            { headers: { 'Content-Type': 'application/json' } }
          );
        }

        // API Endpoint: intel (News panel)
        if (url.pathname === '/api/intel') {
          return new Response(
            JSON.stringify({
              success: true,
              news: [
                {
                  id: 'offline-notice-1',
                  title: 'Offline Mode: Static Statutory Advisory Feed',
                  summary: 'Your connection is currently offline. Viewing cached legislative circulars. Please reconnect to scan active regulatory streams.',
                  category: 'System Notice',
                  date: 'Today',
                  impactLevel: 'High',
                  caTake: 'Ensure your network is restored to trigger AI portal scans of official Ministry bulletins.'
                }
              ]
            }),
            { headers: { 'Content-Type': 'application/json' } }
          );
        }

        // API Endpoint: draft-advisory
        if (url.pathname === '/api/draft-advisory') {
          return new Response(
            JSON.stringify({
              success: false,
              error: 'Offline Mode Active. Strategic compliance memo drafting requires an active AI connection. Please reconnect and try again.'
            }),
            { headers: { 'Content-Type': 'application/json' } }
          );
        }

        // Fallback for any other API calls
        return new Response(
          JSON.stringify({
            success: false,
            error: 'You are currently offline. Please check your internet connection.'
          }),
          { headers: { 'Content-Type': 'application/json' } }
        );
      })
    );
    return;
  }

  // 2. Static Assets, CDN, and ESM.sh Libraries (Network first, caching fallback)
  // For static resources, we fetch from the network first, update the cache on success,
  // and fall back to the cache if the network fails.
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Cache valid successful responses
        if (response.status === 200) {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            // Only cache GET requests
            if (event.request.method === 'GET') {
              cache.put(event.request, responseToCache);
            }
          });
        }
        return response;
      })
      .catch(() => {
        // Network failed, serve from Cache
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          // If not in cache and requesting index.html or root, return cached root/index.html
          if (event.request.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html') {
            return caches.match('/');
          }
          // No cache match, send native error
          return new Response('Offline and resource not cached.', { status: 503, statusText: 'Offline' });
        });
      })
  );
});
