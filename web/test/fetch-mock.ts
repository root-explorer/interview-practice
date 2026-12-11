import { vi } from 'vitest';

type Reply = { status?: number; body?: unknown; delayMs?: number };

/** Replaces global fetch. `routes` maps "METHOD /path?query" to a reply (or a function returning one). */
export function mockFetch(routes: Record<string, Reply | ((init?: RequestInit) => Reply)>) {
  const fn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.toString();
    const key = `${(init?.method ?? 'GET').toUpperCase()} ${url}`;
    const route = routes[key];
    if (!route) throw new Error(`unexpected fetch: ${key}`);
    const reply = typeof route === 'function' ? route(init) : route;
    if (reply.delayMs) await new Promise((r) => setTimeout(r, reply.delayMs));
    const status = reply.status ?? 200;
    return new Response(status === 204 ? null : JSON.stringify(reply.body ?? null), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}
