'use strict';
// Główna scena gry (odpowiednik GameScene.cs)

class GameScene {
  constructor(game, logic) {
    this.game = game; this.sd = game.saveData; this.logic = logic; this.im = game.img;
    const sd = this.sd;
    this.marker = 0; this.playingTime = 0; this.remainingTime = sd.timeLimit;
    if (sd.isAttemptsLimit) {
      if (sd.attemptsLimit < 10) this.icon = { size: 42, x: 395, step: 46, y: 65 };
      else this.icon = { size: 24, x: 415, step: 26, y: 70 };
    }
    const nav = this.im.button, chg = this.im.button80, chk = this.im.button30x125;
    this.buttons = [];
    const back = new Button(nav, 'small', SCREEN_W - nav.width - 20, SCREEN_H - nav.height - 20, () => Lang.get('Back'));
    back.onClick = () => game.goToMainMenu(true);
    this.buttons.push(back);
    for (let i = 0; i < sd.codeLength; i++) {
      const x = 20 + (25 + chg.width) * i;
      const inc = new Button(chg, 'small', x, 220 - 35, '+'); inc.onClick = () => { this.marker = i; this.inc(); };
      const dec = new Button(chg, 'small', x, 220 + 150, '-'); dec.onClick = () => { this.marker = i; this.dec(); };
      this.buttons.push(inc, dec);
    }
    const test = new Button(chk, 'small', 15 + (25 + chg.width) * sd.codeLength, 220 + 5, 'T\nE\nS\nT');
    test.onClick = () => this.check();
    this.buttons.push(test);
    this.rangeText = () => Lang.get('DigitRange') + ': 0 - ' + sd.maxCodeDigit.toString(16).toUpperCase();
  }
  update(dt) {
    const sd = this.sd, I = Input;
    if (I.pressed('Escape', 'Pad:Back')) return this.game.goToMainMenu(true);
    if (I.pressed('ArrowRight', 'KeyD', 'Pad:Right')) {
      this.marker = (this.marker + 1) % sd.codeLength; this.game.playEffect('gameSide');
    }
    if (I.pressed('ArrowLeft', 'KeyA', 'Pad:Left')) {
      this.marker = (this.marker + sd.codeLength - 1) % sd.codeLength; this.game.playEffect('gameSide');
    }
    if (I.pressed('ArrowUp', 'KeyW', 'Pad:Up')) this.inc();
    if (I.pressed('ArrowDown', 'KeyS', 'Pad:Down')) this.dec();
    if (I.pressed('Space', 'Pad:A')) { this.check(); if (this.game.scene !== this) return; }
    if (sd.isTimeLimit) {
      this.remainingTime -= dt;
      if (this.remainingTime <= 0) { this.remainingTime = 0; return this.game.goToFinish('fail'); }
    } else this.playingTime += dt;
    this.buttons.forEach(b => { if (this.game.scene === this) b.update(); });
  }
  check() {
    const ok = this.logic.tryCode(), sd = this.sd;
    if (ok) this.game.goToFinish('success');
    else if (sd.isAttemptsLimit && this.logic.numberOfAttempts >= sd.attemptsLimit) this.game.goToFinish('fail');
    else this.game.playEffect('unlockTry');
  }
  dec() {
    const c = this.logic.currentCode;
    if (--c[this.marker] < 0) c[this.marker] = this.sd.maxCodeDigit;
    this.game.playEffect('gameUpDown');
  }
  inc() {
    const c = this.logic.currentCode;
    if (++c[this.marker] > this.sd.maxCodeDigit) c[this.marker] = 0;
    this.game.playEffect('gameUpDown');
  }
  barColor() {
    const f = this.remainingTime / this.sd.timeLimit;
    if (f >= 0.8) return 'rgb(44,186,0)';
    if (f >= 0.6) return 'rgb(163,255,0)';
    if (f >= 0.4) return 'rgb(255,244,0)';
    if (f >= 0.2) return 'rgb(255,167,0)';
    return 'rgb(255,0,0)';
  }
  draw(g) {
    const sd = this.sd, lg = this.logic, im = this.im;
    for (let i = 0; i < sd.codeLength; i++) {
      g.textCentered('large', lg.currentCode[i].toString(16).toUpperCase(), 30 + 105 * i + 34, 220 + 75, COLOR.black);
      g.image(im.gameMarker, 30 - 20 + 105 * i, 220 - 2, im.gameMarker.width, im.gameMarker.height, i === this.marker ? COLOR.purple : COLOR.gray);
    }
    g.text('small', Lang.get('HelpSingleDigitOnce'), 5, 400, COLOR.black);
    g.text('small', Lang.get('HelpColorsOption'), 5, 430, COLOR.black);
    g.text('small', Lang.get('HelpColorRed'), 5, 460, COLOR.red);
    g.text('small', Lang.get('HelpColorBlue'), 5, 490, COLOR.blue);
    g.text('small', Lang.get('HelpColorGreen'), 5, 520, COLOR.green);

    if (sd.isAttemptsLimit) {
      const remaining = sd.attemptsLimit - lg.numberOfAttempts, ic = this.icon;
      g.text('big', Lang.get('GameRemainingAttempts') + remaining, 360, 10, COLOR.black);
      for (let i = 0; i < sd.attemptsLimit; i++)
        g.image(i < remaining ? im.attemptReady : im.attemptUsed, ic.x + i * ic.step, ic.y, ic.size, ic.size);
    } else {
      g.text('big', Lang.get('GameNumberOfAttempts') + lg.numberOfAttempts, 360, 10, COLOR.black);
    }
    if (sd.isTimeLimit) {
      g.text('big', Lang.format('GameRemainingTime', this.remainingTime, 1), 10, 10, COLOR.black);
      g.rect(10, 120, 320, 20, COLOR.white);
      g.rect(10, 120, Math.max(0, Math.floor(this.remainingTime / sd.timeLimit * 320)), 20, this.barColor());
    }
    // historia prób
    const dc = { [DigitState.Good]: COLOR.green, [DigitState.Bad]: COLOR.red, [DigitState.Different]: COLOR.blue };
    lg.history.forEach((row, i) => row.forEach((d, j) =>
      g.text('big', d.value.toString(16).toUpperCase(), 600 + j * 40 - 3, 120 + i * 50, dc[d.state])));
    for (let i = 0; i < sd.historyCount; i++) {
      g.rect(600 - 11, 120 - 3 + i * 50, 40 * sd.codeLength, 3, COLOR.black);
      if (i === sd.historyCount - 1) g.rect(600 - 11, 120 - 3 + (i + 1) * 50, 40 * sd.codeLength, 3, COLOR.black);
    }
    for (let i = 0; i < sd.codeLength; i++) {
      g.rect(600 - 11 + i * 40, 120 - 3, 3, 50 * sd.historyCount, COLOR.black);
      if (i === sd.codeLength - 1) g.rect(600 - 11 + (i + 1) * 40, 120 - 3, 3, 50 * sd.historyCount + 3, COLOR.black);
    }
    g.text('small', this.rangeText(), 100, 150, COLOR.black);
    this.buttons.forEach(b => b.draw(g));
  }
}
