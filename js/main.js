'use strict';
// Pętla gry i przełączanie scen (odpowiednik Game1.cs)
const VERSION_GAME = '2.0.0 (2022.11.05)';

class Game {
  constructor(canvas, img) {
    this.img = img;
    this.g = new Gfx(canvas.getContext('2d'));
    this.bg = img.background;
    this.save = SaveStore;
    this.saveData = SaveStore.load();
    Lang.id = this.saveData.langID;
    this.sound = new MusicAndSounds(this.saveData);
    const sfx = { menuUpDown: 'menuUpDown.wav', menuSide: 'menuSide.wav', start: 'start.wav', return: 'return.wav',
      gameUpDown: 'gameUpDown.wav', gameSide: 'gameSide.wav', unlockTry: 'unlockTry.wav', success: 'success.wav',
      fail: 'fail.wav', menuNaviInst: 'menuNaviInst.mp3', menuNaviOption: 'menuNaviOption.mp3', menuNaviModifiers: 'menuNaviModifiers.mp3' };
    for (const k in sfx) this.sound.load(k, sfx[k]);
    this.sound.play();
    this.goToMainMenu(false);
    this.last = performance.now();
    requestAnimationFrame(t => this.loop(t));
  }
  persist() {
    this.saveData.isSounding = this.sound.isSounding;
    this.saveData.musicVolumePercent = this.sound.musicVolumePercent;
    this.saveData.soundsVolumePercent = this.sound.soundsVolumePercent;
    this.saveData.langID = Lang.id;
    this.save.write(this.saveData);
  }
  playEffect(n) { this.sound.playEffect(n); }
  goToMainMenu(snd) { this.persist(); this.scene = new MenuScene(this); if (snd) this.playEffect('return'); }
  goToModifiers() { this.scene = new ModifiersScene(this); this.playEffect('menuNaviModifiers'); }
  goToInstruction() { this.scene = new InstructionScene(this); this.playEffect('menuNaviInst'); }
  goToOption() { this.scene = new OptionScene(this); this.playEffect('menuNaviOption'); }
  goToGame() {
    const sd = this.saveData;
    this.logic = new GameLogic(sd.codeLength, sd.historyCount, sd.maxCodeDigit);
    this.playEffect('start');
    this.gameScene = new GameScene(this, this.logic);
    this.scene = this.gameScene;
  }
  goToFinish(result) {
    this.playEffect(result);
    const gs = this.gameScene;
    const time = this.saveData.isTimeLimit ? gs.remainingTime : gs.playingTime;
    this.scene = new FinishScene(this, this.logic, time);
  }
  loop(now) {
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    Input.update();
    this.scene.update(dt);
    this.g.ctx.drawImage(this.bg, 0, 0);
    this.scene.draw(this.g);
    Input.endFrame();
    requestAnimationFrame(t => this.loop(t));
  }
}

const IMAGES = {
  background: 'assets/background/background_820x550.jpg',
  button: 'assets/sprites/button.png', button230: 'assets/sprites/button_230_30.png',
  button80: 'assets/sprites/button_80_30.png', button30: 'assets/sprites/button_30_30.png',
  button30x125: 'assets/sprites/button_30_125.png',
  menuMarker: 'assets/sprites/menuMarker.png', gameMarker: 'assets/sprites/gameMarker.png',
  attemptReady: 'assets/sprites/attemptIconReady.png', attemptUsed: 'assets/sprites/attemptIconUsed.png',
  icon96: 'assets/sprites/icon96.png'
};

window.addEventListener('load', async () => {
  const canvas = document.getElementById('game');
  canvas.width = SCREEN_W; canvas.height = SCREEN_H;
  Input.init(canvas);
  const img = {};
  await Promise.all(Object.entries(IMAGES).map(([k, src]) => new Promise(res => {
    const i = new Image(); i.onload = i.onerror = () => res(); i.src = src; img[k] = i;
  })));
  document.getElementById('loading').remove();
  new Game(canvas, img);
});
