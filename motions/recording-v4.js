/* Recording v4: Pending's gathering motion becomes a live recording waveform.
   Ten ring marks gather in pairs into five upright capsules, pulse with voice, then
   separate back into the ring and gather home. No decorative dots or extra tracks.
   Based on motions/pending-states.js and the shared InHere engine (HOW+HOW). */
(function () {
  const TURN = Math.PI * 2, N = 10, HOME = 0.12, OPEN = 0.62, CLOSE = 0.5, SWEEP = 0.02, TAIL = 0.25;
  const SPAN = 10.2, SHUT = SPAN - CLOSE - (N - 1) * SWEEP;
  // Opposite halves gather into the same bar, without changing mark identity.
  const BAR = [2, 3, 4, 4, 3, 2, 1, 0, 0, 1], WEIGHT = [0.65, 0.85, 1, 0.85, 0.65];
  const PARAMS = {
    size: { label: 'Mark size', min: 0.5, max: 1.5, step: 0.01, value: 1 },
    voice: { label: 'Voice response', min: 0, max: 1.5, step: 0.01, value: 1 },
    spacing: { label: 'Bar spacing', min: 0.05, max: 0.09, step: 0.001, value: 0.065 }
  };
  add({
    id: 'recording-v4', name: 'Recording v4, waveform', L: HOME + SPAN + TAIL,
    from: 'circle', to: 'circle', via: 'circle', mic: true, params: PARAMS,
    spec: 'An extension of 16 Pending for recording. One dot opens into ten ring marks, which gather in pairs into five upright waveform bars. The bars rise and fall with voice, then separate into the ring and gather back into the dot. Uses simulated voice unless the microphone is enabled.',
    draw(ctx, t, o) {
      o = o || { size: 1, voice: 1, spacing: 0.065 };
      const tau = clamp(t - HOME, 0, SPAN);
      ctx.fillStyle = INK;
      for (let j = 0; j < N; j++) {
        const bar = BAR[j], a = ringA(j, N);
        const e = ease5((tau - j * SWEEP) / OPEN) * (1 - ease5((tau - SHUT - j * SWEEP) / CLOSE));
        const m = ease5((tau - 1.15 - bar * 0.06) / 1) * (1 - ease5((tau - (SHUT - 1.5) - bar * 0.05) / 0.8));
        const lv = level(voiceIn, t - Math.abs(bar - 2) * 0.055, 0.09);
        const x = lerp(G.RING * Math.cos(a), (bar - 2) * o.spacing, m) * e;
        const y = G.RING * Math.sin(a) * (1 - m) * e;
        const ringSize = G.REST * 1.05 * o.size;
        const hw = lerp(G.R, lerp(ringSize, 0.018 * o.size, m), e);
        const hh = lerp(G.R, lerp(ringSize, (0.036 + 0.075 * WEIGHT[bar] * o.voice * lv) * o.size, m), e);
        capsule(ctx, x, y, hw, hh);
      }
    },
    look(t) {
      const tau = clamp(t - HOME, 0, SPAN), e = ease5(tau / 0.8) * (1 - ease5((tau - SHUT) / (SPAN - SHUT)));
      const lv = level(voiceIn, t, 0.09) * e;
      return { hue: 0.48 + 0.22 * lv, flow: 0.4 + 0.65 * lv, warp: 0.95, sheen: 1 };
    }
  });
})();
