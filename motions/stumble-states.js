/* Stumble states for the InHere avatar
   ====================================
   A task failed. A one-shot that then hands back to Idle (or to whatever the status gives): honest, not dramatic, and
   unhurried. Built on the orb states' grammar (motions/orb-states.js): the dot peels out into the ring of ten, clockwise
   from the top, and the marks gather back into the dot. Ten main marks, round while moving and square when settled;
   solid ink only; marks change by size; every move eases in and out (ease5). The light cools a little while the miss
   is shown and comes back as the heap gathers.
   Tempo: calm. Every beat has room: a breath on the dot, a soft peel, the ring held a moment, a slow slide down
   into the heap, the heap held, a soft gather from the heap's middle, a breath on the dot. */
(function () {
  const TURN = Math.PI * 2, RAD = G.RING, TEN = 10;
  /* The beats, in seconds. HOME and TAIL: the dot held before and after. OPEN and SWEEP: the peel out of the dot (each
     mark SWEEP after the one before it, clockwise from the top). BEAT: the ring held once it is out. SLIDE: the top
     mark's slide down into the heap (a mark with less far to go sets off later and takes less time, and they all land
     together). BUMP: the little settle as the heap lands. HOLD: the heap held. CLOSE and SWEEP_IN: the gather. */
  const HOME = 0.3, OPEN = 0.8, SWEEP = 0.026, BEAT = 0.3, SLIDE = 1.25, BUMP = 0.38, HOLD = 0.55;
  const CLOSE = 0.7, SWEEP_IN = 0.025, TAIL = 0.28;
  const T = OPEN + (TEN - 1) * SWEEP + BEAT;                 /* the ring is out and held; the slide begins */
  const P = (label, min, max, step, value) => ({ label, min, max, step, value });
  /* the order marks peel out of the dot: clockwise from the top, as every change of state sweeps */
  function turns(places) {
    const ang = places.map(p => wrap(Math.atan2(p[1], p[0]) + Math.PI / 2 + 1e-6, TURN) + (Math.hypot(p[0], p[1]) < 0.04 ? -TURN : 0));
    const idx = places.map((p, i) => i).sort((a, b) => ang[a] - ang[b]), rank = [];
    idx.forEach((i, r) => { rank[i] = r; });
    return rank;
  }
  /* the order the heap gathers in: from its middle out, the two sides together, as a stroke of dots pours into a dot
     that forms in its middle (Complete's tick does), so the heap rises into the dot evenly rather than rolling up from
     one end. Ranks run 0 to 9 as the peel's do, a pair to a rank. */
  function middle(places) {
    const mid = Math.atan2(places.reduce((a, p) => a + p[1], 0), places.reduce((a, p) => a + p[0], 0));
    const off = places.map(p => Math.abs(wrap(Math.atan2(p[1], p[0]) - mid + Math.PI, TURN) - Math.PI));
    const idx = places.map((p, i) => i).sort((a, b) => off[a] - off[b]), rank = [];
    let k = -1;
    idx.forEach((i, r) => { if (!(r > 0 && off[i] - off[idx[r - 1]] <= 1e-4)) k++; rank[i] = k; });
    return rank.map(x => k > 0 ? x * (places.length - 1) / k : 0);
  }
  /* as orb-states' outing(): a beat on the dot, the peel out, the movement, the gather, a beat on the dot */
  function outing(id, name, note, span, params, figure, more) {
    const DEF = {}, kept = {};
    for (const k in params) DEF[k] = params[k].value;
    add(Object.assign({
      id, name, from: 'circle', to: 'circle', via: 'circle', params, once: true, next: 'idle',
      L: p => HOME + span(p || DEF) + TAIL,
      spec: note + ' A one-shot: starts and ends on the dot, then hands back to Idle.',
      draw(ctx, t, p) {
        p = p || DEF;
        const S = span(p), tau = clamp(t - HOME, 0, S), fig = figure(tau, p), n = fig.length;
        const key = Object.keys(p).map(k => p[k]).join(','), k0 = kept[key] || (kept[key] = { out: turns(figure(0, p)), back: middle(figure(S, p)) });
        const shut = S - CLOSE - (n - 1) * SWEEP_IN;
        ctx.fillStyle = INK;
        for (let j = 0; j < n; j++) {
          const f = fig[j], e = ease5((tau - k0.out[j] * SWEEP) / OPEN) * (1 - ease5((tau - shut - k0.back[j] * SWEEP_IN) / CLOSE));
          mark(ctx, f[0] * e * RAD, f[1] * e * RAD, lerp(G.R, G.DOT * p.size * (f[2] == null ? 1 : f[2]), e), clamp(e * (f[3] || 0), 0, 1), 0);
        }
      }
    }, more));
  }
  const SIZE = P('Dot size', 0.5, 1.5, 0.01, 1);
  /* the light: as Idle's, cooling and slowing while the miss is held, back to Idle's by the gather */
  const lookFor = (at, hold) => te => { const u = ease5((te - at) / 0.45) * (1 - ease5((te - at - hold) / 0.75)); return { hue: -0.45 * u, flow: 0.35 - 0.2 * u, warp: 0.85, sheen: 0.9 - 0.15 * u }; };

  /* Ideas explored (within the grammar: ten solid marks, peel out clockwise from the dot, gather back into it):
     1. Catch: the turning ring stops dead and the marks close up behind the leader. Built before; too weak.
     2. Gap: a swell round the ring stops at one mark. Built before; too subtle at 44 pt.
     3. Sag: the ring loses its hold and the marks slide down round it into a heap at the bottom. BUILT, and picked: this state.
     4. Shake: the ring starts to turn, jars, and shakes side to side twice, a small "no". BUILT as stumble-b, which stays in demo/new-states/stumble-states.js.
     5. Drop: the top mark falls straight down through the middle and lands at the bottom. Reads, but close to
        Adrift's leaving mark, and one small mark is hard to follow at 44 pt.
     6. Deflate: the whole ring shrinks and the marks go small, then fill again. Reads as Night / sleep, not failure.
     7. Crack: the ring parts at the bottom and the two halves droop apart. Dramatic; too close to Hop's give when small.
     8. Trip: the ring rolls to the right, catches on nothing and tips forward. Needs the ring to travel; loud. */

  /* ---------- Stumble, sag: the ring loses its hold and slides down into a heap ----------
     The ring holds a beat, then it lets go from the top: the marks slip round it, both halves at once, down to the
     bottom, where they land together, bunch close and square off, as if dropped, with a small settle that starts and
     ends at rest. The heap sits evenly about the bottom, five marks each side (the top mark takes the left side, and
     the whole heap turns a little to the right). A held beat, and the heap gathers into the dot from its middle out. */
  /* each mark's place on the ring (its signed distance from the bottom; the top mark goes to the left side), how far it
     slides, and when: the farther it goes, the sooner it starts and the longer it takes, so no mark outruns the others,
     and they all land at once */
  const FROM = [];
  for (let k = 0; k < TEN; k++) { let d = wrap(-Math.PI / 2 + k * TURN / TEN - Math.PI / 2 + Math.PI, TURN) - Math.PI; if (k === 0) d = Math.PI; FROM.push(d); }
  const MEAN = FROM.reduce((a, d) => a + d, 0) / TEN;
  const travel = (k, K) => Math.abs(FROM[k] - (FROM[k] - MEAN) * K);
  const slideOf = (k, K) => { const dur = SLIDE * (0.45 + 0.55 * travel(k, K) / travel(0, K)); return { at: T + SLIDE - dur, dur }; };
  const landed = T + Math.max(SLIDE, 0.82 * SLIDE + BUMP);           /* the heap has landed and settled */
  const tight = o => 0.52 - 0.1 * o.heap;
  outing('stumble', 'Stumble, sag', 'The dot opens into the ring of ten. After a beat the ring loses its hold: the marks slide down round it, both sides at once, and bunch into a heap at the bottom, squaring off as they settle. A held beat, and the heap gathers into the dot from its middle out.',
    () => landed + HOLD + CLOSE + (TEN - 1) * SWEEP_IN,
    { heap: P('How tight the heap', 0, 1, 0.01, 0.75), drop: P('How far it drops', 0, 1, 0.01, 0.5), size: SIZE },
    (tau, o) => {
      const fig = [], K = tight(o);
      for (let k = 0; k < TEN; k++) {
        const s = slideOf(k, K), u = ease5((tau - s.at) / s.dur);
        const settle = u + 0.06 * bell((tau - T - 0.82 * SLIDE) / BUMP) * u;
        const a = Math.PI / 2 + FROM[k] * lerp(1, K, settle) - MEAN * K * settle;
        const dy = 0.12 * o.drop * u;
        fig.push([Math.cos(a), Math.sin(a) + dy, lerp(1, 0.95, u), u]);
      }
      return fig;
    },
    { look: lookFor(HOME + T + 0.05, landed + HOLD - T - 0.25) });
})();
