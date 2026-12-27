# Operations runbook

## Health checks
- Legacy: `GET /health`.
- New API scaffold: `GET /api/health`.
- Swagger: `/api/docs`.

## Local services
Run `docker compose up -d postgres redis`, configure `.env` from `.env.example`, then `corepack enable && pnpm install`. The legacy app remains runnable with `npm start` from repository root.

## Incident response
1. Preserve logs and identify the affected deployment/commit.
2. Roll back to the last known-good deployment; keep `legacy-v1` untouched.
3. Never paste secrets into issues, commits, or chat.
4. Restore database backups before data repair.
5. Record root cause, impact, fix, and verification evidence.
