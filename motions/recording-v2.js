/* Recording v2: dot → ring → three squares.
   Adapted from the supplied Pending motion, with its original opening, clockwise gathering,
   gentle sequential pulses, and return through the ring to the dot. The three-square layout
   is fixed; Dot size, Speed and Size remain adjustable in the studio. This is a separate studio
   variant, not a replacement for the system Recording status. */
(function () {
  const TURN = Math.PI * 2, RAD = G.RING, TEN = 10, STEP = TURN / TEN;
  const HOME = 0.12, OPEN = 0.62, CLOSE = 0.5, SWEEP = 0.02, TAIL = 0.25;
  const P = (label, min, max, step, value) => ({ label, min, max, step, value });
  const bellOf = x => (x <= 0 || x >= 1) ? 0 : Math.sin(Math.PI * x) * Math.sin(Math.PI * x);

  function turns(places) {
    const ang = places.map(p => wrap(Math.atan2(p[1], p[0]) + Math.PI / 2 + 1e-6, TURN) + (Math.hypot(p[0], p[1]) < 0.04 ? -TURN : 0));
    const idx = places.map((p, i) => i).sort((a, b) => ang[a] - ang[b]), rank = [];
    idx.forEach((i, r) => { rank[i] = r; });
    return rank;
  }
  /* The calm light: a little warmer than Idle, well short of Attention, slow; it lifts softly with each count */
  const calm = (S, beat) => te => { const k = beat(te - HOME); return { hue: 0.4 + 0.08 * k, flow: 0.34 + 0.25 * k, warp: 0.9, sheen: 0.95 + 0.15 * k }; };

  /* One state, as orb-states' outing(): figure(tau, p) gives the ten places [x, y, size, square] on the ring's scale */
  function outing(id, name, note, span, params, figure, more) {
    const DEF = {}, kept = {};
    for (const k in params) DEF[k] = params[k].value;
    add(Object.assign({
      id, name, from: 'circle', to: 'circle', via: 'circle', params,
      L: p => HOME + span(p || DEF) + TAIL,
      spec: note + ' Starts and ends on the dot, and opens and closes with the same peel as every change of state.',
      draw(ctx, t, p) {
        p = p || DEF;
        const S = span(p), tau = clamp(t - HOME, 0, S), fig = figure(tau, p, S), n = fig.length;
        const key = Object.keys(p).map(k => p[k]).join(','), k0 = kept[key] || (kept[key] = { out: turns(figure(0, p, S)), back: turns(figure(S, p, S)) });
        const shut = S - CLOSE - (n - 1) * SWEEP;
        ctx.fillStyle = INK;
        for (let j = 0; j < n; j++) {
          const f = fig[j], e = ease5((tau - k0.out[j] * SWEEP) / OPEN) * (1 - ease5((tau - shut - k0.back[j] * SWEEP) / CLOSE));
          mark(ctx, f[0] * e * RAD, f[1] * e * RAD, lerp(G.R, G.DOT * p.size * f[2], e), clamp(e * f[3], 0, 1), 0);
        }
      }
    }, more));
  }
  const ring = (k, r) => [Math.cos(-Math.PI / 2 + k * STEP) * r, Math.sin(-Math.PI / 2 + k * STEP) * r];
  const REST = G.REST / G.DOT;          /* a ring dot at Idle's resting size */

  /* Ten marks gather into three soft squares in the pasted motion's triangular layout. */
  const SB = 9.5;
  const THREE = { r: 0.56, base: 0, size: 2.0 };
  outing('recording-v2', 'Recording v2',
    'The dot opens into the ring of ten, which draws together, clockwise, into three soft squares in a triangle. They rest and are counted through now and then, each swelling a little in turn, then part into the ring again and gather home.',
    () => SB,
    { size: P('Dot size', 0.5, 1.5, 0.01, 1) },
    (tau, o, S) => {
      const N = 3, L = THREE, shut = S - CLOSE - 9 * SWEEP, fig = [];
      for (let k = 0; k < TEN; k++) {
        const ak = k * STEP, pip = Math.floor(wrap(ak - L.base + TURN / (2 * N) + 1e-6, TURN) / (TURN / N)) % N;
        const ap = -Math.PI / 2 + L.base + pip * TURN / N, a = ring(k, 1), b = [Math.cos(ap) * L.r, Math.sin(ap) * L.r];
        const m = ease5((tau - 1.15 - pip * 0.12) / 1.0) * (1 - ease5((tau - (shut - 1.35) - pip * 0.1) / 0.9));      /* a pip's marks travel together, so they meet as one */
        const beat = bellOf((tau - 3.3 - pip * 0.34) / 0.75) + bellOf((tau - 6.0 - pip * 0.34) / 0.75);
        fig.push([lerp(a[0], b[0], m), lerp(a[1], b[1], m), lerp(REST * 1.05, L.size, m) * (1 + 0.12 * beat * m), m]);
      }
      return fig;
    },
    { look: calm(SB, tau => Math.max(bellOf((tau - 3.3) / 1.8), bellOf((tau - 6.0) / 1.8))) });
})();
