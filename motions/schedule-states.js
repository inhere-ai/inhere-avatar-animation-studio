/* Scheduling states for the InHere avatar
   =======================================
   A schedule task (the steward adding a trigger). Sorting is the variant picked (schedule-a; making room,
   schedule-b, stays in demo/new-states/schedule-states.js), in the orb states' grammar
   (motions/orb-states.js): the dot is home, ten main marks peel out of it clockwise from the top and gather back
   the same way round; round while moving, soft square once settled (Idle's two shapes), squares sitting square to
   the centre as Recording's ticks do; solid ink only, nothing fades, marks come and go by size. No calendar icon:
   the ring of ten is the day, and what is shown is time being put in order.

   scheduling, Sorting: the ten are of ten lengths, out of order round the ring. Neighbours trade places one
     pair at a time, the longer passing outside, until they run from shortest at the top to longest, clockwise.
     A slow swell then reads the finished day round once.

   Tempo: calm. A schedule is patient work, so nothing here hurries. The peel out of the dot and the gather back
   into it take longer than a change of state does (OPEN 0.95 s and CLOSE 0.8 s against 0.62 and 0.5, each mark
   0.035 s after the one before it), with the same ease5 and the same order. The open ring rests before the first
   trade; each trade takes 0.56 s and then rests 0.24 s; seven trades put the day in order (two laps, as before);
   the read goes round in 2.15 s. One loop is 11.69 s (it was 7.13). The two drops
   trading places keep the same gap between them (0.34 of the ring's radius halfway through), but it now sits
   mostly inside the ring: the larger swings 0.07 out and the smaller ducks 0.27 in, so no drop strays far outside
   the ring, where a change would have the farthest to gather it from. */
