# 01 — CI-Workflow & Quality-Job

## Problem

- `.github/workflows/playwright.yml` ist lokal vorhanden, aber **untracked** → in GitHub Actions läuft nichts.
- Workflow enthält (nach Korrektur) `@smoke` bei PRs, Full-Suite nightly/manual, Sharding 1/2 + 2/2.
- Es fehlt ein Job für `pnpm run lint` und `pnpm run typecheck`.
- `pnpm run format:check` schlägt aktuell wegen `eslint.config.mjs` fehl.

## To do

- Workflow committen.
- `quality`-Job ergänzen (parallel, ohne Browser-Installation):
  - checkout, pnpm/action-setup, actions/setup-node (Node 24, cache pnpm)
  - `pnpm install --frozen-lockfile`
  - `pnpm run lint`
  - `pnpm run typecheck`
- `eslint.config.mjs` formatieren bzw. entscheiden, ob `format:check` in CI soll.
- Secrets `E2E_USERNAME`, `E2E_EMAIL`, `E2E_PASSWORD` im Repo setzen.
- Hinweis: Push mit Workflow-Datei braucht Token mit `workflow`-Scope (oder SSH).

## Akzeptanz

- PR-Workflow läuft, `@smoke`-Tests grün, Quality-Job grün.
- Nightly/Manual-Run ist konfiguriert.
