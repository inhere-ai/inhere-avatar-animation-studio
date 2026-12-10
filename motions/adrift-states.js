/* Adrift for the InHere avatar
   ============================
   The app cannot reach the box. Not an error and not an alarm: the avatar is still itself, it has only lost
   its mooring and is looking for it, calmly. Calling is the way picked (adrift-a; reaching, adrift-b, stays in
   demo/new-states/adrift-states.js), with one short moment for when the box is found again, which hands over to Idle.

   Written in the grammar of motions/orb-states.js, so a change to or from Adrift looks like every other
   change in the system:
     - Every loop starts and ends on the dot. The ten main marks peel out of it clockwise from the top with
       the tool's own OPEN / CLOSE / SWEEP timings, and gather back into it the same way round (via: 'circle').
     - Ten main marks, as the ring has: round in front, soft-square behind. Nothing else is main.
     - Trim is drawn small: the faint ring the marks have drifted off, the place they belong.
     - Solid ink only: nothing fades, marks come and go by size.

   adrift    Adrift, calling.  The ring has come loose: its ten float off their places, rising and falling a
             little, while the whole ring rocks slowly like something on water. Twice a loop a call runs round
             it, clockwise, each mark stepping out and swelling as it passes, then settling. No answer comes.
   found     Found. A one-shot for the moment the box answers: the loose ring draws true onto its place,
             a single clockwise sweep runs round it, each mark squaring and rounding again as it locks, and it
             gathers into the dot. Then Idle. */
