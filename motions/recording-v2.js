/* Recording v2: one ring, an empty center.
   Uses Recording's original twelve ticks, 20.4-second fill/empty cycle, size overshoot,
   corner easing and quarter turns. No orbit paths, inner marks or center dot.
   The recording motion engine was originally designed by HOW+HOW; the ring of ticks
   is the InHere Motion Kit V3 concept, rebuilt in states.html. */
(function () {
  add({
    id: 'recording-v2', name: 'Recording v2', L: 20.4,
    from: 'ring', to: 'ring', via: 'circle', mic: true,
    params: {
      size: { label: 'Tick size', min: 0.5, max: 1.5, step: 0.01, value: 1 },
      swell: { label: 'Swell with the voice', min: 0, max: 0.6, step: 0.01, value: 0.26 }
    },
    spec: 'One circular ring of twelve recording ticks, with an empty center. The ticks fill into soft squares clockwise over 10.2 seconds, then empty over 10.2 seconds. A subtle voice pulse changes their size. No inner marks or orbit paths.',
    draw(ctx, t, o) {
      o = o || { size: 1, swell: 0.26 };
      const pulse = 1 + 0.25 * o.swell * level(voiceIn, t, 0.09);
      ctx.fillStyle = INK;
      for (const k of ringTicks(t)) {
        const r = lerp(0.0159, 0.03055, k.s) * o.size * pulse, n = tickExp(k.q);
        superMark(ctx, G.RING * Math.cos(k.a), G.RING * Math.sin(k.a), tickHalf(r, n), n, k.a + k.turn * Math.PI / 2);
      }
    },
    look(t) {
      const lv = level(voiceIn, t, 0.09);
      return { hue: 0.55 + 0.3 * lv, flow: 0.55 + 1.1 * lv, warp: 1.05, sheen: 1 };
    }
  });
})();
