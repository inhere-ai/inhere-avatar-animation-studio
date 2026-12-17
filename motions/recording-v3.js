/* Recording v3: one liquid ring, using the Orb family's dot opening and soft depth.
   Ten marks peel out of one dot, drift around one gently tilted ring, and gather home.
   A voice wave travels around the ring. No center piece, extra orbits or decorative dots.
   Uses the InHere engine's shared geometry and easing (original engine by HOW+HOW). */
(function () {
  const TURN = Math.PI * 2, N = 10, HOME = 0.12, OPEN = 0.62, CLOSE = 0.5, SWEEP = 0.02, TAIL = 0.25;
  const SPAN = 10.2, SHUT = SPAN - CLOSE - (N - 1) * SWEEP;
  const P = (label, min, max, step, value) => ({ label, min, max, step, value });
  const PARAMS = {
    size: P('Mark size', 0.5, 1.5, 0.01, 1),
    swell: P('Voice wave', 0, 1.5, 0.01, 0.8),
    tilt: P('Ring tilt', 0, 0.8, 0.01, 0.38),
    depth: P('Depth', 0, 1, 0.01, 0.6),
    square: P('Soft squares', 0, 1, 0.01, 0.75)
  };
  const DEFAULTS = Object.fromEntries(Object.entries(PARAMS).map(([k, p]) => [k, p.value]));
  add({
    id: 'recording-v3', name: 'Recording v3', L: HOME + SPAN + TAIL,
    from: 'circle', to: 'circle', via: 'circle', mic: true, params: PARAMS,
    spec: 'One liquid ring in the style of the Orb states. Ten marks peel out of a dot, drift on a gently tilting ring and breathe with a travelling voice wave. Marks grow rounder toward the front and become soft squares at the back. The ring gathers back into one dot. No extra orbits or center piece while the ring is open.',
    draw(ctx, t, o) {
      o = o || DEFAULTS;
      const tau = clamp(t - HOME, 0, SPAN), phase = TURN * tau / SPAN;
      const tilt = o.tilt * (0.8 + 0.2 * Math.sin(phase));
      const lean = 0.16 * Math.sin(phase), ct = Math.cos(tilt), st = Math.sin(tilt), cl = Math.cos(lean), sl = Math.sin(lean);
      ctx.fillStyle = INK;
      for (let j = 0; j < N; j++) {
        const e = ease5((tau - j * SWEEP) / OPEN) * (1 - ease5((tau - SHUT - j * SWEEP) / CLOSE));
        const a = ringA(j, N) + 0.22 * Math.sin(phase);
        const voice = level(voiceIn, t - j * 0.055, 0.09);
        const radius = G.RING * (1 + 0.025 * Math.sin(phase) + 0.035 * o.swell * voice);
        const x = Math.cos(a) * radius, y = Math.sin(a) * radius * ct, z = Math.sin(a) * st;
        const depth = clamp((z / 0.72 + 1) / 2, 0, 1), weight = lerp(1 - 0.38 * o.depth, 1, depth);
        const r = G.DOT * o.size * weight * (1 + 0.35 * o.swell * voice);
        mark(ctx, (x * cl - y * sl) * e, (x * sl + y * cl) * e,
          lerp(G.R, r, e), e * o.square * ease5(1 - depth), 0);
      }
    },
    look(t) {
      const tau = clamp(t - HOME, 0, SPAN), open = ease5(tau / 0.8) * (1 - ease5((tau - SHUT) / (SPAN - SHUT)));
      const lv = level(voiceIn, t, 0.09) * open;
      return { hue: 0.45 + 0.18 * lv, flow: 0.4 + 0.45 * lv, warp: 0.95, sheen: 1 };
    }
  });
})();
