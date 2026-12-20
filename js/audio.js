'use strict';
// Muzyka i efekty syntezowane w przeglądarce (Web Audio) - klimat szpiegowski, bez plików audio
const VOLUME_STEP = 10, STEP_T = 60 / 96 / 4;                 // 96 BPM, szesnastki
const BASS = [40, 40, 36, 35];                                // E, E, C, B
const B_ST = [0, 3, 6, 8, 10, 14], B_OFF = [0, 0, 7, 0, 3, 1];
const LEAD = [[[0, 76], [6, 71], [10, 67]], [[0, 76], [6, 71], [10, 66]], [[0, 76], [6, 72], [10, 67]], [[0, 75], [8, 71], [12, 66]]];
const mf = n => 440 * Math.pow(2, (n - 69) / 12);

class MusicAndSounds {
  constructor(save) {
    this.isSounding = save.isSounding; this.musicVolumePercent = save.musicVolumePercent; this.soundsVolumePercent = save.soundsVolumePercent;
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.mus = c.createGain(); this.sfx = c.createGain(); this.mus.connect(c.destination); this.sfx.connect(c.destination);
    this.applyVol();
    const n = this.nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const unlock = () => this.play();
    addEventListener('pointerdown', unlock); addEventListener('keydown', unlock);
  }
  applyVol() { this.mus.gain.value = this.musicVolumePercent / 100 * .5; this.sfx.gain.value = this.soundsVolumePercent / 100 * .8; }
  play() {
    if (!this.isSounding) return;
    this.ctx.resume();
    if (!this.timer) { this.next = this.ctx.currentTime + .1; this.step = 0; this.timer = setInterval(() => this.sched(), 50); }
  }
  pause() { clearInterval(this.timer); this.timer = null; }
  editIsSounding(v) { this.isSounding = v; v ? this.play() : this.pause(); }
  incMusic() { this.musicVolumePercent = Math.min(100, this.musicVolumePercent + VOLUME_STEP); this.applyVol(); }
  decMusic() { this.musicVolumePercent = Math.max(0, this.musicVolumePercent - VOLUME_STEP); this.applyVol(); }
  incSounds() { this.soundsVolumePercent = Math.min(100, this.soundsVolumePercent + VOLUME_STEP); this.applyVol(); }
  decSounds() { this.soundsVolumePercent = Math.max(0, this.soundsVolumePercent - VOLUME_STEP); this.applyVol(); }
  musicText() { return this.musicVolumePercent + ' %'; }
  soundsText() { return this.soundsVolumePercent + ' %'; }

  tone(d, type, f, t, dur, vol, o = {}) {
    const c = this.ctx, os = c.createOscillator(), g = c.createGain();
    os.type = type; os.frequency.setValueAtTime(f, t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (o.a || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    let n = os;
    if (o.lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; os.connect(fl); n = fl; }
    n.connect(g); g.connect(d); os.start(t); os.stop(t + dur + .02);
  }
  noise(d, t, dur, vol, hp) {
    const c = this.ctx, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.nb; fl.type = 'highpass'; fl.frequency.value = hp;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(d); s.start(t); s.stop(t + dur + .02);
  }
  sched() { while (this.next < this.ctx.currentTime + .25) { this.note(this.step, this.next); this.next += STEP_T; this.step = (this.step + 1) % 64; } }
  note(s, t) {
    const m = this.mus, bar = s >> 4, i = s & 15;
    if (i === 0 || i === 8) this.tone(m, 'sine', 120, t, .16, .9, { to: 45 });
    if (i % 2 === 0) this.noise(m, t, .03, i % 4 === 2 ? .22 : .1, 7000);
    const k = B_ST.indexOf(i);
    if (k >= 0) this.tone(m, 'sawtooth', mf(BASS[bar] + B_OFF[k]), t, .14, .35, { lp: 500 });
    if (i === 0) this.tone(m, 'sawtooth', mf(BASS[bar] + 24), t, STEP_T * 16, .05, { lp: 600, a: .8 });
    const l = LEAD[bar].find(x => x[0] === i);
    if (l) { this.tone(m, 'triangle', mf(l[1]), t, .3, .22); this.tone(m, 'triangle', mf(l[1]), t + STEP_T * 3, .3, .07); }
  }
  playEffect(name) {
    if (!this.isSounding) return;
    this.ctx.resume();
    const s = this.sfx, t = this.ctx.currentTime + .01;
    const T = (ty, f, d, v, o = {}) => this.tone(s, ty, f, t + (o.at || 0), d, v, o), N = (at, d, v, hp) => this.noise(s, t + at, d, v, hp);
    switch (name) {
      case 'menuUpDown': T('square', 660, .05, .25, { lp: 3000 }); break;
      case 'menuSide': case 'gameSide': T('triangle', name === 'gameSide' ? 380 : 520, .05, .4); break;
      case 'menuNaviInst': case 'menuNaviOption': case 'menuNaviModifiers':
        T('square', 900, .06, .2, { lp: 3000 }); T('square', 1200, .08, .2, { at: .07, lp: 3000 }); break;
      case 'return': T('square', 700, .14, .22, { to: 350, lp: 3000 }); break;
      case 'start': T('sawtooth', 200, .4, .25, { to: 1400, lp: 2500, a: .05 }); T('square', 1400, .1, .2, { at: .4, lp: 3000 }); break;
      case 'gameUpDown': N(0, .03, .5, 2500); T('square', 1600, .02, .15); break;
      case 'unlockTry': N(0, .025, .6, 1500); N(.09, .025, .6, 1500); T('sine', 140, .12, .7, { to: 60 }); break;
      case 'success': [659, 831, 988, 1319].forEach((f, i) => T('triangle', f, .25, .4, { at: i * .09 })); T('square', 1319, .5, .12, { at: .36, lp: 3000 }); break;
      case 'fail': T('sawtooth', 220, .6, .3, { to: 60, lp: 900 }); T('square', 110, .5, .2, { to: 55, lp: 600 }); break;
    }
  }
}
