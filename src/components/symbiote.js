// Symbiote toggle: Black goo reaches across the track, drags the knob over and swallows the switch.
// One file, no dependencies. From https://zerowing.in/toggles/
//
// Use it:
//   <script type="module" src="symbiote.js"></script>
//
//   <tg-symbiote style="display:block; width:360px; height:220px"></tg-symbiote>
//
//   <script type="module">
//     const t = document.querySelector("tg-symbiote");
//     t.addEventListener("change", (e) => console.log("on?", e.detail.checked));
//     // t.checked = true;  t.toggle();
//   </script>
//
// API: the `checked` attribute / .checked property, .toggle(), a "change" event ({detail: {checked}}).
// The switch scales to fit its box (designed at 360x220); fill="0.9" sets how much of the box it fills (default 0.82).
// The element paints its own scene background, so give it a rounded container if you want one.

// ---- shared base ----
// Shared base for every toggle in the library.
//
// Contract (every components/<id>.js follows it):
//   - `export default class extends ToggleBase` and `customElements.define('tg-<id>', …)` at the bottom.
//   - Override `template()` → HTML string for the shadow root (include its own <style>).
//     Everything is drawn inside a fixed design stage of W×H px (static W/H, default 360×220);
//     the base scales that stage to fit the host. The host itself is the full scene (paint
//     :host's background yourself if the style swaps day/night etc.).
//   - Override `render(on, instant)` → apply the on/off state. `instant` is true on first paint.
//   - Optional `tick(t, dt)` → called every animation frame while connected (t in ms, from
//     performance.now(), so a virtual clock can drive it). Return nothing.
//   - Any element with [data-hit] is the clickable switch; clicking it calls this.toggle().
//   - Time sources: only performance.now() / rAF / CSS transitions & animations. No setTimeout
//     chains for visible motion (capture seeks a virtual clock).
//
// Public API on every element: .checked (bool, reflects the `checked` attribute), .toggle(),
// 'change' event with detail {checked}. this.scale = current stage scale, this.dpr = devicePixelRatio.

class ToggleBase extends HTMLElement {
  static W = 360;
  static H = 220;
  static observedAttributes = ['checked'];

  constructor() {
    super();
    this.root = this.attachShadow({ mode: 'open' });
    this.scale = 1;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this._raf = 0;
    this._last = 0;
  }

  template() { return ''; }
  render(_on, _instant) {}
  tick(_t, _dt) {}
  onResize() {}

  connectedCallback() {
    if (!this._built) {
      const { W, H } = this.constructor;
      this.root.innerHTML = `
        <style>
          :host { display: block; position: relative; overflow: hidden; contain: content; -webkit-tap-highlight-color: transparent; }
          .tg-stage { position: absolute; left: 50%; top: 50%; width: ${W}px; height: ${H}px;
            transform: translate(-50%, -50%) scale(var(--s, 1)); transform-origin: 50% 50%; }
          [data-hit] { cursor: pointer; }
        </style>
        <div class="tg-stage">${this.template()}</div>`;
      this.stage = this.root.querySelector('.tg-stage');
      this.root.addEventListener('click', (e) => {
        if (e.composedPath().some((n) => n instanceof Element && n.hasAttribute('data-hit'))) this.toggle();
      });
      this._built = true;
      this.setup?.();
      this.render(this.checked, true);
    }
    this._ro = new ResizeObserver(() => this._fit());
    this._ro.observe(this);
    this._fit();
    const loop = (t) => {
      const dt = this._last ? Math.min(t - this._last, 64) : 16;
      this._last = t;
      this.tick(t, dt);
      this._raf = requestAnimationFrame(loop);
    };
    this._raf = requestAnimationFrame(loop);
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._ro?.disconnect();
    this._last = 0;
  }

  _fit() {
    const { W, H } = this.constructor;
    const r = this.getBoundingClientRect();
    if (!r.width || !r.height) return;
    // Toggle fills ~78% of the shorter fit so every tile has breathing room.
    this.scale = Math.min(r.width / W, r.height / H) * (parseFloat(this.getAttribute('fill')) || 0.82);
    this.style.setProperty('--s', this.scale);
    this.onResize();
  }

  get checked() { return this.hasAttribute('checked'); }
  set checked(v) { this.toggleAttribute('checked', !!v); }

