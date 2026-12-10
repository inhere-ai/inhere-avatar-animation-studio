/* Hop: a short celebratory one-shot for reactions
   ===============================================
   Two takes on a small cheer (got it, one done, a ding, back online), made of the avatar's own parts and in the orb states' grammar (motions/orb-states.js):
   the dot is home, the ten main marks peel out of it clockwise from the top and gather back the same way round;
   round in front and soft-square behind, square when settled and round while moving; solid ink only, nothing
   fades, marks come and go by size. Each plays once and hands over to Idle.
   Ideas weighed: (1) pop: the ring springs out past its size and bounces in twice, a spring released;
   (2) jump: the ring leaps up together, tall in the air and wide on landing; (3) the old hoop that turns a
   tenth in the air (too 3D to read at 44 pt); (4) a hop running round the ring (reads as loading);
   (5) confetti: marks thrown up in a fan and falling home (too busy, too close to Complete's burst);
   (6) a star twinkle, alternate marks in and out (reads as a spinner); (7) the dot alone squashing and
   bouncing (too small at 44 pt, breaks the ten-mark peel). 1 and 2 were built; the jump (2)
   is the one picked, and the pop stays in demo/new-states/hop-states.js.

   Tempo: calm (3.52 s; the first cut was 2.22 s). The first cut ran the peel, the crouch, the leap,
   the landing and the gather into one another in 1.85 s, and read as abrupt and fast: its marks moved at up to 2.5 of
   the frame a second (Complete's, as it shows, at up to 1.7) and changed speed at up to 108 of the frame a second
   each second (the avatar's own changes between states, at up to 15). This tempo keeps the picture and gives each
   part its own time:
     - a breath on the dot before the peel (HOME) and after the gather (TAIL), so the change in from the state
       underneath, and the change back out, do not run straight into the jump;
     - the same clockwise peel from the top and the same gather, with ease5, softer than the tool's own 0.62 s out,
       0.5 s in and 0.02 s apart (OPEN, CLOSE, SWEEP);
     - the crouch begins only as the last mark settles out of the dot, and the gather only once the ring has landed
       and rested (REST);
     - a lower, longer leap: the crouch, the flight and the landing squash each take longer, the ring rises and
       squashes less (lift, squash), and it leaves the floor and meets it again without a jolt (the flight's
       parabola is softened at both ends);
     - the same light, drawn out: Complete's light (like), which runs on the motion's clock, would otherwise run on
       past where the first cut stopped, into its whirl and the swell of Complete's tick; so the motion's clock runs at
       the first cut's length over this one's (CLOCK), and the hop shows the first cut's light over its new length.
    */
