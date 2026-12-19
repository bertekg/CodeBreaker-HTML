'use strict';
// Modyfikatory gry i opcje

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

class ModifiersScene {
  constructor(game) {
    this.game = game; this.sd = game.saveData; this.idx = 0;
    const im = game.img;
    this.marker = new Marker(im.menuMarker, 4, { x: 210, y: 95 }, { x: 210, y: 100 + 4 * 40 - 5 });
    const rowPos = r => ({ x: 225, y: 100 + r * 40 });
    const sd = this.sd, self = this;
    // wiersze: [etykieta, wartość, zmniejsz/Nie, zwiększ/Tak, aktywny?]
    this.rows = [
      { label: () => Lang.get('CodeLength') + sd.codeLength, dec: () => this.chg('codeLength', -1, 3, 5), inc: () => this.chg('codeLength', 1, 3, 5) },
      { label: () => Lang.get('IsLimitedAttempts') + Lang.bool(sd.isAttemptsLimit), dec: () => this.set('isAttemptsLimit', false), inc: () => this.set('isAttemptsLimit', true), bool: true },
      { label: () => Lang.get('NumberAttempts') + sd.attemptsLimit, dec: () => this.chg('attemptsLimit', -1, 3, 15), inc: () => this.chg('attemptsLimit', 1, 3, 15), enabled: () => sd.isAttemptsLimit },
      { label: () => Lang.get('IsTimeLimitation') + Lang.bool(sd.isTimeLimit), dec: () => this.set('isTimeLimit', false), inc: () => this.set('isTimeLimit', true), bool: true },
      { label: () => Lang.get('TimeLimit') + sd.timeLimit, dec: () => this.chg('timeLimit', -10, 10, 150), inc: () => this.chg('timeLimit', 10, 10, 150), enabled: () => sd.isTimeLimit },
      { label: () => Lang.get('DigitRange') + ': 0 - ' + sd.maxCodeDigit.toString(16).toUpperCase(), dec: () => this.chg('maxCodeDigit', -2, 5, 15), inc: () => this.chg('maxCodeDigit', 2, 5, 15) },
      { label: () => Lang.get('HistoryCount') + sd.historyCount, dec: () => this.chg('historyCount', -1, 1, 7), inc: () => this.chg('historyCount', 1, 1, 7) }
    ];
    this.buttons = [];
    const nav = im.button, opt = im.button30;
    const startX = SCREEN_W / 2 - nav.width / 2;
    const back = new Button(nav, 'small', startX, 470, () => Lang.get('Back')); back.onClick = () => game.goToMainMenu(true);
    const start = new Button(nav, 'small', startX, 390, () => Lang.get('Start')); start.onClick = () => game.goToGame();
    this.buttons.push(back, start);
    this.rows.forEach((row, r) => {
      const p = rowPos(r);
      const left = new Button(opt, 'small', p.x - 90, p.y, row.bool ? () => Lang.get('FalseSingleLetter') : '-');
      const right = new Button(opt, 'small', p.x - 55, p.y, row.bool ? () => Lang.get('TrueSingleLetter') : '+');
      left.onClick = () => { this.idx = r; this.marker.move(r); row.dec(); };
      right.onClick = () => { this.idx = r; this.marker.move(r); row.inc(); };
      row.left = left; row.right = right;
      this.buttons.push(left, right);
    });
    this.refreshButtons();
    this.marker.move(0);
  }
  refreshButtons() { this.rows.forEach(r => { if (r.enabled) r.left.isDisable = r.right.isDisable = !r.enabled(); }); }
  sound() { this.game.playEffect('menuSide'); }
  chg(key, step, min, max) { this.sd[key] = clamp(this.sd[key] + step, min, max); this.sound(); this.game.persist(); }
  set(key, v) { this.sd[key] = v; this.refreshButtons(); this.sound(); this.game.persist(); }
  update() {
    const rows = this.rows;
    if (Input.pressed('ArrowRight', 'KeyD', 'Pad:Right')) rows[this.idx].inc();
    if (Input.pressed('ArrowLeft', 'KeyA', 'Pad:Left')) rows[this.idx].dec();
    const skip = i => rows[i].enabled && !rows[i].enabled();
    if (Input.pressed('ArrowUp', 'KeyW', 'Pad:Up')) {
      this.idx = (this.idx + 6) % 7; if (skip(this.idx)) this.idx--;
      this.marker.move(this.idx); this.game.playEffect('menuUpDown');
    }
    if (Input.pressed('ArrowDown', 'KeyS', 'Pad:Down')) {
      this.idx++; if (this.idx <= 6 && skip(this.idx)) this.idx++;
      if (this.idx > 6) this.idx = 0;
      this.marker.move(this.idx); this.game.playEffect('menuUpDown');
    }
    this.buttons.forEach(b => b.update());
    if (Input.pressed('Enter', 'Pad:Start')) return this.game.goToGame();
    if (Input.pressed('Escape', 'Pad:Back')) return this.game.goToMainMenu(true);
  }
  draw(g) {
    g.textCenterX('big', Lang.get('GameModifiers'), 30, COLOR.black);
    this.rows.forEach((row, r) => {
      const on = !row.enabled || row.enabled();
      g.text('small', row.label(), 225, 100 + r * 40, on ? COLOR.black : COLOR.gray);
    });
    this.marker.draw(g);
    this.buttons.forEach(b => b.draw(g));
    g.textCenterX('small', Lang.get('StartGameKey'), 420, COLOR.black);
    g.textCenterX('small', Lang.get('GoBackMenu'), 500, COLOR.black);
  }
}

