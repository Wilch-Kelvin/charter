/**
 * Service worker registration. This went missing in commit d24fe49 ("restore
 * service worker registration"), which actually deleted it, so the app has
 * not worked offline since. Only registered in production builds: in dev a
 * caching worker would serve stale code.
 */
export const SW_UPDATE_EVENT = 'charter-sw-update'

export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .then((registration) => {
        registration.addEventListener('updatefound', () => {
          const worker = registration.installing
          worker?.addEventListener('statechange', () => {
            // A new version is installed while an old one still controls the page.
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              window.dispatchEvent(new CustomEvent<ServiceWorkerRegistration>(SW_UPDATE_EVENT, { detail: registration }))
            }
          })
        })
      })
      .catch((error: unknown) => console.warn('[Charter] Service worker registration failed', error))

    // Reload once when the new worker takes over, so the fresh assets load.
    let reloaded = false
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloaded) return
      reloaded = true
      window.location.reload()
    })
  })
}