  attributeChangedCallback(name, oldV, newV) {
    if (name === 'checked' && this._built && (oldV === null) !== (newV === null)) {
      this.render(this.checked, false);
      this.dispatchEvent(new CustomEvent('change', { detail: { checked: this.checked }, bubbles: true }));
    }
  }

  toggle() { this.checked = !this.checked; }

  $(sel) { return this.root.querySelector(sel); }
  $$(sel) { return [...this.root.querySelectorAll(sel)]; }

  // Size a <canvas> to cover `w×h` design px at full device resolution.
  sizeCanvas(cv, w, h) {
    const k = this.scale * this.dpr;
    cv.width = Math.max(1, Math.round(w * k));
    cv.height = Math.max(1, Math.round(h * k));
    cv.style.width = w + 'px';
    cv.style.height = h + 'px';
    const ctx = cv.getContext('2d');
    ctx.setTransform(k, 0, 0, k, 0, 0);
    return ctx;
  }
}

// Easing helpers shared by components.
const ease = {
  outCubic: (x) => 1 - Math.pow(1 - x, 3),
  inOutCubic: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  outBack: (x, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2),
  // Critically-damped-ish spring step: returns new [pos, vel].
  spring: (pos, vel, target, dt, k = 170, d = 18) => {
    const s = dt / 1000;
    const a = -k * (pos - target) - d * vel;
    vel += a * s;
    pos += vel * s;
    return [pos, vel];
  },
};

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

// ---- Symbiote ----
// Symbiote — a pearl-white pill on a dark stage. Switching on, black wet goo erupts from the
// knob, tendrils reach along (and around) the track, latch onto the far end, drag the knob
// across and the goo swallows the whole switch: oily, glossy, veined, breathing.
// Switching off, the goo recoils into the knob, strands snap, and it drops off as a single
// droplet while the clean white knob slides home.
//
// How: every frame the goo SHAPE is painted in white on a canvas (circles, tendrils as chains
// of circles, pills). An SVG filter thresholds the blurred alpha (metaball merge), fills it near
// black and lights it with two specular passes (white key + violet/teal oil sheen). Inside the
// shape, painting darker greys raises the surface (alpha' = A − 0.6·R feeds the bump map), so
// veins and the knob dome read as relief under the goo without changing its outline.

// Snow Globe geometry: 330×160 bezel pill at (15,30), 300×130 window inside, 112 knob.
const BX = 15, BY = 30, BW = 330, BH = 160, BR = 80;   // bezel
const TX = 30, TY = 45, TW = 300, TH = 130, R = 65;    // window
const KY = BY + BH / 2;              // 110
const KR = 56;
const KX0 = TX + 9 + KR, KX1 = TX + TW - 9 - KR;     // 95, 265
const EA = BX + BR - 1, EB = BX + BW - BR + 1;       // end-cap centres of the swallowed bezel
const HH = 83;                        // half-height of the goo once it has swallowed the bezel
const PAD = 60;                      // canvas overhang around the stage (drips fall past it)
const CW = 360 + PAD * 2, CH = 220 + PAD * 2;

const ON_DUR = 1750, OFF_DUR = 1700;

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// Vein paths across the engulfed pill (precomputed, seeded).
const VEINS = (() => {
  const r = rng(7);
  const out = [];
  for (let i = 0; i < 10; i++) {
    let x = TX + 40 + r() * (TW - 80), y = KY - 42 + r() * 84;
    let a = (r() < 0.5 ? 0 : Math.PI) + (r() - 0.5) * 0.9;
    const pts = [[x, y]];
    const n = 5 + Math.floor(r() * 4);
    for (let k = 0; k < n; k++) {
      a += (r() - 0.5) * 0.9;
      // keep veins inside the pill band
      const ny = y + Math.sin(a) * 20;
      if (ny < KY - 55 || ny > KY + 55) a = -a;
      x += Math.cos(a) * 22; y += Math.sin(a) * 20;
      x = clamp(x, BX + 30, BX + BW - 30);
      pts.push([x, y]);
    }
    out.push({ pts, phase: r() * 6.28, w: 2.6 + r() * 2.2 });
  }
  return out;
})();

