# AIBRY ChordMaster UI

Vite React frontend for ChordMaster. The browser talks to the separate ChordMaster API; PostgreSQL stays on Fedora.

## Runtime

- Node.js 20.19 or newer
- npm
- Development UI port: `5173`
- Production static UI port: `3200`
- Local API port on Windows: `3002`

## Environment

Copy `.env.example` to `.env` before building or running the UI.

```env
VITE_CHORDMASTER_API_URL=http://localhost:3002
GEMINI_API_KEY=
```

The browser bundle never uses `DATABASE_URL`, `pg`, or direct PostgreSQL connections. Keep database credentials in `chordmaster-api` only.

`GEMINI_API_KEY` is optional, but if you want the restored browser-side audio transcription flow you must have it present when the UI bundle is built or started in development.

## API Target Selection

`src/lib/auth.ts` centralizes all browser API calls. It reads `import.meta.env.VITE_CHORDMASTER_API_URL` and behaves as follows:

- Development: defaults to `http://localhost:3002`
- Production build with `VITE_CHORDMASTER_API_URL` unset: warns and defaults to `https://api-chordmaster.aibry.shop`
- Production build with `VITE_CHORDMASTER_API_URL` set to `localhost` or `127.0.0.1`: fails during `npm run build` unless you also set `ALLOW_LOCALHOST_API_BUILD=true`
- Optional same-origin ingress: set `VITE_CHORDMASTER_API_URL=/api` only if nginx or Cloudflare already proxies `/api` to `chordmaster-api`

Because this is a Vite app, that value is baked into the browser bundle when you build. The PM2-managed `static-server.js` process does not rewrite it at runtime, so a PM2 restart by itself does not change which backend the browser will call.

- Local development on the Windows host: `http://localhost:3002`
- Windows same-host PM2 UI at `http://localhost:3200`: `http://localhost:3002`
- Public UI at `https://chordmaster.aibry.shop`: `https://api-chordmaster.aibry.shop`
- Same-origin `/api`: supported only if external routing already exists

PowerShell examples:

```powershell
# Public Cloudflare / HTTPS build
$env:VITE_CHORDMASTER_API_URL = 'https://api-chordmaster.aibry.shop'
npm run build

# Same-host Windows PM2 build
$env:VITE_CHORDMASTER_API_URL = 'http://localhost:3002'
$env:ALLOW_LOCALHOST_API_BUILD = 'true'
npm run build

# Same-origin ingress build
$env:VITE_CHORDMASTER_API_URL = '/api'
npm run build
```

If you change `VITE_CHORDMASTER_API_URL`, rebuild the UI. A PM2 restart is only needed if the server process itself changes; it is not enough to change a baked browser API target.

## Development Startup

```powershell
cd C:\Users\bryan\aibry\projects\aibry-chordmaster-ui
npm install
npm run dev
```

Open `http://localhost:5173`.

## Production-Style Static Startup

Build the frontend with the API URL baked in, then serve `dist` with the local static server.

```powershell
cd C:\Users\bryan\aibry\projects\aibry-chordmaster-ui
npm install
npm run build
npm start
```

Open `http://localhost:3200`.

## PM2 Startup

The PM2 config in this repo follows the TaskMaster pattern: Windows runs the UI and API, Fedora keeps PostgreSQL.

Before starting PM2, create the API `.env` in `C:\Users\bryan\aibry\projects\aibry-chordmaster-api`.

```powershell
cd C:\Users\bryan\aibry\projects\aibry-chordmaster-ui
$env:VITE_CHORDMASTER_API_URL = 'http://localhost:3002'
npm run build
pm2 start ecosystem.config.cjs
pm2 status
```

Process names:

- `chordmaster-app` on port `3200`
- `chordmaster-api` on port `3002`
