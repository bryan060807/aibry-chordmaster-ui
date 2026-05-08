# AGENTS.md — ChordMaster UI

## Scope

This file applies to this repository:

```txt
C:\Users\bryan\aibry\projects\aibry-chordmaster-ui
```

If this file conflicts with a parent `AGENTS.md`, follow this repo-level file for repo-specific work and the parent file for broad AIBRY operating policy.

## AIBRY Host Split

AIBRY uses a split-host model:

```txt
Fedora = infrastructure/control-plane host
Windows = app/runtime/operator host
```

Fedora owns infrastructure/control-plane concerns such as Postgres, durable storage, Cloudflare ingress, admin-proxy, aibry-admin, node-agent, systemd/Podman/Docker infrastructure, backups, rollback artifacts, and Fedora worker services.

Windows owns PM2-managed app runtimes, migrated app/API/UI processes where applicable, Garage Admin V2, and the Windows runtime worker.

Do not blur Fedora and Windows responsibilities.

## Secrets Policy

Never expose, log, commit, render, or pass to the frontend:

- `.env`
- `.env.*`
- API keys
- database passwords
- Cloudflare Access credentials
- AIBRY auth tokens
- worker auth tokens
- OAuth access tokens
- OAuth refresh tokens
- private keys/certificates
- service account JSON
- raw PM2 environment dumps

Do not ask the operator to paste secrets into chat.

Do not commit `node_modules`, unintended `dist`/build churn, raw logs, temporary browser profiles, database dumps, backup archives, or secrets.

## Git Hygiene

Before changes:

```bash
git status --short
git branch --show-current
git remote -v
```

Before any commit:

```bash
git diff --stat
git diff
```

Prefer targeted changes over broad rewrites. Avoid force-pushes unless explicitly approved.

## Project Role

This repo contains the ChordMaster UI runtime.

Windows owns the UI runtime.

## Environment Rules

Do not expose backend secrets, database credentials, OAuth secrets, or API keys in frontend state or committed files.

`.env.example` should use placeholders only.

## Build/Artifact Rules

Do not commit:

- `node_modules`
- unintended build output
- temporary build folders
- browser smoke-test profiles
- smoke screenshots unless intentionally needed

Known temporary/smoke patterns should remain ignored:

```txt
chrome-smoke-*.png
temp-build-*/
```

## Runtime Rules

Preserve existing Vite/static-server/PM2 patterns unless explicitly changing deployment.

Do not add broad proxying or open-origin behavior casually.

## Validation

Common checks:

```bash
npm run build
```

Use repo-specific smoke tests if present.

Do not restart production runtime unless explicitly requested.

