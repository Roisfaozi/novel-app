# Blockers

| Date | Blocker | Impact | Action needed | Status |
|------|---------|--------|---------------|--------|
| 2026-05-16 | Local shell is Node 20.11.1 while repo target is Node 24 LTS | Auth and build passed locally, but final runtime parity with target Node 24 is unverified | Re-run validation on Node 24 before release or deployment signoff | open |
| 2026-05-16 | Cloudinary credentials are not available in the current environment | Phase 3 code builds, but real upload acceptance cannot be verified end to end yet | Add Cloudinary env vars and test avatar plus story cover uploads against a live account | open |
