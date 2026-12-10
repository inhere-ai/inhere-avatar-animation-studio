#!/usr/bin/env node
/* Checks the liquid avatar without a browser:   node avatar-system/check.mjs
   The motion: it steps the avatar at 60 fps through three runs: every state from Idle and back, 120 seeded
   random interruptions, and a power cycle. It fails if:
     - any number of any drop is not finite;
     - a drop jumps while it is mid-change: in one frame it moves more than 0.05 of the frame and more than
       2.5 times as far as in the frames either side (fast but continuous motion, such as a drop carrying on at
       the speed of a mark that was moving fast when the change began, is not a jump). A state's own designed
       motion may leap, so a leap the drop makes with its mark is allowed: sitting exactly on it, or moving in that
       frame as the mark it was on did (a hair short of it, or just set off towards the dot);
     - the avatar has not come to rest by the end of a run: drops still moving, or drops left over;
     - the number of drops grows without bound.
   Through the dot: from Complete's tick into each orb state, Working, Recording, Pending, Night, Adrift and
   Scheduling the dot must stand still for only a moment (0.05-0.25 s), and every change through it must take as the
   dot the drop the README names. When
   the dot buds from a drop on its way across, the bud and its parent must blend only as they part: the most their
   blend can add to the dot's edge must grow by at most 0.006 of the frame in a frame.
   Leaving a motion: leaving Complete (at 1.5 and 6.25 s, for Idle and for Listening) a drop moving faster than
   0.8 fw/s must not shed more than 20% of its speed in any frame of the next half second while it keeps 60% of it
   (the approved controller sheds 20% leaving at 1.0 s), also with another status first in the same frame (Thinking
   then Listening at 1.25 s, Idle then Listening at 6.25 s), which must carry on as the one change would; two
   statuses in the same frame must play as the second alone, exactly (also with an orb state or Turn on first, after
   a change cut short, and through the agent, where Idle it times out of Complete with Listening sent straight after
   plays as Listening alone), and one that goes back to the picture showing must leave it as it was; a mark about
   to set off must fling no drop; Turn on cut
   short by Off at 2.0 and 4.4 s must slow its drops rather than stop them dead (none may lose more than half its
   speed in a frame of the first four); a change must read the old picture with the mic's newest level; the dot
   going before Turn on must ease in, as every other move does, and be all but gone as Turn on starts; leaving
   Complete's spinning ring for Listening or Thinking, the ring must fall no more than 0.01 of the frame deeper
   than the approved controller's, its drops never in one clump (also at 6.5 s, where the loop's seam shortens the
   carry); a change that cuts another short must carry no old motion on: from 0.4 s into it, every drop on a mark
   must aim at a mark of the state shown; leaving Complete's ring at 7.0 s for Listening, what the shader is
   given for each drop (its place, size, goo, and how far and which way it is stretched) must agree at 30, 60, 120
   and 240 fps, with either preset; a carry's share of its way must move at the speed its closed form gives;
   over the 196 changes the motion review tried (leaving Complete, Thinking and Turn on), with either preset, a
   stretched drop must not turn its outline about as it barely moves, its stretch must run the way it goes on
   screen (within a degree on average, 15 at most), and it must not step as a change begins; and leaving it near
   its loop's seam (6.825, 7.0 and 7.1 s) for Listening, no drop may brake harder than 9.5 of the frame a second
   each second.
   Handing over: within a state the light must never step in a frame, also across a loop's seam (its rim, hue,
   flow, sheen, strength, and where round the rim its lights sit); the screen's light must not dim between two
   states (the old light goes as the new one comes in), every light it holds must have a slot in the shader
   (through every change, and a busy agent), the lights
   must reach the shader as the liquid avatar uploads them (as many as it takes, strongest first), changes that
   keep cutting each other short must not pile up lights without end, and Complete's tick must pour into a dot that
   forms in its middle, not at its far tip. A motion's own light with a malformed light, bloom or wave in it (or an
   entry that is none at all, or one with a number too big for the shader) must draw as it does without it (in the
   shader, as the liquid avatar and the runtime each upload it, and without WebGL) and light no more of Offline's
   ring of dots; a list of them that is not one must draw as none, and a look number that is not one must leave the
   light, and its clock, as they are without it (a flow past 10 either way runs as 10). So must each export that
   takes a light on its own (gradientAt, blendG, lightSlots, and the avatar's packLights, packBlooms and packWaves),
   an entry that cannot be read included. A motion
   with no place for half its loop must leave the light's clocks (the avatar's and the tool's) finite on it and in
   the states after it, and one with no place as a change reads it must not hang the change; a flow of 0 must hold
   the exports' light clock still, as it holds the stage's; an entry that cannot be read (a BigInt, a symbol, a
   getter that throws) must stop neither the avatar nor the tool's stage, nor a frame that throws the tool's loop. A shape's
   light read from a motion must fade in as it leaves the centre, and a view's ink that is not a colour must be
   drawn in the surface's own (white on a dark view).
   The agent: each status must give its one state (and every one of the 22 states must be some status's), in the
   order of priority (starting up over a recording; for the seven added, an approval over a finish over a failure
   over Found over Hop over Adrift over the tasks over Pending over Night over Idle), with the rules the README gives,
   timed on the agent's own clock: Idle 0.25 s after a long conversation and 0.7 s after one 0.1 s long (and so
   Pending, Night and Adrift, which come at once after Turn on), a task 0.25 s after Idle and 0.7 s after another
   that showed for 0.1 s (the debounce, after the minDwell of the state it replaces; a long task and a schedule
   alike), and at once after a conversation, an approval or a recording; the holds of Turn on and Complete (a hold of 0 kept), a
   power cycle dropping a finish, done() taking the oldest task for a label it does not know and a second
   finish saying its own; and the captions as documented (the app's words in zh and en, with a label, for one, and
   Hop's by its kind; the privacy light's line on Idle alone; one 'caption' event a line, 6 in a
   5.5 s recording, and Turn on's line while Turn on plays with the next state held behind it, at 0.5x and at
   0.1x, where Turn on must still play to its end, and with two avatars until the one driving hands over).
   Through the agent, the power going off must cut Turn on short and detach() must drop a state held behind
   it; a listener added before the avatar that changes the status (or the offline flag) as it hears of a
   change must leave the avatar in step with the agent, with Turn on played once (also once the app has moved the
   avatar with set() or jump() and a status is flipped there and back, after a set() that moves nothing, and for an
   avatar created while the agent boots), and one that detaches the avatar must leave it where it was (as the agent
   goes offline, too); Turn on the app started must play once when the agent then powers on; jump(id, t) must keep
   t. Complete's SEEN must fall where its own picture stands still, after the
   tick has landed and swelled. With an avatar following it, Complete must be left only once its tick has
   shown, with the caption in step frame by frame, while an urgent status (Listening, Thinking, Speaking,
   Recording, an approval) still cuts in at once: also slowed down, driven at 0.25x with a follower at full
   speed, sped up mid-wait, behind a slowed Turn on, after a second finish at points of its own clock from 1 s
   to the last frame before its tick (with a 6 s hold, past it), which must come and start the hold again,
   through a status that flickers across the loop's seam, and one that keeps changing faster than the debounce
   from just after the change comes due (for 12-30 s and 240 s at 1x and 0.5x, also with a 1 s debounce, for
   400 s at exactly 0.1x, and for a minute at 0.05x), with a short hold, when another avatar takes over driving (also from a paused one, and new
   ones every 1, 2 or 4 s, within the one limit), and paused for a moment. An avatar that has stopped (paused,
   at speed 0) must hold the agent only as long as one going on at full speed from the same picture (behind
   Turn on, or the change into it, a quarter of a second more at most), one never ticked not past the change's
   due time, one slower than a tenth of full speed not for ever (at 0.02x, under 160 s, a flickering status
   included), and set() or jump() must never leave the agent waiting. A step or speed of Infinity or NaN must
   break no clock, and an agent listener that throws must stop nothing.
   The one-shots: Stumble, Found and Hop must each play to its end in the avatar the agent drives (as Complete's
   tick is seen through), over Working and from Idle, at 1x and 0.5x, paused for a moment, and paused for good
   (holding the agent only as long as a twin going on at full speed), with the caption in step; the power, a
   recording, the conversation and an approval must cut in at once, and another task or a finish must wait for it
   (Complete then shows for its whole hold, and with a completeHold of 0 until its tick is seen, as at rest);
   one asked for again while it shows must play once; the power going off must clear them, failed() and hop()
   must be ignored while it is off, and done() then must take its task off, its Complete running out behind Turn
   on (unless completeHold outlasts it); with no avatar each is held for its length and the debounce, and a finish
   asked during it (a completeHold of 0 too) must still show Complete after it. A new loss 1 s into
   Found must cancel it (back to Adrift after the debounce), a loss of 0.1 s must leave it playing to its end, and a
   reach that flickers every 0.1 s for 2.5 s must show Found once and end in step with the agent. Pending must show
   1-5 pips (7 shows 5, its line says 7), and a count sent 3, 5 or 7 s into it must move the drops exactly as with no
   change until the dot between loops, none faster than 0.05 of the frame in a frame, the next loop showing it; one
   sent during the change into Pending must show from its first loop.
   Edge cases:
     - info() read straight after set() must give what the next frame gives (the mode, the length and the new
       state's clock), in changes that cover all five ways;
     - leaving Turn on and Turn off, the drops must go the same way with either preset (a halted one-shot's
       pictures either side are read on its eased clock);
     - every number of the look must give the light it gives left out when it is no number the shader can hold
       or cannot be read, one that reads 0.3 and then something else must give 0.3's light (in gradientAt,
       blendG and the avatar), a list or an entry that cannot be read must count as none, and a dot with no place
       must leave the light as it is without it;
     - presence, paintGradient and blendG must take a BigInt, a symbol or a number that throws as none, and
       blendG must give no weight to a layer whose weight is not a number from 0 to 1 (but keep one at 1 + 2e-15);
     - a mark at NaN must reach the shader as nothing, on its motion and through changes in and out;
     - through the agent, a status and then the agent's state in one frame (the power flipped and back while
       Turn off or Turn on plays; 2 s into a Turn on the app started, its status before the agent's power on or
       Thinking) must play frame for frame as the agent's state alone;
     - a status the agent sends inside its tick must play as one sent just after the tick, in the frames where
       Turn on's drops come and go;
     - two avatars on one agent, the driver ticked last (as the README asks), must show each change in the same
       frame;
     - a 'state' listener answering with a held-back status must leave the chip on the agent's line, and the
       'caption' and 'change' listeners after one that makes a change must hear the lines and states in order;
     - jump(id, t) with a time that is not a finite number must play as jump(id, 0). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

globalThis.window = globalThis;
const here = path.dirname(fileURLToPath(import.meta.url));
await import(pathToFileURL(path.join(here, 'states-runtime.js')).href);
await import(pathToFileURL(path.join(here, 'liquid-avatar.js')).href);
const L = globalThis.InHereLiquid, A = globalThis.InHereAvatar, I = L.IDX;
const ids = A.STATES.map(s => s.id);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const JUMP = 0.05, MAX_SLOTS = 400;
let failed = 0;
const fail = (run, msg) => { failed++; console.log('  FAIL', run + ':', msg); };

function run(name, script, total) {
  const av = L.createAvatar({ start: 'idle' });
  const prev = new Map(); let k = 0, worst = 0, designed = 0, maxSlots = 0;
  const steps = new Map();   // per drop: the last three frames' moves, to find a spike
  const sitting = s => Math.hypot(s.off[I.X], s.off[I.Y]) < 1e-4;
  /* A state's own leap: the drop's target (where it is, less its offset) was on a mark, of the state shown or of the
     one shown as the change began, and in the frame the drop moved as that mark did, give or take no more than it
     moves in the frames either side. So a drop still on its way to its mark leaps with it, as one sitting on it does,
     and so does one set off towards the dot just after its mark leapt in the same frame. */
  const aim = s => [s.cur[I.X] - s.off[I.X], s.cur[I.Y] - s.off[I.Y]];
  const shown = () => { const i = av.info(), st = A.byId(i.state), c = i.transition ? i.clock : i.t; return st && Number.isFinite(c) ? { st, c } : null; };
  let was = null;            // the picture shown as the last change began: its state, and its clock less the time then
  const leapt = (a, b, c) => [a.now, a.was].some(u => {
    if (!u) return false;
    const m0 = L.marksAt(u.st, u.c).main, m1 = L.marksAt(u.st, u.c + 1 / 60).main;
    return m0.some((m, j) => !!m1[j] && Math.hypot(m.d[I.X] - a.to[0], m.d[I.Y] - a.to[1]) < 1e-6 &&
      Math.hypot(b.mv[0] - m1[j].d[I.X] + m.d[I.X], b.mv[1] - m1[j].d[I.Y] + m.d[I.Y]) <= Math.max(a.dv, c.dv));
  });
  for (let f = 0; f < total * 60; f++) {
    const t = f / 60;
    while (k < script.length && script[k][0] <= t + 1e-9) { const w = shown(); if (av.set(script[k][1]) && w) was = { st: w.st, c: w.c - t }; k++; }
    av.tick(1 / 60);
    const ds = av.debug(), now = shown(), old = was && { st: was.st, c: was.c + t + 1 / 60 }; maxSlots = Math.max(maxSlots, ds.length);
    if (ds.length > MAX_SLOTS) { fail(name, ds.length + ' drops at ' + t.toFixed(2) + 's'); return; }
    for (const s of ds) {
      if (!s.cur.every(Number.isFinite)) { fail(name, 'drop ' + s.id + ' is not finite at ' + t.toFixed(3) + 's in ' + av.state()); return; }
      const p = prev.get(s.id);
      if (p) {
        const mv = [s.cur[I.X] - p.cur[I.X], s.cur[I.Y] - p.cur[I.Y]], dv = Math.hypot(mv[0], mv[1]);
        const h = steps.get(s.id) || []; h.push({ dv, mv, riding: sitting(p), t, st: av.state(), to: aim(s), now, was: old }); if (h.length > 3) h.shift(); steps.set(s.id, h);
        /* judge the middle of the last three moves: a spike is a jump, unless it is the state's own leap */
        if (h.length === 3) {
          const [a, b, c] = h, spike = b.dv > JUMP && b.dv > 2.5 * Math.max(a.dv, c.dv), own = b.riding || spike && leapt(a, b, c);
          if (spike) {
            if (own) designed++;
            else { fail(name, 'a jump of ' + b.dv.toFixed(3) + ' mid-change at ' + b.t.toFixed(3) + 's into ' + b.st); return; }
          }
          if (!own) worst = Math.max(worst, b.dv);
        }
      }
      prev.set(s.id, s);
    }
  }
  const ds = av.debug(), info = av.info(), st = A.byId(info.state);
  const moving = ds.filter(s => !s.settled).length;
  const marks = st ? L.marksAt(st, info.t).main.filter(m => !m.empty).length : 0, mains = ds.filter(s => s.kind === 'main').length;
  if (info.transition) fail(name, 'still changing at the end');
  if (moving) fail(name, moving + ' drops still moving at the end');
  if (st && mains !== marks) fail(name, mains + ' main drops at rest for ' + marks + ' marks of ' + info.state);
  console.log('  ' + name.padEnd(18) + ' ends on ' + info.state.padEnd(14) + ' fastest move mid-change ' + worst.toFixed(3) +
    ' · designed leaps ' + designed + ' · most drops ' + maxSlots);
}

