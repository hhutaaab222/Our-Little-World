
const CACHE_NAME = "our-little-world-v2";
const CACHE_PREFIX = "our-little-world-";

const APP_FILES = [
    "./",
    "./index.html",
    "./manifest.webmanifest",
    "./css/style.css",
    "./css/themes.css",
    "./css/animations.css",
    "./js/app.js",
    "./js/counter.js",
    "./js/storage.js",
    "./js/messages.js",
    "./js/diary.js",
    "./js/settings.js",
    "./icons/icon-192.png",
    "./icons/icon-512.png",
    "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(APP_FILES);
        })
    );

    self.skipWaiting();
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => {
                        return name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME;
                    })
                    .map((name) => caches.delete(name))
            );
        }).then(() => {
            return self.clients.claim();
        })
    );
});

self.addEventListener("fetch", (event) => {
    const request = event.request;

    if (request.method !== "GET") {
        return;
    }

    if (request.url.startsWith(self.location.origin) === false) {
        return;
    }

    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    if (response.ok) {
                        const responseCopy = response.clone();

                        caches.open(CACHE_NAME).then((cache) => {
                            cache.put("./index.html", responseCopy);
                        });
                    }

                    return response;
                })
                .catch(async () => {
                    return await caches.match("./index.html");
                })
        );

        return;
    }

    event.respondWith(
        caches.match(request).then((cachedResponse) => {
            if (cachedResponse) {
                return cachedResponse;
            }

            return fetch(request).then((response) => {
                if (response.ok) {
                    const responseCopy = response.clone();

                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(request, responseCopy);
                    });
                }

                return response;
            });
        })
    );
});
