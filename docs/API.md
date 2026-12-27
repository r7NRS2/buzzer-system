# API contract

NestJS API scaffold:
- `GET /api/health` — liveness response.
- `GET /api/docs` — Swagger UI.

Legacy Express endpoints remain authoritative during migration. New routes must be documented and covered by integration tests before the web app consumes them.