console.log('liquid avatar: motion check');
const s1 = []; let t = 0.5;
for (const id of ids) { if (id === 'on' || id === 'off') continue; s1.push([t, id]); t += 2.5; s1.push([t, 'idle']); t += 2.0; }
run('tour', s1, t + 2);
const s2 = []; t = 0.3;
for (let i = 0; i < 120; i++) { s2.push([t, ids[Math.floor(rnd() * ids.length)]]); t += 0.15 + rnd() * 1.05; }
s2.push([t, 'idle']);
run('random interrupts', s2, t + 6);
run('power cycle', [[0.5, 'off'], [8, 'on'], [17, 'listening'], [17.2, 'off'], [18, 'idle']], 30);
/* Through the dot. The new picture buds out as the old one lands, so the dot stands still only for a moment between
   them: Complete's tick (left at SEEN) into each orb state, Working, Recording and the four loops added (Pending,
   Night, Adrift, Scheduling), the drops drawn as discs at 160 px,
   the ink stands still (under 0.0002 of the screen changing in a frame) for at least 0.05 s and at most 0.25 s (the
   approved runtime: 0.1-0.2 s). And the dot is the drop the README names: the biggest drop over the centre (covering
   it by more than a quarter of its radius); with none, the first at the top, unless another is under three quarters
   of its distance from the centre, then the nearest; of drops as near the bigger, and of drops as big the first in the
   sweep. Every calm state is left for Idle every 0.05 s of its loop, and where Orb-solving left at 0.573 s and 4.503 s
   once took a drop that only reached past the centre, and the smaller of two drops as near. Where the dot buds from
   the named drop instead (holdCentre), the dot is a new drop and the change is not read. */
{
  const R = L._util.radius, PX = 160;
  const discs = av => {
    const g = new Uint8Array(PX * PX);
    for (const s of av.debug()) {
      const r = R(s.cur), x = s.cur[I.X], y = s.cur[I.Y];
      if (r > 1e-4) for (let j = Math.max(0, Math.floor((y - r + 0.5) * PX)); j <= Math.min(PX - 1, Math.ceil((y + r + 0.5) * PX)); j++)
        for (let i = Math.max(0, Math.floor((x - r + 0.5) * PX)); i <= Math.min(PX - 1, Math.ceil((x + r + 0.5) * PX)); i++)
          if (((i + 0.5) / PX - 0.5 - x) ** 2 + ((j + 0.5) / PX - 0.5 - y) ** 2 <= r * r) g[j * PX + i] = 1;
    }
    return g;
  };
  let most = 0, mostAt = '', least = Infinity, leastAt = '';
  for (const to of ['orb-working', 'orb-searching', 'orb-listening', 'orb-solving', 'orb-weaving', 'working', 'recording', 'pending', 'night', 'adrift', 'scheduling']) {
    const av = L.createAvatar({ start: 'complete' });
    for (let i = 0; i < Math.round(L.SEEN.complete * 60); i++) av.tick(1 / 60);
    let was = discs(av), still = 0, longest = 0;
    av.set(to);
    for (let i = 0; i < 72; i++) {
      av.tick(1 / 60); const g = discs(av); let n = 0;
      for (let k = 0; k < g.length; k++) n += g[k] !== was[k];
      was = g; still = i >= 6 && n < 0.0002 * PX * PX ? still + 1 : 0; longest = Math.max(longest, still);
    }
    if (longest > most) { most = longest; mostAt = to; }
    if (longest < least) { least = longest; leastAt = to; }
  }
  if (most / 60 > 0.25) fail('dot', 'between Complete\'s tick and ' + mostAt + ' the dot stands still for ' + (most / 60).toFixed(2) + ' s');
  if (least / 60 < 0.05) fail('dot', 'between Complete\'s tick and ' + leastAt + ' the dot stands still for only ' + (least / 60).toFixed(2) + ' s');
  let n = 0, wrong = null;
  const at = (id, c) => {
    const st = A.byId(id), r = L.HUB * st.scale, av = L.createAvatar({ start: 'idle' });
    av.jump(id, c - 2 / 60); av.tick(1 / 60); av.tick(1 / 60);
    const ds = av.debug().filter(s => s.kind === 'main' && !s.dying), xy = ds.map(s => [s.cur[I.X], s.cur[I.Y]]);
    const own = ds.map(s => R(s.cur)), dist = xy.map(q => Math.hypot(q[0], q[1])), rank = L._util.sweepRank(xy, null, own.map(o => o >= 0.6 * r));
    av.set('idle'); av.tick(1 / 60);
    /* the drop that becomes the dot sets off first, for the dot at its whole size */
    const now = av.debug(), got = ds.findIndex(s => now.some(q => q.id === s.id && q.k === 'hub' && Math.abs(R(q.cur.map((v, k) => v - q.off[k])) - r) < 1e-9));
    if (got < 0) return;                                  // a dense picture, nothing to gather, or a dot that buds
    const big = (i, j) => own[i] > own[j] + 1e-9 || own[i] >= own[j] - 1e-9 && rank[i] < rank[j];
    let want = -1;
    own.forEach((o, i) => { if (o - dist[i] > Math.max(o / 4, 1e-9) && (want < 0 || big(i, want))) want = i; });
    if (want < 0) {
      want = rank.indexOf(0); let near = want;
      dist.forEach((d, i) => { if (d < dist[near] - 1e-9 || d <= dist[near] + 1e-9 && big(i, near)) near = i; });
      if (dist[near] < 0.75 * dist[want] - 1e-9) want = near;
    }
    n++;
    if (got !== want && !wrong) wrong = id + ' left at ' + c.toFixed(3) + ' s took a drop of r ' + own[got].toFixed(3) + ' ' + dist[got].toFixed(3) + ' from the centre, not r ' + own[want].toFixed(3) + ' ' + dist[want].toFixed(3) + ' from it';
  };
  at('orb-solving', 0.573); at('orb-solving', 4.503);
  for (const id of ids) if (id !== 'on' && id !== 'off') for (let c = 0.05; c < A.byId(id).len; c += 0.05) at(id, c);
  if (wrong) fail('dot', 'the dot is not the drop the README names: ' + wrong);
  console.log('  ' + 'through the dot'.padEnd(18) + ' the ink stands still ' + (least / 60).toFixed(2) + '-' + (most / 60).toFixed(2) + ' s between Complete\'s tick and the next picture; the dot is the drop named in ' + n + ' changes');
}
/* A drop budding off another (the dot budding from a drop still on its way across the centre, see holdCentre) comes
   the same as it in every number, and two drops in one place blend into one swollen by a quarter of their goo all
   round. So the two blend only as they part: from the frame a bud comes to five frames on, the most their blend can
   add to the dot's edge (a quarter of the larger goo of the two) grows by at most 0.006 of the frame in a frame (it
   grew by 0.012 at once). Turn on at 3 s, then Idle, Thinking after 0.4 s and Idle again after 0.56 s buds the dot. */
{
  const R = L._util.radius, av = L.createAvatar({ start: 'idle' }), plan = [[0, 'idle'], [0.4, 'thinking'], [0.56, 'idle']];
  av.jump('on', 3 - 2 / 60); av.tick(1 / 60); av.tick(1 / 60);
  const t0 = av.time(), buds = [];
  let k = 0, prev = new Map(av.debug().map(s => [s.id, s])), most = 0;
  for (let f = 0; f < 90; f++) {
    while (k < plan.length && t0 + plan[k][0] <= av.time() + 1e-9) av.set(plan[k++][1]);
    av.tick(1 / 60);
    const ds = av.debug(), fr = av.frame, now = new Map(ds.map(s => [s.id, s]));
    /* a drop's goo as it is drawn, from its place in the packed frame */
    const goo = s => { let g = 0; for (let q = 0; q < fr.n; q++) { const d = fr.raw[q].d; if (d[0] === s.cur[0] && d[1] === s.cur[1] && d[2] === s.cur[2]) g = Math.max(g, fr.buf[16 * q + 3]); } return g; };
    /* a bud: a drop that comes at its full size on one that was there */
    for (const s of ds) if (!prev.has(s.id) && R(s.cur) > 0.01) {
      const p = ds.find(o => prev.has(o.id) && Math.hypot(o.cur[I.X] - s.cur[I.X], o.cur[I.Y] - s.cur[I.Y]) < 0.02 && Math.abs(R(o.cur) - R(s.cur)) < 0.02);
      if (p) buds.push({ b: s.id, p: p.id, f, was: 0 });
    }
    for (const u of buds) {
      const b = now.get(u.b), p = now.get(u.p);
      if (!b || !p || f - u.f > 5) continue;
      const reach = Math.max(goo(b), goo(p)) / 4;
      most = Math.max(most, reach - u.was); u.was = reach;
    }
    prev = now;
  }
  if (!buds.length) fail('bud', 'the dot did not bud (Turn on, then Idle, Thinking and Idle)');
  if (most > 0.006) fail('bud', 'a bud blends with its parent at once: their blend reaches ' + most.toFixed(4) + ' of the frame further in one frame');
  console.log('  ' + 'a bud'.padEnd(18) + ' blends with its parent only as they part: their blend reaches at most ' + most.toFixed(4) + ' further a frame');
}
/* ---------- leaving a motion: a drop flows out of how it was moving ---------- */
console.log('liquid avatar: leaving a motion');
{
  const R = L._util.radius;
  const snap = av => new Map(av.debug().map(s => [s.id, { x: s.cur[I.X], y: s.cur[I.Y], r: R(s.cur) }]));
  /* a drop's speed over frame k of h (from frame k - 1), at fps */
  const speed = (h, k, id, fps = 60) => { const a = h[k - 1] && h[k - 1].get(id), b = h[k] && h[k].get(id); return a && b ? Math.hypot(b.x - a.x, b.y - a.y) * fps : NaN; };
  /* Leaving Complete, a drop that was moving fast eases out of its speed: in no one frame does it shed more than 20%
     of its speed while it still has 60% of it (so a drop slowing to land is not counted). That is what the approved
     controller sheds leaving Complete at 1.0 s (for Idle, Speaking and Working); from these clocks, up to 10%. So too
     with another status first in the same frame: a change that replaces one none of whose steps has run is not cut
     short, and carries on as the one change would (it shed up to 36%). */
  let early = 0, earlyAt = '';
  for (const [c, to, first] of [[1.5, 'idle'], [6.25, 'idle'], [1.5, 'listening'], [6.25, 'listening'], [1.25, 'listening', 'thinking'], [6.25, 'listening', 'idle']]) {
    const av = L.createAvatar({ start: 'complete' }), h = [], n0 = Math.round(c * 60);
    for (let f = 0; f < n0 + 32; f++) { if (f === n0) { if (first) av.set(first); av.set(to); } av.tick(1 / 60); if (f >= n0 - 2) h.push(snap(av)); }
    for (const id of h[1].keys()) {
      const v0 = speed(h, 1, id);
      if (!(v0 > 0.8)) continue;
      for (let k = 2; k < h.length; k++) { const a = speed(h, k - 1, id), b = speed(h, k, id); if (a > 0.6 * v0 && (a - b) / a > early) { early = (a - b) / a; earlyAt = 'Complete at ' + c + ' s to ' + to + (first ? ' (with ' + first + ' first, in the same frame)' : ''); } }
    }
  }
  if (early > 0.2) fail('leaving', 'a drop leaving ' + earlyAt + ' shed ' + (100 * early).toFixed(0) + '% of its speed in one frame, where the approved controller sheds at most 20%');
  /* A drop leaves at the speed its mark had, not the speed the mark is about to have: Orb-weaving left just as a mark
     sets off (17/60 s) flings no drop. */
  let fling = 0;
  {
    const av = L.createAvatar({ start: 'idle' }), c = 17 / 60;
    av.jump('orb-weaving', c - 2 / 60);
    const h = [snap(av)]; av.tick(1 / 60); h.push(snap(av)); av.tick(1 / 60); h.push(snap(av)); av.set('idle'); av.tick(1 / 60); h.push(snap(av));
    for (const [id, d] of h[2]) {
      const a = h[1].get(id), b = h[3].get(id);
      if (d.r < 0.01 || !a || !b) continue;
      fling = Math.max(fling, Math.hypot((b.x - d.x) - (d.x - a.x), (b.y - d.y) - (d.y - a.y)) * 60);
    }
  }
  if (fling > 1) fail('leaving', 'Orb-weaving left at 17/60 s flings a drop: its speed jumps by ' + fling.toFixed(2) + ' fw/s');
  /* A one-shot cut short slows to a stop rather than stopping dead: Turn on cut by Off at 2.0 and 4.4 s, its moving
     drops (over 0.3 fw/s) lose at most half their speed in any of the first frames. */
  let halt = 0, haltAt = '';
  for (const c of [2.0, 4.4]) {
    const av = L.createAvatar({ start: 'idle' });
    av.jump('on', c - 2 / 60);
    const h = [snap(av)]; av.tick(1 / 60); h.push(snap(av)); av.tick(1 / 60); h.push(snap(av)); av.set('off');
    for (let n = 0; n < 4; n++) { av.tick(1 / 60); h.push(snap(av)); }
    for (const [id, d] of h[2]) {
      if (d.r < 0.01 || !(speed(h, 2, id) > 0.3)) continue;
      for (let k = 3; k < h.length; k++) { const a = speed(h, k - 1, id), b = speed(h, k, id); if (a > 0.3 && (a - b) / a > halt) { halt = (a - b) / a; haltAt = c + ' s'; } }
    }
  }
  if (halt > 0.5) fail('leaving', 'Turn on cut short at ' + haltAt + ': a drop lost ' + (100 * halt).toFixed(0) + '% of its speed in one frame');
  /* A change reads the old picture with the microphone's newest level, as it reads the next: Listening, with a mic whose
     level steps between frames, left for Complete at 30 fps; no drop's radius speed jumps across the change frame. */
  let mic = 0;
  for (const c of [1.25, 1.5]) {
    let T = 0, n = 0, head = 0; const H = 512, ts = new Float64Array(H), vs = new Float32Array(H), level = t => ((t * 4.3) % 1 < 0.55 ? 0.85 : 0.05);
    const av = L.createAvatar({ start: 'listening' }), h = [], n0 = Math.round(c * 30);
    av.mic = { active: true,
      sample() { const v = level(T); head = (head + 1) % H; ts[head] = T; vs[head] = v; n = Math.min(H, n + 1); return v; },
      at(ago) {
        if (!n) return 0;
        const t = ts[head] - ago; let i = head;
        for (let k = 1; k < n; k++) { const j = (i - 1 + H) % H; if (ts[j] <= t) return vs[j] + (vs[i] - vs[j]) * (t - ts[j]) / ((ts[i] - ts[j]) || 1); i = j; }
        return vs[i];
      },
      level: () => n ? vs[head] : 0 };
    for (let f = 0; f <= n0; f++) { if (f === n0) av.set('complete'); T = (f + 1) / 30; av.tick(1 / 30); h.push(snap(av)); }
    for (const [id, b] of h[n0 - 1]) {
      const a = h[n0 - 2].get(id), e = h[n0].get(id);
      if (b.r > 0.01 && a && e) mic = Math.max(mic, Math.abs((e.r - b.r) - (b.r - a.r)) * 30);
    }
  }
  if (mic > 0.25) fail('leaving', 'leaving Listening with a mic, a drop\'s radius speed jumps by ' + mic.toFixed(2) + ' fw/s: the old picture was read with the last frame\'s level');
  /* The dot going before Turn on eases in as every other move does: from Complete at 4.1 s, its shrink rate changes
     between frames by at most 0.03 of its size (a spring with no lag pulls its whole way at once); and Turn on
     starts with the dot all but gone (at most 0.001 of the frame still inked). */
  let jolt = 0, left = 1;
  {
    const av = L.createAvatar({ start: 'complete' });
    for (let f = 0; f < Math.round(4.1 * 60); f++) av.tick(1 / 60);
    av.set('on');
    const rs = [], going = [];
    for (let f = 0; f < 200; f++) {
      av.tick(1 / 60);
      const i = av.info(), ds = av.debug();
      if (i.state === 'on' && !i.transition) {
        const PX = 240, g = new Uint8Array(PX * PX);
        for (const s of ds) {
          const r = R(s.cur), x = s.cur[I.X], y = s.cur[I.Y];
          if (r > 1e-4) for (let j = Math.max(0, Math.floor((y - r + 0.5) * PX)); j <= Math.min(PX - 1, Math.ceil((y + r + 0.5) * PX)); j++) for (let k = Math.max(0, Math.floor((x - r + 0.5) * PX)); k <= Math.min(PX - 1, Math.ceil((x + r + 0.5) * PX)); k++) if (Math.hypot((k + 0.5) / PX - 0.5 - x, (j + 0.5) / PX - 0.5 - y) <= r) g[j * PX + k] = 1;
        }
        left = g.reduce((a, v) => a + v, 0) / (PX * PX);
        break;
      }
      rs.push(ds.reduce((m, s) => Math.max(m, R(s.cur)), 0)); going.push(ds.length > 0 && ds.every(s => s.dying));
    }
    const k0 = going.indexOf(true);
    if (k0 < 2) fail('leaving', 'the dot never went before Turn on');
    else for (let k = k0; k < rs.length; k++) jolt = Math.max(jolt, Math.abs((rs[k] - rs[k - 1]) - (rs[k - 1] - rs[k - 2])) / rs[k0]);
  }
  if (jolt > 0.03) fail('leaving', 'the dot going before Turn on sets off with a jolt: its shrink rate changes by ' + jolt.toFixed(3) + ' of its size in a frame');
  if (left > 0.001) fail('leaving', 'Turn on starts with ' + left.toFixed(4) + ' of the frame still inked by the dot');
  console.log('  leaving Complete a moving drop sheds at most ' + (100 * early).toFixed(0) + '% of its speed in a frame (the approved controller: 10% from 1.5 and 6.25 s, 20% from 1.0 s); no fling at Orb-weaving\'s 0.283 s (' + fling.toFixed(2) + ' fw/s);');
  console.log('  Turn on cut short at 2.0 and 4.4 s slows its drops, losing at most ' + (100 * halt).toFixed(0) + '% of their speed in a frame of the first four; a change reads the mic\'s newest level (' + mic.toFixed(2) + ' fw/s);');
  console.log('  the dot before Turn on eases out (' + jolt.toFixed(3) + ' of its size a frame) and leaves ' + left.toFixed(4) + ' of the frame inked as Turn on starts');
}
/* Leaving Complete's ring while it spins, for Listening or Thinking (at 1.25, 6.25 and 6.5 s, where the loop's seam
   shortens the carry, Thinking at 1.25 and 6.0 s),
   a drop goes most of its way on the approved controller's route (see carry), so the ring falls into the middle as
   the approved one does and no deeper: the drops' mean distance from the centre at its lowest is at most 0.01 of the
   frame below that of the approved controller's shapes. And its drops keep apart: drawn as discs, they are never in
   fewer than two clumps. (With the spring alone they fell up to 0.06 deeper, into one.) */
{
  const R = L._util.radius;
  /* the approved controller's shapes, from a 2-D context that records its paths: their mean distance from the
     centre at its lowest in the change */
  const approved = (to, c) => {
    let polys = [], poly = null;
    const rec = { beginPath() { polys = []; }, moveTo(x, y) { poly = [[x, y]]; polys.push(poly); }, lineTo(x, y) { if (poly) poly.push([x, y]); } };
    const ctx = new Proxy(rec, { get: (o, k) => k in o ? o[k] : () => {}, set: () => true });
    const api = A.create({ width: 400, height: 400, getContext: () => ctx }, { start: 'complete', gradient: false });
    for (let f = 0; f < Math.round(c * 60); f++) api.tick(1 / 60);
    api.set(to);
    let low = Infinity;
    for (let f = 0; f < 70; f++) {
      polys = []; api.tick(1 / 60);
      if (!api.info().transition) break;
      const d = polys.filter(p => p.length > 8).map(p => Math.hypot(p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length));
      low = Math.min(low, d.reduce((a, v) => a + v, 0) / d.length);
    }
    return low;
  };
  /* how many clumps the drops make, drawn as discs (two that overlap are one) */
  const clumps = ds => {
    const up = ds.map((_, i) => i), top = i => up[i] === i ? i : (up[i] = top(up[i]));
    for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++)
      if (Math.hypot(ds[i].cur[I.X] - ds[j].cur[I.X], ds[i].cur[I.Y] - ds[j].cur[I.Y]) < R(ds[i].cur) + R(ds[j].cur)) up[top(i)] = top(j);
    return new Set(ds.map((_, i) => top(i))).size;
  };
  let deeper = -Infinity, deeperAt = '', fewest = Infinity, fewestAt = '';
  for (const [to, c] of [['listening', 1.25], ['listening', 6.25], ['listening', 6.5], ['thinking', 1.25], ['thinking', 6]]) {
    const av = L.createAvatar({ start: 'complete' });
    for (let f = 0; f < Math.round(c * 60); f++) av.tick(1 / 60);
    av.set(to);
    let low = Infinity;
    for (let f = 0; f < 70; f++) {
      av.tick(1 / 60);
      const ds = av.debug().filter(s => s.kind === 'main' && !s.dying && R(s.cur) > 1e-3), n = clumps(ds);
      low = Math.min(low, ds.reduce((a, s) => a + Math.hypot(s.cur[I.X], s.cur[I.Y]), 0) / ds.length);
      if (n < fewest) { fewest = n; fewestAt = c + ' s for ' + to; }
    }
    const d = approved(to, c) - low;
    if (d > deeper) { deeper = d; deeperAt = c + ' s for ' + to; }
  }
  if (deeper > 0.01) fail('leaving', 'leaving Complete at ' + deeperAt + ' its ring falls ' + deeper.toFixed(3) + ' of the frame deeper than the approved controller\'s');
  if (fewest < 2) fail('leaving', 'leaving Complete at ' + fewestAt + ' its ring\'s drops meet in one clump');
  console.log('  leaving Complete\'s spinning ring its drops keep apart (' + fewest + (fewest === 1 ? ' clump' : ' clumps') + ' at the fewest) and fall at most ' + Math.max(0, deeper).toFixed(3) + ' deeper than the approved\'s');
}
/* A change that cuts another short starts from the picture as it is, as the approved controller's starts from its
   frozen picture, and carries no old motion on. Orb-weaving and Orb-solving left at 0.37 of their loops for Turn on
   and for Idle, cut by Complete and by Off after 0.05 s; Complete left at 1.25 s for Listening, cut by Thinking after
   0.12 s; and Listening left at 0.37 of its loop for Complete, cut by Thinking after 0.2 s. Once every drop has set
   off (from 0.4 s on), each drop on a mark aims exactly at a mark of the state shown, at its clock. */
{
  let far = 0, farAt = '';
  for (const [x, y, z, d] of [['orb-weaving', 'on', 'complete', 0.05], ['orb-solving', 'idle', 'off', 0.05], ['complete', 'listening', 'thinking', 0.12], ['listening', 'complete', 'thinking', 0.2]]) {
    const av = L.createAvatar({ start: 'idle' }), c = x === 'complete' ? 1.25 : 0.37 * A.byId(x).len;
    av.jump(x, c - 2 / 60); av.tick(1 / 60); av.tick(1 / 60);
    av.set(y);
    for (let f = 0; f < Math.round(d * 60); f++) av.tick(1 / 60);
    av.set(z);
    for (let f = 1; f <= 48; f++) {
      av.tick(1 / 60);
      const i = av.info();
      if (!i.transition) break;
      if (f < 24) continue;
      const ms = L.marksAt(A.byId(i.state), i.clock).main;
      for (const s of av.debug()) if (s.kind === 'main' && s.k === 'mark' && !s.dying) {
        const ax = s.cur[I.X] - s.off[I.X], ay = s.cur[I.Y] - s.off[I.Y];
        const e = Math.min(...ms.map(m => Math.hypot(m.d[I.X] - ax, m.d[I.Y] - ay)));
        if (e > far) { far = e; farAt = x + ', ' + y + ' and ' + z; }
      }
    }
  }
  if (far > 1e-9) fail('leaving', 'a change that cuts another short carries old motion on (' + farAt + '): a drop aims ' + far.toFixed(4) + ' of the frame off its mark');
  console.log('  a change that cuts another short carries nothing: each drop aims at its mark (within ' + far.toExponential(0) + ' of the frame)');
}
/* Two statuses in the same frame play as the second alone, exactly: the first is never set up (see set). Leaving
   Complete (at 1.25 and 6.25 s) with Thinking, Idle, Turn on or an orb state (which goes through the dot) first;
   after a change cut short (Complete left for Thinking, and 0.3 s on, Idle and Listening in one frame); and one that
   goes back to the picture showing (Listening, then Orb-searching and Listening) changes nothing. Through the agent
   too: Listening with a search task, the conversation ended and begun again in one frame (the agent tells of
   Orb-searching, then Listening), changes nothing; and Idle that the agent times out of Complete, with Listening sent
   straight after the frame it came in, plays as Listening alone. Every number the shader is given, and the light,
   are compared frame by frame for two seconds. */
{
  const frameOf = av => { const fr = av.frame, g = fr.light; return [fr.n, ...fr.buf.subarray(0, 16 * fr.n), fr.gClock, g.rim, g.rimW, g.hue, g.flow, g.warp, g.sheen, ...g.lights.flatMap(o => [o.a, o.d, o.s, o.al])]; };
  const film = (av, n) => { const out = []; for (let f = 0; f < n; f++) { av.tick(1 / 60); out.push(frameOf(av)); } return out; };
  const apart = (P, Q) => P.reduce((m, a, k) => { const b = Q[k]; if (a.length !== b.length) return Infinity; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m; }, 0);
  let worst = 0; const bad = [];
  const note = (d, what) => { if (!(d <= 1e-9)) bad.push(what + ' (' + d + ')'); else worst = Math.max(worst, d); };
  for (const [c, first, to] of [[1.25, 'thinking', 'listening'], [6.25, 'idle', 'listening'], [1.25, 'orb-weaving', 'listening'], [6.25, 'orb-solving', 'thinking'], [1.25, 'on', 'orb-weaving'], [1.25, 'idle', 'orb-solving']]) {
    const two = L.createAvatar({ start: 'complete' }), one = L.createAvatar({ start: 'complete' }), n0 = Math.round(c * 60);
    for (let f = 0; f < n0; f++) { two.tick(1 / 60); one.tick(1 / 60); }
    two.set(first); two.set(to); one.set(to);
    note(apart(film(two, 120), film(one, 120)), 'Complete at ' + c + ' s, ' + first + ' then ' + to);
  }
  {
    const two = L.createAvatar({ start: 'complete' }), one = L.createAvatar({ start: 'complete' });
    for (const av of [two, one]) { for (let f = 0; f < 75; f++) av.tick(1 / 60); av.set('thinking'); for (let f = 0; f < 18; f++) av.tick(1 / 60); }
    two.set('idle'); two.set('listening'); one.set('listening');
    note(apart(film(two, 120), film(one, 120)), 'Complete left for Thinking, cut 0.3 s on by Idle then Listening');
  }
  {
    const two = L.createAvatar({ start: 'listening' }), one = L.createAvatar({ start: 'listening' });
    for (const av of [two, one]) for (let f = 0; f < 75; f++) av.tick(1 / 60);
    const said = [two.set('orb-searching'), two.set('listening')];
    note(apart(film(two, 120), film(one, 120)) + (said.every(Boolean) ? 0 : Infinity), 'Listening, then Orb-searching and Listening (set() said ' + said.join(', ') + ')');
  }
  {
    const mk = () => {
      const ag = L.createAgent({}), av = L.createAvatar({ agent: ag });
      for (let f = 0; f < 60; f++) av.tick(1 / 60);
      ag.update({ conversation: 'listening', tasks: [{ kind: 'search', label: 'a' }] });
      for (let k = 0; k < 5000 && !(av.info().state === 'listening' && !av.info().transition && av.info().t >= 1.25 - 1e-9); k++) av.tick(1 / 60);
      return { ag, av };
    };
    const two = mk(), one = mk(), told = [];
    two.ag.on('state', () => told.push(two.ag.state));
    two.ag.update({ conversation: null }); two.ag.update({ conversation: 'listening' });
    note(apart(film(two.av, 120), film(one.av, 120)) + (told.join() === 'orb-searching,listening' ? 0 : Infinity), 'through the agent, Listening with a search task, the conversation ended and begun again in one frame (the agent told of ' + told.join(', ') + ')');
    two.av.detach(); one.av.detach();
  }
  for (const hold of [5.6, 6.2, 6.6]) {
    /* the agent times Idle in some frame; the same avatar with no agent is sent Complete as it was, and then, after
       that frame, Listening alone */
    const ag = L.createAgent({ completeHold: hold }), two = L.createAvatar({ agent: ag }), one = L.createAvatar({ start: 'idle' });
    for (let f = 0; f < 120; f++) { two.tick(1 / 60); one.tick(1 / 60); }
    ag.done('x'); one.set('complete');
    let k = 0;
    for (; k < 20 * 60 && two.info().state !== 'idle'; k++) { two.tick(1 / 60); one.tick(1 / 60); }
    ag.update({ conversation: 'listening' }); one.set('listening');
    note(apart(film(two, 120), film(one, 120)) + (k < 20 * 60 ? 0 : Infinity), 'Idle the agent timed out of Complete (a hold of ' + hold + ' s), with Listening sent straight after');
    two.detach();
  }
  if (bad.length) fail('leaving', 'two statuses in the same frame did not play as the second alone: ' + bad.join('; '));
  console.log('  two statuses in the same frame play as the second alone (within ' + worst.toExponential(0) + '), through the dot, after a cut and through the agent');
}
/* A drop's look (its goo and stretch) reads how fast it runs, a carry's share of its way included (see carry), and
   that is the same at any frame rate: leaving Complete's ring at 7.0 s for Listening, what the shader is given for
   each drop agrees at 30, 60, 120 and 240 fps, at the times they share (every 1/30 s for a second), to the float's
   own precision (its stretch differed by up to 0.01 when the share's speed was read from frame to frame, and which
   way it stretched followed its target's speed over the last frame), with either preset. All its numbers are
   compared as the shader is given them, but for its bound, which follows from the rest. */
