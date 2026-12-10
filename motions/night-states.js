/* Night states for the InHere avatar
   ==================================
   Idle, late at night: the avatar dozing. Lying down is the variant picked (night-a; the other stays in
   demo/new-states/night-states.js). It is made of the same parts and grammar as the orb states
   (motions/orb-states.js): the dot is home, ten main marks peel out of it clockwise from the top with the tool's
   own timings (0.62s out, 0.5s in, 0.02s from one mark to the next) and gather back into it the same way, so
   waking into Idle is the change every state makes: into the dot, out of the dot. Round in front and soft-square
   behind, square when settled and round while moving, solid ink only, marks come and go by size. Night is slower
   than anything else in the system: one breath every seven or eight seconds, the liquid behind it cool and
   barely moving. Nothing closes its eyes, nothing writes Zzz. */
(function () {
  const TURN = Math.PI * 2, RAD = G.RING, TEN = 10;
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
  /* the same outing as the orb states: a beat on the dot, the peel out, the movement, the gather, a beat on the dot */
  function outing(id, name, note, span, params, figure, more) {
    const DEF = {}, kept = {};
    for (const k in params) DEF[k] = params[k].value;
    add(Object.assign({
      id, name, from: 'circle', to: 'circle', via: 'circle', params,
      L: p => HOME + span(p || DEF) + TAIL,
      spec: note + ' Starts and ends on the dot, so it wakes into Idle through the dot like every other change.',
      draw(ctx, t, p) {
        p = p || DEF;
        const S = span(p), tau = clamp(t - HOME, 0, S), q = snapTo(S), fig = figure(tau, p, q, t), n = fig.length;
        const key = Object.keys(p).map(k => p[k]).join(','), k0 = kept[key] || (kept[key] = { out: turns(figure(0, p, q, 0)), back: turns(figure(S, p, q, HOME + S)) });
        const shut = S - CLOSE - (n - 1) * SWEEP;
        ctx.fillStyle = INK;
        if (fig.trim) { const u = ease5((tau - OPEN * 0.75) / 0.4) * (1 - ease5((tau - (shut - 0.4)) / 0.35)); trim(() => fig.trim(ctx, u)); }
        for (let j = 0; j < n; j++) {
          const f = fig[j], e = ease5((tau - k0.out[j] * SWEEP) / OPEN) * (1 - ease5((tau - shut - k0.back[j] * SWEEP) / CLOSE));
          const d = clamp((f[2] + 1) / 2, 0, 1), x = f[0] * e * RAD, y = f[1] * e * RAD, deep = f.even ? 1 : far(p, d);
          mark(ctx, x, y, lerp(G.R, G.DOT * (p.size == null ? 1 : p.size) * deep * (f[3] == null ? 1 : f[3]), e),
            clamp(e * ((f.even ? 0 : (p.square == null ? 1 : p.square) * ease5(1 - d)) + (f[4] || 0)), 0, 1), f[5] || 0);
        }
      }
    }, more));
  }
  /* A slow breath: 0 at rest, 1 full, over `per` seconds, starting `at` seconds in and lasting `n` breaths,
     so the movement begins and ends at rest. Its rate of change says when the marks are moving. */
  const breath = (tau, at, per, n) => { const x = (tau - at) / per; return x <= 0 || x >= n ? 0 : 0.5 - 0.5 * Math.cos(TURN * x); };
  const stir = (tau, at, per, n) => { const x = (tau - at) / per; return x <= 0 || x >= n ? 0 : Math.abs(Math.sin(TURN * x)); };
  /* the night's light: Idle's liquid, cooler, slower and softer, breathing with the marks (as many breaths, so it is at rest at the loop's seam) */
  const nightLook = (per, at, n) => te => { const b = breath(te - HOME, at, per, n); return { hue: -0.7 + 0.08 * b, flow: 0.12 + 0.05 * b, warp: 0.7, sheen: 0.55 + 0.15 * b }; };

  /* ---------- Night: the ring lies down ---------- */
  const BA = 7.5, NA = 3, A0 = 0.9;
  outing('night', 'Night, lying down', 'The dot opens into the ring of ten, which settles back until it lies almost flat, low in the screen, seen nearly edge on: round where it comes towards you, soft-square behind. It drifts one place round every breath, and each breath (7.5s) lifts it a little open and lets it sink back.',
    () => A0 + BA * NA + 0.8,
    { tilt: P('How far it lies down', 0.1, 0.9, 0.01, 0.5), lift: P('Breath', 0, 0.4, 0.01, 0.16), sink: P('How low it rests', 0, 0.5, 0.01, 0.3), size: SIZE, square: SQUARE, depth: DEPTH },
    (tau, o, q) => {
      const b = breath(tau, A0, BA, NA), lay = ease5((tau - 0.35) / 1.6) * (1 - ease5((tau - (A0 + BA * NA - 0.2)) / 0.9));
      const tilt = lerp(Math.PI / 2, o.tilt + o.lift * b, lay);      /* upright as it peels out, lying down once settled */
      const pt = view(tau * q(0.04, TURN / TEN) - 0.3, tilt), fig = [];
      for (let k = 0; k < TEN; k++) {
        const a = k / TEN * TURN, p = pt(Math.cos(a) * 0.92, 0, Math.sin(a) * 0.92);
        fig.push([p[0], p[1] + o.sink * lay * (1 - 0.35 * b), lerp(1, p[2] / 0.92, lay), 1.02]);      /* full and round while upright */
      }
      return fig;
    }, { hue: -0.7, look: nightLook(BA, A0, NA) });
})();
