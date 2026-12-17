/* Recording v2: Working's three tilted orbits + Recording's filling ticks.
   The twelve ticks are split four per orbit, retaining Working's three planes and depth.
   Recording supplies the exact 20.4-second tick cycle, corner easing, size overshoot,
   quarter turns and voice follower. The optional center dot defaults to hidden.
   The Orb opening and closing peel through one dot; every mark keeps its frame index.
   Orbit geometry adapted from motions/orb-states.js (thinking-orbs by Jakub Antalik).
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
  const TURN = Math.PI * 2, HOME = 0.12, OPEN = 0.62, CLOSE = 0.5, SWEEP = 0.02, TAIL = 0.25;
  const N = 12, RUN = 20.4, OPEN_END = OPEN + (N - 1) * SWEEP;
  const SHUT = OPEN_END + RUN, SPAN = SHUT + CLOSE + (N - 1) * SWEEP;
  const ORBITS = [
    { r: 1.0, phi: 1.2, th: 0.4, v: 0.62 },
    { r: 0.86, phi: 2.05, th: 2.5, v: -0.95 },
    { r: 0.7, phi: 0.5, th: 4.5, v: 1.3 }
  ];
  const P = (label, min, max, step, value) => ({ label, min, max, step, value });
  const PARAMS = {
    pace: P('Orbit pace', 0.3, 2.5, 0.01, 1),
    size: P('Tick size', 0.5, 1.5, 0.01, 1),
    depth: P('Depth', 0, 1, 0.01, 0.7),
    paths: P('Orbit paths', 0, 1, 0.01, 0.35),
    dot: P('Center dot size (0 hides it)', 0, 1.4, 0.01, 0),
    swell: P('Swell with the voice', 0, 0.6, 0.01, 0.26)
  };
  const DEFAULTS = Object.fromEntries(Object.entries(PARAMS).map(([k, p]) => [k, p.value]));
  function view(yaw, tilt) {
    const st = Math.sin(tilt), ct = Math.cos(tilt), sy = Math.sin(yaw), cy = Math.cos(yaw);
    return (x, y, z) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; return [x1, -(y * ct - z1 * st), y * st + z1 * ct]; };
  }
  function figure(t, o) {
    const pt = view(t * 0.42 * o.pace, 0.3), marks = [], paths = [];
    for (const orb of ORBITS) {
      const nx = Math.sin(orb.phi) * Math.cos(orb.th), ny = Math.cos(orb.phi), nz = Math.sin(orb.phi) * Math.sin(orb.th);
      const ul = Math.max(1e-6, Math.hypot(nx, ny)), ux = -ny / ul, uy = nx / ul;
      const vx = -nz * uy, vy = nz * ux, vz = nx * uy - ny * ux;
      const at = a => pt((ux * Math.cos(a) + vx * Math.sin(a)) * orb.r, (uy * Math.cos(a) + vy * Math.sin(a)) * orb.r, vz * Math.sin(a) * orb.r);
      for (let m = 0; m < 4; m++) { const p = at(t * orb.v * o.pace + m / 4 * TURN + orb.th); marks.push([p[0], p[1], p[2] / orb.r]); }
      paths.push([at, orb.r]);
    }
    return { marks, paths };
  }
  function ranks(fig) {
    const angle = p => wrap(Math.atan2(p[1], p[0]) + Math.PI / 2 + 1e-6, TURN);
    const order = fig.map((_, i) => i).sort((a, b) => angle(fig[a]) - angle(fig[b])), rank = [];
    order.forEach((j, i) => { rank[j] = i; }); return rank;
  }
  const cache = new Map();
  add({
    id: 'recording-v2', name: 'Recording v2', L: HOME + SPAN + TAIL,
    from: 'circle', to: 'circle', via: 'circle', mic: true, params: PARAMS,
    spec: 'Combines 11 Working, orbits with 04 Recording: twelve ticks travel on three tilted orbits, four per orbit, filling into soft squares and emptying over Recording’s original 20.4-second cycle. The marks respond subtly to voice. The optional center dot also follows voice and starts hidden. Opens and closes with the Orb peel through one dot.',
    draw(ctx, t, o) {
      o = o || DEFAULTS;
      const tau = clamp(t - HOME, 0, SPAN), run = clamp(tau - OPEN_END, 0, RUN);
      const fig = figure(run, o), ticks = ringTicks(run);
      if (!cache.has(o.pace)) cache.set(o.pace, { out: ranks(figure(0, o).marks), back: ranks(figure(RUN, o).marks) });
      const order = cache.get(o.pace), lv = level(voiceIn, t, 0.09);
      const opened = ease5(tau / OPEN_END) * (1 - ease5((tau - SHUT) / (SPAN - SHUT)));
      const deep = z => lerp(1 - 0.6 * o.depth, 1, clamp((z + 1) / 2, 0, 1));
      ctx.fillStyle = INK;
      dot(ctx, 0, 0, 0.0658 * o.dot * (1 + o.swell * lv) * opened);
      for (let j = 0; j < N; j++) {
        const f = fig.marks[j], k = ticks[j];
        const e = ease5((tau - order.out[j] * SWEEP) / OPEN) * (1 - ease5((tau - SHUT - order.back[j] * SWEEP) / CLOSE));
        const n = lerp(2, tickExp(k.q), e);
        const r = lerp(0.0159, 0.03055, k.s) * o.size * deep(f[2]) * (1 + 0.25 * o.swell * lv);
        const a = lerp(G.R, tickHalf(r, n), e);
        superMark(ctx, f[0] * G.RING * e, f[1] * G.RING * e, a, n, (Math.atan2(f[1], f[0]) + k.turn * Math.PI / 2) * e);
      }
      trim(() => {
        for (const [at, radius] of fig.paths) for (let j = 0; j < 14; j++) {
          const p = at(j / 14 * TURN);
          dot(ctx, p[0] * G.RING * opened, p[1] * G.RING * opened, 0.0085 * o.paths * o.size * deep(p[2] / radius) * opened);
        }
      });
    },
    look(t) {
      const tau = clamp(t - HOME, 0, SPAN), e = ease5(tau / OPEN_END) * (1 - ease5((tau - SHUT) / (SPAN - SHUT)));
      const lv = level(voiceIn, t, 0.09) * e;
      return { hue: 0.55 + 0.3 * lv, flow: 0.55 + 1.1 * lv, warp: 1.05, sheen: 1 };
    }
  });
})();