export default class Symbiote extends ToggleBase {
  template() {
    return `
<style>
  :host { background:
    radial-gradient(60% 55% at 50% 52%, #26272e 0%, #111216 55%, #060608 100%); }
  .floor { position: absolute; left: 20px; top: 150px; width: 320px; height: 90px; border-radius: 50%;
    background: radial-gradient(closest-side, rgba(255,255,255,.10), rgba(255,255,255,0));
    transition: opacity .9s ease; }
  :host([checked]) .floor { opacity: .25; }
  /* pearl bezel — Snow Globe's 15 px frame recipe */
  .bezel { position: absolute; left: ${BX}px; top: ${BY}px; width: ${BW}px; height: ${BH}px; border-radius: ${BR}px;
    background: linear-gradient(180deg, #a3ba9f 0%, #8aa486 42%, #6e886a 100%);
    box-shadow: 0 26px 44px -20px rgba(0,0,0,.9), 0 8px 16px -8px rgba(0,0,0,.6),
      0 0 0 1px rgba(255,255,255,.14),
      inset 0 2px 1px rgba(255,255,255,.95), inset 0 -4px 8px rgba(0,0,0,.18); }
  .win { position: absolute; left: 15px; top: 15px; width: ${TW}px; height: ${TH}px; border-radius: ${R}px; overflow: hidden;
    background: linear-gradient(180deg, #6e886a 0%, #839d7f 55%, #97af93 100%); }
  .lip { position: absolute; inset: 0; border-radius: ${R}px; pointer-events: none;
    box-shadow: inset 0 6px 9px rgba(0,0,0,.30), inset 0 -2px 3px rgba(255,255,255,.9), inset 0 0 0 1.5px rgba(0,0,0,.10); }
  .gloss { position: absolute; left: 44px; right: 44px; top: 5px; height: 20px; border-radius: 12px;
    background: linear-gradient(180deg, rgba(255,255,255,.8), rgba(255,255,255,0)); pointer-events: none; }
  .knob { position: absolute; top: ${KY - KR}px; left: 0; width: ${KR * 2}px; height: ${KR * 2}px; border-radius: 50%;
    background: radial-gradient(circle at 36% 30%, #a3ba9f 0%, #97af93 38%, #738e70 78%, #5f785c 100%);
    box-shadow: 0 12px 20px rgba(0,0,0,.30), 0 3px 5px rgba(0,0,0,.18),
      inset 0 -5px 10px rgba(0,0,0,.14), inset 0 3px 3px #fff;
    will-change: transform; }
  .knob::after { content: ''; position: absolute; left: 26px; top: 15px; width: 44px; height: 22px; border-radius: 50%;
    background: radial-gradient(closest-side, rgba(255,255,255,.95), rgba(255,255,255,0)); }
  canvas { position: absolute; left: ${-PAD}px; top: ${-PAD}px; filter: url(#sym-goo); pointer-events: none; }
  .hit { position: absolute; left: ${BX}px; top: ${BY}px; width: ${BW}px; height: ${BH}px; border-radius: ${BR}px; }
  svg.defs { position: absolute; width: 0; height: 0; }
</style>
<svg class="defs" aria-hidden="true">
  <filter id="sym-goo" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation="4" result="b"/>
    <feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 18 -7" result="goo"/>
    <!-- relief: base 0.4 inside the goo, darker paint = higher -->
    <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.6 0 0 1 0" result="vein"/>
    <feComposite in="vein" in2="goo" operator="in" result="veinIn"/>
    <feComponentTransfer in="goo" result="gooLow"><feFuncA type="linear" slope=".45"/></feComponentTransfer>
    <feMerge result="h"><feMergeNode in="gooLow"/><feMergeNode in="veinIn"/></feMerge>
    <feGaussianBlur in="h" stdDeviation="2.1" result="hb"/>
    <feSpecularLighting in="hb" surfaceScale="12" specularConstant="1.6" specularExponent="42" lighting-color="#a3ba9f" result="spec">
      <feDistantLight azimuth="235" elevation="24"/>
    </feSpecularLighting>
    <feComposite in="spec" in2="goo" operator="in" result="specIn"/>
    <feSpecularLighting in="hb" surfaceScale="9" specularConstant=".9" specularExponent="70" lighting-color="#8aa486" result="sheen">
      <fePointLight x="${PAD + 150}" y="${PAD + 18}" z="110"/>
    </feSpecularLighting>
    <feComposite in="sheen" in2="goo" operator="in" result="sheenIn"/>
    <feSpecularLighting in="hb" surfaceScale="7" specularConstant=".7" specularExponent="22" lighting-color="#789575" result="oil1">
      <feDistantLight azimuth="40" elevation="14"/>
    </feSpecularLighting>
    <feComposite in="oil1" in2="goo" operator="in" result="oil1In"/>
    <feSpecularLighting in="hb" surfaceScale="7" specularConstant=".5" specularExponent="24" lighting-color="#b9cf9f" result="oil2">
      <feDistantLight azimuth="130" elevation="12"/>
    </feSpecularLighting>
    <feComposite in="oil2" in2="goo" operator="in" result="oil2In"/>
    <feGaussianBlur in="goo" stdDeviation="4" result="sb"/>
    <feOffset in="sb" dy="4" result="so"/>
    <feFlood flood-color="#000" flood-opacity=".55"/>
    <feComposite in2="so" operator="in" result="shadow"/>
    <feFlood flood-color="#020203"/>
    <feComposite in2="goo" operator="in" result="ink"/>
    <feMerge>
      <feMergeNode in="shadow"/><feMergeNode in="ink"/>
      <feMergeNode in="oil1In"/><feMergeNode in="oil2In"/><feMergeNode in="sheenIn"/><feMergeNode in="specIn"/>
    </feMerge>
  </filter>
</svg>
<div class="floor"></div>
<div class="bezel"><div class="win"><div class="lip"></div><div class="gloss"></div></div></div>
<div class="knob"></div>
<canvas></canvas>
<div class="hit" data-hit></div>`;
  }