(function () {
  const TURN = Math.PI * 2, RAD = G.RING, TEN = 10;
  /* the tool's own timings for a change of state, as orb-states.js uses them */
  const HOME = 0.12, OPEN = 0.62, CLOSE = 0.5, SWEEP = 0.02, TAIL = 0.25;
  function view(yaw, tilt) {
    const st = Math.sin(tilt), ct = Math.cos(tilt), sy = Math.sin(yaw), cy = Math.cos(yaw);
    return (x, y, z) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; return [x1, -(y * ct - z1 * st), y * st + z1 * ct]; };
  }
  const snapTo = span => (rate, per) => { const u = (per || TURN) / span, n = Math.round(rate / u); return (n || (rate < 0 ? -1 : 1)) * u; };
  const P = (label, min, max, step, value) => ({ label, min, max, step, value });
  const SIZE = P('Dot size', 0.5, 1.5, 0.01, 1), SQUARE = P('Square at the back', 0, 1, 0.01, 1), DEPTH = P('Depth', 0, 1, 0.01, 0.7);
  const far = (o, d) => lerp(1 - 0.6 * (o.depth == null ? 0 : o.depth), 1, d);
  function turns(places) {
    const ang = places.map(p => wrap(Math.atan2(p[1], p[0]) + Math.PI / 2 + 1e-6, TURN) + (Math.hypot(p[0], p[1]) < 0.04 ? -TURN : 0));
    const idx = places.map((p, i) => i).sort((a, b) => ang[a] - ang[b]), rank = [];
    idx.forEach((i, r) => { rank[i] = r; });
    return rank;
  }
  /* the outing of orb-states.js, unchanged: a beat on the dot, the peel out, the movement, the gather, a beat */
  function outing(id, name, note, span, params, figure, more) {
    const DEF = {}, kept = {};
    for (const k in params) DEF[k] = params[k].value;
    add(Object.assign({
      id, name, from: 'circle', to: 'circle', via: 'circle', params,
      L: p => HOME + span(p || DEF) + TAIL,
      spec: note + ' Starts and ends on the dot.',
      draw(ctx, t, p) {
        p = p || DEF;
        const S = span(p), tau = clamp(t - HOME, 0, S), q = snapTo(S), fig = figure(tau, p, q, t), n = fig.length;
        const key = Object.keys(p).map(k => p[k]).join(','), k0 = kept[key] || (kept[key] = { out: turns(figure(0, p, q, 0)), back: turns(figure(S, p, q, HOME + S)) });
        const shut = S - CLOSE - (n - 1) * SWEEP;
        ctx.fillStyle = INK;
        if (fig.trim) { const u = ease5((tau - OPEN * 0.75) / 0.4) * (1 - ease5((tau - (shut - 0.4)) / 0.35)); trim(() => fig.trim(ctx, u)); }
        for (let j = 0; j < n; j++) {
          const f = fig[j], e = ease5((tau - k0.out[j] * SWEEP) / OPEN) * (1 - ease5((tau - shut - k0.back[j] * SWEEP) / CLOSE));
          const d = clamp((f[2] + 1) / 2, 0, 1), x = f[0] * e * RAD, y = f[1] * e * RAD, deep = f.flat === true ? 1 : far(p, d);
          mark(ctx, x, y, lerp(G.R, G.DOT * (p.size == null ? 1 : p.size) * deep * (f[3] == null ? 1 : f[3]), e),
            clamp(e * ((f.flat === true ? 0 : (p.square == null ? 1 : p.square) * ease5(1 - d)) + (f[4] || 0)), 0, 1), f[5] || 0);
        }
      }
    }, more));
  }
  /* a slow wander for each mark, the same every loop: sums of whole turns over the movement */
  const SEED = [0.0, 2.1, 4.4, 1.3, 5.2, 3.0, 0.7, 3.9, 5.8, 2.6];
  /* the light: cooler than any state online, and quieter */
  const HUE = -0.55;

  /* ---------- Adrift, calling ---------- */
  const CALL_A = [1.55, 4.95], ROUND = 0.075, BELL = 1.1;
  outing('adrift', 'Adrift, calling', 'The app cannot reach the box. The dot opens into the ring of ten, come loose: each mark floats off its place, rising and falling a little, while the ring rocks slowly like something on water, over a faint ring of small dots where it belongs. Twice a loop a call runs round it clockwise, each mark stepping out and swelling as it passes, then settling. No answer comes; it keeps calling, calmly.',
    () => 9.6,
    { drift: P('How far it has drifted', 0, 1.5, 0.01, 1), call: P('Reach of the call', 0, 1.5, 0.01, 1), rock: P('Rocking', 0, 1.5, 0.01, 1), mooring: P('Faint ring', 0, 1, 0.01, 0.6), size: SIZE, square: SQUARE, depth: DEPTH },
    (tau, o, q) => {
      const pt = view(tau * q(0.32), 0.62 + 0.1 * o.rock * Math.sin(tau * q(0.55))), fig = [];
      const roll = 0.07 * o.rock * Math.sin(tau * q(0.4) + 1.1);
      for (let k = 0; k < TEN; k++) {
        const s = SEED[k];
        let pulse = 0;
        for (const c of CALL_A) pulse += bell(clamp((tau - c - k * ROUND) / BELL, 0, 1));
        /* the looseness is a swell running round the ring, so neighbours move together and never close on each other */
        const a0 = k / TEN * TURN, a = a0 + 0.035 * o.drift * Math.sin(tau * q(0.62) + 2 * a0 + s * 0.3);
        const r = 1 + 0.06 * o.drift * Math.sin(tau * q(0.97) + s * 1.7) + 0.2 * o.call * pulse;
        const y = 0.1 * o.drift * Math.sin(tau * q(0.78) + 2 * a0) + roll * Math.cos(a);
        const p = pt(r * Math.cos(a), y, r * Math.sin(a));
        fig.push([p[0], p[1], p[2] / r, 1 + 0.32 * o.call * pulse]);
      }
      /* trim: where the ring belongs, twenty small dots, level and still under the rocking ring */
      const home = view(tau * q(0.32), 0.62);
      fig.trim = (ctx, u) => { for (let j = 0; j < 20; j++) { const a = (j + 0.5) / 20 * TURN, p = home(Math.cos(a), 0, Math.sin(a)); dot(ctx, p[0] * RAD, p[1] * RAD, 0.0072 * o.mooring * o.size * far(o, (p[2] + 1) / 2) * u); } };
      return fig;
    },
    { hue: HUE });

  /* ---------- Found: the box answers, and Idle takes over ---------- */
  outing('found', 'Adrift, found', 'The box answers. The dot opens into the loose ring, which draws true onto its place; a single sweep runs round it clockwise, each mark squaring and rounding again as it locks, and it gathers into the dot. Then Idle.',
    () => 2.7,
    { size: SIZE },
    tau => {
      const m = 1 - ease5((tau - 0.35) / 0.8), fig = [];
      for (let k = 0; k < TEN; k++) {
        const s = SEED[k], a = -Math.PI / 2 + k / TEN * TURN + 0.17 * m * Math.sin(s), r = 1 + 0.07 * m * Math.sin(s * 1.7);
        const lock = bell(clamp((tau - 1.05 - k * 0.05) / 0.5, 0, 1)), f = [r * Math.cos(a), r * Math.sin(a), 1, 1 + 0.18 * lock, lock];
        f.flat = true;
        fig.push(f);
      }
      return fig;
    },
    { once: true, next: 'idle', like: 'complete' });
})();
