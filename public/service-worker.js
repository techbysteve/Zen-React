// Existing CRA installs check this URL for updates. Retire their cache-first
// navigation handler so the next page load reaches Vite's index.html.
self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", (event) => {
  event.waitUntil(self.registration.unregister());
});
