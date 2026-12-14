import { describe, expect, it } from 'vitest';
import { retiredResponse, SELF_REMOVING_SERVICE_WORKER, targetBase } from '../src/retired.ts';

const OLD = 'https://inventory.example';
const NEW = 'https://queue.example';
const call = (path: string, init?: RequestInit) => retiredResponse(new Request(`${OLD}${path}`, init), NEW);

describe('pages', () => {
  it('sends the start page to the inventory list of the new app', () => {
    const res = call('/');
    expect(res.status).toBe(308);
    expect(res.headers.get('location')).toBe(`${NEW}/inventory`);
  });

  it.each(['/item/7', '/location/2', '/scan', '/print-labels', '/categories/3', '/more', '/login'])(
    'keeps the path of %s, as printed QR labels need',
    (path) => {
      const res = call(path);
      expect(res.status).toBe(308);
      expect(res.headers.get('location')).toBe(`${NEW}${path}`);
    },
  );

  it('keeps the query string', () => {
    expect(call('/?q=m3&type=part').headers.get('location')).toBe(`${NEW}/inventory?q=m3&type=part`);
    expect(call('/item/7?from=scan').headers.get('location')).toBe(`${NEW}/item/7?from=scan`);
  });

  it('accepts a target with a trailing slash', () => {
    const res = retiredResponse(new Request(`${OLD}/item/7`), `${NEW}/`);
    expect(res.headers.get('location')).toBe(`${NEW}/item/7`);
  });
});

describe('API', () => {
  it.each([
    ['GET', '/api/items'],
    ['GET', '/api/export'],
    ['POST', '/api/items/3/adjust'],
    ['GET', '/api'],
  ])('answers %s %s with 410 and the new place', async (method, path) => {
    const res = call(path, { method });
    expect(res.status).toBe(410);
    const body = (await res.json()) as { error: { code: string; message: string } };
    expect(body.error.code).toBe('gone');
    expect(body.error.message).toContain(`${NEW}/api/admin/inventory`);
  });

  it('does not treat a page that merely starts with "api" as the API', () => {
    expect(call('/apiary').status).toBe(308);
  });
});

describe('service worker', () => {
  it('serves the self-removing worker at the old address, never cached', async () => {
    const res = call('/sw.js');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('javascript');
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.text()).toBe(SELF_REMOVING_SERVICE_WORKER);
  });

  it('takes over at once, unregisters, clears the caches and reloads the windows', () => {
    expect(SELF_REMOVING_SERVICE_WORKER).toContain('skipWaiting()');
    expect(SELF_REMOVING_SERVICE_WORKER).toContain('registration.unregister()');
    expect(SELF_REMOVING_SERVICE_WORKER).toContain('caches.delete(');
    expect(SELF_REMOVING_SERVICE_WORKER).toContain('client.navigate(');
  });

  it('is still served when the target is not configured', () => {
    expect(retiredResponse(new Request(`${OLD}/sw.js`), undefined).status).toBe(200);
  });
});

describe('target', () => {
  it.each([undefined, '', '   ', 'not a url', 'ftp://queue.example'])('refuses %j', (value) => {
    expect(targetBase(value)).toBeNull();
    expect(retiredResponse(new Request(`${OLD}/item/7`), value).status).toBe(503);
  });

  it('trims spaces and trailing slashes', () => {
    expect(targetBase(' https://queue.example// ')).toBe('https://queue.example');
  });
});
