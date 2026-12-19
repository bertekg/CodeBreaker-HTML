'use strict';
// Zapis ustawień (odpowiednik SaveData.xml) - localStorage przeglądarki
const SAVE_KEY = 'codebreaker_html_save';
const DEFAULT_SAVE = {
  codeLength: 4, isAttemptsLimit: false, attemptsLimit: 8, isTimeLimit: false, timeLimit: 30,
  isSounding: true, musicVolumePercent: 70, soundsVolumePercent: 90, langID: 0,
  maxCodeDigit: 9, historyCount: 7
};
const SaveStore = {
  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) return Object.assign({}, DEFAULT_SAVE, JSON.parse(raw));
    } catch (e) { /* brak dostępu do localStorage - użyj domyślnych */ }
    return Object.assign({}, DEFAULT_SAVE);
  },
  write(save) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
};
