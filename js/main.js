'use strict';
// Pętla gry i przełączanie scen
const VERSION_GAME = '1.0.0';

class Game {
  constructor(canvas) {
    this.g = new Gfx(canvas.getContext('2d'));
    this.save = SaveStore; this.saveData = SaveStore.load(); Lang.setCode(this.saveData.lang || navigator.language.slice(0, 2));
    this.sound = new MusicAndSounds(this.saveData);
    this.sound.play(); this.goToMainMenu(false);
    this.last = performance.now(); requestAnimationFrame(t => this.loop(t));
  }
  persist() {
    const d = this.saveData, s = this.sound;
    d.isSounding = s.isSounding; d.musicVolumePercent = s.musicVolumePercent; d.soundsVolumePercent = s.soundsVolumePercent; d.lang = Lang.code;
    this.save.write(d);
  }
  playEffect(n) { this.sound.playEffect(n); }
  goToMainMenu(snd) { this.persist(); this.scene = new MenuScene(this); if (snd) this.playEffect('return'); }
  goToModifiers() { this.scene = ModifiersScene(this); this.playEffect('menuNaviModifiers'); }
  goToInstruction() { this.scene = new InstructionScene(this); this.playEffect('menuNaviInst'); }
  goToOption() { this.scene = OptionScene(this); this.playEffect('menuNaviOption'); }
  goToGame() {
    const sd = this.saveData;
    this.logic = new GameLogic(sd.codeLength, sd.historyCount, sd.maxCodeDigit);
    this.playEffect('start'); this.gameScene = this.scene = new GameScene(this, this.logic);
  }
  goToFinish(result) {
    this.playEffect(result);
    const gs = this.gameScene;
    this.scene = new FinishScene(this, this.logic, this.saveData.isTimeLimit ? gs.rem : gs.play);
  }
  loop(now) {
    const dt = Math.min(.1, (now - this.last) / 1000); this.last = now;
    Input.update(); this.scene.update(dt);
    this.g.bg(); this.scene.draw(this.g); this.g.overlay();
    Input.endFrame(); requestAnimationFrame(t => this.loop(t));
  }
}

window.addEventListener('load', () => {
  const canvas = document.getElementById('game');
  canvas.width = W; canvas.height = H;
  Input.init(canvas);
  new Game(canvas);
});
