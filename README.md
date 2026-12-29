# AI Stock Research Website (NSE)

Calm, transparent, deterministic-first stock research desk for Indian equities (NSE).

## Folder Map

| Folder | Purpose |
| --- | --- |
| `apps/web/` | **Frontend** — Next.js 15, React 19, TypeScript, Tailwind CSS (pages, components, charts, design system). |
| `apps/api/` | **Backend** — FastAPI, Pydantic v2, settings, UTC/IST utils, `providers/`, `agents/`, `services/`, `models/`. |
| `ai_layer/` | **AI Layer** — Provider-independent LLM & Vision adapters (`DeterministicFallbackAdapter` default, zero cost). |
| `quant_engine/` | **Quant Engine** — Deterministic indicators, simulations, walk-forward backtests, and Indian statutory costs (Phases 4–8). |
| `workers/` | **Background Workers** — Optional Celery + Redis skeleton (local runner is default without Docker). |
| `config/` | **Configuration** — NSE market hours, holiday calendar template, statutory cost template, starter universe. |
| `docs/` | **Documentation** — `ARCHITECTURE.md`, `DATA_MODEL.md`, `REPO_STUDY.md`, `ROADMAP.md`, `PROGRESS.md`. |
| `scripts/` | **Scripts** — `start-local.ps1` one-command Windows local runner (no Docker). |
| `tests/` | **Tests** — Backend & quant `pytest` suite (frozen clocks, offline fixtures). |
| `.agents/` | **Build-time Agents** — Coding skills & phase workflows (strictly separate from `apps/api/agents/`). |

## Quick Start (Windows, No Docker)

```powershell
.\scripts\start-local.ps1
```

- Frontend: `http://127.0.0.1:3000`
- Backend API health: `http://127.0.0.1:8000/api/v1/health`

## Current Phase
See [docs/PROGRESS.md](docs/PROGRESS.md). All Phase 2 UI screens use clearly labelled **`SAMPLE`** data.
