# 08 — Page-Object-Inkonsistenzen

## Beobachtungen

- `SettingsPage.logout()` und `ProfilePage` haben kein `@step`; `ProfilePage` hat kein `open()`.
- `HomePage.articleCards` nutzt CSS `.article-preview` (Shared Feed zusätzlich problematisch).
- `ArticlePage.commentBodies` nutzt CSS `app-article-comment .card-text`.
- `ArticlePage.editLink.last()`, `deleteButton.first()` — `.first()/.last()` vermeiden, wo präzisere Locatoren möglich sind.
- `HeaderComponent` nutzt noch nicht das `constructor(readonly page: Page)`-Muster der anderen Page Objects.
- `LoginPage.signIn()` / Auth-Tests: `test.step` in auth.spec ist leer (`async ({}) =>`).

## To do

- Einheitliche Muster: `@step` auf öffentlichen Aktionen, `open()` wo sinnvoll, readonly-page-Konstruktor.
- Locators wo möglich auf role/name umstellen.
- `.first()/.last()` durch eindeutige Locatoren ersetzen.

## Akzeptanz

- Page Objects konsistent, Specs lesbar, Locators robust.
