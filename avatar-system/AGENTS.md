# Instructions for coding agents: avatar-system

This folder is the InHere liquid avatar system. One agent turns the system's status into one of twenty-two
states. An avatar moves liquid ink into each state, and views draw it on canvases. Hosts, such as the web demo and
the native app, vendor two files from here. [README.md](README.md) is the reference.
[NATIVE-INTEGRATION.md](NATIVE-INTEGRATION.md) is the handoff for the native app, and [native/](native/) holds the
reference host code.

## Files

| File | Rule |
|---|---|
| `liquid-avatar.js` | The system: agent, avatar, views, the 22 states' list (`STATUS`), their lines (`CAPTIONS`). Edit it here. |
| `states-runtime.js` | Generated from [../states.html](../states.html) by `sync.mjs` (its first line says so). Never edit it. |
| `../motions/*.js` | Motion files imported into the Avatar States tool (`#src-imports` in `../states.html`): the orb states, and pending, night, adrift and found, stumble, hop and scheduling. `sync.mjs` carries them into `states-runtime.js`. |
| `sync.mjs`, `check.mjs`, `equivalence.html` | Regenerate, motion check, look check. |
| `index.html` | The demo. |
| `native/host.html`, `native/LiquidAvatarView.swift`, `native/AvatarStatus.swift` | Reference code for native hosts. Generic and small. |
| `native/AvatarLine.swift` | The app's line composer: a state and the app's facts in, the app's `Strings.Resident` text out. App-specific by design. |
| `native/swift-repo/` | For the app repo: the `Strings.Resident` accessors and catalog entries (patches), and drafts in Chinese for its SPEC-031, SPEC-030, decision log, AGENTS.md, CLAUDE.md and the contract request. Text to paste, not code to run here. |
| `README.md`, `NATIVE-INTEGRATION.md`, `RESEARCH.md` | Documentation. |

## Hard rules

1. Never edit `states-runtime.js` by hand. Change `../states.html`, or a motion file it imports from `../motions/`,
   then run `node avatar-system/sync.mjs` from the repo root.
2. After any change to `liquid-avatar.js`, `states-runtime.js`, `../states.html` or a motion file, run
   `node avatar-system/check.mjs`. It takes about 50 s, must end with "all good", and exits with 1 on a problem.
   Then open `equivalence.html`, which must say "All 22 states match the engine's own drawing."
3. Keep the twenty-two state ids, their order and what each stands for (README, "The states: one for each status";
   `STATUS` in `liquid-avatar.js`). Hosts key their text, their tests and their still pictures on the ids. Renaming
   or removing one breaks every host. The owner decided option (a) on 2026-12-09: 14 `orb-solving` stands for a
   long-horizon task (task kind `'long'`), and scheduling is its own state, 22 `scheduling` (task kind
   `'schedule'`). Do not move a meaning back.
4. Timing and motion constants live here: `minDwell`, `debounce`, `completeHold`, `SEEN` (Complete 4.1 s; Stumble,
   Found and Hop their own lengths), `URGENT`, the resting states (`REST`), the one-shots (`ONCE`), the transition
   timings and the presets. An app never sets or overrides them. If a host needs other behaviour, change it here,
   check it, and every host gets it with its next copy.
5. Hosts copy `states-runtime.js` and `liquid-avatar.js` byte for byte, both from one commit on main, and record the
   commit and both SHA-256. Nobody patches a vendored copy; fix it here.
6. No user data goes into a page. Hosts send kinds, flags and counts only: task kinds, `attention` as `{}`, the
   pending count, `night`, `reach`, and a hop's kind as a word. No titles, names or text from the box.
7. `native/` serves any host, except `AvatarLine.swift` and `swift-repo/`, which are for the inhere app. App types,
   app features and the app's glue stay out of the generic files; the glue is sketched in NATIVE-INTEGRATION.md.
8. The lines are the app's words. The app composes its chip line natively from its own `Localizable.xcstrings` keys
   (owner decision 2), and the agent's `CAPTIONS` say the same words, so the web demo and the app agree. Change a
   line only together with the app's key (NATIVE-INTEGRATION.md §6.1), and check the new words against the app's
   copy rules (§6.3) before you write them.

