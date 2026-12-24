// Dala moved to /dala/. This removes the old offline copy, so the old address leads to the new one.
addEventListener('install', () => skipWaiting());
addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const key of await caches.keys()) if (/^dala-[1-3]$/.test(key)) await caches.delete(key); // the new app starts at dala-4
  await registration.unregister();
  for (const page of await clients.matchAll({ type: 'window' })) void page.navigate(page.url);
})()));
