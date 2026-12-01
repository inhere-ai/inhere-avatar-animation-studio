/* Thinking orbs, as motions for the InHere avatar tool
   =====================================================
   The nine animations of thinking-orbs 0.3.2 by Jakub Antalik, the library behind the "Thinking orbs" page of
   libraries.dev/studio (source: github.com/Jakubantalik/thinking-orbs, src/engine). Bring this file in with
   "Import motion": each of the nine becomes a state, in the library's own look. motions/orb-states.js holds the
   same nine movements redrawn in the avatar's marks.

   What is the library's: every shape, count, radius, speed and preset below. The core helpers, the profiles,
   the presets and the nine frame builders are its code, changed only where a comment says "changed".

   What was changed to fit this tool's engine:
     1. Loops. The library's motions never repeat; this tool needs each to return exactly to its first frame.
        Every rate is nudged to the nearest one that completes whole turns in the motion's span (see snap),
        and in Connecting the wander and the signal picker wrap round. Most rates move by a few per cent;
        the ones that move more are noted where they happen.
     2. One ink. The library shades depth in greys and fades dots in and out. This engine draws solid ink
        only, so a dot's grey and its fade become its size, as in a halftone: the lighter, the smaller.
     3. Order. Dots keep a fixed order instead of being sorted by depth on every frame. With one ink the
        order cannot be seen, and it lets Lottie and the transitions follow each dot.
     4. Connecting's edges are drawn with the engine's line(). The pairs of nodes that ever join are found
        once, so each edge is the same shape throughout, and a signal swells in and out at the ends of its
        run rather than appearing at full size.

   thinking-orbs is MIT licensed:

   MIT License. Copyright (c) 2026 Jakub Antalik

   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
   documentation files (the "Software"), to deal in the Software without restriction, including without
   limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the
   Software, and to permit persons to whom the Software is furnished to do so, subject to the following
   conditions:

   The above copyright notice and this permission notice shall be included in all copies or substantial
   portions of the Software.

   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED
   TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL
   THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF
   CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
   DEALINGS IN THE SOFTWARE. */
