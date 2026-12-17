# InHere liquid avatar system

One avatar is the agent's presence everywhere: the device's round front display, and every place the app
shows the assistant (the 个人助理 sidebar icon, the companion floating over the chat with its bubble, the
status chip under it). The system's status drives it. When the status changes, the ink flows into the next
state like a liquid. Drops pool, neck, stretch and bud, and a new status can arrive at any moment without
a jump.

It has twenty-two states, and each stands for exactly one status of the system, so whoever sees the avatar can
tell what the system is doing. At rest every state is drawn frame for frame as designed, with the same Lime
light (and Offline dress) behind the ink. Only the changes between states are new.

| File | What it is |
|---|---|
| `index.html` | **The demo** (Chinese UI). The device front display and an app window, both driven by one agent, plus a console to feed it system status and a transition lab that sets the approved change beside the liquid one. The speed buttons slow down what the demo runs on its own (the day, the random driver, a reply) along with the ink, so a slowed day plays just as it does at 1×. Open it straight from disk in Chrome, Edge or Safari. |
| `liquid-avatar.js` | **The system.** The agent, which turns system status into one avatar state. The avatar, which is the liquid motion model. The views, which draw it on any number of canvases. |
| `states-runtime.js` | The motion engine and avatar runtime, with Recording's ring of ticks built in, plus the orb states and the seven states added from `../motions/` (Pending, Night, Adrift, Found, Stumble, Hop, Scheduling), copied out of `../states.html`. Generated; do not edit. |
| `sync.mjs` | Regenerates `states-runtime.js` after `states.html` changes: `node avatar-system/sync.mjs`. |
| `check.mjs` | The motion check, in Node: `node avatar-system/check.mjs` (exits non-zero on a problem). |
| `equivalence.html` | The look check: open it in a browser to compare every state at rest with the engine's own drawing in `../states.html`, which for the nine approved states is the approved drawing, and for the others the motion as the Avatar States tool draws it. |
| `NATIVE-INTEGRATION.md` | **The native handoff**, for the iOS and macOS app (AgentComputer-SwiftUI): the owner's decisions, the host they chose (a web view per surface), the steps into the app, how the app's status drives the agent and the chip's line, what was proven on macOS, and the two other paths. |
| `AGENTS.md` | Rules for coding agents that change this folder or bring it into an app. |
| `RESEARCH.md` | The research behind the system: what the avatar of a personal agent is, read from the reference products and other agents' presences, with the sources. |
| `native/` | Reference code for native hosts: the bridge page `host.html`, `LiquidAvatarView.swift` and `AvatarStatus.swift`, plus `AvatarLine.swift`, the inhere app's own composer of the chip's line. `native/swift-repo/` holds the app's strings patches and drafts, in Chinese, for its SPEC-031 and SPEC-030, decision log, AGENTS.md and CLAUDE.md, and the request to the box team. |

A 78-second recording of an earlier demo is in `../demo/InHere_Liquid_Avatar_Demo.mp4`: one agent through a
scripted morning, from Turn on to Turn off and through the fifteen states there were then, on the device's
screen and in the app. It predates the orb fix (its orb states draw every mark full size, never squared by
depth) and the seven states added since, and its Solving still stands for arranging your calendar. The demo's
own day (▶ 播放一天, 153.3 s) now passes through all twenty-two. `../demo/Recording_vs_Figma.png` sets the new
Recording beside the Figma render.

The generated runtime also carries the studio’s `recording-v2`, `recording-v3` and `recording-v4` experiments. The liquid
system selects only its twenty-two mapped states. The studio omits Speaking, Pending, Adrift and Hop from
its list and exports; these UI choices do not change the system’s status contract.

## Using it

```html
<script src="states-runtime.js"></script>
<script src="liquid-avatar.js"></script>
<script>
  const agent  = InHereLiquid.createAgent({ lang: 'zh' });        // system status in, avatar state out
  const avatar = InHereLiquid.createAvatar({ agent });            // one motion model
  InHereLiquid.createView(avatar, deviceCanvas, { surface: 'device' });
  InHereLiquid.createView(avatar, companionCanvas, { surface: 'app' });
  InHereLiquid.createView(avatar, sidebarCanvas, { surface: 'icon' });
  InHereLiquid.createView(avatar, chipCanvas, { surface: 'chip' });
  avatar.start();

  agent.update({ conversation: 'listening' });                    // you speak
  agent.update({ conversation: 'thinking' });                     // it prepares the reply
  agent.update({ conversation: null, tasks: [{ kind: 'search', label: '竞品首页视觉' }] });
  agent.done('竞品首页视觉');                                       // a task finished
  agent.failed('预订会议室');                                       // a task failed (Stumble plays once)
  agent.hop('reminder');                                           // a reaction (Hop plays once; the chip says 叮！)
  agent.update({ pending: 2 });                                    // two things wait on you (Pending, two pips)
  agent.update({ reach: 'lost' });                                 // the box is out of reach (Adrift); null again: Found
  agent.update({ recording: { label: '品牌评审' } });               // it records a meeting
  agent.say('10 点有品牌评审，要我先整理笔记吗？');                   // a proactive bubble ('bubble' event)
</script>
```

All the views follow the same avatar, so they are always in step. They share one WebGL2 context, however
many there are. Each view sizes its canvas from its CSS size and the device pixel ratio (pass
`autosize: false` to size it yourself). A view larger than the shared context can draw (4096 px, or less
where the GPU or the browser allows less) is drawn at that size and scaled up; the other views are not
affected.

### The states: one for each status

Each state stands for exactly one status of the system, and each status has exactly one state.

| # | State | Status | How the agent hears of it |
|---|---|---|---|
| 01 | `on`, Turn on | Starting up | `power` turns `'on'`, until it has started |
| 02 | `idle` | Ready, nothing in progress | none of the others |
| 03 | `listening` | Hearing you | `conversation: 'listening'` |
| 04 | `recording`, **new** | Recording a meeting or a memo | `recording: true` |
| 05 | `speaking` | Answering aloud | `conversation: 'speaking'` |
| 06 | `thinking` | Preparing a reply | `conversation: 'thinking'` |
| 07 | `working` | Carrying out a task | one task of kind `'act'` (or of any kind not listed here) |
| 08 | `complete` | A task has just finished | `agent.done(label)` |
| 09 | `attention` | Needs your OK | `attention: { label }` |
| 10 | `off`, Turn off | Shutting down | `power: 'off'` |
| 11 | `orb-working`, Working, orbits | Several tasks at once | two or more tasks |
| 12 | `orb-searching`, Searching | Searching the web | one task of kind `'search'` |
| 13 | `orb-listening`, Listening, wave | Transcribing a recording | one task of kind `'transcribe'` |
| 14 | `orb-solving`, Solving | A long-horizon task | one task of kind `'long'` |
| 15 | `orb-weaving`, Weaving | Updating its memory | one task of kind `'remember'` |
| 16 | `pending`, Pending, pips, **new** | Things waiting on you | `pending: n`, above 0 (1–5 pips; the line says n) |
| 17 | `night`, Night, lying down, **new** | Dozing at night | `night: true` |
| 18 | `adrift`, Adrift, calling, **new** | Can’t reach the box | `reach: 'lost'` |
| 19 | `found`, Adrift, found, **new** | Back online (plays once) | `reach` back from `'lost'`, with the power on |
| 20 | `stumble`, Stumble, sag, **new** | A task failed (plays once) | `agent.failed(label)` |
| 21 | `hop`, Hop, jump, **new** | A little jump, for a reaction (plays once) | `agent.hop(kind)` |
| 22 | `scheduling`, Scheduling, sorting, **new** | Adding a trigger | one task of kind `'schedule'` |

