const CACHE_NAME = 'pwa-tasks-v1'; // Nombre de la caché y versión
const urlsToCache = [
    '/',
    '/index.html',
    '/style.css',
    '/app.js',
    '/manifest.json',
    // ¡Asegúrate de incluir los iconos!
    '/icon-192.png',
    '/icon-512.png'
];

// 1. INSTALACIÓN: Almacena los archivos estáticos (App Shell)
self.addEventListener('install', event => {
    // Aseguramos que el Service Worker no se active hasta que todos los recursos estén en caché
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Cache abierta y archivos pre-almacenados.');
                return cache.addAll(urlsToCache);
            })
    );
});

// 2. ACTIVACIÓN: Limpia cachés viejas
self.addEventListener('activate', event => {
    const cacheWhitelist = [CACHE_NAME];

    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    // Si el nombre de la caché NO está en la lista blanca, la eliminamos
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        console.log('Eliminando caché vieja:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    // Tomar control de todos los clientes de la PWA inmediatamente
    return self.clients.claim();
});


// 3. RECUPERACIÓN (FETCH): Estrategia Cache-First (Primero la caché)
self.addEventListener('fetch', event => {
    // Solo manejamos peticiones GET (para archivos y datos)
    if (event.request.method === 'GET') {
        event.respondWith(
            // 1. Buscamos el recurso en la caché
            caches.match(event.request)
                .then(response => {
                    // 2. Si lo encontramos, lo retornamos inmediatamente
                    if (response) {
                        console.log('Recuperado de caché:', event.request.url);
                        return response;
                    }

                    // 3. Si no está en caché, vamos a la red
                    console.log('Recuperado de red:', event.request.url);
                    return fetch(event.request);
                })
        );
    }
});