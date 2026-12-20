'use strict';
// Rysowanie (styl terminala), wejście, przycisk. Układ pionowy 540x960.
const W = 540, H = 960;
const COL = { fg: '#c9f7d6', dim: '#2f7d4a', acc: '#2cff6a', red: '#ff3b4e', blue: '#3d9bff', amber: '#ffb020', bg: '#04090a' };
const FONTS = { title: 50, large: 80, big: 32, middle: 25, small: 19, little: 14 };
const FF = '"Courier New",Courier,monospace';
// czcionki systemowe dla chińskiego, japońskiego i koreańskiego (Courier New ich nie ma)
const FF_CJK = {
  zh: '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC","Noto Sans SC",sans-serif',
  ja: '"Hiragino Sans","Yu Gothic","Meiryo","Noto Sans CJK JP","Noto Sans JP",sans-serif',
  ko: '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR","Noto Sans KR",sans-serif'
};
const ff = () => FF_CJK[Lang.code] || FF;

class Gfx {
  constructor(ctx) {
    this.ctx = ctx;
    this.bgc = this.layer(c => {
      c.fillStyle = COL.bg; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(44,255,106,.05)';
      for (let x = 0; x <= W; x += 30) { c.beginPath(); c.moveTo(x + .5, 0); c.lineTo(x + .5, H); c.stroke(); }
      for (let y = 0; y <= H; y += 30) { c.beginPath(); c.moveTo(0, y + .5); c.lineTo(W, y + .5); c.stroke(); }
      const g = c.createRadialGradient(W / 2, H / 2, H * .2, W / 2, H / 2, H * .72);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.7)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    });
    this.scan = this.layer(c => { c.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < H; y += 3) c.fillRect(0, y, W, 1); });
  }
  layer(f) { const b = document.createElement('canvas'); b.width = W; b.height = H; f(b.getContext('2d')); return b; }
  f(n) { this.ctx.font = `bold ${FONTS[n]}px ${ff()}`; }
  lines(n, s, maxW = 1e9) {
    this.f(n); const out = [];
    for (const p of String(s).split('\n')) {
      let cur = ''; const cj = !p.includes(' '), sep = cj ? '' : ' ';   // chiński/japoński: łamanie po znakach
      for (const w of (cj ? Array.from(p) : p.split(' '))) {
        const t = cur ? cur + sep + w : w;
        if (cur && this.ctx.measureText(t).width > maxW) { out.push(cur); cur = w; } else cur = t;
      }
      out.push(cur);
    }
    return out;
  }
  h(n, s, maxW) { return this.lines(n, s, maxW).length * FONTS[n] * 1.2; }
  text(n, s, x, y, col, al = 'l', maxW) {
    const c = this.ctx, ls = this.lines(n, s, maxW), lh = FONTS[n] * 1.2;
    this.f(n); c.textBaseline = 'top'; c.textAlign = al === 'c' ? 'center' : 'left';
    c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 7;
    ls.forEach((l, i) => c.fillText(l, x, y + i * lh));
    c.shadowBlur = 0; return y + ls.length * lh;
  }
  mid(n, s, cx, cy, col) { this.text(n, s, cx, cy - this.h(n, s) / 2, col, 'c'); }
  box(x, y, w, h, st, fl) {
    const c = this.ctx; c.beginPath(); c.roundRect(x + .5, y + .5, w - 1, h - 1, 6);
    if (fl) { c.fillStyle = fl; c.fill(); } c.strokeStyle = st; c.lineWidth = 1.5; c.stroke();
  }
  // kłódka (ikona); cross = przekreślona (zużyta próba)
  lock(x, y, s, col, cross) {
    const c = this.ctx, cx = x + s / 2, r = s * .22, by = y + s * .45, bw = s * .7, bh = s * .5;
    c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = Math.max(2, s * .09); c.shadowColor = col; c.shadowBlur = 6;
    c.beginPath(); c.moveTo(cx - r, by); c.lineTo(cx - r, by - r * .3); c.arc(cx, by - r * .3, r, Math.PI, 0); c.lineTo(cx + r, by); c.stroke();
    c.beginPath(); c.roundRect(x + s * .15, by, bw, bh, s * .08); c.globalAlpha = .25; c.fill(); c.globalAlpha = 1; c.stroke();
    c.beginPath(); c.arc(cx, by + bh * .4, s * .06, 0, 7); c.fill();
    c.beginPath(); c.moveTo(cx, by + bh * .45); c.lineTo(cx, by + bh * .75); c.stroke();
    if (cross) { c.beginPath(); c.moveTo(x + s * .05, y + s * .95); c.lineTo(x + s * .95, y + s * .05); c.stroke(); }
    c.restore();
  }
  bg() { this.ctx.drawImage(this.bgc, 0, 0); }
  overlay() { this.ctx.drawImage(this.scan, 0, 0); }
}

