# 03 — Visual Comparison

## Ist-Zustand

Keine `toHaveScreenshot()`-Aufrufe, keine Snapshots, keine Screenshot-Konfiguration in `playwright.config.ts`.

## Vorgehen

- `expect.toHaveScreenshot` in `playwright.config.ts` konfigurieren, z. B.:
  ```ts
  toHaveScreenshot: {
    maxDiffPixelRatio: 0.01,
    animations: 'disabled',
    caret: 'hide',
    scale: 'css',
  }
  ```
- Visual-Spec unter `tests/ui/` (z. B. `visual.spec.ts`) mit stabilen Seiten/Komponenten:
  - Login/Register/Settings zuerst.
  - Bei Artikeln/Feed: eigene Testdaten via `buildArticle()`, dynamische Bereiche maskieren (`mask`), feste Viewports.
- **Shared Demo beachten**: Keine Vollflächen-Screenshots des globalen Feeds (Avatare, Timestamps, fremde Artikel) — sonst flaky.
- **Baselines nur unter Linux/CI erzeugen/aktualisieren** (Font-Rendering Windows ≠ Ubuntu).
  - Update-Workflow/Befehl dokumentieren (`--update-snapshots` im Linux-Container/CI).
  - Snapshots einchecken.
- Script `pnpm run test:visual` bzw. gezielter Playwright-Aufruf ergänzen.

## Akzeptanz

- Mindestens 1 stabiler Visual-Spec läuft lokal und in CI deterministisch.
- Diff-Screenshots landen bei Fehler im `test-results/`-Artefakt.
- Update-Prozess für Baselines ist dokumentiert.