- **Why these pairs.** Working's orbits run at their own pace, like several jobs at once. Searching is a globe
  with a scan sweeping round it. In Listening, wave a voice rolls down through the tiers, like speech turning
  into lines of text (it no longer follows the live microphone: the recording is already made). Solving's two
  layers of soft squares scramble in four unhurried moves, each eased and followed by a rest, and then undo them
  the same way, like a long task worked through step by step (it stood for arranging your calendar until
  Scheduling took that over). Weaving plaits new beads into strands round a sphere, like something learnt joining
  what it already knows. Pending gathers the ring into a pip for each thing waiting on you, one to five, like the
  pips of a die: calm and lower than Attention, so the count can be read. Night lays the ring down and breathes
  once every seven or eight seconds, slower than anything else. Adrift's ten marks float off their faint ring,
  rocking as if on water, and a call runs round twice a loop; Found brings them home. Stumble's ring loses its
  hold: the marks slide down together into a heap, which is held about half a second and then gathers into the
  dot from its middle, honest rather than dramatic. Hop is the whole ring jumping once, low and slow, with a soft
  landing, for a reaction. Scheduling's ten marks, of ten lengths, trade places a pair at a time, seven slow
  trades with a rest after each, until they run from shortest to longest, like time being put in order; then a
  slow swell reads the day round once.
- **Tempo.** Stumble, Hop, Scheduling and Solving are calm: each rests on the dot before it peels out and after it
  gathers back, and peels and gathers more slowly and softly than a change of state does. Stumble is 4.794 s, Hop
  3.525 s, and a loop of Scheduling 11.685 s and of Solving 11.00 s (their first cuts were 2.97, 2.22, 7.13 and
  6.51 s; the first cuts of the three new ones stay in `../demo/new-states/`).
- **Left out.** Composing, Breathing, Shaping and Connecting are not part of the system, nor are the variants
  not picked for the seven added states (they stay in `../demo/new-states/`).
- `InHereLiquid.STATUS` is this table (with `zh`, `en` and `when` for each state).
- When `liquid-avatar.js` loads, it sets the runtime's list of states (`InHereAvatar.STATES`) to these
  twenty-two in this order, so everything that reads it (the views, the checks, a lab) sees the same system.

### The new Recording

Recording is the Motion Kit V3 concept (Figma *Inhere - Brand Guidelines*, page 5 Avatar, Further
Experiments), rebuilt from the avatar's own parts as the engine motion `rec-ring` (06G) in `../states.html`.

- **The picture.** A dot in the middle swells with the voice being recorded. Round it, twelve small dots
  stand at the hours. As the recording runs they turn into soft squares one by one, clockwise from the top,
  one every 0.85 s, so the ring fills like a clock face. Once it is full they turn back the same way round
  and it empties. Filling and emptying take 10.2 s each (Listening's loop), so the whole loop is 20.4 s.
- **Each tick.** It turns a quarter turn clockwise as it changes. Filling, it squares off and grows a fifth
  past its size before it settles; emptying, it rounds off and shrinks back to the dot. Each square sits
  square to the centre.
- **Measured off the render.** The geometry, the timing and the six eases (size, turn and corners, for
  filling and for emptying) were measured frame by frame from the Figma render and fitted as cubic
  Béziers. See What has been checked.
- **The light** fills the rim with the ring: each square lights the rim where it sits, and a brighter light
  glides round at the front, where the ticks are changing, once every 10.2 s. The glow rises, leans warm and
  flows faster with the voice, as Recording's always has.
- **Where it lives.** It is built into the engine in `states.html`, where the Avatar States tool gives it
  controls for the dot's size (0 hides the center dot), its swell with the voice and the ticks' size. `sync.mjs` copies it into
  `states-runtime.js` with the rest. The Microphone it replaces stays in the engine as motion 06F, which the
  tool can add as a state to compare.

### The agent: status in, state out

`agent.update(patch)` merges any of:

| Field | Values |
|---|---|
| `power` | `'on'` or `'off'` |
| `recording` | `false`, `true`, or `{ label, elapsed }` (`elapsed`: seconds it has run already) |
| `conversation` | `null`, `'listening'`, `'thinking'` or `'speaking'`: where a conversation with you stands |
| `attention` | `null` or `{ label }`: something needs your OK |
| `tasks` | `[{ kind, label }]`, with `kind` one of `act`, `search`, `transcribe`, `schedule`, `remember`, `long` (`task: x` is short for `tasks: [x]`) |
| `offline` | the internet is cut off to keep data private (this changes the light, not the state; at Idle the chip says 仅本地 · 不会发给云端模型) |
| `pending` | how many things wait on you: a whole number, `0` for none. Pending shows 1–5 pips (five for more); its line says the real number |
| `night` | `true` at night: Idle dozes (Night) |
| `reach` | `'lost'` while the app cannot reach the box (Adrift), else `null`. Back from `'lost'` with the power on, Found plays |

Three calls tell of a moment: `agent.done(label)` (a task finished), `agent.failed(label)` (a task failed) and
`agent.hop(kind)` (a reaction).

One state wins, highest first:

**shutting down › starting up › recording › hearing you, preparing a reply, answering › needs your OK ›
just finished › a task failed › back online › a little jump › can't reach the box › several tasks › one task,
by its kind › things waiting on you › dozing at night › ready**

- Recording outranks the conversation, so anyone near the device can always see that it is recording.
- The power, a recording, the conversation, an approval, a finish, a failure, Found and a hop change the
  avatar at once: it reacts the instant you speak or interrupt. So does a task that takes over from one of
  them, other than a one-shot, and anything but Idle after Turn on (Pending, Night and Adrift too).
- Every other change is held back a little: one task giving way to another, a task starting from Idle (or from
  Pending or Night), leaving Complete or another one-shot, and going back to rest, to Idle or to Pending,
  Night or Adrift in its place (as a recording stops, an approval is answered, or the conversation or the last
  task ends; and to Idle as the boot ends). The new status must stand for 0.25 s (`debounce`), and the state
  it replaces shows for at least 0.8 s (`minDwell`), so a status that flickers never makes the ink twitch.
  Idle comes 0.25 s after a long conversation ends, and 0.7 s after one that ended 0.1 s in.
- `agent.done(label)` shows Complete and takes the task with that label (or else the oldest) off the list;
  then the avatar falls back to whatever is next. Complete stays for at least 3.2 s (`completeHold`), and in
  the avatar the agent drives, until its tick has landed and swelled: 4.1 s into its picture
  (`InHereLiquid.SEEN.complete`), just before its dots would flow back at 4.5 s. So it is never pulled away
  half drawn, and the caption waits with it. Another finish while it shows starts the wait again, in
  whichever loop of the picture the avatar has reached, and a Complete waiting behind Turn on is waited for
  as well. The tick is the least it waits for: when the hold ends later in the picture (with a
  `completeHold` over 3.9–4.4 s, by the state Complete follows, or after a second finish), Complete is left
  as the hold ends, even while its dots flow back (up to about 7.45 s into its 7.5 s loop, in the check's
  48 runs of a second finish). Anything urgent (you speak, a recording starts, something needs your OK, the
  power) still cuts in at once; a failure, Found or a hop waits for it, as below. A finish that comes while
  Stumble, Found or Hop shows waits for it too, and its hold starts only once that one-shot has played, so
  Complete then shows in full (with a `completeHold` of 0 too: until its tick has landed, as at rest). While
  the power is off, `done()` still takes the task off, and its hold counts from the call: Complete shows after
  Turn on only if the hold is still running when Turn on ends (the default 3.2 s never is). The host page
  drops a finish sent while the power is off.
- `agent.failed(label)` plays Stumble and takes the task off the list as `done()` does. `agent.hop(kind)` plays
  Hop for a reaction, and its kind picks the line: `acknowledged` 收到！ (Got it!), `reminder` 叮！ (Ding!),
  `reconnected` 又连上了！ (Back online!); any other kind (`summary`, `replied`) keeps the line that was showing.
  The box reached again (`reach` back from `'lost'`, the power on before and after) plays Found, which says
  又连上了！ (Back online!).
- Found, Stumble and Hop are one-shots, held as Complete's tick is (`InHereLiquid.SEEN`: 3.07, 4.794 and
  3.525 s, each its whole picture): each plays to its end in the avatar the agent drives, which then hands over
  to Idle by itself, and the agent goes on to whatever the status gives. Only the power, a recording, the
  conversation and an approval cut one short. One asked for while another shows (or while Complete does)
  waits, and plays after it if its moment, its picture's length from when it was asked for, has not passed;
  a finish always plays after it, in full (above). Asked for again while it shows, it is taken into the one
  showing, so it plays once. One the agent has left for anything but a cut has played and does not come back; one
  cut short by a recording, the conversation or an approval comes back after it if its moment has not passed. The
  power going off clears them, and `failed()` and `hop()` are ignored while it is off. A new loss during Found
  sends the agent back to Adrift without waiting for its picture, held back only as any calm change is, and a
  reach that flickers shows Found once.
