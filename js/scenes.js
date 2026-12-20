'use strict';
// Wszystkie sceny (układ pionowy, styl szpiegowski)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mkBtn = (f, x, y, w, h, t, fn) => { const b = new Button(f, x, y, w, h, t); b.onClick = fn; return b; };
const BW = 360, BX = (W - BW) / 2;
const UP = ['ArrowUp', 'KeyW', 'Pad:Up'], DN = ['ArrowDown', 'KeyS', 'Pad:Down'], LF = ['ArrowLeft', 'KeyA', 'Pad:Left'], RT = ['ArrowRight', 'KeyD', 'Pad:Right'];

class MenuScene {
  constructor(G) {
    this.G = G;
    const d = [['Start', () => G.goToGame()], ['Modifiers', () => G.goToModifiers()], ['Help', () => G.goToInstruction()], ['Option', () => G.goToOption()]];
    this.bs = d.map(([k, fn], i) => mkBtn('middle', BX, 400 + i * 84, BW, 60, () => Lang.get(k).toUpperCase(), fn));
  }
  update() {
    const G = this.G;
    if (Input.pressed('Enter', 'Pad:Start')) return G.goToGame();
    if (Input.pressed('KeyM', 'Pad:Y')) return G.goToModifiers();
    if (Input.pressed('KeyH', 'Pad:RB')) return G.goToInstruction();
    if (Input.pressed('KeyO', 'Pad:LB')) return G.goToOption();
    this.bs.forEach(b => b.update());
  }
  draw(g) {
    g.lock(W / 2 - 55, 70, 110, COL.acc);
    g.text('title', 'CODE BREAKER', W / 2, 225, COL.acc, 'c');
    g.text('middle', '// TOP SECRET //', W / 2, 290, COL.amber, 'c');
    this.bs.forEach(b => b.draw(g));
    g.text('little', Lang.get('CreditsStart') + 'Bartłomiej Grywalski', W / 2, 895, COL.dim, 'c');
    g.text('little', Lang.get('VersionInfo') + VERSION_GAME, W / 2, 918, COL.dim, 'c');
  }
}

class InstructionScene {
  constructor(G) { this.G = G; this.b = mkBtn('middle', BX, 850, BW, 60, () => Lang.get('Back').toUpperCase(), () => G.goToMainMenu(true)); }
  update() { if (Input.pressed('Escape', 'Pad:Back')) return this.G.goToMainMenu(true); this.b.update(); }
  draw(g) {
    g.text('big', Lang.get('GameInstuction'), W / 2, 40, COL.acc, 'c', 500);
    let y = 130;
    [['HelpSingleDigitOnce', COL.fg], ['HelpColorsOption', COL.fg], ['HelpColorRed', COL.red], ['HelpColorBlue', COL.blue],
     ['HelpColorGreen', COL.acc], ['ControlsInGame', COL.amber], ['HelpLeftRight'], ['HelpUpDown'], ['HelpSpace'], ['HelpEsc']]
      .forEach(([k, c]) => { y = g.text('small', Lang.get(k), 24, y + (k === 'ControlsInGame' ? 24 : 6), c || COL.fg, 'l', 492); });
    this.b.draw(g);
  }
}

class FinishScene {
  constructor(G, lg, time) {
    this.G = G; this.lg = lg; this.time = time; this.win = lg.codeGuessed;
    const d = [['PlayAgain', () => G.goToGame()], ['Modifiers', () => G.goToModifiers()], ['MainMenu', () => G.goToMainMenu(true)]];
    this.bs = d.map(([k, fn], i) => mkBtn('middle', BX, 560 + i * 84, BW, 60, () => Lang.get(k).toUpperCase(), fn));
  }
  update() {
    const G = this.G;
    if (Input.pressed('Enter', 'Pad:Start')) return G.goToGame();
    if (Input.pressed('KeyM', 'Pad:Y')) return G.goToModifiers();
    if (Input.pressed('Escape', 'Pad:Back')) return G.goToMainMenu(true);
    this.bs.forEach(b => b.update());
  }
  draw(g) {
    const sd = this.G.saveData, lg = this.lg, w = this.win;
    g.lock(W / 2 - 45, 40, 90, w ? COL.acc : COL.red, !w);
    g.text('big', Lang.get(w ? 'FinishWin' : 'FinishLost'), W / 2, 160, w ? COL.acc : COL.red, 'c', 500);
    g.text('middle', Lang.format(sd.isTimeLimit ? 'FinishRemainingTime' : 'FinishPlayingTime', this.time, 3), W / 2, 270, COL.fg, 'c', 500);
    g.text('middle', sd.isAttemptsLimit ? Lang.get('FinishRemainingAttempts') + (sd.attemptsLimit - lg.numberOfAttempts)
      : Lang.get('FinishNumberOfAttempts') + lg.numberOfAttempts, W / 2, 350, COL.fg, 'c', 500);
    g.text('middle', Lang.get('FinishCorrectCode') + lg.goodCodeString(), W / 2, 430, COL.amber, 'c', 500);
    this.bs.forEach(b => b.draw(g));
  }
}