class OptionScene {
  constructor(game) {
    this.game = game; this.idx = 0; this.snd = game.sound;
    const im = game.img;
    this.marker = new Marker(im.menuMarker, 3, { x: 210, y: 145 }, { x: 210, y: 150 + 3 * 40 - 5 });
    const pos = r => ({ x: 225, y: 150 + r * 40 });
    const S = this.snd;
    this.rows = [
      { label: () => Lang.get('PlayingSound') + Lang.bool(S.isSounding), dec: () => this.setSound(false), inc: () => this.setSound(true) },
      { label: () => Lang.get('MusicVolume') + S.musicText(), dec: () => { S.decMusic(); this.side(); }, inc: () => { S.incMusic(); this.side(); }, enabled: () => S.isSounding },
      { label: () => Lang.get('SoundsVolume') + S.soundsText(), dec: () => { S.decSounds(); this.side(); }, inc: () => { S.incSounds(); this.side(); }, enabled: () => S.isSounding },
      { label: () => Lang.get('LanguageSelected'), dec: () => { Lang.dec(); this.side(); }, inc: () => { Lang.inc(); this.side(); } }
    ];
    const nav = im.button, opt = im.button30;
    this.back = new Button(nav, 'small', SCREEN_W / 2 - nav.width / 2, 470, () => Lang.get('Back'));
    this.back.onClick = () => game.goToMainMenu(true);
    this.buttons = [this.back];
    const txt = [['F', 'T'], ['-', '+'], ['-', '+'], ['<', '>']];
    this.rows.forEach((row, r) => {
      const p = pos(r);
      const l = new Button(opt, 'small', p.x - 90, p.y, r === 0 ? () => Lang.get('FalseSingleLetter') : txt[r][0]);
      const rt = new Button(opt, 'small', p.x - 55, p.y, r === 0 ? () => Lang.get('TrueSingleLetter') : txt[r][1]);
      l.onClick = () => { this.idx = r; this.marker.move(r); row.dec(); };
      rt.onClick = () => { this.idx = r; this.marker.move(r); row.inc(); };
      row.left = l; row.right = rt; this.buttons.push(l, rt);
    });
    this.refreshButtons();
    this.marker.move(0);
  }
  refreshButtons() { this.rows.forEach(r => { if (r.enabled) r.left.isDisable = r.right.isDisable = !r.enabled(); }); }
  side() { this.game.playEffect('menuSide'); this.game.persist(); }
  setSound(v) { this.snd.editIsSounding(v); this.refreshButtons(); this.side(); }
  update() {
    if (Input.pressed('Escape', 'Pad:Back')) return this.game.goToMainMenu(true);
    const rows = this.rows;
    if (Input.pressed('ArrowRight', 'KeyD', 'Pad:Right')) rows[this.idx].inc();
    if (Input.pressed('ArrowLeft', 'KeyA', 'Pad:Left')) rows[this.idx].dec();
    if (Input.pressed('ArrowUp', 'KeyW', 'Pad:Up')) {
      this.idx = (this.idx + 3) % 4;
      if (this.idx === 2 && !this.snd.isSounding) this.idx -= 2;
      this.marker.move(this.idx); this.game.playEffect('menuUpDown');
    }
    if (Input.pressed('ArrowDown', 'KeyS', 'Pad:Down')) {
      this.idx++;
      if (this.idx === 1 && !this.snd.isSounding) this.idx += 2;
      if (this.idx > 3) this.idx = 0;
      this.marker.move(this.idx); this.game.playEffect('menuUpDown');
    }
    this.buttons.forEach(b => b.update());
  }
  draw(g) {
    g.textCenterX('big', Lang.get('GameOption'), 30, COLOR.black);
    this.rows.forEach((row, r) => {
      const on = !row.enabled || row.enabled();
      g.text('small', row.label(), 225, 150 + r * 40, on ? COLOR.black : COLOR.gray);
    });
    this.marker.draw(g);
    this.buttons.forEach(b => b.draw(g));
    g.textCenterX('small', Lang.get('GoBackMenu'), 500, COLOR.black);
  }
}
