'use strict';
// Muzyka i efekty dźwiękowe (odpowiednik MusicAndSounds.cs)
const SFX_PITCH = 0.5;      // w oryginale SoundEffect.Play(volume, 0.5f, 0f); ustaw 0 aby grać bez zmiany wysokości
const VOLUME_STEP = 10;

class MusicAndSounds {
  constructor(save) {
    this.isSounding = save.isSounding;
    this.musicVolumePercent = save.musicVolumePercent;
    this.soundsVolumePercent = save.soundsVolumePercent;
    this.music = new Audio('assets/audio/music.mp3');
    this.music.loop = true;
    this.music.preload = 'auto';
    this.applyMusicVolume();
    this.sfx = {};
    // przeglądarki wymagają kliknięcia/klawisza zanim pozwolą odtwarzać dźwięk
    const unlock = () => { this.play(); };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
  }
  load(name, file) { const a = new Audio('assets/sounds/' + file); a.preload = 'auto'; this.sfx[name] = a; }
  play() {
    if (!this.isSounding) return;
    const p = this.music.play();
    if (p && p.catch) p.catch(() => {});
  }
  pause() { this.music.pause(); }
  editIsSounding(v) { this.isSounding = v; v ? this.play() : this.pause(); }
  applyMusicVolume() { this.music.volume = Math.max(0, Math.min(1, this.musicVolumePercent / 100)); }
  incMusic() { this.musicVolumePercent = Math.min(100, this.musicVolumePercent + VOLUME_STEP); this.applyMusicVolume(); }
  decMusic() { this.musicVolumePercent = Math.max(0, this.musicVolumePercent - VOLUME_STEP); this.applyMusicVolume(); }
  incSounds() { this.soundsVolumePercent = Math.min(100, this.soundsVolumePercent + VOLUME_STEP); }
  decSounds() { this.soundsVolumePercent = Math.max(0, this.soundsVolumePercent - VOLUME_STEP); }
  musicText() { return this.musicVolumePercent + ' %'; }
  soundsText() { return this.soundsVolumePercent + ' %'; }
  playEffect(name) {
    if (!this.isSounding || !this.sfx[name]) return;
    const a = this.sfx[name].cloneNode();
    a.volume = Math.max(0, Math.min(1, this.soundsVolumePercent / 100));
    a.preservesPitch = false; a.mozPreservesPitch = false; a.webkitPreservesPitch = false;
    a.playbackRate = Math.pow(2, SFX_PITCH);
    const p = a.play();
    if (p && p.catch) p.catch(() => {});
  }
}