// Wspólna lista ustawień (modyfikatory i opcje)
// Przełącznik (zamiast przycisków T/F)
class Toggle extends Button {
  constructor(x, y, get, fn) { super('small', x, y, 88, 48, ''); this.get = get; this.onClick = fn; }
  draw(g) {
    const c = g.ctx, on = this.get(), x = this.x, y = this.y, col = on ? COL.acc : COL.dim;
    g.box(x, y, 88, 48, this.hover ? COL.acc : col, on ? 'rgba(44,255,106,.25)' : 'rgba(255,255,255,.04)');
    c.save(); c.fillStyle = col; c.shadowColor = col; c.shadowBlur = on ? 10 : 0;
    c.beginPath(); c.arc(on ? x + 62 : x + 26, y + 24, 15, 0, 7); c.fill(); c.restore();
  }
}

class ListScene {
  constructor(G, title, rows, extra, y0) {
    this.G = G; this.title = title; this.rows = rows; this.idx = 0; this.y0 = y0; this.bs = extra;
    rows.forEach((r, i) => {
      const y = y0 + i * 84 + 8, mk = (x, t, fn) => mkBtn('big', x, y, 56, 56, t, () => { this.idx = i; fn(); });
      if (r.tg) { r.l = new Toggle(W - 112, y + 4, r.tg, () => { this.idx = i; (r.tg() ? r.dec : r.inc)(); }); this.bs.push(r.l); }
      else { r.l = mk(W - 144, r.lt, r.dec); r.r = mk(W - 80, r.rt, r.inc); this.bs.push(r.l, r.r); }
    });
  }
  on(r) { return !r.en || r.en(); }
  step(d) {
    let i = this.idx;
    do { i = (i + d + this.rows.length) % this.rows.length; } while (!this.on(this.rows[i]) && i !== this.idx);
    this.idx = i; this.G.playEffect('menuUpDown');
  }
  update() {
    this.rows.forEach(r => { if (r.en) r.l.off = r.r.off = !r.en(); });
    const r = this.rows[this.idx];
    if (Input.pressed(...RT)) r.inc(); if (Input.pressed(...LF)) r.dec();
    if (Input.pressed(...UP)) this.step(-1); if (Input.pressed(...DN)) this.step(1);
    if (Input.pressed('Escape', 'Pad:Back')) return this.G.goToMainMenu(true);
    if (this.enter && Input.pressed('Enter', 'Pad:Start')) return this.enter();
    this.bs.forEach(b => b.update());
  }
  draw(g) {
    g.text('big', this.title(), W / 2, 40, COL.acc, 'c', 500);
    this.rows.forEach((r, i) => {
      const y = this.y0 + i * 84, on = this.on(r), t = r.label();
      i === this.idx ? g.box(12, y, W - 24, 72, COL.acc, 'rgba(44,255,106,.08)') : g.box(12, y, W - 24, 72, 'rgba(47,125,74,.5)');
      g.text('small', t, 24, y + 36 - g.h('small', t, 370) / 2, on ? COL.fg : COL.dim, 'l', 370);
    });
    this.bs.forEach(b => b.draw(g));
  }
}

