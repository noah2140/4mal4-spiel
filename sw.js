/* Einfacher Service Worker: macht das Spiel nach dem ersten Besuch offline spielbar. */
const CACHE = '4x4-v1';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

    // Seiten: zuerst Netzwerk (damit Updates sofort ankommen), offline aus dem Cache.
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    const copy = response.clone();
                    caches.open(CACHE).then((cache) => cache.put(self.registration.scope, copy));
                    return response;
                })
                .catch(() => caches.match(self.registration.scope))
        );
        return;
    }

    // Alles andere (JS, CSS, Bilder): aus dem Cache, im Hintergrund aktualisieren.
    event.respondWith(
        caches.open(CACHE).then((cache) =>
            cache.match(request).then((cached) => {
                const network = fetch(request)
                    .then((response) => {
                        if (response.ok) cache.put(request, response.clone());
                        return response;
                    })
                    .catch(() => cached);
                return cached || network;
            })
        )
    );
});
