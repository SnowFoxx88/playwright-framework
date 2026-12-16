# 09 — Copilot / Agent-Setup

## Ziel

Tests mit GitHub Copilot erstellen lassen, innerhalb der Repo-Konventionen.

## To do

- `.github/copilot-instructions.md` anlegen (Inhalt aus `AGENTS.md`: Layout, Rules, Commands, Quirks).
- Optional pfadspezifische Instructions:
  - `.github/instructions/ui-tests.instructions.md` (`applyTo: tests/ui/**`)
  - `.github/instructions/api-tests.instructions.md` (`applyTo: tests/api/**`)
- `AGENTS.md` und Copilot-Instructions synchron halten.
- Issue-Template für Testaufgaben (Ziel, Vorgaben, Definition of Done).
- Guardrails: Branch Protection (PR + grüne CI), CODEOWNERS für `.github/**`, `playwright.config.ts`, `package.json`, `pnpm-lock.yaml`.
- Arbeitsweise: kleine Issues, Plan zuerst, PR-Review nach Checkliste (Locators, web-first Assertions, Factories, Cleanup, keine Shared-State-Assertions, keine neuen Deps ohne Grund).
- Keine echten Kundendaten/Secrets in Issues/Prompts; Test-Account nutzen.

## Akzeptanz

- Copilot-Coding-Agent kann ein Test-Issue mit grünem PR abschließen.
- Instructions werden von Copilot tatsächlich berücksichtigt (PR-Review bestätigt).
