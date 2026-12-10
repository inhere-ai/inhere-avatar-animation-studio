/* Pending states for the InHere avatar
   ====================================
   Pending: one to five things are waiting on you. Calm, and lower than Attention: nothing knocks, nothing
   hurries. The count is meant to be read.

   Built on the same terms as motions/orb-states.js:
     - The dot is home. Each state begins and ends on the dot, and opens and closes with the tool's own peel
       (OPEN 0.62s out, CLOSE 0.5s in, 0.02s between shapes, clockwise from the top), so a change to or from
       it looks like every other change in the system. via: 'circle'.
     - Ten main marks, as the ring has. Round while they are just the ring, soft square when they hold
       something (Idle's two shapes: square when settled). No trim, no hairlines.
     - Solid ink only: nothing fades, marks come and go by size; marks that join simply come to one place.
     - Light: a calm look between Idle's and Attention's hue, slow flow, so it sits below Attention.
   Pips is the variant picked (pending-b; the other stays in demo/new-states/pending-states.js). It takes the count as
   a parameter, Waiting (1 to 5). */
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

  /* ---------- Pips: the ring gathers into as many soft squares as are waiting ----------
     The dot opens into the ring of ten, and the ring draws together, clockwise, into one to five soft squares set
     like the pips of a die (one in the middle, a pair, a triangle, a square, a pentagon): neighbours on the ring
     run together into the pip nearest them. The pips rest, counted through once in a while, each swelling a little
     in turn; then they part into the ring again and it gathers home. */
  const SB = 9.5;
  const PIPS = {
    1: { r: 0, base: 0, size: 2.3 },
    2: { r: 0.5, base: TURN / 4, size: 2.1 },
    3: { r: 0.56, base: 0, size: 2.0 },
    4: { r: 0.6, base: TURN / 8, size: 1.85 },
    5: { r: 0.66, base: 0, size: 1.7 }
  };
  outing('pending', 'Pending, pips',
    'The dot opens into the ring of ten, which draws together, clockwise, into as many soft squares as there are things waiting (1 to 5), set like the pips of a die. They rest and are counted through now and then, each swelling a little in turn, then part into the ring again and gather home.',
    () => SB,
    { count: P('Waiting', 1, 5, 1, 3), size: P('Dot size', 0.5, 1.5, 0.01, 1) },
    (tau, o, S) => {
      const N = Math.round(o.count), L = PIPS[N], shut = S - CLOSE - 9 * SWEEP, fig = [];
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