const Input = {
  hitNext: new Set(), hit: new Set(), down: new Set(), cur: new Set(), prev: new Set(),
  mouse: { x: -9999, y: -9999, down: false }, curDown: false, prevDown: false, touchRelease: false,
  init(canvas) {
    window.addEventListener('keydown', e => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.hitNext.add(e.code);
      this.down.add(e.code);
    });
    window.addEventListener('keyup', e => this.down.delete(e.code));
    window.addEventListener('blur', () => this.down.clear());
    const pos = e => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * W / r.width; this.mouse.y = (e.clientY - r.top) * H / r.height;
    };
    canvas.addEventListener('pointerdown', e => { pos(e); this.mouse.down = true; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', pos);
    canvas.addEventListener('pointerup', e => { pos(e); this.mouse.down = false; if (e.pointerType !== 'mouse') this.touchRelease = true; });
    canvas.addEventListener('pointercancel', () => { this.mouse.down = false; });
    canvas.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') this.mouse.x = this.mouse.y = -9999; });
  },
  readPad() {
    const s = new Set(), pads = navigator.getGamepads ? navigator.getGamepads() : [], p = pads && pads[0];
    if (p) {
      const b = i => p.buttons[i] && p.buttons[i].pressed;
      if (b(12) || p.axes[1] < -.6) s.add('Pad:Up'); if (b(13) || p.axes[1] > .6) s.add('Pad:Down');
      if (b(14) || p.axes[0] < -.6) s.add('Pad:Left'); if (b(15) || p.axes[0] > .6) s.add('Pad:Right');
      if (b(0)) s.add('Pad:A'); if (b(3)) s.add('Pad:Y'); if (b(4)) s.add('Pad:LB');
      if (b(5)) s.add('Pad:RB'); if (b(8)) s.add('Pad:Back'); if (b(9)) s.add('Pad:Start');
    }
    return s;
  },
  update() {
    this.hit = this.hitNext; this.hitNext = new Set(); this.prev = this.cur;
    this.cur = new Set([...this.down, ...this.readPad()]);
    this.prevDown = this.curDown; this.curDown = this.mouse.down;
  },
  endFrame() { if (this.touchRelease && !this.curDown) { this.mouse.x = this.mouse.y = -9999; this.touchRelease = false; } },
  pressed(...k) { return k.some(c => this.hit.has(c) || (c.startsWith('Pad:') && this.cur.has(c) && !this.prev.has(c))); }
};

class Button {
  constructor(f, x, y, w, h, t) { Object.assign(this, { f, x, y, w, h, t, off: false, hover: false, onClick: null }); }
  update() {
    if (this.off) return;
    const m = Input.mouse;
    this.hover = m.x >= this.x && m.x < this.x + this.w && m.y >= this.y && m.y < this.y + this.h;
    if (this.hover && !Input.curDown && Input.prevDown && this.onClick) this.onClick(this);
  }
  draw(g) {
    if (this.off) return;
    const p = this.hover && Input.curDown;
    g.box(this.x, this.y, this.w, this.h, this.hover ? COL.acc : COL.dim,
      p ? 'rgba(44,255,106,.35)' : this.hover ? 'rgba(44,255,106,.15)' : 'rgba(44,255,106,.05)');
    g.mid(this.f, typeof this.t === 'function' ? this.t() : this.t, this.x + this.w / 2, this.y + this.h / 2, this.hover ? COL.acc : COL.fg);
  }
}