- Pending shows how many things wait as pips, one to five (`pending` above 5 shows five; the line says the
  real number, 有 8 件事等你). The count is a parameter of the state, shared by every avatar on the page, so
  the agent sets it only where no picture of Pending jumps for it: as Pending begins, and while the avatar it
  drives shows Pending on the dot between its loops (the last 0.25 s of its 9.87 s loop and the first
  0.125 s). A count that changes while the pips show waits for the dot; the line changes at once.
- Turn on always plays to its end, even when the boot is over first, as it can be before Turn on has even
  begun (when the power comes back during Turn off, on an avatar slowed below about 0.15×). A state asked
  for meanwhile follows it. Only the power going off cuts it short, or `avatar.set()` or `avatar.jump()`,
  which take the avatar somewhere else (and the state asked for is dropped).
- The agent keeps real time, not the animation's, so `speed` and `paused` only change how the ink moves.
  The one exception is Complete's wait for its tick, which counts the avatar's own time (`avatar.time()`)
  from the moment the agent would otherwise move on. Slowed down, the tick takes longer, and so does
  Complete; sped up again, it waits only for what is left. An avatar that stops (paused, or at speed 0; or
  not ticked, while you tick the agent yourself) is waited for only as long as one at full speed would
  still need from the picture it stopped on, so a short pause does not cut the tick off and a long one does
  not hold up the agent. Stopped behind Turn on, it is waited for 0.18–0.20 s longer than that: a quarter of
  a second is allowed for the change out of Turn on, which takes 0.06 s. A moving avatar is waited for at
  most as long as it can need: Turn on to its end, 2 s for the change, the 4.1 s, and a second more (14.8 s
  of its own time). Slower than a tenth of full speed, a tenth of real time counts instead, so the wait
  always ends: at 0.02× about 150 s after the finish, even with a status that keeps changing meanwhile.
  That limit is one for each stay in Complete. Another finish starts it again; a new avatar taking over, or
  a waiting change replaced by another, does not (with a new avatar driving every 1–4 s, Complete is left
  18.3–18.5 s after the finish). While the change that replaced it waits out its own `debounce`, the agent
  is not waiting for the tick, so that time does not count (below a tenth of full speed, the tenth of real
  time still does): a status that keeps changing faster than the `debounce` does not use the limit up, and
  once one stands, Complete is still left only after its tick has shown.
  The first avatar created with the agent moves its clock on, however many follow it. If that one is no
  longer ticked, the agent's clock stops with it: an urgent status still shows at once, but nothing held
  moves on (the boot, Complete, a change held back) until it is ticked again or `detach()`ed, and then the
  next one drives. With no avatar, call `agent.tick(seconds)` yourself.
  With more than one avatar, tick the one that drives last in each frame. With `start()`, start it after the
  others, and start it after them again if you stop and restart it. Ticked first, it moves the agent on
  before the others tick, so they show each change a frame before it does: in the check's 30 s run, 651 of
  1,800 frames were apart. Nothing in the avatar enforces this order.
  `avatar.detach()` stops an avatar following its agent.
- **Events.** A listener that throws is reported once in the console, and the others (the avatars' own
  included) carry on. A listener may change the status as it hears of a change: if the agent's rules let the
  new state come at once (an urgent status), the agent tells of it at once, so the listeners after it hear of
  the old one only after the new; a change the rules hold back is told when it comes due. The avatars follow
  the state the agent is in (`agent.state`), also once the app has moved one itself with `set()` or `jump()`.
  An avatar follows by what it shows, not by a change still waiting for the next frame. Within one frame,
  a state the app sent with `set()` (or one the agent left again), followed by the agent's state, plays as
  the agent's state alone:
    - The power flipped there and back in one frame while Turn off or Turn on plays changes nothing. It used
      to start them again.
    - 2 s into a Turn on the app started, the agent powering on lets Turn on play once.
    - At the same point, the agent's Thinking waits behind Turn on. It used to cut Turn on short.

  A status the agent sends from inside its tick (a listener answering a change the agent timed) plays as one
  sent just after the frame. That frame used to skip setting the drops to the picture's marks, so in a frame
  where Turn on's drops come and go, the change set off from drops that did not match the picture.
  - `'state'`: the avatar state changed. The new state's line is set before its listeners hear of it. A
    listener that answers with a status the rules hold back therefore leaves the chip on the state the agent
    is in. It used to stay on the line before, for the `minDwell`.
  - `'caption'`: a one-line status for the chip, in Chinese or English, with the task's label (正在搜索：竞品首页视觉, 正盯着 2 个任务：竞品首页 · 每周周报提醒, 正在录音：品牌评审 · 03:12, 有 3 件事等你). One `'act'` task with no label says 正在埋头干活… / On it…, whoever runs it; for one box task the inhere app keeps its own 正盯着 1 个任务 / Keeping an eye on 1 task, on purpose, with no change to this code (`NATIVE-INTEGRATION.md`, §6.1 and Q3). While a change is held back, the line waits with it, and while Turn on plays with the next state held behind it, the line stays Turn on's until it hands over, so it says what the avatar shows. When Turn on hands over to Idle by itself, though, the line changes only as the agent moves on, once the boot is over: at full speed 0.25 s later (the `debounce`; 0.27 s after a power cycle), while Idle's light is still coming in, and later on an avatar sped up past 1×, whose Turn on ends before the boot (1.8 s at 1.25×, 4.1 s at 2×). It is sent only when the line changes, and in order. A listener may make an urgent change as it hears a line (the app speaking up as a task is done, say). The newer line then goes to every listener at once, and the older one goes no further, so the listeners after it end on the newest. They used to hear the newer line, then the older one, and keep the older.
  - `'bubble'`: something proactive to show from the avatar.
  - `'offline'`: the offline status, sent with each `update()` that names it, whether it changed or not.

