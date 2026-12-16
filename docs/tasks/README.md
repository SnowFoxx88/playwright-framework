# Tasks / Build plan

Lokale Planungsdateien (via `.gitignore` ignoriert). Status: offen.

## Fehlende Bereiche (Framework-Audit)

- [02-accessibility.md](02-accessibility.md) — Accessibility Testing mit axe
- [03-visual-comparison.md](03-visual-comparison.md) — Visual Comparison / Screenshots
- [04-lighthouse.md](04-lighthouse.md) — Lighthouse CI (Performance/SEO/Best Practices)

## Priorisierte Tasks

1. [01-ci-workflow.md](01-ci-workflow.md) — CI-Workflow committen/fixieren + Quality-Job
2. [05-testdata-hygiene.md](05-testdata-hygiene.md) — Cleanup User/Bio, Shared-State-Verstoß
3. [06-coverage-gaps.md](06-coverage-gaps.md) — Fehlende UI-/API-Tests
4. [07-auth-setup.md](07-auth-setup.md) — `loginOrRegister()` robuster machen
5. [08-page-objects.md](08-page-objects.md) — Inkonsistenzen Page Objects
6. [09-copilot-setup.md](09-copilot-setup.md) — `.github/copilot-instructions.md` + Agent-Workflow

## Empfohlene Reihenfolge

1. CI-Workflow + Quality-Job
2. Accessibility-Baseline
3. Visual Tests
4. Lighthouse CI
5. Copilot-Instructions
