---
description: Verify a completed phase, run all tests, update progress docs, and stop for user sign-off.
---

# Workflow: Verify Phase

1. Run all relevant tests for the phase (`pytest`, Vitest, Playwright as applicable) using frozen clocks and offline fixtures.
2. Check that no secrets, API keys, or unlabelled sample data were committed.
3. Confirm every exit condition in `docs/ROADMAP.md` for this phase is met (report any gaps plainly).
4. Write a short walkthrough in simple English showing what changed, commands run, and test results.
5. Update `docs/PROGRESS.md` with the phase status (`Ready for Review`) and notes.
6. **Stop and wait for explicit user approval** before starting the next phase.
