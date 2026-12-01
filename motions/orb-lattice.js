/* Orb states for the InHere avatar, the lattice study
   ====================================================
   An earlier way of joining the two: each state keeps the library's whole figure (a globe of 26, a cube of 26,
   three strands of ten) drawn in bold marks. motions/orb-states.js is the later one, where every state is made
   of the ring's own ten dots. Kept to compare.

   Nine states that take their movement from thinking-orbs by Jakub Antalik (github.com/Jakubantalik/thinking-orbs,
   the library behind libraries.dev/studio "Thinking orbs") and are drawn in the avatar's own language:

     - a handful of bold marks, sized like the ring's dots (G.DOT), on a sphere the size of the ring (G.RING);
     - round at the front and soft-square at the back, as Working's pieces are, and square where a mark is
       settled, round where it is moving (Idle's two shapes);
     - capsules where the library draws bands (Speaking's bars), and ten dots wherever a ring appears, so
       these states meet Listening, Thinking and Complete dot for dot;
     - solid ink only: nothing fades, marks come and go by size.

   The movements are the library's: the tilted orbits, the scan across a globe, the scramble and solve, the
   wave through the rings, the wandering constellation, the plait, the undulating sash and ring, and the outline
   that changes shape. Its orbit, wander and outline maths are used below (core helpers, the orbit planes, the
   solve cycle, the periodic wander and the outline paths), with every rate snapped so each loop closes.
   motions/thinking-orbs.js holds the library's own look, dot for dot, for comparison.

   Each motion declares its parameters; the tool's Controls panel shows them and hands the values to draw.

   thinking-orbs is MIT licensed: Copyright (c) 2026 Jakub Antalik. Permission is hereby granted, free of
   charge, to any person obtaining a copy of this software and associated documentation files (the "Software"),
   to deal in the Software without restriction, including without limitation the rights to use, copy, modify,
   merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
   Software is furnished to do so, subject to the following conditions: The above copyright notice and this
   permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS
   PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
   WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF
   CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
   DEALINGS IN THE SOFTWARE. */