function ModifiersScene(G) {
  const sd = G.saveData, fx = () => { G.playEffect('menuSide'); G.persist(); };
  const c = (k, s, a, b) => () => { sd[k] = clamp(sd[k] + s, a, b); fx(); }, t = (k, v) => () => { sd[k] = v; fx(); };
  const R = (label, dec, inc, en, tg) => ({ label, dec, inc, en, tg, lt: '-', rt: '+' });
  const rows = [
    R(() => Lang.get('CodeLength') + sd.codeLength, c('codeLength', -1, 3, 5), c('codeLength', 1, 3, 5)),
    R(() => Lang.get('IsLimitedAttempts') + Lang.bool(sd.isAttemptsLimit), t('isAttemptsLimit', false), t('isAttemptsLimit', true), 0, () => sd.isAttemptsLimit),
    R(() => Lang.get('NumberAttempts') + sd.attemptsLimit, c('attemptsLimit', -1, 3, 15), c('attemptsLimit', 1, 3, 15), () => sd.isAttemptsLimit),
    R(() => Lang.get('IsTimeLimitation') + Lang.bool(sd.isTimeLimit), t('isTimeLimit', false), t('isTimeLimit', true), 0, () => sd.isTimeLimit),
    R(() => Lang.get('TimeLimit') + sd.timeLimit, c('timeLimit', -10, 10, 150), c('timeLimit', 10, 10, 150), () => sd.isTimeLimit),
    R(() => Lang.get('DigitRange') + ': 0 - ' + sd.maxCodeDigit.toString(16).toUpperCase(), c('maxCodeDigit', -2, 5, 15), c('maxCodeDigit', 2, 5, 15)),
    R(() => Lang.get('HistoryCount') + sd.historyCount, c('historyCount', -1, 1, 7), c('historyCount', 1, 1, 7))
  ];
  const s = new ListScene(G, () => Lang.get('GameModifiers'), rows, [
    mkBtn('middle', BX, 745, BW, 60, () => Lang.get('Start').toUpperCase(), () => G.goToGame()),
    mkBtn('middle', BX, 825, BW, 60, () => Lang.get('Back').toUpperCase(), () => G.goToMainMenu(true))], 130);
  s.enter = () => G.goToGame();
  return s;
}

function OptionScene(G) {
  const S = G.sound, fx = () => { G.playEffect('menuSide'); G.persist(); };
  const rows = [
    { label: () => Lang.get('PlayingSound') + Lang.bool(S.isSounding), dec: () => { S.editIsSounding(false); fx(); }, inc: () => { S.editIsSounding(true); fx(); }, tg: () => S.isSounding },
    { label: () => Lang.get('MusicVolume') + S.musicText(), dec: () => { S.decMusic(); fx(); }, inc: () => { S.incMusic(); fx(); }, en: () => S.isSounding, lt: '-', rt: '+' },
    { label: () => Lang.get('SoundsVolume') + S.soundsText(), dec: () => { S.decSounds(); fx(); }, inc: () => { S.incSounds(); fx(); }, en: () => S.isSounding, lt: '-', rt: '+' },
    { label: () => Lang.name(), dec: () => { Lang.dec(); fx(); }, inc: () => { Lang.inc(); fx(); }, lt: '<', rt: '>' }
  ];
  return new ListScene(G, () => Lang.get('GameOption'), rows,
    [mkBtn('middle', BX, 600, BW, 60, () => Lang.get('Back').toUpperCase(), () => G.goToMainMenu(true))], 150);
}

