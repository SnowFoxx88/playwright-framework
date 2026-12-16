# 02 — Accessibility Testing (axe)

## Ist-Zustand

Keine A11y-Dependency, kein Helper, keine Specs.

## Vorgehen

- `pnpm add -D @axe-core/playwright` (Begründung im Commit).
- Helper/Fixture bauen (z. B. `src/fixtures/a11y.ts` oder Page-Object-Methode):
  ```ts
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  const serious = results.violations.filter((v) =>
    ['critical', 'serious'].includes(v.impact ?? ''),
  );
  expect(serious).toEqual([]);
  ```
- Specs für Kernseiten: Home, Login, Article, Settings — anonym und eingeloggt.
- **Baseline zuerst**: Conduit-Demo hat vermutlich bestehende Verstöße. Erst Report erstellen, dann entweder gezielt bekannte Verstöße dokumentieren/ausschließen oder nur `critical`/`serious` gaten.
- Läuft im `ui`-Project mit; kein separater Browser nötig.
- Tag `@smoke` nur nach Absprache / nachdem Baseline stabil ist.

## Akzeptanz

- A11y-Specs laufen lokal und in CI.
- Verstöße werden verständlich im Report ausgegeben.
- Policy für bekannte Bestandsverstöße ist dokumentiert.
