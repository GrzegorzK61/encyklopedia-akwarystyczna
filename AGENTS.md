## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Standard edytorów CMS (Encyklopedia 2.0)
- Nazwa nagłówka: `Edytor Bazy [Dział]` (np. `Edytor Bazy Roślin`, `Edytor Bazy Ryb`, `Edytor Bazy Bezkręgowców`).
- Nad ramką `1. Identyfikacja` znajduje się nienumerowana ramka `Zweryfikowane Źródła` zawierająca: listę linków do kart źródłowych, etykietę `Status wpisu` (domyślnie `Wpis do weryfikacji` dla nowych rekordów, bez ręcznego `<select>`, zmieniana na `Gotowy` po weryfikacji AI) oraz przycisk `🧭 Weryfikuj AI`.
- Sekcja `1. Identyfikacja` i osobna ramka `Pełna klasyfikacja taksonomiczna` używają płaskich pól (`Nazwa_Lacinska`, `Autorstwo`, `Nazwa_PL`, `Nazwa_Handlowa`, `Synonimy_Nazwy`, `Taksonomia_Wstep`, `Klasyfikacja_Taksonomiczna`), po 1 pozycji w linii.
- Wszystkie pola `<textarea>` w formularzach dopasowują wysokość automatycznie do zawartości (`autoResize`), a w `AiVerifierModal` pola par w jednym wierszu mają równą wysokość większego z nich (`tcSyncPairHeights`); pola wklejania JSON zachowują `overflow-y: auto`.
- Eksport `zrodla.json` znajduje się wyłącznie w `SourcesManager.html` (prawa strona nagłówka).

