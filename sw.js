const BASE = '/abdelrahman-reda-portfolio/';
const VERSION = 'ar-portfolio-v2';
const SHELL = [BASE, BASE + 'index.html', BASE + 'manifest.webmanifest', BASE + 'icons/icon-192.png', BASE + 'icons/icon-512.png'];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    if (req.mode === 'navigate') {
        event.respondWith(
            fetch(req)
                .then((res) => {
                    if (!res || !res.ok) throw new Error('bad response');
                    const copy = res.clone();
                    caches.open(VERSION).then((c) => c.put(BASE + 'index.html', copy));
                    return res;
                })
                .catch(() => caches.match(BASE + 'index.html').then((r) => r || caches.match(BASE)))
        );
        return;
    }

    event.respondWith(
        caches.match(req).then((hit) => {
            if (hit) {
                fetch(req).then((res) => { if (res && res.ok) caches.open(VERSION).then((c) => c.put(req, res.clone())); }).catch(() => {});
                return hit;
            }
            return fetch(req).then((res) => {
                if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
                return res;
            });
        })
    );
});
