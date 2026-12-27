# Architecture decisions

- **ADR-001 gradual migration:** keep current Express/Socket.IO production app intact until feature parity and rollback are proven.
- **ADR-002 Drizzle:** selected over Prisma for a lightweight SQL-first open-source data layer.
- **ADR-003 PostgreSQL + Redis:** PostgreSQL is durable source of truth; Redis/BullMQ is for transient coordination and background jobs.
- **ADR-004 no hosted-tier guarantee:** local Docker is the only cost path under our control; provider free plans are optional and quota-bound.
- **ADR-005 no secrets:** runtime credentials must be injected by deployment environment.
