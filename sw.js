// Stale‑while‑revalidate


const files_to_cache = [
  "/",
  "/index.html",
  "/settings.html",
  "/calendar.js",
  "/entry.js",
  "/html-elements.js",
  "/storage_local.js",
  "/storage_manager.js",
  "/storage_server.js",
  "/favicon.png",
  "/manifest.json"
]

const CACHE_NAME = "steineLu-Calendar-v0.2";


self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    cache.addAll(files_to_cache);
  })());
  //self.skipWaiting(); // user should reload, thats why its commented out
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      );
    }).then(()=> self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  let request = event.request
  if (request.method !== 'GET') return
  
  let url = new URL(request.url)

  let isHttp = (url.protocol === "http:") || (url.protocol === "https:") 
  if (!isHttp) return

  if (!files_to_cache.includes(url.pathname)) {
    return
  }

  event.respondWith(
    // should have an timeout, when after x sec not full page is fetched use cache version
    caches.open(CACHE_NAME).then(async cache => {
      const cached = await cache.match(request)

      const networkFetch = fetch(request)
        .then(response => {
          if(response.ok) {
            cache.put(request, response.clone())
          }
          return response
        }).catch(() => {
          if (cached) return cached

          if (request.mode === "navigate")
              return cache.match("/index.html")
        })
        return cached || networkFetch
    })
    
  )
})


self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
});

  /*event.respondWith(
    caches.open(CACHE_NAME).then(cache => {
      return cache.match(event.request).then(cachedResponse => {
        const fetchPromise = fetch(event.request)
          .then(networkResponse => {
            // Only cache valid responses
            if (networkResponse.ok) {
              cache.put(event.request, networkResponse.clone());
            }
            return networkResponse;
          })
          .catch(() => cachedResponse || caches.match('/index.html'));

        return cachedResponse || fetchPromise;
      });
    })
  );
});*/

/*
self.addEventListener('fetch_old', event => {
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);

    const cachedResponse = await cache.match(event.request);
    if (cachedResponse) {
      return cachedResponse;
    } else {
        try {
          // If the resource was not in the cache, try the network.
          const fetchResponse = await fetch(event.request);

          // Save the resource in the cache and return it.
          cache.put(event.request, fetchResponse.clone());
          return fetchResponse;
        } catch (e) {
          // The network failed.
        }
    }
  })());*/
