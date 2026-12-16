# 07 — Auth-Setup robuster machen

## Problem

`tests/auth.setup.ts` → `loginOrRegister()`:

```ts
try {
  return (await authApi.login(...)).token;
} catch {
  return (await authApi.register(...)).token;
}
```

Jeder Login-Fehler (Netzwerk, Server 500, Rate Limit) wird abgefangen und als „User existiert nicht“ interpretiert → Registrierungsversuch maskiert die eigentliche Ursache.

## To do

- Nur bei eindeutigem „User unbekannt“ (z. B. 403/404 mit passender Message) registrieren.
- Andere Fehler weiterwerfen mit klarer Meldung.
- Verhalten testen (z. B. Server nicht erreichbar → Setup schlägt mit ursprünglichem Fehler fehl).

## Akzeptanz

- Setup registriert weiterhin automatisch beim ersten Lauf.
- Infrastruktur-/Auth-Fehler werden nicht mehr als Registrierung fehlinterpretiert.
