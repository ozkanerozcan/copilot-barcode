// Minimal Service Worker - Internet Required
// This service worker is primarily for PWA installation capability
// and does not implement offline functionality

const CACHE_NAME = 'barcode-manager-v1';

// Install event - minimal setup
self.addEventListener('install', (event) => {
    console.log('Service Worker: Installed');
    // Skip waiting to activate immediately
    self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('Service Worker: Activated');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Service Worker: Clearing old cache');
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    // Take control of all pages immediately
    return self.clients.claim();
});

// Fetch event - network only (no offline support)
self.addEventListener('fetch', (event) => {
    // Simply fetch from network, no caching
    event.respondWith(
        fetch(event.request).catch((error) => {
            console.error('Fetch failed; network connection required:', error);
            // Return a simple offline response for navigation requests
            if (event.request.mode === 'navigate') {
                return new Response(
                    '<html><body><h1>Internet Connection Required</h1><p>This application requires an active internet connection to function.</p></body></html>',
                    {
                        headers: { 'Content-Type': 'text/html' }
                    }
                );
            }
            throw error;
        })
    );
});