for (const preset of ['approved', 'liquid']) {
  const RATES = [30, 60, 120, 240], seen = {};
  for (const fps of RATES) {
    const av = L.createAvatar({ start: 'complete', liquid: preset });
    for (let f = 0; f < Math.round(7 * fps); f++) av.tick(1 / fps);
    av.set('listening');
    seen[fps] = [];
    for (let f = 1; f <= fps; f++) {
      const fr = av.tick(1 / fps);
      if ((f * 30) % fps) continue;
      const ds = [];
      for (let i = 0; i < fr.n; i++) {
        ds.push(Array.from(fr.buf.subarray(16 * i, 16 * i + 15)));
      }
      seen[fps].push(ds.sort((p, q) => p[0] - q[0] || p[1] - q[1]));
    }
  }
  let apart = 0;
  for (const fps of RATES) seen[fps].forEach((ds, k) => {
    const ref = seen[60][k];
    if (ds.length !== ref.length) apart = Infinity;
    else ds.forEach((d, i) => d.forEach((v, j) => { apart = Math.max(apart, Math.abs(v - ref[i][j]) / Math.max(1, Math.abs(ref[i][j]))); }));
  });
  if (!(apart < 1e-5)) fail('leaving', 'leaving Complete at 7.0 s for Listening (' + preset + '), the drops the shader is given differ by ' + apart.toExponential(1) + ' between 30, 60, 120 and 240 fps');
  console.log('  leaving Complete at 7.0 s (' + preset + '), the drops the shader is given agree at 30, 60, 120 and 240 fps (within ' + apart.toExponential(0) + ')');
}
/* The share of its way a carry takes (see carry) moves as its closed form says, and that is the speed a drop's look
   reads: leaving Complete at 1.25 and 7.0 s for Listening, stepped at 960 fps, the share's speed agrees with how fast
   the share itself changes from step to step (a central difference; a leap of the new mark carries the share with it
   and is left out) to within 0.02 of the frame a second. */
{
  let worst = 0, at = '', most = 0;
  for (const c of [1.25, 7.0]) {
    const av = L.createAvatar({ start: 'complete' }), H = 1 / 960;
    for (let f = 0; f < Math.round(c * 60); f++) av.tick(1 / 60);
    av.set('listening');
    let prev = null, prev2 = null;
    for (let f = 0; f < 800; f++) {
      av.tick(H);
      const m = new Map(av.debug().filter(s => s.cy).map(s => [s.id, s.cy]));
      if (prev2) for (const [id, cy] of prev) {
        const p = prev2.get(id), q = m.get(id);
        if (!p || !q) continue;
        for (const i of [I.X, I.Y]) { const fd = (q.h[i] - p.h[i]) / (2 * H); most = Math.max(most, Math.abs(cy.v[i])); if (Math.abs(fd) <= 12 && Math.abs(fd - cy.v[i]) > worst) { worst = Math.abs(fd - cy.v[i]); at = c + ' s, step ' + f; } }
      }
      prev2 = prev; prev = m;
    }
  }
  if (!(worst <= 0.02 && most > 0.1)) fail('leaving', 'leaving Complete for Listening (at ' + at + '), a carry\'s share moves at a speed ' + worst.toFixed(3) + ' of the frame a second off what its closed form gives (its fastest ' + most.toFixed(2) + ')');
  console.log('  leaving Complete for Listening, a carry\'s share moves as its closed form says (within ' + worst.toExponential(0) + ' of the frame a second)');
}
/* Which way a drop runs long, and how its stretch turns (see compose). Over the 196 changes the motion review tried
   (leaving Complete at every quarter second of its loop for Listening, Thinking, Idle, Speaking and Working, Thinking
   at every second for Listening, Complete and Idle, and Turn on at five points for Complete, Listening, Thinking and
   Idle), for 1.5 s, with either preset:
     - at 60 fps, no stretched drop (its outline 8% or more longer than wide) turns its outline 30 degrees or more in a
       frame while it moves less far than its outline swings (67 frames of 17 changes did when its axis was read from
       frame to frame, and 15 of 6 where it went a little way round a tight bend at full stretch);
     - its stretch alone (the drawn frame against the drop's own) runs the way the drop goes on screen at that moment,
       at 960 fps (every other change): within a degree on average, weighted by the stretch, 5 degrees at the 99th
       percentile and 15 at most, where it is stretched 2% or more and moves 0.05 of the frame a second or more (it was
       off by 11 degrees on average, and by up to 90, when the old motion a carry takes a drop along was left out);
     - its stretch steps as a change begins (at 960 fps) by no more than three times the most it moves in a tick over
       the next 30, and 0.002 (with the liquid preset, it stepped by up to 0.044 when the cues a drop carries on from
       were read with its old target). */
{
  const own = d => { const c = Math.cos(d[I.TH]), s = Math.sin(d[I.TH]); return [c * d[I.SX], c * d[I.SH] - s * d[I.SY], s * d[I.SX], s * d[I.SH] + c * d[I.SY]]; };
  const frameOf = b => { const a = b[4], c = b[5], d = b[6], e = b[7], det = a * e - c * d; return [e / det, -c / det, -d / det, a / det]; };   // the drawn frame, from its inverse
  const mul = (P, Q) => [P[0] * Q[0] + P[1] * Q[2], P[0] * Q[1] + P[1] * Q[3], P[2] * Q[0] + P[3] * Q[2], P[2] * Q[1] + P[3] * Q[3]];
  const inv = P => { const det = P[0] * P[3] - P[1] * P[2]; return [P[3] / det, -P[1] / det, -P[2] / det, P[0] / det]; };
  /* the stretch alone, S = the drawn frame times the drop's own inverted (a uu' + vv'/a): its axis, and a - 1 */
  const stretchOf = (b, d) => { const S = mul(frameOf(b), inv(own(d))), T = S[0] + S[3], D = Math.hypot(S[0] - S[3], S[1] + S[2]); return { th: 0.5 * Math.atan2(S[1] + S[2], S[0] - S[3]), s: (T + D) / 2 - 1 }; };
  /* the outline: its long axis and its half-lengths along it and across */
  const outline = M => { const p = M[0] * M[0] + M[1] * M[1], q = M[0] * M[2] + M[1] * M[3], r = M[2] * M[2] + M[3] * M[3], T = p + r, D = Math.sqrt(Math.max(0, (p - r) ** 2 + 4 * q * q)); return { th: 0.5 * Math.atan2(2 * q, p - r), a: Math.sqrt((T + D) / 2), b: Math.sqrt(Math.max(0, (T - D) / 2)) }; };
  const turn = (x, y) => { let t = Math.abs(x - y) % Math.PI; return t > Math.PI / 2 ? Math.PI - t : t; };
  const CH = [];
  for (let c = 0.5; c <= 7.25 + 1e-9; c += 0.25) for (const to of ['listening', 'thinking', 'idle', 'speaking', 'working']) CH.push(['complete', c, to]);
  for (let c = 0.5; c <= 11.5; c += 1) for (const to of ['listening', 'complete', 'idle']) CH.push(['thinking', c, to]);
  for (const c of [1, 2, 3, 4.3, 5.5]) for (const to of ['complete', 'listening', 'thinking', 'idle']) CH.push(['on', c, to]);
  /* each main drop's numbers as the shader is given them (a copy: the buffer is the next frame's too) */
  const mains = fr => { const m = new Map(); for (let i = 0; i < fr.n; i++) if (fr.raw[i].kind === 'main') m.set(fr.raw[i].d, Array.from(fr.buf.subarray(16 * i, 16 * i + 16))); return m; };
  for (const preset of ['approved', 'liquid']) {
    let tw = 0, twIn = new Set(), twAt = '';
    for (const [from, c, to] of CH) {
      const av = L.createAvatar({ start: from, liquid: preset }); av.jump(from, c); av.set(to);
      let prev = new Map();
      for (let f = 1; f <= 90; f++) {
        const now = new Map();
        for (const [d, b] of mains(av.tick(1 / 60))) {
          const o = outline(frameOf(b)), r = Math.max(b[8], b[9]), e = { o, s: o.a / Math.max(o.b, 1e-9) - 1, x: b[0], y: b[1] }, p = prev.get(d);
          now.set(d, e);
          if (!p || r < 0.01) continue;
          const t = turn(o.th, p.o.th), move = Math.hypot(e.x - p.x, e.y - p.y), swing = r * Math.min(o.a - o.b, p.o.a - p.o.b) * Math.sin(t);
          if (Math.min(e.s, p.s) >= 0.08 && t >= Math.PI / 6 && swing > move) { tw++; twIn.add(from + '@' + c + '->' + to); twAt = twAt || from + '@' + c + ' s for ' + to + ', frame ' + f; }
        }
        prev = now;
      }
    }
    const H = 1 / 960, off = []; let wS = 0, wA = 0, most = 0, mostAt = '', step = 0, stepAt = '';
    CH.forEach(([from, c, to], ci) => {
      const av = L.createAvatar({ start: from, liquid: preset }); av.jump(from, c);
      const sOf = m => { const o = new Map(); for (const [d, b] of m) o.set(d, stretchOf(b, d)); return o; };
      const most1 = (P, Q) => { let w = 0; for (const [d, a] of P) { const b = Q.get(d); if (b) w = Math.max(w, Math.abs(Math.max(0, b.s) - Math.max(0, a.s))); } return w; };
      let before = sOf(mains(av.tick(H)));
      av.set(to);
      let m1 = mains(av.tick(H)), s1 = sOf(m1);
      const at0 = most1(before, s1);
      let next = 0, m2 = null, s2 = null;
      const ticks = ci % 2 ? 31 : 90 * 16 + 1;
      for (let k = 2; k <= ticks; k++) {
        const m = mains(av.tick(H)), s = k <= 31 || k % 16 === 0 || k % 16 === 1 ? sOf(m) : null;
        if (k <= 31) next = Math.max(next, most1(s1, s));
        /* the stretch at tick k - 1 against the drop's velocity there, from ticks k - 2 and k (each 1/60 s) */
        if (k % 16 === 1 && m2 && s1) for (const [d, st] of s1) {
          const A = m2.get(d), B = m.get(d);
          if (!A || !B || st.s < 0.02) continue;
          const vx = (B[0] - A[0]) / (2 * H), vy = (B[1] - A[1]) / (2 * H);
          if (Math.hypot(vx, vy) < 0.05) continue;
          const o = turn(st.th, Math.atan2(vy, vx)) * 180 / Math.PI;
          off.push(o); wS += st.s; wA += st.s * o;
          if (o > most) { most = o; mostAt = from + '@' + c + ' s for ' + to + ', ' + ((k - 1) * H).toFixed(3) + ' s in'; }
        }
        m2 = m1; m1 = m; s1 = s;
      }
      const over = at0 - (3 * next + 0.002);
      if (over > step) { step = over; stepAt = from + '@' + c + ' s for ' + to + ' (by ' + at0.toFixed(4) + ', then ' + next.toFixed(4) + ' a tick at most)'; }
    });
    off.sort((p, q) => p - q);
    const mean = wA / wS, p99 = off[Math.floor(0.99 * off.length)];
    if (tw) fail('stretch', preset + ': ' + tw + ' frames in ' + twIn.size + ' changes turn a stretched drop\'s outline 30 degrees or more as it barely moves (first ' + twAt + ')');
    if (!(off.length > 1000 && mean <= 1 && p99 <= 5 && most <= 15)) fail('stretch', preset + ': a drop runs long off the way it goes, by ' + mean.toFixed(2) + ' degrees on average, ' + (p99 || 0).toFixed(1) + ' at the 99th percentile and ' + most.toFixed(1) + ' at most (' + mostAt + '), over ' + off.length + ' reads');
    if (step > 0) fail('stretch', preset + ': a drop\'s stretch steps as a change begins, at ' + stepAt);
    console.log('  the stretch (' + preset + '): no drop turns it about as it barely moves; it runs within ' + mean.toFixed(2) + ' degrees of the way a drop goes on average, ' + p99.toFixed(1) + ' at the 99th percentile, ' + most.toFixed(1) + ' at most; it does not step as a change begins');
  }
}
/* Near Complete's loop seam the carry is cut short (it ends before the seam), and so, in proportion, is the share of
   its way a drop takes on the approved route, so the drops are not hurried into their marks and braked hard there:
   leaving Complete at 6.825, 7.0 and 7.1 s for Listening, no drop on the screen brakes harder than 9.5 of the frame a
   second each second (with the whole share, however short the carry, it braked at up to 11; elsewhere in the loop
   it brakes at up to 7.6 for Listening, leaving at about 5.5 s, and 8.2 a frame before 6.825 s; 7.5 for Thinking). */
{
  const R = L._util.radius, snap = av => new Map(av.debug().map(s => [s.id, { x: s.cur[I.X], y: s.cur[I.Y], r: R(s.cur) }]));
  let hard = 0, hardAt = '';
  for (const c of [6.825, 7.0, 7.1]) {
    const av = L.createAvatar({ start: 'complete' }), h = [], n0 = Math.round(c * 60);
    for (let f = 0; f < n0 + 61; f++) { if (f === n0) av.set('listening'); av.tick(1 / 60); if (f >= n0 - 1) h.push(snap(av)); }
    for (const id of h[h.length - 1].keys()) {
      /* each frame's speed, but for a leap (a step of more than 0.05 of the frame) or a drop too small to see */
      const V = h.map((m, k) => { const p = m.get(id), q = k && h[k - 1].get(id), d = p && q ? Math.hypot(p.x - q.x, p.y - q.y) : NaN; return d <= 0.05 && p.r >= 0.005 && q.r >= 0.005 ? d * 60 : NaN; });
      for (let k = 2; k < V.length; k++) if ((V[k - 1] - V[k]) * 60 > hard) { hard = (V[k - 1] - V[k]) * 60; hardAt = c + ' s, frame +' + (k - 1); }
    }
  }
  if (!(hard <= 9.5)) fail('leaving', 'leaving Complete near its loop\'s seam (at ' + hardAt + ') for Listening, a drop braked at ' + hard.toFixed(1) + ' of the frame a second each second, over 9.5');
  console.log('  leaving Complete near its loop\'s seam (6.825, 7.0 and 7.1 s) for Listening, a drop brakes at most ' + hard.toFixed(1) + ' of the frame a second each second (at ' + hardAt + ')');
}
/* ---------- handing over: the light, its slots, and Complete's tick ---------- */
console.log('liquid avatar: hand-over check');
{
  /* the light hands over without dimming between two states: the old light goes as the new one comes in, never
     faster. Its amount (rim, lights, blooms) may pass below where it ends only by a state's own light. */
  const amount = g => (g.rim || 0) + (g.lights || []).reduce((a, o) => a + (o.al || 0), 0) + (g.blooms || []).reduce((a, o) => a + (o.al || 0), 0);
  let worst = 0, at = '';
  /* (the one-shots added are left 1 s into them, before they hand over to Idle by themselves) */
  for (const [from, to, at = 4.1] of [['complete', 'idle'], ['complete', 'orb-solving'], ['complete', 'recording'], ['complete', 'listening'], ['listening', 'idle'], ['thinking', 'idle'], ['orb-weaving', 'idle'], ['working', 'idle'],
    ['complete', 'pending'], ['complete', 'scheduling'], ['pending', 'idle'], ['night', 'idle'], ['idle', 'night'], ['adrift', 'found'], ['adrift', 'idle'], ['scheduling', 'idle'],
    ['found', 'idle', 1], ['stumble', 'working', 1], ['hop', 'idle', 1], ['working', 'stumble'], ['idle', 'hop']]) {
    const av = L.createAvatar({ start: from });
    for (let i = 0; i < Math.round(at * 60); i++) av.tick(1 / 60);
    const before = amount(av.frame.light); let low = Infinity;
    av.set(to);
    for (let i = 0; i < 90; i++) { av.tick(1 / 60); low = Math.min(low, amount(av.frame.light)); }
    const B = A.byId(to), ends = Math.min(before, amount(A.gradientAt(B, 0)), amount(A.gradientAt(B, 1.5)));
    if (ends - low > worst) { worst = ends - low; at = from + ' → ' + to; }
  }
  if (worst > 0.15) fail('light', 'the screen dims by ' + worst.toFixed(2) + ' between ' + at + ', below both lights it passes between');
  /* Complete's tick pours into a dot that forms in its middle, not at its far tip */
  let far = 0;
  for (const [t, to] of [[L.SEEN.complete, 'idle'], [3.0, 'recording'], [L.SEEN.complete, 'orb-solving'], [L.SEEN.complete, 'pending'], [L.SEEN.complete, 'scheduling']]) {
    const av = L.createAvatar({ start: 'complete' });
    for (let i = 0; i < Math.round(t * 60); i++) av.tick(1 / 60);
    av.set(to);
    for (let i = 0; i < 30; i++) { av.tick(1 / 60); for (const s of av.debug()) if (s.kind === 'main' && L._util.radius(s.cur) > 0.06) far = Math.max(far, Math.hypot(s.cur[I.X], s.cur[I.Y])); }
  }
  if (far > 0.12) fail('complete', 'its tick gathered into a dot ' + far.toFixed(3) + ' from the centre, not at its middle');
  /* every light the screen holds has a slot in the shader, or the weakest would drop out in a frame: through every
     change between two states (left at three points of its loop), and an agent whose status changes every 0.15-1.2 s */
  const slots = +((/uniform\s+vec4\s+uL\[(\d+)\]/.exec(A.LIQUID_FS) || [])[1] || 0);
  const need = av => A.lightSlots((av.frame.light && av.frame.light.lights) || [], Infinity).length;
  let most = 0, mostAt = '';
  for (const a of ids) for (const b of ids) {
    if (a === b || a === 'off' || b === 'on') continue;
    for (const at of [2, 5, 9.9]) {
      const av = L.createAvatar({ start: a });
      for (let i = 0; i < Math.round(at * 60); i++) av.tick(1 / 60);
      av.set(b);
      for (let i = 0; i < 180; i++) { av.tick(1 / 60); const n = need(av); if (n > most) { most = n; mostAt = a + ' → ' + b; } }
    }
  }
  {
    const KINDS = ['act', 'search', 'transcribe', 'schedule', 'remember', 'long'], pick = arr => arr[Math.floor(rnd() * arr.length)];
    const ag = L.createAgent({ status: { power: 'on' } }), av = L.createAvatar({ agent: ag });
    const moves = [() => ag.update({ conversation: pick([null, 'listening', 'thinking', 'speaking']) }), () => ag.update({ recording: rnd() < 0.5 }),
      () => ag.update({ attention: rnd() < 0.5 ? { label: 'x' } : null }), () => ag.done(),
      () => ag.update({ tasks: Array.from({ length: Math.floor(rnd() * 3) }, () => ({ kind: pick(KINDS), label: 'k' + Math.floor(rnd() * 9) })) }),
      () => pick([() => ag.update({ pending: Math.floor(rnd() * 7) }), () => ag.update({ night: rnd() < 0.5 }), () => ag.update({ reach: rnd() < 0.5 ? 'lost' : null }), () => ag.failed(), () => ag.hop('acknowledged')])()];
    for (let t = 0, next = 1; t < 120; t += 1 / 60) {
      if (t >= next) { pick(moves)(); next = t + 0.15 + rnd() * 1.05; }
      av.tick(1 / 60); const n = need(av); if (n > most) { most = n; mostAt = 'a busy agent'; }
    }
  }
  if (!slots || most > slots) fail('light', most + ' lights at once (' + mostAt + '), for ' + slots + ' slots in the shader');
  /* the liquid avatar gives the shader as many lights as its uL takes, through packLights (the strongest first, each
     as x, y, size and strength, 0 after them), and its GL upload sends that buffer. The test frame (Recording into
     Working, 0.55 s in) holds more than 12, so an upload cut short would show. */
  {
    const src = fs.readFileSync(path.join(here, 'liquid-avatar.js'), 'utf8');
    if (L.LIGHTS !== slots) fail('light', 'liquid-avatar.js gives the shader ' + L.LIGHTS + ' lights, and its uL takes ' + slots);
    if (!/uniform4fv\(UL\.uL,\s*packLights\(/.test(src)) fail('light', 'the GL upload of the lights does not send packLights\' buffer');
    const av = L.createAvatar({ start: 'recording' });
    for (let i = 0; i < Math.round(9.9 * 60); i++) av.tick(1 / 60);
    av.set('working'); for (let i = 0; i < 33; i++) av.tick(1 / 60);
    const ls = A.lightSlots(av.frame.light.lights, Infinity);
    let buf = null;
    try { buf = L.packLights(av.frame.light.lights); } catch (e) { fail('light', 'packLights threw: ' + e.message); }
    if (ls.length <= 12) fail('light', 'the test frame holds only ' + ls.length + ' lights');
    if (buf) {
      let bad = buf.length === 4 * slots ? -1 : 0;
      for (let i = 0; i < slots && bad < 0; i++) {
        const o = ls[i], b = buf.subarray(4 * i, 4 * i + 4);
        const ok = o ? Math.abs(b[0] - o.d * Math.cos(o.a)) < 1e-5 && Math.abs(b[1] - o.d * Math.sin(o.a)) < 1e-5 && Math.abs(b[2] - o.s) < 1e-5 && Math.abs(b[3] - o.al) < 1e-5 : b.every(x => x === 0);
        if (!ok) bad = i;
      }
      if (bad >= 0) fail('light', 'packLights does not hold the ' + Math.min(ls.length, slots) + ' strongest of ' + ls.length + ' lights in ' + slots + ' slots (slot ' + bad + ', buffer of ' + buf.length + ')');
    }
  }
  /* changes that keep cutting each other short do not pile up lights without end: what has all but gone is let go.
     A minute of set() every 0.05-0.3 s, and every 0.15-1.2 s; the lights it holds then can pass the shader's, and the
     faintest are left out (see the README) */
  let pile = 0, pileJoined = [0, 0];
  for (const [k, lo, span] of [[0, 0.05, 0.25], [1, 0.15, 1.05]]) {
    let sd = 11 + k; const r2 = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const calm = ids.filter(id => id !== 'on' && id !== 'off'), av = L.createAvatar({ start: 'idle' });
    for (let t = 0, next = 0; t < 60; t += 1 / 60) {
      if (t >= next) { av.set(calm[Math.floor(r2() * calm.length)]); next = t + lo + r2() * span; }
      av.tick(1 / 60);
      pile = Math.max(pile, av.frame.light.lights.length); pileJoined[k] = Math.max(pileJoined[k], need(av));
    }
  }
  if (pile > 64) fail('light', 'set() calls that keep cutting each other short piled up ' + pile + ' lights in a minute');
  /* within each state the light moves on smoothly: over one loop and a second past its seam into the next (a one-shot,
     all of it; a loop over 30 s, its first 30 s and a second either side of its seam) at 60 fps, no frame's change in
     the rim, the hue, the flow, the sheen, the lights' strength in all, or where round the rim the lights sit (their
     strength in 36 sectors, so a light that jumps along the rim shows) is a step, over 0.01 and over 4 times the
     larger of the changes in the frames either side. A motion's light is read from its picture, so a motion that
     lists its marks in a new order from one frame to the next (Scheduling's trades once did) reads as marks leaping
     across the ring, and its light flashes; and a light that does not end its loop as it began steps at the seam
     (Night's breath and Complete's two lights once did). A loop is read a frame further either side, so each change
     in it is judged against both its neighbours (its first is judged at its seam); a one-shot's first and last change
     against the one neighbour each has. */
  let steps = 0, stepAt = '', calmest = 0;
  const SECTORS = 36, sectors = ls => {
    const h = new Array(SECTORS).fill(0);
    for (const o of ls) {
      const al = +o.al || 0, f = ((+o.a / (2 * Math.PI) * SECTORS) % SECTORS + SECTORS) % SECTORS;
      if (!(al > 0) || !isFinite(f)) continue;
      const j = Math.floor(f) % SECTORS, u = f - Math.floor(f); h[j] += al * (1 - u); h[(j + 1) % SECTORS] += al * u;
    }
    return h;
  };
  const CH = ['rim', 'hue', 'flow', 'sheen', 'lights', 'where the lights sit'];
  for (const st of A.STATES) {
    const pad = st.once ? 0 : 1;
    for (const [t0, t1] of st.once ? [[0, Math.min(st.len, 30)]] : st.len <= 30 ? [[0, st.len + 1]] : [[0, 30], [st.len - 1, st.len + 1]]) {
      const i0 = Math.round(t0 * 60) - pad, seq = [];
      for (let i = i0; i <= Math.round(t1 * 60) + pad; i++) {
        const g = A.gradientAt(st, i / 60), ls = g.lights || [];
        seq.push([+g.rim || 0, +g.hue || 0, +g.flow || 0, +g.sheen || 0, ls.reduce((a, o) => a + (+o.al || 0), 0), sectors(ls)]);
      }
      for (let k = 0; k < CH.length; k++) {
        const d = seq.slice(1).map((x, i) => k < 5 ? Math.abs(x[k] - seq[i][k]) : x[k].reduce((a, v, j) => a + Math.abs(v - seq[i][k][j]), 0));
        for (let i = pad; i < d.length - pad; i++) {
          const side = Math.max(i > 0 ? d[i - 1] : 0, i + 1 < d.length ? d[i + 1] : 0);
          if (d[i] > 0.01 && d[i] > 4 * side) { steps++; if (!stepAt) stepAt = st.id + ' ' + CH[k] + ' ' + d[i].toFixed(3) + ' at ' + ((i0 + i + 1) / 60).toFixed(2) + ' s'; }
          else calmest = Math.max(calmest, d[i] > 0.01 ? d[i] / Math.max(side, 1e-9) : 0);
        }
      }
    }
  }
  if (steps) fail('light', 'a state\'s light steps in a frame ' + steps + ' times, first ' + stepAt);
  else console.log('  ' + 'within each of the ' + A.STATES.length + ' states the light never steps in a frame (rim, hue, flow, sheen, and the lights\' strength and place at 60 fps over a loop and across its seam; the sharpest change is ' + calmest.toFixed(1) + 'x the frames beside it);');
  console.log('  ' + 'the light dims at most ' + worst.toFixed(2) + ' below both ends of a change; Complete\'s dot forms within ' + far.toFixed(3) + ' of the centre;');
  console.log('  ' + 'it holds at most ' + most + ' lights (' + mostAt + ') for the shader\'s ' + slots + ', and uploads them through packLights;');
  console.log('  ' + 'set() every 0.15-1.2 s holds up to ' + pileJoined[1] + ', every 0.05-0.3 s up to ' + pileJoined[0] + ' (' + pile + ' before joining) in a minute;');
  /* a motion's own light (grad) holding a light, a bloom or a wave whose numbers are not numbers, or whose size is not
     above 0 (or an entry that is none at all, or one with a number of a million or more, the cut-off numOk keeps well
     inside the shader's floats), loses only that one: through a change into the state and out of it, the liquid avatar gives the shader
     exactly what it gives without it (packLights, packBlooms, packWaves), all finite; so does the runtime's own light
     renderer (makeLiquid, as the tool and its exports draw the light), here on a stand-in WebGL context; and the flat
     light drawn without WebGL (paintGradient) draws the same, where a browser's canvas would throw. The good light
     fills the shader's four blooms and two waves, so a bad one that took a slot would show. Numbers written as text
     draw as the numbers. */
  const E = globalThis.INHERE, TOP = -Math.PI / 2, Lt = (a, d, s, al) => ({ a, d, s, al });
  const good = { lights: [Lt(TOP, 1.04, 0.5, 0.3), Lt(TOP, 1.04, 0.5, 0.2), Lt(0.9, 1.02, 0.45, 0.25), Lt(2.4, 0.5, 0.3, 0.2)],
    blooms: [{ r: 0.5, al: 0.3 }, { r: 0.3, sx: 1.4, sy: 0.7, al: 0.25 }, { r: 0.2, al: 0.2 }, { r: 0.8, al: 0.1 }], waves: [{ r: 0.6, w: 0.1, al: 0.3 }, { r: 0.3, w: 0.05, al: 0.2 }] };
  const text = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, '' + v]));
  const sets = { 'as numbers': good, 'as text': { lights: good.lights.map(text), blooms: good.blooms.map(text), waves: good.waves.map(text) } };
  const BAD = {
    lights: [['no size at the rim', { a: 1.6, d: 1.04, al: 0.2 }], ['no size inside', { a: 1.6, d: 0.5, al: 0.2 }], ['no angle', { d: 1.04, s: 0.5, al: 0.2 }],
      ['no distance', { a: 1.6, s: 0.5, al: 0.2 }], ['no strength', { a: 1.6, d: 1.04, s: 0.5 }], ['an endless strength', Lt(1.6, 1.04, 0.5, Infinity)], ['a size below 0', Lt(1.6, 0.5, -0.3, 0.2)],
      ['a strength that is a word', Lt(1.6, 1.04, 0.5, 'x')], ['a strength that is an object', Lt(1.6, 1.04, 0.5, {})], ['a size too big for the shader', Lt(1.6, 0.5, 1e39, 0.2)],
      ['a distance too big for the shader', Lt(1.6, 1e39, 0.5, 0.2)], ['a strength of a million', Lt(1.6, 1.04, 0.5, 1e6)], ['nothing (null)', null]],
    blooms: [['no radius', { al: 0.9 }], ['a radius of 0', { r: 0, al: 0.9 }], ['a radius below 0', { r: -0.3, al: 0.9 }], ['an endless radius', { r: Infinity, al: 0.9 }],
      ['no strength', { r: 0.5 }], ['a strength of NaN', { r: 0.5, al: NaN }], ['an endless strength', { r: 0.5, al: Infinity }],
      ['a stretch that is a word', { r: 0.5, sx: 'wide', al: 0.9 }], ['an endless stretch', { r: 0.5, sy: Infinity, al: 0.9 }], ['a stretch of NaN', { r: 0.5, sx: NaN, al: 0.9 }],
      ['a stretch that is an object', { r: 0.5, sx: {}, al: 0.9 }], ['a stretch that is a list', { r: 0.5, sy: [2], al: 0.9 }], ['a stretch that is a function', { r: 0.5, sx: () => 2, al: 0.9 }],
      ['a stretch that is a BigInt', { r: 0.5, sy: 2n, al: 0.9 }], ['a stretch that is a symbol', { r: 0.5, sx: Symbol('s'), al: 0.9 }],
      ['a strength that is a word', { r: 0.5, al: 'x' }], ['a radius too big for the shader', { r: 1e39, al: 0.9 }], ['a strength of a million', { r: 0.5, al: 1e6 }], ['nothing (null)', null], ['nothing (undefined)', undefined]],
    waves: [['no width', { r: 0.6, al: 0.9 }], ['a width of 0', { r: 0.6, w: 0, al: 0.9 }], ['a width below 0', { r: 0.6, w: -0.1, al: 0.9 }], ['an endless width', { r: 0.6, w: Infinity, al: 0.9 }],
      ['no radius', { w: 0.1, al: 0.9 }], ['an endless radius', { r: Infinity, w: 0.1, al: 0.9 }], ['no strength', { r: 0.6, w: 0.1 }],
      ['an endless strength', { r: 0.6, w: 0.1, al: Infinity }], ['no reach out of the centre', { r: -0.5, w: 0.1, al: 0.9 }],
      ['a strength that is a word', { r: 0.6, w: 0.1, al: 'x' }], ['a radius and width too big for the shader', { r: 1e39, w: 1e39, al: 0.9 }], ['a strength of a million', { r: 0.6, w: 0.1, al: 1e6 }], ['nothing (null)', null]]
  };
  /* the bad one goes first, where a strength that is not a number would keep it in the sort */
  for (const kind in BAD) for (const [k, o] of BAD[kind]) sets[kind.slice(0, -1) + ' with ' + k] = Object.assign({}, good, { [kind]: [o, ...good[kind]] });
  /* a stand-in for a 2-D canvas that throws where a browser's does (a gradient whose place or size is not a finite
     number, or whose size is below 0, and a colour it cannot read), and notes every gradient, stretch and colour it
     is given (a stretch that is not finite it ignores, as a browser's does) */
  const flat = g => {
    const out = [], grad = { addColorStop(at, c) { if (!/^rgba\(\d+,\d+,\d+,\d+(\.\d+)?\)$/.test(c)) throw new SyntaxError('not a colour: ' + c); out.push(c); } };
    const ctx = new Proxy({}, { get: (o, k) => k === 'scale' ? (...a) => { if (a.every(isFinite)) out.push('scale ' + a.map(v => (+v).toFixed(4)).join(' ')); } : k !== 'createRadialGradient' ? () => {} : (...a) => {
      if (!a.every(Number.isFinite) || a[2] < 0 || a[5] < 0) throw new TypeError('a gradient at ' + a.join(', '));
      out.push(a.map(v => v.toFixed(4)).join(' ')); return grad; }, set: () => true });
    A.paintGradient(ctx, Object.assign({ rim: 0.15, rimW: 0.36, lights: [], blooms: [], waves: [] }, g), 100, 100, 99, '129,255,175', 1, false);
    return out.join(' | ');
  };
  /* a stand-in for WebGL that builds any shader and notes what each uniform is given (lent to the runtime as the
     document's only canvas while it builds its renderer, and taken back after) */
  const up = {}, gl = new Proxy({}, { get: (o, k) => k === 'getUniformLocation' ? (p, n) => n : /^uniform/.test(k) ? (u, ...v) => { up[u] = v.map(x => typeof x === 'object' ? Array.from(x).join(' ') : x).join(' '); }
    : /Parameter$/.test(k) ? () => true : () => ({}) });
  const doc = Object.getOwnPropertyDescriptor(globalThis, 'document');
  globalThis.document = { createElement: () => ({ getContext: () => gl }) };
  let rt = null;
  try { rt = A.makeLiquid(); } finally { if (doc) Object.defineProperty(globalThis, 'document', doc); else delete globalThis.document; }
  const shade = g => { if (!rt) return 'no renderer'; rt.render(Object.assign({ rim: 0.15 }, g), 64, 0, 1, false); return JSON.stringify(up); };
  const [own] = E.importMotion("add({ id: 'check-own-light', name: 'Own light', L: 4, draw(ctx, t) { ctx.fillStyle = INK; for (let i = 0; i < 8; i++) { const a = ringA(i, 8) + t * TAU / 4; dot(ctx, G.RING * Math.cos(a), G.RING * Math.sin(a), G.DOT); } } })", 'check-own-light.js');
  const ownSt = A.addState(own.id), flatRef = flat(good), shadeRef = shade(good);
  let ref = null, spoilt = rt ? '' : 'the runtime\'s light renderer did not build';
  for (const [k, set] of Object.entries(sets)) {
    ownSt.grad = () => Object.assign({ rim: 0.15 }, set);
    const av = L.createAvatar({ start: 'idle' }), seen = [];
    let finite = true, same = true;
    for (let i = 0; i < 150; i++) {
      if (i === 0) av.set(ownSt.id); else if (i === 90) av.set('idle');
      try { av.tick(1 / 60); } catch (e) { seen.push('the avatar threw: ' + e.message); break; }
      const g = av.frame.light, b = [...L.packLights(g.lights), ...L.packBlooms(g.blooms), ...L.packWaves(g.waves)];
      if (!b.every(Number.isFinite)) finite = false;
      seen.push(b.join(' '));
    }
    if (ref) same = seen.every((x, i) => x === ref[i]); else ref = seen;
    let drawn = '', shaded = '';
    try { drawn = flat(set); } catch (e) { drawn = e.message; }
    try { shaded = shade(set); } catch (e) { shaded = e.message; }
    if (!finite || !same || drawn !== flatRef || shaded !== shadeRef) spoilt += (spoilt ? '; ' : '') + k + (finite ? '' : ', not finite in the shader') + (same ? '' : ', other lights in the shader') +
      (shaded === shadeRef ? '' : ', other lights in the runtime\'s shader') + (drawn === flatRef ? '' : ', the flat light ' + drawn.slice(0, 60));
  }
  /* and a bloom or a wave too big for the canvas is left out of the flat light, where the canvas would throw */
  let huge = '';
  try { huge = flat(Object.assign({}, good, { blooms: [...good.blooms, { r: 1e308, al: 0.9 }], waves: [...good.waves, { r: 1e308, w: 0.1, al: 0.9 }] })); } catch (e) { huge = e.message; }
  if (huge !== flatRef) spoilt += (spoilt ? '; ' : '') + 'a bloom and a wave too big for the canvas, the flat light ' + huge.slice(0, 60);
  /* a list of them that is not one (a number, a word, a lone object) is none, through the avatar (its uploads) and
     through the runtime (the tool's own light, gradientAt, as the shader and the flat light draw it) */
  const viaAvatar = () => { const av = L.createAvatar({ start: 'idle' }), out = []; for (let i = 0; i < 40; i++) { if (i === 0) av.set(ownSt.id); av.tick(1 / 60); const g = av.frame.light; out.push([...L.packLights(g.lights), ...L.packBlooms(g.blooms), ...L.packWaves(g.waves)].join(' ')); } return out.join('|'); };
  const viaTool = () => { const g = A.gradientAt(ownSt, 0.5); let d, s; try { d = flat(g); } catch (e) { d = e.message; } try { s = shade(g); } catch (e) { s = e.message; } return d + '|' + s + '|' + A.presence(g); };
  for (const kind of ['lights', 'blooms', 'waves']) {
    ownSt.grad = () => Object.assign({ rim: 0.15 }, good, { [kind]: [] });
    const refA = viaAvatar(), refT = viaTool();
    for (const v of [5, 'wide', { a: 1.6, d: 0.5, s: 0.3, r: 0.5, w: 0.1, al: 0.9 }]) {
      ownSt.grad = () => Object.assign({ rim: 0.15 }, good, { [kind]: v });
      let a, t;
      try { a = viaAvatar(); } catch (e) { a = e.message; }
      try { t = viaTool(); } catch (e) { t = e.message; }
      if (a !== refA || t !== refT) spoilt += (spoilt ? '; ' : '') + kind + ' given as ' + JSON.stringify(v) + (a === refA ? '' : ', other lights in the avatar') + (t === refT ? '' : ', other lights in the runtime');
    }
  }
  /* and each export that takes a light takes it as it can be drawn on its own, as a page's own code may hand it one:
     the motion's own light as gradientAt gives it holds only lists of lights, blooms and waves; blendG leaves out a
     list that is not one and an entry that is none at all; and so do the avatar's uploads (packLights, packBlooms,
     packWaves) */
  for (const kind of ['lights', 'blooms', 'waves']) for (const v of [5, 'wide', [null, undefined, 5, 'x']]) {
    ownSt.grad = () => Object.assign({ rim: 0.15 }, good, { [kind]: v });
    let g = null; try { g = A.gradientAt(ownSt, 0.5); } catch (e) { g = null; }
    if (!g || !['lights', 'blooms', 'waves'].every(k => Array.isArray(g[k]) && g[k].every(o => o && typeof o === 'object')))
      spoilt += (spoilt ? '; ' : '') + kind + ' given as ' + JSON.stringify(v) + ', gradientAt gave ' + (g ? 'lists that are not all lights, blooms and waves' : 'nothing');
  }
  const one = { lights: [Lt(TOP, 1.04, 0.5, 0.2)], blooms: [{ r: 0.5, al: 0.9 }], waves: [{ r: 0.6, w: 0.1, al: 0.9 }] };
  const blend = p => { try { return JSON.stringify(A.blendG([[Object.assign({ rim: 0.1 }, one, p), 1]])); } catch (e) { return e.message; } };
  for (const kind of ['lights', 'blooms', 'waves']) {
    if (blend({ [kind]: [null, ...one[kind], undefined, 5] }) !== blend({}) || blend({ [kind]: 5 }) !== blend({ [kind]: [] }))
      spoilt += (spoilt ? '; ' : '') + 'blendG given ' + kind + ' with entries that are none, or not a list';
  }
  for (const [kind, pack] of [['lights', L.packLights], ['blooms', L.packBlooms], ['waves', L.packWaves]]) {
    const up = v => { try { return [...pack(v)].join(' '); } catch (e) { return e.message; } }, ref0 = up([]), ref1 = up(one[kind]);
    const bad = [5, 'wide', null, undefined, one[kind][0]].filter(v => up(v) !== ref0).map(v => JSON.stringify(v))
      .concat([null, undefined, 5, 'x'].filter(v => up([v, ...one[kind]]) !== ref1).map(v => '[' + JSON.stringify(v) + ', ...]'));
    if (bad.length) spoilt += (spoilt ? '; ' : '') + 'the avatar\'s upload of ' + kind + ' given ' + bad.join(', ');
  }
  /* a number of its look that is not one the shader can hold (a word, NaN, Infinity, 1e308) is the one the motion's
     own picture gives, as with none given: through the state and the states after it the light's look and its clock
     are as they are without it, all finite (the exports' light clocks too) */
  const lookRun = (k, v) => {
    ownSt.grad = () => { const o = Object.assign({ rim: 0.15 }, good); if (v === undefined) delete o[k]; else o[k] = v; return o; };
    const av = L.createAvatar({ start: 'idle' }), out = [];
    for (let i = 0; i < 150; i++) {
      if (i === 0) av.set(ownSt.id); else if (i === 90) av.set('idle');
      av.tick(1 / 60);
      const g = av.frame.light, n = [av.frame.gClock, g.rim, g.rimW, g.hue, g.flow, g.warp, g.sheen];
      out.push(n.every(Number.isFinite) ? n.join(' ') : 'not finite: ' + n.join(' '));
    }
    return out;
  };
  for (const k of ['rim', 'rimW', 'hue', 'flow', 'warp', 'sheen']) {
    const ref = lookRun(k);
    for (const v of ['wide', NaN, Infinity, 1e308]) {
      let o; try { o = lookRun(k, v); } catch (e) { o = [e.message]; }
      const i = o.findIndex((x, j) => x !== ref[j]);
      if (i >= 0) spoilt += (spoilt ? '; ' : '') + 'a look\'s ' + k + ' of ' + v + ' (frame ' + i + ': ' + String(o[i]).slice(0, 50) + ')';
    }
  }
  /* and a flow the floats hold but the light's clock should not (it runs that many times as fast) is held at 10
     either way, as one of 10 runs it */
  for (const [v, to] of [[1e5, 10], [-1e5, -10]]) {
    const a = lookRun('flow', v), b = lookRun('flow', to), i = a.findIndex((x, j) => x !== b[j]);
    if (i >= 0) spoilt += (spoilt ? '; ' : '') + 'a look\'s flow of ' + v + ' ran the light\'s clock unlike one of ' + to + ' (frame ' + i + ': ' + String(a[i]).slice(0, 40) + ')';
  }
  ownSt.grad = () => Object.assign({ rim: 0.15 }, good, { flow: 'wide' });
  if (!A.gradientClocks(ownSt, [0, 0.5, 1, 1.5]).every(c => isFinite(c.t1) && isFinite(c.t2))) spoilt += (spoilt ? '; ' : '') + 'a flow that is a word, the exports\' light clocks not finite';
  /* and none of them lights Offline's ring of dots: with a faint light (under 0.1, where its strength sets how much
     of the ring shows), the light it counts (presence) is what it is without the bad one */
  const faint = { rim: 0.02, lights: [Lt(TOP, 1.04, 0.5, 0.05)], blooms: [{ r: 0.5, al: 0.04 }], waves: [{ r: 0.6, w: 0.1, al: 0.03 }] }, pres0 = A.presence(faint);
  for (const kind in BAD) for (const [k, o] of BAD[kind]) {
    let p; try { p = A.presence(Object.assign({}, faint, { [kind]: [o, ...faint[kind]] })); } catch (e) { p = e.message; }
    if (p !== pres0) spoilt += (spoilt ? '; ' : '') + kind.slice(0, -1) + ' with ' + k + ', Offline\'s dots lit to ' + p + ' (' + pres0 + ' without it)';
  }
  A.removeState(ownSt.id); E.removeMotion(own.id);
  if (spoilt) fail('light', 'a motion\'s own light with a bad light, bloom or wave in it does not draw as it does without it: ' + spoilt);
  /* the light read from a motion (as the orb states' is) fades a shape's light in as the shape leaves the centre: a dot
     going out at a steady pace lights the rim with no step (it used to switch on at once, 0.03 strong, in one frame) */
  const [going] = E.importMotion("add({ id: 'check-going-out', name: 'Going out', L: 2, draw(ctx, t) { ctx.fillStyle = INK; dot(ctx, 0.12 * t, 0, G.DOT); } })", 'check-going-out.js');
  const goingSt = A.addState(going.id);
  let rise = 0, was = null;
  for (let i = 6; i < 120; i++) { const sum = A.gradientAt(goingSt, i / 60).lights.reduce((a, o) => a + o.al, 0); if (was != null) rise = Math.max(rise, sum - was); was = sum; }
  A.removeState(goingSt.id); E.removeMotion(going.id);
  if (rise > 0.01) fail('light', 'a shape\'s light switches on as it leaves the centre: up ' + rise.toFixed(4) + ' in a frame');
  /* how much the orb states' light changes in a frame as their orbs peel out of the dot, in the first second of the
     loop: printed, not tested, as their light also follows how fast the picture moves */
  let peel = 0, peelAt = '';
  for (const id of ids) {
    const st = A.byId(id);
    if (!st.added) continue;
    for (let i = 1, p = amount(A.gradientAt(st, 0)); i <= 60; i++) { const q = amount(A.gradientAt(st, i / 60)); if (Math.abs(q - p) > peel) { peel = Math.abs(q - p); peelAt = id; } p = q; }
  }
  console.log('  ' + 'a motion\'s own light loses only a light, bloom or wave it cannot draw (not all numbers, or none at all, with no size above 0, too big for the shader, or a wave that does not reach out of the centre); a shape\'s light fades in as it leaves the centre (up ' +
    rise.toFixed(4) + ' in a frame), and the orb states\' as they open by at most ' + peel.toFixed(2) + ' (' + peelAt + ');');
  /* a view's ink that is not a colour is drawn in the surface's own ink, as its paper is: white on a dark view, whose
     paper is #1a1a1a. The view draws without WebGL here, on a stand-in 2-D context that takes a colour as a browser's
     does (#rrggbb; anything else leaves it as it was), and notes the colour of each fill: the last is the ink. */
  const inkOf = o => {
    let fill = '#000000', said = ''; const kept = [], fills = [], warn = console.warn;
    const ctx = new Proxy({}, { get: (x, k) => k === 'fillStyle' ? fill : k === 'save' ? () => kept.push(fill) : k === 'restore' ? () => { fill = kept.pop(); } : k === 'fill' ? () => fills.push(fill) : () => {},
      set: (x, k, v) => { if (k === 'fillStyle' && /^#[0-9a-f]{6}$/i.test(v)) fill = v.toLowerCase(); return true; } });
    const av = L.createAvatar({ start: 'idle' }); av.tick(1 / 60);
    console.warn = m => { said = m; };
    try { L.createView(av, { width: 64, height: 64, getContext: () => ctx }, Object.assign({ light: false, autosize: false, dpr: 1, ink: 'not-a-colour' }, o)).draw(av.frame); } finally { console.warn = warn; }
    return [fills[fills.length - 1], said];
  };
  /* A motion whose picture has no place for half its loop (a NaN, as 0.3 sqrt(sin) gives) leaves the light's clocks
     finite: the avatar's (frame.gClock) and the tool's (the uT its shader is given), on it and through the states after
     it. One with no place as a change reads it (at 0) does not hang the change, in the avatar or the tool. A flow of 0
     holds the exports' light clock still, as it holds the stage's. An entry of a motion's light that cannot be read (a
     BigInt, a symbol, a getter that throws) stops neither the avatar nor the tool's stage, and each export that takes
     a light's lists on its own (blendG, lightSlots, packLights, packBlooms, packWaves) leaves out such an entry and
     keeps the rest; the tool's loop asks for its next frame before it draws, so a frame that throws costs that frame
     only. And blendG takes a look's numbers as
     gradientAt does: one the shader cannot hold is its default, and a flow past 10 either way runs as 10. */
  {
    let broke = '';
    const note = m => { broke += (broke ? '; ' : '') + m; };
    const motion = (id, body) => { const [m] = E.importMotion("add({ id: '" + id + "', name: '" + id + "', L: 2, draw(ctx, t) { ctx.fillStyle = INK; " + body + " } })", id + '.js'); return { m, st: A.addState(m.id) }; };
    const drop = o => { A.removeState(o.st.id); E.removeMotion(o.m.id); };
    const ups = {}, gl2 = new Proxy({}, { get: (o, k) => k === 'getUniformLocation' ? (p, n) => n : /^uniform/.test(k) ? (u, ...v) => { ups[u] = v[0]; } : /Parameter$/.test(k) ? () => true : () => ({}) });
    const ctx2 = new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true }), stage = () => A.create({ width: 64, height: 64, getContext: () => ctx2 }, { start: 'idle', gradient: true });
    const doc = Object.getOwnPropertyDescriptor(globalThis, 'document'), raf = globalThis.requestAnimationFrame, caf = globalThis.cancelAnimationFrame;
    globalThis.document = { createElement: () => ({ getContext: t => /webgl/.test(t) ? gl2 : ctx2, width: 0, height: 0 }) };
    try {
      const half = motion('check-no-place', 'dot(ctx, 0.3 * Math.sqrt(Math.sin(TAU * t / 2)), 0, G.DOT);');
      const av = L.createAvatar({ start: 'idle' }), tool = stage();
      const both = (what, n) => { for (let i = 0; i < n; i++) { av.tick(1 / 60); tool.tick(1 / 60); if (!Number.isFinite(av.frame.gClock)) return 'the avatar\'s light clock went ' + av.frame.gClock + ' (' + what + ')'; if (!Number.isFinite(ups.uT)) return 'the tool\'s went ' + ups.uT + ' (' + what + ')'; } return ''; };
      let m = both('Idle', 30);
      if (!m) { av.set(half.st.id); tool.set(half.st.id); m = both('on the motion', 180); }
      if (!m) { av.set('idle'); tool.set('idle'); m = both('Idle after it', 120); }
      if (!m) { av.set('listening'); tool.set('listening'); m = both('Listening after it', 60); }
      if (m) note('a motion with no place for half its loop: ' + m);
      drop(half);
      const head = motion('check-no-place-at-0', 'const vx = t < 1 ? Math.sin(Math.PI * t) : 0, n = Math.hypot(vx, 0); dot(ctx, 0.3 * vx / n, 0, G.DOT);');
      const a2 = L.createAvatar({ start: 'idle' }), t2 = stage();
      for (let i = 0; i < 10; i++) { a2.tick(1 / 60); t2.tick(1 / 60); }
      a2.set(head.st.id); t2.set(head.st.id);
      for (let i = 0; i < 180; i++) { a2.tick(1 / 60); t2.tick(1 / 60); }
      a2.set('idle'); t2.set('idle');
      for (let i = 0; i < 120; i++) { a2.tick(1 / 60); t2.tick(1 / 60); }
      if (a2.info().state !== 'idle' || t2.info().state !== 'idle' || !Number.isFinite(a2.frame.gClock)) note('after a motion with no place as the change read it, the avatar showed ' + a2.info().state + ' and the tool ' + t2.info().state);
      drop(head);
      const still = motion('check-still-light', 'for (let i = 0; i < 6; i++) { const a = ringA(i, 6) + t * TAU / 2; dot(ctx, G.RING * Math.cos(a), G.RING * Math.sin(a), G.DOT); }');
      still.st.look = () => ({ flow: 0 });
      const cs = A.gradientClocks(still.st, Array.from({ length: 60 }, (x, i) => i / 30)), span = cs[cs.length - 1].t1 - cs[0].t1;
      const a3 = L.createAvatar({ start: 'idle' }); a3.set(still.st.id);
      for (let i = 0; i < 150; i++) a3.tick(1 / 60);
      const g0 = a3.frame.gClock; for (let i = 0; i < 60; i++) a3.tick(1 / 60);
      if (span !== 0 || Math.abs(a3.frame.gClock - g0) > 1e-12) note('a flow of 0 ran the exports\' light clock ' + span + ' in 2 s and the avatar\'s ' + (a3.frame.gClock - g0) + ' in 1 s');
      drop(still);
      const odd = motion('check-odd-entry', 'dot(ctx, 0, 0, G.DOT);'), getter = { a: 0, d: 1.02, s: 0.4 };
      Object.defineProperty(getter, 'al', { get() { throw new Error('a getter that throws'); }, enumerable: true });
      for (const [what, e] of [['a BigInt strength', { a: 0, d: 1.02, s: 0.4, al: 1n }], ['a symbol for an angle', { a: Symbol('a'), d: 1.02, s: 0.4, al: 0.3 }], ['a getter that throws', getter]]) {
        odd.st.grad = () => ({ rim: 0.15, lights: [e, Lt(TOP, 1.04, 0.5, 0.3)], blooms: [{ r: 0.5, al: 1n }], waves: [{ r: Symbol('r'), w: 0.1, al: 0.2 }] });
        const a4 = L.createAvatar({ start: 'idle' }), t4 = stage();
        let threw = '';
        try { a4.set(odd.st.id); t4.set(odd.st.id); for (let i = 0; i < 90; i++) { a4.tick(1 / 60); t4.tick(1 / 60); } } catch (x) { threw = x.message; }
        if (threw || !Number.isFinite(a4.frame.gClock) || !a4.frame.light.lights.some(o => Math.abs(o.al - 0.3) < 1e-9)) note(what + ' in a motion\'s light: ' + (threw || 'its good light went'));
      }
      drop(odd);
      const asked = [];
      globalThis.requestAnimationFrame = f => { asked.push(f); return asked.length; }; globalThis.cancelAnimationFrame = () => {};
      const t5 = stage();
      let n = 0; t5.onTick = () => { if (++n === 2) throw new Error('a frame that throws'); };
      t5.start();
      for (let k = 0; k < 5 && asked.length; k++) { const f = asked.shift(); try { f(17 * (k + 1)); } catch (x) {} }
      t5.stop();
      if (n < 5) note('the tool\'s loop stopped after a frame that threw (' + n + ' frames drawn of 5)');
    } finally {
      if (doc) Object.defineProperty(globalThis, 'document', doc); else delete globalThis.document;
      globalThis.requestAnimationFrame = raf; globalThis.cancelAnimationFrame = caf;
    }
    const base = { rim: 0.2, rimW: 0.4, hue: 0.1, flow: 0.6, warp: 1.2, sheen: 0.9, lights: [], blooms: [], waves: [] }, D = { rim: 0, rimW: 0.36, hue: 0, flow: 0.5, warp: 1, sheen: 1 };
    for (const k in D) for (const v of ['wide', NaN, Infinity, 1e308, 1n]) {
      let g; try { g = A.blendG([[Object.assign({}, base, { [k]: v }), 1]]); } catch (x) { g = { [k]: x.message }; }
      if (g[k] !== D[k]) note('blendG given a ' + k + ' of ' + String(v) + ' gave ' + g[k] + ', not ' + D[k]);
    }
    for (const [v, to] of [[1e5, 10], [-1e5, -10]]) { const g = A.blendG([[Object.assign({}, base, { flow: v }), 1]]); if (g.flow !== to) note('blendG given a flow of ' + v + ' gave ' + g.flow); }
    { const g = A.blendG([[base, 0.5], [Object.assign({}, base, { flow: 'wide' }), 0.5]]); if (Math.abs(g.flow - 0.55) > 1e-12) note('blendG, half a good layer and half one with a flow of wide, gave a flow of ' + g.flow); }
    {
      const odd = [['a BigInt', () => 1n], ['a symbol', () => Symbol('x')], ['a getter that throws', null]];
      const make = (base, k, how) => { const o = Object.assign({}, base); if (how) o[k] = how(); else Object.defineProperty(o, k, { get() { throw new Error('a getter that throws'); }, enumerable: true }); return o; };
      const als = (buf, at) => { const out = []; for (let i = at; i < buf.length; i += 4) if (buf[i]) out.push(buf[i]); return out; };
      const has = (xs, v) => xs.some(x => Math.abs(x - v) < 1e-6);
      const Lg = { a: 0.5, d: 0.3, s: 0.2, al: 0.37 }, Bg = { r: 0.4, sx: 1, sy: 1, al: 0.37 }, Wg = { r: 0.5, w: 0.1, al: 0.37 };
      const EX = [
        ['lightSlots', es => A.lightSlots(es, 24).map(o => +o.al), Lg, ['a', 'd', 's', 'al']],
        ['blendG', es => A.lightSlots(A.blendG([[{ lights: es }, 1]]).lights, 24).map(o => +o.al), Lg, ['a', 'd', 's', 'al']],
        ['packLights', es => als(L.packLights(es), 3), Lg, ['a', 'd', 's', 'al']],
        ['packBlooms', es => als(L.packBlooms(es), 3), Bg, ['r', 'al']],
        ['packWaves', es => als(L.packWaves(es), 2), Wg, ['r', 'w', 'al']]];
      for (const [name, f, good, keys] of EX) for (const k of keys) for (const [what, how] of odd) {
        let got, threw = '';
        try { got = f([make(Object.assign({}, good, { al: 0.2 }), k, how), good]); } catch (x) { threw = x.message; }
        if (threw || !has(got, 0.37) || has(got, 0.2)) note(name + ' given an entry with ' + what + ' for ' + k + ': ' + (threw || 'it kept ' + got.join(', ') + ', not the good entry alone'));
      }
      for (const k of ['sx', 'sy']) for (const [what, how] of odd) {
        let threw = ''; try { L.packBlooms([make(Bg, k, how), Bg]); } catch (x) { threw = x.message; }
        if (threw) note('packBlooms given an entry with ' + what + ' for ' + k + ': ' + threw);
      }
    }
    if (broke) fail('light', broke);
    console.log('  ' + 'a motion with no place for half its loop leaves the light\'s clocks finite, and one with none as a change reads it');
    console.log('  ' + 'does not hang it; a flow of 0 holds the exports\' light still; an entry that cannot be read stops nothing, nor does');
    console.log('  ' + 'a frame that throws stop the tool\'s loop; blendG takes a look\'s numbers as gradientAt does');
  }
  const [inkLight] = inkOf({}), [inkDark, saidDark] = inkOf({ dark: true });
  if (inkLight !== '#1a1a1a' || inkDark !== '#ffffff' || !saidDark.includes('drawn in #ffffff')) fail('ink', 'an ink that is not a colour is drawn in ' + inkLight + ', and in ' + inkDark + ' on a dark view, whose paper is #1a1a1a (its warning: ' + saidDark + ')');
  console.log('  ' + 'a view\'s ink that is not a colour is drawn in its surface\'s own: ' + inkLight + ', or ' + inkDark + ' on a dark view');
}
/* ---------- the agent: status in, one state out ---------- */
console.log('liquid avatar: agent check');
{
  const CLEAN = { power: 'on', recording: false, conversation: null, attention: null, tasks: [] };
  const step = (ag, s) => { for (let i = 0; i < Math.round(s * 60); i++) ag.tick(1 / 60); };
  const want = (cond, msg) => { if (!cond) fail('agent', msg); };
  const fresh = patch => { const ag = L.createAgent(); ag.update(Object.assign({}, CLEAN, patch)); step(ag, 1.2); return ag; };
  /* one state for each status */
  const ONE = {
    idle: {}, listening: { conversation: 'listening' }, recording: { recording: true }, speaking: { conversation: 'speaking' },
    thinking: { conversation: 'thinking' }, working: { tasks: [{ kind: 'act' }] }, attention: { attention: { label: 'ok?' } }, off: { power: 'off' },
    'orb-working': { tasks: [{ kind: 'search' }, { kind: 'act' }] }, 'orb-searching': { tasks: [{ kind: 'search' }] },
    'orb-listening': { tasks: [{ kind: 'transcribe' }] }, 'orb-solving': { tasks: [{ kind: 'long' }] }, 'orb-weaving': { tasks: [{ kind: 'remember' }] },
    pending: { pending: 3 }, night: { night: true }, adrift: { reach: 'lost' }, scheduling: { tasks: [{ kind: 'schedule' }] }
  };
  const seen = new Set();
  for (const id in ONE) { const ag = fresh(ONE[id]); want(ag.state === id, 'the status for ' + id + ' gave ' + ag.state); seen.add(ag.state); }
  { const ag = L.createAgent({ status: { power: 'off' } }); ag.update({ power: 'on' }); seen.add(ag.state); want(ag.state === 'on', 'power on gave ' + ag.state);
    step(ag, 2); ag.done('x'); want(ag.state === 'on', 'a task finishing cut the boot short'); step(ag, 10); want(ag.state === 'idle', 'after the boot: ' + ag.state); }
  { const ag = L.createAgent(); ag.done('x'); seen.add(ag.state); want(ag.state === 'complete', 'done() gave ' + ag.state); step(ag, 4.5); want(ag.state === 'idle', 'after Complete: ' + ag.state); }
  { const ag = fresh({ reach: 'lost' }); ag.update({ reach: null }); seen.add(ag.state); want(ag.state === 'found', 'the box reached again gave ' + ag.state); step(ag, 4); want(ag.state === 'idle', 'after Found: ' + ag.state); }
  { const ag = fresh({ tasks: [{ kind: 'act', label: 'a' }] }); ag.failed('a'); seen.add(ag.state); want(ag.state === 'stumble' && !ag.status.tasks.length, 'failed(a) gave ' + ag.state + ', with ' + ag.status.tasks.length + ' tasks left'); step(ag, A.byId('stumble').len + 0.53); want(ag.state === 'idle', 'after Stumble: ' + ag.state); }
  { const ag = fresh({}); ag.hop('acknowledged'); seen.add(ag.state); want(ag.state === 'hop', 'hop() gave ' + ag.state); step(ag, A.byId('hop').len + 0.58); want(ag.state === 'idle', 'after Hop: ' + ag.state); }
  want(A.STATES.length === 22 && A.STATES.every(s => seen.has(s.id)), 'not every state is some status: ' + A.STATES.map(s => s.id).filter(id => !seen.has(id)).join(', '));
  want(L.STATUS.every((s, i) => A.STATES[i] && s.id === A.STATES[i].id), 'InHereLiquid.STATUS and InHereAvatar.STATES differ');
  want(fresh({ tasks: [{ kind: 'something new' }] }).state === 'working', 'an unknown kind of task is not Working');
  /* priority */
  for (const [p, id] of [[{ power: 'off', recording: true }, 'off'], [{ recording: true, conversation: 'speaking' }, 'recording'],
    [{ conversation: 'thinking', attention: { label: 'a' } }, 'thinking'], [{ attention: { label: 'a' }, tasks: [{ kind: 'search' }, { kind: 'act' }] }, 'attention'],
    [{ tasks: [{ kind: 'search' }, { kind: 'search' }] }, 'orb-working']]) { const got = fresh(p).state; want(got === id, JSON.stringify(p) + ' gave ' + got + ', not ' + id); }
  /* and the seven added, in the README's order (what the status gives, whatever is held) */
  for (const [what, p, fn, id] of [['an approval and a finish', { attention: { label: 'a' } }, ag => ag.done(), 'attention'],
    ['a finish and a failure', {}, ag => { ag.done(); ag.failed(); }, 'complete'], ['a failure and Found', { reach: 'lost' }, ag => { ag.failed(); ag.update({ reach: null }); }, 'stumble'],
    ['Found and Hop', { reach: 'lost' }, ag => { ag.hop('acknowledged'); ag.update({ reach: null }); }, 'found'], ['Hop and Adrift', { reach: 'lost' }, ag => ag.hop('acknowledged'), 'hop'],
    ['Adrift and several tasks', { reach: 'lost', tasks: [{ kind: 'search' }, { kind: 'act' }] }, null, 'adrift'],
    ['a long task, Pending and Night', { tasks: [{ kind: 'long' }], pending: 2, night: true }, null, 'orb-solving'], ['a schedule and Pending', { tasks: [{ kind: 'schedule' }], pending: 2 }, null, 'scheduling'],
    ['Pending and Night', { pending: 2, night: true }, null, 'pending'], ['Night and Idle', { night: true }, null, 'night'],
    ['the power off with all of them', { power: 'off', reach: 'lost', pending: 3, night: true, tasks: [{ kind: 'act' }] }, ag => { ag.failed(); ag.hop('x'); ag.done(); }, 'off']]) {
    const ag = fresh(p); if (fn) fn(ag); const got = ag.resolve(); want(got === id, what + ' gave ' + got + ', not ' + id);
  }
  /* a blip changes nothing; a change that stands switches after the debounce, and the caption waits with it */
  for (const [kind, id, line] of [['long', 'orb-solving', '正在一步步做：b'], ['schedule', 'scheduling', '正在添加触发器：b']]) {
    const ag = fresh({ tasks: [{ kind: 'search', label: 'a' }] }), ev = []; ag.on('state', id => ev.push(id));
    ag.update({ tasks: [{ kind, label: 'b' }] }); step(ag, 4 / 60); ag.update({ tasks: [{ kind: 'search', label: 'a' }] }); step(ag, 1);
    want(!ev.length, 'a blip of 67 ms (' + kind + ') changed the state');
    ag.update({ tasks: [{ kind, label: 'b' }] }); step(ag, 0.2); want(ag.state === 'orb-searching' && ag.caption === '正在搜索：a', 'switched, or the caption ran ahead, before 0.25 s (' + kind + ')');
    step(ag, 0.1); want(ag.state === id && ag.caption === line, 'no switch after 0.25 s: ' + ag.state + ' ' + ag.caption); }
  /* done(label) takes that task, or else the oldest */
  { const ag = fresh({ tasks: [{ kind: 'search', label: 'a' }, { kind: 'long', label: 'b' }] });
    want(ag.caption === '正盯着 2 个任务：a · b', 'the caption for several tasks: ' + ag.caption);
    ag.done('b'); want(ag.status.tasks.length === 1 && ag.status.tasks[0].label === 'a' && ag.caption === '做完了：b', 'done(b): ' + JSON.stringify(ag.status.tasks) + ' ' + ag.caption);
    step(ag, 3.6); want(ag.state === 'orb-searching', 'after Complete: ' + ag.state); }
  /* the recording's clock */
  { const ag = L.createAgent(); ag.update({ recording: { label: '品牌评审', elapsed: 125 } }); step(ag, 3.05); want(ag.caption === '正在录音：品牌评审 · 02:08', 'the recording caption: ' + ag.caption); }
  /* a completeHold of 0 is kept: with no avatar, Complete goes as soon as nothing else holds it */
  { const ag = L.createAgent({ completeHold: 0, debounce: 0, minDwell: 0, status: Object.assign({}, CLEAN, { tasks: [{ kind: 'act', label: 'a' }, { kind: 'act', label: 'b' }] }) });
    ag.done('a'); step(ag, 2 / 60);
    want(ag.completeHold === 0 && ag.state === 'working', 'completeHold 0 became ' + ag.completeHold + ' s, and two frames after the finish the agent showed ' + ag.state); }
  /* the rules as the README states them, each measured (to the frame, at 240 fps). The debounce: Idle comes 0.25 s
     after a long conversation ends, and 0.7 s after one that ended 0.1 s in (the state it replaces shows for minDwell);
     a task starting from Idle comes after the debounce, and one giving way to another 0.1 s after it showed, after
     0.7 s; one taking over from a conversation, an approval or a recording comes at once. Starting up outranks a
     recording, and a power cycle drops a finish still held. done() with a label it does not know takes the oldest
     task, and a second finish names its own. Idle says so when offline, and through a recording one 'caption' event is
     sent for each line, as its time ticks on */
  const rule = {};
  {
    const C = L.CAPTIONS.zh, ON = A.byId('on').len, agentFor = (patch, o) => L.createAgent(Object.assign({ status: Object.assign({}, CLEAN, patch) }, o || {}));
    const until = (ag, cond) => { for (let i = 0; i <= 5 * 240; i++) { if (cond()) return i / 240; ag.tick(1 / 240); } return null; };
    const near = (got, s) => got != null && got >= s - 1e-6 && got <= s + 1 / 240 + 1e-6, sec = got => got == null ? 'never' : got.toFixed(3) + ' s';
    for (const [long, s, key] of [[3, 0.25, 'idleLong'], [0.1, 0.7, 'idleShort']]) {
      const ag = agentFor({}); step(ag, 1); ag.update({ conversation: 'speaking' }); step(ag, long); ag.update({ conversation: null });
      const got = rule[key] = until(ag, () => ag.state === 'idle');
      want(near(got, s), 'Idle came ' + sec(got) + ' after a conversation ' + long + ' s long ended, not ' + s + ' s after');
    }
    for (const [kind, id] of [['long', 'orb-solving'], ['schedule', 'scheduling']]) {
      const ag = agentFor({}); step(ag, 1); ag.update({ tasks: [{ kind: 'search', label: 'a' }] });
      const first = rule.taskFirst = until(ag, () => ag.state === 'orb-searching'); step(ag, 0.1); ag.update({ tasks: [{ kind, label: 'b' }] });
      const next = rule.taskNext = until(ag, () => ag.state === id);
      want(near(first, 0.25) && near(next, 0.7), 'a task starting from Idle came ' + sec(first) + ' after it (not 0.25 s), and one (' + kind + ') giving way to another 0.1 s after it showed, ' + sec(next) + ' after (not 0.7 s)');
    }
    /* Pending, Night and Adrift come back as Idle does when a conversation ends, 0.25 s after a long one (held, as it
       may go on); after Turn on, at once (held behind it in the avatar, so no Idle shows between) */
    rule.rest = [];
    for (const [id, p] of [['pending', { pending: 2 }], ['night', { night: true }], ['adrift', { reach: 'lost' }]]) {
      const ag = agentFor(p); step(ag, 1); ag.update({ conversation: 'speaking' }); step(ag, 3); ag.update({ conversation: null });
      const got = until(ag, () => ag.state === id);
      const b = agentFor(Object.assign({ power: 'off' }, p)); step(b, 1); b.update({ power: 'on' });
      let k = 0; while (b.state === 'on' && k < 12 * 240) { b.tick(1 / 240); k++; }
      rule.rest.push(got);
      want(near(got, 0.25) && b.state === id && near(k / 240, ON), id + ' came ' + sec(got) + ' after a conversation 3 s long ended (not 0.25 s), and after Turn on (' + ON.toFixed(2) + ' s) the agent showed ' + b.state + ' ' + sec(k / 240) + ' after the power came on');
    }
    for (const [name, on, off] of [['a conversation', { conversation: 'speaking' }, { conversation: null }], ['an approval', { attention: { label: 'ok?' } }, { attention: null }],
      ['a recording', { recording: true }, { recording: false }]]) {
      const ag = agentFor({}); step(ag, 1); ag.update(on); step(ag, 2); ag.update(Object.assign({ tasks: [{ kind: 'act', label: 'a' }] }, off));
      want(ag.state === 'working', 'a task taking over from ' + name + ' did not come at once: the agent showed ' + ag.state);
    }
    {
      const ag = agentFor({ power: 'off' }); step(ag, 1); ag.update({ power: 'on', recording: { label: 'r' } });
      const boot = new Set(); for (let i = 0; i < Math.round((ON - 0.1) * 60); i++) { ag.tick(1 / 60); boot.add(ag.state); }
      step(ag, 0.2);
      want(boot.size === 1 && boot.has('on') && ag.state === 'recording', 'the power on with a recording running showed ' + [...boot].join(', ') + ' through the boot, and then ' + ag.state);
    }
    {
      const ag = agentFor({ tasks: [{ kind: 'act', label: 'a' }] }, { completeHold: 30 }); step(ag, 1); ag.done('a'); step(ag, 1);
      ag.update({ power: 'off' }); step(ag, 1); ag.update({ power: 'on' }); step(ag, ON + 1);
      want(ag.state === 'idle', 'a power cycle 1 s into a 30 s completeHold, the boot over, left the agent in ' + ag.state + ', not Idle');
    }
    {
      const ag = agentFor({ tasks: [{ kind: 'search', label: 'old' }, { kind: 'act', label: 'new' }, { kind: 'act', label: 'b' }] }); step(ag, 1);
      ag.done('zzz'); const left = ag.status.tasks.map(k => k.label).join(', '); step(ag, 1); ag.done('b'); step(ag, 0.1);
      want(left === 'new, b', 'done() with a label it does not know left the tasks ' + left + ', not new, b (the oldest taken off)');
      want(ag.caption === C.labelled.complete + C.sep + 'b', 'a second finish, of b, 1 s into Complete said ' + ag.caption);
    }
    {
      const ag = agentFor({}); step(ag, 1); ag.update({ offline: true });
      want(ag.caption === C.offline, 'Idle offline said ' + ag.caption);
    }
    {
      const ag = agentFor({}); step(ag, 1); const said = []; ag.on('caption', c => said.push(c.text));
      ag.update({ recording: { label: 'r' } }); step(ag, 5.5);
      const lines = said.filter((x, i) => x !== said[i - 1]).length; rule.recSaid = said.length;
      want(said.length === 6 && lines === 6, 'a recording 5.5 s long sent ' + said.length + ' caption events for ' + lines + ' lines, not one for each of 00:00 to 00:05');
    }
  }
  /* real time, one driver however many avatars follow; dark when created off; Turn on plays to its end */
  { const ag = L.createAgent(), a1 = L.createAvatar({ agent: ag }), a2 = L.createAvatar({ agent: ag }); a1.speed = 0.25;
    for (let i = 0; i < 120; i++) { a1.tick(1 / 60); a2.tick(1 / 60); }
    want(Math.abs(ag.time() - 2) < 1e-6, 'the agent kept ' + ag.time().toFixed(3) + ' s of 2 with two avatars, one slowed'); a1.detach(); a2.detach(); }
  { const ag = L.createAgent({ status: { power: 'off', offline: true } }), av = L.createAvatar({ agent: ag });
    want(av.info().blank && av.offline, 'an avatar created while off did not start dark and offline'); av.detach(); }
  { const ag = L.createAgent(), av = L.createAvatar({ agent: ag }); let longest = 0, viaDot = false;
    for (let i = 0; i < 60; i++) av.tick(1 / 60);
    ag.update({ power: 'off' }); for (let i = 0; i < 60; i++) av.tick(1 / 60);
    ag.update({ power: 'on' });
    for (let i = 0; i < 60 * 12; i++) { av.tick(1 / 60); const s = av.info(); if (s.state === 'on' && !s.transition) longest = Math.max(longest, s.t); if (s.state === 'idle' && s.transition) viaDot = true; }
    want(longest > A.byId('on').len - 0.05 && !viaDot && av.info().state === 'idle', 'Turn on, after power came back mid Turn off, was cut at ' + longest.toFixed(2) + ' s'); av.detach(); }
  /* a step or a speed that is no finite number (tick(1 / fps) with fps 0, say) moves no clock and breaks none (nor
     the views', which take the step from the frame): a finish after it is still held for its tick */
  { const ag = L.createAgent({ status: Object.assign({}, CLEAN, { tasks: [{ kind: 'act', label: 'a' }] }) }), av = L.createAvatar({ agent: ag }), solo = L.createAgent();
    for (let i = 0; i < 240; i++) av.tick(1 / 60);
    const step = av.tick(Infinity).dtReal; av.tick(NaN); solo.tick(Infinity);
    for (const v of [NaN, undefined, Infinity]) { av.speed = v; av.tick(1 / 60); }
    av.speed = 1; ag.done('a');
    let n = 0; while (ag.state === 'complete' && n < 20 * 60) { av.tick(1 / 60); n++; }
    const clocks = [ag.time(), av.time(), solo.time(), av.info().t];
    want(clocks.every(Number.isFinite) && step === 0 && solo.time() === 0 && av.debug().every(d => d.cur.every(Number.isFinite)) && n / 60 >= L.SEEN.complete,
      'after a step of Infinity (handed to the views as ' + step + ' s) or NaN, or a frame at a speed of NaN, undefined or Infinity, the clocks read ' + clocks.join(', ') + ' and Complete showed for ' + (n / 60).toFixed(2) + ' s'); av.detach(); }
  /* an agent listener that throws is reported once, and the rest carry on: the avatar follows, the line is said and
     nothing escapes (registered before the avatar, or after it) */
  for (const first of [true, false]) {
    const ag = L.createAgent({ status: Object.assign({}, CLEAN, { tasks: [{ kind: 'act', label: 'a' }, { kind: 'act', label: 'b' }] }) }), bad = () => { throw new Error('a listener that throws'); };
    if (first) ag.on('state', bad);
    const av = L.createAvatar({ agent: ag });
    if (!first) ag.on('state', bad);
    const err = console.error; let reports = 0, threw = 0; console.error = () => { reports++; };
    const run = fn => { try { fn(); } catch (e) { threw++; } };
    for (let i = 0; i < 240; i++) run(() => av.tick(1 / 60));
    run(() => ag.done('a'));
    for (let i = 0; i < 8 * 60; i++) run(() => av.tick(1 / 60));
    console.error = err;
    want(!threw && reports === 1 && ag.state === 'working' && av.info().state === 'working' && ag.caption === '正在做：b', 'an agent listener that throws, registered ' + (first ? 'before' : 'after') + ' the avatar: ' +
      threw + ' throws escaped, ' + reports + ' reports, the agent in ' + ag.state + ', the avatar in ' + av.info().state + ', the caption ' + ag.caption); av.detach();
  }
  /* a 'state' listener added before the avatar that changes the status as it hears of a change: the avatar follows the
     agent to the new state, not to the one the listener heard of (Listening asked for as Complete shows; a finish as
     Idle shows, which must show; an approval as Working shows, held behind a slowed Turn on), and each state once (a
     power cycle made so from dark plays Turn on once). An 'offline' listener's change is followed as well, and an
     avatar detached by a listener as the agent tells of a change does not follow it */
  let reentrant = 0, detaching = 0;
  {
    const ON = A.byId('on').len, once = (r, k) => !r[k] && (r[k] = true);
    /* the agent with a listener added before its avatar: the frames in which the avatar shows (or changes into, or holds
       behind Turn on) another state than the agent's, or another light, and how often Turn on plays */
    const run = (status, listen, kick, secs, sp = 1, pre = 0) => {
      const ag = L.createAgent({ status: Object.assign({}, CLEAN, status) }), r = { ag, out: 0, plays: 0, seen: new Set() };
      listen(r);
      if (pre) { ag.update({ power: 'on' }); for (let i = 0; i < pre * 60; i++) ag.tick(1 / 60); }   // the agent alone for pre s, booting
      const av = r.av = L.createAvatar({ agent: ag }); av.speed = sp;
      for (let i = 0; i < 240; i++) av.tick(1 / 60);
      kick(r);
      for (let i = 0, on = null; i < secs * 60; i++) {
        av.tick(1 / 60);
        const s = av.info(), shows = s.blank ? 'off' : s.state === 'on' && s.held ? s.held : s.state;
        r.seen.add(s.state);
        if (s.state === 'on' && !s.transition) { if (on == null || s.t < on) r.plays++; on = s.t; } else if (s.state !== 'on') on = null;
        if (av.agent && (shows !== ag.state && !(ag.state === 'on' && shows === 'idle') || av.offline !== !!ag.status.offline)) r.out++;
      }
      r.end = av.info().state; if (av.agent) reentrant++; else detaching++; av.detach();
      return r;
    };
    let r = run({ tasks: [{ kind: 'act', label: 'a' }] }, r => r.ag.on('state', s => { if (s === 'complete' && once(r, 'l')) r.ag.update({ conversation: 'listening' }); }), r => r.ag.done('a'), 6);
    want(!r.out && r.end === 'listening', 'with Listening asked for by a listener as Complete showed, the avatar was out of step with the agent for ' + r.out + ' frames, and ended in ' + r.end);
    r = run({ tasks: [{ kind: 'act', label: 'a' }] }, r => r.ag.on('state', s => { if (s === 'idle' && once(r, 'd')) r.ag.done('z'); }), r => r.ag.update({ tasks: [] }), 10);
    want(!r.out && r.seen.has('complete'), 'with a finish from a listener as Idle showed, the avatar was out of step with the agent for ' + r.out + ' frames' + (r.seen.has('complete') ? '' : ', and never showed Complete'));
    r = run({ power: 'off', tasks: [{ kind: 'act', label: 'a' }] }, r => r.ag.on('state', s => { if (s === 'working' && once(r, 'a')) r.ag.update({ attention: { label: 'ok?' } }); }), r => r.ag.update({ power: 'on' }), 20, 0.5);
    want(!r.out && r.end === 'attention', 'with an approval from a listener as Working showed, held behind Turn on at 0.5x, the avatar was out of step with the agent for ' + r.out + ' frames, and ended in ' + r.end);
    r = run({ power: 'off' }, r => r.ag.on('state', s => { if (s === 'on' && once(r, 'off')) r.ag.update({ power: 'off' }); else if (s === 'off' && once(r, 'on')) r.ag.update({ power: 'on' }); }), r => r.ag.update({ power: 'on' }), ON + 3);
    want(!r.out && r.plays === 1 && r.end === 'idle', 'a power cycle made from dark by listeners played Turn on ' + r.plays + ' times, with the avatar out of step for ' + r.out + ' frames, and it ended in ' + r.end);
    r = run({}, r => r.ag.on('offline', v => { if (v && once(r, 'o')) r.ag.update({ offline: false }); }), r => r.ag.update({ offline: true }), 1);
    want(!r.out, 'back online from a listener as offline was told, the avatar\'s light was out of step with the agent for ' + r.out + ' frames');
    r = run({ tasks: [{ kind: 'act', label: 'a' }] }, r => r.ag.on('state', s => { if (s === 'complete' && once(r, 'x')) r.av.detach(); }), r => r.ag.done('a'), 2);
    want(!r.seen.has('complete'), 'an avatar detached by a listener as the agent told of Complete went on to Complete');
    r = run({}, r => r.ag.on('offline', v => { if (v && once(r, 'od')) r.av.detach(); }), r => r.ag.update({ offline: true }), 1);
    want(!r.av.offline, 'an avatar detached by a listener as the agent went offline went offline');
    /* the app moved the avatar itself (set) before a listener flipped a status there and back as the agent told of it:
       the avatar follows where the agent is */
    r = run({ power: 'off' }, r => r.ag.on('state', s => { if (s === 'on' && once(r, 'f')) r.ag.update({ power: 'off' }); }), r => { r.av.set('speaking'); r.ag.update({ power: 'on' }); }, 5);
    want(!r.out && r.end === 'off', 'with the avatar moved to Speaking by set() and the power flipped on and off by a listener as the agent told of it, the avatar was out of step with the agent for ' + r.out + ' frames, and ended in ' + r.end);
    r = run({ power: 'off' }, r => r.ag.on('state', s => { if (s === 'on' && once(r, 'f')) r.ag.update({ power: 'off' }); }), r => { r.av.jump('speaking', 1); r.ag.update({ power: 'on' }); }, 5);
    want(!r.out && r.end === 'off', 'with the avatar moved to Speaking by jump() and the power flipped on and off by a listener as the agent told of it, the avatar was out of step with the agent for ' + r.out + ' frames, and ended in ' + r.end);
    r = run({ tasks: [{ kind: 'search', label: 's' }] }, r => r.ag.on('state', s => { if (s === 'recording' && once(r, 'f')) r.ag.update({ recording: false }); }), r => { r.av.set('idle'); r.ag.update({ recording: true }); }, 5);
    /* a set() that moves nothing (an id that is not a state) leaves the agent's state as told: a power cycle made inside
       one emit after it replays neither Turn on nor Turn off */
    r = run({ power: 'off' }, r => r.ag.on('state', s => { if (s === 'off' && r.armed && once(r, 'c')) r.ag.update({ power: 'on' }); }),
      r => { r.ag.update({ power: 'on' }); for (let i = 0; i < 120; i++) r.av.tick(1 / 60); r.ret = r.av.set('composing'); r.armed = true; r.ag.update({ power: 'off' }); }, ON + 3);
    want(r.ret === false && r.plays === 1 && !r.out, 'set(composing) 2 s into Turn on, then an off-on cycle inside one emit: Turn on played ' + r.plays + ' times (set() said ' + r.ret + '), with the avatar out of step for ' + r.out + ' frames');
    {
      const ag = L.createAgent(); let armed = false;
      ag.on('state', s => { if (armed && s === 'on') { armed = false; ag.update({ power: 'off' }); } });
      const av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 120; i++) av.tick(1 / 60);
      ag.update({ power: 'off' });
      for (let i = 0; i < 120; i++) av.tick(1 / 60);
      av.set('composing'); armed = true; ag.update({ power: 'on' });
      let back = false, last = null, tr = false;
      for (let i = 0; i < 600; i++) { av.tick(1 / 60); const s = av.info(); if (s.transition) tr = true; if (s.state === 'off' && !s.transition && !s.blank) { if (last != null && s.t < last) back = true; last = s.t; } }
      want(!back && !tr, 'Turn off began again after set(composing) and an on-off cycle inside one emit (its clock went back: ' + back + ', a change ran: ' + tr + ')');
      av.detach();
    }
    /* an avatar created while the agent boots (1 s in, so its first state is Turn on), then a power cycle made inside
       one emit: Turn on plays once */
    r = run({ power: 'off' }, r => r.ag.on('state', s => { if (s === 'off' && r.armed && once(r, 'c')) r.ag.update({ power: 'on' }); }),
      r => { r.armed = true; r.ag.update({ power: 'off' }); }, ON + 3, 1, 1);
    want(r.plays === 1 && !r.out, 'an avatar created 1 s into the boot, then a power cycle inside one emit: Turn on played ' + r.plays + ' times, with the avatar out of step for ' + r.out + ' frames');
    /* Turn on the app started itself (set or jump), then the agent powered on, at once or 3 s later: it plays once */
    for (const how of ['set', 'jump']) for (const gap of [0, 3]) {
      const ag = L.createAgent({ status: Object.assign({}, CLEAN, { power: 'off' }) }), av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 60; i++) av.tick(1 / 60);
      if (how === 'set') av.set('on'); else av.jump('on', 0);
      let plays = 0, on = null;
      for (let i = 0; i < (2 * ON + 4) * 60; i++) {
        if (i === Math.round(gap * 60)) ag.update({ power: 'on' });
        av.tick(1 / 60);
        const s = av.info();
        if (s.state === 'on' && !s.transition) { if (on == null || s.t < on) plays++; on = s.t; } else if (s.state !== 'on') on = null;
      }
      want(plays === 1, how + '(on), then the agent powered on ' + gap + ' s later: Turn on played ' + plays + ' times');
      av.detach();
    }
    /* jump(id, t) on an avatar that follows an agent keeps t */
    { const ag = L.createAgent(), av = L.createAvatar({ agent: ag }); av.jump('speaking', 2.5); want(av.info().state === 'speaking' && Math.abs(av.info().t - 2.5) < 1e-9, 'jump(speaking, 2.5) on an avatar that follows an agent landed at ' + av.info().state + ' ' + av.info().t); av.detach(); }
    want(!r.out && r.end === r.ag.state, 'with the avatar moved to Idle by set() and a recording started and stopped by a listener as the agent told of it, the avatar was out of step with the agent for ' + r.out + ' frames, and ended in ' + r.end + ' (the agent in ' + r.ag.state + ')');
  }
  /* while Turn on plays with the agent's next state held behind it (or the old picture still clears before Turn on
     begins), the caption keeps Turn on's line, and follows when Turn on hands over, with one 'caption' event a line.
     At 0.5x from dark, with a task finishing just before the boot ends (Complete's hold is over before Turn on is);
     and at 0.1x after power came back mid Turn off, so slow that the boot is over before Turn on has begun: it
     still plays to its end */
  {
    const ON = A.byId('on').len, C = L.CAPTIONS.zh;
    for (const [sp, dark, fps, secs, lines] of [[0.5, true, 60, 30, C.labelled.complete + C.sep + 'x|' + C.idle], [0.1, false, 30, 100, C.labelled.working + C.sep + 'a']]) {
      const ag = L.createAgent({ status: Object.assign({}, CLEAN, dark ? { power: 'off' } : { tasks: [{ kind: 'act', label: 'a' }] }) }), av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 2 * fps; i++) av.tick(1 / fps);
      av.speed = sp;
      if (!dark) { ag.update({ power: 'off' }); for (let i = 0; i < 0.1 * fps; i++) av.tick(1 / fps); }
      ag.update({ power: 'on' });
      const said = []; ag.on('caption', c => said.push(c.text));
      let longest = -1, off = 0, finished = !dark;
      for (let i = 1; i <= secs * fps; i++) {
        if (!finished && i / fps >= ON - 1) { ag.done('x'); finished = true; }
        av.tick(1 / fps);
        const st = av.info(), on = st.state === 'on' && (st.transition || st.t < st.len);
        if (st.state === 'on' && !st.transition) longest = Math.max(longest, st.t);
        if (on !== (ag.caption === C.on)) off++;
      }
      want(longest > ON - 0.05 && !off && said.join('|') === lines, 'Turn on at ' + sp + 'x' + (dark ? ' from dark, with a task finishing as the boot ended,' : ', after power came back mid Turn off,') +
        ' played to ' + longest.toFixed(2) + ' s; the caption was out of step with it for ' + off + ' frames, and said ' + JSON.stringify(said)); av.detach();
    }
  }
  /* Turn on and the agent: power off 3 s into Turn on cuts it short at once, through the agent too; an avatar detached
     while it holds the agent's state behind Turn on shows Turn on's own next state after it; and with two avatars, the
     driver at 0.5x and a follower at full speed, the line is Turn on's until the driver hands over, not the follower */
  {
    const C = L.CAPTIONS.zh, ON = A.byId('on').len;
    {
      const ag = L.createAgent({ status: { power: 'off' } }), av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 60; i++) av.tick(1 / 60);
      ag.update({ power: 'on' }); for (let i = 0; i < 180; i++) av.tick(1 / 60);
      ag.update({ power: 'off' }); av.tick(1 / 60);
      const s = av.info();
      want(s.state === 'off' && !s.held, 'power off 3 s into Turn on left the avatar in ' + s.state + (s.held ? ', holding ' + s.held : '') + ', not cut short'); av.detach();
    }
    {
      const ag = L.createAgent({ status: { power: 'off' } }), av = L.createAvatar({ agent: ag }); av.speed = 0.5;
      for (let i = 0; i < 60; i++) av.tick(1 / 60);
      ag.update({ power: 'on', conversation: 'listening' }); for (let i = 0; i < 10 * 60; i++) av.tick(1 / 60);
      const held = av.info().held;
      av.detach(); for (let i = 0; i < 10 * 60; i++) av.tick(1 / 60);
      want(held === 'listening' && av.info().state === 'idle', 'detached while it held ' + held + ' behind Turn on, the avatar then showed ' + av.info().state + ', not Idle');
    }
    {
      const ag = L.createAgent({ status: Object.assign({}, CLEAN, { power: 'off', tasks: [{ kind: 'act', label: 'a' }] }) });
      const a1 = L.createAvatar({ agent: ag }), a2 = L.createAvatar({ agent: ag }); a1.speed = 0.5;
      for (let i = 0; i < 60; i++) { a1.tick(1 / 60); a2.tick(1 / 60); }
      ag.update({ power: 'on' });
      let off = 0, hand = null;
      for (let i = 1; i <= 20 * 60; i++) {
        a1.tick(1 / 60); a2.tick(1 / 60);
        const s = a1.info(), on = s.state === 'on' && (s.transition || s.t < s.len);
        if (hand == null && !on) hand = i / 60;
        if (on !== (ag.caption === C.on)) off++;
      }
      rule.twoHand = hand;
      want(hand != null && hand > 2 * ON - 0.1 && !off, 'with the driver at 0.5x and a follower at full speed, Turn on\'s line was out of step with the driver for ' + off + ' frames (it handed over ' + (hand == null ? 'never' : hand.toFixed(2) + ' s after the power came on') + ')'); a1.detach(); a2.detach();
    }
  }
  /* Complete is seen through: in the avatar the agent drives, a calm change waits until the tick has landed and
     swelled (SEEN), before it flows back at 4.5 s, and the caption waits with it; an urgent one still cuts in */
  for (const [name, before, after] of [
    ['several tasks', { tasks: [{ kind: 'search', label: 'a' }, { kind: 'long', label: 'b' }] }, ag => ag.done('a')],
    ['a search', { tasks: [{ kind: 'search', label: 'a' }] }, ag => ag.done('a')],
    ['a task', { tasks: [{ kind: 'act', label: 'a' }] }, ag => ag.done('a')],
    ['a reply', { conversation: 'speaking' }, ag => { ag.update({ conversation: null }); ag.done('r'); }],
    ['listening', { conversation: 'listening' }, ag => { ag.update({ conversation: null }); ag.done('x'); }],
    ['an approval', { attention: { label: 'ok?' }, tasks: [{ kind: 'long', label: 'b' }] }, ag => { ag.update({ attention: null }); ag.done('b'); }]]) {
    const ag = L.createAgent({ status: Object.assign({}, CLEAN, before) }), av = L.createAvatar({ agent: ag });
    for (let i = 0; i < 240; i++) av.tick(1 / 60);
    after(ag);
    let left = null, ahead = false, offStep = 0, again = 0;
    ag.on('caption', c => { if (ag.state === 'complete' || c.state === 'complete') again++; });   // Complete's line is said once
    for (let i = 0; i < 9 * 60 && left == null; i++) {
      const was = av.info(); av.tick(1 / 60); const now = av.info();
      if (was.state === 'complete' && !was.transition && now.state !== 'complete') left = was.t;
      if (ag.state !== 'complete' && now.state === 'complete' && !now.transition) ahead = true;
      if ((ag.caption === L.CAPTIONS.zh.complete || ag.caption.startsWith(L.CAPTIONS.zh.labelled.complete + L.CAPTIONS.zh.sep)) !== (ag.state === 'complete')) offStep++;
    }
    /* (left is its clock a frame before: the change comes in the frame that reaches SEEN) */
    want(left != null && left >= L.SEEN.complete - 1 / 60 - 1e-6 && left < 4.5, 'after ' + name + ', Complete was left at ' + (left == null ? 'no time' : left.toFixed(2) + ' s') + ' of its clock, not once its tick had landed and swelled');
    want(!ahead, 'after ' + name + ', the agent left Complete before its avatar did');
    want(!offStep && !again, 'after ' + name + ', the caption was out of step with Complete for ' + offStep + ' frames, and ' + again + ' more lines were sent while it waited');
    av.detach();
  }
  for (const [c, patch] of [['listening', { conversation: 'listening' }], ['thinking', { conversation: 'thinking' }], ['speaking', { conversation: 'speaking' }],
    ['recording', { recording: true }], ['attention', { attention: { label: 'ok?' } }]]) {
    const ag = L.createAgent({ status: Object.assign({}, CLEAN, { tasks: [{ kind: 'act', label: 'a' }] }) }), av = L.createAvatar({ agent: ag });
    for (let i = 0; i < 240; i++) av.tick(1 / 60);
    ag.done('a'); for (let i = 0; i < 120; i++) av.tick(1 / 60);
    ag.update(patch); av.tick(1 / 60);
    want(ag.state === c && av.info().state === c, c + ' came while Complete showed, and did not cut in at once: ' + ag.state + ', ' + av.info().state); av.detach();
  }
  /* Complete's wait follows the avatar, in its own time. SEEN must fall where Complete's own picture stands still
     after its tick has landed and swelled, and before its dots flow back (found from the motion itself). Slowed down,
     the agent waits for the tick, and sped up mid-wait, only for what is left; also with Complete waiting behind a
     slowed Turn on, after a second finish that starts the wait again late in Complete's loop, when a status flickers
     until the loop has begun again, with a short hold, when another avatar takes over driving (and, however often
     new ones do, within one limit), and with the driver slowed and a follower at full speed. An avatar that has
     stopped (paused, at speed 0) is waited for only as long as a twin going on at full speed from the same picture
     would need (behind Turn on, a quarter of a second more at most); one never ticked, while the agent is ticked
     by hand, is let go when the change is due. One slower than a tenth of full speed is waited for, but not for
     ever, a flickering status included, and set() or jump() while Complete waits behind Turn on never leaves the
     agent waiting. */
  {
    const B = A.byId('complete'), SEEN = L.SEEN.complete, LEN = B.len;
    /* where Complete's marks stand still, after 3 s: the longest such stretch (the tick landed and swelled) */
    let still = null;
    {
      const marks = t => L.marksAt(B, t).main.filter(m => !m.empty).map(m => [m.d[I.X], m.d[I.Y], L._util.radius(m.d)]);
      const H = 1 / 240; let prev = marks(3), from = null;
      for (let k = 1; 3 + k * H <= LEN; k++) {
        const t = 3 + k * H, m = marks(t); let v = 0;
        m.forEach((q, i) => { const p = prev[i]; if (p) v = Math.max(v, (Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) + Math.abs(q[2] - p[2])) / H); });
        prev = m;
        if (v < 1e-4) { if (from == null) from = t - H; }
        else if (from != null) { if (!still || t - from > still[1] - still[0]) still = [from, t - H]; from = null; }
      }
      want(still && SEEN >= still[0] - 1e-9 && SEEN + 1 / 60 <= still[1] + 1e-9, 'SEEN.complete (' + SEEN + ' s) is not where Complete\'s picture stands still after its tick has landed and swelled' + (still ? ' (' + still[0].toFixed(3) + '-' + still[1].toFixed(3) + ' s)' : ''));
    }
    const upTo = still ? still[1] : 4.5;
    const agentFor = (patch, o) => L.createAgent(Object.assign({ status: Object.assign({}, CLEAN, patch) }, o || {}));
    /* step the avatar; where Complete's picture is (its clock, in the loop it has reached) when the avatar leaves it */
    const leaving = (av, secs, fps, each) => {
      const dt = 1 / fps; let left = null;
      for (let i = 0; i < Math.round(secs * fps) && left == null; i++) {
        if (each) each(i * dt);
        const was = av.info(); av.tick(dt); const now = av.info();
        if (was.state === 'complete' && !was.transition && now.state !== 'complete') left = was.t;
      }
      return left;
    };
    /* (the clock a frame before it leaves: the change comes in the frame that reaches SEEN; and while the picture is
       still, unless a later finish or a flickering status holds Complete on past it, after its tick has shown in this
       loop) */
    const shown = (left, step, until = upTo) => left != null && left % LEN >= SEEN - step - 1e-6 && left % LEN < until;
    const say = left => left == null ? 'it never left' : 'it left at ' + (left % LEN).toFixed(2) + ' s into its loop';
    for (const sp of [0.5, 0.25]) {
      const ag = agentFor({ tasks: [{ kind: 'act', label: 'a' }] }), av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 240; i++) av.tick(1 / 60);
      av.speed = sp; ag.done('a');
      const left = leaving(av, 60, 60);
      want(shown(left, sp / 60), 'slowed to ' + sp + 'x, Complete was not seen through: ' + say(left)); av.detach();
    }
    /* sped up mid-wait (the demo's speed buttons): it waits only for what is left */
    for (const [a, b, at] of [[0.25, 1, 6], [0.25, 1, 9], [0.25, 1, 12], [0.25, 1, 16], [0.5, 1, 8], [0.25, 2, 12], [0.1, 1, 30]]) {
      const ag = agentFor({ tasks: [{ kind: 'act', label: 'a' }] }), av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 240; i++) av.tick(1 / 60);
      av.speed = a; ag.done('a');
      const left = leaving(av, 90, 60, t => { if (t >= at) av.speed = b; });
      want(shown(left, Math.max(a, b) / 60), 'at ' + a + 'x, then ' + b + 'x ' + at + ' s after the finish, Complete was not seen through: ' + say(left)); av.detach();
    }
    for (const sp of [0.5, 0.25]) {
      const ag = agentFor({ power: 'off' }), av = L.createAvatar({ agent: ag });
      av.speed = sp; for (let i = 0; i < 60; i++) av.tick(1 / 60);
      ag.update({ power: 'on' });
      for (let i = 0; i < 20 * 60 && ag.state === 'on'; i++) av.tick(1 / 60);
      const held = av.info().state === 'on';
      ag.done('x');
      const left = leaving(av, 90, 60);
      want(held && shown(left, sp / 60), 'a task finished as the boot ended, with Turn on slowed to ' + sp + 'x still playing' + (held ? '' : ' (it was not)') + ', and Complete was not seen through: ' + say(left)); av.detach();
    }
    /* a second finish as Complete's own clock reaches c s (Complete shown, the change into it over), so its place in
       the loop does not hang on how long the change takes: from 1 s to the last frame before the tick, where with
       the 3.2 s hold the change comes due just past the loop's seam and the wait runs on to the next loop's tick (the
       longest); with a 6 s hold, past the tick too, to 5.5 s. The second finish must come before Complete is left,
       Complete must stay for its hold again, and be left only once a tick has shown */
    let longest = 0;
    for (const [fps, hold, last] of [[60, 3.2, 4], [20, 3.2, 4], [60, 6, 5.5]]) {
      const cs = [SEEN - 1 / fps]; for (let c = 1; c <= last + 1e-9; c += 0.25) cs.push(c);
      for (const c of cs) {
        const ag = agentFor({ tasks: [{ kind: 'search', label: 'a' }, { kind: 'search', label: 'b' }] }, { completeHold: hold });
        const av = L.createAvatar({ agent: ag });
        for (let i = 0; i < 4 * fps; i++) av.tick(1 / fps);
        ag.done('a'); let second = null, t = 0;
        const left = leaving(av, 40, fps, at => {
          const i = av.info(); t = at;
          if (second == null && i.state === 'complete' && !i.transition && i.t >= c - 1e-9) { ag.done('b'); second = at; }
        });
        if (second != null && hold === 3.2 && fps === 60) longest = Math.max(longest, t - second);
        want(second != null && t - second >= hold - 1e-6 && shown(left, 1 / fps, LEN), 'a second finish at ' + c.toFixed(2) + ' s of Complete\'s clock (' + fps + ' fps, completeHold ' + hold + ' s): ' +
          (second == null ? 'it never came, as Complete was left first (' + say(left) + ')' : 'Complete was not held for its hold again, or not seen through: ' + say(left) + ', ' + (t - second).toFixed(2) + ' s after it')); av.detach();
      }
    }
    /* a second finish as Complete's clock reaches c0, then the tasks flip between two kinds every 0.2 s, n times, from
       the end of its hold: the change comes due only once the loop has begun again, and waits for that loop's tick */
    for (const [c0, n] of [[1, 18], [2, 14], [3, 8]]) {
      const ag = agentFor({ tasks: [{ kind: 'search', label: 'a' }, { kind: 'search', label: 'b' }] }), av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 240; i++) av.tick(1 / 60);
      ag.done('a'); let at2 = null, flips = 0;
      const left = leaving(av, 40, 60, t => {
        const i = av.info();
        if (at2 == null && i.state === 'complete' && !i.transition && i.t >= c0) { ag.done('b'); at2 = t; }
        if (at2 != null && flips < n && t >= at2 + ag.completeHold + 0.2 * flips) { ag.update({ tasks: [{ kind: flips % 2 ? 'search' : 'act', label: 'c' }] }); flips++; }
      });
      want(shown(left, 1 / 60, LEN), 'a status that flickered ' + n + ' times after a second finish at ' + c0 + ' s of Complete\'s loop, and Complete was not seen through: ' + say(left)); av.detach();
    }
    /* the status keeps changing faster than the debounce from just after the change comes due, each change replacing
       the one waiting before its debounce is over, for 12-14 s and 240 s (at 0.5x, for 13-30 s and 240 s; at exactly
       0.1x, where the floor of a tenth of real time must not count, for 400 s), then settles; also with a 1 s debounce
       and changes every 0.4-0.98 s. The agent waits for no tick through those debounces, so they do not use up
       its one limit, and Complete is still left only once a tick has shown in its loop */
    let flickers = 0;
    {
      const KINDS = ['act', 'long', 'remember', 'transcribe'], spread = k => 0.4 + 0.58 * (k * 0.6180339887 % 1);
      for (const [sp, db, secs] of [[1, 0, 12], [1, 0, 13], [1, 0, 14], [0.5, 0, 13], [0.5, 0, 28], [0.5, 0, 30], [1, 1, 12], [1, 1, 14], [0.5, 1, 28], [0.5, 1, 30], [1, 0, 240], [0.5, 0, 240], [0.1, 0, 400]]) {
        const ag = agentFor({ tasks: [{ kind: 'search', label: 'a' }] }, db ? { debounce: db } : null), av = L.createAvatar({ agent: ag });
        for (let i = 0; i < 240; i++) av.tick(1 / 60);
        av.speed = sp; ag.done('a');
        const from = ag.completeHold + ag.debounce + 0.05; let next = from, k = 0;
        const left = leaving(av, from + secs + (sp < 0.2 ? 90 : 40), 60, t => {
          if (t >= next - 1e-9 && t < from + secs) { ag.update({ tasks: [{ kind: KINDS[k % 4], label: 'b' }] }); k++; next += db ? spread(k) : 0.2; }
        });
        flickers++;
        want(shown(left, sp / 60, LEN), 'at ' + sp + 'x, with the tasks changing every ' + (db ? '0.4-0.98 s (a ' + db + ' s debounce)' : '0.2 s') + ' for ' + secs + ' s from just after the change came due, Complete was not seen through: ' + say(left)); av.detach();
      }
    }
    /* a busy agent: a task finishes once a loop, as Complete's clock reaches 3.6 s, while the agent waits for the tick
       (with a 4.2 s completeHold the change comes due early in the next loop), eight times: each wait starts afresh,
       so the waits do not add up to the limit, and the last tick is still seen through */
    {
      const n = 8, ag = agentFor({ tasks: Array.from({ length: n + 1 }, (_, j) => ({ kind: 'search', label: 'k' + j })) }, { completeHold: 4.2 });
      const av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 240; i++) av.tick(1 / 60);
      ag.done('k0'); let done = 1, firedIn = -1;
      const left = leaving(av, 150, 60, () => {
        const i = av.info();
        if (done < n && i.state === 'complete' && !i.transition && Math.floor(i.t / LEN) > firedIn && i.t % LEN >= 3.6) { ag.done('k' + done); done++; firedIn = Math.floor(i.t / LEN); }
      });
      want(done === n && shown(left, 1 / 60, LEN), 'tasks that finished once a loop, ' + n + ' in all (' + done + ' did), each while the agent waited for the tick, and Complete was not seen through: ' + say(left)); av.detach();
    }
    /* a short hold: the change comes due while the old picture still gathers into the dot */
    for (const [name, before, after] of [['Orb-solving', { tasks: [{ kind: 'long', label: 'a' }] }, ag => ag.done('a')], ['Scheduling', { tasks: [{ kind: 'schedule', label: 'a' }] }, ag => ag.done('a')],
      ['Recording', { recording: true }, ag => { ag.update({ recording: false }); ag.done('x'); }], ['Working', { tasks: [{ kind: 'act', label: 'a' }] }, ag => ag.done('a')]]) {
      const ag = agentFor(before, { completeHold: 0.1, debounce: 0, minDwell: 0 }), av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 240; i++) av.tick(1 / 60);
      after(ag);
      const left = leaving(av, 20, 60);
      want(shown(left, 1 / 60), 'with a 0.1 s completeHold after ' + name + ', Complete was not seen through: ' + say(left)); av.detach();
    }
    /* another avatar takes over driving as the first nears its tick (at c s of its own Complete, so whatever the
       change into Complete takes): the agent waits for the new one, which starts Complete afresh */
    for (const c of [SEEN - 1.7, SEEN - 0.6, SEEN - 0.2]) {
      const ag = agentFor({ tasks: [{ kind: 'act', label: 'a' }] }), a1 = L.createAvatar({ agent: ag });
      for (let i = 0; i < 240; i++) a1.tick(1 / 60);
      ag.done('a');
      for (let i = 0; i < 20 * 60; i++) { const s1 = a1.info(); if (s1.state === 'complete' && !s1.transition && s1.t >= c) break; a1.tick(1 / 60); }
      const a2 = L.createAvatar({ agent: ag });
      for (let i = 0; i < 3; i++) { a1.tick(1 / 60); a2.tick(1 / 60); }
      a1.detach();
      const left = leaving(a2, 20, 60);
      want(ag.state !== 'complete' && shown(left, 1 / 60), 'a new avatar took over driving at ' + c.toFixed(1) + ' s of the first one\'s Complete, and its own Complete was not seen through: ' + say(left)); a2.detach();
    }
    /* new avatars keep taking over, every 1, 2 or 4 s, each starting Complete afresh: the wait still ends within its
       one limit, 14.8 s of the driver's own time from when the change came due (and a frame for each new driver) */
    const most = A.byId('on').len + 2 + SEEN + 1, dueAt = (ag0 => ag0.completeHold + ag0.debounce)(agentFor({}));
    let swapsGone = [];
    for (const every of [1, 2, 4]) {
      const ag = agentFor({ tasks: [{ kind: 'act', label: 'a' }] }); let av = L.createAvatar({ agent: ag }), gone = null;
      for (let i = 0; i < 240; i++) av.tick(1 / 60);
      ag.done('a');
      for (let i = 1; i <= 60 * 60 && gone == null; i++) {
        if (i % Math.round(every * 60) === 0) { const nu = L.createAvatar({ agent: ag }); av.detach(); av = nu; }
        av.tick(1 / 60); if (ag.state !== 'complete') gone = i / 60;
      }
      av.detach(); swapsGone.push(gone);
      want(gone != null && gone <= dueAt + most + 0.5, 'with a new avatar taking over every ' + every + ' s, the agent stayed in Complete ' + (gone == null ? 'for good' : gone.toFixed(2) + ' s'));
    }
    /* two avatars for good, the driver (the first) at 0.25x and a follower at 1x: the agent waits for the driver */
    {
      const ag = agentFor({ tasks: [{ kind: 'act', label: 'a' }] }), a1 = L.createAvatar({ agent: ag }), a2 = L.createAvatar({ agent: ag });
      for (let i = 0; i < 240; i++) { a1.tick(1 / 60); a2.tick(1 / 60); }
      a1.speed = 0.25; ag.done('a');
      let d = null;
      for (let i = 0; i < 60 * 60 && d == null; i++) { const was = a1.info(); a1.tick(1 / 60); a2.tick(1 / 60); if (ag.state !== 'complete') d = was; }
      want(d && d.state === 'complete' && !d.transition && shown(d.t, 0.25 / 60), 'with the driver at 0.25x and a follower at 1x, the agent left Complete as the driver showed ' +
        (!d ? 'it still (60 s)' : d.state + (d.transition ? ', mid-change' : ' at ' + (d.t % LEN).toFixed(2) + ' s'))); a1.detach(); a2.detach();
    }
    /* the driver paused early in Complete, a follower going on; once the change is due the driver is detached, and the
       follower, further on in Complete, takes over: it is taken to be moving, so its own tick is waited for (how long
       the paused one stood still counts for nothing) */
    {
      const ag = agentFor({ tasks: [{ kind: 'act', label: 'a' }] }), a1 = L.createAvatar({ agent: ag }), a2 = L.createAvatar({ agent: ag });
      for (let i = 0; i < 240; i++) { a1.tick(1 / 60); a2.tick(1 / 60); }
      ag.done('a');
      for (let i = 0; i / 60 < dueAt + 0.2; i++) {
        const s1 = a1.info(); if (s1.state === 'complete' && !s1.transition && s1.t >= SEEN - 3.5) a1.paused = true;
        a1.tick(1 / 60); a2.tick(1 / 60);
      }
      const held = a1.paused && ag.state === 'complete';
      a1.detach();
      const left = leaving(a2, 20, 60);
      want(held && shown(left, 1 / 60), 'the driver paused early in Complete and detached once the change was due' + (held ? '' : ' (it was not held so long)') +
        ', and the follower that took over had its Complete seen through: ' + say(left)); a2.detach();
    }
    /* set() or jump() while Complete waits behind a slowed Turn on: the avatar drops what it held (with a long hold, so
       the agent has not moved on and cleared it itself), and the agent moves on when the change is due */
    for (const [how, hold] of [['set', 3.2], ['jump', 3.2], ['set', 30], ['jump', 30]]) {
      const ag = agentFor({ power: 'off' }, { completeHold: hold }), av = L.createAvatar({ agent: ag });
      av.speed = 0.5; for (let i = 0; i < 60; i++) av.tick(1 / 60);
      ag.update({ power: 'on' });
      for (let i = 0; i < 20 * 60 && ag.state === 'on'; i++) av.tick(1 / 60);
      ag.done('x');
      for (let i = 0; i < 60; i++) av.tick(1 / 60);
      const was = av.info().held;
      av[how]('idle');
      let gone = null, after;
      for (let i = 1; i <= 40 * 60 && gone == null; i++) {
        av.tick(1 / 60);
        if (after === undefined && !av.info().transition) after = av.info().held;
        if (ag.state !== 'complete') gone = 1 + i / 60;
      }
      const due = ag.completeHold + ag.debounce;
      want(was === 'complete' && gone != null && gone <= due + 2 / 60 + 1e-6 && (hold < 10 || after == null), how + "('idle') while Complete waited behind Turn on (held: " + was + ') left the agent in Complete ' + (gone == null ? 'for good' : gone.toFixed(2) + ' s after the finish (due at ' + due.toFixed(2) + ' s)') + ', and the avatar then held ' + after); av.detach();
    }
    /* an avatar that has stopped (paused, or at speed 0) is waited for only as long as one at full speed would still
       need from the picture it stopped on: the agent leaves Complete when a twin's agent does (to a frame or two), the
       twin going on at full speed from the same picture; one never ticked is let go when the change is due */
    const due = (ag0 => ag0.completeHold + ag0.debounce)(agentFor({}));
    const stopRun = (how, sp, stop, twin) => {
      const ag = agentFor({ tasks: [{ kind: 'act', label: 'a' }] }), av = L.createAvatar({ agent: ag }), never = how === 'never ticked';
      av.speed = sp;
      const tick = never ? () => ag.tick(1 / 60) : () => av.tick(1 / 60);
      for (let i = 0; i < 240; i++) tick();
      ag.done('a');
      let gone = null, at = null;
      for (let i = 1; i <= 60 * 60 && gone == null; i++) {
        if (at == null && stop((i - 1) / 60, av.info())) {
          at = (i - 1) / 60;
          if (twin) { av.speed = 1; av.paused = false; } else if (how === 'at speed 0') av.speed = 0; else if (!never) av.paused = true;
        }
        tick(); if (ag.state !== 'complete') gone = i / 60;
      }
      av.detach();
      return { gone, at };
    };
    const after = s => t => t >= s - 1e-9, inChange = c => (t, i) => i.state === 'complete' && i.transition && i.clock >= c;
    const atClock = c => (t, i) => i.state === 'complete' && !i.transition && i.t >= c;
    let stopCases = 0;
    for (const [how, sp, stop, where] of [['paused', 1, after(0), 'at the finish'], ['paused', 0.25, after(0), 'at the finish'],
      ['at speed 0', 1, after(0), 'at the finish'], ['paused', 1, inChange(-0.1), 'in the change, 0.1 s before Complete\'s clock starts'],
      ['paused', 0.5, inChange(0.2), 'in the change, at 0.2 s of Complete\'s clock'], ['paused', 1, atClock(1), 'at 1 s of Complete'],
      ['at speed 0', 0.25, atClock(3.9), 'at 3.9 s of Complete'], ['paused', 1, after(4), '4 s after the finish'],
      ['paused', 0.5, after(6), '6 s after the finish']]) {
      const r = stopRun(how, sp, stop, false), w = stopRun(how, sp, stop, true);
      stopCases++;
      want(r.at != null && r.gone != null && w.gone != null && r.at < r.gone && Math.abs(r.gone - w.gone) <= 2 / 60 + 1e-6,
        'an avatar ' + how + ' (' + sp + 'x) ' + where + ' held the agent in Complete ' + (r.gone == null ? 'for good' : r.gone.toFixed(2) + ' s after the finish') +
        ', where one going on at full speed from there held it ' + (w.gone == null ? 'for good' : w.gone.toFixed(2) + ' s') + (r.at == null ? ' (it never stopped)' : ''));
    }
    for (const sp of [1, 0.1]) {
      const r = stopRun('never ticked', sp, after(0), false);
      want(r.gone != null && r.gone >= due - 1e-6 && r.gone <= due + 2 / 60 + 1e-6, 'an avatar never ticked (' + sp + 'x) held the agent in Complete ' + (r.gone == null ? 'for good' : r.gone.toFixed(2) + ' s after the finish (due at ' + due.toFixed(2) + ' s)'));
    }
    /* stopped while Turn on plays with Complete waiting behind it (at 0.5x from dark), or while the old picture still
       clears before Turn on begins (at 0.1x after a power cycle): no sooner than a twin going on at full speed shows
       the tick, and at most a quarter of a second later, which the wait allows for the change into Complete after
       Turn on (it takes about 0.06 s) */
    let behindOn = [];
    for (const [sp, dark] of [[0.5, true], [0.1, false]]) {
      const run = twin => {
        const ag = agentFor(dark ? { power: 'off' } : { tasks: [{ kind: 'act', label: 'a' }] }), av = L.createAvatar({ agent: ag });
        av.speed = sp; for (let i = 0; i < 60; i++) av.tick(1 / 60);
        if (!dark) { ag.update({ power: 'off' }); for (let i = 0; i < 6; i++) av.tick(1 / 60); }
        ag.update({ power: 'on' });
        for (let i = 0; i < 20 * 60 && ag.state === 'on'; i++) av.tick(1 / 60);
        ag.done(dark ? 'x' : 'a');
        const held = av.info().held, clears = av.info().transition;
        if (twin) av.speed = 1; else av.paused = true;
        let gone = null;
        for (let i = 1; i <= 60 * 60 && gone == null; i++) { av.tick(1 / 60); if (ag.state !== 'complete') gone = i / 60; }
        av.detach();
        return { gone, held, clears };
      };
      const r = run(false), w = run(true);
      if (r.gone != null && w.gone != null) behindOn.push(r.gone - w.gone);
      want(r.held === 'complete' && r.clears === !dark && r.gone != null && w.gone != null && r.gone >= w.gone - 2 / 60 - 1e-6 && r.gone <= w.gone + 0.25 + 2 / 60 + 1e-6,
        'an avatar paused while ' + (dark ? 'Turn on played' : 'the old picture cleared before Turn on') + ' at ' + sp + 'x, with Complete held behind it (' + r.held + '), held the agent ' + (r.gone == null ? 'for good' : r.gone.toFixed(2) + ' s') + ', where one going on at full speed held it ' + (w.gone == null ? 'for good' : w.gone.toFixed(2) + ' s'));
    }
    /* paused for less than it still needs, then going on: the tick is still waited for */
    for (const [c, secs] of [[2, 1.5], [0.5, 3]]) {
      const ag = agentFor({ tasks: [{ kind: 'act', label: 'a' }] }), av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 240; i++) av.tick(1 / 60);
      ag.done('a');
      let from = null;
      const left = leaving(av, 30, 60, t => {
        const i = av.info();
        if (from == null && i.state === 'complete' && !i.transition && i.t >= c) { from = t; av.paused = true; }
        else if (from != null && t >= from + secs) av.paused = false;
      });
      want(from != null && shown(left, 1 / 60), 'paused ' + secs + ' s at ' + c + ' s into Complete\'s loop, then going on, and Complete was not seen through: ' + say(left)); av.detach();
    }
    /* one slower than a tenth of full speed: at 0.05x the tick is still waited for; at 0.02x the wait ends */
    {
      const ag = agentFor({ tasks: [{ kind: 'act', label: 'a' }] }), av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 240; i++) av.tick(1 / 60);
      av.speed = 0.05; ag.done('a');
      const left = leaving(av, 200, 30);
      want(shown(left, 0.05 / 30), 'at 0.05x, Complete was not seen through: ' + say(left)); av.detach();
    }
    /* at 0.05x, with the tasks changing every 0.2 s for a minute from just after the change comes due: only a tenth of
       real time counts through those debounces, so the tick is still waited for (the wait can end before it only once
       the floor's limit is used up, about 148 s after the change came due) */
    {
      const ag = agentFor({ tasks: [{ kind: 'search', label: 'a' }] }), av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 240; i++) av.tick(1 / 60);
      av.speed = 0.05; ag.done('a');
      const from = ag.completeHold + ag.debounce + 0.05; let next = from, k = 0;
      const left = leaving(av, 200, 30, t => { if (t >= next - 1e-9 && t < from + 60) { ag.update({ tasks: [{ kind: k++ % 2 ? 'act' : 'long', label: 'b' }] }); next += 0.2; } });
      flickers++;
      want(shown(left, 0.05 / 30, LEN), 'at 0.05x, with the tasks changing every 0.2 s for a minute, Complete was not seen through: ' + say(left)); av.detach();
    }
    let slowest = null;
    {
      const ag = agentFor({ tasks: [{ kind: 'act', label: 'a' }] }), av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 240; i++) av.tick(1 / 60);
      av.speed = 0.02; ag.done('a');
      for (let i = 1; i <= 400 * 30 && slowest == null; i++) { av.tick(1 / 30); if (ag.state !== 'complete') slowest = i / 30; }
      want(slowest != null && slowest < 160, 'at 0.02x, the agent waited ' + (slowest == null ? 'for good' : slowest.toFixed(1) + ' s') + ' in Complete'); av.detach();
    }
    /* the same with the tasks changing kind every 0.3 s from the end of the hold: each change replaces the one waiting
       (after its debounce), and the wait still ends within the one limit */
    let flicker = null;
    {
      const ag = agentFor({ tasks: [{ kind: 'act', label: 'a' }] }), av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 240; i++) av.tick(1 / 60);
      av.speed = 0.02; ag.done('a');
      for (let i = 1, k = 0; i <= 400 * 30 && flicker == null; i++) {
        if (i / 30 >= ag.completeHold + 0.1 + 0.3 * k) ag.update({ tasks: [{ kind: k++ % 2 ? 'act' : 'search', label: 'b' }] });
        av.tick(1 / 30); if (ag.state !== 'complete') flicker = i / 30;
      }
      want(flicker != null && flicker < 160, 'at 0.02x, with the tasks changing kind every 0.3 s, the agent waited ' + (flicker == null ? 'for good' : flicker.toFixed(1) + ' s') + ' in Complete'); av.detach();
    }
    console.log('  ' + 'SEEN (' + SEEN + ' s) falls where Complete stands still (' + (still ? still[0].toFixed(2) + '-' + still[1].toFixed(2) : '?') + ' s); Complete is seen through slowed down and sped up,');
    console.log('  ' + 'behind Turn on, after a second finish (up to ' + longest.toFixed(2) + ' s at 1x), finishes once a loop, a flickering status (and ' + flickers + ' that flicker');
    console.log('  ' + 'for 12-60 s, 240 s and 400 s from just after the change comes due, at 1x, 0.5x, 0.1x and 0.05x), a short hold, a new driver');
    console.log('  ' + '(new ones every 1-4 s let it go at ' + swapsGone.map(g => g == null ? '?' : g.toFixed(1)).join(', ') + ' s) and a slowed driver with a fast follower; paused and going on again;');
    console.log('  ' + 'a stopped avatar holds the agent as long as one going on at full speed (' + stopCases + ' cases; behind Turn on +' + behindOn.map(g => g.toFixed(2)).join(', +') + ' s), one never');
    console.log('  ' + 'ticked until the change is due, and one at 0.02x for ' + (slowest == null ? '?' : slowest.toFixed(0)) + ' s (' + (flicker == null ? '?' : flicker.toFixed(0)) + ' s with a flickering status)');
  }
  /* ---------- the one-shots: Stumble, Found and Hop ----------
     Each is held as Complete is: the agent keeps it as long as its picture (a timer of its length) and, in the avatar
     it drives, until that picture has played to its end (SEEN), then goes to whatever the status gives, so the avatar
     hands over to the state underneath. Over Working and from Idle, at 1x and 0.5x, paused for a moment, and paused
     for good (held as long as a twin going on at full speed), with the caption in step; the power, a recording, the
     conversation and an approval cut in at once; another task, and a finish, wait for it; one asked for again while
     it shows plays once; the power going off clears them, and failed() and hop() are ignored while it is off (with
     Turn on sped up to 0.96 s for those, shorter than the one-shots, so a timer left running would show); with
     no avatar each is held for its length and the debounce */
  const shots = { cases: 0, left: {}, plain: {} };
  {
    const C = L.CAPTIONS.zh, LEN = id => A.byId(id).len;
    const LINE = { stumble: C.stumble, found: C.found, hop: C.hop.acknowledged };
    /* how each is asked for, from a status whose state, once it has played, is Working (over) or Idle (idle) */
    const KICK = {
      stumble: { over: { tasks: [{ kind: 'act', label: 'a' }, { kind: 'act', label: 'b' }] }, idle: { tasks: [{ kind: 'act', label: 'a' }] }, kick: ag => ag.failed('a') },
      found: { over: { tasks: [{ kind: 'act', label: 'a' }], reach: 'lost' }, idle: { reach: 'lost' }, kick: ag => ag.update({ reach: null }) },
      hop: { over: { tasks: [{ kind: 'act', label: 'a' }] }, idle: {}, kick: ag => ag.hop('acknowledged') }
    };
    /* one avatar following an agent, the one-shot asked for after 4 s; each(t, r) runs before each frame. Gives the
       avatar's clock in the one-shot the frame before it left it, when the agent left it, whether the agent left it
       first, the frames in which the caption said the one-shot's line while the agent was elsewhere (or not while it
       was there), the agent's states in turn, and where it ended */
    const play = (id, from, o = {}) => {
      const K = KICK[id], ag = L.createAgent({ status: Object.assign({}, CLEAN, K[from]), completeHold: o.hold }), av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 240; i++) av.tick(1 / 60);
      av.speed = o.sp || 1;
      K.kick(ag);
      const r = { ag, av, asked: ag.state, left: null, gone: null, ahead: false, offStep: 0, states: [ag.state] };
      for (let i = 0; i < (o.secs || 20) * 60; i++) {
        const was = av.info();
        if (o.each) o.each(i / 60, r);
        av.tick(1 / 60); const now = av.info();
        if (r.left == null && was.state === id && !was.transition && now.state !== id) r.left = was.t;
        if (ag.state !== id && now.state === id && !now.transition) r.ahead = true;
        if (r.gone == null && ag.state !== id) r.gone = (i + 1) / 60;
        if (ag.state !== r.states[r.states.length - 1]) r.states.push(ag.state);
        if ((ag.caption === LINE[id]) !== (ag.state === id)) r.offStep++;
      }
      r.end = ag.state; r.shows = av.info().state; av.detach();
      return r;
    };
    const tell = r => (r.left == null ? 'the avatar never left it' : 'the avatar left it at ' + r.left.toFixed(2) + ' s') + ', the agent ' + (r.gone == null ? 'never left it' : 'left it ' + r.gone.toFixed(2) + ' s after it was asked for') + (r.ahead ? ' (the agent first)' : '') + ', going ' + r.states.join(' > ') + ' and ending on ' + r.end + ' / ' + r.shows;
    const whole = (r, id, sp) => r.left != null && r.left >= LEN(id) - (sp || 1) / 60 - 1e-6 && !r.ahead;
    for (const id of ['stumble', 'found', 'hop']) {
      for (const [from, sp, under] of [['over', 1, 'working'], ['over', 0.5, 'working'], ['idle', 1, 'idle'], ['idle', 0.5, 'idle']]) {
        const r = play(id, from, { sp, secs: 30 }); shots.cases++;
        if (sp === 1) shots.left[id + ' ' + from] = [r.left, r.gone];
        want(r.asked === id && whole(r, id, sp) && !r.offStep && r.end === under && r.shows === under && r.states.join() === id + ',' + under,
          id + ' ' + (from === 'over' ? 'over Working' : 'from Idle') + ' at ' + sp + 'x (' + LEN(id).toFixed(2) + ' s) did not play to its end and hand over: asked for, the agent showed ' + r.asked + '; ' + tell(r) + '; the caption was out of step for ' + r.offStep + ' frames');
      }
      /* paused for a moment (0.5 s at 1 s into it), then going on */
      {
        let from = null;
        const r = play(id, 'over', { each: (t, r) => { const i = r.av.info(); if (from == null && i.state === id && !i.transition && i.t >= 1) { from = t; r.av.paused = true; } else if (from != null && t >= from + 0.5) r.av.paused = false; } });
        shots.cases++;
        want(from != null && whole(r, id) && !r.offStep && r.end === 'working', id + ' paused for 0.5 s at 1 s into it, then going on, was not played to its end: ' + tell(r));
      }
      /* paused for good at 1 s into it: the agent waits as long as for a twin going on at full speed from there */
      {
        const gone = pause => play(id, 'over', { each: (t, r) => { const i = r.av.info(); if (pause && !r.av.paused && i.state === id && !i.transition && i.t >= 1) r.av.paused = true; } }).gone;
        const g = gone(true), w = gone(false); shots.cases++;
        shots.left[id + ' paused'] = [g, w];
        want(g != null && w != null && Math.abs(g - w) <= 2 / 60 + 1e-6, id + ' paused for good at 1 s into it held the agent ' + (g == null ? 'for good' : g.toFixed(2) + ' s') + ', where a twin going on at full speed held it ' + (w == null ? 'for good' : w.toFixed(2) + ' s'));
      }
      /* the urgent statuses cut in at once, at 1 s into it */
      for (const [c, patch] of [['listening', { conversation: 'listening' }], ['recording', { recording: true }], ['attention', { attention: { label: 'ok?' } }], ['off', { power: 'off' }]]) {
        let cut = null;
        const r = play(id, 'over', { secs: 6, each: (t, r) => { const i = r.av.info(); if (!cut && i.state === id && !i.transition && i.t >= 1) { r.ag.update(patch); cut = { agent: r.ag.state, avatar: r.av.info().state }; } } });
        shots.cases++;
        want(cut && cut.agent === c && cut.avatar === c && r.left != null && r.left < 1.05, c + ' 1 s into ' + id + ' did not cut in at once: ' + (cut ? 'the agent showed ' + cut.agent + ', the avatar ' + cut.avatar : 'it never came') + '; ' + tell(r));
      }
      /* another task waits for it, and so does a finish, asked early or late in it: Complete shows after it for its
         whole hold (completeHold, which starts once the one-shot has played), then Idle; with a completeHold of 0,
         until its tick has landed and swelled (SEEN), as at rest */
      for (const [what, at, kick, states, hold] of [['another task', 0.5, ag => ag.update({ tasks: [{ kind: 'search', label: 's' }] }), id + ',orb-searching'],
        ['a finish', 0.5, ag => ag.done('z'), id + ',complete,idle'], ['a finish', LEN(id) - 0.6, ag => ag.done('z'), id + ',complete,idle'],
        ['a finish with a completeHold of 0', 0.5, ag => ag.done('z'), id + ',complete,idle', 0]]) {
        let asked = false, inC = null, outC = null;
        const r = play(id, 'over', { secs: 25, hold, each: (t, r) => {
          const i = r.av.info();
          if (!asked && i.state === id && !i.transition && i.t >= at) { kick(r.ag); asked = true; }
          if (inC == null && r.ag.state === 'complete') inC = t; else if (inC != null && outC == null && r.ag.state !== 'complete') outC = t; } });
        shots.cases++;
        const held = inC != null && outC != null ? outC - inC : null, fin = what.startsWith('a finish'), need = hold === 0 ? L.SEEN.complete : r.ag.completeHold;
        want(asked && whole(r, id) && r.states.join() === states && (!fin || held != null && held >= need - 1 / 60),
          what + ' ' + at.toFixed(2) + ' s into ' + id + ' did not wait for it' + (fin ? ' and show Complete for its whole hold (it showed ' + (held == null ? 'never, or for good' : held.toFixed(2) + ' s') + ')' : '') + ': ' + tell(r));
      }
    }
    /* asked for again 1 s into it: it plays once, and the agent leaves it with the avatar (the second failure takes
       the last task off) */
    for (const [id, again, end] of [['stumble', ag => ag.failed('b'), 'idle'], ['hop', ag => ag.hop('reminder'), 'working'], ['found', ag => { ag.update({ reach: 'lost' }); ag.update({ reach: null }); }, 'working']]) {
      let asked = false, starts = 0, last = null;
      const r = play(id, 'over', { each: (t, r) => {
        const i = r.av.info();
        if (i.state === id && !i.transition) { if (last != null && i.t < last - 1e-9) starts++; last = i.t; }
        if (!asked && i.state === id && !i.transition && i.t >= 1) { again(r.ag); asked = true; } } });
      shots.cases++;
      want(asked && !starts && whole(r, id) && r.states.join() === id + ',' + end, id + ' asked for again 1 s into it did not play once: it began again ' + starts + ' times; ' + tell(r));
    }
    /* the power going off clears them, and failed() and hop() are ignored while it is off; Turn on sped up so that
       a timer left running would outlast it */
    const on = A.byId('on'), sped = on.tuned ? on.tuned.speed : 1, onLen = on.len;
    try {
      A.tune(on, { speed: 8 });
      for (const [id, kick] of [['stumble', ag => ag.failed()], ['found', ag => { ag.update({ reach: 'lost' }); ag.update({ reach: null }); }], ['hop', ag => ag.hop('summary')]]) {
        const ag = L.createAgent({ status: Object.assign({}, CLEAN) }); step(ag, 1);
        kick(ag); const asked = ag.state; step(ag, 0.2); ag.update({ power: 'off' }); step(ag, 0.1); ag.update({ power: 'on' });
        const seen = []; for (let i = 0; i < Math.round((on.len + 1.5) * 60); i++) { ag.tick(1 / 60); if (ag.state !== seen[seen.length - 1]) seen.push(ag.state); }
        shots.cases++;
        want(0.3 + on.len < LEN(id) - 0.3 && asked === id && seen.join() === 'on,idle', 'a power cycle 0.2 s into ' + id + ' did not clear it: asked for, it showed ' + asked + '; after it the agent went ' + seen.join(' > '));
      }
      for (const [what, kick] of [['failed()', ag => ag.failed('a')], ['hop()', ag => ag.hop('acknowledged')]]) {
        const ag = L.createAgent({ status: Object.assign({}, CLEAN, { tasks: [{ kind: 'act', label: 'a' }] }) }); step(ag, 1);
        ag.update({ power: 'off' }); step(ag, 0.5); kick(ag); const off = ag.state, tasks = ag.status.tasks.length;
        step(ag, 0.1); ag.update({ power: 'on' });
        const seen = []; for (let i = 0; i < Math.round((on.len + 1.5) * 60); i++) { ag.tick(1 / 60); if (ag.state !== seen[seen.length - 1]) seen.push(ag.state); }
        shots.cases++;
        want(off === 'off' && tasks === 1 && seen.join() === 'on,working', what + ' while the power was off was not ignored: the agent showed ' + off + ' with ' + tasks + ' tasks, then went ' + seen.join(' > '));
      }
    } finally { A.tune(on, { speed: sped }); }
    want(on.len === onLen, 'Turn on was not put back as it was: ' + on.len + ' s, not ' + onLen + ' s');
    /* done() while the power is off still takes its task off; the finish it asks for runs out behind Turn on (7.68 s),
       unless completeHold outlasts it (9 s here: Complete shows after Turn on for what is left of its hold) */
    for (const [hold, after] of [[3.2, 'on,idle'], [9, 'on,complete,idle']]) {
      const ag = L.createAgent({ status: Object.assign({}, CLEAN, { tasks: [{ kind: 'act', label: 'a' }] }), completeHold: hold }); step(ag, 1);
      ag.update({ power: 'off' }); step(ag, 0.5); ag.done('a'); const off = ag.state, tasks = ag.status.tasks.length;
      step(ag, 0.1); ag.update({ power: 'on' });
      const seen = []; for (let i = 0; i < Math.round((on.len + 4) * 60); i++) { ag.tick(1 / 60); if (ag.state !== seen[seen.length - 1]) seen.push(ag.state); }
      want(off === 'off' && tasks === 0 && seen.join() === after, 'done() while the power was off (completeHold ' + hold + ' s): the agent showed ' + off + ' with ' + tasks + ' tasks, then went ' + seen.join(' > ') + ', not ' + after.split(',').join(' > '));
    }
    /* with no avatar, each is held for its length, then the debounce */
    for (const id of ['stumble', 'found', 'hop']) {
      const ag = L.createAgent({ status: Object.assign({}, CLEAN, KICK[id].idle) }); step(ag, 2);
      KICK[id].kick(ag); const s0 = ag.state; let t = 0; while (ag.state === id && t < 20) { ag.tick(1 / 60); t += 1 / 60; }
      shots.plain[id] = t; shots.cases++;
      want(s0 === id && Math.abs(t - LEN(id) - ag.debounce) <= 2 / 60 + 1e-6, 'with no avatar, ' + id + ' showed ' + (s0 === id ? 'for ' + t.toFixed(2) + ' s, not its ' + LEN(id).toFixed(2) + ' s and the debounce' : 'not at all (' + s0 + ')'));
    }
    /* with no avatar, a finish asked 0.3 s into each still shows Complete after it (after minDwell), a completeHold of
       0 too */
    for (const id of ['stumble', 'found', 'hop']) for (const hold of [3.2, 0]) {
      const ag = L.createAgent({ status: Object.assign({}, CLEAN, KICK[id].idle), completeHold: hold }); step(ag, 2);
      KICK[id].kick(ag); step(ag, 0.3); ag.done('z');
      const seen = [ag.state]; for (let i = 0; i < 12 * 60; i++) { ag.tick(1 / 60); if (ag.state !== seen[seen.length - 1]) seen.push(ag.state); }
      shots.cases++;
      want(seen.join() === id + ',complete,idle', 'with no avatar, a finish 0.3 s into ' + id + ' (completeHold ' + hold + ' s) went ' + seen.join(' > ') + ', not ' + id + ' > complete > idle');
    }
  }
  /* Found and a new loss: a loss 1 s into Found's picture cancels it, and the agent goes back to Adrift without
     waiting for its picture (after the debounce, or minDwell from Found's start); a loss shorter than the debounce leaves
     it playing to its end. A reach that flickers (lost and back every 0.1 s for 2.5 s) shows Found once, and the
     avatar ends in step with the agent, on Idle or Adrift as the reach ends */
  const reach = {};
  {
    const LEN = A.byId('found').len;
    const run = (each, secs) => {
      const ag = L.createAgent({ status: Object.assign({}, CLEAN, { reach: 'lost' }) }), av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 240; i++) av.tick(1 / 60);
      const r = { ag, av, left: null, changes: [], founds: 0, back: null };
      let last = av.info().state;
      for (let i = 0; i < secs * 60; i++) {
        const was = av.info(); each(i / 60, r, was); av.tick(1 / 60); const now = av.info();
        if (now.state !== last) { r.changes.push(now.state + ' ' + ((i + 1) / 60).toFixed(2)); if (now.state === 'found') r.founds++; last = now.state; }
        if (r.left == null && was.state === 'found' && !was.transition && now.state !== 'found') r.left = was.t;
      }
      r.end = ag.state; r.shows = av.info().state; av.detach();
      return r;
    };
    {
      let lostAt = null;
      const r = run((t, r, i) => {
        if (t === 0) r.ag.update({ reach: null });
        if (lostAt == null && i.state === 'found' && !i.transition && i.t >= 1) { r.ag.update({ reach: 'lost' }); lostAt = t; }
        if (lostAt != null && r.back == null && r.ag.state === 'adrift') r.back = t - lostAt;
      }, 8);
      reach.cancel = [r.left, r.back];
      want(lostAt != null && r.left != null && r.left < 1.5 && r.back != null && r.back <= r.ag.debounce + 2 / 60 + 1e-6 && r.end === 'adrift' && r.shows === 'adrift',
        'a new loss 1 s into Found did not cancel it: ' + (r.left == null ? 'Found was never left' : 'Found was left at ' + r.left.toFixed(2) + ' s of ' + LEN.toFixed(2)) + ', the agent went back to Adrift ' + (r.back == null ? 'never' : r.back.toFixed(2) + ' s after the loss') + ', ending on ' + r.end + ' / ' + r.shows);
    }
    {
      let at = null;
      const r = run((t, r, i) => {
        if (t === 0) r.ag.update({ reach: null });
        if (at == null && i.state === 'found' && !i.transition && i.t >= 1) { r.ag.update({ reach: 'lost' }); at = t; }
        if (at != null && Math.abs(t - at - 0.1) < 1 / 120) r.ag.update({ reach: null });
      }, 10);
      want(r.left != null && r.left >= LEN - 1 / 60 - 1e-6 && r.founds === 1 && r.end === 'idle' && r.shows === 'idle', 'lost for 0.1 s 1 s into Found, it did not play on to its end: ' + (r.left == null ? 'never left' : 'left at ' + r.left.toFixed(2) + ' s') + ', the avatar went ' + r.changes.join(' > ') + ', ending on ' + r.end + ' / ' + r.shows);
    }
    for (const [endsLost, end] of [[false, 'idle'], [true, 'adrift']]) {
      const r = run((t, r) => { const k = Math.round(t * 10); if (Math.abs(t - k / 10) < 1 / 120 && k >= 1 && k <= 25) r.ag.update({ reach: (25 - k) % 2 === 0 === endsLost ? 'lost' : null }); }, 12);
      reach[end] = r.changes.join(' > ');
      want(r.founds === 1 && r.changes.length === 2 && r.end === end && r.shows === end, 'a reach that flickered every 0.1 s for 2.5 s, ending ' + (endsLost ? 'lost' : 'back') + ', made the avatar go ' + r.changes.join(' > ') + ', ending on ' + r.end + ' / ' + r.shows);
    }
  }
  /* Pending's count: the pips show it (1-5; 7 shows 5, and the line says 7). A count that changes while the pips show
     (3, 5 and 7 s into Pending) waits for the dot between loops: the drops move frame for frame as with no change until
     then, none by more than 0.05 of the frame in a frame, and the next loop shows the new count. One changed while the
     avatar changes into Pending shows from its first loop */
  const pend = {};
  {
    const P = A.byId('pending'), C = L.CAPTIONS.zh, LOOP = P.len;
    const places = c => new Set(L.marksAt(P, c).main.map(m => m.d[I.X].toFixed(3) + ',' + m.d[I.Y].toFixed(3))).size;
    for (const n of [1, 2, 3, 4, 5, 7]) {
      const ag = L.createAgent({ status: Object.assign({}, CLEAN, { pending: n }) }); step(ag, 0.5);
      want(ag.state === 'pending' && P.params.count === Math.min(n, 5) && places(5) === Math.min(n, 5) && ag.caption === C.pending.replace('{p}', n),
        'pending: ' + n + ' showed ' + ag.state + ' with ' + P.params.count + ' pips (' + places(5) + ' places 5 s into it), saying ' + ag.caption);
    }
    const film = (secs, kickAt, kick, count) => {
      const ag = L.createAgent({ status: Object.assign({}, CLEAN, { pending: count || 3 }) }), av = L.createAvatar({ agent: ag }), out = [];
      let kicked = false, worst = 0, prev = new Map();
      for (let i = 0; i < secs * 60; i++) {
        const s = av.info();
        if (kick && !kicked && s.state === 'pending' && !s.transition && s.t >= kickAt) { kick(ag); kicked = true; }
        av.tick(1 / 60);
        const ds = av.debug().filter(d => d.kind === 'main'), now = new Map(ds.map(d => [d.id, d.cur]));
        for (const [k, q] of now) { const p = prev.get(k); if (p) worst = Math.max(worst, Math.hypot(q[I.X] - p[I.X], q[I.Y] - p[I.Y])); }
        prev = now;
        out.push({ c: av.info().t, ds: ds.map(d => d.cur.join()).join(';'), count: P.params.count });
      }
      av.detach();
      return { out, worst };
    };
    for (const to of [4, 5]) {
      const ref = film(24, 0, null, to).worst;
      for (const kickAt of [3, 5, 7]) {
        const plain = film(24, 0, null, 3), got = film(24, kickAt, ag => ag.update({ pending: to }));
        const k = got.out.findIndex((f, j) => f.ds !== plain.out[j].ds), c = k >= 0 ? got.out[k].c : null;
        const next = got.out.find(f => f.c >= LOOP + 1e-6), mid = got.out.find(f => f.c >= LOOP + 5);
        pend[to + ' at ' + kickAt] = [c, got.worst];
        want(k >= 0 && c >= LOOP - 0.25 - 1e-6 && next && next.count === to && mid && L.marksAt(P, mid.c).main.length && got.worst <= Math.max(plain.worst, ref) + 1e-9 && got.worst < JUMP,
          'pending: ' + to + ' sent ' + kickAt + ' s into Pending (3 pips): the drops moved as with no change until ' + (c == null ? 'the end' : c.toFixed(2) + ' s into it') + ', the next loop showed ' + (next ? next.count : '?') +
          ' pips, and the fastest drop moved ' + got.worst.toFixed(3) + ' of the frame in a frame (' + Math.max(plain.worst, ref).toFixed(3) + ' with no change)');
      }
    }
    {
      const ag = L.createAgent({ status: Object.assign({}, CLEAN) }), av = L.createAvatar({ agent: ag });
      for (let i = 0; i < 120; i++) av.tick(1 / 60);
      ag.update({ pending: 2 }); let sent = false, worst = 0, prev = new Map(), first = null;
      for (let i = 0; i < 6 * 60; i++) {
        const s = av.info();
        if (!sent && s.state === 'pending' && s.transition) { ag.update({ pending: 4 }); sent = true; }
        av.tick(1 / 60);
        const now = new Map(av.debug().filter(d => d.kind === 'main').map(d => [d.id, d.cur]));
        for (const [k, q] of now) { const p = prev.get(k); if (p) worst = Math.max(worst, Math.hypot(q[I.X] - p[I.X], q[I.Y] - p[I.Y])); }
        prev = now;
        const j = av.info(); if (first == null && j.state === 'pending' && !j.transition && j.t >= 4) first = P.params.count;
      }
      pend.during = worst; av.detach();
      want(sent && first === 4 && worst < JUMP, 'pending: 4 sent as the avatar changed into Pending (with 2): its first loop showed ' + first + ' pips, and the fastest drop moved ' + worst.toFixed(3) + ' of the frame in a frame');
    }
  }
  /* the lines: the app's words, in zh and en. A label follows the state's own words, or other words where the line
     alone ends otherwise (Working, Complete, Transcribing); en says one thing and one task; Hop's line is the
     reaction's, keeping the line that was showing for any other kind; the privacy light's line is Idle's alone. No
     straight apostrophe in en and no ～ or zZ in zh (the app's copy check) */
  const lineCases = [];
  {
    const line = (lang, patch, then) => { const ag = L.createAgent({ lang, status: Object.assign({}, CLEAN, patch) }); step(ag, 1.2); if (then) { then(ag); step(ag, 0.1); } return ag.caption; };
    const T = (k, s) => ({ tasks: s.map((x, i) => Object.assign({ kind: k[i] || k[0] }, x == null ? {} : { label: x })) });
    for (const [lang, patch, then, want_] of [
      ['zh', { power: 'off' }, ag => ag.update({ power: 'on' }), '你好，我来了'], ['en', { power: 'off' }, ag => ag.update({ power: 'on' }), 'Hello, I’m here'],
      ['zh', {}, null, '我在这儿，有事叫我'], ['en', {}, null, 'Right here if you need me'],
      ['zh', { offline: true }, null, '仅本地 · 不会发给云端模型'], ['en', { offline: true }, null, 'Only Local · nothing is sent to cloud models'],
      ['zh', { offline: true, night: true }, null, '睡着了…'], ['en', { offline: true, pending: 2 }, null, '2 things waiting on you'],
      ['zh', { conversation: 'listening' }, null, '竖起耳朵听着'], ['en', { conversation: 'listening' }, null, 'All ears'],
      ['zh', { recording: true }, null, '正在录音 00:01'], ['en', { recording: { label: 'b' } }, null, 'Recording: b · 00:01'],
      ['zh', { conversation: 'speaking' }, null, '正在回答…'], ['en', { conversation: 'thinking' }, null, 'Thinking…'],
      ['zh', T(['act'], [null]), null, '正在埋头干活…'], ['zh', T(['act'], ['b']), null, '正在做：b'], ['en', T(['act'], [null]), null, 'On it…'], ['en', T(['act'], ['b']), null, 'Working on: b'],
      ['zh', {}, ag => ag.done(), '做完一个！'], ['zh', {}, ag => ag.done('b'), '做完了：b'], ['en', {}, ag => ag.done(), 'One done!'], ['en', {}, ag => ag.done('b'), 'Done: b'],
      ['zh', { attention: { label: 'b' } }, null, '等你点个头：b'], ['en', { attention: true }, null, 'Waiting for your nod'],
      ['zh', { power: 'off' }, null, '再见'], ['en', { power: 'off' }, null, 'Goodbye'],
      ['zh', T(['search', 'act'], ['a', 'b']), null, '正盯着 2 个任务：a · b'], ['en', T(['search', 'act'], [null, null]), null, 'Keeping an eye on 2 tasks'],
      ['zh', T(['search'], ['b']), null, '正在搜索：b'], ['en', T(['search'], [null]), null, 'Searching'],
      ['zh', T(['transcribe'], [null]), null, '正在转写…'], ['zh', T(['transcribe'], ['b']), null, '正在转写：b'], ['en', T(['transcribe'], ['b']), null, 'Transcribing: b'],
      ['zh', T(['long'], [null]), null, '正在一步步做'], ['en', T(['long'], ['b']), null, 'Working step by step: b'],
      ['zh', T(['remember'], ['b']), null, '正在记下来：b'], ['en', T(['remember'], [null]), null, 'Remembering'],
      ['zh', { pending: 1 }, null, '有 1 件事等你'], ['en', { pending: 1 }, null, '1 thing waiting on you'], ['en', { pending: 7 }, null, '7 things waiting on you'],
      ['zh', { night: true }, null, '睡着了…'], ['en', { night: true }, null, 'Dozing…'],
      ['zh', { reach: 'lost' }, null, '无法连接盒子'], ['en', { reach: 'lost' }, null, 'Can’t reach the box'],
      ['zh', { reach: 'lost' }, ag => ag.update({ reach: null }), '又连上了！'], ['en', { reach: 'lost' }, ag => ag.update({ reach: null }), 'Back online!'],
      ['zh', T(['act'], ['b']), ag => ag.failed('b'), '有个任务失败了'], ['en', {}, ag => ag.failed(), 'A task failed'],
      ['zh', {}, ag => ag.hop('acknowledged'), '收到！'], ['en', {}, ag => ag.hop('acknowledged'), 'Got it!'], ['zh', {}, ag => ag.hop('reminder'), '叮！'], ['en', {}, ag => ag.hop('reminder'), 'Ding!'],
      ['zh', {}, ag => ag.hop('reconnected'), '又连上了！'], ['en', {}, ag => ag.hop('reconnected'), 'Back online!'],
      ['en', { pending: 2 }, ag => ag.hop('summary'), '2 things waiting on you'], ['zh', { night: true }, ag => ag.hop('replied'), '睡着了…'],
      ['zh', T(['schedule'], ['b']), null, '正在添加触发器：b'], ['en', T(['schedule'], [null]), null, 'Adding a trigger']]) {
      const got = line(lang, patch, then); lineCases.push(got);
      want(got === want_, lang + ' ' + JSON.stringify(patch) + (then ? ' then ' + String(then).replace(/^ag => /, '') : '') + ' said ' + got + ', not ' + want_);
    }
    const flat = o => Object.values(o).flatMap(v => typeof v === 'string' ? [v] : flat(v));
    const bad = flat(L.CAPTIONS.en).filter(x => x.includes("'")).concat(flat(L.CAPTIONS.zh).filter(x => /～|zZ/.test(x)));
    want(!bad.length, 'lines the app\'s copy check would stop: ' + bad.join(', '));
  }
  {
    const f2 = x => x == null ? '?' : x.toFixed(2), L3 = k => (shots.left[k] || []).map(f2).join(' and ');
    console.log('  ' + 'Stumble, Found and Hop play to their end (' + shots.cases + ' cases): over Working at 1x the avatar leaves them at ' + ['stumble', 'found', 'hop'].map(id => f2((shots.left[id + ' over'] || [])[0])).join(', ') + ' s');
    console.log('  ' + 'and the agent ' + ['stumble', 'found', 'hop'].map(id => f2((shots.left[id + ' over'] || [])[1])).join(', ') + ' s after they were asked for (paused for good at 1 s, ' + ['stumble', 'found', 'hop'].map(id => L3(id + ' paused')).join(', ') + ' s, as a twin at full');
    console.log('  ' + 'speed); with no avatar they hold ' + ['stumble', 'found', 'hop'].map(id => f2(shots.plain[id])).join(', ') + ' s. A new loss 1 s into Found sends the agent back to Adrift ' + f2(reach.cancel && reach.cancel[1]) + ' s later;');
    console.log('  ' + 'a reach that flickers for 2.5 s shows Found once (' + reach.idle + '; ' + reach.adrift + ')');
    console.log('  ' + 'Pending shows 1-5 pips (7 shows 5); a count sent 3, 5 or 7 s into it leaves the drops as they were until ' + f2((pend['4 at 3'] || [])[0]) + ' s into it (the next');
    console.log('  ' + 'loop), the fastest moving ' + Math.max(...Object.keys(pend).filter(k => k !== 'during').map(k => pend[k][1])).toFixed(3) + ' of the frame in a frame (' + (pend.during == null ? '?' : pend.during.toFixed(3)) + ' sent as Pending begins); ' + lineCases.length + ' lines in zh and en say the app\'s words');
  }
  const s2 = x => x == null ? '?' : x.toFixed(2);
  if (failed) console.log('  see above');
  else {
    console.log('  ' + 'each of the 22 states stands for one status, in the order of priority (starting up over a recording, and the seven');
    console.log('  ' + 'added in the README\'s order); Pending, Night and Adrift came ' + (rule.rest || []).map(s2).join(', ') + ' s after a long conversation and at once after Turn on; Idle came');
    console.log('  ' + s2(rule.idleLong) + ' s after a long conversation and ' + s2(rule.idleShort) + ' s after one 0.1 s long, a task ' + s2(rule.taskFirst) + ' s after Idle and ' + s2(rule.taskNext) + ' s after');
    console.log('  ' + 'another that showed 0.1 s, and at once after a conversation, an approval or a recording; a power cycle drops a finish,');
    console.log('  ' + 'done() takes the oldest task for a label it does not know, and a second finish says its own; the offline line, one');
    console.log('  ' + 'caption event a line (' + rule.recSaid + ' in a 5.5 s recording), Turn on\'s line until the driver hands over (' + s2(rule.twoHand) + ' s at 0.5x, with a');
    console.log('  ' + 'follower at 1x); power off cuts Turn on short, detach() drops a held state, ' + reentrant + ' listeners added before the');
    console.log('  ' + 'avatar that change the status as they hear of a change leave it in step with the agent, and ' + detaching + ' that detach it');
    console.log('  ' + 'leave it where it was; Turn on the app started plays once when the agent powers on, and jump() keeps its time');
  }
}
/* ---------- edge cases the adversarial review found ---------- */
console.log('liquid avatar: edge cases');
{
  /* info() between set() and the next frame, as the change waits to begin, says what that frame will show: the change's
     mode and length, and the new state's clock, one frame short (Turn on on an empty screen begins at once). Through
     the dot, into Turn on and Turn off, drop to drop, growing on an empty screen, and one replacing a change under way. */
  const bad = [], modes = new Set();
  for (const [from, c, to, first] of [['idle', 1, 'thinking'], ['listening', 1, 'thinking'], ['idle', 1, 'attention'], ['on', 2, 'listening'], ['idle', 1, 'on'], ['idle', 1, 'off'],
    ['complete', 1.25, 'idle'], ['blank', 0.5, 'idle'], ['blank', 0.5, 'on'], ['idle', 1, 'orb-weaving', 'thinking'], ['idle', 1, 'listening', 'on']]) {
    const av = L.createAvatar({ start: from });
    for (let f = 0; f < Math.round(c * 60); f++) av.tick(1 / 60);
    if (first) { av.set(first); for (let f = 0; f < 18; f++) av.tick(1 / 60); }
    av.set(to); const a = av.info(); av.tick(1 / 60); const b = av.info();
    modes.add(a.transition ? a.mode : 'at once');
    const ok = a.transition ? a.len > 0 && a.t === 0 && b.transition && b.mode === a.mode && b.len === a.len && Math.abs(b.clock - (a.clock + 1 / 60)) < 1e-9
      : a.state === to && a.t === 0 && !b.transition && b.state === to && b.len === a.len && Math.abs(b.t - 1 / 60) < 1e-9;
    if (!ok) bad.push((first ? from + ' > ' + first + ' > ' : from + ' > ') + to + ': ' + JSON.stringify(a) + ', a frame later ' + JSON.stringify(b));
  }
  if (modes.size < 5) bad.push('it tried only ' + [...modes].join(', '));
  if (bad.length) fail('edge', 'info() right after set() does not say what the next frame shows: ' + bad.join('; '));
  else console.log('  info() as a change waits to begin says what it will be (' + [...modes].join(', ') + ')');
}
{
  /* A one-shot left as a change begins slows to a stop on an eased clock (halt), and the pictures a moment either side
     of it are read on that clock, not from what the last frame read on the clock as it ran. The liquid preset reads
     them as each frame is drawn and the approved one does not, and the drops' places are the same with either: so
     leaving Turn on and Turn off as they play, the drops must be in the same places with both, every frame. */
  let worst = 0, at = '';
  for (const [from, cs] of [['on', [1, 2, 3, 4.3, 5, 7.5]], ['off', [2]]]) for (const c of cs) for (const to of ['idle', 'listening', 'thinking']) {
    const film = preset => { const av = L.createAvatar({ start: from, liquid: preset }), out = []; for (let f = 0; f < Math.round(c * 60); f++) av.tick(1 / 60); av.set(to);
      for (let f = 0; f < 90; f++) { av.tick(1 / 60); out.push(av.debug().map(s => [s.cur[I.X], s.cur[I.Y], s.cur[I.SX], s.cur[I.SY], s.cur[I.TH]])); } return out; };
    const p = film('approved'), q = film('liquid');
    p.forEach((ds, k) => { const d = ds.length !== q[k].length ? Infinity : ds.reduce((m, v, j) => Math.max(m, ...v.map((x, i) => Math.abs(x - q[k][j][i]))), 0); if (d > worst) { worst = d; at = from + ' at ' + c + ' s for ' + to + ', frame ' + (k + 1); } });
  }
  if (worst > 0) fail('edge', 'leaving a one-shot, the drops are ' + worst.toExponential(1) + ' apart with the liquid preset and the approved one (' + at + ')');
  else console.log('  leaving Turn on and Turn off, the drops go the same way with either preset (a halted one-shot is read on its eased clock)');
}
{
  /* A motion's own look given numbers that read differently each time they are read (an object whose valueOf gives
     0.3 and then NaN or 1e300, or throws), getters that throw, and numbers the shader cannot hold: each number is read
     once, so the light is as it is with the number it gave the first time, and one that cannot be read at all is the
     one the motion's own picture gives, for every number of the look (gradientAt, as lookOf takes it: blendG's own
     guard would hide a missing one where the picture's reading is the default, as Sheen's is). A list that cannot be
     read is none, and costs the light that list only (it used to become Idle's). On the avatar, through the state, a
     number that reads 0.3 the first time draws as 0.3 (it gave the shader NaN or 1e300, or made every frame throw). */
  const E = globalThis.INHERE, KEYS = ['rim', 'rimW', 'hue', 'flow', 'warp', 'sheen'], bad = [], GETTER = Symbol('a getter that throws'), TOP = -Math.PI / 2;
  const once = (...seq) => () => { let i = 0; return { valueOf() { const v = seq[Math.min(i++, seq.length - 1)]; if (v === 'throw') throw new Error('valueOf'); return v; } }; };
  const put = (o, k, v) => { if (v === undefined) delete o[k]; else if (v === GETTER) Object.defineProperty(o, k, { get() { throw new Error('a getter that throws'); }, enumerable: true, configurable: true }); else o[k] = typeof v === 'function' ? v() : v; return o; };
  const ring = (id, n, extra) => { const [m] = E.importMotion("add({ id: '" + id + "', name: '" + id + "', L: 4, draw(ctx, t) { ctx.fillStyle = INK; for (let i = 0; i < " + n + "; i++) { const a = ringA(i, " + n + ") + t * TAU / 4; dot(ctx, G.RING * Math.cos(a), G.RING * Math.sin(a), G.DOT); } " + (extra || '') + " } })", id + '.js'); const st = A.addState(m.id); st.hue = 0.2; return { m, st }; };
  const drop = o => { A.removeState(o.st.id); E.removeMotion(o.m.id); };
  const own = { rim: 0.2, rimW: 0.4, hue: 0.1, flow: 0.6, warp: 1.1, sheen: 0.9, lights: [{ a: TOP, d: 1.04, s: 0.5, al: 0.3 }], blooms: [{ r: 0.5, al: 0.3 }], waves: [{ r: 0.6, w: 0.1, al: 0.3 }] };
  const fresh = () => JSON.parse(JSON.stringify(own));
  /* (a light written out with its keys in order, as one key read later than another lands later) */
  const canon = g => JSON.stringify(g, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([p], [q]) => p < q ? -1 : 1)) : x);
  const M = ring('check-look-once', 5), st = M.st;
  const at = (k, v) => { st.grad = () => put(fresh(), k, v); try { return canon(A.gradientAt(st, 0.5)); } catch (e) { return 'threw ' + e.message; } };
  const odd = [['a word', 'wide'], ['NaN', NaN], ['Infinity', Infinity], ['1e308', 1e308], ['a BigInt', 1n], ['a symbol', Symbol('s')], ['an object', {}], ['a getter that throws', GETTER]];
  const firsts = [['0.3, then NaN', once(0.3, 0.3, NaN)], ['0.3, then 1e300', once(0.3, 0.3, 1e300)], ['0.3, then a throw', once(0.3, 'throw')]];
  for (const k of KEYS) {
    const none = at(k, undefined), first = at(k, 0.3);
    for (const [what, v] of odd) { const got = at(k, v); if (got !== none) bad.push('gradientAt, a ' + k + ' of ' + what + ': ' + got.slice(0, 70)); }
    for (const [what, v] of firsts) { const got = at(k, v); if (got !== first) bad.push('gradientAt, a ' + k + ' of ' + what + ': ' + got.slice(0, 70)); }
    /* blendG reads a light handed to it the same way */
    for (const [what, v] of firsts) {
      let got; try { got = canon(A.blendG([[put(fresh(), k, v), 1]])); } catch (e) { got = 'threw ' + e.message; }
      if (got !== canon(A.blendG([[put(fresh(), k, 0.3), 1]]))) bad.push('blendG, a ' + k + ' of ' + what + ': ' + got.slice(0, 70));
    }
  }
  /* (a list that cannot be read: a getter that throws, or one whose entry throws as it is read) */
  const unread = () => { const a = [{ a: TOP, d: 1.04, s: 0.5, al: 0.3, r: 0.5, w: 0.1 }]; Object.defineProperty(a, 0, { get() { throw new Error('an entry that cannot be read'); } }); return a; };
  for (const k of ['lights', 'blooms', 'waves']) for (const [what, v] of [['a getter that throws', GETTER], ['an entry that throws', unread]]) {
    const got = at(k, v); if (got !== at(k, undefined)) bad.push('gradientAt, ' + k + ' with ' + what + ': ' + got.slice(0, 70));
    let b; try { b = canon(A.blendG([[put(fresh(), k, v), 1]])); } catch (e) { b = 'threw ' + e.message; }
    if (b !== canon(A.blendG([[put(fresh(), k, []), 1]]))) bad.push('blendG, ' + k + ' with ' + what + ': ' + b.slice(0, 70));
  }
  const film = (k, v) => {
    st.grad = () => put(fresh(), k, v);
    const av = L.createAvatar({ start: 'idle' }), out = [];
    av.set(st.id);
    for (let i = 0; i < 120; i++) { try { av.tick(1 / 60); } catch (e) { out.push('threw ' + e.message); continue; } const g = av.frame.light; out.push([av.frame.gClock, ...KEYS.map(q => g[q])].join(' ')); }
    return out;
  };
  for (const k of KEYS) { const ref = film(k, 0.3); for (const [what, v] of firsts) { const o = film(k, v), i = o.findIndex((x, j) => x !== ref[j]); if (i >= 0) bad.push('the avatar, a ' + k + ' of ' + what + ' (frame ' + i + ': ' + o[i].slice(0, 50) + ')'); } }
  drop(M);
  /* A mark with no place (a NaN in a motion's picture) weighs nothing in the light read from the picture (massOf): a
     ring with one dot at NaN throws the light the ring alone does */
  const nan = ring('check-nan-in-light', 3, 'dot(ctx, NaN, 0, G.DOT);'), plain = ring('check-nan-in-light-not', 3);
  for (const t of [0, 0.5, 1.3, 2.7]) { const a = canon(A.gradientAt(nan.st, t)), b = canon(A.gradientAt(plain.st, t)); if (a !== b) bad.push('a motion with a dot at NaN threw another light at ' + t + ' s: ' + a.slice(0, 60) + ', not ' + b.slice(0, 60)); }
  drop(nan); drop(plain);
  if (bad.length) fail('edge', 'a look read more than once, or one bad number costing more than itself: ' + bad.join('; '));
  else console.log('  a motion\'s look is read once, each number and list on its own; a mark at NaN weighs nothing in its light');
}
{
  /* The exports that take a light on its own take a number of its look that is a BigInt, a symbol, or that throws
     as it is read, as none, and so an entry of its lists (presence, which lights Offline's ring of dots, and
     paintGradient, the light drawn without WebGL, on a stand-in 2-D canvas that throws where a browser's does); blendG
     weighs nothing by a weight that is not a number from 0 to 1, but takes one a hair above 1, as ease5 can give as a
     fade ends. None of them throws. */
  const bad = [], GETTER = Symbol('a getter that throws'), TOP = -Math.PI / 2;
  const put = (o, k, v) => { if (v === undefined) delete o[k]; else if (v === GETTER) Object.defineProperty(o, k, { get() { throw new Error('a getter that throws'); }, enumerable: true, configurable: true }); else o[k] = v; return o; };
  const thrower = { valueOf() { throw new Error('valueOf'); } };
  const odd = [['a BigInt', 1n], ['a symbol', Symbol('s')], ['a valueOf that throws', thrower], ['a getter that throws', GETTER]];
  const faint = () => ({ rim: 0.02, rimW: 0.4, lights: [{ a: TOP, d: 1.04, s: 0.5, al: 0.05 }], blooms: [{ r: 0.5, al: 0.04 }], waves: [{ r: 0.6, w: 0.1, al: 0.03 }] });
  const flat = g => {
    const out = [], grad = { addColorStop(at, c) { if (!/^rgba\(\d+,\d+,\d+,\d+(\.\d+)?\)$/.test(c)) throw new SyntaxError('not a colour: ' + c); out.push(c); } };
    const ctx = new Proxy({}, { get: (o, k) => k === 'createRadialGradient' ? (...a) => { if (!a.every(Number.isFinite) || a[2] < 0 || a[5] < 0) throw new TypeError('a gradient at ' + a.join(', ')); out.push(a.map(v => v.toFixed(4)).join(' ')); return grad; } : () => {}, set: () => true });
    try { A.paintGradient(ctx, g, 100, 100, 99, '129,255,175', 1, false); } catch (e) { return 'threw ' + e.message; }
    return out.join(' | ');
  };
  const pres = g => { try { return A.presence(g); } catch (e) { return 'threw ' + e.message; } };
  for (const k of ['rim', 'rimW']) for (const [what, v] of odd) {
    if (flat(put(faint(), k, v)) !== flat(put(faint(), k, undefined))) bad.push('paintGradient, a ' + k + ' of ' + what + ': ' + flat(put(faint(), k, v)).slice(0, 60));
    if (pres(put(faint(), k, v)) !== pres(put(faint(), k, undefined))) bad.push('presence, a ' + k + ' of ' + what + ': ' + pres(put(faint(), k, v)));
  }
  for (const [kind, keys] of [['lights', ['a', 'd', 's', 'al']], ['blooms', ['r', 'sx', 'sy', 'al']], ['waves', ['r', 'w', 'al']]]) for (const q of keys) for (const [what, v] of odd) {
    const g = faint(); g[kind] = [put(Object.assign({}, g[kind][0], { al: 0.09 }), q, v), ...g[kind]];
    if (pres(g) !== pres(faint())) bad.push('presence, a ' + kind.slice(0, -1) + ' with ' + what + ' for ' + q + ': ' + pres(g));
  }
  const good = { rim: 0.2, rimW: 0.4, hue: 0.1, flow: 0.6, warp: 1.1, sheen: 0.9, lights: [{ a: TOP, d: 1.04, s: 0.5, al: 0.3 }], blooms: [], waves: [] };
  const other = { rim: 0.6, rimW: 0.2, hue: -0.4, flow: 2, warp: 0.7, sheen: 1.4, lights: [{ a: 1, d: 0.5, s: 0.3, al: 0.5 }], blooms: [{ r: 0.4, al: 0.5 }], waves: [] };
  const blend = list => { try { return JSON.stringify(A.blendG(list)); } catch (e) { return 'threw ' + e.message; } }, alone = blend([[good, 0.5]]);
  for (const [what, w] of [['a BigInt', 1n], ['a symbol', Symbol('w')], ['text', '0.5'], ['NaN', NaN], ['Infinity', Infinity], ['-1', -1], ['5', 5], ['an object', {}], ['a valueOf that throws', thrower]]) {
    const got = blend([[good, 0.5], [other, w]]); if (got !== alone) bad.push('blendG, a weight of ' + what + ': ' + got.slice(0, 60));
  }
  if (!(A.blendG([[good, 1 + 2e-15]]).rim > 0.19)) bad.push('blendG left out a layer weighed 1 + 2e-15, as a fade can end');
  if (bad.length) fail('edge', 'an export given an odd number in a light: ' + bad.join('; '));
  else console.log('  presence, paintGradient and blendG take a BigInt, a symbol or a number that throws as none, and weigh nothing by an odd weight');
}
{
  /* A mark with no place (NaN, as 0.3 sqrt(sin) gives for half the loop) is left out of the picture the avatar reads
     (marksAt): through a change into such a motion, on it and out of it, the shader is given finite numbers only,
     with either preset (it was given NaN in 120 frames of 420). */
  const E = globalThis.INHERE;
  const [m] = E.importMotion("add({ id: 'check-nan-mark', name: 'NaN mark', L: 2, draw(ctx, t) { ctx.fillStyle = INK; dot(ctx, 0.3 * Math.sqrt(Math.sin(TAU * t / 2)), 0, G.DOT); dot(ctx, -0.2, 0.1, G.DOT); } })", 'check-nan-mark.js');
  const st = A.addState(m.id), bad = [];
  for (let t = 0; t < 2; t += 0.05) if (!L.marksAt(st, t).main.every(k => k.d.every(Number.isFinite))) { bad.push('marksAt gave a mark at NaN at ' + t.toFixed(2) + ' s'); break; }
  for (const preset of ['approved', 'liquid']) {
    const av = L.createAvatar({ start: 'listening', liquid: preset }); let nf = 0, n = 0;
    const step = () => { const fr = av.tick(1 / 60); n++; for (let i = 0; i < 16 * fr.n; i++) if (!Number.isFinite(fr.buf[i])) { nf++; break; } };
    for (let f = 0; f < 30; f++) av.tick(1 / 60);
    av.set(st.id); for (let f = 0; f < 300; f++) step();
    av.set('thinking'); for (let f = 0; f < 120; f++) step();
    if (nf || av.info().state !== 'thinking') bad.push(preset + ': ' + nf + ' frames of ' + n + ' gave the shader a number that is not finite, and it ended on ' + av.info().state);
  }
  A.removeState(st.id); E.removeMotion(m.id);
  if (bad.length) fail('edge', 'a motion with no place for half its loop: ' + bad.join('; '));
  else console.log('  a mark with no place is left out of the picture: the shader is given finite numbers only, on it and through changes');
}
{
  /* Through the agent, a status sent in the same frame as the agent's own state (before it) plays as the agent's
     state alone: power flipped and back in one frame while Turn off is on its way or plays, or while Turn on plays,
     changes nothing (Turn off and Turn on used to start again); 2 s into Turn on the app started, the app's status
     and then the agent powering on leave Turn on to play once, and the app's status and then the agent's Thinking
     leave Thinking held behind Turn on, which plays to its end (it used to be cut short). */
  const film = (av, n) => { const out = []; for (let f = 0; f < n; f++) { av.tick(1 / 60); out.push([av.frame.n, ...av.frame.buf.subarray(0, 16 * av.frame.n)]); } return out; };
  const apart = (P, Q) => P.reduce((m, a, k) => { const b = Q[k]; if (a.length !== b.length) return Infinity; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m; }, 0);
  const CLEAN = { power: 'off', recording: false, conversation: null, attention: null, tasks: [] }, bad = [];
  const mk = () => { const ag = L.createAgent(), av = L.createAvatar({ agent: ag }); for (let i = 0; i < 120; i++) av.tick(1 / 60); return { ag, av }; };
  for (const [what, setup, flip] of [
    ['power on and off while Turn off is on its way', x => { x.ag.update({ power: 'off' }); for (let i = 0; i < 18; i++) x.av.tick(1 / 60); }, x => { x.ag.update({ power: 'on' }); x.ag.update({ power: 'off' }); }],
    ['power on and off while Turn off plays', x => { x.ag.update({ power: 'off' }); for (let i = 0; i < 180; i++) x.av.tick(1 / 60); }, x => { x.ag.update({ power: 'on' }); x.ag.update({ power: 'off' }); }],
    ['power off and on while Turn on plays', x => { x.ag.update({ power: 'off' }); for (let i = 0; i < 600; i++) x.av.tick(1 / 60); x.ag.update({ power: 'on' }); for (let i = 0; i < 120; i++) x.av.tick(1 / 60); }, x => { x.ag.update({ power: 'off' }); x.ag.update({ power: 'on' }); }]]) {
    const a = mk(), b = mk(); setup(a); setup(b); flip(a);
    const d = apart(film(a.av, 240), film(b.av, 240)); if (d) bad.push(what + ' (apart by ' + d + ')');
    a.av.detach(); b.av.detach();
  }
  const ON = A.byId('on').len;
  for (const first of ['listening', 'idle', 'off']) {
    const mk2 = () => { const ag = L.createAgent({ status: CLEAN }), av = L.createAvatar({ agent: ag }); for (let i = 0; i < 60; i++) av.tick(1 / 60); av.set('on'); for (let i = 0; i < 120; i++) av.tick(1 / 60); return { ag, av }; };
    const two = mk2(), one = mk2();
    two.av.set(first); two.ag.update({ power: 'on' }); one.ag.update({ power: 'on' });
    const d = apart(film(two.av, Math.round((ON + 1) * 60)), film(one.av, Math.round((ON + 1) * 60))); if (d) bad.push('2 s into Turn on the app started, ' + first + ' and then the agent powering on (apart by ' + d + ')');
    two.av.detach(); one.av.detach();
  }
  for (const first of ['listening', 'idle', 'orb-weaving']) {
    const mk3 = () => { const ag = L.createAgent(), av = L.createAvatar({ agent: ag }); for (let i = 0; i < 60; i++) av.tick(1 / 60); av.set('on'); for (let i = 0; i < 120; i++) av.tick(1 / 60); return { ag, av }; };
    const two = mk3(), one = mk3();
    two.av.set(first); two.ag.update({ conversation: 'thinking' }); one.ag.update({ conversation: 'thinking' });
    const d = apart(film(two.av, 420), film(one.av, 420)); if (d || two.av.info().state !== 'thinking') bad.push('2 s into Turn on, ' + first + ' and then the agent\'s Thinking (apart by ' + d + ', ending on ' + two.av.info().state + ')');
    two.av.detach(); one.av.detach();
  }
  if (bad.length) fail('edge', 'a status and then the agent\'s state in one frame did not play as the agent\'s state alone: ' + bad.join('; '));
  else console.log('  a status and then the agent\'s state in one frame play as the agent\'s state alone (power flipped, Turn on held)');
}
{
  /* A status the agent sends from inside its tick (a listener that powers off as it hears a change the agent timed)
     plays as one the app sends straight after that frame, also in the frames where Turn on's drops come and go
     (0.35, 3.35, 4.0 and 7.15 s into it), where the avatar sets its drops to the picture's marks */
  const bad = [];
  const mk = (K, inside) => {
    const ag = L.createAgent({ minDwell: 0, debounce: 14.5 / 60 }); let armed = false;
    if (inside) ag.on('state', s => { if (armed && s === 'working') { armed = false; ag.update({ power: 'off' }); } });
    const av = L.createAvatar({ agent: ag }), frames = [], ns = [];
    for (let i = 0; i < 30; i++) av.tick(1 / 60);
    av.set('on');
    for (let f = 0; f < K + 150; f++) {
      if (f === K - 14) { armed = true; ag.update({ task: { kind: 'act', label: 'x' } }); }
      av.tick(1 / 60);
      if (!inside && armed && ag.state === 'working') { armed = false; ag.update({ power: 'off' }); }
      const i = av.info(); frames.push([av.frame.n, ...av.frame.buf.subarray(0, 16 * av.frame.n)]); ns.push({ n: av.frame.n, on: i.state === 'on' && !i.transition, t: i.t });
    }
    av.detach();
    return { frames, ns };
  };
  const probe = mk(1000, false).ns;
  for (const cross of [0.35, 3.35, 4.0, 7.15]) {
    const K = probe.findIndex((r, f) => f > 0 && r.on && r.t >= cross - 0.05 && probe[f - 1].on && r.n !== probe[f - 1].n);
    if (K < 0) { bad.push('Turn on\'s drops did not change near ' + cross + ' s'); continue; }
    const a = mk(K, true).frames, b = mk(K, false).frames, f = a.findIndex((P, k) => P.length !== b[k].length || P.some((v, i) => v !== b[k][i]));
    if (f >= 0) bad.push(cross + ' s into Turn on (frame ' + K + '): apart from frame ' + f);
  }
  if (bad.length) fail('edge', 'a status the agent sent inside its tick did not play as one sent after the frame: ' + bad.join('; '));
  else console.log('  a status the agent sends inside its tick plays as one sent after the frame, as Turn on\'s drops come and go');
}
{
  /* With two avatars following one agent, the one that drives its clock (the first) is ticked last in each frame, as
     the README asks: the two then show every change in the same frame (ticked first, the other ran a frame ahead) */
  const ag = L.createAgent(), a = L.createAvatar({ agent: ag }), b = L.createAvatar({ agent: ag });
  const script = [[1, () => ag.update({ conversation: 'listening' })], [2.5, () => ag.update({ conversation: null })], [4, () => ag.update({ tasks: [{ kind: 'search', label: 'x' }] })], [6, () => ag.done('x')], [14, () => ag.update({ power: 'off' })], [18, () => ag.update({ power: 'on' })]];
  let k = 0, apartAt = -1;
  for (let f = 0; f < 30 * 60 && apartAt < 0; f++) {
    while (k < script.length && script[k][0] <= f / 60) script[k++][1]();
    b.tick(1 / 60); a.tick(1 / 60);
    if (a.frame.n !== b.frame.n || a.frame.buf.subarray(0, 16 * a.frame.n).some((v, i) => v !== b.frame.buf[i])) apartAt = f;
  }
  a.detach(); b.detach();
  if (apartAt >= 0) fail('edge', 'two avatars following one agent, the driver ticked last, were apart at frame ' + apartAt);
  else console.log('  two avatars following one agent, the one driving ticked last, show each change in the same frame');
}
{
  /* The chip says what the agent shows. A 'state' listener that answers with a status the rules hold back (the
     conversation it hears begin ends at once; a task as Idle comes) leaves the line on the state the agent is in, not
     the one before (it kept that for the minDwell). And a 'caption' listener that makes an urgent change as it hears
     a line (the app speaks up as it hears the task is done) has the listeners after it hear the lines in order,
     ending with the newest (they heard the new line first and then the old one, and kept the old one). */
  const C = L.CAPTIONS.zh, bad = [];
  {
    const ag = L.createAgent(); let armed = false;
    ag.on('state', s => { if (armed && s === 'listening') { armed = false; ag.update({ conversation: null }); } });
    const av = L.createAvatar({ agent: ag });
    for (let i = 0; i < 120; i++) av.tick(1 / 60);
    armed = true; ag.update({ conversation: 'listening' });
    let n = 0; if (ag.caption !== C.listening) n++;
    for (let i = 0; i < 120; i++) { av.tick(1 / 60); if (ag.state === 'listening' && ag.caption !== C.listening) n++; }
    if (n) bad.push('Listening ended as it was heard: ' + n + ' frames on Listening with the line ' + ag.caption);
    av.detach();
  }
  {
    const ag = L.createAgent(); let armed = false;
    ag.on('state', s => { if (armed && s === 'idle') { armed = false; ag.update({ tasks: [{ kind: 'search', label: 'x' }] }); } });
    const av = L.createAvatar({ agent: ag });
    ag.update({ conversation: 'speaking' }); for (let i = 0; i < 120; i++) av.tick(1 / 60);
    armed = true; ag.update({ conversation: null });
    let n = 0;
    for (let i = 0; i < 90; i++) { av.tick(1 / 60); if (ag.state === 'idle' && ag.caption !== C.idle) n++; }
    if (n) bad.push('a task as Idle came: ' + n + ' frames on Idle with the line ' + ag.caption);
    av.detach();
  }
  {
    const ag = L.createAgent();
    ag.on('caption', c => { if (c.state === 'complete') ag.update({ conversation: 'speaking' }); });
    const av = L.createAvatar({ agent: ag }), heard = [];
    ag.on('caption', c => heard.push(c.text));
    for (let i = 0; i < 120; i++) av.tick(1 / 60);
    ag.update({ task: { kind: 'act', label: 'mail' } }); for (let i = 0; i < 120; i++) av.tick(1 / 60);
    ag.done('mail');
    let n = 0; for (let i = 0; i < 120; i++) { av.tick(1 / 60); if (heard[heard.length - 1] !== ag.caption) n++; }
    if (n) bad.push('a caption listener spoke up as the task was done: the one after it ended on ' + heard[heard.length - 1] + ', not ' + ag.caption + ' (' + n + ' frames)');
    av.detach();
  }
  if (bad.length) fail('edge', 'the chip\'s line: ' + bad.join('; '));
  else console.log('  the chip keeps the agent\'s line when a listener answers a change, and its listeners hear the lines in order');
}
{
  /* A 'change' listener (or onChange) that calls set() as it hears of a state has the new state told to every
     listener at once, and the old one no further: the listeners after it hear the states in order, ending with the
     one the avatar shows (they heard the new state first and then the old one) */
  const bad = [];
  for (const via of ['a listener', 'onChange']) {
    const av = L.createAvatar({ start: 'idle' }), heard = []; let armed = true;
    const answer = s => { if (armed && s === 'listening') { armed = false; av.set('thinking'); } };
    if (via === 'onChange') av.onChange = answer; else av.on('change', answer);
    av.on('change', s => heard.push(s));
    for (let i = 0; i < 30; i++) av.tick(1 / 60);
    av.set('listening');
    for (let i = 0; i < 30; i++) av.tick(1 / 60);
    if (heard[heard.length - 1] !== av.state() || heard.indexOf('listening') > heard.indexOf('thinking')) bad.push(via + ' that set Thinking as it heard of Listening: the one after it heard ' + heard.join(', ') + ' (the avatar shows ' + av.state() + ')');
  }
  if (bad.length) fail('edge', 'the change listeners: ' + bad.join('; '));
  else console.log('  a change listener that calls set() leaves the listeners after it hearing the states in order');
}
{
  /* jump(id, t) takes a time that is not a finite number (text, NaN, Infinity, a BigInt, an object) as 0: the avatar
     goes on as jump(id, 0) does, and follows set() after it (it used to give the shader NaN, or throw, for good) */
  const film = (av, n) => { const out = []; for (let f = 0; f < n; f++) { av.tick(1 / 60); out.push([av.frame.n, ...av.frame.buf.subarray(0, 16 * av.frame.n)].join()); } return out; };
  const bad = [];
  for (const id of ['speaking', 'complete', 'orb-working']) {
    const ref = L.createAvatar({ start: 'idle' }); ref.jump(id, 0); const want = film(ref, 90);
    for (const [what, t] of [['Infinity', Infinity], ['NaN', NaN], ['text', '2'], ['a BigInt', 2n], ['an object', {}], ['-Infinity', -Infinity]]) {
      const av = L.createAvatar({ start: 'idle' }); let got;
      try { av.jump(id, t); got = film(av, 90); av.set('thinking'); for (let i = 0; i < 120; i++) av.tick(1 / 60); } catch (e) { got = ['threw ' + e.message]; }
      if (got.some((x, i) => x !== want[i]) || av.info().state !== 'thinking') bad.push('jump(' + id + ', ' + what + '): ' + (got[0].startsWith('threw') ? got[0] : 'not as jump(' + id + ', 0), ending on ' + av.info().state));
    }
  }
  if (bad.length) fail('edge', 'jump() with a time that is no number: ' + bad.join('; '));
  else console.log('  jump(id, t) with a time that is no finite number goes on as jump(id, 0)');
}
console.log(failed ? failed + ' problem(s)' : 'all good');
process.exit(failed ? 1 : 0);
