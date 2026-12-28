/**
 * CYBER BATTLE ARENA - ULTRA-LIGHTWEIGHT SERVICE WORKER v3.1.0
 * Provides instant app booting, Network-First updates for code bundles,
 * Cache-First static media, and full offline playability for Solo Dojo & Emulator.
 */
const CACHE_NAME = 'cyber-arena-v3.1.0';
const CORE_ASSETS = [
    './',
    './index.html',
    './css/style.css',
    './js/game.js',
    './manifest.json',
    './assets/app-icon.svg',
    './assets/icon-192.png',
    './assets/icon-512.png',
    './assets/icon-maskable.png',
    './assets/mode_ffa_bg.svg',
    './assets/mode_duel_bg.svg',
    './assets/mode_pve_bg.svg',
    './assets/mode_custom_bg.svg'
];

self.addEventListener('install', (e) => {
    self.skipWaiting();
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(CORE_ASSETS).catch(err => {
                console.warn('[SW] Core asset caching warning:', err);
            });
        })
    );
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.map((k) => {
                    if (k !== CACHE_NAME) {
                        return caches.delete(k);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (e) => {
    const url = new URL(e.request.url);

    // Bypass non-GET, WebSockets, and backend API calls
    if (
        e.request.method !== 'GET' ||
        url.protocol === 'ws:' ||
        url.protocol === 'wss:' ||
        url.pathname.startsWith('/api') ||
        url.pathname.startsWith('/auth') ||
        url.pathname.startsWith('/rooms')
    ) {
        return;
    }

    // Network-First for HTML, CSS, and JS so updates & performance fixes always take effect immediately
    const isCodeOrDoc =
        e.request.mode === 'navigate' ||
        url.pathname.endsWith('.html') ||
        url.pathname.endsWith('.js') ||
        url.pathname.endsWith('.css');

    if (isCodeOrDoc) {
        e.respondWith(
            fetch(e.request).then((response) => {
                if (response && response.status === 200 && response.type === 'basic') {
                    const responseToCache = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(e.request, responseToCache));
                }
                return response;
            }).catch(() => {
                return caches.match(e.request).then(cached => {
                    if (cached) return cached;
                    if (e.request.mode === 'navigate') return caches.match('./index.html');
                });
            })
        );
        return;
    }

    // Static assets (icons, SVG, PNG): Cache-First with Network fallback
    e.respondWith(
        caches.match(e.request).then((cached) => {
            if (cached) return cached;
            return fetch(e.request).then((response) => {
                if (!response || response.status !== 200 || response.type !== 'basic') {
                    return response;
                }
                const responseToCache = response.clone();
                caches.open(CACHE_NAME).then((cache) => {
                    cache.put(e.request, responseToCache);
                });
                return response;
            });
        })
    );
});
