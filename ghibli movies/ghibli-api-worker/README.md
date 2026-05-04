# ghibli-api-worker

Cloudflare Worker — edge proxy + cache for the Studio Ghibli API.  
Used by both the `ghibli-movies` (web) and `ghibli-movies-mobile` (React Native) apps.

## What it does

| Feature            | Detail                                                         |
| ------------------ | -------------------------------------------------------------- |
| **CORS**           | `Access-Control-Allow-Origin: *` on every response             |
| **Edge cache**     | Film list cached 1 h · Single film cached 6 h via CF Cache API |
| **CF HTTP cache**  | `cf.cacheTtl` on upstream fetch for an extra cache layer       |
| **Error handling** | Clean JSON errors for upstream failures, 404s, wrong methods   |
| **Debug**          | Append `?nocache=1` to bypass cache                            |
| **Health check**   | `GET /health` → `{"status":"ok"}`                              |

## Routes

```
GET /health          → {"status":"ok", "worker":"ghibli-api-worker", "ts":...}
GET /films           → proxied + cached film list
GET /films/:id       → proxied + cached single film
```

## Setup

```bash
cd ghibli-api-worker
npm install
```

### Local dev (no CF account needed)

```bash
npm run dev
# Worker runs at http://localhost:8787
```

Test it:

```bash
curl http://localhost:8787/health
curl http://localhost:8787/films
curl http://localhost:8787/films/2baf70d1-42bb-4437-b551-e5fed5a87abe
```

### Deploy to Cloudflare

1. Log in: `npx wrangler login`
2. Deploy: `npm run deploy`
3. Your worker URL will be: `https://ghibli-api-worker.<your-subdomain>.workers.dev`

### Point the apps at your worker

Once deployed, update the `BASE_URL` in both apps:

**Web** — `ghibli-movies/src/services/ghibliApi.js`

```js
const BASE_URL = "https://ghibli-api-worker.<your-subdomain>.workers.dev";
```

**Mobile** — `ghibli-movies-mobile/src/services/ghibliApi.js`

```js
const BASE_URL = "https://ghibli-api-worker.<your-subdomain>.workers.dev";
```

## Project structure

```
ghibli-api-worker/
├── wrangler.toml       ← Worker config (name, entry, compat date)
├── package.json
└── src/
    └── index.js        ← Worker logic (router, proxy, cache, CORS)
```
