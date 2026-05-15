# Progress Tracking

This directory tracks implementation progress for the NovelHive web novel platform. All contractors and AI agents must update these files before ending a work session.

## Files

| File | Purpose |
|------|---------|
| `checklist.md` | Phase/task checklist with status, owner, and notes |
| `decisions.md` | Architecture and product decisions with rationale |
| `blockers.md` | Active blockers and required actions |
| `handoff.md` | Current state, next steps, validation results |
| `session-log.md` | Chronological session summaries |

## Rules

1. Keep notes one sentence, ideally under 120 characters.
2. Mark one owner per active task.
3. Do not mark a task `done` unless acceptance criteria pass.
4. If a task is blocked, add to `blockers.md`.
5. If a decision changes architecture, add to `decisions.md`.
6. If stopping work, update `handoff.md` with next steps.

## Status Values

- `not_started`
- `in_progress`
- `blocked`
- `needs_review`
- `done`
- `skipped`
