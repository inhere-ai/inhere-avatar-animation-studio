/* InHere liquid avatar
   =====================
   One character for every surface: the device's round front display and each place the app shows the
   assistant (the sidebar entry, the floating companion over the chat, the status chip under it, a larger
   presence for voice). It shows the InHere avatar's twenty-two states (the nine approved ones, Recording as its
   ring of ticks, the five orb states, and the seven added for the app's statuses: Pending, Night, Adrift, Found,
   Stumble, Hop and Scheduling), at rest frame for frame as the engine in states.html draws them.
   But every mark is a drop of ink that can pool, neck, stretch and bud, and every change of state is carried
   by springs, so a new system status can arrive at any moment and the ink simply flows on from where it is,
   at the speed it was going, with no jump in position or speed.

   Load states-runtime.js (generated from states.html by sync.mjs) first, then this file.

     const agent  = InHereLiquid.createAgent();                     // system status in, avatar state out
     const avatar = InHereLiquid.createAvatar({ agent });           // the one motion model
     InHereLiquid.createView(avatar, canvas, { surface: 'device' }); // as many views as you like
     avatar.start();
     agent.update({ conversation: 'listening' });                  // ...and the avatar follows

   or drive the avatar directly: avatar.set('thinking'). Everything runs off avatar.tick(seconds), so a
   test or an export can step it frame by frame; start() just calls tick and render on each display frame.

   Units: as the runtime's polysAt, 1 = the frame's width, origin at the centre, y down. */
