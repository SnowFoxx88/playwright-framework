# 04 — Lighthouse CI

## Ist-Zustand

Weder `lighthouse` noch `@lhci/cli` installiert; keine Performance-/SEO-/Best-Practices-Budgets.

## Vorgehen

- `pnpm add -D @lhci/cli` (separates Tool, nicht im Playwright-Runner).
- `lighthouserc.json` anlegen, z. B.:
  ```json
  {
    "ci": {
      "collect": {
        "url": [
          "https://conduit.com.bondaracademy.com/",
          "https://conduit.com.bondaracademy.com/login"
        ],
        "numberOfRuns": 3
      },
      "assert": {
        "assertions": {
          "categories:performance": ["warn", { "minScore": 0.8 }],
          "categories:accessibility": ["error", { "minScore": 0.9 }],
          "categories:best-practices": ["warn", { "minScore": 0.8 }],
          "categories:seo": ["warn", { "minScore": 0.8 }]
        }
      },
      "upload": { "target": "filesystem", "outputDir": "lighthouse-report" }
    }
  }
  ```
- Script `pnpm run lighthouse` (`lhci autorun`).
- Eigener CI-Job oder Nightly-Job; Report als Artefakt hochladen, `lighthouse-report/` ggf. `.gitignore`.
- **Nicht als PR-Gate starten**: Shared Demo + Third-Party-Ressourcen schwanken. Erst Baseline messen, dann Thresholds setzen (Nightly `error`, PR höchstens `warn`).
- Auth: `localStorage.jwtToken` ist mit LHCI schwierig → erst öffentliche Seiten testen; eingeloggte Seiten über Playwright/axe abdecken.

## Offene Fragen

- Soll Lighthouse nightly oder in PRs laufen?
- Welche Budgets/Thresholds sind mit dem Kunden vereinbar?

## Akzeptanz

- `pnpm run lighthouse` läuft lokal gegen konfigurierte URLs.
- CI/Nightly-Job erzeugt Report-Artefakt und bewertet Assertions.
