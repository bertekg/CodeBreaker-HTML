'use strict';
// Podstawy: rysowanie (odpowiednik SpriteBatch), wejście (klawiatura / mysz / dotyk / pad), przyciski, marker.

const SCREEN_W = 820, SCREEN_H = 550;
const COLOR = { black: '#000000', white: '#ffffff', red: '#ff0000', blue: '#0000ff',
                green: '#008000', purple: '#800080', gray: '#808080' };

// Rozmiary czcionek z plików .spritefont (punkty -> piksele przy 96 DPI)
const PT = 96 / 72;
const FONTS = { large: 80 * PT, big: 32 * PT, middle: 24 * PT, small: 18 * PT, little: 12 * PT };
const FONT_FAMILY = 'Arial, Helvetica, sans-serif';
const LINE_H = 1.15, ASCENT = 0.93;

class Gfx {
  constructor(ctx) { this.ctx = ctx; this.cache = new Map(); }

  measure(font, str) {
    const px = FONTS[font], lines = String(str).split('\n');
    this.ctx.font = `${px}px ${FONT_FAMILY}`;
    let w = 0;
    for (const l of lines) w = Math.max(w, this.ctx.measureText(l).width);
    return { w, h: lines.length * px * LINE_H };
  }
  text(font, str, x, y, color) {
    const px = FONTS[font], c = this.ctx;
    c.font = `${px}px ${FONT_FAMILY}`;
    c.textBaseline = 'alphabetic';
    c.textAlign = 'left';
    c.fillStyle = color;
    String(str).split('\n').forEach((l, i) => c.fillText(l, x, y + i * px * LINE_H + px * ASCENT));
  }
  textCentered(font, str, cx, cy, color) {
    const m = this.measure(font, str);
    this.text(font, str, cx - m.w / 2, cy - m.h / 2, color);
  }
  textCenterX(font, str, y, color) {
    const m = this.measure(font, str);
    this.text(font, str, SCREEN_W / 2 - m.w / 2, y, color);
  }
  rect(x, y, w, h, color) { this.ctx.fillStyle = color; this.ctx.fillRect(x, y, w, h); }

  // Obrazek z opcjonalnym tintem (mnożenie kolorów jak w XNA)
  image(img, x, y, w, h, color) {
    if (w === undefined) { w = img.width; h = img.height; }
    if (!color || color === COLOR.white) this.ctx.drawImage(img, x, y, w, h);
    else this.ctx.drawImage(this.tinted(img, color), x, y, w, h);
  }
  tinted(img, color) {
    const key = img.src + color;
    let cv = this.cache.get(key);
    if (!cv) {
      cv = document.createElement('canvas');
      cv.width = img.width; cv.height = img.height;
      const c = cv.getContext('2d');
      c.drawImage(img, 0, 0);
      c.globalCompositeOperation = 'multiply';
      c.fillStyle = color; c.fillRect(0, 0, cv.width, cv.height);
      c.globalCompositeOperation = 'destination-in';
      c.drawImage(img, 0, 0);
      this.cache.set(key, cv);
    }
    return cv;
  }
}

const Input = {
  hitNext: new Set(), hit: new Set(), down: new Set(), cur: new Set(), prev: new Set(),
  mouse: { x: -9999, y: -9999, down: false }, curDown: false, prevDown: false,
  clearTouch: false, touchRelease: false,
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
      this.mouse.x = (e.clientX - r.left) * SCREEN_W / r.width;
      this.mouse.y = (e.clientY - r.top) * SCREEN_H / r.height;
    };
    canvas.addEventListener('pointerdown', e => { pos(e); this.mouse.down = true; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', pos);
    canvas.addEventListener('pointerup', e => {
      pos(e); this.mouse.down = false;
      if (e.pointerType !== 'mouse') this.touchRelease = true;
    });
    canvas.addEventListener('pointercancel', () => { this.mouse.down = false; });
    canvas.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { this.mouse.x = this.mouse.y = -9999; } });
  },
  readPad() {
    const s = new Set();
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const p = pads && pads[0];
    if (p) {
      const b = i => p.buttons[i] && p.buttons[i].pressed;
      if (b(12) || p.axes[1] < -0.6) s.add('Pad:Up');
      if (b(13) || p.axes[1] > 0.6) s.add('Pad:Down');
      if (b(14) || p.axes[0] < -0.6) s.add('Pad:Left');
      if (b(15) || p.axes[0] > 0.6) s.add('Pad:Right');
      if (b(0)) s.add('Pad:A');
      if (b(3)) s.add('Pad:Y');
      if (b(4)) s.add('Pad:LB');
      if (b(5)) s.add('Pad:RB');
      if (b(8)) s.add('Pad:Back');
      if (b(9)) s.add('Pad:Start');
    }
    return s;
  },
  update() {
    this.hit = this.hitNext; this.hitNext = new Set();
    this.prev = this.cur;
    this.cur = new Set([...this.down, ...this.readPad()]);
    this.prevDown = this.curDown;
    this.curDown = this.mouse.down;
  },
  endFrame() {
    if (this.touchRelease && !this.curDown) { this.mouse.x = this.mouse.y = -9999; this.touchRelease = false; }
  },
  // klawisz/przycisk pada wciśnięty w tej klatce (zbocze narastające)
  pressed(...codes) { return codes.some(c => this.hit.has(c) || (c.startsWith('Pad:') && this.cur.has(c) && !this.prev.has(c))); }
};

class Button {
  constructor(img, font, x, y, text) {
    this.img = img; this.font = font; this.x = x; this.y = y;
    this.text = text || ''; this.isDisable = false; this.hover = false;
    this.onClick = null; this.index = 0; this.penColor = COLOR.black;
  }
  get w() { return this.img.width; }
  get h() { return this.img.height; }
  label() { return typeof this.text === 'function' ? this.text() : this.text; }
  update() {
    if (this.isDisable) return;
    const m = Input.mouse;
    this.hover = m.x >= this.x && m.x < this.x + this.w && m.y >= this.y && m.y < this.y + this.h;
    if (this.hover && !Input.curDown && Input.prevDown && this.onClick) this.onClick(this);
  }
  draw(g) {
    if (this.isDisable) return;
    g.image(this.img, this.x, this.y, this.w, this.h, this.hover ? COLOR.gray : COLOR.white);
    const t = this.label();
    if (t) g.textCentered(this.font, t, this.x + this.w / 2, this.y + this.h / 2, this.penColor);
  }
}

// Marker z menu - przesuwany liniowo (Lerp bez ograniczeń, jak MathHelper.Lerp)
class Marker {
  constructor(img, maxIndex, start, end) {
    this.img = img; this.index = 0; this.maxIndex = maxIndex; this.start = start; this.end = end; this.x = 0; this.y = 0;
    this.update();
  }
  move(i) { this.index = i; this.update(); }
  update() {
    const t = this.index / this.maxIndex;
    this.x = this.start.x + (this.end.x - this.start.x) * t;
    this.y = this.start.y + (this.end.y - this.start.y) * t;
  }
  draw(g) { g.image(this.img, this.x, this.y, this.img.width, this.img.height, COLOR.purple); }
}
