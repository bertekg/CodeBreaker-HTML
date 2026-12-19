'use strict';
// Logika gry (odpowiednik GameLogic.cs)
const DigitState = { Good: 0, Bad: 1, Different: 2 };

class GameLogic {
  constructor(codeLength, maxHistory, maxDigit) {
    this.codeLength = codeLength;
    this.maxHistory = maxHistory;
    this.history = [];            // najnowsza próba na początku
    this.numberOfAttempts = 0;
    this.codeGuessed = false;
    this.initRandomCode(codeLength, maxDigit);
  }
  initRandomCode(codeLength, maxDigit) {
    const possible = [];
    for (let i = 0; i <= maxDigit; i++) possible.push(i);
    this.goodCode = [];
    for (let i = 0; i < codeLength; i++) {          // każda cyfra tylko raz
      const idx = Math.floor(Math.random() * possible.length);
      this.goodCode.push(possible.splice(idx, 1)[0]);
    }
    this.currentCode = new Array(codeLength).fill(0);
    this.numberOfAttempts = 0;
  }
  goodCodeString() { return this.goodCode.map(d => d.toString(16).toUpperCase()).join(''); }
  tryCode() {
    let correct = true;
    const row = [];
    for (let i = 0; i < this.currentCode.length; i++) {
      const v = this.currentCode[i];
      let state;
      if (v === this.goodCode[i]) state = DigitState.Good;
      else if (this.goodCode.includes(v)) { state = DigitState.Different; correct = false; }
      else { state = DigitState.Bad; correct = false; }
      row.push({ value: v, state });
    }
    if (this.history.length >= this.maxHistory) this.history.pop();
    this.history.unshift(row);
    this.numberOfAttempts++;
    this.codeGuessed = correct;
    return correct;
  }
}
