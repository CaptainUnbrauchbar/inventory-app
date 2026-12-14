// What the old address of the inventory app answers now that the inventory lives in the printing queue app.
// A pure function of the request, so it is tested without a Worker runtime.

/**
 * Replaces the service worker of the old PWA. Installed copies would otherwise keep showing the old app from
 * their cache: this one takes over at once, removes itself, clears every cache and reloads the open windows,
 * which then reach the redirect below.
 */
export const SELF_REMOVING_SERVICE_WORKER = `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await self.registration.unregister();
      for (const key of await caches.keys()) await caches.delete(key);
      for (const client of await self.clients.matchAll({ type: 'window' })) client.navigate(client.url);
    })(),
  );
});
`;

/** Base address of the app the inventory moved into, without a trailing slash; `null` if it is not usable. */
export function targetBase(value: string | undefined): string | null {
  const trimmed = (value ?? '').trim().replace(/\/+$/, '');
  try {
    const url = new URL(trimmed);
    return url.protocol === 'https:' || url.protocol === 'http:' ? trimmed : null;
  } catch {
    return null;
  }
}

export function retiredResponse(request: Request, target: string | undefined): Response {
  const url = new URL(request.url);

  if (url.pathname === '/sw.js') {
    return new Response(SELF_REMOVING_SERVICE_WORKER, {
      headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store' },
    });
  }

  const base = targetBase(target);
  if (base === null) {
    return new Response('This app has been retired. Its new address is not configured (MERGED_APP_URL).', {
      status: 503,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }

  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
    return Response.json(
      {
        error: {
          code: 'gone',
          message: `The inventory has moved into the printing queue app. Its API is now at ${base}/api/admin/inventory and needs an API token of an admin of that app.`,
        },
      },
      { status: 410 },
    );
  }

  // The item list was the start page here and is /inventory there. Every other page kept its path, which is what
  // printed QR labels (/item/:id, /location/:id) rely on.
  const path = url.pathname === '/' ? '/inventory' : url.pathname;
  return Response.redirect(`${base}${path}${url.search}`, 308);
}
