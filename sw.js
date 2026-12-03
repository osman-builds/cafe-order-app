// Ember & Brew — Offline-Ready PWA Service Worker
const CACHE_NAME = 'ember-brew-pwa-v2';
const APP_SHELL = [
    '/',
    '/index.html',
    '/tailwind.css?v=9',
    '/styles.css?v=9',
    '/data.js?v=9',
    '/app.js?v=9',
    '/manifest.webmanifest?v=2',
    '/favicon.svg',
    '/icons/icon-192.png',
    '/icons/icon-512.png',
    '/icons/icon-maskable-192.png',
    '/icons/icon-maskable-512.png',
    '/icons/apple-touch-icon.png'
];

globalThis.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(APP_SHELL))
            .then(() => globalThis.skipWaiting())
    );
});

globalThis.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
            ))
            .then(() => globalThis.clients.claim())
    );
});

async function networkFirst(request) {
    const cache = await caches.open(CACHE_NAME);
    try {
        const fresh = await fetch(request);
        if (fresh?.ok) {
            await cache.put(request, fresh.clone());
        }
        return fresh;
    } catch {
        const cached = await cache.match(request);
        if (cached) return cached;
        if (request.mode === 'navigate') {
            return cache.match('/index.html');
        }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
    }
}

async function cacheFirst(request) {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
        const fresh = await fetch(request);
        if (fresh?.ok) {
            await cache.put(request, fresh.clone());
        }
        return fresh;
    } catch {
        return new Response('', { status: 503, statusText: 'Offline' });
    }
}

globalThis.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET') return;

    const url = new URL(request.url);
    if (url.origin !== globalThis.location.origin) return;

    const isIconOrImage = /\.(png|svg|jpg|jpeg|webp)$/i.test(url.pathname);
    if (isIconOrImage) {
        event.respondWith(cacheFirst(request));
        return;
    }
    event.respondWith(networkFirst(request));
});