## The integration contract

- Load `states-runtime.js`, then `liquid-avatar.js`, which throws otherwise. `states-runtime.js` calls `eval` while
  it loads (`avatar-system/states-runtime.js:678-680`), so a Content Security Policy must allow `'unsafe-eval'`.
- One agent per status source, an avatar that follows it, a view per canvas:

  ```js
  const agent = InHereLiquid.createAgent({ status: system });   // power off: starts dark, not with Turn off
  const avatar = InHereLiquid.createAvatar({ agent });           // moves the agent's clock as it ticks
  InHereLiquid.createView(avatar, canvas, { surface: 'app', ink, paper });
  avatar.start();
  agent.on('state', id => { /* the agent's state changed; the picture follows */ });
  agent.on('caption', c => { /* the line changed: the host's own words for c.state */ });
  agent.update(system);        // the full status, whenever it changes
  agent.done();                // a task finished: Complete
  agent.failed();              // a task failed: Stumble
  agent.hop('acknowledged');   // a reaction that jumps: Hop
  ```

- `system` is the host's status object: `power`, `recording`, `conversation`, `attention`, `tasks`, `offline`,
  `pending`, `night`, `reach`. In a page, do not make it a top-level `var status`: that is `window.status`, which is
  always a string.
- `update()` merges, so a field left out keeps its last value: send every field, and clear one with `null`, `false`,
  `0` or `[]`.
- Task kinds: `act`, `search`, `transcribe`, `schedule`, `remember`, `long`. One task shows its kind's state; two or
  more show `orb-working`.
- `reach: 'lost'` gives Adrift; back from `'lost'` with the power on plays Found. `pending` is a whole number: the
  picture shows 1-5 pips, the line the real number. `night` stands in for Idle only.
- `failed()` and `hop()` are ignored while the power is off. `done()` is not: it still takes its task off, and its
  hold counts from the call, so Complete shows after Turn on only if the hold is still running when Turn on ends
  (the default 3.2 s never is). The host page drops a finish, a failure or a hop sent with the power off.
  Complete, Stumble, Found and Hop each play to their end and then hand over to whatever the status gives; the
  power, a recording, the conversation and an approval cut them short. A finish asked while Stumble, Found or Hop
  shows waits for it, and Complete then shows for its whole hold (`completeHold` starts once the one-shot has
  played; with a hold of 0, until its tick has landed, as at rest). A one-shot the agent has left for anything
  but a cut does not come back.
- Text: a native host writes its own line for the state the agent's line speaks for (`'caption'`'s `state`; the
  host page forwards it as `line`). The agent's state (`'state'`) can be ahead of it: when Turn on began late,
  `'state'` already names the next state while the avatar still plays Turn on, and the line stays Turn on's.
