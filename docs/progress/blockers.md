# Blockers

| Date | Blocker | Impact | Action needed | Status |
|------|---------|--------|---------------|--------|
| 2026-05-16 | Agent tool shell may still report Node 20.11.1 even when the local terminal is on Node 24.14.0 | This warning can confuse automated validation logs, but the user's manual `pnpm typecheck` now runs cleanly on Node 24 | Trust the local terminal as the source of truth and ignore stale agent-shell engine warnings unless local commands reproduce them | mitigated |
| 2026-05-16 | Cloudinary credentials are not available in the current environment | Phase 3 code builds, but real upload acceptance cannot be verified end to end yet | Add Cloudinary env vars and test avatar plus story cover uploads against a live account | open |
| 2026-05-16 | Docker socket is unavailable from this environment, so PostgreSQL and Redis could not be started | Phase 4 API walkthrough and database seed cannot complete until local services are running | Start `docker compose -f infra/docker-compose.yml up -d` from a shell with Docker access, then rerun migrate and seed | open |