class GameScene {
  constructor(G, lg) {
    this.G = G; this.sd = G.saveData; this.lg = lg; this.m = 0; this.play = 0; this.rem = this.sd.timeLimit;
    const n = this.sd.codeLength; this.bw = Math.min(96, Math.floor((500 - (n - 1) * 8) / n)); this.x0 = (W - (n * this.bw + (n - 1) * 8)) / 2;
    this.bs = [mkBtn('small', 20, 14, 120, 50, () => '< ' + Lang.get('Back').toUpperCase(), () => G.goToMainMenu(true)),
               mkBtn('big', 40, 830, 460, 90, 'TEST', () => this.check())];
    for (let i = 0; i < n; i++) {
      const x = this.x0 + i * (this.bw + 8);
      this.bs.push(mkBtn('big', x, 590, this.bw, 48, '+', () => { this.m = i; this.inc(); }), mkBtn('big', x, 762, this.bw, 48, '-', () => { this.m = i; this.dec(); }));
    }
  }
  update(dt) {
    const sd = this.sd, G = this.G, n = sd.codeLength;
    if (Input.pressed('Escape', 'Pad:Back')) return G.goToMainMenu(true);
    if (Input.pressed(...RT)) { this.m = (this.m + 1) % n; G.playEffect('gameSide'); }
    if (Input.pressed(...LF)) { this.m = (this.m + n - 1) % n; G.playEffect('gameSide'); }
    if (Input.pressed(...UP)) this.inc(); if (Input.pressed(...DN)) this.dec();
    if (Input.pressed('Space', 'Pad:A')) { this.check(); if (G.scene !== this) return; }
    if (sd.isTimeLimit) { this.rem -= dt; if (this.rem <= 0) { this.rem = 0; return G.goToFinish('fail'); } } else this.play += dt;
    const m = Input.mouse;
    if (!Input.curDown && Input.prevDown && m.y >= 644 && m.y < 756) for (let i = 0; i < n; i++) { const x = this.x0 + i * (this.bw + 8); if (m.x >= x && m.x < x + this.bw) this.m = i; }
    this.bs.forEach(b => { if (G.scene === this) b.update(); });
  }
  check() {
    const ok = this.lg.tryCode(), sd = this.sd;
    if (ok) this.G.goToFinish('success');
    else if (sd.isAttemptsLimit && this.lg.numberOfAttempts >= sd.attemptsLimit) this.G.goToFinish('fail');
    else this.G.playEffect('unlockTry');
  }
  dec() { const c = this.lg.currentCode; if (--c[this.m] < 0) c[this.m] = this.sd.maxCodeDigit; this.G.playEffect('gameUpDown'); }
  inc() { const c = this.lg.currentCode; if (++c[this.m] > this.sd.maxCodeDigit) c[this.m] = 0; this.G.playEffect('gameUpDown'); }
  draw(g) {
    const sd = this.sd, lg = this.lg, n = sd.codeLength, hex = v => v.toString(16).toUpperCase(), ctx = g.ctx;
    if (sd.isTimeLimit) {
      g.text('middle', Lang.format('GameRemainingTime', this.rem, 1), 160, 14, COL.fg);
      const f = clamp(this.rem / sd.timeLimit, 0, 1);
      g.box(20, 96, 500, 14, COL.dim); ctx.fillStyle = f > .6 ? COL.acc : f > .3 ? COL.amber : COL.red; ctx.fillRect(22, 98, Math.floor(496 * f), 10);
    }
    if (sd.isAttemptsLimit) {
      const rm = sd.attemptsLimit - lg.numberOfAttempts;
      g.text('middle', Lang.get('GameRemainingAttempts') + rm, 20, 122, COL.fg);
      for (let i = 0; i < sd.attemptsLimit; i++) g.lock(78 + i * 28, 152, 26, i < rm ? COL.acc : COL.red, i >= rm);
    } else g.text('middle', Lang.get('GameNumberOfAttempts') + lg.numberOfAttempts, 20, 122, COL.fg);
    const cw = 62, tx = (W - cw * n) / 2, ty = 206, rh = 46, sc = { [DigitState.Good]: COL.acc, [DigitState.Bad]: COL.red, [DigitState.Different]: COL.blue };
    ctx.strokeStyle = COL.dim; ctx.lineWidth = 1;
    for (let i = 0; i < sd.historyCount; i++) for (let j = 0; j < n; j++) {
      ctx.strokeRect(tx + j * cw + .5, ty + i * rh + .5, cw, rh);
      const d = lg.history[i] && lg.history[i][j]; if (d) g.mid('big', hex(d.value), tx + j * cw + cw / 2, ty + i * rh + rh / 2, sc[d.state]);
    }
    g.text('small', Lang.get('DigitRange') + ': 0 - ' + hex(sd.maxCodeDigit), W / 2, 550, COL.fg, 'c');
    for (let i = 0; i < n; i++) {
      const x = this.x0 + i * (this.bw + 8), sel = i === this.m;
      g.box(x, 644, this.bw, 112, sel ? COL.acc : COL.dim, sel ? 'rgba(44,255,106,.1)' : 'rgba(44,255,106,.03)');
      g.mid('large', hex(lg.currentCode[i]), x + this.bw / 2, 700, sel ? COL.acc : COL.fg);
    }
    this.bs.forEach(b => b.draw(g));
  }
}
