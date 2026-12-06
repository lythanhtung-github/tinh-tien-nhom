/**
 * Service Worker - Expense Splitter
 * Offline-first caching strategy for GitHub Pages deployment
 * Version: 1.0.0
 */

const CACHE_NAME = 'expense-splitter-v1';
const STATIC_CACHE = 'expense-splitter-static-v1';
const DYNAMIC_CACHE = 'expense-splitter-dynamic-v1';
const FONT_CACHE = 'expense-splitter-fonts-v1';

// Files to cache immediately on install (App Shell)
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/variables.css',
  './css/global.css',
  './css/layout.css',
  './css/components.css',
  './css/members.css',
  './css/expenses.css',
  './css/summary.css',
  './css/settlement.css',
  './css/animations.css',
  './css/responsive.css',
  './js/main.js',
  './js/config.js',
  './js/state.js',
  './js/storage.js',
  './js/sync.js',
  './js/utils.js',
  './js/calculations.js',
  './js/validation.js',
  './js/render.js',
  './js/modules/members.js',
  './js/modules/expenses.js',
  './js/modules/summary.js',
  './js/modules/settlement.js',
  './js/modules/export.js',
  './js/components/modal.js',
  './js/components/toast.js',
  './js/components/dropdown.js',
  './js/components/confirm.js'
];

// Cache strategies
const CACHE_STRATEGIES = {
  // Cache First - for static assets (CSS, JS, fonts, images)
  cacheFirst: async (request) => {
    const cached = await caches.match(request);
    if (cached) return cached;
    
    try {
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(STATIC_CACHE);
        cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      return new Response('Offline', { status: 503 });
    }
  },

  // Network First - for API calls (Google Sheets sync)
  networkFirst: async (request) => {
    try {
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(DYNAMIC_CACHE);
        cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await caches.match(request);
      if (cached) return cached;
      return new Response(JSON.stringify({ error: 'Offline', offline: true }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  },

  // Stale While Revalidate - for Google Sheets CSV
  staleWhileRevalidate: async (request) => {
    const cache = await caches.open(DYNAMIC_CACHE);
    const cached = await cache.match(request);
    
    const fetchPromise = fetch(request).then(response => {
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    }).catch(() => cached);
    
    return cached || fetchPromise;
  }
};

// ============================================
// INSTALL - Cache App Shell
// ============================================
self.addEventListener('install', (event) => {
  console.log('[SW] Installing...');
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('[SW] Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        console.log('[SW] Static assets cached');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('[SW] Install failed:', error);
      })
  );
});

// ============================================
// ACTIVATE - Clean old caches
// ============================================
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => {
              // Delete old version caches
              return name.startsWith('expense-splitter-') && 
                     name !== STATIC_CACHE && 
                     name !== DYNAMIC_CACHE && 
                     name !== FONT_CACHE;
            })
            .map((name) => {
              console.log('[SW] Deleting old cache:', name);
              return caches.delete(name);
            })
        );
      })
      .then(() => {
        console.log('[SW] Activated');
        return self.clients.claim();
      })
  );
});

// ============================================
// FETCH - Handle requests with strategies
// ============================================
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-GET requests
  if (request.method !== 'GET') return;
  
  // Skip chrome-extension, blob, etc.
  if (!url.protocol.startsWith('http')) return;
  
  // Skip cross-origin requests that aren't our CDN
  const isSameOrigin = url.origin === location.origin;
  const isGoogleSheets = url.hostname === 'docs.google.com';
  const isAppsScript = url.hostname === 'script.google.com';
  const isFonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  
  // Determine strategy based on request type
  let strategy;
  
  if (isSameOrigin) {
    // Same origin: CSS, JS, HTML, images
    if (request.destination === 'font' || isFonts) {
      strategy = CACHE_STRATEGIES.cacheFirst;
    } else if (request.destination === 'document' || 
               request.destination === 'script' || 
               request.destination === 'style') {
      strategy = CACHE_STRATEGIES.cacheFirst;
    } else {
      strategy = CACHE_STRATEGIES.staleWhileRevalidate;
    }
  } else if (isGoogleSheets) {
    // Google Sheets CSV export - Stale While Revalidate
    strategy = CACHE_STRATEGIES.staleWhileRevalidate;
  } else if (isAppsScript) {
    // Apps Script Web App - Network First (for writes)
    strategy = CACHE_STRATEGIES.networkFirst;
  } else {
    // Other cross-origin - Network First
    strategy = CACHE_STRATEGIES.networkFirst;
  }
  
  event.respondWith(strategy(request));
});

// ============================================
// MESSAGE - Handle messages from client
// ============================================
self.addEventListener('message', (event) => {
  const { type, payload } = event.data || {};
  
  switch (type) {
    case 'SKIP_WAITING':
      self.skipWaiting();
      break;
      
    case 'CLEAR_CACHE':
      clearAllCaches().then(() => {
        event.ports[0]?.postMessage({ success: true });
      });
      break;
      
    case 'GET_CACHE_SIZE':
      getCacheSize().then((size) => {
        event.ports[0]?.postMessage({ size });
      });
      break;
      
    case 'PREFETCH':
      // Prefetch specific URLs
      if (payload?.urls) {
        prefetchUrls(payload.urls);
      }
      break;
      
    case 'SYNC_DATA':
      // Trigger background sync for pending changes
      triggerBackgroundSync();
      break;
  }
});

// ============================================
// BACKGROUND SYNC - For pending writes
// ============================================
self.addEventListener('sync', (event) => {
  if (event.tag === 'expense-sync') {
    console.log('[SW] Background sync triggered');
    event.waitUntil(syncPendingData());
  }
});

// ============================================
// HELPER FUNCTIONS
// ============================================

async function clearAllCaches() {
  const cacheNames = await caches.keys();
  await Promise.all(cacheNames.map(name => caches.delete(name)));
  console.log('[SW] All caches cleared');
}

async function getCacheSize() {
  const cacheNames = await caches.keys();
  let totalSize = 0;
  
  for (const name of cacheNames) {
    const cache = await caches.open(name);
    const keys = await cache.keys();
    for (const request of keys) {
      const response = await cache.match(request);
      const blob = await response.blob();
      totalSize += blob.size;
    }
  }
  
  return totalSize;
}

async function prefetchUrls(urls) {
  const cache = await caches.open(DYNAMIC_CACHE);
  await Promise.allSettled(
    urls.map(url => 
      fetch(url).then(response => {
        if (response.ok) cache.put(url, response);
      }).catch(() => {})
    )
  );
}

async function syncPendingData() {
  // This would typically communicate with the main thread
  // to sync pending LocalStorage changes to Google Sheets
  const clients = await self.clients.matchAll();
  clients.forEach(client => {
    client.postMessage({ type: 'BACKGROUND_SYNC' });
  });
}

// ============================================
// PERIODIC SYNC (if supported)
// ============================================
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'expense-periodic-sync') {
    event.waitUntil(syncPendingData());
  }
});

// ============================================
// ERROR HANDLING
// ============================================
self.addEventListener('error', (event) => {
  console.error('[SW] Error:', event.error);
});

self.addEventListener('unhandledrejection', (event) => {
  console.error('[SW] Unhandled rejection:', event.reason);
});

console.log('[SW] Service Worker loaded');