(function () {
  const TURN = Math.PI * 2, RAD = G.RING, TEN = 10;
  const HOME = 0.12, OPEN = 0.95, CLOSE = 0.8, SWEEP = 0.035, TAIL = 0.25;
  const P = (label, min, max, step, value) => ({ label, min, max, step, value });
  const SIZE = P('Dot size', 0.5, 1.5, 0.01, 1);

  function turns(places) {
    const ang = places.map(p => wrap(Math.atan2(p[1], p[0]) + Math.PI / 2 + 1e-6, TURN) + (Math.hypot(p[0], p[1]) < 0.04 ? -TURN : 0));
    const idx = places.map((p, i) => i).sort((a, b) => ang[a] - ang[b]), rank = [];
    idx.forEach((i, r) => { rank[i] = r; });
    return rank;
  }
  /* The orb states' outing: a beat on the dot, the peel out, the movement, the gather, a beat on the dot.
     figure(tau, p) gives each main mark [x, y, size, square, turn] on the ring's scale. */
  function outing(id, name, note, span, params, figure, more) {
    const DEF = {}, kept = {};
    for (const k in params) DEF[k] = params[k].value;
    add(Object.assign({
      id, name, from: 'circle', to: 'circle', via: 'circle', params,
      L: p => HOME + span(p || DEF) + TAIL,
      spec: note + ' Starts and ends on the dot, opening and closing with a slow peel, clockwise from the top.',
      draw(ctx, t, p) {
        p = p || DEF;
        const S = span(p), tau = clamp(t - HOME, 0, S), fig = figure(tau, p), n = fig.length;
        const key = Object.keys(p).map(k => p[k]).join(','), k0 = kept[key] || (kept[key] = { out: turns(figure(0, p)), back: turns(figure(S, p)) });
        const shut = S - CLOSE - (n - 1) * SWEEP;
        ctx.fillStyle = INK;
        for (let j = 0; j < n; j++) {
          const f = fig[j], e = ease5((tau - k0.out[j] * SWEEP) / OPEN) * (1 - ease5((tau - shut - k0.back[j] * SWEEP) / CLOSE));
          mark(ctx, f[0] * e * RAD, f[1] * e * RAD, lerp(G.R, G.DOT * p.size * f[2], e), clamp(e * f[3], 0, 1), f[4] || 0);
        }
      }
    }, more));
  }
  const at = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  const slotA = k => ringA(k, TEN);

  /* ---------- Sorting: ten lengths put in order round the ring ---------- */
  const START = [2, 0, 4, 1, 6, 3, 5, 8, 7, 9];          /* the length (0 shortest .. 9 longest) first standing at each hour */
  const SWAPS = [];                                        /* a bubble sort, clockwise from the top, as a list of neighbour trades */
  { const a = START.slice(); for (let pass = 0; pass < TEN; pass++) { let any = false; for (let i = 0; i < TEN - 1; i++) if (a[i] > a[i + 1]) { SWAPS.push(i); [a[i], a[i + 1]] = [a[i + 1], a[i]]; any = true; } if (!any) break; } }
  /* the rhythm, in seconds of the movement: the first trade comes LEAD_A in (a rest on the open ring after the peel);
     a trade moves for MOVE of its step and rests for the rest; the read starts PAUSE after the last step, each mark
     swelling for RLEN, RSTEP after the one before it; the ring then holds for HOLD before it gathers */
  const LEAD_A = 1.75, MOVE = 0.7, PAUSE = 0.25, RSTEP = 0.15, RLEN = 0.8, HOLD = 0.45;
  const READ = PAUSE + (TEN - 1) * RSTEP + RLEN + HOLD;
  /* the passing gap of a trade (pass, each way, of the ring's radius) sits mostly inside the ring: the larger takes
     LEAN of it outside, the smaller ducks in for the rest (it was half and half) */
  const LEAN = 0.2;
  const grade = (len, o) => lerp(1 - 0.42 * o.range, 1 + 0.42 * o.range, len / 9);
  outing('scheduling', 'Scheduling, sorting', 'The dot opens into a ring of ten of ten different sizes, the lengths of ten things to fit into a day, out of order. Neighbours trade places one pair at a time, unhurried, the larger passing just outside the smaller as it ducks in, each round until it stands at its own hour and soft-square from then on, until the ring runs from smallest at the top to largest, clockwise. A slow swell then reads the finished day round once.',
    o => LEAD_A + SWAPS.length * o.step + READ + CLOSE + (TEN - 1) * SWEEP,
    { step: P('Time per trade, s', 0.3, 1.6, 0.01, 0.8), range: P('Difference in size', 0.3, 1, 0.01, 0.65), pass: P('Passing distance', 0, 0.35, 0.01, 0.17), size: SIZE },
    (tau, o) => {
      const order = START.slice(), tc = tau - LEAD_A, done = clamp(Math.floor(tc / o.step), 0, SWAPS.length);
      for (let s = 0; s < done; s++) { const i = SWAPS[s]; [order[i], order[i + 1]] = [order[i + 1], order[i]]; }
      const fig = new Array(TEN), live = tc >= 0 && done < SWAPS.length ? SWAPS[done] : -1, u = live < 0 ? 0 : ease5((tc - done * o.step) / (o.step * MOVE));
      const read = tc - SWAPS.length * o.step - PAUSE;            /* the reading swell, clockwise once */
      const sorted = read >= 0 ? 1 : 0;
      for (let k = 0; k < TEN; k++) {
        const len = order[k];
        let a = slotA(k), r = 1, sq = len === k ? 1 : 0;
        if (live >= 0 && (k === live || k === live + 1)) {
          const other = k === live ? live + 1 : live, bigger = order[k] > order[other];
          a = lerp(slotA(k), slotA(other), u);
          r = 1 + (bigger ? 2 * LEAN : -2 * (1 - LEAN)) * o.pass * Math.sin(Math.PI * u);
          /* rounds off as it leaves its own hour, and squares up as it lands on its own hour */
          sq = (len === k ? 1 - ease5(u / 0.5) : 0) + (len === other ? ease5((u - 0.5) / 0.5) : 0);
        }
        const sw = sorted ? bell(clamp((read - k * RSTEP) / RLEN, 0, 1)) : 0;
        const p = at(a, r);
        /* listed by the mark (its length), not by the hour it stands at, so each mark stays the same mark through a
           trade: the light, read from the picture frame by frame, then follows the marks round instead of seeing two
           of them leap across the ring as a trade ends (which flashed it) */
        fig[len] = [p[0], p[1], grade(len, o) * (1 + 0.22 * sw), clamp(sq, 0, 1), a];
      }
      return fig;
    }, { hue: 0.35 });
})();
