const cacheName = 'chiron-profile-v1'
const offlineFiles = ['/resume/', '/en/resume/', '/profile.css']

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(offlineFiles)))
})
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('chiron-profile-') && key !== cacheName).map(key => caches.delete(key))
  )).then(() => self.clients.claim()))
})
self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return
  const page = request.mode === 'navigate' && (url.pathname === '/' || /^\/(en|zh|resume|projects)(\/|$)/.test(url.pathname))
  if (!page && url.pathname !== '/profile.css') return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    try {
      const response = await fetch(request)
      if (response.ok && (offlineFiles.includes(url.pathname) || url.pathname.includes('/projects/'))) await cache.put(url.pathname, response.clone())
      return response
    } catch (error) {
      const cached = await cache.match(url.pathname) || (page && await cache.match(url.pathname.startsWith('/en/') ? '/en/resume/' : '/resume/'))
      if (cached) return cached
      throw error
    }
  })())
})