- Native hosts use [native/host.html](native/host.html) with
  [native/LiquidAvatarView.swift](native/LiquidAvatarView.swift): commands `boot`, `apply` (done, status, failed,
  hop; a status that turns the power off goes alone, and the one-shots sent with it are dropped), `run`, `still`,
  `look`, `lean`; messages `ready` (with the line's state), `state`, `line`, `error` (NATIVE-INTEGRATION.md §2.9).
  While stopped, the controller drops one-shots and keeps the reach the avatar had when it stopped.

## Do

- Read the README section of whatever you change, and keep README.md, NATIVE-INTEGRATION.md and `native/` in step
  with the code: API, numbers and line citations. When a vendored file changes, update its SHA-256 and the line
  citations in NATIVE-INTEGRATION.md; update the timings there when P1 or `check.mjs` is run again.
- Cite code as path:line from the repo root; cite the app as path:line from its root, at the commit you checked.
- Say what you did not run. Mark it as not verified.
- When something `native/host.html` uses changes (`createAgent`, `createAvatar`, `createView`, the frame loop of
  `avatar.start()`, which the page copies, `tick`, `render`, `paused`, `jump`, `view.opts`, `SEEN`, `SURFACES`,
  `TASKS`, `gpu`, the agent's `failed`, `hop` and `'caption'`), update the host page and check `native/` again.
- When a state, a status field or a line changes, update `AvatarStatus.swift`, `AvatarLine.swift`, the patches in
  `native/swift-repo/`, and the tables in NATIVE-INTEGRATION.md §4-§6 together.
- The new states' motions were picked from the variants in `../demo/new-states/` and copied into `../motions/` with
  the ids renamed. Change them in `../motions/`. Stumble, Hop and Scheduling there are slower than the variants, and
  Orb-solving than its first cut (the calmer tempo, NATIVE-INTEGRATION.md §1.1): keep rests on the dot and soft
  peels and gathers.
- In a motion, list each mark in the same place in its figure every frame, by the mark, not by where it stands: the
  light is read from the picture frame by frame and flashes when two marks swap places in the list (Scheduling's
  trades did). A state's light (a motion's `look`, or the state's light in `../states.html`) must end its loop as
  it began, or it steps at the seam (Night's breath and Complete's two lights did). `check.mjs` checks that
  within each state the light never steps in a frame, across the loop's seam too.
- When a motion's picture changes, pick its still pose again (`POSE` in `native/host.html`) and say so in
  NATIVE-INTEGRATION.md §2.7.

## Do not

- Edit `states-runtime.js`, or a vendored copy in a host.
- Change state ids, what a status means, or the timing from a host.
- Put labels, titles or any user text into a page, or call `createMic` from the native app: the app owns the
  device's audio.
- Show the agent's caption text in the native app: it composes the same words from its own keys.
- Use private WebKit API (`drawsBackground`, occlusion switches).
- Start a second implementation (JavaScriptCore with Metal, or a Swift port) without the owner's decision
  (NATIVE-INTEGRATION.md §10).
- Give the app a source for a state the owner has not mapped: 06 `thinking` (D7) and 14's `'long'` (D10) wait, and
  the interim signals are exactly those in NATIVE-INTEGRATION.md §7.2.
- Change the drafts in `native/swift-repo/` without checking them against the app at the commit they will be pasted
  into.

## Verify

- `node avatar-system/check.mjs` from the repo root.
- Open `equivalence.html` and `index.html` straight from disk in Chrome, Edge or Safari.
- `native/` Swift files: typecheck for iOS 17 (Simulator), macOS 14 and visionOS 26 (Simulator), each in the app's
  language mode (Swift 5 with default main-actor isolation) and in Swift 6, with no errors and no warnings.
  `AvatarLine.swift` calls the app's `Strings.Resident` accessors, so outside the app add a stand-in file that
  declares them (`Strings-stub.swift` below; never shipped). In zsh (`${=p}` splits the pair):

  ```zsh
  cd avatar-system/native
  for p in "iphonesimulator arm64-apple-ios17.0-simulator" "macosx arm64-apple-macos14.0" \
           "xrsimulator arm64-apple-xros26.0-simulator"; do
    set -- ${=p}
    xcrun -sdk $1 swiftc -typecheck -target $2 -swift-version 5 -default-isolation MainActor \
      AvatarStatus.swift AvatarLine.swift LiquidAvatarView.swift Strings-stub.swift
    xcrun -sdk $1 swiftc -typecheck -target $2 -swift-version 6 \
      AvatarStatus.swift AvatarLine.swift LiquidAvatarView.swift Strings-stub.swift
  done
  ```

- A behaviour change in `native/`: check it in a host on macOS and iOS (the app's component demo is the place).
- New or changed words: run them through the app's copy-check rules (NATIVE-INTEGRATION.md §6.3) with sample
  values; in the app, `make validate-catalog` runs the real check at merge.
- Before a host vendors: `shasum -a 256 avatar-system/liquid-avatar.js avatar-system/states-runtime.js`.

## Read next

- [README.md](README.md): the system, the states, the agent, how a change works, what has been checked.
- [NATIVE-INTEGRATION.md](NATIVE-INTEGRATION.md): the native app. The owner's decisions and defaults, how the
  system works, the steps into the app, each signal's source, the states and their lines, the contract requests,
  the web view, the proofs, the other paths, acceptance.
- [native/](native/): the host page, the Swift controller and view, the status values and the line composer.
- [native/swift-repo/](native/swift-repo/): the app's strings patches and documentation drafts.
- Work inside the app follows the app's own AGENTS.md and CLAUDE.md.