### The avatar

- **Driving it.**
  - `avatar.set(id)` changes state by flowing from wherever the ink is. `info()` and the `'change'` listeners
    hear of it at once; the change itself is set up as the next frame begins, from the picture then on the screen,
    so a second `set()` before then takes its place, and one back to the state showing calls it off.
  - `avatar.jump(id, t)` goes there with no change, `t` seconds into the state, for labs and tests. A time
    that is not a finite number (text, NaN, Infinity, a BigInt, an object) is 0. It used to give the shader
    NaN for good, or throw.
  - `avatar.tick(seconds)` and `avatar.render()` step it by hand, so a test or a video export is the same every time. `start()` / `stop()` run it on display frames.
- **Settings.** `speed`, `paused`, `gradient`, `offline`, `offlinePalette` and `offlineRing` work as in the runtime. An avatar created with an agent takes its offline status from it.
- **A live microphone.** `const mic = InHereAvatar.createMic(); await mic.start(); avatar.mic = mic;` (and `mic.stop()` when done). Listening and Recording then follow it.
- **Reading it.** `info()` gives the state and the change in progress (with the new state's own `clock`, below 0 until it starts). Between `set()` and the next frame, while the change waits to begin, it gives the change's mode, length and clock as that frame will. It used to give a length and a clock of 0. It also gives `held`, the state the agent asked for while Turn on plays or is about to begin, which follows it. `time()` is the avatar's own time, which runs with `speed` and stands still while `paused`. `energy()` is how much the ink is moving, 0 to 1. `level()` is the voice level the state shows.
- **Listening to it.** `on('frame', f)` is called every frame. `on('change', f)` and `onChange` are called once for each new state, and once more (with `info().blank`) when the screen goes dark after Turn off. A listener (or `onChange`) may call `set()` as it hears of a state. The new state is then told at once to every listener, and the old one goes no further, so the listeners after it hear the states in order, ending with the one the avatar shows. They used to hear the new state, then the old one. A listener that throws is reported once in the console, and the other listeners and the frame carry on; `stop()` may be called from inside one.
- **`liquid`.** A preset (`'approved'`, `'liquid'`, `'crisp'`) or your own mix of `{ rest, goo, stretch, wobble, glow }`, where any number left out is as approved. Set at creation, it is copied. Set later (`avatar.liquid = 'liquid'`, or `= { goo: 2 }`), a mix is kept as it is, so changing its numbers changes the liquid. An unknown preset is drawn as approved, with a warning.
  - **approved** (the default): the liquid shows only while ink moves. At rest every state is drawn exactly as the engine in `../states.html` draws it, which for the nine approved states is as approved.
  - **liquid**: a little of it stays at rest too, so a state's own collisions (Speaking's bars, Solving's heap) read as liquid.
  - **crisp**: no liquid at all.

### Views

`createView(avatar, canvas, { surface })`, where `surface` is one of:

| `surface` | What it draws |
|---|---|
| `device` | The round screen: white paper, the light, the ink, trims. |
| `app` | The same, and its ink leans a few pixels toward the pointer (the light stays put). |
| `voice` | The same as `device`. |
| `icon` | No trims, so it stays readable at 26 px. |
| `chip` | Bare ink with no paper or light, for inline use. |

Options:

- `body`: `'screen'` (round), `'drop'` (a glossy bead whose outline ripples with the ink's energy) or `'bare'`.
- `ink` and `paper`: any CSS colour. Anything that is not a colour gets the surface's own, as if none were given (so the ink is white on a `dark` screen), with a warning. `paper: null` leaves a round screen unfilled. `dark`: the inverted screen.
- `dilate`: small views fatten the ink a little on their own.
- `autosize`, `dpr`.

A `screen` body clips everything to its circle.

## How a change works

Every mark of every state (dot, soft square, capsule, line, superellipse, Working's 3-D pieces) is
written as one kind of drop. A drop has a centre, an affine frame and a blend between a rounded box and a
superellipse. So any mark can turn into any other, and the shader draws them all the same way.

**Springs, not tweens.** A drop is drawn at its target plus an offset, and only the offset springs back to
zero. The target can be a live, moving mark of the next state, so the drop joins its motion rather than
landing and then starting. When a new status arrives mid-change, the offset is taken afresh from where the
drop is and how fast it is going (inertialization). Position and speed stay continuous at every
interruption. A one-shot left before its end (Turn on cut short by Off, or Off by another state) slows to a
stop over 0.15 s, its clock easing out as the approved ease does, and then holds its picture: its drops slow
down with it, coming to rest over those 0.15 s where they used to stop dead in a frame, and a drop leaving it
sets off at the speed it has. From the frame it is left, the pictures a moment either side of it (which give a
drop's speed as a change sets off and, with the liquid preset, how a drop stretches) are read on that eased clock
too. With the liquid preset they used to be read for that frame on the clock as it ran, so drops leaving Turn on
or Turn off went up to 2e-5 of the frame another way than with the approved preset.

Each spring pulls toward a guide that lets go of the old place over about 0.1 s, in changes through the dot
too. So a drop at rest eases away with no jolt, then lands with a soft overshoot. A drop already moving has
its guide start ahead of it, as far as the spring's damping would carry it, so the spring's first pull is nil
and the drop eases out of its speed instead of being braked. The one exception is the drop that becomes the
dot, coming in from off the centre: its guide starts no farther ahead than it has to go to cover the centre,
so it does not fly on across it as the dot forms. In a change shape for shape from a picture at rest, its
target also carries the old mark's own motion on, fading over 0.8 s as the approved ease fades the old picture
(it stops short of the old loop's seam, and a mark that leaps ends it). A drop leaving a moving mark also goes
most of its way on the approved controller's route: its target eases from where the drop was into its new mark
with that same fade (0.92 of the way when the old mark moves at half a frame width a second or more, less
below that, and less again where the old loop's seam leaves the fade less than 0.8 s, so a drop left just
before the seam is not hurried there and braked hard), and the spring takes the rest. So a ring left while it
spins falls into the middle as the approved one does: at its lowest within 0.0075 of the frame, leaving
Complete anywhere in its loop for Listening or Thinking (the most, 0.0072, for Listening at 6.5–6.625 s, where
the seam shortens the fade; for Thinking 0.0037). Its drops no longer fuse into one blob, where on the way into
Listening they used to for 3–7 frames: as the approved dots overlap at their lowest, they touch and link for a
few frames, and all of them make one piece for a single frame into Listening when Complete is left at
6.255–6.2575 s, and never into Thinking (with the liquid preset, for a frame or two into Listening when it is
left at 148 of 3,001 points of its loop 0.0025 s apart, between 0.945 and 1.515 s and between 5.625 and
6.2825 s, and for a single frame into Thinking at 6 of them, at 5.83, 5.9425 and 6.07–6.0775 s). A change that cuts another short carries nothing on: it starts from the picture as it is, as the
approved controller starts from its frozen picture, so it never replays an old mark's later snap (Orb-solving
left for Idle, and for Off 0.05 s later, flicked a drop at 4.7 of the frame a second; now 1.3). So a drop still
riding a fast mark when the cut comes turns through a near stop over about 0.1 s, as on the spring alone:
leaving Complete's ring, a second status 1 frame to 0.2 s after the first brakes a drop by 20–43% in a frame,
where the approved controller stops it dead. A second status before the next frame cuts nothing short: a change is
set up as the next frame begins, from the picture then on the screen, so two statuses in one frame play exactly
as the second would alone, also where the first would have gone through the dot, or was a change the agent
timed. Leaving Complete (at
four points of its loop, for five states), a drop now sheds at most 15.5% of its speed in any one frame of the
first half second, where it shed up to 49% (the approved controller sheds up to 20%). Just after that, leaving
it at 1.0 s for Working, a drop still on its way into the dot when Working buds out turns back inside it,
shedding 22% of its speed in a frame (0.52 s after the change). The springs are solved exactly, each step of a
change (a drop setting off, a mark budding out) happens at its own moment within a frame, and the speed a drop
carries into a change is read from its mark's own motion over a fixed 1/120 s ahead and behind, not from the
last frame: the mean of the two, or, where the mark sets off or stops within that time, the one that matches a
read 1/960 s behind, so no drop is flung by a mark about to leave (Orb-weaving's flung one at up to 9.8 of the
frame a second). So motion is the same at any frame rate, slowed down too: over 1,900 changes cut in
mid-motion (the 20 states other than Turn on and Off, each left at five points of its loop, into each of the
others), the drops at 30 and 120 fps stay within 3 millionths of the frame of each other (2.7e-6 at 1×,
2.2e-6 at 0.5×), Orb-weaving's beads aside (below). So does how a drop looks as it
runs (how far its goo reaches, and how far and which way it stretches): leaving Complete's ring at 7.0 s for
Listening, what the shader is given for each drop agrees at 30, 60, 120 and 240 fps to the last step or two
of its floats (6e-8 at most), with either preset, where the way a drop stretched used to follow its mark's
motion over the last frame (its outline differed by up to 0.0023 of the frame, 0.0035 with the liquid preset). The exceptions come from when a change starts, and from Orb-weaving's beads. One that is due
between two frames starts on the second: Turn on hands over on the first frame after it ends, as Found, Stumble
and Hop hand over to Idle (the two rates then play up to 0.017 of the frame apart), and a change the
agent times (its `debounce`, the end of the boot) starts on the first frame after it comes due. With nothing
following, the two are up to 0.0004 of the frame apart for about half a second after Turn on; a state that
follows Turn on (held behind it, or asked for as the boot ends), or any change the agent times, starts up to a
frame later at the lower rate, so it plays apart for as long as it plays: at 30 and 120 fps, by up to 0.022 of
the frame for most states, 0.08 for Orb-solving's scramble, and 0.15 for a frame at a time where Orb-weaving's
beads leap across. And a change
cut in at the very instant a mark leaps by design (a loop starting over, an orb wrapping round) starts from
one side of the leap or the other, depending on the frame rate: 0.24 of the frame apart for Complete left
exactly at the end of its loop, and up to 0.6 for Orb-weaving's orb, still a speck, as it wraps round.
Orb-weaving's beads, which hand their marks round between frames, play apart too, in changes into it: at the
two rates its tiny beads (under 0.004 of the frame) can be up to 0.22 of the frame apart, and at 0.5×, as such
a change settles while Orb-weaving's loop begins, a bigger one up to 0.17 for a moment.

**The approved grammar, kept.** Changes take the same routes as the approved controller
(`InHereAvatar.create`):

- **direct.** Same count of marks, not via the dot: Hungarian-matched, shape to shape, staggered clockwise
  from the top. A drop at the centre (Turn on's drops huddled there, or drops still in the dot when the
  change cuts in) goes by where it is heading, so the sweep still starts at the top.
- **hub.** Through one dot. The biggest drop over the centre becomes the dot and goes first, so a dot that
  is there already (a change cut short in the dot, Speaking's bars stacked up) stays the dot, at its size.
  Over the centre means covering it by more than a quarter of the drop's own radius: a drop that only
  reaches past the centre would leave paper there as it swells into the dot. With none over the centre it is
  the first drop at the top, unless another is under three quarters of its distance from the centre; then
  it is the nearest. In a ring they are all as near, so it is the one at the top; in Complete's tick it is
  the dot in the middle of the stroke, so the dot swells there instead of at the tick's far tip. Of drops as
  near the bigger counts as nearer, and drops as big go by the sweep, so the dot is the same at any frame
  rate. Where its own speed would carry that drop off the centre as the dot forms (an orb crossing the middle,
  Turn on cut short), the dot buds from it where it is, at rest, and the drop goes on at its speed and pours
  in. The two blend until they are 0.05 of the frame apart, so the dot's edge grows over a few frames
  instead of stepping out at once: most often about 5, though a parent that lingers near the dot stays blended
  with it for longer (up to 3.3 s in random runs). The shader blends two drops by the larger of their two goos,
  so while they blend the parent's necks to other drops are thinner too: by at most 0.011 of the frame in the
  first three frames and 0.005 after (0.019 and 0.008 with the liquid preset). A neck about to part can part a
  frame sooner, or part for 1–5 frames and join again, with a gap of at most 0.004 of the frame (0.008). The rest pour into it one after another, clockwise from the top, and wait inside it; any that are in
  the dot already (an orb state's orbs not yet peeled away) go last, as nothing of them moves. A drop with
  another of the picture on its way in (a stroke of dots, as in the tick or Speaking's bars) keeps its own
  size until it is in, so a stroke is drawn into the dot rather than piling up on the way. The new marks bud
  out as the old picture lands, 0.6 of the gather's time after its last drop sets off (0.3 s for a picture far
  from the dot), rather than once that time is up, so the dot stands still only for a moment: 0.07–0.18 s from
  Complete's tick into an orb state, Working, Recording or one of the four loops added (Pending, Night, Adrift,
  Scheduling), against 0.10–0.20 s in the approved controller (it was 0.27–0.42 s). They bud out the same way round, the dot itself going last, to the mark at the centre if
  there is one (Recording's dot). The dot stays whole until the new picture is out of it.
- **grow** from blank (a mark at the centre, such as Recording's dot, first), and **vanish** before Turn on.
- Trims (paths, chain links) sit changes out. They shrink away in the first 0.3 s and grow back in the
  last 0.4 s.
- **The light** hands over with the ink. The old state's light goes as the new state's comes in, never
  faster and never in less than 0.6 s, so the screen never dims between two states. The new light lands as
  the change ends: in a change through the dot, as the new picture comes out of it (0.62–1.35 s after
  leaving Complete's tick), its drops within 0.01 of the frame of their marks. A change through the dot can
  take less than 0.6 s (as little as 0.2 s, from Idle or Attention into Speaking); the old light then goes
  on fading after it, until 0.6 s. The shader takes up to 24 lights (Recording alone has twelve, so a change
  from it has more than twelve). Lights at the rim that sit at the same place, as the same state's light
  does in two layers of a change cut short, are joined into one, and what has all but faded is let go, so
  changes that keep cutting each other short do not pile lights up. A quick run of changes can still hold
  more than 24 at once; then the faintest, up to about 0.015 strong, are left out.

**The liquid comes from the motion itself.** It is nothing as a drop sets off and nothing when it lands:

| Cue | What it does |
|---|---|
| goo | A smooth union of the drops, about half a drop's radius at full speed. Drops that meet fuse with a neck and part with one. |
| stretch | A drop in flight runs long the way it goes on screen and keeps its area, also while a change carries it on along its old mark's motion. Where it goes only a little way for how fast it runs (held back by its spring as its mark sets off the other way, or going a little way round a tight bend), it has no clear way to run long in and keeps its shape, rather than turn its stretch about from frame to frame. A drop that is part of a pool keeps its shape. |
| wobble | The outline trembles a little with the ink's energy. |
| glow | The light behind the ink brightens and quickens as the ink moves. |

**Stable identity.** Some states hand their marks round between frames: a loop that ends one place on, or
pieces drawn in depth order. Those are re-matched each frame, so a drop keeps following the same ink. A
target's speed is never read across a loop's seam.

## Drawing

The ink is a WebGL2 fragment shader over the whole view. The drops go up as a small float texture, four
texels each, up to 128 drops. Per pixel, the ink is the smooth union of every drop's signed distance.

- Working's pieces cut their paper gap out of what is behind them, as the engine draws them. A gap
  thinner than a pixel fades out.
- A mark with no place or size (NaN, or an endless number, in a motion's picture) is left out of the ink, as
  the light leaves it out. Its drop goes as the drop of any mark that leaves the picture does, and comes back
  with the mark. The shader used to be given the NaN, which spoils the ink around it.
- The light is the runtime's own shader (`LIQUID_FS`), compiled into the same context with two lines
  changed: a pixel outside the screen is taken to its edge rather than returning early, so the shader's
  derivatives hold at the rim, and on the drop body the light follows the bead's rippling outline. If the
  runtime's shader text changes, it is used as it is, with a warning. The light's and the wobble's clocks
  reach the shaders modulo an exact period, so a screen left on for weeks still moves smoothly. Every view
  on a page shares one GL context and copies its picture into its own canvas.
- Without WebGL2, and while the browser has taken the GL context away, the ink falls back to Canvas2D paths
  (no liquid, Working's paper gaps kept) and the light to the runtime's flat glow. When the context comes
  back, everything is rebuilt.

## What has been checked

- **At rest it is the engine's own drawing** (`equivalence.html`): the nine approved states, Recording as the
  ring of ticks, the five orb states and the seven added, frame for frame. The ink renderer was set against
  the engine's own drawing for all 22 states at six moments each, at 360 px. The difference is 0.3–1.8 % of
  the ink's area, almost all of it antialiasing along edges. Across all 132 frames, 30 pixels are off by more
  than half, 20 of them at Working's paper gaps (3 in Orb-searching, 2 in Adrift, 2 in Stumble, and 1 each in
  Orb-solving, Found and Scheduling). Pending with one to five pips differs by 0.71–0.75 %, with no pixel off by
  more than half.
- **No jumps** (`check.mjs`). It steps the avatar at 60 fps through three runs:
  - every state from Idle and back;
  - 120 random interruptions, 0.15–1.2 s apart;
  - a power cycle.

  A jump is a one-frame move larger than 0.05 of the frame and 2.5 times the moves on either side. None happened
  mid-change. Past the frame in which it leaves its mark, the fastest a changing drop moved was 0.026 of the
  frame in a frame, in the tour, as Thinking was left for Idle (0.023 in the random run, 0.021 in the power
  cycle). A leap is the state's own only when the drop leaps with its mark: sitting on it, a hair short of it,
  or set off towards the dot in the frame its mark leapt. The only leaps are Orb-weaving's own, 7 in the tour,
  11 in the random run (one of them 0.17 s into a change into Turn on) and none in the power cycle: its beads
  that leap across, all of them tiny (the bead that leapt at about a dot's size once a loop, 0.3 s in, still
  leaving the opening dot, now shrinks away first, as a bead does at a pole). Each drop sat
  on its mark as it leapt, but for two tiny beads in the random run, still on their way in, 0.011 and 0.018 of
  the frame short of it. Every run ends at rest, with one drop per mark. When the dot buds from a drop on its
  way across (Turn on at 3 s, then Idle, Thinking after 0.4 s and Idle again), the most the bud's blend with its
  parent can add to the dot's edge must grow by at most 0.006 of the frame in a frame: it grows by at most
  0.0037 (it grew by 0.012 at once).
- **Leaving a motion** (`check.mjs`). Leaving Complete (at 1.5 and 6.25 s, for Idle and for Listening), no
  drop moving faster than 0.8 of the frame a second sheds more than 20% of its speed in any frame of the next
  half second while it keeps 60% of it. The approved controller sheds up to 20% leaving Complete at 1.0 s, and
  up to 10% from these two points; the avatar sheds at most 15% (for Idle at 6.25 s), where it used to shed up
  to 37%. Two statuses in the same frame must play exactly as the second alone, every number the shader is
  given and the light compared frame by frame for two seconds: leaving Complete at 1.25 and 6.25 s with
  Thinking, Idle, Turn on or an orb state first, after a cut (Idle then Listening, 0.3 s into Thinking), back to
  the state showing (Orb-searching then Listening, from Listening), and through the agent (with Idle that it
  times out of Complete first). They agree exactly, where an orb state first sent the change through the dot
  (and such a double used to shed up to 36%). Orb-weaving left just as a mark
  sets off flings no drop (0.08 of the frame a second; it was 7.6).
  Turn on cut short by Off at 2.0 and 4.4 s slows its drops: in the first four frames a drop loses at most 22%
  of its speed in a frame (they used to stop dead), and the ease then brings them to rest, taking a growing
  share of what speed is left each frame (72% and then 92% in its last two frames). Cut at any point (every
  0.01 s), a drop can lose up to 64.5% in one of the first four frames: Turn on's dot, handed to the gather
  when cut at 4.04 s, slowing to turn back. Leaving Listening with a microphone, a change reads the old
  picture with the newest level, as it reads the next (a drop's radius speed jumped by 0.38 of the frame a
  second at the change; now 0.14). The dot going before Turn on eases out, its shrink rate changing by 0.017
  of its size between frames (0.039, all at once, before), and only 0.0006 of the frame is still inked as Turn
  on starts. Leaving Complete's ring while it spins (at 1.25, 6.25 and 6.5 s for Listening, at 1.25 and 6.0 s
  for Thinking), the ring must fall no more than 0.01 of the frame deeper than the approved controller's, and
  its drops, drawn as discs, must never meet in one clump: it falls at most 0.007 deeper (at 6.5 s, where the
  loop's seam shortens the fade; 0.005 at the others), in two clumps at the fewest (it fell up to 0.06 deeper,
  into one). A change that cuts another short must carry no old motion on: from 0.4 s into it, every drop on a
  mark aims at a mark of the state shown (within 1e-16 of the frame; a drop aimed up to 0.30 off). Leaving
  Complete's ring at 7.0 s for Listening, what the shader is given for each drop (its place, size, goo, and how
  far and which way it is stretched) must agree at 30, 60, 120 and 240 fps, with either preset: it agrees within
  6e-8, a step or two of the shader's floats (which way a drop stretched differed by up to 0.036 in those
  numbers, 0.055 with the liquid preset). The share of its way a carry takes must move as its closed form says,
  within 0.02 of the frame a second: it does within 0.007. Over the 196 changes the motion review tried (leaving
  Complete at every quarter second of its loop, Thinking at every second and Turn on at five points), with
  either preset, no stretched drop may turn its outline 30 degrees or more in a frame while it moves less far
  than its outline swings: none does (67 frames of 17 changes did when the way a drop stretched was read from
  frame to frame, 124 of 29 with the liquid preset; and 15 of 6 where a drop went a little way round a tight
  bend at full stretch). Its stretch alone must run the way it goes on screen, within a degree on average
  (weighted by the stretch), 5 degrees at the 99th percentile and 15 at most: it does within 0.26, 2.0 and 6.5
  (0.55, 1.8 and 6.5 with the liquid preset), where it was off by 10.5 on average (7.3) and up to 90 when the
  old mark's motion a carry takes a drop along was left out of it. And it must not step as a change begins by
  more than three times the most it moves in a tick over the next 30, and 0.002: with the liquid preset it
  stepped by up to 0.044 when the cues a drop carries on from were read with its old target.
  Leaving it near its loop's seam (at 6.825, 7.0 and 7.1 s, for Listening), no drop may brake harder than 9.5 of
  the frame a second each second: it brakes at up to 8.4, where with the share whole however short the carry it
  braked at up to 11.1 (elsewhere in the loop it brakes at up to 7.6 for Listening, leaving at about 5.5 s,
  and 8.2 a frame before 6.825 s; 7.5 for Thinking).
- **Handing over** (`check.mjs`). Through every change it tries, the light must not dim more than 0.15 below
  both of the lights it passes between. It does not dim below them at all, there or in 1,520 changes between the
  20 states other than Turn on and Off, each left at four points of its loop, where the old 0.6 s fade dimmed it
  by up to 1.0 on the way into a bright state such as Working, and by 0.7 on the way to or from Complete.
  Leaving Complete's tick, the dot must form within 0.12 of the centre: it forms within 0.088 (it used to swell
  out at the tick's tip, 0.25 away). The lights reach the shader as the avatar uploads them (`packLights`,
  strongest first). In the check's own runs, its changes and an agent whose status changes every 0.15–1.2 s (the
  added statuses among them) need at most 22 at once (Orb-solving → Recording) of the shader's 24; such an
  agent, run for 20 minutes with six other seeds, needed at most 23. Runs of `set()` every 0.15–1.2 s and every
  0.05–0.3 s peak at 23 lights each in the check's minute (the first at 17 before Orb-weaving's beads shrank away
  as they peel out, which leaves its light fainter as it opens). A longer run can need more: run for half an hour,
  their busiest minutes reach 27 and 32, with no upward trend, and then the faintest are left out (see above). A
  malformed light, bloom or wave in a motion's own light (a light or bloom with no size, a bloom stretched by
  something that is not a number (it was drawn round), a wave with no width, a strength that is a word, a number of
  a million or more (also where a change's fade would weigh it under that: such a light flooded the screen as it
  faded), or an entry that is none at all or that cannot be read, say) is left out on its own, in the shader and
  without WebGL, in the Avatar States tool as in the avatar (`packBlooms`, `packWaves`), and lights no more of
  Offline's ring of dots than the light does without it: without WebGL such a bloom or wave stopped the tool's
  stage, on SwiftShader a wave with no width blanked the whole light, and an entry that was none at all stopped the
  avatar. A list of them that is not a list is none, and a number of the look that the shader cannot hold (a rim,
  hue or flow that is a word, say) is the one the motion's own picture gives, as with none, or the default where
  that is no number either (a motion with no place for half its loop, say); a flow (how fast the light's clock
  runs) past 10 either way is 10, and one of 0 holds the light still, so no motion leaves the light's clock spoilt
  for the states after it. Each number and list of the look is read once a frame. A value that reads differently
  each time (a getter, or a `valueOf`) therefore gives every part of the frame the same light. A number or list
  that cannot be read at all costs only itself: one used to put Idle's whole light in place of the motion's. Each
  export that takes a light (`gradientAt`, `blendG`, `lightSlots`, `packLights`, `packBlooms`, `packWaves`, and
  `gradientClocks` for its clock) takes it so on its own, and a frame that throws costs the Avatar States tool that
  frame only. `presence` and `paintGradient` take a BigInt, a symbol, or a number that throws when read, as none
  (they threw). `blendG` gives a layer no weight when its weight is not a number from 0 to 1: a BigInt or a symbol
  used to throw, and a weight of 5 or of 1e308 brightened the light. A weight a hair over 1, where an ease can end,
  still counts. As an orb leaves the centre its light fades in, and as it comes back the light fades out, so the
  orb states' light changes by at most 0.22 in a frame as they open, where it jumped by 0.61, and by at most 0.24
  as they close, where it fell by 0.65 (the seven added states' light, read from their motions the same way: by at
  most 0.27 as they open, Adrift's, and 0.34 as they close, Pending's). It is never brighter than it was: up to
  1.03 lower as they open and 0.96 as they close, and in between by at most 0.08 while an orb is near the centre
  (not at all while none is; these three were measured before the calmer tempo changed Orb-solving, and not again
  since). This light is the runtime's own, so `../states.html` shows the same. A view's ink that is not a colour is
  drawn in the surface's own, white on a dark screen.
- **A state's own light** (`check.mjs`). Within each of the 22 states, over a loop and a second past its seam
  into the next (a one-shot, all of it; a loop over 30 s, its first 30 s and its seam) at 60 fps, the light must
  never step in a frame: no frame's change in the rim, the hue, the flow, the sheen, the lights' strength in all,
  or where round the rim the lights sit (their strength in 36 sectors) may be over 0.01 and over four times the
  larger change of the frames either side. Of the changes over 0.01, the sharpest is 3.3 times the frames beside
  it (Orb-listening's lights). Scheduling's light used to flash as each trade ended: its figure listed the marks
  by the hour each stood at, so as two traded places the light, read from the picture frame by frame, saw them
  leap across the ring. It now lists them by the mark (its length), and each mark keeps its identity through a
  trade. Two lights stepped at their loop's seam: Night's breath ran on past the marks' three breaths, so its
  hue and sheen snapped back each loop, and now it breathes with them; Complete's two lights, half a turn apart,
  turned 0.6 of a turn a loop and jumped back a tenth of a turn (36 degrees) at the seam, and now they ease
  back that tenth as its dots flow back, so each lands where the other began.
- **Complete's tick** (`check.mjs`). `SEEN.complete` (4.1 s) must fall where Complete's own picture stands
  still after its tick has landed and swelled (4.05–4.50 s). With an avatar following the agent, Complete
  is left only once its tick has shown, after each status that leads to it, with the caption in step frame
  by frame (and Complete's line sent once); also slowed down (0.5× and 0.25×), sped up mid-wait, driven at
  0.25× with a second avatar at full speed, behind a slowed Turn on, after a second finish at 1–4 s of
  Complete's own clock and in the last frame before its tick (at 60 and 20 fps; up to 5.5 s with a
  6 s `completeHold`), which must start the hold again, with a task finishing once a loop while it waits,
  through a status that flickers across the picture's loop, and one that keeps changing faster than the
  `debounce` for 12–30 s and for 240 s from just after the change comes due (at 1× and 0.5×, also with a 1 s
  `debounce` for 12–30 s), for 400 s at exactly 0.1× (where the tenth of real time must not count: it ended
  the wait 2.4 s into Complete's loop) and for a minute at 0.05×, with a 0.1 s hold, when another avatar takes over (also from a paused one), and
  paused for a moment. Listening, Thinking, Speaking, Recording and an approval still cut in at once. A
  stopped avatar (paused, or at speed 0) holds the agent as long as a twin going on at full speed from the
  same picture, to a frame or two, and stopped behind Turn on (or the change into it) at most a quarter of a
  second longer (0.18 and 0.20 s); one never ticked, until the change is due; one at 0.02×, about 150 s, also
  with a status changing every 0.3 s; with a new avatar driving every 1, 2 or 4 s, within the one limit. While
  Turn on plays with the next state held behind it (at 0.5×, and at 0.1× with the power back during Turn off,
  where Turn on must still play to its end), the caption keeps Turn on's line and follows at the hand-over. A
  `completeHold` of 0 is kept, a step or speed of Infinity or NaN breaks no clock, and an agent listener that
  throws stops nothing. `set()` and `jump()` never leave the agent waiting.
- **The agent's rules** (`check.mjs`). Each status gives its one state, in the order of priority (starting up
  over a recording, and the seven added in this README's order). Idle comes 0.25 s after a long conversation
  ends and 0.7 s after one that ended 0.1 s in; Pending, Night and Adrift come 0.25 s after a long conversation
  and at once after Turn on; a task comes 0.25 s after Idle and 0.7 s after a task that showed for 0.1 s, and at
  once after a conversation, an approval or a recording. A power cycle drops a finish, `done()` with a label the
  agent does not know takes the oldest task off, and a second finish says its own label. Offline at Idle, the
  chip says the offline line, and a 5.5 s recording sends one caption event a line (6). With two avatars, the
  line stays Turn on's until the one driving hands over (15.37 s at 0.5×, with the other at full speed). Through
  the agent, the power going off cuts Turn on short, and `detach()` drops a state held behind it. A listener
  added before the avatar that changes the status as it hears of a change (Listening as Complete shows, a finish
  as Idle shows, an approval held behind Turn on at 0.5×, a power cycle from dark, back online, and a status
  flipped there and back once the app has moved the avatar with `set()` or `jump()`, which left it where the app
  put it) leaves the avatar in step with the agent, its light included, and Turn on plays once; one that
  detaches the avatar as it hears of Complete, or as the agent goes offline, leaves it where it was. Turn on
  that the app starts with `set()` or `jump()` plays once when the agent then powers on (at once or 3 s later);
  after a `set()` that moves nothing, or on an avatar created while the agent boots, a power cycle inside one
  emit plays Turn off and Turn on once each; and `jump(id, t)` keeps its time.
- **One-shots and Pending** (`check.mjs`). Stumble, Found and Hop play to their end, in 59 cases: over
  Working at 1× the avatar leaves them 4.79, 3.06 and 3.51 s after they were asked for, and the agent 5.45,
  3.72 and 4.07 s after (an avatar paused for good 1 s in holds the agent as long as a twin at full speed);
  with no avatar the agent holds them 5.07, 3.35 and 3.80 s. Another task, and a finish asked early or late in
  one, wait for it; the finish then shows Complete for its whole hold (with a `completeHold` of 0, until its tick
  has landed), and the one-shot does not come back after it; with no avatar too, a finish 0.3 s in shows
  Complete after it, with either hold. `done()` while the power is off takes its task off, and its Complete runs
  out behind Turn on (with a 9 s `completeHold`, it shows after Turn on). A new loss 1 s into Found sends the
  agent back to Adrift 0.27 s later, and a reach that flickers for 2.5 s shows Found once. Pending shows one to
  five pips (7 shows five); a count sent 3, 5 or 7 s into it leaves the drops as they were until the next loop
  (11.15 s into it), the fastest then moving 0.019 of the frame in a frame (0.015 for one sent as Pending
  begins). The chip's 58 lines, in Chinese and in English, are the app's words.
- **Edge cases** (`check.mjs`). Each of these fails with its fix taken out.
  - `info()`, read straight after `set()`, must give what the next frame gives (the mode, the length and
    the new state's clock), in eleven changes that cover all five ways (hub, direct, vanish, grow and at once).
  - Leaving Turn on (at 1, 2, 3, 4.3, 5 and 7.5 s) and Turn off (at 2 s) for Idle, Listening and Thinking,
    the drops must go the same way with either preset.
  - Every number of the look must give the light as it is with the number left out when it is a word, NaN,
    Infinity, 1e308, a BigInt, a symbol, an object or a getter that throws.
  - A number that gives 0.3 when first read, and then NaN, 1e300 or an error, must give the light that 0.3
    gives, in `gradientAt`, in `blendG` and in the avatar's frames.
  - A list that cannot be read, or that holds an entry that cannot be read, must give the light as none does.
  - A dot with no place must leave the light as it is without the dot.
  - `presence`, `paintGradient` and `blendG` must take a BigInt, a symbol and a number that throws as none.
  - `blendG` must give no weight to a layer whose weight is not a number from 0 to 1, and must keep a layer
    whose weight is 1 + 2e-15.
  - A motion with a mark at NaN must give the shader finite numbers only, on the motion and through changes
    into and out of it, with either preset.
  - Through the agent, these must play frame for frame as the agent's state alone:
    - the power flipped and back in one frame, while Turn off is on its way, while it plays and while Turn
      on plays;
    - 2 s into a Turn on the app started, the app's status sent just before the agent's: Listening, Idle or
      Off and then the power on, or Listening, Idle or Orb-weaving and then Thinking.
  - A status the agent sends inside its tick must play as one sent just after the tick, in each of the four
    frames where Turn on's drops come and go.
  - Two avatars that follow one agent, with the driver ticked last, must show every change in the same frame
    through 30 s of statuses.
  - A `'state'` listener that answers with a held-back status must leave the chip on the agent's line. It used
    to keep the old line for 48 frames.
  - A `'caption'` listener that speaks up as a task is done must leave the next listener on the newest line.
    It used to keep the old line for 120 frames.
  - A `'change'` listener, or `onChange`, that calls `set()` must leave the next listener hearing the states in
    order.
  - `jump(id, t)` with a time of Infinity, -Infinity, NaN, text, a BigInt or an object must play as
    `jump(id, 0)`, and the avatar must follow a `set()` after it.
- **Cost.** All four views of the demo together (464, 176, 52 and 36 px at 2× pixel ratio) take about
  5 ms a frame in Chrome on this Mac.

## Learned from Muse and Today

The demo's app follows what the two reference products do. `RESEARCH.md` has the sources.

- **The avatar heads the conversation.** It sits top-centre of the chat, with a status chip under it that
  says what it is doing in a present-progressive line, and becomes a ticker when the line is long.
- **Proactive messages come from the avatar,** as a bubble with one or two actions. The bar for sending
  one is high.
- **You can't trust what you can't see.** Tapping the avatar or the chip opens what it has done and what it
  is allowed to do. An action that matters asks first, on a card with Allow / Deny.
- **One character, every surface.** Phone, desktop and the device's screen all show the same presence, in
  step.
- **It reacts the instant you speak or interrupt.** Voice states cut in at once over anything below them
  (only the power and a recording outrank them), and the motion never restarts from zero: it carries on
  from where it is.
