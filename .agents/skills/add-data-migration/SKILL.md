---
name: add-data-migration
description: Safe Alembic + TimescaleDB schema migration workflow ensuring UTC timestamps, backwards compatibility, and anti-survivorship rules.
---

# Skill: Add Database Migration

Use this build-time skill whenever changing the database schema defined in `docs/DATA_MODEL.md`.

## Checklist

1. Check `docs/DATA_MODEL.md` first and update it if adding/changing columns or tables.
2. Store all timestamps as `TIMESTAMPTZ` in **UTC** (never local IST).
3. Never delete delisted instruments — use `is_delisted = true`.
4. Enforce uniqueness and foreign-key constraints in PostgreSQL (e.g., case-insensitive unique `login_id`, unique `(user_id, instrument_id)` on `wishlist_items`).
5. Include both `upgrade()` and `downgrade()` functions.
6. Test migration up, down, and back up cleanly against the local Docker Postgres/TimescaleDB container.
