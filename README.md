# Code Breaker – HTML5 / JavaScript

Gra logiczna w łamanie kodu – konwersja gry z MonoGame (C#) na HTML + JS (canvas). Bez bibliotek, bez instalacji.

## Uruchomienie
- Lokalnie: otwórz `index.html` w przeglądarce (działa bez serwera).
- GitHub Pages: Settings → Pages → Deploy from a branch → `main` / `(root)`.
  Gra będzie pod adresem `https://<użytkownik>.github.io/<repozytorium>/`.

## Zasady
Jedna cyfra występuje w kodzie tylko raz. Kolory: czerwona – brak w kodzie, niebieska – jest w innej pozycji, zielona – na właściwym miejscu.

## Sterowanie
Strzałki/WASD – kursor i zmiana cyfry, Spacja – test kodu, Enter – start, Esc – powrót, M/H/O – modyfikatory/pomoc/opcje. Działa też mysz, dotyk i pad.

## Struktura
`index.html`, `css/`, `js/` (lang, engine, audio, save, gameLogic, sceny, main), `assets/` (grafiki i dźwięki z oryginału).
Ustawienia zapisują się w `localStorage` przeglądarki. Wysokość tonu efektów: `SFX_PITCH` w `js/audio.js`.
