# Buzzer Arena — Architecture transition plan

## Current production system
The current production app remains the root-level Express + Socket.IO service with static HTML clients, Supabase Auth, and owner-only monitoring. It is preserved on the `legacy-v1` branch. This branch does not replace production routes.

## Target monorepo
- `apps/web`: Next.js App Router, React, TypeScript, Tailwind, Arabic RTL.
- `apps/api`: NestJS on Fastify, Socket.IO transport, Swagger/OpenAPI.
- `apps/worker`: BullMQ processors for cleanup, reports, and audit delivery.
- `packages/shared`: Zod validation, role/permission definitions, event names.
- `packages/database`: Drizzle schema and migrations.
- `packages/config`: shared configuration.
- `infra`: Docker, Caddy reverse proxy, observability configuration.
- `tests`: end-to-end and load-test suites.

## Migration principles
1. Keep legacy production running until parity tests pass.
2. Migrate one vertical slice at a time: identity/RBAC, rooms, realtime buzz, judge controls, account, owner dashboard, feedback.
3. Use expand/contract database migration; never drop legacy tables during cutover.
4. Add compatibility adapters for existing Socket.IO event names and payloads.
5. Run old and new end-to-end scenarios against the same acceptance checklist.
6. Cut over only after rollback has been tested.

## Security
Validate HTTP and WebSocket inputs at the server boundary; enforce room ownership and platform-admin permissions server-side; keep credentials in secret stores; use non-root containers and private database/cache networks; redact tokens from logs.

## Cost policy
The stack is open-source and can run locally without hosting subscription cost. Hosted free tiers are optional and subject to provider quotas, availability, sleeping, storage limits, and policy changes; no third-party free tier can be guaranteed permanent or card-free.