(function () {
  const TURN = Math.PI * 2, RAD = G.RING, TEN = 10;
  /* the peel and the gather: the tool's clockwise sweep with ease5, softer; the rests on the dot either side */
  const HOME = 0.3, OPEN = 0.76, CLOSE = 0.68, SWEEP = 0.02, TAIL = 0.34;
  /* the jump, in seconds at pace 1: the crouch begins LEAD before the last mark is out; the ring leaves the floor
     TAKEOFF of the way through the crouch and flies for AIR (its take-off and touch-down softened over SOFT of the
     flight either side); the landing squash begins TOUCH of the way through the flight and takes LAND; then the ring
     rests for REST before it gathers */
  const LEAD = 0.16, CROUCH = 0.4, TAKEOFF = 0.8, AIR = 0.5, SOFT = 0.1, TOUCH = 0.95, LAND = 0.4, REST = 0.05;
  const START = OPEN + (TEN - 1) * SWEEP - LEAD, JUMP = CROUCH * TAKEOFF + AIR * TOUCH + LAND;
  /* the light: Complete's (like), on the motion's clock. That clock runs at the first cut's length (FIRST) over this
     one's at pace 1 (CLOCK, the motion's own speed), so the light is the first cut's, drawn out; the marks undo it
     (draw takes t back to seconds), so every time above is in seconds */
  const FIRST = 2.22, CLOCK = FIRST / (HOME + START + JUMP + REST + CLOSE + (TEN - 1) * SWEEP + TAIL);
  function view(yaw, tilt) {
    const st = Math.sin(tilt), ct = Math.cos(tilt), sy = Math.sin(yaw), cy = Math.cos(yaw);
    return (x, y, z) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; return [x1, -(y * ct - z1 * st), y * st + z1 * ct]; };
  }
  const P = (label, min, max, step, value) => ({ label, min, max, step, value });
  const SIZE = P('Dot size', 0.5, 1.5, 0.01, 1), SQUARE = P('Square at the back', 0, 1, 0.01, 1), DEPTH = P('Depth', 0, 1, 0.01, 0.7);
  const far = (o, d) => lerp(1 - 0.6 * (o.depth == null ? 0 : o.depth), 1, d);
  function turns(places) {
    const ang = places.map(p => wrap(Math.atan2(p[1], p[0]) + Math.PI / 2 + 1e-6, TURN) + (Math.hypot(p[0], p[1]) < 0.04 ? -TURN : 0));
    const idx = places.map((p, i) => i).sort((a, b) => ang[a] - ang[b]), rank = [];
    idx.forEach((i, r) => { rank[i] = r; });
    return rank;
  }
  /* the flight: a thrown body's parabola 4x(1 - x), averaged over SOFT either side, so it rises from the floor and
     comes back to it with no jolt (its integral, F, gives the average in closed form) */
  const F = x => x <= 0 ? 0 : x >= 1 ? 2 / 3 : 2 * x * x - 4 * x * x * x / 3;
  const arc = x => (F(x + SOFT) - F(x - SOFT)) / (2 * SOFT);
  /* The orb states' outing(), as a one-shot: same opening, same closing, then hands over to Idle */
  function outing(id, name, note, span, params, figure, more) {
    const DEF = {}, kept = {};
    for (const k in params) DEF[k] = params[k].value;
    add(Object.assign({
      id, name, from: 'circle', to: 'circle', via: 'circle', params, once: true, next: 'idle',
      L: p => (HOME + span(p || DEF) + TAIL) * CLOCK,
      spec: note + ' Plays once, about 3.5 s, and hands over to Idle. Starts and ends on the dot.',
      draw(ctx, t, p) {
        p = p || DEF; t /= CLOCK;
        const S = span(p), tau = clamp(t - HOME, 0, S), fig = figure(tau, p, S), n = fig.length;
        const key = Object.keys(p).map(k => p[k]).join(','), k0 = kept[key] || (kept[key] = { out: turns(figure(0.62, p, S)), back: turns(figure(S, p, S)) });
        const shut = S - CLOSE - (n - 1) * SWEEP;
        ctx.fillStyle = INK;
        for (let j = 0; j < n; j++) {
          const f = fig[j], e = ease5((tau - k0.out[j] * SWEEP) / OPEN) * (1 - ease5((tau - shut - k0.back[j] * SWEEP) / CLOSE));
          const d = clamp((f[2] + 1) / 2, 0, 1), x = f[0] * e * RAD, y = f[1] * e * RAD, deep = f.flat === true ? 1 : far(p, d);
          mark(ctx, x, y, lerp(G.R, G.DOT * (p.size == null ? 1 : p.size) * deep * (f[3] == null ? 1 : f[3]), e),
            clamp(e * ((f.flat === true ? 0 : (p.square == null ? 1 : p.square) * ease5(1 - d)) + (f[4] || 0)), 0, 1), f[5] || 0);
        }
      }
    }, more));
  }

  /* ---------- Hop, jump: the ring leaps up together and lands with a squash ---------- */
  outing('hop', 'Hop, jump', 'The dot opens into the ring of ten, which crouches, leaps up as one, tall and narrow in the air, and lands with a wide squash and a little rebound, then gathers back into the dot.',
    o => START + (JUMP + REST) / o.pace + CLOSE + (TEN - 1) * SWEEP,
    { lift: P('Height of the jump', 0, 0.4, 0.01, 0.2), squash: P('Squash', 0, 0.4, 0.01, 0.11), pace: P('Pace', 0.7, 1.4, 0.01, 1), size: SIZE },
    (tau, o) => {
      const u = (tau - START) * o.pace, off = CROUCH * TAKEOFF, air = (u - off) / AIR;    /* the jump's own clock, pace 1 */
      const crouch = bell(clamp(u / CROUCH, 0, 1)), land = bell(clamp((u - off - AIR * TOUCH) / LAND, 0, 1)), fly = arc(air), up = o.lift * fly;
      const sq = o.squash * (crouch + land) - 0.6 * o.squash * fly;                /* + wide and low, - tall and narrow */
      const fig = [];
      for (let k = 0; k < TEN; k++) {
        const a = ringA(k, TEN), y = Math.sin(a) * (1 - sq);
        const f = [Math.cos(a) * (1 + sq), y + (1 - (1 - sq)) * 1 - up, 1, 1];  /* squash about the bottom: the floor stays put */
        f.flat = true; fig.push(f);
      }
      return fig;
    }, { like: 'complete', hue: 0.08, speed: CLOCK });
})();