  setup() {
    this.cv = this.$('canvas');
    this.knob = this.$('.knob');
    this.kx = KX0;
    this.anim = null;
    this.on = false;
    this._k = 1;
  }

  onResize() {
    this.ctx = this.sizeCanvas(this.cv, CW, CH);
    this._k = this.scale * this.dpr;
  }

  render(on, instant) {
    if (instant) {
      this.on = on;
      this.anim = null;
      this.kx = on ? KX1 : KX0;
      return;
    }
    if (on === this.on && !this.anim) return;
    this.on = on;
    this.anim = { dir: on ? 1 : -1, t0: performance.now(), fromX: this.kx };
  }

  // ---------- shape primitives (white = goo, grey inside = relief) ----------
  circ(x, y, r) {
    if (r <= 0.2) return;
    const c = this.ctx;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  }

  pill(xa, xb, hh) {
    if (hh <= 0.2) return;
    const c = this.ctx;
    const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb);
    c.beginPath();
    c.roundRect(x0 - hh, KY - hh, x1 - x0 + hh * 2, hh * 2, hh);
    c.fill();
  }

  // Tendril as a chain of circles along a cubic bezier, revealed up to `reach`.
  tendril(x0, y0, x1, y1, bulge, w0, w1, reach, t, seed) {
    if (reach <= 0) return;
    const c1x = x0 + (x1 - x0) * 0.3, c1y = y0 + bulge;
    const c2x = x0 + (x1 - x0) * 0.72, c2y = y1 + bulge * 0.55;
    const len = Math.hypot(x1 - x0, y1 - y0) + Math.abs(bulge);
    const n = Math.max(6, Math.ceil((len * reach) / 2.6));
    let px = x0, py = y0;
    for (let i = 0; i <= n; i++) {
      const s = (i / n) * reach, u = 1 - s;
      const x = u * u * u * x0 + 3 * u * u * s * c1x + 3 * u * s * s * c2x + s * s * s * x1;
      const y = u * u * u * y0 + 3 * u * u * s * c1y + 3 * u * s * s * c2y + s * s * s * y1;
      // perpendicular wobble, grows toward the tip
      const dx = x - px, dy = y - py, dl = Math.hypot(dx, dy) || 1;
      const wob = Math.sin(s * 10 + t * 0.011 + seed) * 5.5 * s * (1 - s * 0.6);
      this.circ(x - (dy / dl) * wob, y + (dx / dl) * wob, lerp(w0, w1, s) / 2);
      px = x; py = y;
    }
    // reaching tip
    const s = reach, u = 1 - s;
    const tx = u * u * u * x0 + 3 * u * u * s * c1x + 3 * u * s * s * c2x + s * s * s * x1;
    const ty = u * u * u * y0 + 3 * u * u * s * c1y + 3 * u * s * s * c2y + s * s * s * y1;
    this.circ(tx, ty, w1 / 2 + 2.8);
  }

  // Raised dome where the knob sits under the goo.
  dome(kx, k) {
    if (k <= 0.01) return;
    const c = this.ctx;
    const g = c.createRadialGradient(kx - 9, KY - 11, 3, kx, KY, KR + 5);
    const v = Math.round(lerp(255, 0, k));
    g.addColorStop(0, `rgb(${v},${v},${v})`);
    const m = Math.round(lerp(255, 90, k));
    g.addColorStop(0.7, `rgb(${m},${m},${m})`);
    g.addColorStop(1, '#fff');
    c.fillStyle = g;
    c.beginPath(); c.arc(kx, KY, KR + 5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff';
  }

  veins(t, f, xa, xb) {
    if (f <= 0.02) return;
    const c = this.ctx;
    c.save();
    c.beginPath();
    c.roundRect(Math.min(xa, xb) - 70, KY - 70, Math.abs(xb - xa) + 140, 140, 70);
    c.clip();
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const v of VEINS) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 0.0042 + v.phase);
      const g = Math.round(255 - 205 * f * (0.45 + 0.55 * pulse));
      c.strokeStyle = `rgb(${g},${g},${g})`;
      c.lineWidth = v.w * (0.8 + 0.5 * pulse);
      c.beginPath();
      const p = v.pts;
      c.moveTo(p[0][0], p[0][1]);
      for (let i = 1; i < p.length - 1; i++) {
        const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
        c.quadraticCurveTo(p[i][0], p[i][1], mx, my);
      }
      c.lineTo(p[p.length - 1][0], p[p.length - 1][1]);
      c.stroke();
    }
    c.restore();
    c.fillStyle = '#fff';
  }

  // Living edge: bumps that crawl along the top and bottom of the engulfed pill.
  edge(t, f, amp, xa, xb, hh) {
    if (f <= 0.02) return;
    const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb);
    for (let i = 0; i < 11; i++) {
      const x = lerp(x0, x1, (i + 0.5) / 11);
      const ph = t * 0.0021 + i * 1.9;
      const r = (5.5 + 3.4 * Math.sin(ph)) * f * amp;
      this.circ(x + Math.sin(t * 0.0013 + i) * 7, KY - hh + 5 - r * 0.25, r);
      this.circ(x + Math.cos(t * 0.0011 + i * 1.3) * 7, KY + hh - 5 + r * 0.25, (5.5 + 3.4 * Math.cos(ph * 1.1)) * f * amp);
    }
  }

  // ---------- timelines ----------
  drawOn(τ, t, fromX) {
    const e = clamp(τ / 260);
    const m = ease.inOutCubic(clamp((τ - 640) / 560));
    const f = ease.outCubic(clamp((τ - 960) / 640));
    const kx = lerp(fromX, KX1, m);
    this.kx = kx;

    // trail smeared behind the dragged knob, then the whole switch is swallowed
    if (m > 0) {
      const xa = lerp(fromX, EA, f);
      const xb = lerp(kx, EB, f);
      const breathe = 2 * Math.sin(t * 0.002) * f;
      const hh = lerp(26 + 14 * clamp(m * 2), HH, f) + breathe;
      this.pill(xa, xb, hh);
      this.edge(t, f, 1, xa, xb, hh);
      // a drip that hangs from the belly and breathes
      if (f > 0) {
        const dx = BX + BW * 0.57;
        const sag = 0.5 + 0.5 * Math.sin(t * 0.0013);
        this.circ(dx, BY + BH + 2, 12 * f);
        this.circ(dx + 1, BY + BH + 13 + 10 * sag, (9.5 + 2 * sag) * f);
      }
    }

    // body on the knob
    const blobR = 66 * Math.max(0, ease.outBack(e, 2.2));
    this.circ(kx, KY, blobR);

    // first spurts flung out and pulled back
    const out = Math.sin(Math.PI * clamp((τ - 30) / 540));
    if (out > 0) {
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + 0.4;
        const d = 50 + 52 * out * (0.7 + 0.3 * Math.sin(i * 2.3));
        this.circ(kx + Math.cos(a) * d, KY + Math.sin(a) * d * 0.85, 10 * out);
      }
    }

    // tendrils reach for the far end, latch, then shorten as the knob is dragged in
    const wf = 1 - f;
    if (wf > 0) {
      const anchors = [[BX + BW - 24, KY - 62, -95], [BX + BW - 5, KY - 20, -30], [BX + BW - 5, KY + 20, 30], [BX + BW - 24, KY + 62, 95]];
      for (let i = 0; i < 4; i++) {
        const reach = ease.outCubic(clamp((τ - 130 - i * 45) / 470));
        const [ax, ay, b] = anchors[i];
        const dist = Math.max(0, ax - kx);
        const bulge = b * clamp(dist / 160);
        this.tendril(kx + 26, KY + (ay - KY) * 0.35, ax, ay, bulge, 26 * wf, 10 * wf + 1.4, reach, t, i * 1.7);
        if (reach >= 1) this.circ(ax, ay, 10 * wf); // grip
      }
    }

    // relief
    this.veins(t, f, EA, EB);
    this.dome(kx, e * (1 - 0.35 * f));
    return τ >= ON_DUR;
  }

  drawOff(τ, t, fromX) {
    const c = Math.pow(clamp(τ / 380), 3);
    const s = ease.inOutCubic(clamp((τ - 420) / 560));
    const d = clamp((τ - 380) / 1100);
    this.kx = lerp(fromX, KX0, s);

    // goo recoils toward the knob
    if (c < 1) {
      const xa = lerp(EA, fromX, c);
      const hh = lerp(HH, 66, c);
      this.pill(xa, EB, hh);
      this.edge(t * 2.2, 1 - c, 1 + 0.8 * c, xa, EB, hh);
      this.veins(t, 1 - c, xa, EB);
    }

    // two last strands stretch back to the left end and snap
    const snap = Math.pow(clamp((τ - 110) / 320), 2);
    if (snap < 1) {
      for (const sy of [-30, 32]) {
        const ax = lerp(BX + 26, fromX - 48, snap);
        this.tendril(fromX - 16, KY + sy * 0.6, ax, KY + sy, sy * 0.6 * (1 - snap), 12 * (1 - snap) + 3, 4.5, 1, t, sy);
      }
    }

    // the goo balls up on the old knob spot and drips off the switch
    const fall = Math.pow(d, 2.1);
    let rr = lerp(66, 26, ease.outCubic(clamp(d * 1.25)));
    rr *= 1 - clamp((d - 0.8) / 0.2);
    const dy = KY + fall * 175;
    if (rr > 0.3) {
      this.circ(fromX, dy, rr);
      const stretch = clamp((d - 0.2) * 2.4) * (1 - clamp((d - 0.7) / 0.3));
      if (stretch > 0) this.circ(fromX, dy - rr * 1.05, rr * 0.62 * stretch + 0.5);
    }
    if (d > 0 && d < 0.6) {
      const neckW = 18 * (1 - d / 0.6);
      this.tendril(fromX, BY + BH - 8, fromX, dy, 0, neckW + 3, neckW, 1, t, 3);
    }
    // bead left on the rim, reabsorbed
    this.circ(fromX, BY + BH - 5, 11 * (1 - clamp((d - 0.4) / 0.35)) * clamp(d * 8));

    this.dome(fromX, (1 - clamp(s * 2.5)) * 0.65);
    return τ >= OFF_DUR;
  }

  tick(t) {
    if (!this.ctx) this.onResize();
    const c = this.ctx, k = this._k;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.cv.width, this.cv.height);
    c.setTransform(k, 0, 0, k, PAD * k, PAD * k);
    c.fillStyle = '#fff';

    const a = this.anim;
    if (a) {
      const τ = t - a.t0;
      const done = a.dir > 0 ? this.drawOn(τ, t, a.fromX) : this.drawOff(τ, t, a.fromX);
      if (done) { this.anim = null; this.kx = this.on ? KX1 : KX0; }
    } else if (this.on) {
      this.drawOn(1e6, t, KX0);
    } else {
      this.kx = KX0;
    }
    this.knob.style.transform = `translateX(${this.kx - KR}px)`;
  }
}

customElements.define('tg-symbiote', Symbiote);
