# 06 — Coverage-Lücken

## Fehlende UI-Tests

- Registrierung (Username-Feld, Validierung, Duplicate E-Mail)
- Kommentar löschen (API-Cleanup beachten)
- Favoriten / Unfavoriten
- Tags / Tag-Filter
- Profil anderer User / Follow
- Fehlerzustände und Formularvalidierung

## Fehlende API-Tests

- `ArticlesApi.tags()`
- Kommentar-Endpunkte (`addComment`, `comments`, ggf. Delete)
- 422 bei Duplicate Registration (als Quirk dokumentiert, aber nicht getestet)
- 401/403-Fälle konsistent abdecken

## Vorgehen

- Jede Lücke als kleines Issue für Copilot/Agent formulieren (ein Testfall pro Issue).
- Bestehende Fixtures/Page Objects nutzen und bei Bedarf erweitern.
- Daten nur via `buildArticle()`/`buildUser()`, Cleanup über `cleanup.track()`.

## Akzeptanz

- Wichtige Geschäftsflüsse haben UI- und/oder API-Abdeckung.
- `@smoke` nur für den vereinbarten PR-Kern.
