/**
 * GhibliVerse — Cloudflare Worker
 * ─────────────────────────────────────────────────────────────────────────────
 * Acts as an edge proxy for the Studio Ghibli API with:
 *   • CORS headers so any origin (web + mobile) can call it
 *   • Edge caching via the CF Cache API (TTL: 1 hour for lists, 6 hours for single films)
 *   • Clean JSON error responses
 *   • Optional ?nocache=1 query param to bypass cache (dev/debug)
 *
 * Routes (all GET):
 *   /films          → proxy https://ghibliapi.vercel.app/films
 *   /films/:id      → proxy https://ghibliapi.vercel.app/films/:id
 *   /health         → {"status":"ok"} — useful for uptime checks
 *
 * Deploy:
 *   npx wrangler deploy
 *
 * Local dev:
 *   npx wrangler dev
 */

const UPSTREAM = "https://ghibliapi.vercel.app";
const CACHE_TTL = {
  films: 60 * 60, // 1 hour  — film list changes rarely
  singleFilm: 60 * 60 * 6, // 6 hours — individual films never change
};

// ── CORS headers added to every response ─────────────────────────────────────
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Wrap any object as a JSON response with CORS + optional cache headers. */
function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json;charset=UTF-8",
      ...CORS,
      ...extraHeaders,
    },
  });
}

/** Clone an upstream Response, injecting CORS + Cache-Control. */
function proxyResponse(upstreamRes, ttl) {
  const headers = new Headers(upstreamRes.headers);
  Object.entries(CORS).forEach(([k, v]) => headers.set(k, v));
  headers.set("Cache-Control", `public, max-age=${ttl}, s-maxage=${ttl}`);
  headers.set("X-Proxied-By", "ghibli-api-worker");

  return new Response(upstreamRes.body, {
    status: upstreamRes.status,
    headers,
  });
}

// ── Route handlers ────────────────────────────────────────────────────────────

/** GET /health */
function handleHealth() {
  return jsonResponse({
    status: "ok",
    worker: "ghibli-api-worker",
    ts: Date.now(),
  });
}

/**
 * Proxy a Ghibli API path with edge caching.
 * @param {Request} request  - Incoming worker request
 * @param {string}  path     - Upstream path, e.g. "/films" or "/films/:id"
 * @param {number}  ttl      - Cache TTL in seconds
 * @param {Cache}   cache    - CF Cache API instance
 */
async function handleProxy(request, path, ttl, cache) {
  const upstreamURL = `${UPSTREAM}${path}`;
  const cacheKey = new Request(upstreamURL, { method: "GET" });
  const noCache = new URL(request.url).searchParams.has("nocache");

  // 1. Try cache first (unless ?nocache=1)
  if (!noCache) {
    const cached = await cache.match(cacheKey);
    if (cached) {
      const res = new Response(cached.body, {
        status: cached.status,
        headers: new Headers(cached.headers),
      });
      res.headers.set("X-Cache", "HIT");
      Object.entries(CORS).forEach(([k, v]) => res.headers.set(k, v));
      return res;
    }
  }

  // 2. Fetch from upstream
  let upstreamRes;
  try {
    upstreamRes = await fetch(upstreamURL, {
      headers: { Accept: "application/json" },
      cf: { cacheTtl: ttl, cacheEverything: true }, // also use CF's own HTTP cache
    });
  } catch (err) {
    return jsonResponse(
      { error: "Upstream fetch failed", detail: err.message },
      502,
    );
  }

  if (!upstreamRes.ok) {
    return jsonResponse(
      { error: "Upstream error", status: upstreamRes.status },
      upstreamRes.status,
    );
  }

  // 3. Build proxied response and store in cache
  const response = proxyResponse(upstreamRes.clone(), ttl);
  response.headers.set("X-Cache", "MISS");

  // Cache API requires status 200 to store
  if (upstreamRes.status === 200 && !noCache) {
    await cache.put(cacheKey, response.clone());
  }

  return response;
}

// ── Main fetch handler ────────────────────────────────────────────────────────

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method.toUpperCase();

    // Handle CORS preflight
    if (method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }

    // Only allow GET
    if (method !== "GET") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    // Open the default CF cache namespace
    const cache = caches.default;

    // ── Router ──────────────────────────────────────────────────────────────

    // GET /health
    if (path === "/health") {
      return handleHealth();
    }

    // GET /films
    if (path === "/films" || path === "/films/") {
      return handleProxy(request, "/films", CACHE_TTL.films, cache);
    }

    // GET /films/:id  (UUID format)
    const filmMatch = path.match(/^\/films\/([a-f0-9-]{36})$/i);
    if (filmMatch) {
      return handleProxy(
        request,
        `/films/${filmMatch[1]}`,
        CACHE_TTL.singleFilm,
        cache,
      );
    }

    // 404 for anything else
    return jsonResponse({ error: "Not found", path }, 404);
  },
};