(function () {
  const TURN = Math.PI * 2, RAD = G.RING;
  const frac = x => x - Math.floor(x);
  function hashD(a, b) { const h = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return h - Math.floor(h); }
  /* value noise that wraps in y every `period` cells, so the time it is read along can loop */
  function vnoise(x, y, period) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const y0 = ((yi % period) + period) % period, y1 = (y0 + 1) % period;
    const a = hashD(xi, y0), b = hashD(xi + 1, y0), c = hashD(xi, y1), d = hashD(xi + 1, y1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  function fibDir(i, n) {
    const golden = Math.PI * (3 - Math.sqrt(5)), y = 1 - (2 * (i + 0.5)) / n, rad = Math.sqrt(1 - y * y), a = i * golden;
    return [rad * Math.cos(a), y, rad * Math.sin(a)];
  }
  const angleDelta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  /* Spin and tilt, looked at straight on: returns [x right, y down, z towards the viewer] */
  function view(yaw, tilt) {
    const st = Math.sin(tilt), ct = Math.cos(tilt), sy = Math.sin(yaw), cy = Math.cos(yaw);
    return (x, y, z) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; return [x1, -(y * ct - z1 * st), y * st + z1 * ct]; };
  }
  /* The nearest rate that brings an angle round a whole number of times in the span (at least once);
     per: how far the angle must go for the picture to repeat, a full turn unless given */
  const snapTo = span => (rate, per) => { const u = (per || TURN) / span, n = Math.round(rate / u); return (n || (rate < 0 ? -1 : 1)) * u; };

  /* One mark on the sphere. p = [x, y, z] with z from -1 (far) to 1 (near). Near marks are the size of a
     ring dot and round; far ones are smaller and soft-square. k scales it, m adds squareness, rot turns it. */
  function bead(ctx, p, o, k, m, rot) {
    const d = clamp((p[2] + 1) / 2, 0, 1);
    mark(ctx, p[0] * RAD, p[1] * RAD, G.DOT * o.size * lerp(1 - 0.62 * o.depth, 1, d) * (k == null ? 1 : k),
      clamp(o.square * ease5(1 - d) + (m || 0), 0, 1), rot || 0);
  }
  const SHARED = {
    size: { label: 'Dot size', min: 0.5, max: 1.6, step: 0.01, value: 1 },
    square: { label: 'Square at the back', min: 0, max: 1, step: 0.01, value: 1 },
    depth: { label: 'Depth', min: 0, max: 1, step: 0.01, value: 0.75 }
  };
  const P = (label, min, max, step, value) => ({ label, min, max, step, value });
  const NOSQ = o => ({ size: o.size, depth: o.depth, square: 0 });   /* for marks whose squareness is set by what they are doing, not by depth */
  /* Registers one state: speed is the library's own for its 64px design, spanOf the length of the motion's
     clock before it is back where it began (it may depend on the parameters) */
  function orb(id, name, note, speed, spanOf, params, paint, extra) {
    const all = Object.assign({}, params), DEF = {};
    if (!(extra && extra.plain)) for (const k in SHARED) if (!(k in all)) all[k] = SHARED[k];   /* a state's own setting of a shared one wins */
    for (const k in all) DEF[k] = all[k].value;
    add(Object.assign({
      id, name, from: 'orb', to: 'orb', params: all,
      spec: note + ' Movement from thinking-orbs by Jakub Antalik (MIT), drawn in the avatar\'s marks.',
      L: p => spanOf(p || DEF) / speed,
      draw(ctx, t, p) { p = p || DEF; ctx.fillStyle = INK; paint(ctx, t * speed, p, snapTo(spanOf(p))); }
    }, extra && extra.fields));
  }

  /* ---------- Working: pieces run on tilted orbits ---------- */
  orb('lattice-working', 'Working, lattice', 'Pieces run on tilted orbits, round as they pass in front and soft-square behind, the whole figure turning once per loop.',
    1.885, () => TURN / 0.12,
    { orbits: P('Orbits', 2, 5, 1, 3), particles: P('Pieces per orbit', 1, 5, 1, 3), paths: P('Orbit paths', 0, 1, 0.01, 0.5) },
    (ctx, t, o, q) => {
      const pt = view(t * q(0.12), 0.3), n = Math.round(o.orbits), k = Math.round(o.particles), PATH = 16;
      for (let orb = 0; orb < n; orb++) {
        const h1 = hashD(orb + 3, 1.7), h2 = hashD(orb + 3, 5.2), h3 = hashD(orb + 3, 8.9);
        const ro = 0.74 + 0.26 * h1, th = h1 * TURN, phi = Math.acos(2 * h2 - 1);
        const nx = Math.sin(phi) * Math.cos(th), ny = Math.cos(phi), nz = Math.sin(phi) * Math.sin(th);
        let ux = -ny, uy = nx;
        const ul = Math.max(1e-6, Math.hypot(ux, uy));
        ux /= ul; uy /= ul;
        const vx = -nz * uy, vy = nz * ux, vz = nx * uy - ny * ux;
        const at = a => pt((ux * Math.cos(a) + vx * Math.sin(a)) * ro, (uy * Math.cos(a) + vy * Math.sin(a)) * ro, vz * Math.sin(a) * ro);
        /* the path: small marks, the size of the loading dots, larger where the orbit comes forward */
        for (let j = 0; j < PATH; j++) { const p = at(j / PATH * TURN), d = (p[2] / ro + 1) / 2; dot(ctx, p[0] * RAD, p[1] * RAD, 0.0085 * o.paths * o.size * lerp(1 - 0.5 * o.depth, 1, d)); }
        const speed = q((0.25 + 0.55 * h3) * (h3 > 0.5 ? 1 : -1), TURN / k);
        for (let m = 0; m < k; m++) { const p = at(t * speed + m / k * TURN + h2 * 6); bead(ctx, [p[0], p[1], p[2] / ro], o, 1.12); }
      }
    });

  /* ---------- A lattice of dots on a globe: ten round the equator, fewer towards the poles ---------- */
  function lattice(dots, rows) {
    const out = [];
    for (let li = 0; li < rows; li++) {
      const lat = -Math.PI / 2 + li / (rows - 1) * Math.PI, c = Math.cos(lat), s = Math.sin(lat), n = Math.max(1, Math.round(Math.abs(c) * dots));
      for (let j = 0; j < n; j++) { const lon = j / n * TURN; out.push([c * Math.cos(lon), s, c * Math.sin(lon), lon, li]); }
    }
    return out;
  }
  const GLOBE = { dots: P('Dots round the middle', 6, 16, 1, 10), rows: P('Rows', 3, 9, 2, 5) };

  /* ---------- Searching: a scan sweeps a globe of dots ---------- */
  orb('lattice-searching', 'Searching, lattice', 'A globe of dots turns while a scan sweeps round it: the dots it passes swell, the rest wait small.',
    2.015, () => TURN / 0.5,
    Object.assign({}, GLOBE, { scan: P('Scan speed', 0, 2, 0.01, 0.5), swell: P('Swell', 0, 1.5, 0.01, 1) }),
    (ctx, t, o, q) => {
      const spin = 0.5, pt = view(t * q(spin), 0.4 + 0.06 * Math.sin(t * q(0.35)));
      const scan = o.scan > 0 ? t * q((1.7 - spin) * 4.08 * o.scan) : null;
      for (const g of lattice(Math.round(o.dots), Math.round(o.rows))) {
        const p = pt(g[0], g[1], g[2]), d = scan == null ? 9 : angleDelta(g[3], scan), boost = Math.exp(-(d * d) / 0.18) * Math.max(0, p[2]);
        bead(ctx, p, o, lerp(0.72, 1 + 0.5 * o.swell, boost));
      }
    });

  /* ---------- Listening: the voice rolls through the rings ---------- */
  orb('lattice-listening', 'Listening, lattice', 'The voice rolls down through the rings of a globe of dots: each ring swells and widens as it passes, top first. Follows the microphone when it is on.',
    1, () => 10.2,
    Object.assign({}, GLOBE, { amp: P('Swell with the voice', 0, 1.5, 0.01, 1), roll: P('Roll between rings, s', 0.02, 0.25, 0.005, 0.09) }),
    (ctx, t, o) => {
      const pt = view(TURN * t / 10.2, 0.38), rows = Math.round(o.rows), lv = [];
      for (let i = 0; i < rows; i++) lv.push(level(voiceIn, t - (rows - 1 - i) * o.roll, 0.09));
      for (const g of lattice(Math.round(o.dots), rows)) {
        const w = lv[g[4]], rr = 0.92 + 0.1 * o.amp * w, p = pt(g[0] * rr, g[1] * rr, g[2] * rr);
        bead(ctx, [p[0], p[1], p[2] / rr], o, 0.8 + 0.55 * o.amp * w);
      }
    });

  /* ---------- Solving: a cube of soft squares scrambles in quarter turns, then every move runs back ---------- */
  const CUBIES = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (x || y || z) CUBIES.push([x, y, z]);
  const MOVES = [];
  for (let i = 0; i < 14; i++) MOVES.push({ axis: Math.min(2, Math.floor(hashD(i, 2.3) * 3)), layer: Math.min(2, Math.floor(hashD(i, 5.9) * 3)) - 1, ang: (hashD(i, 7.7) < 0.5 ? 1 : -1) * Math.PI / 2 });
  const SLOT = 0.42, REST = 1.2;
  orb('lattice-solving', 'Solving, lattice', 'A rounded cube of soft squares scrambles, one layer at a time in quarter turns, then every move runs back and it clicks solved. The layer in hand turns round and swells.',
    1.82, o => 2 * Math.round(o.moves) * SLOT + REST,
    { moves: P('Moves', 3, 14, 1, 8), round: P('Roundness', 0, 1, 0.01, 0.6), hand: P('Layer in hand', 0, 1, 0.01, 0.7), size: P('Mark size', 0.5, 1.6, 0.01, 1), square: P('Square marks', 0, 1, 0.01, 1), depth: P('Depth', 0, 1, 0.01, 0.75) },
    (ctx, t, o, q) => {
      const count = Math.round(o.moves), span = 2 * count * SLOT + REST, tc = ((t % span) + span) % span;
      const pt = view(t * q(0.55), 0.42 + 0.1 * Math.sin(t * q(0.9)));
      /* the solve cycle: each move eases out over 70% of its slot; after the last, the same moves undo in turn */
      const amount = new Array(count).fill(0);
      let active = -1, ep = 0, cl = 0;
      if (tc < 2 * count * SLOT) {
        const slot = Math.min(2 * count - 1, Math.floor(tc / SLOT));
        cl = Math.min(1, (tc - slot * SLOT) / SLOT / 0.7); ep = 1 - Math.pow(1 - cl, 3);
        if (slot < count) { for (let i = 0; i < slot; i++) amount[i] = 1; amount[slot] = ep; active = slot; }
        else { const u = 2 * count - 1 - slot; for (let i = 0; i < u; i++) amount[i] = 1; amount[u] = 1 - ep; active = u; }
      }
      const busy = active < 0 ? 0 : bell(cl);                                            /* rises and falls over the move */
      const settle = active < 0 ? bell(clamp((tc - 2 * count * SLOT) / 0.5, 0, 1)) : 0;   /* a small swell as it clicks solved */
      for (const c of CUBIES) {
        let x = c[0], y = c[1], z = c[2], inHand = false;
        for (let i = 0; i < count; i++) {
          if (amount[i] <= 0) continue;
          const mv = MOVES[i], coord = mv.axis === 0 ? x : mv.axis === 1 ? y : z;
          if (Math.round(coord) !== mv.layer) continue;
          if (i === active) inHand = true;
          const a = mv.ang * amount[i], ca = Math.cos(a), sa = Math.sin(a);
          if (mv.axis === 0) { const y2 = y * ca - z * sa; z = y * sa + z * ca; y = y2; }
          else if (mv.axis === 1) { const x2 = x * ca + z * sa; z = -x * sa + z * ca; x = x2; }
          else { const x2 = x * ca - y * sa; y = x * sa + y * ca; x = x2; }
        }
        /* a cube pulled part way towards a sphere, scaled so its corners sit on the ring */
        const len = Math.hypot(x, y, z), f = Math.pow(len, -o.round) / Math.pow(Math.sqrt(3), 1 - o.round), p = pt(x * f, y * f, z * f), h = inHand ? busy * o.hand : 0;
        bead(ctx, [p[0], p[1], clamp(p[2] * 1.25, -1, 1)], NOSQ(o), 1.05 * (1 + 0.3 * h + 0.12 * settle), o.square * (1 - h));
      }
    }, { plain: true });

  /* ---------- Connecting: ten nodes wander, wire up to near neighbours, and pass packets ---------- */
  orb('lattice-connecting', 'Connecting, lattice', 'Ten nodes wander on a sphere. A line grows between any two that come near and thickens as they close; a node with company squares up; packets run from node to node.',
    3.315, () => 16 / 0.24,
    { nodes: P('Nodes', 5, 16, 1, 10), reach: P('Reach', 0.6, 1.6, 0.01, 1.1), signals: P('Packets', 0, 5, 1, 2), line: P('Line weight', 0.3, 2, 0.01, 1) },
    (ctx, t, o, q) => {
      const n = Math.round(o.nodes), pt = view(t * q(0.12), 0.32), nodes = [], S = [], tie = new Array(n).fill(0);
      for (let i = 0; i < n; i++) {
        const d = fibDir(i, n);
        const x = d[0] + 0.3 * (vnoise(i * 0.31 + 9, t * 0.24, 16) - 0.5) * 2, y = d[1] + 0.3 * (vnoise(i * 0.53 + 27, t * 0.21, 14) - 0.5) * 2, z = d[2] + 0.3 * (vnoise(i * 0.77 + 55, t * 0.27, 18) - 0.5) * 2;
        const l = Math.hypot(x, y, z);
        nodes.push([x / l, y / l, z / l]); S.push(pt(x / l, y / l, z / l));
      }
      /* every pair is drawn on every frame (at no width while apart), so each edge is one shape throughout */
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const dist = Math.hypot(nodes[i][0] - nodes[j][0], nodes[i][1] - nodes[j][1], nodes[i][2] - nodes[j][2]);
        const e = dist >= o.reach ? 0 : 1 - dist / o.reach, depth = ((S[i][2] + S[j][2]) / 2 + 1) / 2;
        tie[i] += e; tie[j] += e;
        line(ctx, S[i][0] * RAD, S[i][1] * RAD, S[j][0] * RAD, S[j][1] * RAD, e <= 0 ? 0 : 0.011 * o.line * o.size * Math.pow(e, 0.7) * lerp(1 - 0.5 * o.depth, 1, depth));
      }
      const pulse = q(1.4);
      for (let i = 0; i < n; i++) bead(ctx, S[i], NOSQ(o), 0.92 + 0.08 * Math.sin(t * pulse + i * 2.7), o.square * clamp(tie[i] / 1.1, 0, 1));
      const hop = q(0.55, 1), hops = Math.max(1, Math.round(hop * 16 / 0.24)), sig = Math.round(o.signals);
      for (let s = 0; s < sig; s++) {
        const u = t * hop + s * 7.31, seg = ((Math.floor(u) % hops) + hops) % hops, f = frac(u);
        const a = Math.floor(hashD(seg, s * 3.1 + 1.7) * n), b = Math.floor(hashD(seg, s * 5.7 + 4.2) * n);
        if (a === b) { dot(ctx, 0, 0, 0); continue; }
        const x = lerp(nodes[a][0], nodes[b][0], f), y = lerp(nodes[a][1], nodes[b][1], f), z = lerp(nodes[a][2], nodes[b][2], f), l = Math.max(1e-6, Math.hypot(x, y, z)), p = pt(x / l, y / l, z / l);
        dot(ctx, p[0] * RAD, p[1] * RAD, 0.0135 * o.size * lerp(1 - 0.5 * o.depth, 1, (p[2] + 1) / 2) * Math.min(1, f / 0.15, (1 - f) / 0.15));
      }
    });

  /* ---------- Weaving: three strands of beads plait round the sphere ---------- */
  orb('lattice-weaving', 'Weaving, lattice', 'Three strands of ten beads wind round a sphere and trade places as they go, like a plait. Each bead shrinks away at one pole and grows again at the other.',
    1.625, () => TURN / 0.4,
    { beads: P('Beads per strand', 4, 14, 1, 10), turns: P('Turns', 0.5, 3, 0.05, 1), weave: P('Weave', 0, 2, 0.01, 1), size: P('Bead size', 0.3, 1.6, 0.01, 0.62) },
    (ctx, t, o, q) => {
      const pt = view(t * q(0.4), 0.3), n = Math.round(o.beads), slide = q(0.045, 1 / n), rate = q(0.8);
      for (let s = 0; s < 3; s++) {
        const phase = s / 3 * TURN;
        for (let i = 0; i < n; i++) {
          const u = (frac((i + 0.5) / n + t * slide) * 2 - 1) * 0.96, surf = Math.sqrt(Math.max(0, 1 - u * u)), end = ease5((0.96 - Math.abs(u)) / 0.16);
          const a = u * Math.PI * o.turns + phase, w = 1 + 0.085 * o.weave * Math.sin(u * Math.PI * o.turns * 2 + phase * 2 + t * rate);
          const p = pt(Math.cos(a) * surf * w, u * w, Math.sin(a) * surf * w);
          bead(ctx, [p[0], p[1], p[2] / w], o, end);
        }
      }
    });

  /* ---------- Composing: a sash of bars rides a tilted band and undulates ---------- */
  function band(ta) {     /* the band's plane: u and v span it, n is its normal */
    const u = [1, 0, 0], v = [0, Math.cos(ta), Math.sin(ta)];
    return { u, v, n: [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]] };
  }
  orb('lattice-composing', 'Composing, lattice', 'A sash of bars rides a tilted band round the sphere. Two waves travel along it, lifting and dropping the bars in turn; they thicken as they come forward.',
    2.34, () => 3 * TURN / 1.7,
    { bars: P('Bars', 8, 30, 1, 18), width: P('Sash width', 0.1, 0.8, 0.01, 0.42), wobble: P('Wave', 0, 2, 0.01, 1), size: P('Bar weight', 0.5, 1.6, 0.01, 1), depth: P('Depth', 0, 1, 0.01, 0.75) },
    (ctx, t, o, q) => {
      const pt = view(0, 0.3), B = band(0.55), n = Math.round(o.bars), w1 = q(1.7), w2 = q(1.1);
      const on = (a, off) => { const x = B.u[0] * Math.cos(a) + B.v[0] * Math.sin(a) + B.n[0] * off, y = B.u[1] * Math.cos(a) + B.v[1] * Math.sin(a) + B.n[1] * off, z = B.u[2] * Math.cos(a) + B.v[2] * Math.sin(a) + B.n[2] * off, l = Math.hypot(x, y, z); return pt(x / l, y / l, z / l); };
      for (let k = 0; k < n; k++) {
        const a = k / n * TURN, wob = (0.16 * Math.sin(a * 3 - t * w1) + 0.07 * Math.sin(a * 5 + t * w2)) * o.wobble;
        const p1 = on(a, wob - o.width / 2), p2 = on(a, wob + o.width / 2), d = ((p1[2] + p2[2]) / 2 + 1) / 2;
        line(ctx, p1[0] * RAD, p1[1] * RAD, p2[0] * RAD, p2[1] * RAD, 0.034 * o.size * lerp(1 - 0.62 * o.depth, 1, d));
      }
    }, { plain: true });

  /* ---------- Breathing: the ring of ten breathes out into bars and back ---------- */
  orb('lattice-breathing', 'Breathing, lattice', 'The ring of ten dots breathes: on the in-breath each dot stretches into a bar and the ring swells into slow lobes, on the out-breath it settles back to the plain ring.',
    1, () => 7,
    { bars: P('Dots', 6, 24, 1, 10), stretch: P('Stretch', 0, 2, 0.01, 1), lobes: P('Lobes', 0, 2, 0.01, 1), size: P('Dot size', 0.5, 1.6, 0.01, 1) },
    (ctx, t, o) => {
      const n = Math.round(o.bars), x = TURN * t / 7, breath = ease5(0.5 - 0.5 * Math.cos(x)), w = 2 * G.DOT * o.size * Math.min(1, 14 / n);
      for (let k = 0; k < n; k++) {
        const a = -Math.PI / 2 + k / n * TURN, lobe = (0.085 * Math.sin(a * 3 - x) + 0.04 * Math.sin(a * 5 + 2 * x)) * o.lobes * breath;
        const r = RAD * (1 + lobe + 0.03 * breath), h = Math.max(0.0005, 0.045 * o.stretch * breath * (1 + 2.2 * lobe));
        line(ctx, (r - h) * Math.cos(a), (r - h) * Math.sin(a), (r + h) * Math.cos(a), (r + h) * Math.sin(a), w * (1 - 0.22 * breath));
      }
    }, { plain: true, fields: { from: 'ring', to: 'ring' } });

  /* ---------- Shaping: the ring becomes a triangle, then a square of soft squares, then the ring again ---------- */
  function polyPath(verts) {
    const V = verts.length, L = [];
    let total = 0;
    for (let i = 0; i < V; i++) { const a = verts[i], b = verts[(i + 1) % V], l = Math.hypot(b[0] - a[0], b[1] - a[1]); L.push(l); total += l; }
    return f => {
      let target = f * total, i = 0;
      while (target > L[i] && i < V - 1) { target -= L[i]; i++; }
      const a = verts[i], b = verts[(i + 1) % V], ff = L[i] ? Math.min(1, target / L[i]) : 0;
      return [a[0] + (b[0] - a[0]) * ff, a[1] + (b[1] - a[1]) * ff];
    };
  }
  const K = 1 / 0.24;     /* the library's outlines, scaled so its circle is the ring */
  const SHAPES = [
    f => { const a = -Math.PI / 2 + f * TURN; return [Math.cos(a), Math.sin(a)]; },
    polyPath([[0.0, -0.26 * K], [0.24 * K, 0.16 * K], [-0.24 * K, 0.16 * K]]),
    polyPath([[0, -0.2 * K], [0.2 * K, -0.2 * K], [0.2 * K, 0.2 * K], [-0.2 * K, 0.2 * K], [-0.2 * K, -0.2 * K]])
  ];
  const HOLD = 1.4, MORPH = 0.9, SEG = HOLD + MORPH;
  orb('lattice-shaping', 'Shaping, lattice', 'The ring of dots holds, becomes a triangle, then a square whose dots turn to soft squares, and returns to the ring. The dots stay evenly spaced the whole way.',
    1.5, () => SEG * 3,
    { dots: P('Dots', 6, 24, 1, 12), size: P('Dot size', 0.5, 1.6, 0.01, 1), square: P('Square marks', 0, 1, 0.01, 1) },
    (ctx, t, o) => {
      const span = SEG * 3, tc = ((t % span) + span) % span, k = Math.min(2, Math.floor(tc / SEG)), local = tc - k * SEG;
      const m = local > HOLD ? ease5((local - HOLD) / MORPH) : 0, A = SHAPES[k], B = SHAPES[(k + 1) % 3], M = 160, pts = [], L = [];
      for (let i = 0; i < M; i++) { const a = A(i / M), b = B(i / M); pts.push([a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m]); }
      let total = 0;
      for (let i = 0; i < M; i++) { const a = pts[i], b = pts[(i + 1) % M], l = Math.hypot(b[0] - a[0], b[1] - a[1]); L.push(l); total += l; }
      /* how square the marks are: fully on the square, not at all on the ring or the triangle */
      const sq = (k === 2 ? 1 - m : k === 1 ? m : 0) * o.square, n = Math.round(o.dots), pulse = 1 + 0.02 * Math.sin(local * TURN / SEG);
      const r = G.DOT * o.size * Math.min(1, 14 / n);
      let seg = 0, acc = 0;
      for (let j = 0; j < n; j++) {
        const target = j / n * total;
        while (acc + L[seg] < target && seg < M - 1) { acc += L[seg]; seg++; }
        const a = pts[seg], b = pts[(seg + 1) % M], f = L[seg] ? Math.min(1, (target - acc) / L[seg]) : 0;
        mark(ctx, (a[0] + (b[0] - a[0]) * f) * pulse * RAD, (a[1] + (b[1] - a[1]) * f) * pulse * RAD, r, sq, 0);
      }
    }, { plain: true, fields: { from: 'ring', to: 'ring' } });
})();
