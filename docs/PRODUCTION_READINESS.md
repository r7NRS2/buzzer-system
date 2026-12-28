# Production Readiness Roadmap

This document tracks production-readiness work for Buzzer Arena. It distinguishes implemented safeguards from planned infrastructure so the project never claims capabilities that are not deployed.

## Current architecture (verified against the application)

- Real-time room state is held in process memory (Map in server.js).
- Socket.IO event handlers currently mutate room state synchronously. Each synchronous handler runs to completion, but future asynchronous persistence or background work will require explicit per-room serialization/transactions.
- The Supabase schema contains account, room, match, participant, review, and activity tables with RLS enabled. The live game server still uses in-memory rooms; the schema alone does not make live rooms persistent.
- There is no configured background-job queue, webhook delivery worker, external error-tracking provider, or automated database backup workflow in the application.
- Existing CI runs syntax/schema/integration checks and HTTP smoke tests. The buzzer integration test covers correct/wrong judge decisions.

## Work items

| Area | Current status | Required implementation / acceptance criteria |
|---|---|---|
| Race conditions | Synchronous in-memory room handlers; no cross-process coordination | Keep state transitions synchronous where possible. When persistence or async handlers are introduced, use per-room serialization and database transactions/optimistic version checks. Test simultaneous presses and duplicate judge decisions. |
| N+1 queries | No live-game database query path yet | When database reads are introduced, batch related records, select only required columns, add indexes from measured query plans, and add query-count/performance tests. Do not add speculative queries now. |
| Error tracking | Structured HTTP 5xx logs are emitted as JSON with generated request IDs, method, route template, status, and duration. No external tracker is configured. | Add structured Socket.IO failure diagnostics and optional provider integration after selecting/configuring one. Keep logs free of tokens, request bodies, and personal data. |
| Rate limiting | Implemented in this branch: API requests are limited per Express client IP; Socket.IO events are limited per connection. Defaults are 30 API requests/minute and 60 socket events/10 seconds, configurable by environment variables. | Validate real deployment proxy behavior and legitimate peak traffic. Counters are process-local; use a shared store before horizontal scaling. |
| Background jobs | No queue/worker | Introduce only for durable tasks (webhook retries, cleanup, notifications) after choosing a durable queue/storage backend. In-memory timers are not durable jobs. |
| Cost alerts | No billing telemetry integration | Document free-tier quotas and configure provider-side budget/usage alerts where supported. Never put billing credentials in the app. |
| Rollback | Git history and Render deploy history are available | Document a release procedure: immutable commit/release, health verification, rollback to previous known-good deploy, and database migration compatibility. |
| Live database | Supabase schema exists; live room state remains in memory | Design and test persistence for rooms, matches, participants, and recovery. Define retention and migration strategy before enabling it in production. |
| Webhooks | No webhook delivery implementation | Add signed outbound events, secret rotation, delivery IDs, retries with backoff, timeout limits, and replay protection only after event contracts and destination ownership are defined. |
| Backups | No application-managed backup job | Enable provider-managed backups/PITR where available, document retention and restore drills, and test restoration into a separate project before relying on backups. |

## Delivery order

1. Establish regression tests and structured, redacted diagnostics.
2. Add configurable rate limits and abuse tests.
3. Define the durable database model and concurrency guarantees.
4. Add migrations, persistence, and recovery tests.
5. Add a durable worker and signed webhook delivery.
6. Add provider-side cost alerts, backup/restore drills, and rollback runbooks.

## Safety rules

- Never commit secrets, access tokens, service-role keys, webhook secrets, or billing credentials.
- Never use production data for beta tests.
- Database migrations must be additive/backward-compatible before destructive cleanup.
- Do not claim persistent rooms, backups, webhooks, or external error tracking until configured and verified.
- Run npm run check and the CI workflow before proposing a merge.
- This roadmap branch is not a production release. Merge and deployment require maintainer approval.