(function () {
  /* ---------- The Studio's controls, as parameters ----------
     The tool's Controls panel shows these for each state; the values reach draw as its third argument. */
  const PARAMS = {
    design: { label: 'Design', options: [[64, '64 fine'], [32, '32'], [20, '20 bold']], value: 64 },   // the library's three size designs
    dots: { label: 'Dots amount', min: 0.4, max: 2, step: 0.01, value: 1 },
    dotSize: { label: 'Dot size', min: 0.5, max: 2, step: 0.01, value: 1 },
    shade: { label: 'Halftone', min: 0, max: 1, step: 0.01, value: 1 },      // how far a dot's grey becomes smallness
    ghost: { label: 'Guide dots', min: 0, max: 2, step: 0.01, value: 1 },    // the orbit paths and the sphere behind the braid and the sash
    span: { label: 'Orb size', min: 0.3, max: 0.8, step: 0.01, value: 0.6 }  // 0.6 puts its edge where the ring of ten dots sits
  };
  const TUNE = {};
  for (const k in PARAMS) TUNE[k] = PARAMS[k].value;
  const TURN = Math.PI * 2;

  /* ---------- Core (thinking-orbs: engine/core) ---------- */
  const mixTo = (a, b, f) => a + (b - a) * f;
  const frac = x => x - Math.floor(x);
  function hashD(a, b) { const h = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return h - Math.floor(h); }
  /* changed: the noise wraps in y every `period` cells, so the time it is read along can loop */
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
  function makeProj(yaw, tilt, cx, cy, scale) {
    const st = Math.sin(tilt), ct = Math.cos(tilt), sy = Math.sin(yaw), cyw = Math.cos(yaw);
    return (x, y, z) => {
      const x1 = x * cyw + z * sy, z1 = -x * sy + z * cyw, y1 = y * ct - z1 * st, z2 = y * st + z1 * ct;
      return [cx + x1 * scale, cy - y1 * scale, z2];
    };
  }
  const radiusScale = (size, pow) => Math.pow(size / 300, pow);

  /* ---------- Profiles and presets (thinking-orbs: engine/profiles, presets) ---------- */
  const COUNT_PAIRS = [['latRings', 'lonDensity'], ['rings', 'lonDensity'], ['lanes', 'segs']];
  const COUNT_KEYS = ['orbitN', 'ghostN', 'nodeN', 'strandN', 'signals'];
  const RADIUS_KEYS = ['rBase', 'rDepth', 'rActive', 'rDot', 'ghostR', 'partR', 'partRDepth', 'nodeR', 'nodeRDepth'];
  function scaleCounts(opts, scale) {
    const out = Object.assign({}, opts), done = {}, rt = Math.sqrt(scale);
    for (const [a, b] of COUNT_PAIRS) {
      if (out[a] != null && out[b] != null && !done[a] && !done[b]) { out[a] = Math.max(2, Math.round(out[a] * rt)); out[b] = Math.max(2, Math.round(out[b] * rt)); done[a] = done[b] = true; }
    }
    for (const k of COUNT_KEYS) if (out[k] != null && out[k] !== 0 && !done[k]) out[k] = Math.max(1, Math.round(out[k] * scale));
    if (out.iconD != null) out.iconD = Math.max(0.02, out.iconD * scale);
    return out;
  }
  function scaleRadii(opts, scale) {
    const out = Object.assign({}, opts);
    for (const k of RADIUS_KEYS) if (out[k] != null) out[k] = out[k] * scale;
    out.rSizeMul = (out.rSizeMul == null ? 1 : out.rSizeMul) * scale;
    return out;
  }
  const BASE = {
    globe: { latRings: 17, lonDensity: 44, rBase: 0.6, rDepth: 1.7, rBoost: 1.0, inkFar: 0.62, inkSpan: 0.54, rsPow: 0.6, rMin: 0.3 },
    orbits: { orbitN: 12, ghostN: 40, ghostR: 0.9, ghostA: 0.5, particles: 3, partR: 1.2, partRDepth: 1.6, rsPow: 0.6, rMin: 0.3 },
    rubik: { latRings: 15, lonDensity: 40, moveCount: 14, rBase: 0.6, rDepth: 1.7, rActive: 0.3, inkFar: 0.62, inkSpan: 0.54, rsPow: 0.6, rMin: 0.3 },
    wave: { rings: 15, lonDensity: 40, rBase: 0.6, rDepth: 1.7, rsPow: 0.6, rMin: 0.3 },
    web: { nodeN: 30, thr: 0.72, signals: 5, nodeR: 1.4, nodeRDepth: 1.8, lineW: 0.8, rsPow: 0.6, rMin: 0.3 },
    braid: { strandN: 52, turns: 3.0, ghostN: 150, rBase: 1.2, rDepth: 1.8, rsPow: 0.6, rMin: 0.3 },
    ribbon: { lanes: 5, segs: 88, ghostN: 150, rBase: 1.1, rDepth: 1.7, rsPow: 0.6, rMin: 0.3 },
    ring: { lanes: 5, segs: 88, ghostN: 0, faceOn: 1, rBase: 1.1, rDepth: 1.7, rsPow: 0.6, rMin: 0.3 },
    morph: { rDot: 0.021, iconD: 1, rMin: 0.25 }
  };
  const PRESETS = {
    orbits: { 64: { speed: 1.885, count: 1, size: 1 }, 32: { speed: 2.9072, count: 0.4251, size: 1.6849 }, 20: { speed: 3.9, count: 0.238, size: 2.4 } },
    globe: { 64: { speed: 2.015, count: 0.42, size: 1.15, extra: { scanMul: 4.08, dimBase: 0.45 } }, 32: { speed: 2.3803, count: 0.1839, size: 1.4769, extra: { scanMul: 4.2301, dimBase: 0.45 } }, 20: { speed: 2.665, count: 0.105, size: 1.75, extra: { scanMul: 4.335, dimBase: 0.45 } } },
    rubik: { 64: { speed: 1.82, count: 0.35, size: 1.05 }, 32: { speed: 1.8964, count: 0.1537, size: 1.4951 }, 20: { speed: 1.95, count: 0.088, size: 1.9 } },
    wave: { 64: { speed: 4.388, count: 0.341, size: 1 }, 32: { speed: 4.1512, count: 0.169, size: 1.3232 }, 20: { speed: 3.998, count: 0.105, size: 1.6 } },
    web: { 64: { speed: 3.315, count: 1.35, size: 0.95 }, 32: { speed: 5.0104, count: 0.4942, size: 1.2571 }, 20: { speed: 6.63, count: 0.25, size: 1.52 } },
    braid: { 64: { speed: 1.625, count: 0.5, size: 1 }, 32: { speed: 2.2234, count: 0.2056, size: 1.2011 }, 20: { speed: 2.75, count: 0.1125, size: 1.36 } },
    ribbon: { 64: { speed: 2.34, count: 0.25, size: 0.85, extra: { spin: 0, bandMul: 3.9, wobMul: 1 } }, 32: { speed: 2.7776, count: 0.0969, size: 0.9766, extra: { spin: 0, bandMul: 4.49, wobMul: 1 } }, 20: { speed: 3.12, count: 0.051, size: 1.073, extra: { spin: 0, bandMul: 4.94, wobMul: 1 } } },
    ring: { 64: { speed: 3.24, count: 0.25, size: 0.956, extra: { spin: 0, bandMul: 3.627, wobMul: 0.368 } }, 32: { speed: 3.5517, count: 0.0678, size: 1.31, extra: { spin: 0, bandMul: 3.8265, wobMul: 0.4751 } }, 20: { speed: 3.78, count: 0.028, size: 1.622, extra: { spin: 0, bandMul: 3.968, wobMul: 0.565 } } },
    morph: { 64: { speed: 2.405, count: 0.702, size: 0.395, extra: { spread: 1.45 } }, 32: { speed: 2.2057, count: 0.5937, size: 0.6916, extra: { spread: 1.45 } }, 20: { speed: 2.08, count: 0.53, size: 1.011, extra: { spread: 1.45 } } }
  };
  const or = (v, d) => v == null ? d : v;

  /* ---------- The nine frame builders (thinking-orbs: engine/orbits, lattice, web, braid, ribbon, morph) ----------
     Each takes (size, t, o, q) and returns its marks in pixels of a size x size frame:
       dots  [x, y, radius, white, alpha, ghost, swell]   white 0 is the darkest ink, as in the library; swell (optional) scales the drawn dot
       lines [x1, y1, x2, y2, width, white, alpha]
     t is the motion's own clock, running from 0 to q.span. q(rate) is that rate snapped to the loop; q(rate, per)
     snaps to a picture that repeats every `per` of the angle rather than every full turn. */

  /* Working: particles on tilted orbits */
  function frameOrbits(size, t, o, q) {
    const cx = size / 2, cy = size / 2, R = (size / 2) * 0.82;
    const pt = makeProj(t * q(0.12), 0.3, cx, cy, 1), rs = radiusScale(size, or(o.rsPow, 0.6));
    const dots = [], orbitN = or(o.orbitN, 12), ghostN = or(o.ghostN, 40), particles = or(o.particles, 3);
    for (let orb = 0; orb < orbitN; orb++) {
      const h1 = hashD(orb, 1.7), h2 = hashD(orb, 5.2), h3 = hashD(orb, 8.9);
      const ro = R * (0.45 + 0.52 * h1), th = h1 * 2 * Math.PI, phi = Math.acos(2 * h2 - 1);
      const nx = Math.sin(phi) * Math.cos(th), ny = Math.cos(phi), nz = Math.sin(phi) * Math.sin(th);
      let ux = -ny, uy = nx;
      const uz = 0, ul = Math.max(1e-6, Math.sqrt(ux * ux + uy * uy));
      ux /= ul; uy /= ul;
      const vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
      /* changed: snapped so each particle moves on a whole number of places (they are evenly spaced) per loop */
      const speed = q((0.25 + 0.55 * h3) * (h3 > 0.5 ? 1 : -1), TURN / particles);
      for (let k = 0; k < ghostN; k++) {
        const a = (k / ghostN) * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a);
        const p = pt((ux * ca + vx * sa) * ro, (uy * ca + vy * sa) * ro, (uz * ca + vz * sa) * ro), depth = (p[2] / ro + 1) / 2;
        dots.push([p[0], p[1], or(o.ghostR, 0.9) * rs, 0.72, or(o.ghostA, 0.5) * (0.4 + 0.6 * depth), 1]);
      }
      for (let m = 0; m < particles; m++) {
        const a = t * speed + (m / particles) * 2 * Math.PI + h2 * 6, ca = Math.cos(a), sa = Math.sin(a);
        const p = pt((ux * ca + vx * sa) * ro, (uy * ca + vy * sa) * ro, (uz * ca + vz * sa) * ro), depth = (p[2] / ro + 1) / 2;
        dots.push([p[0], p[1], (or(o.partR, 1.2) + or(o.partRDepth, 1.6) * depth) * rs, 0.3 - 0.22 * depth, 1, 0]);
      }
    }
    return { dots, lines: [] };
  }

  /* Searching: a scan meridian sweeps a dotted globe */
  function frameGlobe(size, t, o, q) {
    const spin = 0.5, cx = size / 2, cy = size / 2, radius = (size / 2) * 0.82;
    /* changed: the slow nod runs once per turn of the globe (0.5 for 0.35), the one rate here that moves far */
    const tilt = 0.4 + 0.06 * Math.sin(t * q(0.35));
    const pt = makeProj(t * q(spin), tilt, cx, cy, radius), rs = radiusScale(size, or(o.rsPow, 0.6));
    const scan = t * q((1.7 - spin) * or(o.scanMul, 1));     /* the scan's angle against the lattice itself */
    const dimBase = or(o.dimBase, 1), dots = [], latRings = or(o.latRings, 17), lonDensity = or(o.lonDensity, 44);
    for (let li = 0; li <= latRings; li++) {
      const lat = -Math.PI / 2 + (li / latRings) * Math.PI, cosLat = Math.cos(lat), sinLat = Math.sin(lat);
      const lonCount = Math.max(1, Math.round(Math.abs(cosLat) * lonDensity));
      for (let lj = 0; lj < lonCount; lj++) {
        const lon = (lj / lonCount) * 2 * Math.PI, p = pt(cosLat * Math.cos(lon), sinLat, cosLat * Math.sin(lon)), z = p[2], depth = (z + 1) / 2;
        const d = angleDelta(lon, scan), boost = Math.exp(-(d * d) / 0.18) * Math.max(0, z);
        dots.push([p[0], p[1], (or(o.rBase, 0.6) + or(o.rDepth, 1.7) * depth + or(o.rBoost, 1) * boost) * rs,
          or(o.inkFar, 0.62) - or(o.inkSpan, 0.54) * depth, dimBase + (1 - dimBase) * Math.min(1, boost), 0]);
      }
    }
    return { dots, lines: [] };
  }

  /* Solving: bands scramble in quarter turns, then click back solved */
  function solveCycle(time, count, slotDur, rest) {
    const cyc = 2 * count * slotDur + rest, tc = time % cyc, amount = new Array(count).fill(0);
    let active = -1;
    if (tc < 2 * count * slotDur) {
      const slot = Math.floor(tc / slotDur), p = (tc - slot * slotDur) / slotDur, cl = Math.min(1, p / 0.7), ep = 1 - Math.pow(1 - cl, 3);
      if (slot < count) { for (let i = 0; i < slot; i++) amount[i] = 1; amount[slot] = ep; active = slot; }
      else { const u = 2 * count - 1 - slot; for (let i = 0; i < u; i++) amount[i] = 1; amount[u] = 1 - ep; active = u; }
    }
    return { amount, active };
  }
  function applyMoves(pt3, moves, sc) {
    let x = pt3[0], y = pt3[1], z = pt3[2], inActive = false;
    for (let i = 0; i < moves.length; i++) {
      if (sc.amount[i] <= 0) continue;
      const mv = moves[i], coord = mv.axis === 0 ? x : mv.axis === 1 ? y : z;
      if (coord < mv.lo || coord >= mv.hi) continue;
      if (i === sc.active) inActive = true;
      const a = mv.ang * sc.amount[i], ca = Math.cos(a), sa = Math.sin(a);
      if (mv.axis === 0) { const y2 = y * ca - z * sa; z = y * sa + z * ca; y = y2; }
      else if (mv.axis === 1) { const x2 = x * ca + z * sa; z = -x * sa + z * ca; x = x2; }
      else { const x2 = x * ca - y * sa; y = x * sa + y * ca; x = x2; }
    }
    return [x, y, z, inActive];
  }
  function makeMoves(count) {
    const moves = [];
    for (let i = 0; i < count; i++) {
      const axis = Math.min(2, Math.floor(hashD(i, 2.3) * 3)), lo = -1.0 + 0.5 * Math.min(3, Math.floor(hashD(i, 5.9) * 4)), dir = hashD(i, 7.7) < 0.5 ? 1 : -1;
      moves.push({ axis, lo, hi: lo + 0.5, ang: (dir * Math.PI) / 2 });
    }
    return moves;
  }
  function frameRubik(size, t, o, q) {
    const cx = size / 2, cy = size / 2, R = (size / 2) * 0.82;
    /* changed: one turn and two nods per solve (0.485 for 0.55, 0.97 for 0.9), so the loop is one whole solve */
    const pt = makeProj(t * q(0.55), 0.35 + 0.1 * Math.sin(t * q(0.9)), cx, cy, R), rs = radiusScale(size, or(o.rsPow, 0.6));
    const moveCount = or(o.moveCount, 14), moves = o._moves || (o._moves = makeMoves(moveCount)), sc = solveCycle(t, moveCount, 0.42, 1.2);
    const dots = [], latRings = or(o.latRings, 15), lonDensity = or(o.lonDensity, 40);
    for (let li = 0; li <= latRings; li++) {
      const lat = -Math.PI / 2 + (li / latRings) * Math.PI, cosLat = Math.cos(lat), sinLat = Math.sin(lat);
      const lonCount = Math.max(1, Math.round(Math.abs(cosLat) * lonDensity));
      for (let lj = 0; lj < lonCount; lj++) {
        const lon = (lj / lonCount) * 2 * Math.PI, m = applyMoves([cosLat * Math.cos(lon), sinLat, cosLat * Math.sin(lon)], moves, sc);
        const p = pt(m[0], m[1], m[2]), depth = (p[2] + 1) / 2;
        dots.push([p[0], p[1], (or(o.rBase, 0.6) + or(o.rDepth, 1.7) * depth + (m[3] ? or(o.rActive, 0.3) : 0)) * rs,
          or(o.inkFar, 0.62) - or(o.inkSpan, 0.54) * depth - (m[3] ? 0.14 : 0), 1, 0]);
      }
    }
    return { dots, lines: [] };
  }

  /* Listening: a waveform rolls through the rings */
  function frameWave(size, t, o, q) {
    const cx = size / 2, cy = size / 2, R = (size / 2) * 0.874;
    const pt = makeProj(t * q(0.18), 0.38, cx, cy, 1), rs = radiusScale(size, or(o.rsPow, 0.6));
    const dots = [], rings = or(o.rings, 15), lonDensity = or(o.lonDensity, 40), w1 = q(2.1), w2 = q(1.27);
    for (let ri = 0; ri <= rings; ri++) {
      const lat = -Math.PI / 2 + (ri / rings) * Math.PI, cosLat = Math.cos(lat), sinLat = Math.sin(lat);
      const w = 0.62 * Math.sin(t * w1 - ri * 0.52) + 0.38 * Math.sin(t * w2 + ri * 0.83), rr = R * (0.88 + 0.105 * w);
      const lonCount = Math.max(1, Math.round(Math.abs(cosLat) * lonDensity)), crest = Math.max(0, w);
      for (let lj = 0; lj < lonCount; lj++) {
        const lon = (lj / lonCount) * 2 * Math.PI, p = pt(cosLat * Math.cos(lon) * rr, sinLat * rr, cosLat * Math.sin(lon) * rr), depth = (p[2] / R + 1) / 2;
        dots.push([p[0], p[1], (or(o.rBase, 0.6) + or(o.rDepth, 1.7) * depth) * (1 + 0.4 * crest) * rs, 0.66 - 0.56 * depth - 0.1 * crest, 1, 0]);
      }
    }
    return { dots, lines: [] };
  }

  /* Connecting: a constellation wires itself, packets running the edges */
  function webNodes(t, nodeN) {
    const nodes = [];
    for (let i = 0; i < nodeN; i++) {
      const d = fibDir(i, nodeN);
      /* changed: the three wanders wrap after 16, 14 and 18 cells, which is exactly one span at their own rates */
      const x = d[0] + 0.3 * (vnoise(i * 0.31 + 9, t * 0.24, 16) - 0.5) * 2;
      const y = d[1] + 0.3 * (vnoise(i * 0.53 + 27, t * 0.21, 14) - 0.5) * 2;
      const z = d[2] + 0.3 * (vnoise(i * 0.77 + 55, t * 0.27, 18) - 0.5) * 2;
      const l = Math.sqrt(x * x + y * y + z * z);
      nodes.push([x / l, y / l, z / l]);
    }
    return nodes;
  }
  const gap = (a, b) => Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2]));
  /* changed: every pair of nodes that comes within reach at some point in the loop, found once */
  function webPairs(o, nodeN, thr, span) {
    if (o._pairs) return o._pairs;
    const seen = {}, pairs = [], steps = 240;
    for (let s = 0; s < steps; s++) {
      const nodes = webNodes(span * s / steps, nodeN);
      for (let i = 0; i < nodeN; i++) for (let j = i + 1; j < nodeN; j++) if (!seen[i * nodeN + j] && gap(nodes[i], nodes[j]) < thr * 1.02) { seen[i * nodeN + j] = true; pairs.push([i, j]); }
    }
    pairs.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return (o._pairs = pairs);
  }
  function frameWeb(size, t, o, q) {
    const cx = size / 2, cy = size / 2, R = (size / 2) * 0.8 * or(o.spread, 1);
    /* changed: one turn per span (0.094 for 0.12): the span is set by the wander, and the drift is slow either way */
    const pt = makeProj(t * q(0.12), 0.32, cx, cy, R), rs = radiusScale(size, or(o.rsPow, 0.6));
    const nodeN = or(o.nodeN, 30), thr = or(o.thr, 0.72), nodeR = or(o.nodeR, 1.4), nodeRDepth = or(o.nodeRDepth, 1.8);
    const nodes = webNodes(t, nodeN), P = nodes.map(n => pt(n[0], n[1], n[2])), lines = [], dots = [], pulse = q(1.4);
    for (const [i, j] of webPairs(o, nodeN, thr, q.span)) {
      const dist = gap(nodes[i], nodes[j]), depth = ((P[i][2] + P[j][2]) / 2 + 1) / 2;
      lines.push([P[i][0], P[i][1], P[j][0], P[j][1], Math.max(0.6, or(o.lineW, 0.8) * rs), 0.42, dist >= thr ? 0 : (1 - dist / thr) * (0.3 + 0.55 * depth)]);
    }
    for (let i = 0; i < nodeN; i++) {
      const depth = (P[i][2] + 1) / 2;
      dots.push([P[i][0], P[i][1], (nodeR + nodeRDepth * depth) * (1 + 0.25 * Math.sin(t * pulse + i * 2.7)) * rs, 0.55 - 0.45 * depth, 1, 0]);
    }
    /* changed: a whole number of hops per loop, the picker wrapping with them */
    const signals = or(o.signals, 5), hop = q(0.55, 1), hops = Math.max(1, Math.round(hop * q.span));
    for (let s = 0; s < signals; s++) {
      const u = t * hop + s * 7.31, seg = ((Math.floor(u) % hops) + hops) % hops, f = frac(u);
      const a = Math.floor(hashD(seg, s * 3.1 + 1.7) * nodeN), b = Math.floor(hashD(seg, s * 5.7 + 4.2) * nodeN);
      if (a === b) { dots.push([cx, cy, 0, 1, 0, 0]); continue; }
      const x = mixTo(nodes[a][0], nodes[b][0], f), y = mixTo(nodes[a][1], nodes[b][1], f), z = mixTo(nodes[a][2], nodes[b][2], f);
      const l = Math.max(1e-6, Math.sqrt(x * x + y * y + z * z)), p = pt(x / l, y / l, z / l), depth = (p[2] + 1) / 2;
      /* changed: swells in and out over the ends of its run, where the library shows it at once */
      dots.push([p[0], p[1], (nodeR * 1.5 + nodeRDepth * depth) * rs, 0.05, 0.5 + 0.5 * depth, 0, Math.min(1, f / 0.12, (1 - f) / 0.12)]);
    }
    return { dots, lines };
  }

  /* Weaving: three strands plait around the sphere */
  function frameBraid(size, t, o, q) {
    const cx = size / 2, cy = size / 2, R = (size / 2) * 0.76;
    const pt = makeProj(t * q(0.4), 0.3, cx, cy, 1), rs = radiusScale(size, or(o.rsPow, 0.6));
    const dots = [], ghostN = or(o.ghostN, 150);
    for (let i = 0; i < ghostN; i++) {
      const d = fibDir(i, ghostN), p = pt(d[0] * R, d[1] * R, d[2] * R), depth = (p[2] / R + 1) / 2;
      dots.push([p[0], p[1], 0.8 * rs, 0.78, 0.1 + 0.22 * depth, 1]);
    }
    const strandN = or(o.strandN, 52), turns = or(o.turns, 3), slide = q(0.045, 1 / strandN), weaveRate = q(0.8);
    for (let s = 0; s < 3; s++) {
      const phase = (s / 3) * 2 * Math.PI;
      for (let i = 0; i < strandN; i++) {
        /* changed: a strand's dots shrink to nothing at its two ends (the library leaves them at 40%), since
           that is where each one passes from one pole to the other */
        const u = (frac(i / strandN + t * slide) * 2 - 1) * 0.96, surf = Math.sqrt(Math.max(0, 1 - u * u)), endFade = Math.min(1, (0.96 - Math.abs(u)) / 0.1);
        const a = u * Math.PI * turns + phase, weave = 1 + 0.075 * Math.sin(u * Math.PI * turns * 2 + phase * 2 + t * weaveRate), rr = surf * R * weave;
        const p = pt(Math.cos(a) * rr, u * R * weave, Math.sin(a) * rr), depth = (p[2] / R + 1) / 2;
        dots.push([p[0], p[1], (or(o.rBase, 1.2) + or(o.rDepth, 1.8) * depth) * rs, 0.55 - 0.45 * depth, endFade * (0.45 + 0.55 * depth), 0]);
      }
    }
    return { dots, lines: [] };
  }

  /* Composing (a sash on a fixed band) and Breathing (faceOn: a ring whose radius undulates) */
  function frameRibbon(size, t, o, q) {
    const cx = size / 2, cy = size / 2, R = (size / 2) * 0.78, spin = or(o.spin, 1), camTilt = 0.3;
    const pt = makeProj(t * 0.1 * spin, camTilt, cx, cy, 1), rs = radiusScale(size, or(o.rsPow, 0.6));
    const dots = [], ghostN = or(o.ghostN, 150);
    for (let i = 0; i < ghostN; i++) {
      const d = fibDir(i, ghostN), p = pt(d[0] * R, d[1] * R, d[2] * R), depth = (p[2] / R + 1) / 2;
      dots.push([p[0], p[1], 0.8 * rs, 0.78, 0.1 + 0.22 * depth, 1]);
    }
    const ya = t * 0.24 * spin, ta = o.faceOn ? -camTilt : 0.55 + 0.3 * Math.sin(t * 0.18) * spin;
    const ux = Math.cos(ya), uy = 0, uz = Math.sin(ya), vx = -uz * Math.sin(ta), vy = Math.cos(ta), vz = ux * Math.sin(ta);
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const wobMul = or(o.wobMul, 1), wobAmp = 0.23 * wobMul, baseR = o.faceOn ? R / (1 + 0.85 * wobAmp) : R;
    const segs = or(o.segs, 88), lanes = Math.max(1, Math.round(or(o.lanes, 5) * or(o.bandMul, 1))), w1 = q(1.7), w2 = q(1.1);
    for (let w = 0; w < lanes; w++) {
      const laneOff = (w - (lanes - 1) / 2) * 0.075, edge = Math.abs(w - (lanes - 1) / 2) / Math.max(1, (lanes - 1) / 2);
      for (let k = 0; k < segs; k++) {
        const a = (k / segs) * 2 * Math.PI, wob = (0.16 * Math.sin(a * 3 - t * w1 + w * 0.22) + 0.07 * Math.sin(a * 5 + t * w2)) * wobMul;
        const radial = o.faceOn ? 1 + wob : 1, off = o.faceOn ? laneOff : laneOff + wob;
        const x = ux * Math.cos(a) + vx * Math.sin(a) + nx * off, y = uy * Math.cos(a) + vy * Math.sin(a) + ny * off, z = uz * Math.cos(a) + vz * Math.sin(a) + nz * off;
        const l = Math.sqrt(x * x + y * y + z * z), rr = baseR * radial, p = pt((x / l) * rr, (y / l) * rr, (z / l) * rr), depth = (p[2] / R + 1) / 2;
        dots.push([p[0], p[1], (or(o.rBase, 1.1) + or(o.rDepth, 1.7) * depth) * (1 - 0.25 * edge) * rs, 0.52 - 0.44 * depth + 0.18 * edge, 0.4 + 0.6 * depth, 0]);
      }
    }
    return { dots, lines: [] };
  }

  /* Shaping: a dotted outline morphs circle, triangle, square */
  const smoothE = x => x * x * (3 - 2 * x);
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
  const CYCLE = [
    f => { const a = -Math.PI / 2 + f * 2 * Math.PI; return [Math.cos(a) * 0.24, Math.sin(a) * 0.24]; },
    polyPath([[0.0, -0.26], [0.24, 0.16], [-0.24, 0.16]]),
    polyPath([[0, -0.2], [0.2, -0.2], [0.2, 0.2], [-0.2, 0.2], [-0.2, -0.2]])
  ];
  const HOLD = 1.4, MORPH = 0.9, SEG = HOLD + MORPH;
  function frameMorph(size, t, o) {
    const K = CYCLE.length, tc = t % (SEG * K), k = Math.min(K - 1, Math.floor(tc / SEG)), local = tc - k * SEG;
    const m = local > HOLD ? smoothE((local - HOLD) / MORPH) : 0, sprd = or(o.spread, 1);
    const pA = CYCLE[k], pB = CYCLE[(k + 1) % K], M = 160, pts = [], L = [];
    for (let i = 0; i < M; i++) { const a = pA(i / M), b = pB(i / M); pts.push([(a[0] + (b[0] - a[0]) * m) * sprd, (a[1] + (b[1] - a[1]) * m) * sprd]); }
    let total = 0;
    for (let i = 0; i < M; i++) { const a = pts[i], b = pts[(i + 1) % M], l = Math.hypot(b[0] - a[0], b[1] - a[1]); L.push(l); total += l; }
    const n = Math.max(6, Math.round(34 * or(o.iconD, 1))), re = or(o.rDot, 0.021) * 1.35 * sprd;
    /* changed: the small breath of a formed shape runs once per shape (2.73 for 3.1), so it never skips */
    const pulse = 1 + 0.02 * Math.sin(local * TURN / SEG), dots = [], c2 = size / 2;
    let seg = 0, acc = 0;
    for (let k2 = 0; k2 < n; k2++) {
      const target = (k2 / n) * total;
      while (acc + L[seg] < target && seg < M - 1) { acc += L[seg]; seg++; }
      const a = pts[seg], b = pts[(seg + 1) % M], f = L[seg] ? Math.min(1, (target - acc) / L[seg]) : 0;
      dots.push([c2 + (a[0] + (b[0] - a[0]) * f) * pulse * size, c2 + (a[1] + (b[1] - a[1]) * f) * pulse * size, Math.max(0.35, re * size), 0.1, 1, 0]);
    }
    return { dots, lines: [] };
  }

  /* ---------- Into this engine ----------
     span: how long each motion's own clock runs before it is back where it began. */
  const ORBS = [
    ['working', 'orbits', 'Working, orbits', frameOrbits, () => TURN / 0.12, 'Particles run on tilted orbits, each orbit a faint dotted path. One slow turn of the whole figure per loop.'],
    ['searching', 'globe', 'Searching', frameGlobe, () => TURN / 0.5, 'A dotted globe turns while a scan meridian sweeps it: the dots it passes swell. One turn per loop.'],
    ['solving', 'rubik', 'Solving', frameRubik, o => 2 * or(o.moveCount, 14) * 0.42 + 1.2, 'Bands of a dotted globe twist in quarter turns, scrambling, then every move runs back and it clicks solved and rests.'],
    ['listening', 'wave', 'Listening, wave', frameWave, () => TURN / 0.18, 'A waveform rolls through the rings of a dotted globe, the crests swelling. One turn per loop.'],
    ['connecting', 'web', 'Connecting', frameWeb, () => 16 / 0.24, 'A constellation wires itself: nodes wander on a sphere, edges grow between near neighbours and packets run from node to node.'],
    ['weaving', 'braid', 'Weaving', frameBraid, () => TURN / 0.4, 'Three dotted strands plait round a sphere, trading places as they go. One turn per loop.'],
    ['composing', 'ribbon', 'Composing', frameRibbon, () => 3 * TURN / 1.7, 'A sash of dotted lanes rides a tilted band and undulates, two waves travelling along it.'],
    ['breathing', 'ring', 'Breathing', frameRibbon, () => 3 * TURN / 1.7, 'A face-on ring of dotted lanes slowly changes shape, its lobes swelling and pinching.'],
    ['shaping', 'morph', 'Shaping', frameMorph, () => SEG * CYCLE.length, 'A dotted outline holds a circle, becomes a triangle, then a square, and returns.']
  ];
  const stroke = typeof line === 'function' ? line : null;   /* older copies of the tool have no line(): the edges are left out */
  const inkOf = (white, alpha) => Math.min(1, Math.max(0, (1 - white) * alpha));
  /* A state's set-up for one choice of design, dots amount and dot size, worked out once and kept */
  function setUp(mode, frame, spanOf, P) {
    const design = PRESETS[mode][P.design] ? P.design : 64, key = mode + '|' + design + '|' + P.dots + '|' + P.dotSize;
    if (setUp.kept[key]) return setUp.kept[key];
    const preset = PRESETS[mode][design];
    let opts = Object.assign({}, BASE[mode]);
    if (preset.count !== 1) opts = scaleCounts(opts, preset.count);
    if (P.dots !== 1) opts = scaleCounts(opts, P.dots);
    if (preset.size !== 1) opts = scaleRadii(opts, preset.size);
    if (P.dotSize !== 1) opts = scaleRadii(opts, P.dotSize);
    if (preset.extra) opts = Object.assign(opts, preset.extra);
    const span = spanOf(opts);
    /* snap: the nearest rate that brings the angle round a whole number of times (at least once) in the span */
    const q = (rate, per) => { const u = (per || TURN) / span, n = Math.round(rate / u); return (n || (rate < 0 ? -1 : 1)) * u; };
    q.span = span;
    return (setUp.kept[key] = { frame, size: design, speed: preset.speed, opts, q, span });
  }
  setUp.kept = {};
  function drawOrb(ctx, t, m, P) {
    const f = m.frame(m.size, t * m.speed, m.opts, m.q), k = P.span / m.size, c = m.size / 2, rMin = or(m.opts.rMin, 0.3);
    ctx.fillStyle = INK;
    if (stroke) for (const l of f.lines) stroke(ctx, (l[0] - c) * k, (l[1] - c) * k, (l[2] - c) * k, (l[3] - c) * k, l[4] * k * mixTo(1, inkOf(l[5], l[6]), P.shade) * (l[6] > 0 ? 1 : 0));
    for (const d of f.dots) {
      const w = inkOf(d[3], d[4]);
      dot(ctx, (d[0] - c) * k, (d[1] - c) * k, w <= 0 || d[2] <= 0 ? 0 : Math.max(rMin, d[2]) * k * mixTo(1, Math.sqrt(w), P.shade) * (d[5] ? P.ghost : 1) * (d[6] == null ? 1 : d[6]));
    }
  }
  for (const [state, mode, name, frame, spanOf, note] of ORBS) {
    add({
      id: 'lib-' + state, name: name.split(',')[0] + ', library', from: 'orb', to: 'orb', params: PARAMS,
      spec: note + ' The library\'s own look. From thinking-orbs by Jakub Antalik (MIT).',
      L: P => { const m = setUp(mode, frame, spanOf, P || TUNE); return m.span / m.speed; },
      draw(ctx, t, P) { P = P || TUNE; drawOrb(ctx, t, setUp(mode, frame, spanOf, P), P); }
    });
  }
})();