(function (root) {
  'use strict';
  const E = root.INHERE, AV = root.InHereAvatar;
  if (!E || !AV || !AV.makeLiquid) throw new Error('InHere liquid avatar: load states-runtime.js (from sync.mjs) first');
  const TAU = Math.PI * 2, FRAME = AV.FRAME, G = E.G;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease5 = k => { k = clamp(k, 0, 1); return k * k * k * (k * (6 * k - 15) + 10); };
  const smooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const wrapPi = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
  const wrap = (x, m) => ((x % m) + m) % m;
  const clock = () => (root.performance && performance.now ? performance.now() : Date.now()) / 1000;

  /* ---------- The drop: one family of shapes for every mark ----------
     Each mark is a drop: a centre (x, y) and an affine frame (rotation th, stretch sx and sy, shear sh) in
     which sits a rounded box (half-size bx, by, corner r) blended by ws with a superellipse (half-size a,
     exponent n: |x/a|^n + |y/a|^n = 1). Dots, ellipses, capsules, lines, Idle's soft square and Working's
     pieces in perspective are all members, so any mark can turn into any other by moving its numbers.
     A drop in motion also carries its paper gap (only Working's pieces have one), so that springs too. */
  const X = 0, Y = 1, TH = 2, SX = 3, SY = 4, SH = 5, BX = 6, BY = 7, RR = 8, SA = 9, SN = 10, WS = 11, NP = 12, GAP = 12, NV = 13;
  /* the corner of the rounded box that stands in for a superellipse while one turns into the other */
  const superCorner = n => clamp(1 - 0.25 * (n - 2), 0.4, 1);
  function circleDrop(x, y, R, th) { const d = new Float64Array(NP); d[X] = x; d[Y] = y; d[TH] = th || 0; d[SX] = d[SY] = 1; d[BX] = d[BY] = d[RR] = d[SA] = R; d[SN] = 2; return d; }
  function circleInto(d, x, y, R) { d.fill(0); d[X] = x; d[Y] = y; d[SX] = d[SY] = 1; d[BX] = d[BY] = d[RR] = d[SA] = R; d[SN] = 2; }

  /* A state's picture at time t as drops: the main marks (which take part in changes) and the trim. Zero-size
     marks are kept (flagged empty) so mark j is the same mark from one frame to the next. A mark with no place or
     size (a NaN or an endless number in a motion's picture) is left out, as the runtime's light leaves it out (massOf):
     the shader would take it as a drop of NaN, which spoils the ink around it. Its drop goes as any mark's does that
     leaves the picture, and comes back with it (see remap and reconcile). */
  const markOk = (d, gap, z) => { for (let i = 0; i < NP; i++) if (!Number.isFinite(d[i])) return false; return Number.isFinite(gap) && Number.isFinite(z); };
  function marksAt(st, t) {
    const rec = E.record(st.draw, AV.engineTime(st, t)), k = FRAME * st.scale, spin = AV.spinAt(st, t);
    const c = Math.cos(spin), s = Math.sin(spin), main = [], trim = [];
    const tx = (x, y) => (x * c - y * s) * k, ty = (x, y) => (x * s + y * c) * k;
    for (const p of rec) {
      const out = p.trim ? trim : main;
      if (p.k === 'pieces') { for (const el of p.els) { const m = pieceMark(el, p.gap || 0, k, c, s, spin); if (markOk(m.d, m.gap, m.z)) out.push(m); } continue; }
      const d = new Float64Array(NP); let empty = false;
      d[SX] = d[SY] = 1; d[SN] = 2;
      if (p.k === 'dot') {
        const R0 = Math.min(p.rx, p.ry);
        empty = R0 < 1e-5;
        d[X] = tx(p.x, p.y); d[Y] = ty(p.x, p.y); d[TH] = spin;
        const R = Math.max(R0, 1e-6) * k; d[BX] = d[BY] = d[RR] = d[SA] = R;
        if (Math.abs(p.rx - p.ry) > 1e-7) { d[SX] = Math.max(p.rx, 1e-6) / Math.max(R0, 1e-6); d[SY] = Math.max(p.ry, 1e-6) / Math.max(R0, 1e-6); }
      } else if (p.k === 'super') {
        const A = Math.max(p.a, 0) * k, ox = p.x || 0, oy = p.y || 0;
        empty = p.a < 1e-5;
        d[X] = tx(ox, oy); d[Y] = ty(ox, oy); d[TH] = (p.rot || 0) + spin;
        d[BX] = d[BY] = A; d[RR] = A * superCorner(p.n); d[SA] = A; d[SN] = p.n; d[WS] = 1;
      } else if (p.k === 'cap') {
        const HW = Math.max(p.hw, 0) * k, HH = Math.max(p.hh, 0) * k;
        empty = p.hw < 1e-5 || p.hh < 1e-5;
        d[X] = tx(p.x, p.y); d[Y] = ty(p.x, p.y); d[TH] = spin;
        d[BX] = HW; d[BY] = HH; d[RR] = Math.min(HW, HH); d[SA] = Math.sqrt(HW * HH);
      } else if (p.k === 'line') {
        const mx = (p.x1 + p.x2) / 2, my = (p.y1 + p.y2) / 2, L = Math.hypot(p.x2 - p.x1, p.y2 - p.y1) * k, W = Math.max(p.w, 0) * k;
        empty = p.w < 1e-5;
        d[X] = tx(mx, my); d[Y] = ty(mx, my); d[TH] = Math.atan2(p.y2 - p.y1, p.x2 - p.x1) + spin;
        d[BX] = L / 2 + W / 2; d[BY] = d[RR] = d[SA] = W / 2;
      } else continue;
      if (markOk(d, 0, 0)) out.push({ d, gap: 0, z: 0, empty });
    }
    return { main, trim };
  }
  /* One of Working's pieces: a rounded square turned in 3-D and seen in perspective. Close to its centre the
     projection is affine, so it becomes a drop with a sheared frame; it is cut out of the pieces behind it by
     its paper gap, as the engine draws it. Seen from behind, a square is the same square mirrored: sy keeps
     its sign, so a piece turning edge-on passes smoothly through zero instead of jumping. */
  function pieceMark(el, gap, k, c, s, spin) {
    const F = E.F, pos = el.pos, R = el.R, m = el.m;
    const hh = el.h * lerp(1, 0.88, m), corner = lerp(hh, hh * G.SOFT, m);
    const sc = F / (F - pos[2]), q = sc * sc / F;
    /* d(screen)/d(local x, y) at the centre, perspective included */
    const j00 = R[0] * sc + pos[0] * q * R[6], j01 = R[1] * sc + pos[0] * q * R[7];
    const j10 = R[3] * sc + pos[1] * q * R[6], j11 = R[4] * sc + pos[1] * q * R[7];
    /* into the frame: turn by the state's spin, scale by k */
    const J00 = k * (c * j00 - s * j10), J01 = k * (c * j01 - s * j11), J10 = k * (s * j00 + c * j10), J11 = k * (s * j01 + c * j11);
    const th = Math.atan2(J10, J00), sx = Math.hypot(J00, J10), ct = Math.cos(th), st = Math.sin(th);
    const sh = ct * J01 + st * J11, sy = -st * J01 + ct * J11;
    const cx = pos[0] * sc, cy = pos[1] * sc, d = new Float64Array(NP);
    d[X] = k * (c * cx - s * cy); d[Y] = k * (s * cx + c * cy); d[TH] = th; d[SX] = sx; d[SY] = Math.abs(sy) < 1e-4 ? (sy < 0 ? -1e-4 : 1e-4) : sy; d[SH] = sh;
    d[BX] = d[BY] = hh; d[RR] = corner; d[SA] = hh; d[SN] = 2;
    return { d, gap: gap * k, z: pos[2], empty: hh < 1e-5 };
  }

  /* ---------- Drawing on the GPU ----------
     The ink: a fragment shader over the whole view. Drops go up as a small float texture, four texels each.
     The ink is the smooth union of every drop's signed distance: smooth-min with a blend radius k that is zero
     at rest (the approved, crisp look) and opens while drops move, so ink that meets fuses like liquid and
     parts with a neck. Working's pieces are cut out of what is behind them by their paper gap, as the engine
     draws them. The light behind the ink is the runtime's own shader (LIQUID_FS), compiled into the same
     context, so every view on a page shares one GL context however many there are. */
  const MAXD = 128;
  const INK_FS = `#version 300 es
precision highp float;
uniform highp sampler2D uDrops;
uniform int uCount;
uniform vec2 uOrigin;   // fragment coordinate of the view's bottom-left corner
uniform float uPx;      // view size in pixels
uniform vec4 uInk;      // premultiplied ink
uniform float uGoo, uDilate, uWobble, uTime;
out vec4 fragColor;
float sdRoundBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float sdSuper(vec2 p, float a, float n) { vec2 q = abs(p) / max(a, 1e-6); return (pow(pow(q.x, n) + pow(q.y, n), 1. / n) - 1.) * a; }
void main() {
  vec2 f = gl_FragCoord.xy - uOrigin;
  vec2 p = vec2(f.x / uPx - .5, .5 - f.y / uPx);
  if (uWobble > 0.) p += uWobble * vec2(sin(p.y * 23. + uTime * 3.1) + .5 * sin(p.y * 41. - uTime * 4.3 + 1.7), cos(p.x * 21. - uTime * 2.7) + .5 * cos(p.x * 37. + uTime * 3.9 + .6));
  /* kn is the goo of the ink so far, taken smoothly from whichever side is nearer, so a still drop and a
     moving one fuse whichever comes first, and the blend never jumps (a jump would show as a hairline crack) */
  float d = 1e3, kn = 0., px = 1. / uPx;
  for (int i = 0; i < ${MAXD}; i++) {
    if (i >= uCount) break;
    vec4 t0 = texelFetch(uDrops, ivec2(0, i), 0);   // x, y, gap, goo
    vec4 t3 = texelFetch(uDrops, ivec2(3, i), 0);   // a, n, ws, bound
    vec2 dp = p - t0.xy;
    float ki = t0.w + uGoo, k = max(ki, kn), lo = length(dp) - t3.w;
    float gp = t0.z < px ? max(0., 2. * t0.z - px) : t0.z;   // a paper gap thinner than a pixel fades away
    if (lo > d + k && (gp <= 0. || lo > gp - d)) continue;   // too far to change anything here
    vec4 t1 = texelFetch(uDrops, ivec2(1, i), 0);   // the inverse frame
    vec4 t2 = texelFetch(uDrops, ivec2(2, i), 0);   // bx, by, r, distance scale
    /* a drop takes on the goo of the ink it meets only up to its own thickness, so a drop shrinking away (or a
       very fine one) lets go of its neighbours smoothly as it goes, instead of raising a spike on them */
    k = max(ki, min(kn, 2. * t2.w * min(t2.x, t2.y)));
    vec2 q = vec2(dot(t1.xy, dp), dot(t1.zw, dp));
    float sd = sdRoundBox(q, t2.xy, t2.z);
    if (t3.z > 0.) sd = mix(sd, sdSuper(q, t3.x, t3.y), t3.z);
    sd *= t2.w;
    if (gp > 0.) d = max(d, gp - sd);             // a piece's paper gap
    float h = k > 0. ? max(k - abs(d - sd), 0.) / k : 0.;
    kn = k > 0. ? mix(kn, ki, clamp(.5 + .5 * (d - sd) / k, 0., 1.)) : kn;
    d = min(d, sd) - h * h * k * .25;
  }
  d -= uDilate;
  float w = length(vec2(dFdx(d), dFdy(d)));
  float a = clamp(.5 - d / max(w, 1e-6), 0., 1.);
  fragColor = uInk * a;
}`;
  /* The wobble turns its clock only at whole tenths of a radian per second, so it is the same picture every 20π
     seconds: its clock goes to the shader modulo that, small enough for float32 however long a screen runs. */
  const WOBBLE_LOOP = 20 * Math.PI;
  const VS = '#version 300 es\nin vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }';
  const LIGHT_HEAD = '#version 300 es\nprecision highp float;\nout vec4 fragColor;\n#define FRAG fragColor\n#define HAS_DERIV 1\n';
  /* The light shader as the runtime has it lets each pixel outside the screen leave early, then takes
     derivatives (dFdx, dFdy) further down. In a 2x2 block of pixels across the screen's edge, the pixels that
     left make those derivatives undefined, so a few pixels along the rim sparkle at random from frame to frame.
     Here a pixel outside is moved onto the edge instead and worked out like the rest; it is still drawn clear,
     because the shader's last line fades out everything past the edge by d0, its true distance.
     The same place takes the drop body's outline: there each pixel is measured against the bead's rippling
     edge instead of a circle (bead(), from uBL, uBA and uBP), so the light hugs the bead as the screen's light
     hugs the screen; uBL.x = 0, as for every round screen, leaves the pixel where it is.
     Should the runtime's shader change so that these lines are not found, it is compiled as it is, with a
     warning: its rim may sparkle, and the drop body's light stays a circle. */
  const LIGHT_EXIT = 'if(d0>1.){FRAG=vec4(0.);return;}', LIGHT_MAIN = 'void main(){';
  const BEAD_GLSL = 'uniform vec3 uBL; uniform vec4 uBA, uBP;\n' +
    'vec2 bead(vec2 p){if(uBL.x<=0.)return p; vec2 q=p*uBL.x; if(dot(q,q)<1e-12)return q; float a=atan(q.y,q.x);\n' +
    ' return q/(uBL.y+uBL.z*cos(a-uBP.w)+uBA.x*cos(2.*a+uBP.x)+uBA.y*cos(3.*a+uBP.y)+uBA.z*cos(4.*a+uBP.z));}\n';
  /* how many lights the runtime's shader takes (uniform vec4 uL[n]), and which of them it is given: the runtime's
     choice (strongest first, lights at the same place at the rim joined into one, and a light whose numbers are not
     numbers left out, as one NaN would spoil them all), or else simply the strongest */
  const LIGHTS = +((/uniform\s+vec4\s+uL\[(\d+)\]/.exec(AV.LIQUID_FS) || [])[1] || 12);
  const lightSlots = AV.lightSlots || ((ls, n) => (ls || []).slice().sort((p, q) => q.al - p.al).slice(0, n));
  /* the lights as the shader's uL takes them, four numbers each (x, y, size, strength), in a buffer as long as uL:
     the first LIGHTS that lightSlots gives, and 0 after them, which the shader skips */
  const LIGHT_BUF = new Float32Array(4 * LIGHTS);
  const packLights = ls => {
    LIGHT_BUF.fill(0);
    lightSlots(ls, LIGHTS).forEach((L, i) => LIGHT_BUF.set([L.d * Math.cos(L.a), L.d * Math.sin(L.a), L.s, L.al], 4 * i));
    return LIGHT_BUF;
  };
  /* the blooms and the waves as the shader's uB and uW take them: four blooms (radius, stretch across and down,
     strength) and two waves (radius, width, strength), strongest first, and 0 after them, which the shader skips.
     As the runtime does (bloomOk, waveOk), and as with a light, one whose numbers are not all finite, or whose size
     (a bloom's radius, a wave's width) is not above 0, is left out, as one NaN would spoil the whole light, and so is
     a wave that does not reach out of the centre, an entry that is not one at all (null, say) or that cannot be read (entriesOf), and one with a number
     of a million or more: a cut-off well inside the shader's floats (a number past about 3.4e38 reaches the shader as
     infinite, and a wave given two of them blanked the whole light under SwiftShader), as no light needs one so big. A
     bloom's stretch is 1 where it gives none (or 0); one given but not a number (NaN, or one entriesOf cannot read)
     leaves the bloom out, as any other number of it would, rather than drawing it round. */
  const BLOOM_BUF = new Float32Array(16), WAVE_BUF = new Float32Array(8);
  const numOk = x => typeof x !== 'bigint' && typeof x !== 'symbol' && Math.abs(x) < 1e6;     // a number, and one the shader's floats hold with room to spare
  /* a list's entries, each read once into a copy of the numbers it is drawn from, as the runtime's entryIn reads it: a
     number or text as given, anything else (a BigInt, say) none, and an entry that is not one at all, or that throws
     as it is read, left out */
  const ENTRY = { blooms: ['r', 'sx', 'sy', 'al'], waves: ['r', 'w', 'al'] };
  const entriesOf = (k, xs) => (Array.isArray(xs) ? xs : []).map(o => {
    if (!o || typeof o !== 'object') return null;
    try { const c = {}; for (const q of ENTRY[k]) { const v = o[q]; if (v !== undefined) c[q] = v === null || typeof v === 'number' || typeof v === 'string' ? v : NaN; } return c; } catch (e) { return null; }
  }).filter(Boolean);
  const bloomOk = b => !!b && numOk(b.r) && b.r > 0 && numOk(b.al) && (b.sx == null || numOk(b.sx)) && (b.sy == null || numOk(b.sy));   // a stretch left out (or 0) is 1; one that cannot be read leaves the bloom out
  const waveOk = v => !!v && numOk(v.r) && numOk(v.w) && v.w > 0 && +v.r + +v.w > 0 && numOk(v.al);
  const packBlooms = bs => {
    BLOOM_BUF.fill(0);
    entriesOf('blooms', bs).filter(bloomOk).sort((p, q) => q.al - p.al).slice(0, 4).forEach((b, i) => BLOOM_BUF.set([b.r, b.sx || 1, b.sy || 1, b.al], 4 * i));
    return BLOOM_BUF;
  };
  const packWaves = vs => {
    WAVE_BUF.fill(0);
    entriesOf('waves', vs).filter(waveOk).sort((p, q) => q.al - p.al).slice(0, 2).forEach((v, i) => WAVE_BUF.set([v.r, v.w, v.al, 0], 4 * i));
    return WAVE_BUF;
  };
  const LIGHT_FS = (() => {
    const src = AV.LIQUID_FS;
    if (src.split(LIGHT_EXIT).length === 2 && src.split(LIGHT_MAIN).length === 2) return src.replace(LIGHT_MAIN, BEAD_GLSL + LIGHT_MAIN).replace(LIGHT_EXIT, 'p0=bead(p0);d0=length(p0);p0/=max(d0,1.);');
    if (root.console) console.warn('InHere liquid avatar: the runtime\'s light shader has changed, so its light is drawn as the runtime has it (its rim may sparkle, and the drop body\'s light stays round).');
    return src;
  })();
  /* The light's clock repeats too: the shader turns its clock t only as rate*t, every rate a whole number of
     hundredths, so the light is the same at t and at t + 200π. The clock goes to the shader modulo that, so a
     screen left on for weeks still moves its light smoothly in float32. Should the shader ever turn its clock
     another way, the clock is passed as it is, with a warning. */
  const LIGHT_LOOP = (() => {
    const src = AV.LIQUID_FS.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''), re = /\bt\b/g;
    let m, n = 0, ok = true;
    while ((m = re.exec(src))) {
      const before = src.slice(Math.max(0, m.index - 24), m.index);
      if (/float\s+$/.test(before)) continue;                      // where t is declared
      const r = /(\d*\.?\d+)\*$/.exec(before);
      if (!r || Math.abs(r[1] * 100 - Math.round(r[1] * 100)) > 1e-9) ok = false;
      n++;
    }
    /* and the clock (uT, uT2) reaches t only through field() and lobes() */
    const body = src.replace(/\buniform\b[^;]*;/g, '');
    const direct = (body.match(/\buT2?\b/g) || []).length - (body.match(/\b(field|lobes)\([^()]*,uT2?\)/g) || []).length;
    if (ok && n && !direct) return 200 * Math.PI;
    if (root.console) console.warn('InHere liquid avatar: the runtime\'s light shader turns its clock in a new way, so the clock is not kept small; after days on screen the light may move in steps.');
    return 0;
  })();

  /* The one GL context every view shares: each picture is drawn into the bottom-left corner of its canvas,
     then copied into the view's own 2-D canvas before the next is drawn. Should the context be lost (a GPU
     reset, or a page that makes more contexts than the browser keeps), the views draw without it, with the
     Canvas2D stand-in, until it comes back; then everything is built again in it. */
  let GPU, CV;
  function gpu() {
    if (GPU !== undefined) return GPU && !GPU.gl.isContextLost() ? GPU : null;
    GPU = null;
    if (typeof document === 'undefined') return null;
    if (!CV) {
      CV = document.createElement('canvas'); CV.width = CV.height = 256;
      CV.addEventListener('webglcontextlost', e => e.preventDefault());     // so that the browser may give it back
      CV.addEventListener('webglcontextrestored', () => { GPU = undefined; });
    }
    const cv = CV, gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
    if (!gl || gl.isContextLost()) return null;
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const link = fs => {
      const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(prog, 0, 'a'); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      return prog;
    };
    /* a context lost while this runs fails here too: then it waits, quietly, to be given back */
    let IP, LP = null;
    try { IP = link(INK_FS); } catch (e) { if (!gl.isContextLost() && root.console) console.error('InHere liquid avatar: the ink shader failed, drawing without liquid.', e); return null; }
    try { LP = link(LIGHT_HEAD + LIGHT_FS); } catch (e) { if (gl.isContextLost()) return null; if (root.console) console.error('InHere liquid avatar: the light shader failed, using the flat glow.', e); }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 4, MAXD, 0, gl.RGBA, gl.FLOAT, null);
    const UI = {}, UL = {};
    ['uDrops', 'uCount', 'uOrigin', 'uPx', 'uInk', 'uGoo', 'uDilate', 'uWobble', 'uTime'].forEach(n => { UI[n] = gl.getUniformLocation(IP, n); });
    gl.useProgram(IP); gl.uniform1i(UI.uDrops, 0);
    if (LP) ['uRes', 'uT', 'uT2', 'uBlend', 'uRim', 'uRimW', 'uHue', 'uWarp', 'uSheen', 'uMix', 'uDark', 'uOff', 'uPres', 'uOC', 'uTint', 'uCutC', 'uL', 'uB', 'uW', 'uBL', 'uBA', 'uBP'].forEach(n => { UL[n] = gl.getUniformLocation(LP, n) || gl.getUniformLocation(LP, n + '[0]'); });
    /* The largest picture this context draws, less the clear border kept round each. A browser may also give
       the canvas a smaller drawing buffer than it asks for; then the canvas is kept to what it got (and the
       largest picture with it), so a picture is always copied from where it was drawn. A view bigger than
       this has its picture drawn at this size and scaled up. */
    let cap = Math.min(4096, ...gl.getParameter(gl.MAX_VIEWPORT_DIMS), gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)) - 2;
    const fit = px => {
      if (cv.width >= px && cv.height >= px) return;
      cv.width = Math.max(cv.width, px); cv.height = Math.max(cv.height, px);
      for (let i = 0; i < 3 && (gl.drawingBufferWidth < cv.width || gl.drawingBufferHeight < cv.height); i++) {
        const s = Math.min(gl.drawingBufferWidth, gl.drawingBufferHeight);
        cv.width = cv.height = s; cap = Math.min(cap, s - 2);
      }
    };
    const size = px => { px = Math.max(1, Math.min(Math.round(px), cap)); fit(px + 2); return Math.max(1, Math.min(px, cap)); };
    /* Each picture is cleared with a border of two clear pixels to its right and above it: a view that copies
       it at a fraction of a pixel, or scaled, reads a pixel past its corner, which must not be another view's. */
    const begin = (prog, px) => { gl.useProgram(prog); gl.viewport(0, 0, px, px); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, px + 2, px + 2); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };
    GPU = {
      canvas: cv, gl, hasLight: !!LP, hasBead: !!LP && LIGHT_FS !== AV.LIQUID_FS,
      /* the side a picture asked for at px is drawn at (px, or less for a very big view) */
      size,
      /* n drops, packed (16 floats each, see packInto), at px x px (see size); returns the shared canvas */
      ink(data, n, px, o) {
        o = o || {}; n = Math.min(n, MAXD); px = size(px);
        begin(IP, px);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
        if (n) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 4, n, gl.RGBA, gl.FLOAT, data.subarray(0, 16 * n));
        gl.uniform1i(UI.uCount, n); gl.uniform2f(UI.uOrigin, 0, 0); gl.uniform1f(UI.uPx, px);
        const c = o.ink || [0.102, 0.102, 0.102, 1];
        gl.uniform4f(UI.uInk, c[0] * c[3], c[1] * c[3], c[2] * c[3], c[3]);
        gl.uniform1f(UI.uGoo, o.goo || 0); gl.uniform1f(UI.uDilate, o.dilate || 0); gl.uniform1f(UI.uWobble, o.wobble || 0); gl.uniform1f(UI.uTime, o.time || 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
        return cv;
      },
      /* the screen's light, as the runtime's makeLiquid().render draws it, at px x px (see size); returns the
         shared canvas. With bead (the drop body's outline, see createView) its edge is the bead's. */
      light(g, px, t, mix, dark, off, pal, ring, bead) {
        if (!LP) return null;
        px = size(px);
        begin(LP, px);
        gl.uniform2f(UL.uRes, px, px); gl.uniform1f(UL.uT, t); gl.uniform1f(UL.uT2, t); gl.uniform1f(UL.uBlend, 0);
        gl.uniform1f(UL.uRim, g.rim || 0); gl.uniform1f(UL.uRimW, g.rimW || 0.36);
        gl.uniform1f(UL.uHue, g.hue || 0); gl.uniform1f(UL.uWarp, g.warp == null ? 1 : g.warp); gl.uniform1f(UL.uSheen, g.sheen == null ? 1 : g.sheen);
        gl.uniform1f(UL.uMix, mix); gl.uniform1f(UL.uDark, dark ? 1 : 0); gl.uniform1f(UL.uOff, clamp(+off || 0, 0, 1));
        const P = AV.offPalette(pal);
        gl.uniform3fv(UL.uOC, P.lut); gl.uniform3fv(UL.uTint, P.tintRgb); gl.uniform3fv(UL.uCutC, AV.offRing(pal, ring, dark)); gl.uniform1f(UL.uPres, AV.presence(g));
        gl.uniform4fv(UL.uL, packLights(g.lights)); gl.uniform4fv(UL.uB, packBlooms(g.blooms)); gl.uniform4fv(UL.uW, packWaves(g.waves));
        const b = bead;
        gl.uniform3f(UL.uBL, b ? b.k : 0, b ? b.base : 1, b ? b.lean : 0);
        gl.uniform4f(UL.uBA, b ? b.amps[0] : 0, b ? b.amps[1] : 0, b ? b.amps[2] : 0, 0);
        gl.uniform4f(UL.uBP, b ? b.phs[0] : 0, b ? b.phs[1] : 0, b ? b.phs[2] : 0, b ? b.la : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
        return cv;
      }
    };
    return GPU;
  }
  /* the ink renderer alone, drawing a list of packed drops (as the equivalence test does); null while the
     context is lost */
  function inkRenderer() {
    const g = gpu();
    if (!g) return null;
    const data = new Float32Array(16 * MAXD);
    return { canvas: g.canvas, gl: g.gl, draw(list, px, o) { const G2 = gpu(); if (!G2) return null; const n = Math.min(list.length, MAXD); for (let i = 0; i < n; i++) data.set(list[i], 16 * i); return G2.ink(data, n, px, o); } };
  }

  /* A drop's numbers as the shader reads them: centre, gap, goo | inverse frame | box, distance scale |
     superellipse, blend, bound. stretch (optional) pulls the drop out along the direction (ux, uy) by s,
     keeping its area, as a drop does when it runs. */
  function packInto(out, o, d, gap, goo, stretch) {
    const ct = Math.cos(d[TH]), st = Math.sin(d[TH]);
    /* M = R(th) * [[sx, sh], [0, sy]] */
    let m00 = ct * d[SX], m01 = ct * d[SH] - st * d[SY], m10 = st * d[SX], m11 = st * d[SH] + ct * d[SY];
    if (stretch && stretch.s > 1e-4) {
      const u = stretch.ux, v = stretch.uy, a = 1 + stretch.s, b = 1 / a;
      /* S = a uu' + b vv' with v perpendicular to u */
      const s00 = a * u * u + b * v * v, s01 = (a - b) * u * v, s11 = a * v * v + b * u * u;
      const n00 = s00 * m00 + s01 * m10, n01 = s00 * m01 + s01 * m11, n10 = s01 * m00 + s11 * m10, n11 = s01 * m01 + s11 * m11;
      m00 = n00; m01 = n01; m10 = n10; m11 = n11;
    }
    const det = m00 * m11 - m01 * m10 || 1e-9, T = m00 * m00 + m01 * m01 + m10 * m10 + m11 * m11;
    const disc = Math.sqrt(Math.max(0, T * T - 4 * det * det)), smax = Math.sqrt((T + disc) / 2), smin = Math.sqrt(Math.max(0, (T - disc) / 2));
    const reach = Math.max(Math.hypot(d[BX], d[BY]), d[WS] > 0 ? d[SA] * 1.25 : 0);
    out[o] = d[X]; out[o + 1] = d[Y]; out[o + 2] = gap || 0; out[o + 3] = goo || 0;
    out[o + 4] = m11 / det; out[o + 5] = -m01 / det; out[o + 6] = -m10 / det; out[o + 7] = m00 / det;
    out[o + 8] = Math.max(d[BX], 0); out[o + 9] = Math.max(d[BY], 0); out[o + 10] = clamp(d[RR], 0, Math.max(0, Math.min(d[BX], d[BY]))); out[o + 11] = smin;
    out[o + 12] = Math.max(d[SA], 1e-6); out[o + 13] = clamp(d[SN], 1.2, 12); out[o + 14] = clamp(d[WS], 0, 1);
    out[o + 15] = smin > 0.98 * smax ? reach * smax : 1e6;   /* only a round frame gives a safe bound */
  }
  function pack(d, gap, goo, stretch) { const out = new Float32Array(16); packInto(out, 0, d, gap, goo, stretch); return out; }

  /* Canvas2D stand-in where WebGL2 is missing (or its context is lost): the same drops as paths, no liquid.
     Every outline is traced the same way round (a mirrored drop backwards), so overlapping drops add up instead
     of cancelling. Working's pieces come last, back to front, and each cuts its paper gap out of what is behind
     it, as the engine draws them. A gap thinner than a pixel fades away, as in the shader. Like the engine's,
     a cut clears everything under it, so it is made on a layer of the ink's own, which is then laid over ctx at
     the same fraction of a pixel: whatever ctx showed already (paper, light, a caller's own drawing) stays.
     Where no layer can be made, the pieces go without their gaps rather than cut through ctx. */
  const gapOf = it => { const d = it.d || it; return it.kind !== 'trim' && d[GAP] > 1e-5 ? d[GAP] : 0; };
  let layer;
  function drawDropsPath(ctx, list, px, ox, oy) {
    ox = ox || 0; oy = oy || 0;
    if (!list.some(gapOf)) { traceDrops(ctx, list, px, ox, oy, false); return; }
    if (layer === undefined) { const cv = ctx.canvas; layer = cv && cv.ownerDocument ? cv.ownerDocument.createElement('canvas') : typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(1, 1) : typeof document !== 'undefined' ? document.createElement('canvas') : null; }
    const lc = layer && layer.getContext('2d');
    if (!lc) { traceDrops(ctx, list, px, ox, oy, false); return; }
    const bx = Math.floor(ox), by = Math.floor(oy), S = Math.ceil(px) + 2;
    if (layer.width < S || layer.height < S) { layer.width = Math.max(layer.width, S); layer.height = Math.max(layer.height, S); }
    lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, S, S); lc.fillStyle = ctx.fillStyle;
    traceDrops(lc, list, px, ox - bx, oy - by, true);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer, 0, 0, S, S, bx, by, S, S); ctx.restore();
  }
  /* the drops as paths on ctx, at px pixels to the frame's width from (ox, oy); with cut, each piece clears its
     paper gap out of what is under it first */
  function traceDrops(ctx, list, px, ox, oy, cut) {
    const outline = d => {
      const ct = Math.cos(d[TH]), st = Math.sin(d[TH]);
      const m00 = ct * d[SX], m01 = ct * d[SH] - st * d[SY], m10 = st * d[SX], m11 = st * d[SH] + ct * d[SY], back = m00 * m11 - m01 * m10 < 0;
      for (let i = 0; i <= 48; i++) {
        const a = TAU * (back ? 48 - i : i) / 48, c = Math.cos(a), s = Math.sin(a);
        let x, y;
        if (d[WS] > 0.5) { const e = 2 / d[SN]; x = d[SA] * Math.sign(c) * Math.pow(Math.abs(c), e); y = d[SA] * Math.sign(s) * Math.pow(Math.abs(s), e); }
        else { const r = Math.min(d[RR], d[BX], d[BY]), qx = d[BX] - r, qy = d[BY] - r; x = Math.sign(c) * qx + r * c; y = Math.sign(s) * qy + r * s; }
        const X1 = d[X] + m00 * x + m01 * y, Y1 = d[Y] + m10 * x + m11 * y; i ? ctx.lineTo(X1, Y1) : ctx.moveTo(X1, Y1);
      }
      ctx.closePath();
    };
    ctx.save(); ctx.setTransform(px, 0, 0, px, ox + px / 2, oy + px / 2); ctx.beginPath();
    for (const it of list) if (!gapOf(it)) outline(it.d || it);
    ctx.fill('nonzero');
    const onePx = 1 / px;
    ctx.lineJoin = 'round';
    for (const it of list) {
      let gap = gapOf(it);
      if (!gap) continue;
      if (gap < onePx) gap = Math.max(0, 2 * gap - onePx);
      ctx.beginPath(); outline(it.d || it);
      if (cut && gap > 0) { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = 2 * gap; ctx.strokeStyle = '#000'; ctx.fillStyle = '#000'; ctx.stroke(); ctx.fill(); ctx.restore(); }
      ctx.fill('nonzero');
    }
    ctx.restore();
  }

  /* ---------- Springs ----------
     Every move is a damped spring on the difference between where a drop is and where it is going
     (inertialization): the drop is drawn at target + offset, and only the offset springs back to zero. So the
     target can be a live, moving mark of the next state and the drop joins its motion; and when a new status
     arrives mid-move, the offset is taken afresh from the drop's present position and speed, so nothing jumps
     and nothing stops. A plain spring sets off with a jolt (all its pull at once), so the offset is pulled
     towards a guide that itself lets go of the old place at rate lag: a drop at rest eases away with no jolt,
     like the approved ease, and still lands on the spring with a soft overshoot. A drop already moving has its
     guide start ahead of it, as far as the spring's damping would carry it, so the spring's first pull is nil and
     the drop eases out of its speed, as the approved ease does, rather than being braked at once; at rest that is
     where it is. (The one exception is the drop that becomes the dot, where that lead would carry it off the
     centre: see holdCentre.) All of it is solved exactly, so the motion is the same at any frame rate. */
  const SPRINGS = {
    gather:   { w: 12,  z: 0.8,  lag: 16 },   // into the dot: near the liquid reference's own spring (k 120, c 18)
    emerge:   { w: 11,  z: 0.7,  lag: 15 },   // out of the dot, with a small overshoot: a bud
    direct:   { w: 9.5, z: 0.84, lag: 13 },   // shape to shape
    grow:     { w: 9,   z: 0.8,  lag: 12 },   // out of nothing
    handover: { w: 14,  z: 1,    lag: 0 },    // a one-shot handing over to its next state
    shrink:   { w: 14,  z: 1,    lag: 20 },   // trim and spare drops going
    vanish:   { w: 16,  z: 1,    lag: 18 },   // the dot going, before Turn on
    trimIn:   { w: 12,  z: 1,    lag: 16 }    // trim coming
  };
  /* the exact step of o'' + 2 z w o' + w^2 o = 0 over dt, as a linear map of (o, o') */
  function springMap(w, z, dt) {
    if (!(dt > 0)) return [1, 0, 0, 1];
    if (z < 0.999) {
      const wd = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = Math.cos(wd * dt), s = Math.sin(wd * dt) / wd;
      return [e * (c + z * w * s), e * s, -e * w * w * s, e * (c - z * w * s)];
    }
    if (z <= 1.001) { const e = Math.exp(-w * dt); return [(1 + w * dt) * e, dt * e, -w * w * dt * e, (1 - w * dt) * e]; }
    const q = Math.sqrt(z * z - 1), r1 = -w * (z - q), r2 = -w * (z + q), e1 = Math.exp(r1 * dt), e2 = Math.exp(r2 * dt), dr = r1 - r2;
    return [(r1 * e2 - r2 * e1) / dr, (e1 - e2) / dr, r1 * r2 * (e2 - e1) / dr, (r1 * e1 - r2 * e2) / dr];
  }
  /* one step of the offset (o, v) pulled by a spring towards the guide g, which lets go at rate lag:
     o'' + 2 z w o' + w^2 o = w^2 g, g' = -lag g. Writes [o, v, g] into out. */
  function springStep(out, m, o, v, g, w, z, lag, dt) {
    if (!lag || g === 0) { out[0] = m[0] * o + m[1] * v; out[1] = m[2] * o + m[3] * v; out[2] = 0; return out; }
    const P = w * w / (lag * lag - 2 * z * w * lag + w * w) * g, e = Math.exp(-lag * dt), oh = o - P, vh = v + lag * P;
    out[0] = m[0] * oh + m[1] * vh + P * e; out[1] = m[2] * oh + m[3] * vh - lag * P * e; out[2] = g * e;
    return out;
  }

  /* ---------- One shape, many ways to write it ----------
     A drop's numbers are not unique: every shape here is the same turned half a turn, each of its axes can be
     mirrored, a round drop is the same turned any amount and a square one a quarter turn. The springs work on
     the numbers, so before a drop takes a new target both are written the nearest way round; and a target that
     turns past a half turn (a piece of Working seen edge-on) is kept on the same side, so it never spins or
     flattens on its way. */
  const sgn = v => v < 0 ? -1 : 1;
  /* T turned by whole half turns to sit within a quarter turn of ref; the frame negated with it, so the drop's
     matrix stays exactly the same */
  function alignExact(T, ref) {
    let d = wrapPi(T[TH] - ref), flip = false;
    if (d > Math.PI / 2) { d -= Math.PI; flip = true; } else if (d <= -Math.PI / 2) { d += Math.PI; flip = true; }
    T[TH] = ref + d;
    if (flip) { T[SX] = -T[SX]; T[SY] = -T[SY]; T[SH] = -T[SH]; }
  }
  const size = d => Math.max(Math.abs(d[SX]), Math.abs(d[SY]) + Math.abs(d[SH])) * Math.max(d[BX], d[BY], d[WS] > 0 ? d[SA] : 0);
  function radius(d) { const s = Math.sqrt(Math.abs(d[SX] * d[SY])); return s * (d[WS] > 0.5 ? Math.max(0, d[SA]) : Math.sqrt(Math.max(0, d[BX]) * Math.max(0, d[BY]))); }
  function isIso(d) { const a = Math.abs(d[SX]), b = Math.abs(d[SY]), m = Math.max(a, b); return Math.abs(a - b) <= 0.02 * m && Math.abs(d[SH]) <= 0.02 * m; }
  function isRound(d) {
    if (size(d) < 1e-4) return true;
    if (!isIso(d)) return false;
    const m = Math.max(d[BX], d[BY]), box = Math.abs(d[BX] - d[BY]) <= 0.02 * m && d[RR] >= 0.98 * Math.min(d[BX], d[BY]), sup = Math.abs(d[SN] - 2) < 0.05;
    return d[WS] <= 0.01 ? box : d[WS] >= 0.99 ? sup : box && sup;
  }
  const isSquare = d => isIso(d) && Math.abs(d[BX] - d[BY]) <= 0.02 * Math.max(d[BX], d[BY]);
  /* D (and its velocity V) rewritten as the same picture, as near T's numbers as it can be. Returns true when
     D is round, so its turn means nothing and its turning speed should be the target's. */
  function rewrite(D, V, T) {
    const round = isRound(D);
    if (round) D[TH] = T[TH];
    else if (isSquare(D)) { const q = Math.PI / 2, d = D[TH] - T[TH]; D[TH] = T[TH] + (d - q * Math.round(d / q)); }
    if (sgn(D[SX]) !== sgn(T[SX])) { D[SX] = -D[SX]; V[SX] = -V[SX]; }
    if (sgn(D[SY]) !== sgn(T[SY])) { D[SY] = -D[SY]; D[SH] = -D[SH]; V[SY] = -V[SY]; V[SH] = -V[SH]; }
    return round;
  }

  /* ---------- The grammar of change (as the approved runtime) ----------
     Everything passes through Idle's dot: a change gathers the old picture into the dot, clockwise from the
     top (the dot itself forms where the picture is nearest the centre), and the new one buds out of it the
     same way round. Two pictures of the same count (and neither made to
     pass through the dot) change shape for shape, paired by the Hungarian method. A picture coming from nothing
     grows out of the centre. Trim takes no part: the old trim shrinks away where it is as a change begins and
     the new trim grows in as it ends. The timings are the approved ones; the springs carry them, and the new
     picture buds out as soon as they have the old one in the dot (LAND). */
  const HUB = G.R * FRAME;
  const T = { direct: 0.8, stagger: 0.03, gather: 0.5, emerge: 0.62, sweep: 0.02, grow: 0.75, vanish: 0.35 };
  const pace = (step, n) => Math.min(step, (n > 14 ? 0.25 : 0.4) / Math.max(1, n - 1));
  const DENSE = 14;
  /* In the dot, one drop (the core) is the dot itself and the others wait inside it at INNER of its size: a heap
     of drops all the same size would swell the smooth union, which adds a little ink wherever two surfaces meet. */
  const INNER = 0.6;
  const CORE_NEAR = 0.75;   // a drop this much nearer the centre than the first at the top becomes the dot instead
  /* The gather's springs keep to its time (stiffer for a quicker gather), but they have the old picture in the dot long
     before that time is up: a drop on SPRINGS.gather has come about 85% of its way by 0.6 of it, and inside the dot it no
     longer shows. So the new picture buds out LAND of the gather's time after its last drop sets off, as the old one
     lands, rather than at the end of the time, after the dot has stood still. (A drop that waits for another to pour
     in first swells at 0.55 of it, before that.) */
  const LAND = 0.6;
  const H_VEL = 1 / 120;    // how far ahead and behind a target is read to know its speed (see retarget)
  /* Clockwise from the top, as the runtime orders shapes. A drop goes by where its move shows: where it is, or for one
     at the centre, where it is going (towards: its new mark, in a change shape for shape). One that stays at the
     centre goes first (Recording's dot, growing from nothing), or last where nothing of it moves (last: in a gather,
     a drop in the dot already and at least INNER of its size, as an orb not yet peeled away; in the emerge, the mark
     the dot itself becomes, so the dot stays whole until the picture is out of it). In a gather the dot itself is
     made the core, so it keeps its place and size from the start, whatever its rank. Drops at the centre keep their
     clockwise order among themselves. An angle is read to a billionth of a radian, and a hair short of a full turn
     is the top: a mark at the top ranks first however its clock was reached, so rounding in the clock cannot shift
     the sweep by one place. */
  const sweepRank = (pts, towards, last) => {
    const angle = ([x, y]) => { const a = Math.round(wrap(Math.atan2(y, x) + Math.PI / 2, TAU) * 1e9) / 1e9; return a >= TAU - 1e-9 ? 0 : a; };
    const off = ([x, y]) => Math.hypot(x, y) >= 0.01;
    const ang = pts.map((q, i) => {
      if (off(q)) return angle(q);
      const t = towards && towards[i];
      if (t && off(t)) return angle(t);
      const a = Math.hypot(q[0], q[1]) > 1e-9 ? angle(q) : 0;
      return last && last[i] ? 2 * TAU + a : a - TAU;
    });
    const idx = ang.map((a, i) => i).sort((i, j) => ang[i] - ang[j]); const rank = []; idx.forEach((i, r) => { rank[i] = r; }); return rank;
  };
  /* minimum-cost matching (Hungarian method). A cost that is not a number (a picture with no place) is taken as very
     large, as with no such number the search never ends. */
  function hungarian(C) {
    const n = C.length, u = new Array(n + 1).fill(0), v = new Array(n + 1).fill(0), p = new Array(n + 1).fill(0), way = new Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      p[0] = i; let j0 = 0; const minv = new Array(n + 1).fill(Infinity), used = new Array(n + 1).fill(false);
      do {
        used[j0] = true; const i0 = p[j0]; let delta = Infinity, j1 = 0;
        for (let j = 1; j <= n; j++) if (!used[j]) { const c0 = C[i0 - 1][j - 1], c = (Number.isFinite(c0) ? c0 : 1e9) - u[i0] - v[j]; if (c < minv[j]) { minv[j] = c; way[j] = j0; } if (minv[j] < delta) { delta = minv[j]; j1 = j; } }
        for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
        j0 = j1;
      } while (p[j0] !== 0);
      do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
    }
    const match = new Array(n); for (let j = 1; j <= n; j++) match[p[j] - 1] = j - 1; return match;
  }

  /* ---------- How liquid ----------
     The liquid shows while ink moves: drops fuse with a neck as they meet and part (goo), run long in the
     direction they go (stretch, keeping their area), the outline trembles a little (wobble) and the light
     brightens (glow). It all comes from the speed of the change itself, so it is nothing as a drop sets off and
     nothing when it lands. rest adds a little of it to the states' own motion; at 0 a state at rest is drawn
     exactly as approved. */
  const PRESETS = {
    approved: { rest: 0, goo: 1, stretch: 1, wobble: 1, glow: 1 },
    liquid:   { rest: 0.6, goo: 1.5, stretch: 1.15, wobble: 1.25, glow: 1.2 },
    crisp:    { rest: 0, goo: 0, stretch: 0, wobble: 0, glow: 0 }
  };
  const LIQ = { goo: 0.02, gooCap: 0.55, vRef: 1.1, stretch: 0.18, stretchMax: 0.32, wobble: 0.0028, restGoo: 0.008, restWobble: 0.0011, glowRim: 0.2, glowFlow: 0.9, glowSheen: 0.35 };
  /* a preset's name, or a mix of some of its numbers (the rest as approved) */
  const mixOf = v => {
    if (typeof v === 'string' && !PRESETS[v] && root.console) console.warn('InHere liquid avatar: there is no liquid preset "' + v + '", so it is drawn as approved.');
    return Object.assign({}, PRESETS.approved, typeof v === 'string' ? PRESETS[v] : v || {});
  };
  /* When a drop takes a new target, its cues (goo, stretch) would leap with it: they read the drop's speed against
     its target, and a drop that rode a moving mark is suddenly moving fast against the next. The leap is carried
     as a correction that fades at this rate, as the guide lets go of a drop's old place. */
  const CUE_EASE = 16;
  const CALM = 0.7, OFF_PACE = 0.5;   // the light's clock, as the runtime's: offline it moves at half the pace
  const VMAX = 40;
  const clampV = v => v > VMAX ? VMAX : v < -VMAX ? -VMAX : v;
  const cloneG = g => AV.blendG([[g, 1]]);
  /* A listener that throws is reported once, and the other listeners and the frame carry on without it. self is
     what this is inside the listener (onChange is called as the avatar's own method, so there it is the avatar). */
  const failed = new WeakSet();
  function call(f, a, self) {
    try { f.call(self, a); } catch (e) { if (!failed.has(f)) { failed.add(f); if (root.console) console.error('InHere liquid avatar: a listener failed (reported once; the avatar carries on).', e); } }
  }

  /* ---------- The avatar: one motion model for every view ---------- */
  function createAvatar(opts) {
    opts = opts || {};
    const av = {
      speed: 1, paused: false, mic: null,
      gradient: opts.gradient !== false, offline: opts.offline != null ? !!opts.offline : !!(opts.agent && opts.agent.status && opts.agent.status.offline),
      offlinePalette: opts.offlinePalette || AV.OFF_DEFAULT, offlineRing: opts.offlineRing || 'grey',
      views: [], frame: null, onChange: null, agent: null
    };
    /* liquid can be set at any time, to a preset's name or a mix, as at creation. A mix set later is kept as the
       caller's own object, so a tuning panel can go on changing its numbers and the liquid follows. Its numbers
       are read afresh whenever they are used (liq): any it leaves out, or that is not a number, is as approved. */
    let liquid = mixOf(opts.liquid);
    Object.defineProperty(av, 'liquid', { enumerable: true, get: () => liquid, set: v => { liquid = v && typeof v === 'object' ? v : mixOf(v); } });
    const LQ = Object.assign({}, PRESETS.approved);
    const liq = () => { for (const k in LQ) { const v = liquid[k]; LQ[k] = Number.isFinite(v) ? v : PRESETS.approved[k]; } return LQ; };
    let now = 0, frameNo = 0, uid = 0, dtLast = 0, slots = [], queue = [], plan = null, cur = null, energy = 0;
    let gMix = av.gradient ? 1 : 0, oMix = av.offline ? 1 : 0, gClock = 7.3, layers = [], gNow = null;
    const fns = {};
    const emit = (ev, a) => { (fns[ev] || []).slice().forEach(f => call(f, a)); };
    av.on = (ev, f) => { (fns[ev] = fns[ev] || []).push(f); return () => { fns[ev] = (fns[ev] || []).filter(g => g !== f); }; };
    const TMP = new Float64Array(NV), TMP2 = new Float64Array(NV), TV = new Float64Array(NV), DR = new Float64Array(NV), VR = new Float64Array(NV), STEP = new Float64Array(3);
    const OLD = new Float64Array(NV), OLD2 = new Float64Array(NV), OLD3 = new Float64Array(NV);
    const VA = new Float64Array(NV), VB = new Float64Array(NV), VS = new Float64Array(NV);

    /* Listening and Recording follow the live level while a microphone is attached (as the runtime's create) */
    const live = (st, t, f) => {
      const m = av.mic;
      if (!st || !st.mic || !m || !m.active) return f();
      E.setMic(d => m.at(d / st.rate), AV.engineTime(st, t));
      try { return f(); } finally { E.setMic(null); }
    };

    /* A play is a state running on its own clock. Its picture is read once a frame, however many drops follow it. */
    const newPlay = (st, t, frozen) => ({ st, clock: t || 0, frozen: !!frozen, halt: null, stamp: -1, m: null, nStamp: -1, n: null, nDir: 1, back: {}, last: null });
    /* A one-shot being left slows to a stop over HALT s and then holds its picture, so the drops still on it slow
       with it rather than stopping dead, and a drop leaving it sets off at the speed it has. Its clock runs at
       1 - ease5 of the time since, as the approved ease hands one picture to the next; the clock is that rate's
       integral, worked out from the time since, so it is the same at any frame rate. Over the stop the clock moves
       on half of it, so near the one-shot's end the stop is shortened to land on the end at most. */
    const HALT = 0.15;
    /* (the pictures a moment either side, read for this frame on the clock as it ran, are read again on the eased one) */
    const halt = p => { const tau = Math.min(HALT, 2 * Math.max(0, p.st.len - p.clock)); if (tau > 0) p.halt = { t0: now, c0: p.clock, tau }; else p.frozen = true; p.nStamp = -1; p.back = {}; };
    const halted = (h, t) => { const s = Math.min(t - h.t0, h.tau), u = s / h.tau; return h.c0 + (s <= 0 ? s : s - h.tau * u * u * u * u * (u * (u - 3) + 2.5)); };
    function marksOf(p) { if (p.stamp !== frameNo) { p.m = live(p.st, p.clock, () => marksAt(p.st, p.clock)); p.stamp = frameNo; } return p.m; }
    /* The picture a moment later (or, at the very end of a loop or one-shot, a moment before), to read a target's
       speed; for near < 0, the picture -near * H_VEL before, or null where there is none (before a one-shot began,
       or behind a loop's seam). Never across a loop's seam: a loop ends on the picture it began with, but not
       always with each mark in the same place in the list. A one-shot slowing to a stop is read on its eased clock. */
    function marksNear(p, near) {
      if (p.frozen) { p.nDir = 1; return marksOf(p); }
      const L = p.st.len, c = p.clock, h = p.halt;
      if (near < 0) {
        const e = p.back[near] || (p.back[near] = { stamp: -1, m: null });
        if (e.stamp !== frameNo) {
          const d = -near * H_VEL, t = h ? halted(h, now - d) : c - d;
          e.m = (p.st.once ? t >= 0 : wrap(c, L) - d >= 0) ? live(p.st, t, () => marksAt(p.st, t)) : null; e.stamp = frameNo;
        }
        return e.m;
      }
      if (p.nStamp !== frameNo) {
        const fwd = !!h || (p.st.once ? c + H_VEL <= L : wrap(c, L) + H_VEL < L), t = h ? halted(h, now + H_VEL) : fwd ? c + H_VEL : Math.max(0, c - H_VEL);
        p.n = live(p.st, t, () => marksAt(p.st, t)); p.nDir = fwd ? 1 : -1; p.nStamp = frameNo;
      }
      return p.n;
    }
    /* Some states hand their marks round between frames: a loop that ends where it began but with every dot one
       place on, a motion drawn in depth order. On screen nothing changes, but a drop following mark j would leap
       to wherever mark j went; so when a play's marks jump, they are matched to where they were a frame ago and
       each drop keeps following the same ink. The targets a change has yet to hand out (waiting in the queue)
       are matched with the rest, or two drops could end up on one mark. */
    function remap(ps) {
      for (const p of ps) {
        const m = marksOf(p), was = p.last; p.last = m;
        if (!was || was === m) continue;
        for (const list of ['main', 'trim']) {
          const a = was[list], b = m[list], n = a.length;
          if (n !== b.length || n < 2 || n > 64) continue;
          let moved = false;
          for (let j = 0; j < n && !moved; j++) if (Math.hypot(a[j].d[X] - b[j].d[X], a[j].d[Y] - b[j].d[Y]) > 0.05) moved = true;
          if (!moved) continue;
          const C = a.map(u => b.map(v => Math.hypot(u.d[X] - v.d[X], u.d[Y] - v.d[Y]) + Math.abs(radius(u.d) - radius(v.d))));
          const mt = hungarian(C);
          let c0 = 0, c1 = 0; for (let j = 0; j < n; j++) { c0 += C[j][j]; c1 += C[j][mt[j]]; }
          if (c1 >= 0.5 * c0) continue;
          const seen = new Set(), rematch = tg => { for (; tg; tg = tg.base) if (tg.k === 'mark' && tg.p === p && tg.list === list && !seen.has(tg)) { seen.add(tg); tg.j = mt[tg.j]; } };
          for (const s of slots) rematch(s.tg);
          for (const e of queue) rematch(e.tg);
        }
      }
    }

    /* Where a drop is going: a live mark of a play, Idle's dot, a point, or another target with its size taken away */
    const MARK = (p, list, j) => ({ k: 'mark', p, list, j });
    const HUBT = r => ({ k: 'hub', r });
    const POINT = (x, y) => ({ k: 'point', x: x || 0, y: y || 0 });
    const ZERO = base => ({ k: 'zero', base });
    const DRAWN = base => ({ k: 'drawn', base });
    const STILL = v => ({ k: 'still', v: Float64Array.from(v) });
    /* writes the target's numbers into out and returns its depth (for pieces), or NaN when it has nothing to show */
    function sample(tg, out, near) {
      switch (tg.k) {
        case 'mark': {
          const m = near ? marksNear(tg.p, near) : marksOf(tg.p), it = m && m[tg.list][tg.j];
          if (!it) return NaN;
          out.set(it.d); out[GAP] = it.gap; return it.z;
        }
        case 'hub': circleInto(out, 0, 0, tg.r); return 0;
        case 'point': circleInto(out, tg.x, tg.y, 0); return 0;
        case 'still': out.set(tg.v); return 0;
        case 'zero': case 'drawn': {
          const z = sample(tg.base, out, near);
          if (z !== z) return z;
          if (tg.k === 'drawn') { out[X] *= 0.2; out[Y] *= 0.2; }
          out[BX] = out[BY] = out[RR] = out[SA] = 0; out[GAP] = 0;
          return z;
        }
      }
      return NaN;
    }
    const playOf = tg => tg.k === 'mark' ? tg.p : tg.base ? playOf(tg.base) : null;

    /* A slot is one drop on screen: its target, the target's numbers and speed, and the springing offset. cueC is
       the fading correction to how fast its cues read it as running (see CUE_EASE). */
    function makeSlot(kind, tg) {
      const s = { id: ++uid, kind, tg, w: SPRINGS.handover.w, z: 1, lag: 0, dying: false, settled: true, zo: 0, cueC: 0,
        T: new Float64Array(NV), tv: new Float64Array(NV), off: new Float64Array(NV), offV: new Float64Array(NV), gd: new Float64Array(NV), cur: new Float64Array(NV) };
      const z = sample(tg, s.T);
      if (z !== z) circleInto(s.T, 0, 0, 0); else s.zo = z;
      s.cur.set(s.T); slots.push(s); return s;
    }
    /* a drop budding off another: the same in every number, so nothing shows until the two part */
    function cloneSlot(o) {
      const s = { id: ++uid, kind: o.kind, tg: o.tg, w: o.w, z: o.z, lag: o.lag, dying: false, settled: o.settled, zo: o.zo, cueC: o.cueC,
        T: Float64Array.from(o.T), tv: Float64Array.from(o.tv), off: Float64Array.from(o.off), offV: Float64Array.from(o.offV), gd: Float64Array.from(o.gd), cur: Float64Array.from(o.cur) };
      slots.push(s); return s;
    }
    /* how fast a drop runs, as its cues read it: its speed against its target (and how fast it changes size), and
       with rest, a share of its target's own speed. The share of its way a carry takes (cyV, see carry) counts as
       its speed against its target, as it would if the spring took it. */
    const cyV = (s, i) => s.cy ? s.cy.v[i] : 0;
    /* its target's own speed across the screen: its mark's, read from the mark's motion on its own clock over H_VEL
       ahead (as a change reads it: see retarget), not from how far it moved in the last frame, so it is the same at
       any frame rate; and while a carry takes the drop along its old mark's motion, that motion's (cyM, see carry),
       which is most of how it goes as a change begins. A target that does not move (the dot, a point) has none of
       its own; one that leaps within H_VEL (a mark handed on), or that reads as no picture, keeps the last frame's. */
    const MA = new Float64Array(NV), MB = new Float64Array(NV), MV = [0, 0];
    const cyM = (s, i) => s.cy ? s.cy.w[i] : 0;
    function markV(s) {
      const p = playOf(s.tg);
      MV[0] = cyM(s, X); MV[1] = cyM(s, Y);
      if (!p) return MV;
      MV[0] = s.tv[X] - cyV(s, X); MV[1] = s.tv[Y] - cyV(s, Y);
      const a = sample(s.tg, MA), b = a === a ? sample(s.tg, MB, 1) : NaN;
      if (b === b) { const k = p.nDir / H_VEL, x = (MB[X] - MA[X]) * k, y = (MB[Y] - MA[Y]) * k; if (Math.hypot(x, y) <= 12) { MV[0] = x + cyM(s, X); MV[1] = y + cyM(s, Y); } }
      return MV;
    }
    const runOf = s => {
      const rest = liq().rest, mv = rest > 0 ? markV(s) : null;
      return Math.hypot(s.offV[X] + cyV(s, X), s.offV[Y] + cyV(s, Y)) + 0.25 * (Math.abs(s.offV[BX] + cyV(s, BX)) + Math.abs(s.offV[BY] + cyV(s, BY))) + (mv ? rest * 0.5 * Math.hypot(mv[0], mv[1]) : 0);
    };
    /* Inertialization: the drop takes a new target from exactly where it is, at exactly its present speed */
    function retarget(s, tg, spring) {
      const z = sample(tg, TMP);
      if (z !== z) return false;
      alignExact(TMP, s.cur[TH]);
      const zb = sample(tg, TMP2, true), pl = playOf(tg), dir = pl ? pl.nDir : 1;
      TV.fill(0);
      if (zb === zb) {
        alignExact(TMP2, TMP[TH]);
        let ok = true;
        for (let i = 0; i < NV; i++) { TV[i] = dir * (TMP2[i] - TMP[i]) / H_VEL; if (!(Math.abs(TV[i]) <= (i === TH ? 60 : 12))) ok = false; }
        if (!ok) TV.fill(0);          /* a target that leaps (a mark handed on) has no speed to inherit */
      }
      /* Its present speed is its old target's speed and its own against it. The old target's is read from its own
         motion, on its own clock, and not from how far it moved in the last frame, which depends on the frame: a
         drop on a mark that is speeding up would set off faster at one frame rate than at another. It is read over
         H_VEL ahead (as the new target's is above) and H_VEL behind. Where the two agree, the mark moves smoothly and
         their mean is its speed. Where they do not, its motion turns within H_VEL (a mark that sets off or stops at
         once): one read spans the turn and the other does not, and the one that does not is the one nearer a read
         an eighth as long behind, which is how the drop was moving when the change came. A read that leaps (a mark
         handed on) does not count; a number of the old target with nothing to show for it keeps the last frame's
         speed. A one-shot being left slows to a stop (see halt), so a drop on it sets off at the speed it has. */
      const zo = sample(s.tg, OLD), zn = zo === zo ? sample(s.tg, OLD2, true) : NaN, po = playOf(s.tg), dO = po ? po.nDir : 1;
      let v = null, a = -1;
      if (zn === zn) {
        alignExact(OLD, s.T[TH]); alignExact(OLD2, OLD[TH]);
        a = dO > 0 ? speedOf(VA, OLD2, OLD, H_VEL) : speedOf(VA, OLD, OLD2, H_VEL);
        const b = dO > 0 ? readBehind(s.tg, VB, 1) : -1;
        if (a >= 0 && b >= 0 && Math.hypot(VA[X] - VB[X], VA[Y] - VB[Y]) <= 0.5 + 0.5 * Math.min(a, b)) { for (let i = 0; i < NV; i++) VA[i] = (VA[i] + VB[i]) / 2; v = VA; }
        else if (a >= 0 && b >= 0) v = readBehind(s.tg, VS, 0.125) >= 0 && Math.hypot(VB[X] - VS[X], VB[Y] - VS[Y]) < Math.hypot(VA[X] - VS[X], VA[Y] - VS[Y]) ? VB : VA;
        else v = a >= 0 ? VA : b >= 0 ? VB : null;
      }
      DR.set(s.cur);
      for (let i = 0; i < NV; i++) { const x = v ? v[i] : NaN; VR[i] = (Math.abs(x) <= (i === TH ? 60 : 12) ? x : s.tv[i]) + s.offV[i]; }
      /* a drop still carrying (see carry) is moving with what it carries too */
      if (v && s.cy) { const c = s.cy, mN = marksNear(c.p, 1), d = c.p.nDir, mO = marksOf(c.p); for (const i of CARRIED) VR[i] += d * (cyAt(c, mN, now + d * H_VEL, i, OLD[i] + d * H_VEL * v[i]) - cyAt(c, mO, now, i, OLD[i])) / H_VEL; }
      /* A change shape for shape carries the old mark's motion on (see carry): the drop's target is its new mark and
         that motion, so at first it moves with the target as it moved with the old one. It ends before the old loop's
         seam, so it is left out where less than a quarter second of the loop is left: it would hand its speed over
         too fast, and the spring alone does better. Only a change from a picture at rest carries (plan.carry). A drop
         leaving a moving mark also carries a share g of its way to its new mark, in place and size, on the approved
         controller's route (see carry): 0.92 of it from half a frame width a second, less below, and less again, in
         proportion, where the old loop's seam leaves the carry less than T.direct: a carry cut short by the seam leaves
         more of its way to the spring, rather than hurrying the drop there and braking it hard. The share (h) is
         taken off its offset into its target, and its target's speed is that share's (cy.v) and the old mark's. The
         rest springs, so the drop sets off towards its new mark at once and is braked less than on that route alone. */
      let cy = null;
      const tc = po && (po.st.once ? T.direct : Math.min(T.direct, po.st.len - wrap(po.clock, po.st.len)));
      if (spring === SPRINGS.direct && a >= 0 && dO > 0 && s.tg.k === 'mark' && !po.frozen && tc >= 0.25 && plan && plan.carry) {
        const g = 0.92 * Math.min(1, Math.hypot(v[X], v[Y]) / 0.5) * Math.min(1, tc / T.direct);
        cy = { p: po, list: s.tg.list, j: s.tg.j, o: Float64Array.from(OLD), l: Float64Array.from(OLD), g, e: Float64Array.from(DR), n: Float64Array.from(TMP),
          h: new Float64Array(NV), v: new Float64Array(NV), m: Float64Array.from(TV), t0: now, T: tc, ov: Float64Array.of(v[X], v[Y]), w: Float64Array.of(v[X], v[Y]) };
        for (const i of CARRIED) { cy.h[i] = g * (DR[i] - TMP[i]); cy.v[i] = -g * TV[i]; TMP[i] += cy.h[i]; TV[i] -= g * TV[i]; }
        TV[X] += v[X]; TV[Y] += v[Y];
      }
      if (rewrite(DR, VR, TMP)) VR[TH] = TV[TH];
      const run = runOf(s);
      for (let i = 0; i < NV; i++) { s.off[i] = DR[i] - TMP[i]; s.offV[i] = VR[i] - TV[i]; }
      s.gd.set(s.off);                 /* the guide starts where the drop is, and lets go of it */
      s.T.set(TMP); s.tv.set(TV); s.cur.set(DR); s.cy = cy; s.tg = tg;
      s.cueC += run - runOf(s);        /* its cues carry on from where they were (read as the next frame reads them) */
      s.w = spring.w; s.z = spring.z; s.lag = spring.lag || 0; s.zo = z; s.settled = false;
      /* a drop that is moving: its guide starts ahead of it, as far as the spring's damping would carry it, so the
         spring's first pull is nil and the drop eases out of its speed (see Springs) */
      if (s.lag) for (let i = 0; i < NV; i++) s.gd[i] = s.off[i] + 2 * s.z * s.offV[i] / s.w;
      return true;
    }
    /* A target's speed over dt, from a read of it (a) and one dt before (b), into V. Returns how fast its place moves,
       or -1 when it leaps: its place or size moving faster than any mark runs (12 frame widths a second), as a mark
       handed on does. */
    function speedOf(V, a, b, dt) {
      let ok = true;
      for (let i = 0; i < NV; i++) { V[i] = (a[i] - b[i]) / dt; if ((i <= Y || (i >= BX && i <= SA)) && !(Math.abs(V[i]) <= 12)) ok = false; }
      return ok ? Math.hypot(V[X], V[Y]) : -1;
    }
    /* a target's speed over f * H_VEL up to now (OLD), into V, as speedOf; -1 where it has no picture that long ago */
    function readBehind(tg, V, f) {
      const z = sample(tg, OLD3, -f);
      if (z !== z) return -1;
      alignExact(OLD3, OLD[TH]);
      return speedOf(V, OLD, OLD3, f * H_VEL);
    }
    /* the numbers a carry takes on: a drop's place, and the size of its share of its way (see carry) */
    const CARRIED = [X, Y, BX, BY, RR, SA];
    /* how far a carry has taken its drop at time t in number i: along the old mark's motion (place only), read from the
       old play's picture m, and the share of its way from where it was, with its new mark at nw */
    const cyAt = (c, m, t, i, nw) => { const it = m && m[c.list][c.j]; return it ? (1 - ease5((t - c.t0) / c.T)) * ((i <= Y ? it.d[i] - c.o[i] : 0) + c.g * (c.e[i] - nw)) : 0; };
    /* A drop changing shape for shape goes on with its old mark's own motion for a while, fading as the approved ease
       hands one picture to the next (over T.direct), so it flows out of its old motion rather than being braked out
       of it. Its target is the new mark plus how far the old mark has moved since, read on the old play's own clock:
       the same at any frame rate, and nothing at all where the old mark is still. A drop leaving a moving mark also
       goes a share g of its way (see retarget) on the approved controller's route: the same ease mixes where it was
       (e) into its new mark, in place and size. So a ring left while it spins falls into the middle as the approved
       one does and its drops keep apart, rather than meeting there on the spring's own quicker time; the spring
       takes the rest of the way. The drop's look (its goo, stretch and the light's lift) reads how fast that share
       moves (v) as it would read the spring, and how fast the old mark's motion takes it (w) as its target's own speed
       (see markV): it runs long the way it goes. A leap of the new mark (a mark handed on) takes the share with it, as
       it takes the drop. The carry ends before the old loop's seam; a leap of the old mark, or the mark going, ends
       it at once, and what it had carried springs away from there. */
    function carry(s, out, dt) {
      const c = s.cy, u = (now - c.t0) / c.T, k = 1 - ease5(u);
      if (k <= 0) { s.cy = null; return; }
      if (CARRIED.some(i => !(Math.abs(out[i] - c.n[i]) <= 12 * dt + 1e-9))) for (const i of CARRIED) c.e[i] += out[i] - c.n[i];
      /* how fast the share moves (v), as its fade and its new mark's own speed (m) make it: the mark's is read over
         H_VEL ahead, as retarget reads a target's (where the mark leaps within that, the last read stands), so the
         drop's look reads the same at any frame rate */
      const pl = playOf(s.tg), dir = pl ? pl.nDir : 1, fade = 30 * u * u * (1 - u) * (1 - u) / c.T, zb = sample(s.tg, TMP2, true);
      if (zb === zb && CARRIED.every(i => Math.abs(TMP2[i] - out[i]) <= 12 * H_VEL)) for (const i of CARRIED) c.m[i] = dir * (TMP2[i] - out[i]) / H_VEL;
      for (const i of CARRIED) { const w = c.e[i] - out[i]; c.h[i] = k * c.g * w; c.v[i] = -c.g * (fade * w + k * c.m[i]); c.n[i] = out[i]; }
      const it = marksOf(c.p)[c.list][c.j];
      if (!it || Math.hypot(it.d[X] - c.l[X], it.d[Y] - c.l[Y]) > 12 * dt + 1e-9) {
        for (const i of CARRIED) { const d = (i <= Y ? k * (c.l[i] - c.o[i]) : 0) + c.h[i]; s.off[i] += d; s.gd[i] += d; }
        s.cy = null; s.settled = false; return;
      }
      /* how fast the old mark's motion takes the drop (w), as the fade lets it: the mark's own speed (ov) is read over
         H_VEL ahead on the old play's clock, as markV reads a mark's (where the mark leaps within that, the last read
         stands), so it reads the same at any frame rate */
      const ah = marksNear(c.p, 1), jt = ah && ah[c.list][c.j], d0 = c.p.nDir;
      if (jt && Math.hypot(jt.d[X] - it.d[X], jt.d[Y] - it.d[Y]) <= 12 * H_VEL) { c.ov[X] = d0 * (jt.d[X] - it.d[X]) / H_VEL; c.ov[Y] = d0 * (jt.d[Y] - it.d[Y]) / H_VEL; }
      for (const i of [X, Y]) c.w[i] = k * c.ov[i] - fade * (it.d[i] - c.o[i]);
      for (const i of CARRIED) { if (i <= Y) { c.l[i] = it.d[i]; out[i] += k * (it.d[i] - c.o[i]); } out[i] += c.h[i]; }
    }
    function kill(s, tg, spring) {
      if (s.dying) return;
      if (!retarget(s, tg, spring || SPRINGS.shrink)) { const v = Float64Array.from(s.cur); v[BX] = v[BY] = v[RR] = v[SA] = 0; v[GAP] = 0; retarget(s, STILL(v), spring || SPRINGS.shrink); }
      s.dying = true;
    }
    function stepSlot(s, dt) {
      if (!s.settled && dt > 0) {
        const m = springMap(s.w, s.z, dt);
        let big = 0;
        for (let i = 0; i < NV; i++) {
          springStep(STEP, m, s.off[i], s.offV[i], s.gd[i], s.w, s.z, s.lag, dt);
          s.off[i] = STEP[0]; s.offV[i] = STEP[1]; s.gd[i] = STEP[2];
          const a = (Math.abs(STEP[0]) + Math.abs(STEP[2])) * (i === TH ? 0.05 : 1) + Math.abs(STEP[1]) * 0.02;
          if (a > big) big = a;
        }
        /* a paper gap that is going goes in about a tenth of a second, so no hairline is left inside fused ink */
        if (s.T[GAP] <= 0 && s.off[GAP] !== 0) { const e = Math.exp(-dt * 24); s.off[GAP] *= e; s.offV[GAP] *= e; s.gd[GAP] *= e; }
        if (big < 1e-6) { s.off.fill(0); s.offV.fill(0); s.gd.fill(0); s.settled = true; }
      }
      if (s.cueC) { s.cueC *= Math.exp(-CUE_EASE * dt); if (Math.abs(s.cueC) < 1e-5) s.cueC = 0; }
      /* The target's speed, from how far it moved: not when it leapt (faster than any mark runs, 12 frame widths
         a second), as a mark handed on does, and not over a step too short to tell; then the last speed stands.
         Too short is under a microsecond. A frame can be cut that fine (see tick), and over so short a step a
         clock that has run for weeks has too few digits left to tell a mark's speed. Anything longer counts:
         slow motion on a fast display steps well under a millisecond, and a drop riding a mark must still
         know how fast it goes, or it stops dead when a change begins. */
      const z = sample(s.tg, TMP);
      if (z === z) {
        alignExact(TMP, s.T[TH]);
        if (s.cy) carry(s, TMP, dt);
        if (dt > 1e-6 && Math.hypot(TMP[X] - s.T[X], TMP[Y] - s.T[Y]) <= 12 * dt) for (let i = 0; i < NV; i++) s.tv[i] = clampV((TMP[i] - s.T[i]) / dt);
        s.T.set(TMP); s.zo = z;
      } else s.tv.fill(0);
      for (let i = 0; i < NV; i++) s.cur[i] = s.T[i] + s.off[i];
    }

    /* ---------- Plans ---------- */
    /* a step of a change, at time t; tg is the target it will hand out, if any (so remap can keep it right) */
    const at = (t, fn, tg) => { queue.push({ t, fn, tg }); queue.sort((a, b) => a.t - b.t); };
    const mains = () => slots.filter(s => s.kind === 'main' && !s.dying);
    const trims = () => slots.filter(s => s.kind === 'trim' && !s.dying);
    const xy = d => [d[X], d[Y]];
    const farFrom = (ds, r) => { let m = 0; for (const d of ds) m = Math.max(m, Math.hypot(d[X], d[Y]) + Math.abs(radius(d) - r)); return m; };
    /* 'change' (and onChange) is told of each new state once, and once more when the screen goes dark after
       Turn off: a change landing, or starting again, is not news. A listener that changes the state as it hears of
       one (set() from inside it) has the new state told at once, to every listener; the old one then goes no
       further, so the listeners after it hear the states in order, ending with the one it shows. */
    let told = null, tells = 0;
    function notify() {
      const s = av.state(), key = plan || cur ? s : 'blank';
      if (key === told) return;
      told = key;
      const n = ++tells;
      if (av.onChange) call(av.onChange, s, av);
      for (const f of (fns.change || []).slice()) { if (tells !== n) break; call(f, s); }
    }
    av.state = () => plan ? (plan.mode === 'vanish' ? 'on' : plan.B.id) : cur ? cur.st.id : 'off';

    /* A status changes the avatar from the frame after it is sent: the change is set up as that frame begins (or at
       once, if it is sent from one of a frame's own steps), from the picture as it is then. Until then it waits
       (pend): the avatar already says it is on its way (state, info, the change event), and a second status before
       it begins takes its place, as if the first had never been sent. So two statuses in the same frame play as the
       second alone, whether the app sent both or the agent timed the first, and one that goes back to the picture
       showing (or to the change already on its way) leaves that as it was. */
    function set(id) {
      const B = AV.byId(id);
      if (!B) return false;
      const pend = plan && plan.pend ? plan : null, was = pend ? pend.was : plan;
      if (pend && pend.B === B && !B.once) return false;                                   // already asked for
      const there = was ? was.B === B && !B.once : cur ? cur.st === B && !B.once : B.id === 'off';
      if (there && !pend) return false;                        // already there (or dark), or on the way
      if (pend) queue = queue.filter(q => q !== pend.step);
      if (there) { plan = was; notify(); return true; }        // back to what showed before the other was asked for
      const P = { B, t0: now, dur: 0, mode: modeOf(B, was), play: null, was, pend: true };
      P.step = { t: now, fn: () => begin(P) };
      queue.unshift(P.step);
      plan = P; notify();
      return true;
    }
    /* how a change to B goes from what shows: through the dot to Turn on (vanish), growing on an empty screen, drop to
       drop where the two pictures have as many drops, or else through the dot */
    function modeOf(B, was) {
      if (B.id === 'on') return 'vanish';
      const A = mains(), leaving = was ? was.B : cur ? cur.st : null, nB = live(B, 0, () => marksAt(B, 0)).main.length;
      return !A.length ? 'grow' : !(B.viaDot || (leaving && leaving.viaDot)) && A.length === nB && nB <= 120 ? 'direct' : 'hub';
    }
    function begin(P) {
      if (plan !== P) return;
      const was = P.was, leaving = was ? was.B : cur ? cur.st : null, scaleA = leaving ? leaving.scale : 1, B = P.B;
      P.pend = false; P.was = P.step = null;
      queue = [];                                                    // a new status replaces what was left of the last change
      if (cur && cur.st.once && !cur.frozen && !cur.halt) halt(cur); // a one-shot being left slows to a stop and holds its picture
      for (const s of trims()) kill(s, ZERO(s.tg));
      const A = mains();
      /* a change that cuts another short starts from the picture as it is, as the approved controller's starts from
         its frozen picture: it carries no old motion on (see carry) */
      P.carry = !was;
      P.mode = modeOf(B, was);
      if (P.mode === 'vanish') planVanish(A, scaleA);
      else {
        const FB = live(B, 0, () => marksAt(B, 0));
        if (P.mode === 'direct') planDirect(A, B, FB); else if (P.mode === 'grow') planGrow(B); else planHub(A, B, scaleA, FB);
      }
      if (plan) lightTo(plan);     // (Turn on on an empty screen has begun already, light and all)
      notify();
    }
    /* What begin() will make of a change that waits to begin, for info(): worked out the same way, from the picture
       showing now (with a live microphone the new state's first picture is read again as the change begins, so the
       length can then differ a little). Null for Turn on on an empty screen, which begins at once. */
    function preview(P) {
      const was = P.was, leaving = was ? was.B : cur ? cur.st : null, scaleA = leaving ? leaving.scale : 1, B = P.B, A = mains(), mode = modeOf(B, was);
      if (mode === 'vanish') { if (!A.length) return null; const dur = gatherEnd(gatherTimes(A, HUB * scaleA)) + T.vanish; return { mode, dur, clock: -dur }; }
      const FB = live(B, 0, () => marksAt(B, 0));
      if (mode === 'hub') { const t2 = gatherEnd(gatherTimes(A, HUB * scaleA), true), dur = t2 + budTime(FB.main, B); return { mode, dur, clock: B.once ? -dur : -t2 }; }
      const dur = mode === 'direct' ? T.direct + directTimes(A, FB).last : T.grow + growTimes(FB.main).last;
      return { mode, dur, clock: B.once ? -dur : 0 };
    }
    /* When each drop sets off, worked out from the picture showing (the change's plan follows it, and so does info()
       for a change that has still to begin, see preview): drop to drop, clockwise from the top; but a drop on its way
       to become the dot (a change through the dot cut short) goes first, or it would swell on in the middle while the
       others set off */
    function directTimes(A, FB) {
      const match = hungarian(A.map(s => FB.main.map(m => Math.hypot(s.cur[X] - m.d[X], s.cur[Y] - m.d[Y]))));
      const rank = sweepRank(A.map(s => xy(s.cur)), A.map((s, i) => xy(FB.main[match[i]].d))), step = pace(T.stagger, A.length);
      const dl = A.map((s, i) => s.tg && s.tg.k === 'hub' && s.tg.r > HUB * 0.8 ? 0 : rank[i] * step);
      return { match, dl, last: latest(dl) };
    }
    /* growing on an empty screen, clockwise from the top */
    function growTimes(m) {
      const rank = sweepRank(m.map(it => xy(it.d))), step = pace(T.stagger, m.length), dl = m.map((it, j) => rank[j] * step);
      return { dl, last: latest(dl) };
    }
    const latest = dl => { let last = 0; for (const d of dl) last = Math.max(last, d); return last; };
    function planDirect(A, B, FB) {
      const p = newPlay(B, 0, !!B.once); plan.mode = 'direct'; plan.play = p; cur = p;
      const D = directTimes(A, FB);
      A.forEach((s, i) => { const tg = MARK(p, 'main', D.match[i]); at(now + D.dl[i], () => retarget(s, tg, SPRINGS.direct), tg); });
      plan.dur = T.direct + D.last;
      growTrims(p, plan.dur);
    }
    function planGrow(B) {
      const p = newPlay(B, 0, !!B.once); plan.mode = 'grow'; plan.play = p; cur = p;
      const m = marksOf(p).main, G = growTimes(m);
      m.forEach((it, j) => { const s = makeSlot('main', POINT(0, 0)), tg = MARK(p, 'main', j); at(now + G.dl[j], () => retarget(s, tg, SPRINGS.grow), tg); });
      plan.dur = T.grow + G.last;
      growTrims(p, plan.dur);
    }
    /* The dot is what covers the centre while the others pour in, so the drop that becomes it has to go on covering
       it as the dot forms. Its own spring's path, with its whole lead, is solved ahead (as stepSlot will move it, for
       half a second at a fine step). If that path keeps it over the centre by the outline's tremble (LIQ.wobble), or
       by half what it covers it by now where that is less (never out to the very edge, where the drawn outline lets
       paper through), it simply becomes the dot. If not (a drop in full flight across or out of the centre as the
       change comes: an orb crossing the middle, Turn on cut short), it is not braked: the dot buds from it where it
       is, still, and grows there, while the drop goes on at its speed, easing out of it as every drop does, and pours
       in like the others (returns true; gather buds). A drop not over the centre yet and coming in takes a lead no
       longer than its way in to cover it, so it does not fly on across the centre and out of the dot as it forms; one
       going out keeps its lead, and its spring brings it back. */
    function holdCentre(s) {
      const m = radius(s.cur) - Math.hypot(s.cur[X], s.cur[Y]);
      if (!(m > 0)) {
        const lx = s.gd[X] - s.off[X], ly = s.gd[Y] - s.off[Y], l = Math.hypot(lx, ly);
        if (lx * s.cur[X] + ly * s.cur[Y] < 0 && l > -m) for (let i = 0; i < NV; i++) s.gd[i] = s.off[i] + (s.gd[i] - s.off[i]) * -m / l;
        return false;
      }
      const keep = Math.min(LIQ.wobble, m / 2), h = 1 / 240, M = springMap(s.w, s.z, h);
      const P = Float64Array.from(s.off), V = Float64Array.from(s.offV), G = Float64Array.from(s.gd), D = new Float64Array(NV), Q = [0, 0, 0];
      for (let n = 0; n < 120; n++) {
        for (let i = 0; i < NV; i++) { springStep(Q, M, P[i], V[i], G[i], s.w, s.z, s.lag, h); P[i] = Q[0]; V[i] = Q[1]; G[i] = Q[2]; D[i] = s.T[i] + P[i]; }
        if (radius(D) - Math.hypot(D[X], D[Y]) < keep) return true;
      }
      return false;
    }
    /* the old picture into the dot: clockwise from the top, quicker for a picture already close to it. Returns when the
       next step can begin: as the old picture lands (land, for the new picture to bud out), or at the end of its time */
    function gather(A, r, land) {
      const G = gatherTimes(A, r), { n, g1, own, dist, core, dl } = G;
      const sp = { w: SPRINGS.gather.w * clamp(T.gather / g1, 1, 2), z: SPRINGS.gather.z, lag: SPRINGS.gather.lag };
      if (n > DENSE) {
        /* a dense picture draws in and shrinks while the dot grows in the middle */
        const hub = makeSlot('main', POINT(0, 0)); retarget(hub, HUBT(r), sp);
        A.forEach((s, i) => at(now + dl[i], () => kill(s, DRAWN(s.tg), sp)));
      } else {
        /* A drop with another of the picture on its way in (a stroke of dots pointing at the dot) keeps its own size
           until it is in, and only then swells to wait inside: so a stroke is drawn into the dot, rather than piling up
           into a thick worm on the way. The others swell as they come, as the liquid does. */
        const behind = i => A.some((o, j) => {
          if (j === i || j === core || !(dist[j] < dist[i])) return false;
          const ax = A[i].cur[X] / dist[i], ay = A[i].cur[Y] / dist[i], along = o.cur[X] * ax + o.cur[Y] * ay, off = Math.abs(o.cur[Y] * ax - o.cur[X] * ay);
          return along > 0 && off < 1.5 * (own[i] + own[j]);
        });
        A.forEach((s, i) => {
          if (i !== core && own[i] < r * INNER && behind(i)) {
            at(now + dl[i], () => retarget(s, HUBT(own[i]), sp));
            at(now + dl[i] + 0.55 * g1, () => retarget(s, HUBT(r * INNER), sp));
          } else at(now + dl[i], () => {
            if (!retarget(s, HUBT(i === core ? r : r * INNER), sp) || i !== core || !holdCentre(s)) return;
            const b = cloneSlot(s); b.bud = s; b.offV.fill(0); b.gd.set(b.off); b.cueC += runOf(s) - runOf(b);   // its cues carry on; the two blend only as they part (see compose)
            retarget(s, HUBT(r * INNER), sp);
          });
        });
      }
      return gatherEnd(G, land);
    }
    const gatherEnd = (G, land) => G.n ? G.last + (land ? LAND : 1) * G.g1 : 0;
    /* when each drop of the old picture sets off into the dot, and which becomes it */
    function gatherTimes(A, r) {
      const n = A.length, g1 = T.gather * clamp(farFrom(A.map(s => s.cur), r) / 0.08, 0.2, 1);
      const rank = sweepRank(A.map(s => xy(s.cur)), null, A.map(s => radius(s.cur) >= r * INNER)), step = pace(T.sweep, n) * g1 / T.gather;
      let core = -1, own = null, dist = null;
      if (n <= DENSE) {
        /* One drop becomes the dot and the rest pour into it, clockwise from the top. The dot is the biggest drop
           over the centre, and it goes first: so a dot that is there already (a change cut short in the dot,
           Speaking's bars stacked up) stays the dot at its size, as emerge keeps the biggest, rather than shrinking
           to wait inside while a smaller drop swells in its place. A drop is over the centre when it covers it by
           more than a quarter of its radius: one that only reaches past the centre would leave paper there as it
           swells into the dot. With no drop over the centre it is the first at the top, or one much nearer the
           centre than that (CORE_NEAR): in a ring they are all as near, so it is the first at the top; in a picture
           with ink near the middle (Complete's tick) the dot swells there, rather than at a far end of the picture
           and then swinging in. Of drops as near to a billionth the bigger is the nearer, and drops as big go by the
           sweep, so rounding never picks the dot. */
        own = A.map(s => radius(s.cur)); dist = A.map(s => Math.hypot(s.cur[X], s.cur[Y]));
        const beats = (a, b, i, j) => a > b + 1e-9 || (a >= b - 1e-9 && rank[i] < rank[j]);
        const nearer = (i, j) => dist[i] < dist[j] - 1e-9 || (dist[i] <= dist[j] + 1e-9 && beats(own[i], own[j], i, j));
        A.forEach((s, i) => { if (own[i] - dist[i] > Math.max(own[i] / 4, 1e-9) && (core < 0 || beats(own[i], own[core], i, core))) core = i; });
        if (core < 0) {
          core = 0; rank.forEach((k, i) => { if (k < rank[core]) core = i; });
          let near = core; dist.forEach((d, i) => { if (nearer(i, near)) near = i; });
          if (dist[near] < CORE_NEAR * dist[core] - 1e-9) core = near;
        }
      }
      /* (a dense picture has no drop that becomes the dot: it grows in the middle) */
      const dl = A.map((s, i) => i === core ? 0 : rank[i] * step);
      return { n, g1, own, dist, core, dl, last: latest(dl) };
    }
    /* how long a picture takes to bud out of the dot, as emerge times it */
    function budTime(m, B) {
      const g2 = T.emerge * clamp(farFrom(m.map(it => it.d), HUB * B.scale) / 0.08, 0.2, 1);
      return g2 + Math.max(0, m.length - 1) * pace(T.sweep, m.length) * g2 / T.emerge;
    }
    function planHub(A, B, scaleA, FB) {
      plan.mode = 'hub';
      const t2 = gather(A, HUB * scaleA, true), pl = plan;
      /* the new state's clock starts as its picture buds out, and info().clock counts to it (below 0 until then) */
      plan.t2 = t2; plan.dur = t2 + budTime(FB.main, B);     // until the new picture is out of the dot (emerge sets it exactly)
      at(now + t2, () => emerge(pl, B));
    }
    /* the new picture buds out of the dot, the same way round */
    function emerge(pl, B) {
      const p = newPlay(B, 0, !!B.once); pl.play = p; cur = p;
      const m = marksOf(p).main, nB = m.length, hubs = mains();
      const g2 = T.emerge * clamp(farFrom(m.map(it => it.d), HUB * B.scale) / 0.08, 0.2, 1);
      const rank = sweepRank(m.map(it => xy(it.d)), null, m.map(() => true)), step = pace(T.sweep, nB) * g2 / T.emerge;
      const sp = { w: SPRINGS.emerge.w * clamp(T.emerge / g2, 1, 2), z: SPRINGS.emerge.z, lag: SPRINGS.emerge.lag };
      let last = 0;
      if (nB > DENSE) {
        m.forEach((it, j) => { const tg = MARK(p, 'main', j), s = makeSlot('main', DRAWN(tg)), dl = rank[j] * step; last = Math.max(last, dl); at(now + dl, () => retarget(s, tg, sp), tg); });
        hubs.forEach(s => kill(s, POINT(0, 0), { w: 6, z: 1 }));
      } else {
        if (!hubs.length) hubs.push(makeSlot('main', HUBT(HUB * B.scale)));
        /* The dot buds: drops leave it one by one, clockwise from the top, and the core (the dot itself) goes last,
           to the mark at the centre if there is one, so the dot stays whole until the picture is out of it. The
           marks take the drops waiting inside the dot; with more marks than drops, new ones wait there too. */
        let core = hubs[0]; for (const s of hubs) if (radius(s.cur) > radius(core.cur)) core = s;
        let cj = -1, bestC = 0.05;
        m.forEach((it, j) => { const c = Math.hypot(it.d[X], it.d[Y]); if (c < bestC) { bestC = c; cj = j; } });
        if (cj < 0) m.forEach((it, j) => { if (cj < 0 || rank[j] > rank[cj]) cj = j; });
        const inner = hubs.filter(s => s !== core), use = new Array(nB), rIn = radius(core.cur) * INNER;
        const order = m.map((it, j) => j).sort((a, b) => rank[a] - rank[b]);
        const near = (list, d) => { let bi = 0, bd = Infinity; list.forEach((s, i) => { const e = Math.hypot(s.cur[X] - d[X], s.cur[Y] - d[Y]); if (e < bd) { bd = e; bi = i; } }); return bi; };
        use[cj] = core;
        for (const j of order) if (j !== cj) use[j] = inner.length ? inner.splice(near(inner, m[j].d), 1)[0] : makeSlot('main', STILL(Object.assign(new Float64Array(NV), (() => { const v = new Float64Array(NV); circleInto(v, core.cur[X], core.cur[Y], rIn); return v; })())));
        for (const s of inner) kill(s, POINT(core.cur[X], core.cur[Y]), SPRINGS.shrink);    // spare drops sink away inside the dot
        use.forEach((s, j) => { const dl = rank[j] * step, tg = MARK(p, 'main', j); last = Math.max(last, dl); at(now + dl, () => retarget(s, tg, sp), tg); });
      }
      pl.dur = (now - pl.t0) + g2 + last;
      /* the new light was coming in over an estimate of the change; it carries on from where it is, to arrive
         with the ink */
      for (const Lr of layers) if (Lr.src === pl) retime(Lr, pl.t0 + pl.dur);
      growTrims(p, g2 + last);
    }
    /* Turn on begins on an empty screen: the picture gathers into the dot, the dot goes, then it plays */
    function planVanish(A, scaleA) {
      plan.mode = 'vanish';
      if (!A.length) { lightTo(null); startOn(); return; }
      const t2 = gather(A, HUB * scaleA);
      at(now + t2, () => { for (const s of mains()) kill(s, POINT(0, 0), SPRINGS.vanish); });
      at(now + t2 + T.vanish, startOn);
      plan.dur = t2 + T.vanish;
    }
    function startOn() {
      cur = newPlay(AV.byId('on'), 0, false); plan = null;
      layers.push({ src: { play: cur }, fixed: true, t0: now });
      notify();
    }
    function growTrims(p, after) {
      at(now + Math.max(0, after - 0.4), () => {
        marksOf(p).trim.forEach((it, j) => { const s = makeSlot('trim', ZERO(MARK(p, 'trim', j))); retarget(s, MARK(p, 'trim', j), SPRINGS.trimIn); });
      });
    }
    /* a one-shot ends on its next state's first frame, so each drop simply carries on into it (the next state
       starts as far in as the one-shot ran past its end, so its clock does not depend on the frame rate) */
    function handover(nx) {
      const p = newPlay(nx, Math.max(0, cur.clock - cur.st.len), false), m = marksOf(p), A = mains();
      if (A.length !== m.main.length) { set(nx.id); return; }
      const match = hungarian(A.map(s => m.main.map(it => Math.hypot(s.cur[X] - it.d[X], s.cur[Y] - it.d[Y]))));
      A.forEach((s, i) => retarget(s, MARK(p, 'main', match[i]), SPRINGS.handover));
      for (const s of trims()) kill(s, ZERO(s.tg));
      m.trim.forEach((it, j) => { const s = makeSlot('trim', ZERO(MARK(p, 'trim', j))); retarget(s, MARK(p, 'trim', j), SPRINGS.trimIn); });
      cur = p;
      lightTo({ play: p, dur: 0.6, B: nx });
      notify();
    }
    function goBlank() {
      cur = null;
      for (const s of slots) kill(s, ZERO(s.tg));
      lightTo(null);
      notify();
    }
    /* at rest, the drops are the current state's marks, one to one, even as a one-shot adds and drops marks (and
       should two drops ever share a mark, one of them goes) */
    function reconcile() {
      /* (a status sent in this frame, from rest, has not begun: until it does, this frame's picture is what shows, so
         a status the agent sends from inside the frame leaves the frame as one the app sends after it would) */
      if ((plan && !(plan.pend && !plan.was)) || !cur) return;
      const m = marksOf(cur);
      for (const list of ['main', 'trim']) {
        const have = [];
        for (const s of slots) if (!s.dying && s.kind === list && s.tg.k === 'mark' && s.tg.p === cur && s.tg.list === list) { if (have[s.tg.j]) kill(s, ZERO(s.tg)); else have[s.tg.j] = s; }
        const n = m[list].length;
        for (let j = 0; j < n; j++) if (!have[j]) makeSlot(list, MARK(cur, list, j));
        for (let j = n; j < have.length; j++) if (have[j]) have[j].dead = true;
      }
      for (const s of slots) if (!s.dying && !s.dead && !(s.tg.k === 'mark' && s.tg.p === cur)) kill(s, ZERO(s.tg));
    }

    /* ---------- The light ----------
     The screen's light follows the state as the runtime's does: a change hands the light showing over to the
     new state's over the change. The old light goes as the new one comes in (never faster, and never in less
     than 0.6 s), so the screen never dims between the two. The liquid's energy lifts it while ink moves. */
    function lightTo(pl) {
      const inL = pl && pl.mode !== 'vanish' ? { src: pl, t0: now, dur: Math.max(0.05, pl.dur || 0) } : null;
      layers = gNow ? [{ g: gNow, t0: now, out: 0.6, to: inL }] : [];
      if (inL) layers.push(inL);
    }
    /* A light coming in weighs ease5((now - t0) / dur). To end it at another time, it is moved on along the
       same curve from the weight it has now: the light never jumps, and it lands with the ink. */
    function retime(L, end) {
      const u = clamp((now - L.t0) / L.dur, 0, 1), left = end - now;
      if (u >= 1 || !(left > 0)) return;
      L.dur = left / (1 - u); L.t0 = now - u * L.dur;
    }
    const weightIn = L => L.fixed ? 1 : ease5((now - L.t0) / Math.max(1e-3, L.dur));
    /* the light that was showing when a change began goes as the new one comes in, and never in less than 0.6 s,
       so the screen does not dim between the two */
    const goneOut = L => Math.min(L.to ? weightIn(L.to) : 1, ease5((now - L.t0) / L.out));
    function lightNow() {
      const list = [];
      for (const L of layers) {
        let w, g = null;
        if (L.out != null) { w = 1 - goneOut(L); g = L.g; }
        else {
          w = weightIn(L);
          const p = L.src.play;
          g = p ? live(p.st, p.clock, () => AV.gradientAt(p.st, p.clock)) : L.src.B ? AV.gradientAt(L.src.B, 0) : null;
        }
        if (g && w > 0) list.push([g, w]);
      }
      layers = layers.filter(L => L.out == null || goneOut(L) < 1);
      return AV.blendG(list);
    }

    /* ---------- The frame ---------- */
    const BUF = new Float32Array(16 * MAXD);
    function compose(dt) {
      const L = liq(), items = [];
      let eN = 0, eD = 0;
      for (const s of slots) {
        const d = s.cur;
        if (size(d) < 2e-5) continue;
        const r = radius(d), vx = s.offV[X] + cyV(s, X), vy = s.offV[Y] + cyV(s, Y);     // with what a carry takes of its way (see runOf)
        const sp = Math.hypot(vx, vy) + 0.5 * (Math.abs(s.offV[BX] + cyV(s, BX)) + Math.abs(s.offV[BY] + cyV(s, BY))) / 2, mv = L.rest > 0 ? markV(s) : null;
        if (s.kind === 'main') { eN += sp * Math.max(r, 0.01); eD += Math.max(r, 0.01); }
        items.push({ s, d, r, mx: mv ? mv[0] : null, my: mv ? mv[1] : 0, run: Math.max(0, sp + (mv ? L.rest * 0.5 * Math.hypot(mv[0], mv[1]) : 0) + s.cueC), gap: Math.max(0, d[GAP]) });
      }
      const eT = eD ? clamp(eN / eD / LIQ.vRef, 0, 1) : 0;
      energy += (eT - energy) * (dt > 0 ? 1 - Math.exp(-dt / 0.12) : 0);
      /* the order the shader needs: plain drops, then the trim, then pieces back to front (each cuts its gap
         out of what is before it). Plain drops that are going away come after the rest: a drop blends with the
         ink before it, so no drop reaches out with its goo to one that has shrunk to a speck. */
      const plain = [], trim = [], cut = [];
      for (const it of items) (it.s.kind === 'trim' ? trim : it.gap > 1e-5 ? cut : plain).push(it);
      cut.sort((a, b) => a.s.zo - b.s.zo);
      plain.sort((a, b) => (a.s.dying ? 1 : 0) - (b.s.dying ? 1 : 0));
      const order = plain.concat(trim, cut).slice(0, MAXD);
      const raw = [];
      /* how free each drop is: the clear space between it and the nearest other ink, as circles. A drop in flight
         runs long; one that is part of a pool, or just touching one, keeps its shape and fuses instead. Other ink
         counts in proportion to its size, up to half the drop's, so ink shrinking away lets go of the drop as it
         goes; and the space is judged against how far the drop runs in a twentieth of a second, so a fast drop
         rounds up over a few frames as it reaches a pool, not all at once. */
      for (const it of order) {
        const zone = Math.max(0.6 * it.r, 0.006, 0.05 * it.run);
        let free = 1;
        for (const o of order) {
          const wt = o === it ? 0 : clamp(o.r / Math.max(0.5 * it.r, 1e-4), 0, 1);
          if (wt > 0) free = Math.min(free, 1 - wt * (1 - smooth(clamp((Math.hypot(o.d[X] - it.d[X], o.d[Y] - it.d[Y]) - o.r - it.r) / zone, 0, 1))));
        }
        it.free = free;
      }
      /* A drop budding off another (see holdCentre) is the same as it in every number, and two drops in one place
         blend into one swollen by a quarter of their goo all round. So a bud and its parent blend only as they part:
         both drops' goo grows with the distance between them, to all of it at PART apart, and the link goes then, or
         once the parent is no longer drawn. */
      const PART = 0.05, part = new Map();
      for (const it of order) {
        const p = it.s.bud;
        if (!p) continue;
        const pi = order.find(o => o.s === p), f = pi ? Math.hypot(it.d[X] - pi.d[X], it.d[Y] - pi.d[Y]) / PART : 1;
        if (f >= 1) { it.s.bud = null; continue; }
        for (const q of [it.s, p]) part.set(q, Math.min(f, part.has(q) ? part.get(q) : 1));
      }
      order.forEach((it, i) => {
        const s = it.s, main = s.kind === 'main', run = it.run;
        let goo = main ? L.goo * LIQ.goo * clamp(it.r / 0.04, 0.6, 2.4) * smooth(run / LIQ.vRef) + L.rest * LIQ.restGoo : 0;
        goo = Math.min(goo, LIQ.gooCap * L.goo * it.r + Math.min(0.002, it.r)) * (1 - clamp(it.gap / 0.004, 0, 1));    // in proportion to the drop (none, as it vanishes); pieces keep their paper gaps
        if (part.has(s)) goo *= part.get(s);
        let st = null;
        const amt = main ? L.stretch * Math.min(LIQ.stretchMax, LIQ.stretch * run) * clamp(0.07 / Math.max(it.r, 1e-3), 0.25, 1) * (it.gap > 1e-5 ? 0.4 : 1) * it.free : 0;
        /* It runs long the way it goes on screen: its speed against its target, what a carry takes of its way and its
           target's own speed (markV: its mark's, and the old mark's motion a carry takes it along), read the same at
           any frame rate. Where those nearly cancel (a drop held back by its spring as its mark sets off the other
           way, say), it has no clear way to run long in, and where it goes only a little way round a tight bend, its
           stretch would spin about with it: going at under 0.7 of the speed its stretch is read from, it runs less
           long, and under 0.3 it keeps its shape. */
        if (amt > 1e-3) {
          let mx = it.mx, my = it.my;
          if (mx == null) { const v = markV(s); mx = v[0]; my = v[1]; }
          const ux = s.offV[X] + cyV(s, X) + mx, uy = s.offV[Y] + cyV(s, Y) + my, l = Math.hypot(ux, uy), k = amt * smooth((l / Math.max(run, 1e-6) - 0.3) / 0.4);
          if (l > 1e-6 && k > 1e-3) st = { ux: ux / l, uy: uy / l, s: k };
        }
        packInto(BUF, 16 * i, it.d, it.gap, goo, st);
        raw.push({ d: it.d, kind: s.kind });
      });
      return { buf: BUF, n: order.length, trimFrom: plain.length, trimTo: plain.length + Math.min(trim.length, Math.max(0, MAXD - plain.length)), raw };
    }

    /* time passes, up to t: the plays' clocks move on, and a play whose marks are handed round is matched up again */
    function passTo(t) {
      const h = Math.max(0, t - now);
      now = Math.max(now, t); frameNo++;
      const ps = new Set(); for (const s of slots) { const p = playOf(s.tg); if (p) ps.add(p); }
      if (cur) ps.add(cur);
      if (plan && plan.play) ps.add(plan.play);
      for (const s of slots) if (s.cy) ps.add(s.cy.p);
      for (const p of ps) if (p.halt) { p.clock = halted(p.halt, now); if (now >= p.halt.t0 + p.halt.tau) { p.halt = null; p.frozen = true; } } else if (!p.frozen) p.clock += h;
      remap(ps);
      return h;
    }
    /* the steps due by now, in order */
    const runDue = () => { while (queue.length && queue[0].t <= now + 1e-9) queue.shift().fn(); };

    av.tick = function (dt) {
      dt = +dt; if (!(dt > 0 && dt < Infinity)) dt = 0;    // one step of Infinity would stay in every clock for good
      if (av.mic && av.mic.active && av.mic.sample) { av.mic.sample(clock()); frameNo++; }   // a new level: this frame's pictures are read again
      gMix = clamp(gMix + (av.gradient ? 1 : -1) * dt / 0.4, 0, 1);
      oMix = clamp(oMix + (av.offline ? 1 : -1) * dt / 0.7, 0, 1);       /* online and offline change into one another over 0.7 s */
      const sd = dt * av.speed, d = av.paused || !(sd > 0 && sd < Infinity) ? 0 : sd, end = now + d;   // as would a speed of NaN or Infinity
      dtLast = d;
      /* The steps of a change are timed: each drop setting off, the next picture budding out of the dot. The frame
         is cut at each step that falls inside it, so each happens at its own moment, and a change runs the same
         at any frame rate. */
      while (queue.length && queue[0].t < end - 1e-9) {
        if (queue[0].t > now) { const h = passTo(queue[0].t); for (const s of slots) stepSlot(s, h); }
        runDue();
      }
      const left = passTo(end);
      /* a one-shot at its end hands over to its next state, or leaves the screen empty; then comes whatever the
         agent asked for while it played */
      if (!plan && cur && cur.st.once && !cur.frozen && cur.clock >= cur.st.len) {
        const nx = cur.st.next && AV.byId(cur.st.next), h = held;
        held = null;
        if (nx) handover(nx); else goBlank();
        if (h && h !== (nx ? nx.id : 'blank')) set(h);
      }
      for (const s of slots) stepSlot(s, left);
      runDue();
      if (plan && !queue.length && now >= plan.t0 + plan.dur - 1e-9) {
        /* the new state's own clock starts where the change ended, not at this frame, which may be a little later */
        if (plan.play && plan.play === cur && cur.frozen) { cur.frozen = false; cur.clock += Math.max(0, now - (plan.t0 + plan.dur)); }
        for (const L of layers) if (L.src === plan) { L.src = { play: cur }; L.fixed = true; }
        plan = null; notify();
      }
      /* The agent keeps real time, not the animation's (speed and pause are for watching the motion; only its wait
         for Complete's tick follows how fast this avatar shows it), and only one of the avatars that follow it moves
         its clock on. It goes after this frame's steps, and after a change that ends in this frame has ended, so a
         status it sends is as one the app sends between two frames: the change is set up as the next frame begins,
         from this frame's picture (see set). */
      if (av.agent && av.agent.tick && (!av.agent.drivenBy || av.agent.drivenBy(av))) av.agent.tick(dt);
      reconcile();
      slots = slots.filter(s => !s.dead && !(s.dying && size(s.cur) < 2e-4));
      const fr = compose(d), g = lightNow();
      /* the light showing, for the next change to hand over from. What has all but gone from it (too faint to see) is
         let go and lights at the same place are joined, so changes that keep cutting each other short, each before
         the last has landed, do not pile up lights without end. They can still hold more lights at once than the
         shader takes; then the faintest are left out (see packLights). */
      gNow = cloneG(g);
      gNow.lights = lightSlots(gNow.lights, Infinity).filter(o => o.al > 1e-3);
      gNow.blooms = gNow.blooms.filter(o => o.al > 1e-3); gNow.waves = gNow.waves.filter(o => o.al > 1e-3);
      const Lq = liq(), k = Lq.glow * energy;
      if (k > 0) { g.rim = (g.rim || 0) + LIQ.glowRim * k; g.flow = (g.flow == null ? 0.5 : g.flow) * (1 + LIQ.glowFlow * k); g.sheen = (g.sheen == null ? 1 : g.sheen) + LIQ.glowSheen * k; }
      gClock += d * CALM * lerp(1, OFF_PACE, oMix) * (g.flow == null ? 0.5 : g.flow);
      av.frame = Object.assign(fr, { time: now, dt: d, dtReal: dt, energy, light: g, gMix, oMix, gClock,
        wobble: Lq.wobble * LIQ.wobble * energy + Lq.rest * LIQ.restWobble, offlinePalette: av.offlinePalette, offlineRing: av.offlineRing });
      emit('frame', av.frame);
      return av.frame;
    };
    av.render = () => { if (!av.frame) av.tick(0); for (const v of av.views) v.draw(av.frame); };
    av.start = () => {
      if (av.raf) return av;
      let last = null;
      /* the next frame is asked for first, so that stop() called from a listener holds, and something that throws
         costs one frame rather than the loop */
      const loop = t => { av.raf = requestAnimationFrame(loop); const dt = last == null ? 0 : Math.min(0.1, (t - last) / 1000); last = t; av.tick(dt); av.render(); };
      av.raf = requestAnimationFrame(loop);
      return av;
    };
    av.stop = () => { if (av.raf) cancelAnimationFrame(av.raf); av.raf = 0; return av; };
    /* set() and jump() take the avatar where they say, so a state the agent asked for while Turn on played, or was
       about to begin (held, below), is dropped once they take it somewhere */
    av.set = id => { const r = set(id); if (r) held = null; return r; };
    /* straight to a state with no change (for a lab or a test): the drops are its marks at time t */
    av.jump = (id, t) => {
      const B = AV.byId(id);
      queue = []; plan = null; slots = []; held = null;
      if (!B) { cur = null; layers = []; gNow = null; notify(); return; }
      cur = newPlay(B, typeof t === 'number' && isFinite(t) ? t : 0, false);     // a time that is no number (text, NaN, Infinity, a BigInt) is 0
      layers = [{ src: { play: cur }, fixed: true, t0: now }];
      reconcile(); notify();
    };
    /* during a change, clock is the new state's own clock: below 0 until it starts (when its picture buds out of the
       dot, or for a one-shot, Turn on included, when the change ends) */
    const planClock = () => {
      const t = now - plan.t0, p = plan.play;
      return p && !p.frozen ? p.clock : t - (!p && plan.t2 != null && !plan.B.once ? plan.t2 : plan.dur);
    };
    av.info = () => {
      if (plan && plan.pend) {
        const v = preview(plan);
        return v ? { state: av.state(), transition: true, mode: v.mode, t: now - plan.t0, len: v.dur, clock: v.clock, held }
          : { state: plan.B.id, transition: false, t: 0, len: plan.B.len, once: !!plan.B.once, held };
      }
      return plan ? { state: av.state(), transition: true, mode: plan.mode, t: now - plan.t0, len: plan.dur, clock: planClock(), held }
        : cur ? { state: cur.st.id, transition: false, t: cur.clock, len: cur.st.len, once: !!cur.st.once, held } : { state: 'off', blank: true, transition: false };
    };
    av.time = () => now;
    av.energy = () => energy;
    /* how loud the voice is that the state is showing, 0 to 1 (the microphone's, or the designed one) */
    av.level = () => {
      const st = cur && cur.st;
      if (!st) return 0;
      if (st.mic && av.mic && av.mic.active) return av.mic.level ? av.mic.level() : 0;
      const te = AV.engineTime(st, cur.clock);
      if (st.id === 'listening' || st.id === 'recording') return E.fx.level(E.fx.voiceIn, te, 0.35);
      if (st.id === 'speaking') return E.fx.level(E.fx.voiceBars, te, 0.3);
      return 0;
    };
    av.debug = () => slots.map(s => ({ id: s.id, kind: s.kind, k: s.tg.k, dying: s.dying, settled: s.settled, cur: Array.from(s.cur), off: Array.from(s.off),
      cy: s.cy ? { h: Array.from(s.cy.h), v: Array.from(s.cy.v) } : null }));

    /* Turn on plays to its end before the agent's next state, and hands over by itself: the agent's boot can
       end first when the old picture had to clear before Turn on began, and on a slow avatar, while it still
       clears (the change into Turn on, mode 'vanish'). Only power off cuts it short. */
    let held = null;
    function follow(id) {
      /* What shows, or is on its way, leaving out a status sent in this frame that has not begun: the agent's state
         plays as it would alone after it, as a second status in a frame does (see set). Where the agent's state
         leaves the avatar as it is (Turn on or Turn off that it already shows), or waits behind Turn on (held), the
         status before it in this frame is dropped, as set() drops one a second status replaces. */
      const base = plan && plan.pend ? plan.was : plan, shows = base ? (base.mode === 'vanish' ? 'on' : base.B.id) : cur ? cur.st.id : 'off';
      const unpend = () => { if (plan && plan.pend) { queue = queue.filter(q => q !== plan.step); plan = base; notify(); } };
      /* Turn on or Turn off that it already shows, or is changing into, is not asked for again: the app may have
         started it before the agent told of it. Each plays once. */
      if ((id === 'on' || id === 'off') && shows === id && (base || !cur || cur.clock < cur.st.len)) { unpend(); held = null; return; }
      if (id !== 'off' && (base ? base.mode === 'vanish' : cur && cur.st.id === 'on' && !cur.frozen && cur.clock < cur.st.len)) { unpend(); held = id; return; }
      held = null;
      set(id);
    }
    av.detach = () => av;
    if (opts.agent) {
      const ag = av.agent = opts.agent;
      /* It follows the state the agent is in when it hears of a change, each state once, and nothing once detached (a
         listener may detach it as the agent tells of a change). A listener added before it may change the status as
         it hears of a change: where the rules let the new state come at once (an urgent status), the agent tells of it
         at once, and the old one, which reaches the avatar after that, is the agent's no longer; a change the rules
         hold back is told when it comes due. So with the offline flag. */
      let told = ag.state;
      const offs = [ag.on('state', () => { if (av.agent === ag && ag.state !== told) follow(told = ag.state); }),
        ag.on('offline', v => { if (av.agent === ag) av.offline = !!(ag.status ? ag.status.offline : v); }), ag.attach ? ag.attach(av) : null];
      /* once the app moves it itself (set, jump), the next state the agent tells of is followed, even the one it was
         told of last: a status flipped there and back as the agent tells of it leaves it where the agent is. A set()
         that moves nothing (to the state it shows or is on the way to, or to an id that is not a state) changes
         nothing, this included. */
      const set0 = av.set, jump0 = av.jump;
      av.set = id => { const was = told; told = null; const r = set0(id); if (!r && told === null) told = was; return r; };
      av.jump = (id, t) => { told = null; return jump0(id, t); };
      /* stop following the agent (an avatar that is done with must be detached, or it keeps changing state) */
      av.detach = () => { offs.forEach(f => f && f()); av.agent = null; held = null; return av; };
    }
    /* an avatar created while the device is off starts dark, not with the goodbye */
    const first = opts.start !== undefined ? opts.start : opts.agent ? (opts.agent.state === 'off' ? 'blank' : opts.agent.state) : 'idle';
    if (first && first !== 'blank') {
      if (first === 'on') { cur = newPlay(AV.byId('on'), 0, false); layers = [{ src: { play: cur }, fixed: true, t0: 0 }]; }
      else av.jump(first, 0);
    }
    av.tick(0);
    return av;
  }

  /* ---------- Views ----------
     A view draws the avatar into a canvas: the device's round screen, the app's floating companion, the sidebar
     icon, the status chip, the voice presence. All views of one avatar show the same drops at the same moment.
       body: 'screen' (a round screen, as the device), 'drop' (a glossy bead of liquid that wobbles as the ink
             moves and leans toward the pointer) or 'bare' (the ink alone)
       paper, ink: colours (dark: true swaps them, as the device's inverted look); light: the screen's light
       trims: whether thin trim lines show (small views leave them out); dilate: px added to the ink's edge */
  const SURFACES = {
    device: { body: 'screen', paper: '#ffffff', light: true, trims: true },
    app:    { body: 'screen', paper: '#ffffff', light: true, trims: true, lean: true },
    voice:  { body: 'screen', paper: '#ffffff', light: true, trims: true },
    icon:   { body: 'screen', paper: '#ffffff', light: true, trims: false },
    chip:   { body: 'bare', paper: null, light: false, trims: false }
  };
  /* Any CSS colour as [r, g, b, a], each 0 to 1, or null if it is not a colour. A 2-D context writes a colour
     back as #rrggbb or rgba(...); one from another space (oklch(), lab(), color()) it writes in its own terms,
     so that one is painted and read back instead. */
  let probe;
  function cssRgba(ctx, css) {
    if (typeof css !== 'string' || !css) return null;
    ctx.save();
    ctx.fillStyle = '#000000'; ctx.fillStyle = css; const a = ctx.fillStyle;
    ctx.fillStyle = '#ffffff'; ctx.fillStyle = css; const b = ctx.fillStyle;
    ctx.restore();
    if (typeof a !== 'string' || a !== b) return null;          // not taken: not a colour
    let m = /^#([0-9a-f]{6})$/i.exec(a);
    if (m) { const v = parseInt(m[1], 16); return [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255, 1]; }
    m = /^rgba?\(([^)]*)\)$/i.exec(a);
    if (m) { const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); if (p.length >= 3 && p.every(isFinite)) return [p[0] / 255, p[1] / 255, p[2] / 255, p.length > 3 ? clamp(p[3], 0, 1) : 1]; }
    if (probe === undefined) probe = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(1, 1) : typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: 1, height: 1 }) : null;
    const pc = probe && probe.getContext('2d', { willReadFrequently: true });
    if (!pc) return null;
    pc.clearRect(0, 0, 1, 1); pc.fillStyle = css; pc.fillRect(0, 0, 1, 1);
    const d = pc.getImageData(0, 0, 1, 1).data;
    return [d[0] / 255, d[1] / 255, d[2] / 255, d[3] / 255];
  }
  const isLight = c => c[0] * 255 * 0.3 + c[1] * 255 * 0.59 + c[2] * 255 * 0.11 > 140;
  function createView(avatar, canvas, o) {
    o = Object.assign({ surface: 'device' }, o || {});
    o = Object.assign({}, SURFACES[o.surface] || SURFACES.device, o);
    if (o.dark) { if (!o.ink || o.ink === E.COLORS.ink) o.ink = '#ffffff'; if (o.paper === '#ffffff') o.paper = E.COLORS.ink; }
    o.ink = o.ink || E.COLORS.ink;
    if (o.inset == null) o.inset = o.body === 'drop' ? 0.82 : 1;
    const ctx = canvas.getContext('2d'), view = { canvas, opts: o, avatar };
    const lean = [0, 0], leanV = [0, 0], aim = [0, 0];
    let buf = null, ph = 0;
    /* the ink as the shader takes it, read from any CSS colour (each new one once, so opts.ink can change at any
       time). With none, or one that is not a colour, it is the surface's own ink, as the paper falls back to its
       own: #1a1a1a, or white on a dark view, whose paper is #1a1a1a. One that is not a colour gets a warning. */
    let inkKey = null, inkCss = '', inkRgba = null;
    const inkNow = () => {
      if (o.ink !== inkKey) {
        const def = o.dark ? '#ffffff' : E.COLORS.ink;
        inkKey = o.ink; inkCss = o.ink || def; inkRgba = cssRgba(ctx, inkCss);
        if (!inkRgba) {
          if (root.console) console.warn('InHere liquid avatar: the ink "' + inkCss + '" is not a colour, so it is drawn in ' + def + '.');
          inkCss = def; inkRgba = cssRgba(ctx, inkCss) || (o.dark ? [1, 1, 1, 1] : [0.102, 0.102, 0.102, 1]);
        }
      }
      return inkRgba;
    };
    /* the paper, likewise: any CSS colour, or none (null, false or ''); one that is not a colour is drawn as the
       surface's own paper, with a warning */
    let paperKey, paperCss = null;
    const paperNow = () => {
      if (o.paper !== paperKey) {
        paperKey = o.paper; paperCss = o.paper || null;
        if (paperCss && !cssRgba(ctx, paperCss)) {
          const base = (SURFACES[o.surface] || SURFACES.device).paper, def = base && o.dark && base === '#ffffff' ? E.COLORS.ink : base;
          if (root.console) console.warn('InHere liquid avatar: the paper "' + paperCss + '" is not a colour, so it is drawn ' + (def ? 'in ' + def : 'clear') + '.');
          paperCss = def || null;
        }
      }
      return paperCss;
    };
    if (o.lean && canvas.addEventListener) {
      canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); aim[0] = clamp((e.clientX - r.left - r.width / 2) / (r.width / 2), -1, 1); aim[1] = clamp((e.clientY - r.top - r.height / 2) / (r.height / 2), -1, 1); });
      canvas.addEventListener('pointerleave', () => { aim[0] = aim[1] = 0; });
    }
    view.draw = fr => {
      if (!fr || view.hidden) return;
      const dpr = o.dpr || root.devicePixelRatio || 1;
      if (o.autosize !== false && canvas.clientWidth) {
        const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      }
      const W = canvas.width, H = canvas.height;
      if (!W || !H) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
      const dt = fr.dtReal || 0;
      /* the lean toward the pointer is a stiff spring, the body's wobble rides the ink's energy */
      for (let i = 0; i < 2; i++) { const m = springMap(9, 0.7, dt), x = lean[i] - aim[i]; lean[i] = aim[i] + m[0] * x + m[1] * leanV[i]; leanV[i] = m[2] * x + m[3] * leanV[i]; }
      ph += dt * (1 + 2.5 * fr.energy);
      const side0 = Math.min(W, H), R = side0 * 0.495 * o.inset;
      let cx = W / 2, cy = H / 2;
      if (o.body === 'drop') { cx += lean[0] * R * 0.05; cy += lean[1] * R * 0.05 - R * 0.04; }
      const side = R / 0.495, px = Math.max(8, Math.round(side));
      const showTrim = o.trims === 'auto' ? px >= 40 : o.trims !== false && px >= 24;
      const ink = inkNow(), dark = isLight(ink);
      /* where the ink goes: on a screen that leans, the ink leans a little toward the pointer inside it (a few
         pixels at most), while the screen stays put */
      let ix = cx, iy = cy;
      if (o.lean && o.body === 'screen') { const k = Math.min(0.05 * R, 3 * dpr) / Math.max(1, Math.hypot(lean[0], lean[1])); ix += lean[0] * k; iy += lean[1] * k; }
      let bead = null;
      ctx.save();
      if (o.body === 'drop') {
        /* the bead: a shadow on the ground, an outline that ripples with the ink's energy and leans to the pointer */
        const e = fr.energy, amps = [0, 0, 0.012 + 0.04 * e, 0.007 + 0.026 * e, 0.004 + 0.016 * e], phs = [0, 0, 1.3, 1.9, 2.6];
        const sy = cy + R * 1.06, sg = ctx.createRadialGradient(cx, sy, 0, cx, sy, R * 0.85);
        sg.addColorStop(0, 'rgba(20,24,40,0.20)'); sg.addColorStop(1, 'rgba(20,24,40,0)');
        ctx.save(); ctx.translate(cx, sy); ctx.scale(1, 0.22); ctx.translate(-cx, -sy); ctx.fillStyle = sg; ctx.fillRect(cx - R, sy - R, 2 * R, 2 * R); ctx.restore();
        const la = Math.atan2(lean[1], lean[0]), lm = Math.min(1, Math.hypot(lean[0], lean[1]));
        let rmax = 0;
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const a = TAU * i / 120;
          let r = 1 + 0.035 * lm * Math.cos(a - la) - 0.012 * lm;
          for (let k = 2; k <= 4; k++) r += amps[k] * Math.cos(k * a + phs[k] * ph);
          rmax = Math.max(rmax, r);
          const x = cx + R * r * Math.cos(a), y = cy + R * r * Math.sin(a);
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = paperNow() || '#ffffff'; ctx.fill(); ctx.clip();
        /* the same outline for the light, which takes it for its edge (see LIGHT_FS), in a picture big enough
           for the bead's widest point */
        bead = { r: R * rmax + 2, base: 1 - 0.012 * lm, lean: 0.035 * lm, la, amps: amps.slice(2), phs: [2, 3, 4].map(k => wrap(phs[k] * ph, TAU)) };
      } else if (o.body === 'screen') {
        /* the round screen: its paper, and nothing (light or ink) outside it */
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU);
        const paper = paperNow();
        if (paper) { ctx.fillStyle = paper; ctx.fill(); }
        ctx.clip();
      }
      const G2 = gpu();
      if (o.light && fr.gMix > 0.001) {
        if (G2 && G2.hasLight) {
          const bd = bead && G2.hasBead ? bead : null, lr = bd ? bd.r : R;
          if (bd) bd.k = lr / R;
          const lp = G2.size(Math.max(32, Math.min(640, Math.round(2 * lr))));
          const cv = G2.light(fr.light, lp, LIGHT_LOOP ? wrap(fr.gClock, LIGHT_LOOP) : fr.gClock, fr.gMix, dark, fr.oMix, fr.offlinePalette, fr.offlineRing, bd);
          ctx.drawImage(cv, 0, cv.height - lp, lp, lp, cx - lr, cy - lr, 2 * lr, 2 * lr);
        } else AV.paintGradient(ctx, fr.light, cx, cy, R, '129,255,175', fr.gMix, fr.oMix > 0.5 ? { palette: fr.offlinePalette, ring: fr.offlineRing } : false);
      }
      const dil = (o.dilate != null ? o.dilate : clamp((56 - px) / 56, 0, 1) * 0.6) / px;
      if (G2) {
        let data = fr.buf, n = fr.n;
        if (!showTrim && fr.trimTo > fr.trimFrom) {
          if (!buf) buf = new Float32Array(16 * MAXD);
          buf.set(fr.buf.subarray(0, 16 * fr.trimFrom)); buf.set(fr.buf.subarray(16 * fr.trimTo, 16 * fr.n), 16 * fr.trimFrom);
          data = buf; n = fr.n - (fr.trimTo - fr.trimFrom);
        }
        const gpx = G2.size(px), cv = G2.ink(data, n, gpx, { ink, dilate: dil, wobble: fr.wobble, time: wrap(fr.time, WOBBLE_LOOP) });
        ctx.drawImage(cv, 0, cv.height - gpx, gpx, gpx, ix - side / 2, iy - side / 2, side, side);
      } else {
        /* drawDropsPath cuts Working's paper gaps on a layer of its own, so the paper and the light under them stay */
        ctx.fillStyle = inkCss;
        drawDropsPath(ctx, showTrim ? fr.raw : fr.raw.filter(r => r.kind !== 'trim'), side, ix - side / 2, iy - side / 2);
      }
      if (o.body === 'drop') {
        /* gloss: a soft highlight up and to the left, and a little shade round the lower edge */
        const hg = ctx.createRadialGradient(cx - R * 0.38, cy - R * 0.5, 0, cx - R * 0.38, cy - R * 0.5, R * 0.75);
        hg.addColorStop(0, 'rgba(255,255,255,0.55)'); hg.addColorStop(0.45, 'rgba(255,255,255,0.12)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = hg; ctx.fillRect(cx - R * 1.2, cy - R * 1.2, R * 2.4, R * 2.4);
        const sh = ctx.createRadialGradient(cx, cy - R * 0.15, R * 0.75, cx, cy, R * 1.08);
        sh.addColorStop(0, 'rgba(30,30,60,0)'); sh.addColorStop(1, 'rgba(30,30,60,0.10)');
        ctx.fillStyle = sh; ctx.fillRect(cx - R * 1.2, cy - R * 1.2, R * 2.4, R * 2.4);
      }
      ctx.restore();
    };
    view.destroy = () => { avatar.views = avatar.views.filter(v => v !== view); };
    avatar.views.push(view);
    return view;
  }

  /* ---------- The system's states: one for each status ----------
     Every state the avatar shows stands for exactly one status of the system, and every status has exactly one
     state, so whoever sees the avatar can tell what the system is doing. Twenty-two states:

       state           status                              how the agent hears of it (see createAgent)
       on              starting up                         power turns on, until it has started
       idle            ready, nothing in progress          none of the others
       listening       hearing you                         conversation: 'listening'
       recording       recording a meeting or a memo       recording: true
       speaking        answering aloud                     conversation: 'speaking'
       thinking        preparing a reply                   conversation: 'thinking'
       working         carrying out a task                 one task, kind 'act' (or any kind not listed here)
       complete        a task has just finished            agent.done()
       attention       needs your OK                       attention
       off             shutting down                       power: 'off'
       orb-working     several tasks at once               two or more tasks
       orb-searching   searching the web                   one task, kind 'search'
       orb-listening   transcribing a recording            one task, kind 'transcribe'
       orb-solving     a long-horizon task                 one task, kind 'long'
       orb-weaving     updating its memory                 one task, kind 'remember'
       pending         things waiting on you               pending: n (above 0)
       night           dozing at night                     night: true
       adrift          can't reach the box                 reach: 'lost'
       found           back online (once)                  reach back after 'lost'
       stumble         a task failed (once)                agent.failed()
       hop             a little jump (once)                agent.hop(kind)
       scheduling      adding a trigger                    one task, kind 'schedule'

     Composing, Breathing, Shaping and Connecting are not part of the system. Recording is the Motion Kit V3
     concept, a ring of ticks that fills like a clock face as the recording runs, in place of the microphone
     (the Avatar States tool draws it so, and sync.mjs copies it from there). The last seven are motions in
     motions/ (pending-, night-, adrift-, stumble-, hop- and schedule-states.js) imported into the tool; Found,
     Stumble and Hop play once and hand over to Idle. The runtime's list of states (InHereAvatar.STATES) is set
     to these twenty-two, in this order, when this file loads, so everything that reads it (the views, the
     checks, a lab) sees the same system. */
  const STATUS = [
    { id: 'on', zh: '开机', en: 'Starting up', when: 'power turns on, until it has started' },
    { id: 'idle', zh: '待命', en: 'Ready', when: 'none of the others' },
    { id: 'listening', zh: '在听你说', en: 'Hearing you', when: "conversation: 'listening'" },
    { id: 'recording', zh: '录音中', en: 'Recording', when: 'recording: true' },
    { id: 'speaking', zh: '回答你', en: 'Answering aloud', when: "conversation: 'speaking'" },
    { id: 'thinking', zh: '准备回答', en: 'Preparing a reply', when: "conversation: 'thinking'" },
    { id: 'working', zh: '执行任务', en: 'Carrying out a task', when: "one task, kind 'act'" },
    { id: 'complete', zh: '刚完成', en: 'Just finished', when: 'agent.done()' },
    { id: 'attention', zh: '请你确认', en: 'Needs your OK', when: 'attention' },
    { id: 'off', zh: '关机', en: 'Shutting down', when: "power: 'off'" },
    { id: 'orb-working', zh: '同时做几件事', en: 'Several tasks at once', when: 'two or more tasks' },
    { id: 'orb-searching', zh: '上网搜索', en: 'Searching the web', when: "one task, kind 'search'" },
    { id: 'orb-listening', zh: '转写录音', en: 'Transcribing a recording', when: "one task, kind 'transcribe'" },
    { id: 'orb-solving', zh: '长任务', en: 'A long-horizon task', when: "one task, kind 'long'" },
    { id: 'orb-weaving', zh: '更新记忆', en: 'Updating its memory', when: "one task, kind 'remember'" },
    { id: 'pending', zh: '有事等你', en: 'Things waiting on you', when: 'pending: n' },
    { id: 'night', zh: '夜里打盹', en: 'Dozing at night', when: 'night: true' },
    { id: 'adrift', zh: '连不上盒子', en: 'Can’t reach the box', when: "reach: 'lost'" },
    { id: 'found', zh: '又连上了', en: 'Back online', when: "reach back after 'lost'" },
    { id: 'stumble', zh: '任务失败', en: 'A task failed', when: 'agent.failed()' },
    { id: 'hop', zh: '跳一下', en: 'A little jump', when: 'agent.hop(kind)' },
    { id: 'scheduling', zh: '添加触发器', en: 'Adding a trigger', when: "one task, kind 'schedule'" }
  ];
  (function systemStates() {
    /* states.html draws Recording as the ring of ticks; a states-runtime.js copied before that still has the microphone */
    const ring = E.ANIMS.find(a => a.id === 'rec-ring'), rec = AV.byId('recording');
    if (!ring || !rec || rec.draw !== ring.draw) throw new Error('InHere liquid avatar: states-runtime.js does not draw Recording as the ring of ticks; run node avatar-system/sync.mjs');
    const keep = STATUS.map(s => {
      const st = AV.byId(s.id);
      if (!st) throw new Error('InHere liquid avatar: states-runtime.js has no state "' + s.id + '"; run node avatar-system/sync.mjs');
      st.status = s;
      return st;
    });
    AV.STATES.splice(0, AV.STATES.length, ...keep);
    keep.forEach((st, i) => { st.no = String(i + 1).padStart(2, '0'); });
    /* Transcribing works on a recording, so there is no live voice for it to follow */
    AV.byId('orb-listening').mic = false;
  })();

  /* ---------- The agent: system status in, avatar state out ----------
     The agent keeps the system's status and turns it into the one state that shows it, with a line for the
     app's status chip (Muse shows a snippet of what it is working on under the avatar, Today a ticker).
     The status, set with agent.update(patch):
       power          'on' or 'off'
       recording      false, true, or { label, elapsed }: a recording runs (elapsed: seconds it has run already)
       conversation   null, 'listening', 'thinking' or 'speaking': where a conversation with you stands
       attention      null or { label }: something needs your OK
       tasks          what it is doing for you: [{ kind, label }], kind one of TASKS ('task: x' is short for 'tasks: [x]')
       offline        the internet is cut off to keep data private (this changes the light, not the state)
       pending        how many things wait on you: a whole number, 0 for none (Pending shows 1-5 pips; its line says n)
       night          true at night: Idle dozes (Night)
       reach          'lost' while the app cannot reach the box (Adrift), else null; back from 'lost', Found plays
     agent.done(label) says a task has just finished: Complete shows for a moment, and the task is taken off
     the list (the one with that label, or else the oldest). The moment is completeHold seconds at least, and in
     the avatar the agent drives, until Complete's tick has landed and swelled (SEEN), so it is never pulled
     away half drawn; the caption waits with it.
     agent.failed(label) says a task has failed: Stumble plays, and the task is taken off as done() takes it.
     agent.hop(kind) plays Hop, for a reaction: kind is any string (the app's: acknowledged, reminder, summary,
     reconnected, replied); the line says 'Got it!', 'Ding!' or 'Back online!' for the first, the second and the
     fourth, and keeps the line that was showing for any other. Found (reach back from 'lost', with the power on),
     Stumble and Hop are one-shots: each plays to its end in the avatar the agent drives (SEEN, as Complete's tick
     is seen through), and then the agent goes to whatever the status gives. One asked for again while it shows is
     taken into the one showing, so each plays once, and one the agent has left for anything but a cut does not come
     back. The power going off clears them, and failed() and hop() are ignored while it is off. A new loss (reach
     'lost') cancels a Found: the agent goes back to Adrift without waiting for its picture (should the box be
     reached again before it has left, Found plays on).
     One state wins, highest first:
       shutting down > starting up > recording > hearing you, preparing a reply, answering aloud > needs your OK
       > just finished > a task failed > back online > a little jump > can't reach the box > several tasks at once
       > one task, by its kind > things waiting on you > dozing at night > ready
     Recording outranks the conversation, so anyone near the device can always see that it is recording.
     The urgent statuses (the power, a recording, the conversation, an approval, a finish, a failure, Found and
     Hop) change the avatar at once (it reacts the instant you speak or interrupt), and so does a task that takes
     over from one of them other than a one-shot. A one-shot showing (Complete, Stumble, Found, Hop) is left only
     once its picture has shown: only the power, a recording, the conversation and an approval cut it short. A
     one-shot asked for meanwhile waits for it. A finish always plays after it: its completeHold starts only once
     the one-shot has played, so Complete shows in full. The others play after it if their picture's length, from
     when they were asked for, has not passed. Every other change is held a
     moment, going back to rest (Idle, or Pending, Night or Adrift in its place) and leaving a one-shot included:
     the new status must stand for debounce seconds, and the state it replaces shows for at least minDwell
     seconds, so the ink is never asked to twitch. */
  const TASKS = { act: 'working', search: 'orb-searching', transcribe: 'orb-listening', schedule: 'scheduling', remember: 'orb-weaving', long: 'orb-solving' };
  const SEVERAL = 'orb-working';
  const ONE_TASK = { working: 1, 'orb-searching': 1, 'orb-listening': 1, 'orb-solving': 1, 'orb-weaving': 1, scheduling: 1 };
  const CONVERSATION = { listening: 1, thinking: 1, speaking: 1 };
  /* The lines for the chip, with the app's words (they pass its copy check). {n} is the number of tasks, {p} the
     number of things waiting. labelled: where a line with a label leads with other words than the line alone;
     one: a line for exactly one; hop: Hop's line by the reaction's kind. */
  const CAPTIONS = {
    zh: { on: '你好，我来了', idle: '我在这儿，有事叫我', listening: '竖起耳朵听着', recording: '正在录音', speaking: '正在回答…', thinking: '让我想想…',
      working: '正在埋头干活…', complete: '做完一个！', attention: '等你点个头', off: '再见', 'orb-searching': '正在搜索', 'orb-listening': '正在转写…',
      'orb-solving': '正在一步步做', 'orb-weaving': '正在记下来', 'orb-working': '正盯着 {n} 个任务', pending: '有 {p} 件事等你', night: '睡着了…',
      adrift: '无法连接盒子', found: '又连上了！', stumble: '有个任务失败了', scheduling: '正在添加触发器', sep: '：', and: ' · ',
      offline: '仅本地 · 不会发给云端模型',
      labelled: { working: '正在做', complete: '做完了', 'orb-listening': '正在转写' },
      hop: { acknowledged: '收到！', reminder: '叮！', reconnected: '又连上了！' } },
    en: { on: 'Hello, I’m here', idle: 'Right here if you need me', listening: 'All ears', recording: 'Recording', speaking: 'Answering…', thinking: 'Thinking…',
      working: 'On it…', complete: 'One done!', attention: 'Waiting for your nod', off: 'Goodbye', 'orb-searching': 'Searching', 'orb-listening': 'Transcribing…',
      'orb-solving': 'Working step by step', 'orb-weaving': 'Remembering', 'orb-working': 'Keeping an eye on {n} tasks', pending: '{p} things waiting on you',
      night: 'Dozing…', adrift: 'Can’t reach the box', found: 'Back online!', stumble: 'A task failed', scheduling: 'Adding a trigger', sep: ': ', and: ' · ',
      offline: 'Only Local · nothing is sent to cloud models',
      labelled: { working: 'Working on', complete: 'Done', 'orb-listening': 'Transcribing' },
      one: { 'orb-working': 'Keeping an eye on {n} task', pending: '{p} thing waiting on you' },
      hop: { acknowledged: 'Got it!', reminder: 'Ding!', reconnected: 'Back online!' } }
  };
  /* The one-shots the status asks for, highest first, with Complete above them (finished): each plays once and
     hands over to Idle in the avatar, and the agent holds it for its length, as long as the avatar plays it */
  const ONCE = ['stumble', 'found', 'hop'];
  /* How far into its own picture a state plays before a calm change takes it away, in the avatar this agent drives.
     Complete has said its piece once its tick has landed (3.1 s) and swelled (to 4.06 s); its dots flow back from
     4.5 s. Stumble, Found and Hop, to their end. (Turn on is not here: it always plays to its end, and the avatar
     holds it itself.) */
  const SEEN = { complete: 4.1 };
  ONCE.forEach(id => { SEEN[id] = AV.byId(id).len; });
  /* A calm change waits for that in the avatar's own time (avatar.time(), which runs with its speed). An avatar whose
     own time stands still (paused, or at speed 0; or not ticked, while the app ticks the agent itself) is waited for
     only as long as one at full speed would still need from the picture it stopped on. One that keeps moving on is
     waited for at most as long as it can need from when the change first comes due: Turn on to its end (with the
     state waiting behind it), a change into the state (under 2 s), then SEEN, as its loop may just have begun again,
     and a second to spare. That limit is one for each stay in the state: a new finish starts it again, but a new
     avatar taking over driving does not, nor a change that replaces the one waiting. Slower than a tenth of full
     speed, its time counts as a tenth of the agent's, so the wait always ends. */
  const seenMost = see => AV.byId('on').len + 2 + see + 1;
  const URGENT = { off: 1, on: 1, recording: 1, listening: 1, thinking: 1, speaking: 1, attention: 1, complete: 1, stumble: 1, found: 1, hop: 1 };
  /* the urgent statuses that cut a one-shot short; a one-shot asked for while another shows waits for it */
  const CUTS = { off: 1, on: 1, recording: 1, listening: 1, thinking: 1, speaking: 1, attention: 1 };
  /* the states the agent rests in: going back to one when the conversation, a recording or an approval ends is held,
     as going back to Idle is (after Turn on, one of the others comes at once, as a task does) */
  const REST = { idle: 1, pending: 1, night: 1, adrift: 1 };
  const pad2 = n => String(n).padStart(2, '0');
  const clockText = s => { s = Math.max(0, Math.floor(s + 1e-6)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ':' + pad2(m) : pad2(m)) + ':' + pad2(x); };
  function createAgent(o) {
    o = o || {};
    const st = { power: 'on', recording: false, conversation: null, attention: null, tasks: [], offline: false, pending: 0, night: false, reach: null };
    const ag = { status: st, state: 'idle', caption: '', lang: o.lang || 'zh', minDwell: o.minDwell != null ? o.minDwell : 0.8, debounce: o.debounce != null ? o.debounce : 0.25, completeHold: o.completeHold != null ? o.completeHold : 3.2 };
    const fns = {}, riders = [];
    /* a listener that throws is reported once, and the others (the avatars' own included) carry on, as the avatar's do */
    const emit = (ev, a) => { (fns[ev] || []).slice().forEach(f => call(f, a)); };
    ag.on = (ev, f) => { (fns[ev] = fns[ev] || []).push(f); return () => { fns[ev] = (fns[ev] || []).filter(g => g !== f); }; };
    /* The avatars that follow the agent. The first moves its clock on (each frame, in real time), so the clock
       keeps time however many there are. If the first is no longer ticked, the agent's clock stops with it: an
       urgent status still shows at once, but nothing held moves on (the boot, Complete, a change held back) until
       it is ticked again, or detached so that the next one drives. With none, call agent.tick(seconds) yourself. */
    ag.attach = av => { riders.push(av); return () => { const i = riders.indexOf(av); if (i >= 0) riders.splice(i, 1); }; };
    ag.drivenBy = av => riders[0] === av;
    let t = 0, since = -1e9, pending = null, boot = null, finished = null, recFrom = 0;
    /* the one-shots asked for and still in time ({ until }, each as long as its picture), the kind of the last hop()
       (for its line), and the Found showing that a new loss has cancelled (its time, kept should the box be reached
       again before the agent leaves it): the agent leaves it without waiting for its picture */
    const shot = { stumble: null, found: null, hop: null };
    let hopKind = '', unheld = null;
    /* the avatar the agent drives, as it was last seen: its own time then, how much that moved on in the last tick, how
       long it has stood still, and how much a calm change has waited so far in this stay in the state */
    let rider = null, riderAt = NaN, moved = 0, still = 0, waited = 0;
    const kindOf = k => typeof k === 'string' ? k : k && k.kind;
    /* how many things wait on you: a whole number from the status, 0 for none or for anything that is not a number */
    const waiting = () => { const n = typeof st.pending === 'number' ? Math.floor(st.pending) : 0; return n > 0 && n < Infinity ? n : 0; };
    /* how the avatar this agent drives moves on, read each tick (the avatar moves its own clocks first, then the
       agent's). One that has just begun to drive is taken to be moving until it shows otherwise; what was waited
       for the last one still counts. */
    const look = dt => {
      const av = riders[0], at = av && av.time ? +av.time() : NaN;
      if (av !== rider) { rider = av; moved = still = 0; }
      else { moved = at > riderAt ? at - riderAt : 0; still = moved > 0 ? 0 : still + dt; }
      riderAt = at;
    };
    /* The avatar this agent drives has not yet shown what the state has to say: it is still changing into it (or
       Turn on is still playing, or about to begin, with the state waiting behind it), or its clock has not reached
       the state's SEEN time in the loop it is in. A calm change that has come due waits for it (an urgent one does
       not), and counts the wait in the avatar's own time: slowed down, it waits longer; sped up again, only for what
       is left. An avatar that has stopped is waited for only as long as one at full speed would still need from
       where it stopped, and none for longer than seenMost in all. A Found a new loss has cancelled is not waited for. */
    const seeing = dt => {
      const see = !unheld && SEEN[ag.state], av = riders[0], i = see && av && av.info ? av.info() : null;
      if (!i) return false;
      /* how much more of its own time it needs to show it, from the picture it shows now: to its clock's SEEN time
         (during a change into the state, from the clock the change reports, below 0 until it starts); behind Turn on,
         from Turn on's end (during the change into Turn on, from Turn on's clock, below 0 until it begins), with a
         quarter of a second for the change into the state, which takes about 0.06 s */
      const at = i.transition ? (i.clock != null ? +i.clock : i.t - i.len) : i.len > 0 ? i.t % i.len : i.t;
      const need = i.state === 'on' && i.held === ag.state ? Math.max(0, AV.byId('on').len - (i.transition ? at : i.t)) + 0.25 + see
        : i.state !== ag.state ? 0 : Math.max(0, see - at);
      if (!(need > 0) || still > 0 && still >= need) return false;
      waited += Math.max(moved, dt / 10);
      return waited <= seenMost(see);
    };
    function resolve() {
      if (st.power === 'off') return 'off';
      if (boot) return 'on';
      if (st.recording) return 'recording';
      if (CONVERSATION[st.conversation]) return st.conversation;
      if (st.attention) return 'attention';
      if (finished) return 'complete';
      for (const id of ONCE) if (shot[id]) return id;       // a task failed > back online > a little jump
      if (st.reach === 'lost') return 'adrift';
      if (st.tasks.length > 1) return SEVERAL;
      if (st.tasks.length) return TASKS[kindOf(st.tasks[0])] || 'working';
      if (waiting()) return 'pending';
      if (st.night) return 'night';
      return 'idle';
    }
    function labelOf(id, C) {
      const lab = x => x && typeof x === 'object' ? x.label || '' : typeof x === 'string' ? x : '';
      if (id === 'complete') return finished && finished.label || '';
      if (id === 'attention') return lab(st.attention);
      if (id === 'recording') return lab(st.recording);
      if (id === SEVERAL) return st.tasks.map(lab).filter(Boolean).join(C.and);
      if (ONE_TASK[id]) return lab(st.tasks[0]);
      return '';
    }
    /* the line for the chip says what the avatar shows: while a change is held back, the state's line waits with it
       (as it was last said), and while the avatar the agent drives holds the state behind Turn on (playing, or about
       to begin), the chip keeps Turn on's line. A listener hears of a line only when it changes. */
    let line = null, lines = 0;
    function setLine() {
      const id = ag.state, C = CAPTIONS[ag.lang] || CAPTIONS.zh;
      if (resolve() !== id) return;
      /* Hop says the reaction (Got it!, Ding!, Back online!); for any other kind the line that was showing stays */
      if (id === 'hop') {
        const said = C.hop && Object.prototype.hasOwnProperty.call(C.hop, hopKind) ? C.hop[hopKind] : null;
        if (typeof said === 'string') line = { text: said, state: id, label: '', offline: !!st.offline };
        return;
      }
      const lab = labelOf(id, C), n = st.tasks.length, p = waiting();
      const one = (id === 'pending' ? p : n) === 1 && C.one && C.one[id];
      let text = String(lab && C.labelled && C.labelled[id] || one || C[id] || '').replace('{n}', n).replace('{p}', p);
      if (id === 'recording') text += lab ? C.sep + lab + ' · ' + clockText(t - recFrom) : ' ' + clockText(t - recFrom);
      else if (lab) text += C.sep + lab;
      if (st.offline && id === 'idle') text = C.offline;
      line = { text, state: id, label: lab, offline: !!st.offline };
    }
    /* A line goes to the 'caption' listeners in turn; should one of them change the status so that a newer line is
       said meanwhile (an urgent change), the newer one goes to every listener and the old one no further, so the
       listeners after it hear the lines in order, ending with the newest. */
    function say() {
      setLine();
      const id = ag.state, C = CAPTIONS[ag.lang] || CAPTIONS.zh, r = riders[0], i = r && r.info ? r.info() : null;
      const c = i && i.state === 'on' && i.held === id && (i.transition || i.t < i.len) ? { text: C.on, state: 'on', label: '', offline: !!st.offline } : line;
      if (!c || c.text === ag.caption) return;
      ag.caption = c.text;
      const n = ++lines;
      for (const f of (fns.caption || []).slice()) { if (lines !== n) break; call(f, c); }
    }
    /* the new state's line is set before the 'state' listeners hear of it: one that answers with a status the rules
       hold back (it waits for its debounce) leaves the chip on the state the agent is in, not the one before */
    /* a one-shot the agent leaves for anything but a cut has played (with no avatar to wait for, a finish takes over
       from it after minDwell): it does not come back */
    function go(id) { if (ONCE.includes(ag.state) && !CUTS[id]) shot[ag.state] = null; ag.state = id; since = t; pending = null; waited = 0; unheld = null; setLine(); emit('state', id); say(); }
    function want() {
      const id = resolve();
      if (id === ag.state) { pending = null; say(); return; }
      /* a one-shot showing (Complete, Stumble, Found, Hop) is cut short only by the power, a recording, the
         conversation or an approval; anything else waits until it has shown (see seeing) */
      if (SEEN[ag.state] ? CUTS[id] : URGENT[id] || URGENT[ag.state] && id !== 'idle' && (ag.state === 'on' || !REST[id])) { go(id); return; }
      /* anything else must stand for debounce seconds, after the state it replaces has shown for minDwell; a
         status that changes again in the meantime starts the wait again */
      if (!pending || pending.id !== id) pending = { id, at: Math.max(since + ag.minDwell, t + ag.debounce) };
    }
    ag.tick = dt => {
      dt = +dt; if (!(dt > 0 && dt < Infinity)) dt = 0;    // (as the avatar's)
      t += dt;
      look(dt);
      /* a finish asked while a one-shot shows waits for it, however long it is: its hold runs only once the one-shot
         has played, so Complete then shows in full and never runs out behind Stumble, Found or Hop (a hold of 0 too) */
      if (finished && ONCE.includes(ag.state)) finished.until += dt;
      let ended = false;
      if (boot && t >= boot.until) { boot = null; ended = true; }
      if (finished && !ONCE.includes(ag.state) && t >= finished.until) { finished = null; ended = true; }
      for (const id of ONCE) if (shot[id] && t >= shot[id].until) { shot[id] = null; ended = true; }
      if (ended) want();
      /* nothing waiting (or a new finish) clears the wait; a change that replaces the one waiting keeps what was waited,
         so the limit holds for the whole stay. Through its debounce the agent waits for no tick, so only the floor goes
         on counting, for an avatar slower than a tenth of full speed (not at a tenth, whose time can read a hair short of
         it): its wait must end however long the status keeps changing */
      if (!pending) waited = 0;
      else if (t < pending.at) { if (waited > 0 && moved < dt / 10 * (1 - 1e-6)) waited += dt / 10; }
      else if (!seeing(dt)) { const id = pending.id; pending = null; if (id === resolve() && id !== ag.state) go(id); }
      if (ag.state === 'pending') pips();
      say();   // the recording's time ticks on, and a line held behind Turn on follows it when it hands over
    };
    ag.update = patch => {
      patch = patch || {};
      const was = st.power, rec = !!st.recording, lost = st.reach === 'lost';
      for (const k in patch) if (k !== 'task') st[k] = patch[k];
      if ('task' in patch) st.tasks = patch.task ? [patch.task] : [];
      st.tasks = Array.isArray(st.tasks) ? st.tasks.filter(Boolean) : st.tasks ? [st.tasks] : [];
      if (st.recording && (!rec || patch.recording && patch.recording.elapsed != null)) recFrom = t - (+(st.recording.elapsed) || 0);
      if (patch.power === 'on' && was === 'off') boot = { until: t + AV.byId('on').len };
      /* the box reached again while on: Found plays (one showing plays on, held again); lost again: a Found in time
         is dropped, and one showing is cancelled, so the agent goes back to Adrift without waiting for its picture */
      if (lost && st.reach !== 'lost' && was !== 'off' && st.power !== 'off') { if (unheld) { shot.found = unheld.until > t ? unheld : null; unheld = null; } else once('found'); }
      if (!lost && st.reach === 'lost') { if (ag.state === 'found') unheld = shot.found || { until: t }; shot.found = null; }
      if (patch.power === 'off') { boot = null; finished = null; ONCE.forEach(id => { shot[id] = null; }); }
      if ('offline' in patch) emit('offline', !!st.offline);
      want();
      return ag;
    };
    /* a task finished: Complete shows for a moment, with what was done */
    ag.done = label => {
      const i = st.tasks.findIndex(k => k && k.label && k.label === label);
      st.tasks = st.tasks.filter((k, j) => j !== (i >= 0 ? i : 0));
      finished = { until: t + ag.completeHold, label: label || '' };
      want();
      return ag;
    };
    /* a task failed: Stumble plays, and the task is taken off as done() takes it. Ignored while the power is off. */
    ag.failed = label => {
      if (st.power === 'off') return ag;
      const i = st.tasks.findIndex(k => k && k.label && k.label === label);
      st.tasks = st.tasks.filter((k, j) => j !== (i >= 0 ? i : 0));
      once('stumble');
      want();
      return ag;
    };
    /* a reaction: Hop plays, and its kind (any string) picks the line. Ignored while the power is off. */
    ag.hop = kind => {
      if (st.power === 'off') return ag;
      hopKind = typeof kind === 'string' ? kind : '';
      once('hop');
      want();
      return ag;
    };
    /* a one-shot asked for plays from now, for as long as its picture; asked for again while it shows, it is taken
       into the one showing, so the avatar plays it once (and the agent is never left on it after the picture) */
    function once(id) { if (ag.state !== id) shot[id] = { until: t + AV.byId(id).len }; }
    /* Pending's pips show how many wait, 1 to 5 (its line says the real number). The count is a parameter of the
       state, shared by every avatar in the page, so it is set only where no picture of Pending jumps for it, read
       each tick from the avatar the agent drives (after its frame): as Pending begins, while the change into it has
       not reached its picture, and while it shows Pending on the dot, between its loops. A count that changes while
       the pips show waits for the dot. With no avatar, or one that shows no Pending and is not changing, at once. */
    function pips() {
      const P = AV.byId('pending'), n = clamp(waiting(), 1, 5);
      if (!P || !P.params || P.params.count === n) return;
      const av = riders[0], i = av && av.info ? av.info() : null, c = i ? +(i.transition ? i.clock : i.t) : NaN;
      const free = !i || i.blank || (i.state === 'pending' ? !(c >= 0) || onDot(P, c) : !i.transition);
      if (free) AV.tune(P, { params: { count: n } });
    }
    /* something proactive to say, for the app to show in a bubble from the avatar */
    ag.say = (text, extra) => { emit('bubble', Object.assign({ text, state: ag.state }, extra || {})); return ag; };
    ag.resolve = resolve;
    ag.time = () => t;
    if (o.status) ag.update(o.status);
    ag.state = o.start || resolve();
    if (ag.state === 'on' && !boot) boot = { until: t + AV.byId('on').len };
    if (ag.state === 'pending') pips();
    say();
    return ag;
  }
  /* a state's picture at clock c is the dot: every main mark at the centre (as a motion's opening and closing beat) */
  const onDot = (st, c) => { const m = marksAt(st, st.len > 0 ? wrap(c, st.len) : c).main; return m.length > 0 && m.every(k => Math.abs(k.d[X]) < 1e-6 && Math.abs(k.d[Y]) < 1e-6); };

  root.InHereLiquid = {
    createAvatar, createView, createAgent, marksAt, pack, packInto, inkRenderer, gpu, drawDropsPath, circleDrop, superCorner,
    SPRINGS, PRESETS, SURFACES, STATUS, TASKS, CAPTIONS, SEEN, TIMING: T, HUB, NP, NV, MAXD, LIGHTS, packLights, packBlooms, packWaves,
    IDX: { X, Y, TH, SX, SY, SH, BX, BY, RR, SA, SN, WS, GAP },
    _util: { clamp, lerp, ease5, wrapPi, wrap, springMap, alignExact, rewrite, isRound, radius, size, sweepRank, hungarian }
  };
})(typeof window !== 'undefined' ? window : globalThis);
