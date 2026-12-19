'use strict';
// Menu główne, instrukcja, finisz

class MenuScene {
  constructor(game) {
    this.game = game; this.quitMessage = false;
    const img = game.img.button230;
    const x = SCREEN_W / 2 - img.width / 2;
    const mk = (y, key, fn) => { const b = new Button(img, 'small', x, y, () => Lang.get(key)); b.onClick = fn; return b; };
    this.buttons = [
      mk(130, 'Start', () => game.goToGame()),
      mk(210, 'Modifiers', () => game.goToModifiers()),
      mk(290, 'Help', () => game.goToInstruction()),
      mk(370, 'Option', () => game.goToOption()),
      mk(450, 'Quit', () => this.quit())
    ];
    this.tips = [['StartGameKey', 160], ['ModifiersKey', 240], ['GameInstuctionKey', 320], ['GameOptionKey', 400], ['ExitGameKey', 480]];
  }
  quit() {
    this.game.save.write(this.game.saveData);
    window.close();                 // zadziała tylko dla kart otwartych skryptem
    this.quitMessage = true;
  }
  update() {
    if (Input.pressed('Enter', 'Pad:Start')) return this.game.goToGame();
    if (Input.pressed('KeyM', 'Pad:Y')) return this.game.goToModifiers();
    if (Input.pressed('KeyH', 'Pad:RB')) return this.game.goToInstruction();
    if (Input.pressed('KeyO', 'Pad:LB')) return this.game.goToOption();
    if (Input.pressed('Escape', 'Pad:Back')) return this.quit();
    this.buttons.forEach(b => b.update());
  }
  draw(g) {
    g.text('big', Lang.get('GameTitle'), 180, 50, COLOR.black);
    g.image(this.game.img.icon96, 60, 27);
    for (const [k, y] of this.tips) g.textCenterX('small', Lang.get(k), y, COLOR.black);
    g.text('little', Lang.get('CreditsStart') + 'Bartłomiej Grywalski', 20, 530, COLOR.black);
    g.text('little', Lang.get('VersionInfo') + VERSION_GAME, 600, 530, COLOR.black);
    this.buttons.forEach(b => b.draw(g));
    if (this.quitMessage)
      g.textCenterX('little', Lang.id === 1 ? 'Przeglądarka nie pozwala zamknąć karty - zamknij ją ręcznie.' : 'The browser does not allow closing this tab - please close it manually.', 8, COLOR.red);
  }
}

class InstructionScene {
  constructor(game) {
    this.game = game;
    const img = game.img.button;
    this.back = new Button(img, 'small', SCREEN_W / 2 - img.width / 2, 470, () => Lang.get('Back'));
    this.back.onClick = () => game.goToMainMenu(true);
  }
  update() {
    if (Input.pressed('Escape', 'Pad:Back')) return this.game.goToMainMenu(true);
    this.back.update();
  }
  draw(g) {
    g.textCenterX('big', Lang.get('GameInstuction'), 30, COLOR.black);
    const L = (k, y, c) => g.text('small', Lang.get(k), 50, y, c);
    L('HelpSingleDigitOnce', 100, COLOR.black);
    L('HelpColorsOption', 130, COLOR.black);
    L('HelpColorRed', 160, COLOR.red);
    L('HelpColorBlue', 190, COLOR.blue);
    L('HelpColorGreen', 220, COLOR.green);
    L('ControlsInGame', 280, COLOR.black);
    L('HelpLeftRight', 310, COLOR.black);
    L('HelpUpDown', 340, COLOR.black);
    L('HelpSpace', 370, COLOR.black);
    L('HelpEsc', 400, COLOR.black);
    this.back.draw(g);
    g.textCenterX('small', Lang.get('GoBackMenu'), 500, COLOR.black);
  }
}

class FinishScene {
  constructor(game, logic, time) {
    this.game = game; this.logic = logic; this.time = time;
    const sd = game.saveData;
    this.win = logic.codeGuessed;
    const img = game.img.button230;
    const x = SCREEN_W / 2 - img.width / 2;
    const mk = (y, key, fn) => { const b = new Button(img, 'small', x, y, () => Lang.get(key)); b.onClick = fn; return b; };
    this.buttons = [
      mk(310, 'PlayAgain', () => game.goToGame()),
      mk(390, 'Modifiers', () => game.goToModifiers()),
      mk(470, 'MainMenu', () => game.goToMainMenu(true))
    ];
    this.sd = sd;
  }
  update() {
    if (Input.pressed('Enter', 'Pad:Start')) return this.game.goToGame();
    if (Input.pressed('KeyM', 'Pad:Y')) return this.game.goToModifiers();
    if (Input.pressed('Escape', 'Pad:Back')) return this.game.goToMainMenu(true);
    this.buttons.forEach(b => b.update());
  }
  draw(g) {
    const sd = this.sd, lg = this.logic;
    g.textCenterX('big', Lang.get(this.win ? 'FinishWin' : 'FinishLost'), 30, this.win ? COLOR.green : COLOR.red);
    g.textCenterX('middle', Lang.format(sd.isTimeLimit ? 'FinishRemainingTime' : 'FinishPlayingTime', this.time, 3), 100, COLOR.black);
    const att = sd.isAttemptsLimit
      ? Lang.get('FinishRemainingAttempts') + (sd.attemptsLimit - lg.numberOfAttempts)
      : Lang.get('FinishNumberOfAttempts') + lg.numberOfAttempts;
    g.textCenterX('middle', att, 160, COLOR.black);
    g.textCenterX('middle', Lang.get('FinishCorrectCode') + lg.goodCodeString(), 220, COLOR.black);
    this.buttons.forEach(b => b.draw(g));
    g.textCenterX('small', Lang.get('FinishPlayAgain'), 340, COLOR.black);
    g.textCenterX('small', Lang.get('ModifiersKey'), 420, COLOR.black);
    g.textCenterX('small', Lang.get('GoBackMenu'), 500, COLOR.black);
  }
}
