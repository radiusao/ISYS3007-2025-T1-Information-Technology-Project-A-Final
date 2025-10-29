/**
 * Service Worker for caching map tiles (Leaflet/OpenStreetMap) using a cache-first strategy.
 *
 * - Caches requests matching the TILE_URL_PATTERN (OpenStreetMap tile URLs).
 * - Uses a cache-first strategy for tile requests: serves from cache if available, updates cache in background.
 * - For non-tile requests, a network-first strategy is suggested (commented out).
 * - Activates and claims clients immediately upon installation and activation.
 *
 * @constant {string} CACHE_NAME - The name of the cache storage used for map tiles.
 * @constant {RegExp} TILE_URL_PATTERN - Regular expression to match tile URLs to be cached.
 *
 * @event install - Installs the service worker and skips waiting.
 * @event activate - Activates the service worker and claims clients.
 * @event fetch - Intercepts fetch requests to apply caching strategies.
 *
 *
 * @author Moss Cluney
 * @since 11/6/2025
 *
 */

const CACHE_NAME = "the-farm-cache-v2";

const PRECACHE_ASSETS = []

// Updated pattern to match common OpenStreetMap tile URLs
const TILE_URL_PATTERNS = [/^https:\/\/[abc]\.tile\.openstreetmap\.org\/\d+\/\d+\/\d+\.png.*$/, /^https:\/\/tile\.openstreetmap\.bzh\/ca\/\d+\/\d+\/\d+\.png.*$/, /^https:\/\/[^\/]+\.tile\.openstreetmap\.org\/\d+\/\d+\/\d+\.png.*$/, /^https:\/\/tiles\.wmflabs\.org\/.*$/,];

// Helper function to check if URL matches any tile pattern
const isTileRequest = (url) => {
    return TILE_URL_PATTERNS.some(pattern => pattern.test(url));
};

self.addEventListener("install", (event) => {
    console.log('Service Worker: Installing...');
    event.waitUntil(caches.open(CACHE_NAME).then((cache) => {
        return cache.addAll(PRECACHE_ASSETS);
    }));
    self.skipWaiting();
});

self.addEventListener("activate", (event) => {
    console.log('Service Worker: Activating...');
    event.waitUntil(Promise.all([self.clients.claim(), // Clean up old caches if needed
        caches.keys().then(cacheNames => {
            return Promise.all(cacheNames.map(cacheName => {
                if (cacheName !== CACHE_NAME && cacheName.startsWith('the-farm-cache-')) {
                    console.log('Service Worker: Deleting old cache:', cacheName);
                    return caches.delete(cacheName);
                }
            }));
        })]));
});

self.addEventListener("fetch", (event) => {
    const url = event.request.url;

    // Only handle GET requests
    if (event.request.method !== "GET") return;

    // Check if this is a tile request using the helper function
    if (isTileRequest(url)) {
        console.log('Service Worker: Handling tile request:', url);

        event.respondWith(caches.open(CACHE_NAME)
            .then((cache) => cache.match(event.request)
                .then((cachedResponse) => {
                    if (cachedResponse) {
                        console.log('Service Worker: Serving tile from cache:', url);

                        // Update cache in the background
                        fetch(event.request)
                            .then((networkRes) => {
                                if (networkRes && networkRes.ok) {
                                    cache.put(event.request, networkRes.clone());
                                }
                            })
                            .catch((error) => {
                                console.warn('Service Worker: Background tile update failed:', error);
                            });

                        return cachedResponse;
                    }

                    // No cache yet, go to network
                    console.log('Service Worker: Fetching tile from network:', url);
                    return fetch(event.request)
                        .then((networkRes) => {
                            if (networkRes && networkRes.ok) {
                                // Clone the response before caching
                                const responseClone = networkRes.clone();
                                cache.put(event.request, responseClone);
                                console.log('Service Worker: Cached new tile:', url);
                            }
                            return networkRes;
                        })
                        .catch((error) => {
                            console.error('Service Worker: Tile fetch failed:', error);
                            // Return a fallback or throw the error
                            throw error;
                        });
                }))
            .catch((error) => {
                console.error('Service Worker: Cache operation failed:', error);
                // Fallback to network
                return fetch(event.request);
            }));
        return; // Don't fall through to default handler
    }

    // Exclude API calls from service worker caching
    const isApiCall = (urlString) => {
        const url = new URL(urlString);
        return (url.pathname.startsWith('/.netlify/functions/') || url.pathname.startsWith('/api/') || url.pathname.startsWith('/graphql') || url.hostname !== self.location.hostname || url.hostname.includes('localhost') || url.hostname.includes('127.0.0.1'));
    };

    // Skip API calls and cross-origin requests
    if (isApiCall(event.request.url)) {
        console.log('Service Worker: Skipping API call:', url);
        return; // Let the browser handle it normally
    }

    // For other requests (HTML, CSS, JS, images), use cache-first strategy
    event.respondWith(caches.match(event.request)
        .then((response) => {
            if (response) {
                console.log('Service Worker: Serving from cache:', url);
                return response;
            }

            console.log('Service Worker: Fetching from network:', url);
            return fetch(event.request)
                .then((networkResponse) => {
                    // Only cache successful responses
                    if (networkResponse && networkResponse.status === 200) {
                        const responseClone = networkResponse.clone();
                        caches.open(CACHE_NAME)
                            .then((cache) => {
                                cache.put(event.request, responseClone);
                            });
                    }
                    return networkResponse;
                });
        })
        .catch((error) => {
            console.error('Service Worker: Request failed:', error);
            throw error;
        }));
});

// Handle service worker errors
self.addEventListener('error', (event) => {
    console.error('Service Worker error:', event.error);
});

self.addEventListener('unhandledrejection', (event) => {
    console.error('Service Worker unhandled promise rejection:', event.reason);
});
