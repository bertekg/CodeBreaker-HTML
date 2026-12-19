'use strict';
// Teksty gry (EN / PL) - przeniesione z Lang.cs
const LANG_TEXT = {
 "GameTitle": {
  "pl": "Łamacz kodów - MonoGame",
  "en": "Code Breaker - MonoGame"
 },
 "StartGameKey": {
  "pl": "Wciśnij [Enter lub Start] aby rozpocząc grę",
  "en": "Press [Enter or Start] to Start Game"
 },
 "ModifiersKey": {
  "pl": "Wciśnij [M lub Y] aby ustawić modyfikatory gry",
  "en": "Press [M or Y] to set Game Modifiers"
 },
 "GameInstuctionKey": {
  "pl": "Wciśnij [H lub RightShoulder] aby pokazać instrukcję gry",
  "en": "Press [H or RightShoulder] for Game Instructions"
 },
 "GameOptionKey": {
  "pl": "Wciśnij [O lub LeftShoulder] aby pokazać opcje gry",
  "en": "Press [O or LeftShoulder] for Game Option"
 },
 "ExitGameKey": {
  "pl": "Naciśnij [Escape lub Back] aby wyjść z gry",
  "en": "Press [Escape or Back] to Exit"
 },
 "CodeLength": {
  "pl": "Długość kodu: ",
  "en": "Code length: "
 },
 "IsLimitedAttempts": {
  "pl": "Ograniczona liczba prób: ",
  "en": "Limited number of attempts: "
 },
 "NumberAttempts": {
  "pl": "Ilość prób: ",
  "en": "Number of attempts: "
 },
 "IsTimeLimitation": {
  "pl": "Ograniczenie czasowe: ",
  "en": "Time limitation: "
 },
 "TimeLimit": {
  "pl": "Limit czasu [s]: ",
  "en": "Time limit [s]: "
 },
 "PlayingSound": {
  "pl": "Muzyka i efekty dźwiękowe: ",
  "en": "Music and sound effects: "
 },
 "MusicVolume": {
  "pl": "Głośność muzyki: ",
  "en": "Music volume: "
 },
 "SoundsVolume": {
  "pl": "Głośność dzwięków: ",
  "en": "Sounds volume: "
 },
 "LanguageSelected": {
  "pl": "Język: Polski",
  "en": "Language: English"
 },
 "CreditsStart": {
  "pl": "Stworzone przez: ",
  "en": "Developed by: "
 },
 "VersionInfo": {
  "pl": "Wersja: ",
  "en": "Version: "
 },
 "HelpLeftRight": {
  "pl": "[Lewo lub A],[Prawo lub D] - Przesuń kursor w kodzie.",
  "en": "[Left or A],[Right or D] - Move the cursor in the code."
 },
 "HelpUpDown": {
  "pl": "[Góra lub W],[Dół lub S] -  Zmiana wartości wskazanej cyfry.",
  "en": "[Up or W],[Down or S] - Change the value of the indicated digit."
 },
 "HelpSpace": {
  "pl": "[Spacja lub Przycisk A] - Sprawdź aktualny kod.",
  "en": "[Space or Game Pad A] - Check current code."
 },
 "HelpEsc": {
  "pl": "[Escape lub Back] - Powrót do menu głównego.",
  "en": "[Escape or Back] - Return to main menu."
 },
 "HelpSingleDigitOnce": {
  "pl": "Pojedyncza cyfra może wystąpić w kodzie tylko raz!",
  "en": "A single digit can occur only once in the code!"
 },
 "HelpColorsOption": {
  "pl": "Znaczenia kolorów cyfr:",
  "en": "Color meanings of the digits:"
 },
 "HelpColorRed": {
  "pl": "[CZERWONA] - Nie występuje w kodzie.",
  "en": "[RED] - Not present in the code."
 },
 "HelpColorBlue": {
  "pl": "[NIEBIESKA] - Pojawia się w kodzie w innej pozycji.",
  "en": "[BLUE] - Appears in the code in a different position."
 },
 "HelpColorGreen": {
  "pl": "[ZIELONA] - Jest na prawidłowej pozycji.",
  "en": "[GREEN] - Is in the correct position."
 },
 "DebugMarkerIndex": {
  "pl": "Marker, indeks: ",
  "en": "Marker, index: "
 },
 "DebugMarkerPos": {
  "pl": ", pozycja: ",
  "en": ", position: "
 },
 "DebugCurrentCode": {
  "pl": "Aktualny kod: ",
  "en": "Current code: "
 },
 "GameRemainingAttempts": {
  "pl": "Pozostałe próby:\n",
  "en": "Remaining attempts:\n"
 },
 "GameNumberOfAttempts": {
  "pl": "Ilość prób:\n",
  "en": "Number of attempts:\n"
 },
 "GameRemainingTime": {
  "pl": "Pozostały czas:\n{0:N1}",
  "en": "Remaining time:\n{0:N1}"
 },
 "FinishWin": {
  "pl": "!!! WYGRAŁEŚ !!!",
  "en": " !!! You WIN !!!"
 },
 "FinishLost": {
  "pl": "!!! PRZEGRAŁEŚ !!!",
  "en": " !!! You LOST !!!"
 },
 "FinishRemainingTime": {
  "pl": "Pozostały czas: {0:N3} [s]",
  "en": "Remaining time: {0:N3} [s]"
 },
 "FinishPlayingTime": {
  "pl": "Czas gry: {0:N3} [s]",
  "en": "Playing time: {0:N3} [s]"
 },
 "FinishRemainingAttempts": {
  "pl": "Pozostało prób: ",
  "en": "Remaining attempts: "
 },
 "FinishNumberOfAttempts": {
  "pl": "Liczba prób: ",
  "en": "Number of attempts: "
 },
 "FinishCorrectCode": {
  "pl": "Poprawny kod: ",
  "en": "Correct code: "
 },
 "FinishPlayAgain": {
  "pl": "Naciśnij [Enter lub Start] aby zagrać ponownie",
  "en": "Press [Enter or Start] to Start Game again"
 },
 "GoBackMenu": {
  "pl": "Naciśnij [Escape lub Back] aby wrócić do głównego menu",
  "en": "Press [Escape or Back] to go back Main Menu"
 },
 "GameInstuction": {
  "pl": "Instrukcja gry",
  "en": "Game instruction"
 },
 "ControlsInGame": {
  "pl": "Sterowanie podczas gry:",
  "en": "Controls during the game:"
 },
 "GameOption": {
  "pl": "Opcje gry",
  "en": "Game Option"
 },
 "GameModifiers": {
  "pl": "Modyfikatory gry",
  "en": "Game Modifiers"
 },
 "Start": {
  "pl": "START",
  "en": "START"
 },
 "Modifiers": {
  "pl": "MODYFIKATORY",
  "en": "MODIFIERS"
 },
 "Help": {
  "pl": "POMOC",
  "en": "HELP"
 },
 "Option": {
  "pl": "OPCJE",
  "en": "OPTIONS"
 },
 "Quit": {
  "pl": "WYJŚCIE",
  "en": "EXIT"
 },
 "Back": {
  "pl": "WRÓĆ",
  "en": "BACK"
 },
 "PlayAgain": {
  "pl": "GRAJ PONOWNIE",
  "en": "PLAY AGAIN"
 },
 "MainMenu": {
  "pl": "MENU GŁÓWNE",
  "en": "MAIN MENU"
 },
 "TrueSingleLetter": {
  "pl": "P",
  "en": "T"
 },
 "FalseSingleLetter": {
  "pl": "F",
  "en": "F"
 },
 "DigitRange": {
  "pl": "Zakres cyfr",
  "en": "Digit Range"
 },
 "HistoryCount": {
  "pl": "Ilość odgadniętych kodów: ",
  "en": "Number of codes guessed: "
 },
 "DebuggingModeEnabled": {
  "pl": "Tryb debugowania włączony",
  "en": "Debugging mode enabled"
 },
 "Yes": {
  "pl": "Tak",
  "en": "Yes"
 },
 "No": {
  "pl": "Nie",
  "en": "No"
 }
};

const Lang = {
  id: 0,                       // 0 = English, 1 = Polski (tak jak LangOption w C#)
  count: 2,
  get(key) {
    const e = LANG_TEXT[key];
    return e ? (this.id === 1 ? e.pl : e.en) : key;
  },
  bool(v) { return this.get(v ? 'Yes' : 'No'); },
  // odpowiednik string.Format("{0:N1}") - separator dziesiętny zależny od języka
  num(v, digits) {
    const s = v.toFixed(digits);
    return this.id === 1 ? s.replace('.', ',') : s;
  },
  format(key, value, digits) {
    return this.get(key).replace(/\{0(?::N\d)?\}/, this.num(value, digits));
  },
  inc() { this.id = (this.id + 1) % this.count; },
  dec() { this.id = (this.id + this.count - 1) % this.count; }
};
