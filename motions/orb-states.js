/* Orb states for the InHere avatar
   ================================
   Nine states whose movement comes from thinking-orbs by Jakub Antalik (github.com/Jakubantalik/thinking-orbs,
   the library behind libraries.dev/studio "Thinking orbs"), made of the avatar's own parts.

   How the two are joined
     - The dot is home. Every change between the ten approved states passes through one dot, the circle:
       the old picture's shapes grow into it one after another, clockwise from the top, and the new
       picture's shapes peel out of it the same way round. Each state here begins and ends on that dot and
       opens and closes with exactly that peel (same timing, same sweep), as Speaking divides out of the
       circle and gathers back into it. So a change to or from any of these states looks like every other
       change in the system: into the dot, out of the dot. The tool is told to take them through the circle
       (via: 'circle') even where a count of ten would otherwise let them go dot for dot.
     - Ten main marks, as the ring has. Round in front and soft-square behind (Working's pieces), square
       when settled and round while moving (Idle's two shapes), upright capsules where the library draws
       bands (Speaking's bars). No hairlines and no slanted bars: nothing the ten do not already use.
     - Anything more is trim, drawn small: the orbit paths, the globe's fine lattice, the links of the
       chain. In a change of state trim just shrinks away and grows back.
     - Solid ink only: nothing fades, marks come and go by size.

   The movements are the library's: tilted orbits, a scan across a globe, a scramble and solve in clicks, a
   wave through the rings, a constellation wiring itself with packets running, a plait, an undulating sash,
   a ring slowly morphing, an outline that changes shape. Its helpers and maths are used below (the hash,
   the projection, the solve cycle's easing, the outline paths). motions/thinking-orbs.js holds the library's
   own look, dot for dot, and motions/orb-lattice.js an earlier study, to compare.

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
  const TURN = Math.PI * 2, RAD = G.RING, TEN = 10;
  /* The shape of every loop: a beat on the dot, the peel out, the movement, the gather, a beat on the dot.
     OPEN, CLOSE and SWEEP are the tool's own timings for a change of state (0.62s out, 0.5s in, each shape
     0.02s after the one before it, clockwise from the top), so these openings look like any other change.
     Solving, a long task, peels out and gathers back the same way round at its own slower pace (SOLVE_PACE). */
  const HOME = 0.12, OPEN = 0.62, CLOSE = 0.5, SWEEP = 0.02, TAIL = 0.25;
  const frac = x => x - Math.floor(x);
  function hashD(a, b) { const h = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return h - Math.floor(h); }
  const angleDelta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  /* Spin and tilt, looked at straight on: returns [x right, y down, z towards the viewer] */
  function view(yaw, tilt) {
    const st = Math.sin(tilt), ct = Math.cos(tilt), sy = Math.sin(yaw), cy = Math.cos(yaw);
    return (x, y, z) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; return [x1, -(y * ct - z1 * st), y * st + z1 * ct]; };
  }
  /* The nearest rate that brings an angle round a whole number of times in the movement (at least once) */
  const snapTo = span => (rate, per) => { const u = (per || TURN) / span, n = Math.round(rate / u); return (n || (rate < 0 ? -1 : 1)) * u; };
  const P = (label, min, max, step, value) => ({ label, min, max, step, value });
  const SIZE = P('Dot size', 0.5, 1.5, 0.01, 1), SQUARE = P('Square at the back', 0, 1, 0.01, 1), DEPTH = P('Depth', 0, 1, 0.01, 0.7);
  const far = (o, d) => lerp(1 - 0.6 * (o.depth == null ? 0 : o.depth), 1, d);     /* how much smaller a mark is at depth d (0 far, 1 near) */

  /* The order shapes peel out of the dot and gather back into it: clockwise from the top, as every change
     of state in the tool sweeps. Returns each place's turn. */
  function turns(places) {
    const ang = places.map(p => wrap(Math.atan2(p[1], p[0]) + Math.PI / 2 + 1e-6, TURN) + (Math.hypot(p[0], p[1]) < 0.04 ? -TURN : 0));
    const idx = places.map((p, i) => i).sort((a, b) => ang[a] - ang[b]), rank = [];
    idx.forEach((i, r) => { rank[i] = r; });
    return rank;
  }

  /* One state. span(p): seconds of movement between the two beats on the dot.
     figure(tau, p, q, t): the main marks' places at tau seconds into the movement, each [x, y, z, size, square, turn]
     with x, y, z on a sphere of the ring's size (z -1 far, 1 near). A place may carry .cap = [half width, half
     height] to be an upright capsule, .flat for a mark that is not shaped by depth, .swell to scale it, .fade to
     scale all of it once it is a tenth of the way out of the dot, the dot's own size it still carries included.
     fig.trim(ctx, u) draws the trim at u of its size. pace, if given, is { open, close, sweep } in place of
     OPEN, CLOSE and SWEEP, for a state that peels out and gathers back slower. */
  function outing(id, name, note, span, params, figure, more, pace) {
    const DEF = {}, kept = {}, OP = pace ? pace.open : OPEN, CL = pace ? pace.close : CLOSE, SW = pace ? pace.sweep : SWEEP;
    for (const k in params) DEF[k] = params[k].value;
    add(Object.assign({
      id, name, from: 'circle', to: 'circle', via: 'circle', params,
      L: p => HOME + span(p || DEF) + TAIL,
      spec: note + ' Starts and ends on the dot. Movement from thinking-orbs by Jakub Antalik (MIT).',
      draw(ctx, t, p) {
        p = p || DEF;
        const S = span(p), tau = clamp(t - HOME, 0, S), q = snapTo(S), fig = figure(tau, p, q, t), n = fig.length;
        const key = Object.keys(p).map(k => p[k]).join(','), k0 = kept[key] || (kept[key] = { out: turns(figure(0, p, q, 0)), back: turns(figure(S, p, q, HOME + S)) });
        const shut = S - CL - (n - 1) * SW;
        ctx.fillStyle = INK;
        if (fig.trim) { const u = ease5((tau - OP * 0.75) / 0.4) * (1 - ease5((tau - (shut - 0.4)) / 0.35)); trim(() => fig.trim(ctx, u)); }
        for (let j = 0; j < n; j++) {
          const f = fig[j], e = ease5((tau - k0.out[j] * SW) / OP) * (1 - ease5((tau - shut - k0.back[j] * SW) / CL));
          const d = clamp((f[2] + 1) / 2, 0, 1), x = f[0] * e * RAD, y = f[1] * e * RAD, deep = f.flat === true ? 1 : far(p, d);
          if (f.cap) capsule(ctx, x, y, lerp(G.R, f.cap[0], e), lerp(G.R, f.cap[1], e));
          else mark(ctx, x, y, lerp(G.R, G.DOT * (p.size == null ? 1 : p.size) * deep * (f[3] == null ? 1 : f[3]) * (f.swell == null ? 1 : f.swell), e) * (f.fade == null ? 1 : lerp(1, f.fade, ease5(e / 0.1))),
            clamp(e * ((f.flat === true ? 0 : (p.square == null ? 1 : p.square) * ease5(1 - d)) + (f[4] || 0)), 0, 1), f[5] || 0);
        }
      }
    }, more));
  }

  /* ---------- Working: three tilted orbits ---------- */
  const ORBITS = [{ n: 4, r: 1.0, phi: 1.2, th: 0.4, v: 0.62 }, { n: 3, r: 0.86, phi: 2.05, th: 2.5, v: -0.95 }, { n: 3, r: 0.7, phi: 0.5, th: 4.5, v: 1.3 }];
  outing('orb-working', 'Working, orbits', 'The dot opens into three tilted orbits of four, three and three pieces, which run at their own pace while the whole figure turns: round as they pass in front, soft-square behind.',
    () => 13,
    { pace: P('Pace', 0.3, 2.5, 0.01, 1), paths: P('Orbit paths', 0, 1, 0.01, 0.5), size: SIZE, square: SQUARE, depth: DEPTH },
    (tau, o, q) => {
      const pt = view(tau * q(0.42), 0.3), fig = [], tracks = [];
      for (const orb of ORBITS) {
        const nx = Math.sin(orb.phi) * Math.cos(orb.th), ny = Math.cos(orb.phi), nz = Math.sin(orb.phi) * Math.sin(orb.th);
        let ux = -ny, uy = nx;
        const ul = Math.max(1e-6, Math.hypot(ux, uy));
        ux /= ul; uy /= ul;
        const vx = -nz * uy, vy = nz * ux, vz = nx * uy - ny * ux;
        const at = a => pt((ux * Math.cos(a) + vx * Math.sin(a)) * orb.r, (uy * Math.cos(a) + vy * Math.sin(a)) * orb.r, vz * Math.sin(a) * orb.r);
        const speed = q(orb.v * o.pace, TURN / orb.n);
        for (let m = 0; m < orb.n; m++) { const p = at(tau * speed + m / orb.n * TURN + orb.th); fig.push([p[0], p[1], p[2] / orb.r, 1.08]); }
        tracks.push([at, orb.r]);
      }
      /* the paths: small marks the size of the loading dots, larger where an orbit comes forward */
      fig.trim = (ctx, u) => { for (const [at, r] of tracks) for (let j = 0; j < 14; j++) { const p = at(j / 14 * TURN); dot(ctx, p[0] * RAD, p[1] * RAD, 0.0085 * o.paths * o.size * far(o, (p[2] / r + 1) / 2) * u); } };
      return fig;
    });

  /* ---------- Searching: a globe, and a scan that sweeps it ---------- */
  const GLOBE = [[0, 1, 0, null]];
  for (let j = 0; j < 4; j++) { const lon = j / 4 * TURN; GLOBE.push([Math.cos(0.46) * Math.cos(lon), Math.sin(0.46), Math.cos(0.46) * Math.sin(lon), lon]); }
  for (let j = 0; j < 4; j++) { const lon = (j + 0.5) / 4 * TURN; GLOBE.push([Math.cos(0.46) * Math.cos(lon), -Math.sin(0.46), Math.cos(0.46) * Math.sin(lon), lon]); }
  GLOBE.push([0, -1, 0, null]);
  const FINE = [];       /* the globe's fine lattice, as trim: three rings of small dots between the ten */
  for (const [lat, n] of [[1.02, 6], [0, 12], [-1.02, 6]]) for (let j = 0; j < n; j++) { const lon = (j + 0.5) / n * TURN; FINE.push([Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon), lon]); }
  outing('orb-searching', 'Searching', 'The dot opens into a globe: a dot at each pole and two rings of four, with a fine lattice between. It turns while a scan sweeps round, and each dot swells as the scan passes.',
    () => 9,
    { scan: P('Scan speed', 0, 3, 0.01, 1), swell: P('Swell', 0, 1.5, 0.01, 1), lattice: P('Fine lattice', 0, 1, 0.01, 0.5), size: SIZE, square: SQUARE, depth: DEPTH },
    (tau, o, q) => {
      const pt = view(tau * q(0.75), 0.42 + 0.06 * Math.sin(tau * q(0.7))), scan = o.scan > 0 ? tau * q(1.9 * o.scan) : null;
      const lit = (g, z) => scan == null || g[3] == null ? 0 : Math.exp(-Math.pow(angleDelta(g[3], scan), 2) / 0.3) * Math.max(0, z);
      const fig = GLOBE.map(g => { const p = pt(g[0], g[1], g[2]); return [p[0], p[1], p[2], lerp(0.8, 1 + 0.45 * o.swell, lit(g, p[2]))]; });
      fig.trim = (ctx, u) => { for (const g of FINE) { const p = pt(g[0], g[1], g[2]); dot(ctx, p[0] * RAD, p[1] * RAD, 0.0078 * o.lattice * o.size * far(o, (p[2] + 1) / 2) * (1 + 0.9 * o.swell * lit(g, p[2])) * u); } };
      return fig;
    });

  /* ---------- Listening: the voice rolls down through the tiers of a globe ---------- */
  const TIERS = [[Math.PI / 2, 1, 0], [0.74, 2, 0.125], [0, 4, 0], [-0.74, 2, 0.375], [-Math.PI / 2, 1, 0]], WAVE = [];
  TIERS.forEach(([lat, n, off], row) => { for (let j = 0; j < n; j++) { const lon = (j / n + off) * TURN; WAVE.push([Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon), row]); } });
  outing('orb-listening', 'Listening, wave', 'The dot opens into a globe of five tiers, and the voice rolls down through them: each tier swells and widens as it passes, the top first. Follows the microphone when it is on.',
    () => 10.2 - HOME - TAIL,
    { amp: P('Swell with the voice', 0, 1.5, 0.01, 1), roll: P('Roll between tiers, s', 0.02, 0.25, 0.005, 0.09), size: SIZE, square: SQUARE, depth: DEPTH },
    (tau, o, q, t) => {
      const pt = view(tau * q(0.7), 0.4), lv = TIERS.map((r, row) => level(voiceIn, t - row * o.roll, 0.09));
      return WAVE.map(g => { const w = lv[g[3]], rr = 0.93 + 0.11 * o.amp * w, p = pt(g[0] * rr, g[1] * rr, g[2] * rr), f = [p[0], p[1], p[2] / rr, 0.92]; f.swell = 1 + 0.55 * o.amp * w; return f; });
    });

  /* ---------- Solving: two layers of five scramble a move at a time, then solve ----------
     A long task, so it takes its time (tempo: calm). Each move turns over MOVE seconds with the system's ease
     (ease5, where the library's machine ease-out set off at full speed, a click) and rests PAUSE seconds before the
     next; 4 moves out and 4 back (it was 6 and 6, each a 0.23 s click every 0.32 s); a slower swell
     once solved, then a still moment; and the peel out of the dot and the gather back into it slower than a change of
     state (SOLVE_PACE), with a rest on the open figure before the first move. One loop is 11.00 s (it was 6.51). */
  const MOVE = 0.7, PAUSE = 0.15, SLOT = MOVE + PAUSE, LEAD = 1.665, SETTLE = 0.8, STILL = 0.25;
  const SOLVE_PACE = { open: 0.95, close: 0.8, sweep: 0.035 };
  const SEATS = [];
  for (let j = 0; j < 5; j++) SEATS.push([0.888 * Math.cos(j / 5 * TURN), 0.46, 0.888 * Math.sin(j / 5 * TURN)]);
  for (let j = 0; j < 5; j++) SEATS.push([0.888 * Math.cos((j + 0.5) / 5 * TURN), -0.46, 0.888 * Math.sin((j + 0.5) / 5 * TURN)]);
  /* the moves: a layer turns one place (72 degrees), or a top dot and the bottom dot beside it trade places */
  const TURNS = [];
  for (let i = 0; i < 14; i++) {
    const kind = i % 3 === 2 ? 2 : hashD(i, 2.3) < 0.5 ? 0 : 1, dir = hashD(i, 7.7) < 0.5 ? 1 : -1, j = Math.floor(hashD(i, 5.9) * 5);
    if (kind < 2) TURNS.push({ kind, ang: dir * TURN / 5 });
    else { const a = SEATS[j], b = SEATS[5 + j], m = [a[0] + b[0], 0, a[2] + b[2]], l = Math.hypot(m[0], m[2]); TURNS.push({ kind, a, b, axis: [m[0] / l, 0, m[2] / l], ang: dir * Math.PI }); }
  }
  const near = (p, s) => Math.hypot(p[0] - s[0], p[1] - s[1], p[2] - s[2]) < 0.25;
  function about(p, k, ang) {       /* p turned about the unit axis k */
    const c = Math.cos(ang), s = Math.sin(ang), d = (k[0] * p[0] + k[1] * p[1] + k[2] * p[2]) * (1 - c);
    return [p[0] * c + (k[1] * p[2] - k[2] * p[1]) * s + k[0] * d, p[1] * c + (k[2] * p[0] - k[0] * p[2]) * s + k[1] * d, p[2] * c + (k[0] * p[1] - k[1] * p[0]) * s + k[2] * d];
  }
  outing('orb-solving', 'Solving', 'The dot opens into two layers of five soft squares. They scramble one unhurried move at a time, a layer turning one place or two neighbours trading places, each settling before the next; then every move runs back and it rests solved. The dots in hand turn round and swell.',
    o => LEAD + 2 * Math.round(o.moves) * SLOT + SETTLE + STILL + SOLVE_PACE.close + (TEN - 1) * SOLVE_PACE.sweep,
    { moves: P('Moves', 2, 12, 1, 4), hand: P('Dots in hand', 0, 1, 0.01, 0.8), size: SIZE, square: P('Square marks', 0, 1, 0.01, 1), depth: DEPTH },
    (tau, o, q) => {
      const count = Math.round(o.moves), tc = tau - LEAD, pt = view(tau * q(0.6), 0.5 + 0.08 * Math.sin(tau * q(0.6)));
      const amount = new Array(count).fill(0);
      let active = -1, cl = 0;
      if (tc >= 0 && tc < 2 * count * SLOT) {
        const slot = Math.min(2 * count - 1, Math.floor(tc / SLOT));
        cl = Math.min(1, (tc - slot * SLOT) / MOVE);
        const ep = ease5(cl);                        /* the system's ease: no move sets off at full speed */
        if (slot < count) { for (let i = 0; i < slot; i++) amount[i] = 1; amount[slot] = ep; active = slot; }
        else { const k = 2 * count - 1 - slot; for (let i = 0; i < k; i++) amount[i] = 1; amount[k] = 1 - ep; active = k; }
      }
      const busy = active < 0 ? 0 : bell(cl), settle = bell(clamp((tc - 2 * count * SLOT) / SETTLE, 0, 1));
      return SEATS.map(seat => {
        let p = seat, inHand = false;
        for (let i = 0; i < count; i++) {
          if (amount[i] <= 0) continue;
          const mv = TURNS[i];
          const mine = mv.kind === 0 ? p[1] > 0 : mv.kind === 1 ? p[1] < 0 : near(p, mv.a) || near(p, mv.b);
          if (!mine) continue;
          if (i === active) inHand = true;
          p = about(p, mv.kind < 2 ? [0, 1, 0] : mv.axis, mv.ang * amount[i]);
        }
        const s = pt(p[0], p[1], p[2]), h = inHand ? busy * o.hand : 0, f = [s[0], s[1], s[2], 1.06 * (1 + 0.28 * h + 0.1 * settle) * far(o, clamp((s[2] + 1) / 2, 0, 1)), o.square * (1 - h)];
        f.flat = true;           /* square because settled, not because it is behind */
        return f;
      });
    }, undefined, SOLVE_PACE);

  /* ---------- Connecting: the ring wires itself up, link by link, and a signal runs round it ----------
     The library's constellation, on the avatar's own ring: each dot reaches out to the next, clockwise, with a
     link as thick as itself (two dots joined, as a capsule is), and squares up once it is joined. When the
     ring is closed, packets run round it as a swell passing from dot to dot. Then it lets go, clockwise. */
  outing('orb-connecting', 'Connecting', 'The dot opens into the ring of ten, which wires itself up: each dot reaches out to the next, clockwise, and squares up once joined. When the ring is closed a signal runs round it, dot to dot, and then it lets go.',
    () => 9.4,
    { reach: P('Time between links, s', 0.08, 0.4, 0.01, 0.22), link: P('Link weight', 0.3, 1, 0.01, 0.62), signals: P('Packets', 0, 3, 1, 2), laps: P('Laps of the signal', 1, 4, 1, 2), size: SIZE, square: P('Square when joined', 0, 1, 0.01, 1) },
    (tau, o) => {
      const T0 = 0.95, made = T0 + 9 * o.reach + 0.5, run = 2.9, let0 = made + 0.25 + run, turn = TURN / TEN * ease5((tau - T0) / (let0 - T0));
      const at = k => { const a = ringA(k, TEN) + turn; return [Math.cos(a), Math.sin(a)]; };
      /* how far each link has reached, 0 to 1: made one after another, let go the same way round */
      const link = j => ease5((tau - T0 - j * o.reach) / 0.5) * (1 - ease5((tau - let0 - j * 0.06) / 0.4));
      const live = ease5((tau - made - 0.1) / 0.3) * (1 - ease5((tau - (let0 - 0.3)) / 0.3)), n = Math.round(o.signals);
      const where = s => ((tau - made) / run * o.laps + s / Math.max(1, n)) * TEN;       /* a packet's place, in dots round the ring */
      const tight = 1 - 0.04 * link(9);                                                       /* the closed ring draws in a little */
      const fig = [];
      for (let k = 0; k < TEN; k++) {
        let pass = 0;
        for (let s = 0; s < n; s++) { const d = wrap(where(s) - k + TEN / 2, TEN) - TEN / 2; pass += Math.exp(-d * d / 0.3); }
        const p = at(k), f = [p[0] * tight, p[1] * tight, 1, 1 + 0.3 * live * Math.min(1, pass), o.square * Math.max(link(k), link((k + 9) % TEN))];
        f.flat = true;
        fig.push(f);
      }
      /* trim: the links, each reaching from its dot towards the next, and the packets on their way between dots */
      fig.trim = (ctx, u) => {
        const w = 2 * G.DOT * o.size * o.link;
        for (let j = 0; j < TEN; j++) {
          const e = link(j), a = at(j), b = at((j + 1) % TEN), x1 = a[0] * tight * RAD, y1 = a[1] * tight * RAD;
          line(ctx, x1, y1, x1 + (b[0] * tight * RAD - x1) * e, y1 + (b[1] * tight * RAD - y1) * e, w * ease5(e / 0.12) * u);
        }
        for (let s = 0; s < 3; s++) {
          const pos = where(s), i = Math.floor(pos), f = pos - i, a = at(((i % TEN) + TEN) % TEN), b = at((((i + 1) % TEN) + TEN) % TEN);
          dot(ctx, lerp(a[0], b[0], f) * tight * RAD, lerp(a[1], b[1], f) * tight * RAD, s < n ? G.DOT * o.size * 0.84 * live * u : 0);
        }
      };
      return fig;
    });

  /* ---------- Weaving: the ten run pole to pole along three strands that plait ---------- */
  /* A bead shrinks away at one pole and grows again at the other (.fade), also while it peels out of the dot or gathers
     back into it, so it is never seen leaping from pole to pole on its way */
  outing('orb-weaving', 'Weaving', 'The dot opens into ten beads that run along three strands winding round a sphere and trading places, like a plait. Each bead shrinks away at one pole and grows again on the next strand.',
    () => 10,
    { turns: P('Turns', 0.5, 2.5, 0.05, 1), weave: P('Weave', 0, 2, 0.01, 1), size: SIZE, square: SQUARE, depth: DEPTH },
    (tau, o, q) => {
      const pt = view(tau * q(0.63), 0.3), rate = q(1.3), S = 10, fig = [];
      for (let i = 0; i < TEN; i++) {
        const s = ((i + 0.5) / TEN * 3 + 3 * tau / S) % 3, strand = Math.floor(s), u = (frac(s) * 2 - 1) * 0.96, phase = strand / 3 * TURN;
        const surf = Math.sqrt(Math.max(0, 1 - u * u)), a = u * Math.PI * o.turns + phase, w = 1 + 0.085 * o.weave * Math.sin(u * Math.PI * o.turns * 2 + phase * 2 + tau * rate);
        const p = pt(Math.cos(a) * surf * w, u * w, Math.sin(a) * surf * w);
        const f = [p[0], p[1], p[2] / w];
        f.fade = Math.max(0.02, ease5((0.96 - Math.abs(u)) / 0.2));
        fig.push(f);
      }
      return fig;
    });

  /* ---------- Composing: a sash of ten upright bars, carried round a band, with waves running through ----------
     The library's sash on Speaking's terms: the bars are Speaking's own capsules, standing upright. They ride
     round a level band seen from a little above; two waves travel along it, lifting each bar and drawing it
     taller as they pass. Bars at the front are full weight, those behind slighter. */
  outing('orb-composing', 'Composing', 'The dot divides into ten upright bars, Speaking\'s capsules, standing round a band seen from a little above. They are carried round it while two waves run through, lifting each bar and drawing it taller as they pass.',
    () => 9,
    { height: P('Bar height', 0.5, 4, 0.05, 2.1), wave: P('Wave', 0, 2, 0.01, 1), tilt: P('Seen from above', 0.15, 1, 0.01, 0.52), size: P('Bar weight', 0.5, 1.5, 0.01, 1), depth: DEPTH },
    (tau, o, q) => {
      const pt = view(0, o.tilt), w1 = q(1.7), w2 = q(1.1), drift = q(0.5, TURN / TEN), fig = [];
      for (let k = 0; k < TEN; k++) {
        const a = k / TEN * TURN + tau * drift, wv = (0.7 * Math.sin(a * 3 - tau * w1) + 0.3 * Math.sin(a * 5 + tau * w2)) * o.wave;
        const p = pt(Math.cos(a), 0.2 * wv, Math.sin(a)), d = clamp((p[2] + 1) / 2, 0, 1), hw = G.DOT * o.size * far(o, d), f = [p[0], p[1], p[2]];
        f.cap = [hw, hw * (1 + (o.height - 1) * clamp(0.75 + 0.45 * wv, 0.35, 1.5))];
        fig.push(f);
      }
      return fig;
    });

  /* ---------- Breathing: the dot breathes its ring out and in ----------
     The library's slowly morphing ring, as the dot's own breath. On the in-breath the circle gives up a ring of
     ten: they come out from under its edge and drift to the ring's place while the circle draws in and squares
     off, as Idle does. Out there the ring moves in slow lobes. On the out-breath they come home and the circle
     is whole and round again. */
  add({
    id: 'orb-breathing', name: 'Breathing', L: 8.4, from: 'circle', to: 'circle', via: 'circle',
    params: { ring: P('Reach of the ring', 0.7, 1.25, 0.01, 1), lobes: P('Lobes', 0, 2, 0.01, 1), core: P('How far the dot draws in', 0, 0.5, 0.01, 0.3), square: P('Squares off', 0, 1, 0.01, 0.75), size: SIZE },
    spec: 'The dot breathes. On the in-breath it gives up a ring of ten, which come out from under its edge and drift outward in slow lobes while the dot draws in and squares off, as Idle does. On the out-breath they come home and the dot is whole and round again. Starts and ends on the dot. Movement from thinking-orbs by Jakub Antalik (MIT).',
    draw(ctx, t, o) {
      o = o || { ring: 1, lobes: 1, core: 0.3, square: 0.75, size: 1 };
      const x = TURN * t / 8.4, b = ease5(0.5 - 0.5 * Math.cos(x));       /* the breath: 0 out, 1 in, 0 out */
      ctx.fillStyle = INK;
      mark(ctx, 0, 0, G.R * (1 + 0.05 * Math.sin(x) * (1 - b) - o.core * b), o.square * b, 0);
      for (let k = 0; k < TEN; k++) {
        const a = ringA(k, TEN) + 0.5 * b, lobe = (0.085 * Math.sin(a * 3 - x) + 0.04 * Math.sin(a * 5 + 2 * x)) * o.lobes * b;
        const r = RAD * o.ring * (1 + lobe) * b;
        /* each dot grows as it comes out from under the circle's edge, from nothing */
        mark(ctx, r * Math.cos(a), r * Math.sin(a), Math.max(0.0002, G.DOT * o.size * ease5(b / 0.55) * (1 + 1.6 * Math.max(0, lobe))), 0, 0);
      }
    }
  });

  /* ---------- Shaping: a ring of ten becomes a triangle, then a square of soft squares ---------- */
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
  const OUTLINES = [
    f => { const a = -Math.PI / 2 + f * TURN; return [Math.cos(a), Math.sin(a)]; },
    polyPath([[0.0, -0.26 * K], [0.24 * K, 0.16 * K], [-0.24 * K, 0.16 * K]]),
    polyPath([[0, -0.2 * K], [0.2 * K, -0.2 * K], [0.2 * K, 0.2 * K], [-0.2 * K, 0.2 * K], [-0.2 * K, -0.2 * K]])
  ];
  const HOLD = 1.4, MORPH = 0.9, SEG = HOLD + MORPH, PACE = 1.5, CYCLE = SEG * 3;
  outing('orb-shaping', 'Shaping', 'The dot opens into a ring of ten, which becomes a triangle, then a square whose dots turn to soft squares, then the ring again. The dots stay evenly spaced the whole way.',
    () => 0.15 + CYCLE / PACE + 0.1,
    { size: SIZE, square: P('Square marks', 0, 1, 0.01, 1) },
    (tau, o) => {
      const tc = clamp((tau - 0.15) * PACE, 0, CYCLE - 1e-6), k = Math.min(2, Math.floor(tc / SEG)), local = tc - k * SEG;
      const m = local > HOLD ? ease5((local - HOLD) / MORPH) : 0, A = OUTLINES[k], B = OUTLINES[(k + 1) % 3], M = 160, pts = [], L = [];
      for (let i = 0; i < M; i++) { const a = A(i / M), b = B(i / M); pts.push([a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m]); }
      let total = 0;
      for (let i = 0; i < M; i++) { const a = pts[i], b = pts[(i + 1) % M], l = Math.hypot(b[0] - a[0], b[1] - a[1]); L.push(l); total += l; }
      const sq = (k === 2 ? 1 - m : k === 1 ? m : 0) * o.square, fig = [];     /* fully square on the square, not at all on the ring or the triangle */
      let seg = 0, acc = 0;
      for (let j = 0; j < TEN; j++) {
        const target = j / TEN * total;
        while (acc + L[seg] < target && seg < M - 1) { acc += L[seg]; seg++; }
        const a = pts[seg], b = pts[(seg + 1) % M], f = L[seg] ? Math.min(1, (target - acc) / L[seg]) : 0, pl = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 1, 1, sq];
        pl.flat = true;
        fig.push(pl);
      }
      return fig;
    });
})();
