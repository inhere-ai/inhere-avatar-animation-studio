# Native integration

This is the handoff for putting the InHere liquid avatar into AgentComputer-SwiftUI, the inhere app for iOS and
macOS, in place of the BotAvatarsKit Flower it shows today. It is written for the iOS and macOS engineers and their
coding agents who make the change in the app, and for the owner, whose decisions it records. It replaces the first
handoff (studio `8803b11`, app `0d9789c`). Since then the owner has decided to send every state, keep the captions
and match the app's statuses one for one, and the system has grown from fifteen states to twenty-two.

In short:

- Each place that shows a live avatar gets one `WKWebView`. It runs the studio's two files unchanged, through a
  small host page ([Path A](#2-how-the-system-works)).
- The app sends the status as kinds, flags and counts, never user data. With the status it says how many tasks
  finished (`done`) and failed (`failed`) since the last call, and whether the avatar should jump (`hop`).
- The page reports two states: the one it shows, and the one whose line the chip should show. The app writes that
  line itself, from its own `Localizable.xcstrings` keys.
- Until the box contract has task kinds, a recording object and a long-horizon flag, the app infers some inputs
  from signals it already has. The owner amends SPEC-030 D8 for these interim avatar signals only
  ([§7](#7-contract-requests-and-the-spec-030-d8-amendment)).
- Read [§3](#3-step-by-step-from-the-studio-to-the-app) for the steps. Every step names the files to change.

| File | What it is |
|---|---|
| [native/host.html](native/host.html) | The bridge page (250 lines). It loads the two files and keeps one agent, one avatar and one view. |
| [native/LiquidAvatarView.swift](native/LiquidAvatarView.swift) | The controller (`LiquidAvatarController`), the SwiftUI view and the web view's delegates. |
| [native/AvatarStatus.swift](native/AvatarStatus.swift) | The values that cross the bridge: the status, the 22 states, the task kinds, the hop kinds and the surfaces. |
| [native/AvatarLine.swift](native/AvatarLine.swift) | The chip's line, composed natively: a state and the app's facts in, a `LocalizedStringResource` out. |
| [native/swift-repo/](native/swift-repo/) | For the app repo: the `Strings.Resident` accessors and catalog entries (`Strings+Resident.swift.patch`, `Localizable.xcstrings.patch`), and drafts in Chinese for SPEC-031, SPEC-030, the decision log, AGENTS.md, CLAUDE.md and the contract request. |
| [AGENTS.md](AGENTS.md) | The rules for coding agents working in this folder. |

## Versions, sources and conventions

| | Commit | Notes |
|---|---|---|
| Studio (this repo) | Branch `feature/liquid-avatar-system`: `8803b11` plus this round's changes, not committed yet. Until they are, the SHA-256s below identify the files. | `avatar-system/` is not on main yet. Vendor from a main commit and record that one (step 2). |
| App | `407ea9b`, branch `feature/0.0.3/all` | Read only. Nothing in the app has been changed. |
| Contract | inhere-contracts 0.26.0 (`361228e`), protocol v3 | As the app pins it (`inhereUnitTests/Fixtures/InhereContracts/CONTRACT_COMMIT`); the app's hello sends `v: 3` (`AgentComputer/Services/Contract/InhereContractTransport.swift:183`). |

SHA-256 of the files this round builds:

- `avatar-system/liquid-avatar.js` (2,076 lines): `5ca8f45417dbfcb2484bc4e50d1408e438afba093d45eac6bd11f2840df1a2da`
- `avatar-system/states-runtime.js` (1,942 lines): `9f1a4a11dd0134ae32d2440b7dcbdf7211f9fe70df74cd0ab2bbd1f05babee45`
- `avatar-system/native/host.html` (250 lines): `0cccf72d52e6480cbd52573af9acd042fc55c7b70da955340fe966ae2ebbca21`

**2026-12-16 control update.** Recording’s center-dot size now allows 0 (hidden); its default remains 1. This control-only update did not change runtime line numbers. The Node check again ended with "all good" and the browser equivalence check passed all 22 states. Native host proofs and Swift typechecks were not rerun for this update.

**2026-12-16 Recording v2, first experiment (superseded below).** The studio added a separate `recording-v2` variant, using the supplied Pending opening and a fixed three-square layout. Runtime line numbers were unchanged. The liquid system still selects its original twenty-two mapped states. The Node check ended with "all good", browser equivalence passed all 22 system states, and the variant matched Pending at count 3 over 601 sampled frames, including its loop endpoints. Lottie generation also passed. Native host proofs and Swift typechecks were not rerun for this studio-only variant.

**2026-12-16 Recording v2, Working + Recording (superseded below).** At the owner’s request, `recording-v2` now combines state 11’s three tilted orbital planes with state 04’s exact tick geometry and 20.4-second fill/empty cycle. Twelve ticks are distributed four per orbit; the center dot defaults to hidden and can follow voice. The Orb opening/closing makes the full loop 22.33 s. Runtime line numbers and the twenty-two system mappings were unchanged. Node checks ended with "all good" and browser equivalence passed all 22 system states. Additional checks covered the variant over 1,341 frames, parameter extremes, loop endpoints within 1e-10, tick geometry against Recording at six phases, synthetic live-input response and Lottie generation. Native proofs, Swift typechecks and a physical microphone session were not rerun.

**2026-12-16 Recording v2, single ring (current).** The owner requested one ring only. `recording-v2` now draws exactly twelve ticks on the original circular radius, with no center mark, inner marks or orbit paths, in a 20.4-second loop. Tick size retains a subtle voice pulse. Runtime line numbers were unchanged. Node checks ended with "all good"; browser equivalence passed all 22 system states. A 1,225-frame check confirmed twelve marks on one radius throughout; reference geometry, synthetic microphone response and Lottie generation passed. Native proofs, Swift typechecks and a physical microphone session were not rerun.

**2026-12-16 studio selection and Recording v3.** The studio removes Speaking (05), Pending (16), Adrift (18) and Hop (21) from its list and exports, preserving the other numbers. Recording v3 (24) is an additional single liquid ring with the Orb-style peel, gentle tilt, depth and a travelling voice wave (10.57 s). The studio exposes and exports 20 states; the native system still selects its original 22 mapped states. The generated runtime hash above includes v3, with runtime line numbers unchanged. Node checks ended with "all good" and browser equivalence passed all 22 system states. V3 frame/parameter, loop, synthetic microphone and Lottie checks passed; selection/spec/runtime export checks verified the four exclusions, 20-state count and stable numbers after save/restore. Native proofs, Swift typechecks and a physical microphone session were not rerun.

**2026-12-16 editor entry and Recording v4.** The root entry now opens the current editor with Recording v3 selected; the original ten-state Motion Lab is preserved at `motion-lab.html`. State query links select a variant after saved motions are restored, recovering bundled states when an older browser selection omits the requested variant. Recording v4 (25) extends Pending’s dot-to-ring gathering into five voice-responsive waveform bars (10.57 s). The studio now exposes and exports 21 states; the native system retains its 22 mapped states. The runtime hash above includes v4 and line numbers are unchanged. Node checks ended with "all good" and browser equivalence passed all 22 system states. V4 frame/parameter, loop, synthetic microphone, Lottie, export and save/restore checks passed. Browser checks confirmed the root entry selects v3 and the direct v4 link selects v4. Native proofs, Swift typechecks and a physical microphone session were not rerun.

**2026-12-27 all states back in the studio.** `states.html` lists and exports every state again: Speaking (05), Pending (16), Adrift (18) and Hop (21) return, 25 in all, which supersedes the 2026-12-16 studio selection. No motion changed: regenerating the runtime gives the same file, so the hash above stands. Node checks ended with "all good"; the page's list, spec, Lottie, export readme and exported runtime each carry all 25.

**Where the numbers come from.** The proofs ran on one Mac (Apple M1 Max, macOS 26.5.2, Xcode 26.5, Swift
6.3.2). Their harnesses are not in this repo; their results are recorded here and tagged:

- **P1**, the reference code proof: [native/LiquidAvatarView.swift](native/LiquidAvatarView.swift) and
  [native/host.html](native/host.html), with the two files, in a real `WKWebView` in an offscreen window that is
  never key or frontmost. This round reran it with the 22-state files at the calmer tempo and this round's native
  code (host.html's apply turns the power off first; the controller holds the reach while stopped): 68 of 68
  checks in each of 2 runs (the earlier 63, and 5 of the reach held while stopped), 51 of 51 checks of the new
  states and calls in each of 2 runs, 13 of 13 hardened checks in 1 run, and the 22 stills at `POSE` all distinct
  ([§9.1](#91-p1-the-reference-code-in-a-real-web-view)). The review's fixes came after those runs; with the files
  above, each of the four ran once more: 68 of 68, 51 of 51, 13 of 13, and the 22 stills the same to the byte as
  before. Earlier runs: with the 22-state files before the calmer tempo, 63 of 63 in each of 4 runs, 51 of 51 in
  each of the 2 final runs and 13 of 13 in each of 2 runs; with the fifteen-state files, 59 of 59 checks (first
  handoff), and 59 of 59 in each of 4 runs after the orb depth fix.
- **P2**, an earlier web view proof on macOS: process model, memory, frame loop and transparency. Not rerun.
- **P3**, a JavaScriptCore proof on macOS: the two files in a bare `JSContext`, with the JIT on and off, through a
  scripted day. Not rerun; it ran on the fifteen-state files.
- **P4**, a renderer proof on macOS: Chrome against `WKWebView`, and a Metal port of the two shaders. Not rerun.
- **P5**, agent timing: the two files in Node, loaded as `avatar-system/check.mjs` loads them, stepped at 60 fps,
  with 3 s in each state before a change unless a row says otherwise. Not rerun; the fifteen states' timings are
  unchanged by design (the new code adds states and does not touch their holds).
- **R**, the avatar system's own checks: `node avatar-system/check.mjs` must end with "all good", and
  [equivalence.html](equivalence.html) must say "All 22 states match the engine's own drawing." With this
  round's files `check.mjs` ends with "all good" (exit 0, about 50 s), and equivalence.html, in headless Chrome with
  WebGL2, says "All 22 states match the engine's own drawing." over 132 frames (6 for each state): the difference
  is 0.26-1.82 % of the ink, and 30 pixels are off by more than half.

**How code is cited.**

- Studio code is cited from this repo's root, for example `avatar-system/states-runtime.js:1941`.
- App code is cited from the app repo's root at `407ea9b`, for example
  `AgentComputer/Features/Workspace/InhereContractAssistantAvatar.swift:98`, `SPEC/031-personal-assistant.md:182`
  or `AGENTS.md:42`. App paths are not links: they do not resolve here.
- Line numbers in `liquid-avatar.js`, `states-runtime.js` and `native/host.html` are those of the files with the
  SHA-256s above. `check.mjs`, `equivalence.html`, `README.md` and the Swift files in `native/` are cited by name,
  symbol or section.

**Numbers.** Every measured number is from this round's files unless the text names an earlier round. None of them
is a decision.

## 1. What this is, and the owner's decisions

### 1.1 Binding decisions

From the owner in the side chat (2026-12-09). They replace the first handoff's decision 4 (where each input comes
from), decision 7 (drop the Flower's behaviours), decision 12 (the chip's words) and its rule that the app drives
only ten states.

1. **Send every state.** Recording (04), Transcribing (13, `orb-listening`), Scheduling (22, new), Remembering (15,
   `orb-weaving`), Searching (12, `orb-searching`) and the privacy light (`offline`) are sent.
   - Until the box contract has them, the app infers them from signals it already has (interim, app side).
   - The owner amends SPEC-030 D8 ("no features outside the contract") for these interim avatar signals only.
   - The box team is asked to add `task.kind` (act, search, transcribe, schedule, remember), a recording object
     (meetings, memos, with elapsed time) and a long-horizon flag on tasks ([§7](#7-contract-requests-and-the-spec-030-d8-amendment)).
2. **Keep the captions.** The chip line stays. The app composes it from `Localizable.xcstrings` keys
   (`resident.avatar.*`, reusing the app's existing keys where they exist), and every text passes
   `Scripts/check-copy.py`. No user data goes into the page; counts are filled in natively.
3. **Explain the system and give step-by-step instructions** (this document). The host stays a `WKWebView` per
   surface running the two JS files unchanged (Path A). Paths B and C stay documented, without code.
4. **Match the app's statuses exactly**, adding states where the system was short:

| App status today | Avatar state |
|---|---|
| idle "Right here if you need me" | 02 `idle` |
| speaking: the steward writing its reply (a new app status; contract current-action rule six: while a reply is written, no action is current) | 05 `speaking` |
| working "On it…" (the steward's run) | 07 `working` |
| watching "Keeping an eye on N tasks" | 11 `orb-working` (several tasks); one task shows its kind's state |
| a long-horizon task, from a flag the box will add (contract request) | 14 `orb-solving` (the cube picture; option (a)) |
| listening "All ears" | 03 `listening` |
| waiting "Waiting for your nod" | 09 `attention` |
| reaction "One done!" | 08 `complete` |
| pending "N things waiting on you" | 16 `pending` (new) |
| idle at night "Dozing…" (23:00-06:59) | 17 `night` (new) |
| "Can’t reach the box" | 18 `adrift` (new); the reconnect plays 19 `found` (new), "Back online!" |
| reaction "A task failed" | 20 `stumble` (new) |
| the reactions that jump today | 21 `hop` (new) |
| a schedule task (the steward adding a trigger) | 22 `scheduling` (new); 14 now means long-horizon |

From the user (2026-12-10), the picks among the side chat's variants in `demo/new-states/`:

| State id | Variant | Source line | Length in the system | Kind |
|---|---|---|---|---|
| `pending` | pips (`pending-b`) | `demo/new-states/pending-states.js:93` | 9.87 s | loop; count 1-5 (`params.count`) |
| `night` | lying down (`night-a`) | `demo/new-states/night-states.js:60` | 24.57 s | loop |
| `adrift` | calling (`adrift-a`) | `demo/new-states/adrift-states.js:73` | 9.97 s | loop (10 marks and 20 trims) |
| `found` | found (`adrift-found`) | `demo/new-states/adrift-states.js:122` | 3.07 s | one-shot |
| `stumble` | sag (`stumble-a`) | `demo/new-states/stumble-states.js:57` | 4.794 s (calmer tempo) | one-shot |
| `hop` | jump (`hop-b`) | `demo/new-states/hop-states.js:70` | 3.525 s (calmer tempo) | one-shot |
| `scheduling` | sorting (`schedule-a`) | `demo/new-states/schedule-states.js:59` | 11.685 s (calmer tempo) | loop |

The system goes from 15 to **22 states**: the fifteen in their old order, then pending, night, adrift, found,
stumble, hop and scheduling (16-22). The built runtime (`InHereAvatar.STATES`) reports the lengths above.

Then, from the user (2026-12-10), **a calmer tempo** for four states, built in `motions/` (the variants in
`demo/new-states/` keep their first cuts: Stumble 2.97 s, Hop 2.22 s, Scheduling 7.13 s). Each peels out of the
dot and gathers back into it more slowly and softly. Hop and Stumble also rest longer on the dot before the peel
and after the gather (Hop 0.3 s and 0.34 s, Stumble 0.3 s and 0.28 s; their first cuts, like Scheduling and
Orb-solving now, 0.12 s and 0.25 s); Scheduling and Orb-solving rest on their open figure before the first trade
or move, and after each one:

- **Hop** (3.525 s): a slower crouch, jump and landing, and a lower jump (`lift` 0.20, not 0.28; `squash` 0.11,
  not 0.20). It keeps the first cut's light, drawn out over its new length.
- **Stumble** (4.794 s): the marks slide down together into the heap, which is held about half a second, and
  the heap gathers into the dot from its middle out, both sides together.
- **Scheduling** (11.685 s a loop): seven trades instead of nine, each slower (0.56 s) and followed by a rest
  (0.24 s), and a slower read of the finished day (2.15 s). Each mark keeps its identity through a trade, so the
  light follows the marks round instead of flashing as a trade ends ([§9.2](#92-p2-p5-and-r)).
- **Orb-solving** (14, 11.00 s a loop; it was 6.51 s): 4 moves out and 4 back instead of 6 and 6, each turning
  over 0.7 s with the system's ease (ease5) and resting 0.15 s, and a slower peel and gather.

The still poses of these four were picked again for the new pictures ([§2.7](#27-still-mode-reduce-motion)).

### 1.2 Defaults the owner may change

The studio builds these as written. Each is a recommended default, and the owner may change it. D1-D16 are this
document's numbers, not SPEC-030's decisions: where SPEC-030's D8 is meant, this document says "SPEC-030 D8".

| # | Default | Where it shows |
|---|---|---|
| D1 | **Hop is a one-shot state**, not an overlay: the avatar shows one state at a time. It plays to its end, then the agent goes to whatever the status gives. | [§2.5](#25-one-shots-and-the-hold) |
| D2 | **Which reactions hop.** The app's jumping reactions (`Reaction.jumps`, `InhereContractAssistantReactions.swift:72-77`): acknowledged ("Got it!"), reminder ("Ding! …"), summary (a tap), plus the jump when a steward run ends (`pokeAll()` today), call `hop(kind)`. taskDone ("One done!") plays Complete through `done()` instead. reconnected ("Back online!") plays Found when Adrift was showing; after a short drop that never reached Adrift it calls `hop('reconnected')`. Under Reduce Motion no hop is sent (as `present` does today), and the host drops one that arrives while still. | [§4.9](#49-hopkind) |
| D3 | **One-shots hand over to the state underneath.** Complete, Stumble, Found and Hop each play to their end (the one-shot hold), then the agent goes to whatever the status gives. Urgent statuses (power, recording, conversation, attention) still cut in at once. A finish that comes while Stumble, Found or Hop shows waits for it, and Complete then shows for its whole hold. A one-shot that the agent has left for anything but a cut does not come back. | [§2.5](#25-one-shots-and-the-hold) |
| D4 | **Priority**, highest first: off › on › recording › conversation › attention › complete › stumble › found › hop › adrift › several tasks › one task (by kind, including long and scheduling) › pending › night › idle. Note: the app's mood today puts "Can’t reach the box" first (`AgentComputer/Services/Contract/InhereContractWorkspaceSource.swift:263`); here attention and the one-shots outrank Adrift. | [§2.3](#23-which-state-wins) |
| D5 | **Urgency.** `URGENT` gains stumble, hop and found. Pending, night and adrift are calm: they wait for the debounce and `minDwell`. | [§2.4](#24-urgent-and-held-changes) |
| D6 | **Adrift starts after 10 s**, when the app's own banner and sidebar say it can't reach the box (`connectionStatus == .unreachable`), and only after the avatar has been on in this app run. `.reconnecting` (the first 10 s) and `.syncing` change nothing. It clears at `.online`, which plays Found. Losing the box again during Found cancels Found and goes back to Adrift. Before the first live connection the avatar stays Off, and the app's banner and sidebar say why. | [§4.12](#412-reach) |
| D7 | **06 thinking stays unmapped.** Nothing sends `'thinking'` in v1. Its candidate source, if the owner wants it, is rule six `thinking` (`currentAction?.source == "thinking"`). No key is added for it until it is driven. | [§4.4](#44-conversation-thinking) |
| D8 | **The steward's run outranks the tasks list (option B).** While the steward's run is in progress, the app sends only the steward's own entry as `tasks` (one entry, so 07 or its kind's state); otherwise it sends the box tasks. This keeps today's mood order (working over watching) and its line "On it…". | [§4.6](#46-tasks) |
| D9 | **Pending shows 1-5 pips**; above 5 the picture shows 5 and the line shows the real N. The count changes only when Pending begins or while its picture is on the dot between loops, so the drops never jump. | [§2.8](#28-the-status-calls-and-events) |
| D10 | **14's new words:** 正在一步步做 / Working step by step. 14 is not sent until the box adds the long-horizon flag (no interim heuristic). | [§6.1](#61-keys-and-words) |
| D11 | **The privacy light** (`offline: true`) is Only Local: `box.networkMode == .viaComputer` (`InhereContractSettingsModel.isOnlyLocal`). Its line replaces Idle's line only: 仅本地 · 不会发给云端模型 / Only Local · nothing is sent to cloud models (`resident.avatar.localOnly`). The box-wide `privacyMode == .noCloud` ("Local model") is an option, with `resident.avatar.localModel`. | [§4.7](#47-offline-the-privacy-light) |
| D12 | **No titles in the chip.** The chip shows counts only, as today (one line, `fixedSize`). Keys with a title (the `.task` keys of the captions study) are an option. The page never gets labels. | [§6](#6-lines-and-the-copy-check) |
| D13 | **Words.** The app's existing words win where the app has a key; other states get new keys with the studio's words fixed to pass the check. The studio's own `CAPTIONS` (its web demo) say the same words, except for one box task: the app keeps "Keeping an eye on 1 task" where the demo says "On it…" (Q3). | [§6.1](#61-keys-and-words) |
| D14 | **Scheduling and Remembering windows (interim).** From the moment a steward-made trigger (Scheduling) or memory (Remembering) arrives live, until the steward's run ends, and for at least 7 s from its arrival. | [§4.6](#46-tasks) |
| D15 | **Attention** keeps today's rule: any pending approval with no task, deferred ones included (as `assistantMood` counts them today). Excluding deferred approvals is an owner option. | [§4.5](#45-attention) |
| D16 | **Recording** is `VoiceController.phase == .recording` (macOS dictation). `.preparing` changes nothing. The chip's clock comes from the app's own stamp, taken when the phase becomes `.recording`. | [§4.2](#42-recording) |

### 1.3 Decisions kept from the first handoff

Still open for the owner, with the same recommended defaults. Their old numbers are kept so the earlier
discussion stays traceable.

| # | Decision | Recommended default | See |
|---|---|---|---|
| 1 | How the app hosts the avatar | Path A, one `WKWebView` per live surface. Now binding (decision 3 above). | [§2](#2-how-the-system-works) |
| 2 | Vendor the two studio files and add a host page adapted from the studio's, replacing the BotAvatarsKit clause of the dependency whitelist in `AGENTS.md:42`, `CLAUDE.md:7` and `CLAUDE.md:98` together | Approve | [§3, step 10](#step-10-the-apps-documents) |
| 3 | PD-108 fixes the avatar as the client's Flower (`SPEC/031-personal-assistant.md:182`) | Change it to the InHere liquid avatar | [§3, step 10](#step-10-the-apps-documents) |
| 5 | Surface of the status panel's 150 pt avatar | `app`, as the header (`device` is the alternative) | [§8.1](#81-surfaces-and-use-sites) |
| 6 | The macOS sidebar row (20 pt) | A static image, light and dark, exported once from the studio | [§8.1](#81-surfaces-and-use-sites) |
| 7 | The Flower's own behaviours | Now mapped: night sleep is Night, the hop is Hop, the mouth face is Attention. Looking at the inbox or the draft, and following the pointer, are dropped. | [§8.7](#87-the-flowers-behaviours) |
| 8 | macOS pointer lean on the header (`lean(toward:)`, fed from the existing hover) | Not in v1 | [§2.9](#29-the-bridge) |
| 9 | The still pictures shown under Reduce Motion (`POSE` in the host page) | Design reviews them; the studio adds a supported still call, which also fixes the light's phase | [§2.7](#27-still-mode-reduce-motion) |
| 10 | Hardening: the scripts in a named content world, with the page's own JavaScript off | Not in v1 | [§8.5](#85-setup-and-security-baseline) |
| 11 | The licence notice for the thinking-orbs credit (`avatar-system/states-runtime.js:7`, MIT) | The upstream MIT text, in `AgentComputer/Resources/ThirdParty/thinking-orbs-LICENSE.txt` next to the Lucide and SwiftTerm licences | [§3, step 4](#step-4-vendor-the-files) |
| 13 | The ink and paper token values | The studio's defaults: ink `#1A1A1A` on paper `#FFFFFF`, swapped in dark | [§8.2](#82-colours) |
| 14 | A task that finishes or fails, or a hop, while a surface is stopped | Do not replay it: the surface's baseline moves on without Complete, Stumble or Hop. The same for the reach: a box lost and back while it is stopped shows neither Adrift nor Found; a box back after Adrift showed plays Found when it runs again | [§2.9](#29-the-bridge), [§4.12](#412-reach) |

Decisions 4 and 12 are replaced by the binding decisions above. The full list of what is still open, with the
questions this round adds, is in [§12](#12-open-owner-decisions-and-follow-ups).

## 2. How the system works

### 2.1 Agent, avatar, views

- **The agent** (`InHereLiquid.createAgent({status})`, `avatar-system/liquid-avatar.js:1850`).
  Status in, state out. It picks one of 22 states, holds it as long as it must, and times each change. It also
  keeps the chip's line: which state the line speaks for, and the studio's own words for it.
- **The avatar** (`createAvatar({agent})`). The liquid motion model. It follows its agent, and moves the agent's
  clock when it is ticked.
- **The view** (`createView(avatar, canvas, {surface, ink, paper})`). It draws on a canvas: a WebGL2 ink shader
  plus the runtime's light shader, or Canvas 2D without WebGL2.

`states-runtime.js` defines the globals `INHERE` and `InHereAvatar`; `liquid-avatar.js` defines `InHereLiquid`.
Load `states-runtime.js` first: `liquid-avatar.js` throws otherwise. `states-runtime.js` calls `eval` while it loads
(`avatar-system/states-runtime.js:678-680`), so a page with a Content Security Policy must allow `'unsafe-eval'`.
[README.md](README.md) is the full reference.

Where the pictures come from:

- The ten built-in states are in `avatar-system/states-runtime.js:843-856` (Turn on is 461/60 s, Turn off 394/60 s).
- The five orb states and the seven new ones are motion files imported into the Avatar States tool:
  `motions/orb-states.js` and the six new files `motions/pending-states.js`, `motions/night-states.js`,
  `motions/adrift-states.js` (Adrift and Found), `motions/stumble-states.js`, `motions/hop-states.js` and
  `motions/schedule-states.js`. The tool keeps them in `states.html`'s `#src-imports` block, and `sync.mjs` copies
  that block into `states-runtime.js` as one line, which restores them when the file loads
  (`avatar-system/states-runtime.js:1941`).
- `liquid-avatar.js` selects and numbers the 22 (`STATUS`, `avatar-system/liquid-avatar.js:1718`),
  and sets `InHereAvatar.STATES` to them in that order.

### 2.2 The 22 states

| # | id | Stands for | # | id | Stands for |
|---|---|---|---|---|---|
| 01 | `on` | Turn on | 12 | `orb-searching` | Searching |
| 02 | `idle` | Ready, nothing in progress | 13 | `orb-listening` | Transcribing |
| 03 | `listening` | Hearing you | 14 | `orb-solving` | A long-horizon task (it meant scheduling before) |
| 04 | `recording` | Recording | 15 | `orb-weaving` | Remembering |
| 05 | `speaking` | Answering | 16 | `pending` | Things waiting on you |
| 06 | `thinking` | Thinking (not sent in v1) | 17 | `night` | Dozing at night |
| 07 | `working` | One task at work | 18 | `adrift` | Can’t reach the box |
| 08 | `complete` | A task has just finished | 19 | `found` | Back online |
| 09 | `attention` | Needs your OK | 20 | `stumble` | A task failed |
| 10 | `off` | Turn off | 21 | `hop` | A little jump |
| 11 | `orb-working` | Several tasks at once | 22 | `scheduling` | Adding a trigger |

The full table, with the picture, the app status, the rank, the length and the line key of each, is in
[§5](#5-the-states-table).

### 2.3 Which state wins

`resolve()` (`avatar-system/liquid-avatar.js:1905`) ranks, highest first (D4):

off › on (while Turn on plays) › recording › conversation › attention › complete › stumble › found › hop › adrift ›
two or more tasks › one task by its kind › pending › night › idle.

- The conversation outranks attention. So the app's speaking and listening rules leave out the time when the
  steward's own approval waits ([§4.3](#43-conversation-speaking-and-listening)); otherwise the approval would never
  show.
- Today's mood ranks "Can’t reach the box" first. Here attention and the one-shots outrank Adrift (D4).
- One task shows its kind's state: `act` Working (07), `search` Searching (12), `transcribe` Transcribing (13),
  `long` the long-horizon task (14), `remember` Remembering (15), `schedule` Scheduling (22). Two or more give
  Orb working (11) whatever their kinds.

### 2.4 Urgent and held changes

`want()` (`avatar-system/liquid-avatar.js:1967`) decides when a change happens:

- A change into an urgent state happens at once. The urgent states (`URGENT`) are off, on, recording, listening,
  thinking, speaking, attention, complete, stumble, found and hop (D5).
- A task state that takes over from an urgent state also comes at once, unless that state is a one-shot (complete,
  stumble, found, hop): a one-shot waits for its hold ([§2.5](#25-one-shots-and-the-hold)).
- Anything else is held until the current state has shown for `minDwell` and the new status has stood for
  `debounce`, whichever is later. A different pending state starts the wait again. That includes going back to
  rest: Idle, or Pending, Night or Adrift in its place (`REST`). Right after Turn on, a resting state other than
  Idle comes at once, as a task does.
- The calm states are idle, working, the orb states, scheduling, pending, night and adrift.

The defaults are `minDwell` 0.8 s, `debounce` 0.25 s and `completeHold` 3.2 s. They belong to the studio. An app
never sets them.

| Measured | Time |
|---|---|
| An urgent change, from `apply` to the `'state'` message (P1): thinking, listening, working, attention | 5.7-6.6 ms |
| The other changes that come at once (P1): power on and off, Complete, Stumble, Found, Hop | 5.6-7.1 ms (Complete 8.1 ms once, in still mode; Found 5.4-12.2 ms when `run(true)` sends the reach held while stopped) |
| A held change: two tasks to Orb working, attention cleared to Idle (P1). The `debounce` counts from the agent's last tick, which can come well before the status when frames are late, so the wait can be shorter | 0.20-0.22 s |
| The new calm changes (P1): Night, Pending at night, Adrift, the long-horizon task | 0.19-0.27 s |
| Idle after a long conversation ends (R, README "What has been checked") | 0.25 s |
| Idle after a conversation that ended 0.1 s in (R) | 0.7 s |
| Complete left after `done()`, with an avatar driving the agent (P5). It is left only once its own picture is 4.1 s in (`SEEN.complete`), and the change into that picture takes longer from some states: from Listening or Thinking 4.12 s, Idle or Attention 4.17 s, Speaking 4.48 s, Working 4.52 s, an orb state 4.57-4.58 s, Recording 4.65 s | 4.12-4.65 s |
| The same, with no avatar attached (P5) | 3.48 s |
| Complete left after `done()` in still mode (P1): `completeHold` and the next 250 ms tick | 3.49-3.50 s |
| Working again after `done()` from Orb working, with a task left (P1) | 4.53-4.54 s |
| Idle after `power: 'on'` (P1): Turn on's 7.683 s, then Idle's hold | 7.85-7.86 s |
| Pending, or a task, after `power: 'on'` (P1): no hold after Turn on | 7.68-7.70 s |
| Idle after the last task's `done()` (P1) | 4.16-4.17 s |
| Stumble, Found and Hop: from the call to the state underneath (P1). Stumble from Orb working with one task left, to Working; Found to Night; Hop to Working | 5.45-5.46 s, 3.71-3.72 s, 4.08-4.09 s |
| The same over Working at 1× (R, `check.mjs`): the avatar plays them to 4.79, 3.06 and 3.51 s of their 4.794, 3.07 and 3.525 s; with no avatar attached they hold 5.07, 3.35 and 3.80 s | 5.45 s, 3.72 s, 4.07 s |
| A schedule task sent during Hop: Scheduling once Hop has played (P1) | 4.09-4.10 s after the hop |
| A finish 1 s into Stumble, its task the last (the host page in headless Chrome): Complete once Stumble has played, then its whole hold, then Idle | Complete 5.34 s after the failure, for 4.11 s |
| A new loss 1 s into Found, back to Adrift (P1; `check.mjs` 0.27 s) | 0.23-0.27 s |

**The agent's clock moves only when it is ticked.** In a page, the avatar ticks it from `requestAnimationFrame`,
and WebKit stops that for a hidden window. While nothing ticks, an urgent change still happens at once, because it
happens inside `update()`, `done()`, `failed()` or `hop()`. A held change waits for the next tick.

### 2.5 One-shots and the hold

- **Turn on** is held by the agent for its length (7.683 s) in real time. From the dark, the avatar's Turn on
  begins at once and ends with the agent's. When it began late (power on 0.8 s after power off, while Turn off
  still clears; `avatar-system/liquid-avatar.js:1473`), the avatar holds whatever the agent asks for behind Turn on,
  and plays it when its Turn on ends. The chip keeps Turn on's line meanwhile: in P1 the line turned 1.03-1.04 s
  after the state.
- **Complete** is a 7.5 s loop held like a one-shot. `done()` sets the finish for `completeHold` (3.2 s), `URGENT`
  brings Complete in at once, and leaving it waits until the avatar's clock in Complete reaches `SEEN.complete`,
  4.1 s. Urgent statuses still cut in.
- **Stumble (4.794 s), Found (3.07 s) and Hop (3.525 s)** are true one-shots: their motions end on the dot and say
  `once: true, next: 'idle'`. The agent holds them the way it holds Complete:
  - `SEEN[id]` is the one-shot's length;
  - the agent runs a timer of that length;
  - leaving a state in `SEEN` waits until its picture has played that far.

  Each plays to its end, then the agent goes to whatever the status gives (D3), not always Idle. Urgent statuses
  (power, recording, conversation, attention) cut in at once.
- **Two one-shots.** A one-shot asked for while another one shows waits for it.
  - A finish always plays after it: its `completeHold` starts only once the one-shot has played, so Complete
    shows for its whole hold and never runs out behind Stumble, Found or Hop (with a hold of 0, Complete shows
    until its tick has landed, as at rest).
  - Stumble, Found or Hop plays after it if its picture's length, counted from when it was asked for, has not
    passed.
  - One asked for again while it shows is taken into the one showing, so each plays once.
- **A one-shot the agent has left for anything but a cut does not come back.** Left that way, it has played: for
  example Stumble, once Complete takes over after it, or, with no avatar to wait for, once a finish takes over
  after `minDwell`. One that a recording, the conversation or an approval cut short comes back after the cut if
  its picture's length, counted from when it was asked for, has not passed; the power going off clears it.
- **An outranked one-shot is not queued past its moment.** For example, `failed()` while Attention shows: if
  Attention lasts longer than Stumble's 4.794 s, Stumble never shows.
- `failed(label)` mirrors `done(label)`: it takes the matching task off (or the oldest) and plays Stumble.
  `hop(kind)` plays Hop; `kind` is any string, and the page never shows it. Both are ignored while power is off.
- **Found** starts when `reach` goes from `'lost'` to anything else while power is on. `reach` going `'lost'` again
  ends a Found in progress (back to Adrift).
- **Power off** clears every one-shot timer (the finish, Stumble, Found, Hop), and drops a pending Complete.
- **In still mode** a one-shot never ends inside the avatar, which is paused on its still; the agent's timer moves
  it on ([§2.7](#27-still-mode-reduce-motion)).

### 2.6 Turn on and Turn off

- `power: 'off'` plays Turn off (6.567 s) and leaves the screen empty. An agent made with power off starts dark,
  without Turn off.
- `'off'` then `'on'` plays Turn on (7.683 s), then the state the status gives. In this app that is the first live
  connection of the run, and the first one after a pairing change ([§4.1](#41-power)).
- A surface made later starts in the current state, without Turn on: a controller made with `power: .on` starts
  where its status resolves.

### 2.7 Still mode (Reduce Motion)

The avatar has no reduced-motion mode of its own. The app's convention is that under Reduce Motion things change
without motion while their text and accessibility information still update
(`AgentComputer/Shared/Components/AppStateMotion.swift:7`). Two things do not meet it:

- `avatar.paused` alone: a paused avatar never shows a change. Its pictures stand still, and the agent's clock
  moves only when the avatar is ticked.
- The `crisp` preset: it still moves.

So the host page has a still mode:

- The avatar is paused, and a 250 ms timer ticks it in real time (at most 1 s a tick), so the agent's clock moves:
  Turn on ends, Complete's hold and the one-shots' timers end, held changes happen.
- On each state the page draws one picture: `avatar.jump(id, POSE[id])`, Turn off as the empty screen.
- A hop that arrives while still is dropped: under Reduce Motion a reaction only changes the words (D2).
- The line and the accessibility value change as usual.

Checked with this round's files (P1):

- 0 px change in 1 s. Thinking comes at once; its still is 101,614-101,637 px from Idle's, and it stands.
- A held change resolves on the slow ticks: 0.66 s after it was sent.
- Turn on passes: Idle 8.02 s after power on.
- Idle's still comes back identical within still mode, and Turn off is the empty screen.
- A hop is dropped: no Hop, the line stays, and the still stands (0 px in 1 s).
- `failed()` gives Stumble at once; its still stands (0 px in 0.8 s), and it hands over to Night 5.04-5.07 s after
  the call (its 4.794 s, ended on the slow ticks).
- Pending's still shows its count: 2 pips give 4.16-4.17 % ink, 5 pips 6.77 %.
- `done()` gives Complete at once, and Complete leaves 3.49-3.50 s after the call.
- All 22 stills at `POSE` are distinct (231 pairs). The least distinct pair is Turn off's empty screen and Night,
  4,778 px apart, then the empty screen and Stumble (5,464 px) and Hop (5,550 px). A recount of the saved PNGs, by
  the harness's own measure, finds without the empty screen Night and Stumble the least distinct (6,296 px), then
  Night and Hop (6,932 px), and among the old fifteen Idle and Attention (7,112 px). Eighteen of the 22 stills are
  the same, pixel for pixel, as the last round's; the four picked again (Orb-solving, Stumble, Hop, Scheduling)
  changed.

A separate harness found the limit of "identical": after live motion, still mode's Idle has the same ink but the
light in another phase (18,765 px differ, none of them ink). `jump()` sets the ink's time, not the light's clock.

`POSE`, seconds into each state's own picture (`avatar-system/native/host.html:91`), for design review
(decision 9). The four states of the calmer tempo were picked again for their new pictures, each scored against the
other 21 stills and looked at:

- `orb-solving` 6.3 s (it was 2): the scramble undoing, a move in hand (the third of four running back);
- `stumble` 3.3 s (it was 1.8): the heap held (the slide lands at 2.88 s, the hold runs to 3.59 s);
- `hop` 1.65 s (it was 1): the top of the jump (the flight runs 1.40-1.90 s);
- `scheduling` 5.3 s (it was 3.6): the fifth of seven trades half done.

After the review, Orb-weaving's picture changed only while it peels out and gathers back (0.13-0.77 s and
9.57-10.03 s into its 10.37 s loop), Night's light only after its last breath (from 23.53 s) and Complete's light
only from 4.5 s. No pose falls there (Orb-weaving 3 s, Night 16.2 s, Complete 4.1 s), so none was picked again, and
the 22 stills are the same to the byte as before.

| State | Pose (s) | State | Pose (s) | State | Pose (s) |
|---|---|---|---|---|---|
| on | 4 | complete | 4.1 (`SEEN.complete`) | pending | 3 |
| idle | 3 | attention | 0.45 | night | 16.2 |
| listening | 1.5 | off | the empty screen | adrift | 6 |
| recording | 4.5 | orb-working | 3 | found | 1.7 |
| speaking | 3.5 | orb-searching | 3 | stumble | 3.3 |
| thinking | 2.5 | orb-listening | 2 | hop | 1.65 |
| working | 1.5 | orb-solving | 6.3 | scheduling | 5.3 |
| | | orb-weaving | 3 | | |

`jump()` is documented "for labs and tests" in [README.md](README.md). A supported still call is a studio
follow-up ([§12](#12-open-owner-decisions-and-follow-ups)).

### 2.8 The status, calls and events

What `agent.update(patch)` reads:

| Field | Values | Gives |
|---|---|---|
| `power` | `'on'`, `'off'` | `'off'` gives Turn off; `'off'` then `'on'` gives Turn on |
| `recording` | `false`, `true` | Recording |
| `conversation` | `null`, `'listening'`, `'thinking'`, `'speaking'` | The state of the same name |
| `attention` | `null`, `{}` | Attention |
| `tasks` | `[]`, `[{kind}, ...]`; kinds `act`, `search`, `transcribe`, `schedule`, `remember`, `long` | One: its kind's state. Two or more: Orb working |
| `offline` | `false`, `true` | The privacy light: the Offline dress of the light. Not a state, and not "can't reach the box" |
| `pending` | an integer, 0 or more (0 clears) | Pending, with one pip per thing up to five |
| `night` | `false`, `true` | Night, where Idle would show |
| `reach` | `null`, `'lost'` | Adrift; back from `'lost'` while on plays Found |

And three calls:

| Call | Plays | Notes |
|---|---|---|
| `done(label)` | Complete | Takes the matching task off, or the oldest. While off it still does, and its hold counts from the call: Complete shows after Turn on only if the hold is still running when Turn on ends (the default 3.2 s never is). The host page drops it with the power off. |
| `failed(label)` | Stumble | The same, for a failure. Ignored while off. |
| `hop(kind)` | Hop | `kind` is any string; the app's are acknowledged, reminder, summary, reconnected and replied. Ignored while off. |

- `update()` merges what it is sent, so a field left out keeps its last value. `null`, `false`, `''`, `0` and `[]`
  clear a field. Through the bridge every field is always written: the host page's `full()` fills each field the
  host leaves out with its clear value, and [native/AvatarStatus.swift](native/AvatarStatus.swift) encodes every
  field anyway.
- **Kinds, flags and counts only.** The page never gets a title, a name or any text from the box. `resolve()` tests
  `attention` for truth and counts the tasks. `done()` and `failed()` with no label take the oldest task off, and
  the full status follows in the same call anyway. Labels only feed the agent's own caption words, which the app
  does not show.
- `full()` sends `attention` as `{}`, at most 32 tasks as `{kind}`, and turns an unknown kind into `act`. Every value
  crosses as a `callAsyncJavaScript` argument, never as script text.
- **Pending's count.** The agent shows the count with `InHereAvatar.tune('pending', { params: { count } })`, clamped
  to 1-5, only when Pending begins or while its picture is on the dot between loops (D9). So a count that changes
  while Pending shows reaches the picture at the next loop, and the line shows the real N at once.
- **Night** stands in for Idle only. It ranks under pending and the tasks.

Events:

| Event | Payload | In this app |
|---|---|---|
| `'state'` | the state id | Forwarded as `state`: the agent's new state. The picture follows it, after Turn on when Turn on began late. No event fires for the first state; the host page sends `agent.state` with `ready`. |
| `'caption'` | `{text, state, label, offline}` | Forwarded as `line`, with the state only: the state whose line the chip shows. The text and the label stay in the page. |
| `'bubble'` | `{text, state, ...}` | Not used. Sent only by `agent.say()`, which this app never calls. |
| `'offline'` | boolean | Not used. |

The line's state is not always the one in the `state` message. When Turn on began late, `state` already names the
next state while the avatar still plays Turn on, and the line stays Turn on's until the avatar hands over
([§2.5](#25-one-shots-and-the-hold)). A held change moves neither. That is why the chip follows `line`, not
`state`.

### 2.9 The bridge

```
SwiftUI surface ─ LiquidAvatarController ─ WKWebView ─ liquid-avatar-host.html ─ states-runtime.js
  apply, run, still, look, lean ──────────▶ callAsyncJavaScript:                    liquid-avatar.js
                                           InHereBridge.call(name, args)
  state, lineState, ready, lastError ◀──── webkit.messageHandlers.inhere: ready, state, line, error
                                           one agent, one avatar, one view, its own frame loop
```

- [native/host.html](native/host.html) installs an error trap before the libraries load, loads them, and exposes a
  frozen `window.InHereBridge` with six commands. It runs its own frame loop rather than `avatar.start()`, so each
  frame sits inside the page's own try/catch.
- [native/LiquidAvatarView.swift](native/LiquidAvatarView.swift) has `LiquidAvatarController`
  (`@MainActor @Observable`), `LiquidAvatarView`, and the bridge object that is the navigation, UI and script
  message delegate.
- [native/AvatarStatus.swift](native/AvatarStatus.swift) has `AvatarStatus`, `AvatarPower`, `AvatarConversation`,
  `AvatarTaskKind`, `AvatarReach`, `AvatarHopKind`, `AvatarState` and `AvatarSurface`.
- [native/AvatarLine.swift](native/AvatarLine.swift) has `AvatarLine.line(_:_:locale:)` and `AvatarLine.Facts`.

In, as `window.InHereBridge.call(name, args)` through `callAsyncJavaScript`, with `name` and `args` (a JSON array)
passed as arguments:

| Command | Arguments | Does |
|---|---|---|
| `boot` | `{surface, ink, paper, status, still, run}` | Once. Creates the agent from the full status, the avatar and the view; posts `ready`. |
| `apply` | `done`, `status`, `failed`, `hop` | The power first: if `full(status)` turns the power off, only `agent.update` runs, so Turn off comes at once and a finish, failure or hop sent with it is dropped (none starts only to be cut in the same call). Otherwise `agent.done()` `done` times (no label, at most 16), `agent.failed()` once if `failed` is above 0, `agent.hop(kind)` once if `hop` is a kind and the page is not still, then `agent.update(full(status))`: all in one call, so the one-shot and the new status land in the same frame. |
| `run` | `on` | Starts or stops the frame loop. Stopped, nothing ticks. |
| `still` | `on` | Still mode ([§2.7](#27-still-mode-reduce-motion)). |
| `look` | `ink`, `paper` | New colours for the same view; draws one frame if no loop runs. |
| `lean` | `x`, `y` (-1 to 1) or nulls | The `app` surface's ink leans toward a point; nulls stop it. |

The page throws `already booted`, `not booted` and `no command`. Every command is the same script:

```swift
webView.callAsyncJavaScript("return window.InHereBridge.call(name, JSON.parse(args));",
                            arguments: ["name": name, "args": String(decoding: data, as: UTF8.self)],
                            in: nil, in: .page)
```

Out, through the `inhere` message handler:

| Message | Fields | Controller |
|---|---|---|
| `ready` | `webgl2`, `dpr`, `state`, `line` | `ready`, `state`, `lineState` |
| `state` | `state` | `state` |
| `line` | `state` (no text, no label) | `lineState`. Sent when the agent's line changes. |
| `error` | `kind`, `message`, `stack`; each failure once | `lastError`, for logs |

The controller keeps what is sent before the page is up (the latest status, colours and modes, and the one-shots:
the finished and failed counts and the latest hop) and sends it with the boot. Its API:

| Member | Does |
|---|---|
| `init(page:surface:ink:paper:status:still:)` | Makes nothing yet: the web view is made when a view first shows it |
| `apply(_ status:, done:, failed:, hop:)` | The full status; `done` and `failed` tasks since the last call; `hop`, a kind or nil. The one-shots count only while the avatar runs (decision 14): while it is stopped they are dropped and never replay, and before the page is up they go with the boot only if it runs |
| `run(_:)` | Starts or stops; starting sends the full status again. While stopped, the page keeps the reach it had when the avatar stopped, so a box lost and back again meanwhile never reaches the agent (no Adrift, no Found); starting sends the real reach, and a box back after Adrift showed plays Found then (decision 14) |
| `still(_:)` | Still mode on or off |
| `look(ink:paper:)` | New CSS colours |
| `lean(toward:)` | A point from -1 to 1, or nil |
| `state`, `lineState`, `ready`, `lastError` | What the page reported: the agent's state, the line's state, the boot, the last error |

`LiquidAvatarView(controller:isActive:)` clips to a circle, stays transparent until the page is ready, is hidden
from accessibility, and runs the avatar only while it is on screen, `isActive` is true and the scene is active.

`AvatarLine.line(state, facts, locale:)` returns the chip's line for a line state, or nil for Hop: the chip then
keeps the line it had, and the reaction's text shows over it anyway ([§6.2](#62-composing-the-line)).

### 2.10 API quick reference

**The agent**, `InHereLiquid.createAgent(o)`:

| | |
|---|---|
| Options | `status` (applied before the first state), `minDwell`, `debounce`, `completeHold`, `lang` (`'zh'` or `'en'`) |
| Properties | `state`, `status` (change it only through `update`), `caption`, `lang`, `minDwell`, `debounce`, `completeHold` |
| Methods | `update(patch)`, `done(label)`, `failed(label)`, `hop(kind)`, `say(text, extra)`, `tick(dt)`, `on(event, fn)` (returns an unsubscribe function), `resolve()`, `time()` |
| Events | `'state'`, `'caption'`, `'bubble'`, `'offline'` |

**The avatar**, `InHereLiquid.createAvatar(o)`:

| | |
|---|---|
| Options | `agent`, `start`, `liquid` (`'approved'`, `'liquid'`, `'crisp'`), `gradient`, `offline`, `offlinePalette`, `offlineRing` |
| Properties | `speed`, `paused`, `frame`, `views`, `mic`, `agent` |
| Methods | `start()`, `stop()`, `tick(dt)`, `render()`, `set(id)`, `jump(id, t)` (labs and tests), `info()`, `state()`, `time()`, `detach()`, `on('frame' or 'change', fn)` |

**The view**, `InHereLiquid.createView(avatar, canvas, o)`: options `surface`, `body`, `paper`, `ink`, `dark`,
`light`, `trims`, `lean`, `inset`, `dilate`, `autosize`, `dpr`; `view.opts` is live.

**Constants**: `InHereLiquid.SEEN`, `SURFACES`, `TASKS`, `STATUS`; `InHereAvatar.STATES`; `InHereAvatar.tune(id, o)`.
[README.md](README.md) has the rest.

## 3. Step by step: from the studio to the app

Do the steps in order. Each names the files. App paths are at `407ea9b`; check them again on the commit you branch
from. Code marked *sketch* shows the shape; adapt it to the app's types.

### Step 1. Collect the owner's decisions and approvals

Before any code in the app:

- the defaults D1-D16 ([§1.2](#12-defaults-the-owner-may-change)) and the kept decisions
  ([§1.3](#13-decisions-kept-from-the-first-handoff)), plus the new questions in
  [§12](#12-open-owner-decisions-and-follow-ups);
- the whitelist change (red line 8, `AGENTS.md:42`; `CLAUDE.md:7` and `CLAUDE.md:98`) and PD-108
  (`SPEC/031-personal-assistant.md:182`);
- the SPEC-030 D8 amendment for the interim avatar signals (`SPEC/030-inhere-contracts-integration.md:219`;
  [§7](#7-contract-requests-and-the-spec-030-d8-amendment)).

### Step 2. Land the studio files on main

1. In the studio, `node avatar-system/check.mjs` ends with "all good", and [equivalence.html](equivalence.html) says
   "All 22 states match the engine's own drawing."
2. Merge `avatar-system/` and `motions/` to main.
3. Record the main commit and the SHA-256 of the two files:
   `shasum -a 256 avatar-system/liquid-avatar.js avatar-system/states-runtime.js`. They go into SPEC-031 §29 and
   ADR-131 in place of `<提交>`.

### Step 3. Branch in the app

- From `feature/0.0.3/all`, for example `feature/0.0.3/liquid_avatar`. The naming rule is
  `feature/<迭代版本>/<主题>` (`AGENTS.md:56`). That line still says the iteration is `0.0.2`; the integration branch
  is `0.0.3`.
- Commit messages in Chinese (`AGENTS.md:57`).
- Before pasting a document draft, check the numbers: a parallel branch (`.harness/context/current-session.md:3`,
  `feature/0.0.3/inspiration`, committed locally and not pushed) may have taken §29 or ADR-131.

### Step 4. Vendor the files

| Path in the app | What | From |
|---|---|---|
| `AgentComputer/Resources/LiquidAvatar/states-runtime.js` | Byte for byte | `avatar-system/states-runtime.js` at the main commit |
| `AgentComputer/Resources/LiquidAvatar/liquid-avatar.js` | Byte for byte | `avatar-system/liquid-avatar.js` at the same commit |
| `AgentComputer/Resources/LiquidAvatar/liquid-avatar-host.html` | The host page, renamed. Not vendored: it is the app's own file, adapted from the reference, and the app may change it | [native/host.html](native/host.html) |
| `AgentComputer/Resources/ThirdParty/thinking-orbs-LICENSE.txt` | The licence notice for the thinking-orbs credit (decision 11) | The upstream MIT text |
| `AgentComputer/Assets.xcassets/assistant-avatar.imageset/` | The sidebar row's still image (decision 6): PNGs at 1× and 2× for 20 pt, with a dark appearance, rendered as original, not as a template | Idle's still, light and dark, exported once from the studio ([§12](#12-open-owner-decisions-and-follow-ups)) |

- After copying, `shasum -a 256` of the two JS files must match step 2. Never edit them in the app.
- The project uses a synchronized root group: a file placed under `AgentComputer/` joins the targets by itself
  (`AGENTS.md:30`). Never edit `project.pbxproj` by hand.
- Resources are probably flattened into the bundle's root, so the host page needs a name no other resource has.
  Find it as `AgentComputer/Services/Browser/Platform/BrowserWebKitBridge.swift:64-65` finds its scripts: the
  subdirectory first, then the root. The two scripts must sit next to the page, which loads them by relative URL.
- The image set follows the catalogue's own: `inhere-mark.imageset` (one universal SVG, a template) shows the
  layout, and `LaunchLogo.imageset` shows a dark appearance (`"appearances"`, `luminosity` `dark`). The avatar is
  drawn in colour, so its set has four PNGs (1× and 2×, light and dark) and `template-rendering-intent` `original`.
- Everything under `AgentComputer/` ships in three apps (inhere, inhereTest and inhereComponents). Nothing else from
  `avatar-system/` goes there: not the demo, the research or the tools.

### Step 5. Add the Swift reference code

| Path in the app | From | Changes |
|---|---|---|
| `AgentComputer/Shared/Components/LiquidAvatarView.swift` | [native/LiquidAvatarView.swift](native/LiquidAvatarView.swift) and [native/AvatarStatus.swift](native/AvatarStatus.swift) | The file header in the app's format (as `AgentComputer/Shared/Components/DesignTokens.swift` has it). Keep every status field, state, task kind and hop kind: the app now drives all of them. `AvatarSurface` can keep only `app`. |
| `AgentComputer/Features/Workspace/InhereContractAssistantAvatar.swift` | [native/AvatarLine.swift](native/AvatarLine.swift) | `AvatarLine` goes into the file that defines the avatar (its header says the avatar is changed in this one place, `:8`), next to the mapping of step 8. |

- The app compiles in Swift 5 with default isolation `MainActor` (`AgentComputer.xcodeproj/project.pbxproj:480`,
  `:483`). The value types are `nonisolated`, as in the reference.
- `Package.swift:56-136` compiles a fixed list of sources that leaves out `Features/`, `Resources/` and `Shared/`,
  so unit tests of the mapping go in the Xcode test target (`inhereUnitTests/Task/`).

### Step 6. Add the strings

- Apply [native/swift-repo/Strings+Resident.swift.patch](native/swift-repo/Strings+Resident.swift.patch) to
  `AgentComputer/Core/Strings+Resident.swift` (inside `nonisolated enum Resident`, `:9`; the accessors go after
  `avatarWaiting`, `:114`), and
  [native/swift-repo/Localizable.xcstrings.patch](native/swift-repo/Localizable.xcstrings.patch) to
  `AgentComputer/Resources/Localizable.xcstrings` (one entry per key, among the `resident.avatar.*` entries).
- New keys: `resident.avatar.on`, `.off`, `.recording`, `.speaking`, `.searching`, `.transcribing`, `.longTask`,
  `.remembering`, `.scheduling`, `.localOnly`, and `.localModel` if the owner takes D11's option. Each has zh-Hans and
  en, and an English `defaultValue` in the accessor (`SPEC/012-localization.md:47-48`).
- Reused keys: `resident.avatar.idle`, `.listening`, `.working`, `.waiting`, `.watching`, `.pending`, `.sleeping`,
  `.offline`, and `resident.reaction.taskDone`, `.taskFailed`, `.reconnected`. Keep `resident.avatar.sleeping`: it is
  Night's line now.
- `{n}` and `{p}` are plural variations in English (`SPEC/012-localization.md:63`); `{t}` is the recording clock,
  formatted with Foundation's duration style in the App's locale (`:64`; `AvatarLine.clock`).
- The full table is in [§6.1](#61-keys-and-words). The copy check runs at merge ([step 13](#step-13-verify)).

### Step 7. Make the inputs observable

The avatar is fed from one observed value on the workspace source (step 8). These are the changes that make each
input observable (signals study §11). Names are suggestions.

**7a. Power and reach**, in `AgentComputer/Services/Contract/InhereContractWorkspaceSource.swift`:

- Add `isUnreachable` to `Snapshot` (`:96-112`) and read `session.isUnreachable` in `read()` (`:124-183`). It is
  read inside `withObservationTracking` (`track()`, `:115-122`), so `apply(_:)` runs again when it changes.
- Add two observed properties next to `isOnline` (`:49`), and set them in `apply(_:)` (`:185-213`):

```swift
// Sketch. The avatar is on: live at least once since launch, the last pairing change, update or stop.
private(set) var avatarIsOn = false
// D6: the box can't be reached after the avatar was on; from .unreachable until .online.
private(set) var avatarReachLost = false

// In apply(_:), in the pairing-change block (:186-192):
avatarIsOn = false; avatarReachLost = false
// After `online` is computed (:198):
switch snapshot.state {
case .needsUpdate, .stopped: avatarIsOn = false; avatarReachLost = false      // power off; the next live plays Turn on
default:
    if online { avatarIsOn = true; avatarReachLost = false }                  // .online clears reach: Found plays
    else if snapshot.isUnreachable && avatarIsOn { avatarReachLost = true }   // .unreachable, after 10 s
}
```

- `.reconnecting` (the first 10 s) and `.syncing` leave `avatarReachLost` as it is (D6).
- Keep one more fact for D2: whether the current loss reached Adrift. Set it when `avatarReachLost` turns true;
  clear it when a new loss begins (where `lostConnection` turns from false to true, `:195`). Step 7f uses it.

**7b. The steward model.** `stewardModel` is `@ObservationIgnored` (`:79`), so a view is not told when it is made.
Add an observed `stewardModelRevision` and bump it when `stewardConversation()` (`:301-308`) makes a model and when
a pairing change drops it (`:188`). `stewardConversation()` is called from the steward page's `body`
(`AgentComputer/Features/Workspace/InhereContractStewardPage.swift:42`), so bump it outside the view update, for
example in a `Task { @MainActor in … }`.

**7c. Typing.** The page's `isTyping` is view `@State`
(`AgentComputer/Features/Workspace/InhereContractStewardPage.swift:37`). Add an observed `stewardIsTyping` on the
source, set it where `lookAtDraft` (`:162-173`) sets `isTyping`, and clear it on disappear (`:114`). The page keeps
its own `isTyping` for hiding reactions while the owner types (`:84`).

**7d. Completions and failures.** The notifier is a plain class. Add two observed counters on the source that only
grow, and add one in the notifier's `react(to:)`
(`AgentComputer/Services/Contract/InhereContractTaskNotifier.swift:170-178`): next to `.taskDone` (`:173`) and
`.taskFailed` (`:174`). The notifier already reacts only to live changes and skips catch-up (`:94-110`).

**7e. The Scheduling and Remembering window (D14).** The notifier's `check` (`:92-167`) already diffs live
snapshots against a baseline, so catch-up never counts (`:94-110`), and it reads the triggers (the reminders,
`:157-166`). Add to its snapshot the ids of the triggers with
`origin.via == .steward && origin.sessionID == stewardSessionID` and of the memories with
`source.by?.known == .steward && source.sessionID == stewardSessionID` (`by` is an `OpenValue`: compare its
`known`). When a live check finds a new one, open a window:
kind `schedule` for a trigger, `remember` for a memory. The app's own conversation records use the same tests
(`AgentComputer/Services/Contract/InhereContractConversationViewModel.swift:896-902`, `:903-909`). Keep the window
on the source, observed: its kind and when it opened. It closes when the steward's run has ended and 7 s have
passed since it opened; a later arrival opens a new one.

**7f. Hops.** In `AgentComputer/Services/Contract/InhereContractAssistantReactions.swift` (an `@Observable` class,
`:20-22`):

```swift
// Sketch. The latest hop and a count that only grows, so a view sees each one even if a newer reaction replaces it.
private(set) var hopCount = 0
private(set) var lastHop: AvatarHopKind?

func hop(_ kind: AvatarHopKind) {
    guard !Self.reducesMotion else { return }          // D2: under Reduce Motion a reaction only changes the words
    lastHop = kind
    hopCount &+= 1
}

// In present(_:) (:101-115), in place of BotAvatarPointer.shared.pokeAll() (:104):
switch kind {
case .acknowledged: hop(.acknowledged)
case .reminder: hop(.reminder)
case .summary: hop(.summary)
default: break     // taskDone plays Complete through done(); reconnected is decided by the notifier; the rest never jumped
}
```

- In the notifier, where it shows `.reconnected` (`InhereContractTaskNotifier.swift:108`): also call
  `hop(.reconnected)` unless the loss reached Adrift (7a). When it did, clearing `reach` plays Found by itself.
- The jump when a steward run ends (`InhereContractStewardPage.swift:131-134`): call `hop(.replied)` in place of
  `pokeAll()`.

**7g. The recording clock.** `VoiceController` keeps no start time
(`AgentComputer/Services/Voice/VoiceController.swift:15-21`). Stamp one where the phase becomes `.recording`
(`:56`):

```swift
// Sketch, in VoiceController.
private(set) var recordingStartedAt: Date?
private(set) var phase: Phase = .idle {
    didSet { if phase != .recording { recordingStartedAt = nil } else if oldValue != .recording { recordingStartedAt = .now } }
}
```

**7h. Night.** `nightHours` stays the rule (`InhereContractAssistantAvatar.swift:26`, 23:00-06:59 by the device
clock). Each surface needs a minute clock: the header already has `TimelineView(.everyMinute)` (`:97`); give the
status panel the same.

### Step 8. Write the mapping

The mapping stays in one file, `InhereContractAssistantAvatar.swift`. Pure static functions, no new service.
*Sketch:*

```swift
// AgentComputer/Features/Workspace/InhereContractAssistantAvatar.swift
enum InhereContractAssistantAvatar {
    /// Replaces Mood and the source's assistantMood: the facts the avatar and its line need.
    struct Status: Equatable {
        var isOn = false                    // power (7a)
        var isLive = false                  // the source's isOnline
        var reachLost = false               // D6 (7a)
        var recording = false               // D16: VoiceController.shared.phase == .recording
        var recordingStartedAt: Date?       // the app's own stamp (7g)
        var transcribing = false            // VoiceController.shared.phase == .transcribing
        var writingReply = false            // rule six (§4.3)
        var readingAloud = false            // VoiceController.shared.isReading
        var typing = false                  // stewardIsTyping (7c)
        var waitsForOwner = false           // D15
        var stewardEntry: AvatarTaskKind?   // D8 and D14: the steward's run or window, by kind; nil when neither
        var boxTasks = 0                    // working, not archived
        var pending = 0                     // assistantStatus.needsOwner.count
        var night = false                   // nightHours, from the surface's minute clock (7h)
        var onlyLocal = false               // D11: the privacy light
        var completions = 0, failures = 0   // the notifier's live counts (7d); they only grow
        var hops = 0                        // the reactions' hopCount (7f)
        var lastHop: AvatarHopKind?
    }

    static func agentStatus(_ s: Status) -> AvatarStatus {
        var a = AvatarStatus()
        a.power = s.isOn ? .on : .off
        a.recording = s.isLive && s.recording
        let listening = s.typing && !s.waitsForOwner && s.stewardEntry == nil           // as today (§4.3)
        a.conversation = !s.isLive ? nil : (s.writingReply || s.readingAloud) ? .speaking : listening ? .listening : nil
        a.attention = s.waitsForOwner
        var tasks: [AvatarTaskKind] = s.transcribing ? [.transcribe] : []
        if s.isLive, let steward = s.stewardEntry { tasks.append(steward) }      // D8: only the steward's entry
        else { tasks += Array(repeating: .act, count: s.boxTasks) }              // one act per box task
        a.tasks = tasks
        a.offline = s.onlyLocal
        a.pending = s.pending
        a.night = s.night
        a.reach = s.reachLost ? .lost : nil
        return a
    }

    /// What AvatarLine needs, from the same facts.
    static func facts(_ s: Status, now: Date) -> AvatarLine.Facts {
        AvatarLine.Facts(runningTasks: s.boxTasks, stewardRunning: s.isLive && s.stewardEntry != nil,
                         pending: s.pending, night: s.night, privacyLight: s.onlyLocal,
                         elapsed: s.recordingStartedAt.map { now.timeIntervalSince($0) } ?? 0)
    }
}
```

The source builds the status in place of `assistantMood` (`InhereContractWorkspaceSource.swift:260-275`). The name
`assistantStatus` is taken (`:416`), so use another. *Sketch:*

```swift
var assistantAvatar: InhereContractAssistantAvatar.Status {
    _ = stewardModelRevision                                   // 7b: heard when the steward model is first made
    let store = session.sync.store
    let voice = VoiceController.shared
    var s = InhereContractAssistantAvatar.Status()
    s.isOn = avatarIsOn; s.isLive = isOnline; s.reachLost = avatarReachLost
    s.recording = voice.phase == .recording; s.recordingStartedAt = voice.recordingStartedAt
    s.transcribing = voice.phase == .transcribing; s.readingAloud = voice.isReading
    s.waitsForOwner = store.approvals.all.contains { $0.status == .pending && $0.taskID == nil }          // D15
    if isOnline, let steward = stewardModel, steward.hasRunInProgress {
        let action = steward.controller.currentAction
        let ownApproval = store.approvals.all.contains { $0.status == .pending && $0.taskID == nil && !$0.deferred }
        s.writingReply = action == nil && !ownApproval                                                    // rule six
        s.stewardEntry = action?.source == "tool_call" && action?.kind == "search" ? .search : .act
    }
    if let window = avatarWindowKind { s.stewardEntry = window }                                           // D14 (7e)
    s.typing = stewardIsTyping
    s.boxTasks = store.tasks.all.count { $0.status == .working && !$0.archived }
    s.pending = assistantStatus.needsOwner.count
    s.onlyLocal = settings.isOnlyLocal                                                                     // D11
    s.completions = avatarCompletions; s.failures = avatarFailures
    s.hops = assistantReactions.hopCount; s.lastHop = assistantReactions.lastHop
    return s
}
```

- A D14 window keeps the steward's entry after the run ends, until its 7 s are over.
- Before the steward page first opens in this run, the steward's run is unknown, as today
  (`InhereContractWorkspaceSource.swift:260-261`): only the box tasks are sent.
- Do not adopt a separate presence object that detects completions itself: the notifier already does that, once.

### Step 9. Replace the use sites and remove BotAvatarsKit

**A surface.** Each live avatar owns its controller for the life of its SwiftUI view. *Sketch:*

```swift
// InhereContractAssistantAvatar.swift, next to the mapping
/// One live avatar. Its owner (the header or the status panel) keeps the controller in @State, made from the status
/// it first appears with: power off starts dark, on starts in its state without Turn on, and the counts it sees now
/// are its baseline, so nothing replays.
struct InhereContractAssistantAvatarView: View {
    let avatar: LiquidAvatarController
    let status: InhereContractAssistantAvatar.Status
    let line: LocalizedStringResource             // the chip's line, for the accessibility value
    let size: CGFloat
    var isActive = true                           // the iOS steward tab: displayed; macOS: the app not hidden
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        LiquidAvatarView(controller: avatar, isActive: isActive)
            .frame(width: size, height: size)
            .accessibilityElement()               // the web view is hidden: this view is the avatar's element
            .accessibilityLabel(Text(Strings.Navigation.agent))
            .accessibilityValue(Text(line))
            .onChange(of: colorScheme, initial: true) { _, scheme in
                avatar.look(ink: DT.CSSColor.avatarInk(scheme), paper: DT.CSSColor.avatarPaper(scheme))
            }
            .onChange(of: reduceMotion, initial: true) { _, on in avatar.still(on) }
            // Initial too, so a view that comes back sends the status of now; then old == new and nothing plays.
            // The controller drops one-shots sent while it is stopped, and keeps the reach it had (decision 14).
            .onChange(of: status, initial: true) { old, new in
                avatar.apply(InhereContractAssistantAvatar.agentStatus(new),
                             done: new.completions - old.completions,
                             failed: new.failures - old.failures,
                             hop: new.hops > old.hops ? new.lastHop : nil)
            }
    }
}

// In the header and the panel:
//   @State private var avatar: LiquidAvatarController      // made in init from the status, surface .app
//   @State private var lineState: AvatarState?             // the last line state that is not Hop
//   .onChange(of: avatar.lineState, initial: true) { _, new in if let new, new != .hop { lineState = new } }
//   let facts = InhereContractAssistantAvatar.facts(status, now: context.date)
//   let base = lineState.flatMap { AvatarLine.line($0, facts, locale: locale) } ?? Strings.Resident.avatarIdle
//   let line = reaction?.text ?? base                     // the header only; the accessibility value gets `base`
```

Where each surface goes:

| Surface | Today | Becomes |
|---|---|---|
| Steward page header, 44 pt | `InhereContractAssistantHeader` (`InhereContractAssistantAvatar.swift:70`) draws the Flower at `:95` and the chip `reaction?.text ?? mood.label(at:)` at `:98`; mounted at `InhereContractStewardPage.swift:83-86` | `InhereContractAssistantAvatarView`, `app` surface, live. The chip stays native: `reaction?.text ?? AvatarLine.line(...)`. Its minute clock (`InhereContractAssistantAvatar.swift:97`) also gives `night`; while recording it needs a one-second clock for `{t}`. |
| Status panel, 150 pt | `InhereContractAssistantStatusPanel.swift:98`, its line `Text(mood.label(at: .now))` at `:104` | `InhereContractAssistantAvatarView`, `app` surface (decision 5), live only while the panel shows; the controller in the panel's `@State`; the line from `AvatarLine` |
| macOS sidebar row, 20 pt | `ProjectWorkspaceView.swift:545-547`, drawn still (`animated: false`) | `Image("assistant-avatar")` at 20 pt, still `.accessibilityHidden(true)`. It no longer reads any status: the row's text already says what runs or waits. |
| iOS tab bar, 24 pt | `Image("inhere-mark")` at `AgentComputer/Features/Navigation/TabBarView.swift:56` | Unchanged |

What goes or changes with the Flower:

- `AgentComputer/Features/Workspace/InhereContractStewardPage.swift`:
  - `import BotAvatarsKit` (`:12`);
  - releasing the pointer on disappear (`:113-114`; keep the `ideasDismissed` reset, and clear `stewardIsTyping`);
  - looking toward the inbox (`:119-130`);
  - the run-end jump (`:131-134`) becomes `hop(.replied)` (7f);
  - the macOS hover (`:140-149`);
  - the typing override of the mood (`:152-160`) goes: typing reaches the avatar through `stewardIsTyping` (7c);
  - `lookAtDraft` (`:162-173`) only records typing;
  - the header (`:84`) and the status panel (`:176`) get the status instead of `mood`.
- `AgentComputer/Services/Contract/InhereContractAssistantReactions.swift`: `import BotAvatarsKit` (`:11`),
  `looksAtInbox` (`:80`) and `pokeAll()` (`:104`, replaced in 7f). `jumps` (`:72-77`) can go once `present` maps the
  kinds itself. The reactions themselves stay.
- `AgentComputer/Features/Workspace/InhereContractAssistantAvatar.swift`: `Mood` (`:15-23`), the `BotAvatar` call
  and its `.id` churn (`:43-47`), the colour `#1FCC6A` (`:55`), the sleeping pose (`:57-64`), `showsMouth` at
  `:95`, and the whole `Mood.label` extension (`:123-143`). Keep `nightHours` (`:26`). The header's `number`
  (`:80-91`), which drives the chip's digit roll, takes its count from the facts: `runningTasks` for the watching
  line, `pending` for the pending line.
- `AgentComputer/Features/Workspace/InhereContractAssistantStatusPanel.swift`: `var mood` (`:22`) and its line
  (`:104`).
- `AgentComputer/Services/Contract/InhereContractWorkspaceSource.swift:260-275`: `assistantMood`, replaced in step 8.
- `ThirdParty/BotAvatarsKit/` and its package: remove the package in Xcode's Package Dependencies and delete the
  folder. Never edit `project.pbxproj` by hand.

Notes:

- No `.id` on these views: today's `.id` churn (`InhereContractAssistantAvatar.swift:47`) would make a new web view
  each time. `AgentComputer/Features/Workspace/WorkspaceWebPreviewPane.swift:547-549` keeps its web view across
  SwiftUI rebuilds in the same way.
- The web view never takes a click or a touch. The tap on the header avatar (the day's summary,
  `InhereContractStewardPage.swift:83-85`) stays on a native container with a circular `contentShape`; it was not
  tested through the web view.
- The header still combines its children (`InhereContractAssistantAvatar.swift:118`), so VoiceOver reads it as
  today: "Personal agent", the line, then the chip.

### Step 10. The app's documents

Drafts in Chinese, the app's documentation language, are in [native/swift-repo/](native/swift-repo/):

| Draft | Goes to | Notes |
|---|---|---|
| [SPEC-031.section.md](native/swift-repo/SPEC-031.section.md) | `SPEC/031-personal-assistant.md`: §29 between `:381` and `:382`, with its anchor like `:368-369`; a "superseded" note under §8 (`:132`); PD-108 (`:182`) | The decisions, the files, the signals, the glue, the owner questions. It names itself the formal source of the decision, as `SPEC/021-voice.md:5-9` does |
| [SPEC-030.D8.md](native/swift-repo/SPEC-030.D8.md) | `SPEC/030-inhere-contracts-integration.md`: a row D10 after D9 in the §5 table (`:213-220`), and a dated entry under 当前迭代 (`:361`) | The D8 amendment for the interim avatar signals |
| [ADR.row.md](native/swift-repo/ADR.row.md) | `.harness/decision-log.md`, ADR-131, after the last row (`:204`); columns at `:9` | ADR-130 is now the test-app slots row |
| [AGENTS.section.md](native/swift-repo/AGENTS.section.md) | `AGENTS.md:42` (red line 8) and the SPEC-030 D8 exception next to `AGENTS.md:22` | Same commit as CLAUDE.md |
| [CLAUDE.section.md](native/swift-repo/CLAUDE.section.md) | `CLAUDE.md:7`, `CLAUDE.md:98` (rule 9) and the SPEC-030 D8 exception next to `CLAUDE.md:18` | Also notes the stale platform line at `CLAUDE.md:9` |
| [CONTRACT-REQUEST.md](native/swift-repo/CONTRACT-REQUEST.md) | The box team, through the contract repo's change process (`SPEC/021-voice.md:24` links it) | `task.kind`, the recording object, the long-horizon flag |

Also SPEC-002 (`SPEC/002-design-system.md`): a token row (ink and paper, light and dark, and the CSS bridge) and a
row for the demo page. Fill `<提交>` and `<日期>` in §29, ADR-131 and the whitelist clause from step 2.

### Step 11. Send the contract request

Send [native/swift-repo/CONTRACT-REQUEST.md](native/swift-repo/CONTRACT-REQUEST.md) to the box team. Until the
contract has the three fields, the interim rules of [§4](#4-signals) stay. When a field lands, switch its input to
the contract and delete the interim code ([§7](#7-contract-requests-and-the-spec-030-d8-amendment)).

### Step 12. The component demo

Add `AgentComputer/Features/ComponentDemos/AssistantAvatarDemo.swift` under `#if INHERE_COMPONENTS`, as
`AgentComputer/Features/ComponentDemos/AnimationComponentDemo.swift:1-54` is, and link it from
`AgentComputer/Features/ComponentDemos/ComponentDemoCatalog.swift` (the animation section). It needs no box:

- the 44 pt and 150 pt avatars and the 20 pt sidebar image, side by side;
- a control for each input: power, recording (with a running clock), conversation (listening, speaking), attention,
  the task entries by kind (one of each, two), the privacy light, the pending count 0-7, night, reach;
- buttons for `done`, `failed` and each hop kind;
- the line each surface would show, from `AvatarLine.line`;
- light and dark, Chinese and English, and Reduce Motion (still mode).

An acceptance case can be added to `AgentComputer/Features/ComponentDemos/ComponentAcceptanceCase.swift`.

### Step 13. Verify

- The app runs tests and checks only at merge or when the user asks (`AGENTS.md:31`, `CLAUDE.md:39`). Report what
  was not run.
- Unit tests of the pure mapping (`agentStatus`, `facts`, `AvatarLine.line`) go in `inhereUnitTests/Task/`, the
  task category (`TESTING_PLAN_2026-09-06.md:365-375`).
- A Strings change also needs `make validate-catalog` (`Makefile:73-75`, which runs `Scripts/check-copy.py`) and the
  platform category.
- At merge: `make test-task`, `make test-workspace`, `make validate-catalog`, `make test-platform`, and the macOS and
  iOS builds through `Scripts/xcodebuild-shared.sh`.
- No pixel tests (`TESTING_PLAN_2026-09-06.md:377-395`).
- Manual: the component demo, then the worktree's own test app: `make build-test-slot-macos` (`Makefile:105`)
  builds `inhereTest<N>`, and `make clean-test-slot-macos` (`Makefile:108`) cleans it up before the worktree goes.
  The list is in [§11](#11-acceptance-list).

### Step 14. Later: updating the vendored files

1. In the studio, change motions in [../states.html](../states.html) (or a motion file imported into it), never in
   `states-runtime.js`, then run `node avatar-system/sync.mjs`.
2. Run `node avatar-system/check.mjs`. It takes about 50 s, ends with "all good", and exits with 1 on a problem.
3. Open [equivalence.html](equivalence.html) in a browser. It must say "All 22 states match the engine's own
   drawing." A state fails if more than 3% of its ink differs, or more than 60 px are off by more than half.
4. Look at the changed states in the demo ([index.html](index.html)).
5. Merge to main.
6. If anything [native/host.html](native/host.html) uses has changed (`createAgent`, `createAvatar`, `createView`,
   the frame loop of `avatar.start()`, which the page copies, `tick`, `render`, `paused`, `jump`, `view.opts`,
   `SEEN`, `SURFACES`, `TASKS`, `gpu`, the agent's `failed`, `hop` and `'caption'`), update the native files first
   and check them in a host.
7. Copy both files from that one main commit, byte for byte, into `AgentComputer/Resources/LiquidAvatar/`.
8. Record the commit and both SHA-256 in SPEC-031 §29 and the ADR.
9. If Path B is ever built and the shaders changed, port them again ([§10](#10-paths-b-and-c)).

## 4. Signals

Where each input comes from at `407ea9b`. "Contract" means a contract object or rule the box sends; "interim" means
an app-side rule that stands in until the contract has the field ([§7](#7-contract-requests-and-the-spec-030-d8-amendment));
"app" means a rule of the app's own. Paths are from the app repo's root; `WorkspaceSource` is
`AgentComputer/Services/Contract/InhereContractWorkspaceSource.swift`.

| Input | Source at `407ea9b` | Kind | Page-bound? |
|---|---|---|---|
| `power` | On at the first `isOnline` of this run (`WorkspaceSource:49`, set in `apply`, `:198-206`), and again after a pairing change (`:186-192`). Off for `.needsUpdate` and `.stopped` (`InhereContractSession.swift:16-31`). `.unpaired` and `.needsPairing` never show the avatar. | App rule over the connection | No |
| `recording` | `VoiceController.shared.phase == .recording` (`AgentComputer/Services/Voice/VoiceController.swift:16`, set at `:56`) (D16) | Interim | Yes: a composer with a mic, macOS |
| `conversation` | `'speaking'`: the steward model has a run in progress, `controller.currentAction == nil` (rule six, `AgentComputer/Core/TaskTimeline.swift:826-829`), and no pending, non-deferred steward approval; or read-aloud, `VoiceController.isReading` (`VoiceController.swift:32`). `'listening'`: the steward composer has text (`isTyping`, `InhereContractStewardPage.swift:37`, lifted onto the source), unless the steward's own approval waits or its run is in progress, as today. Speaking wins over listening. `'thinking'`: not sent (D7). | Contract (rule six); app | The steward's run: only after the steward page first opened. Typing and read-aloud: the page on screen, macOS |
| `attention` | A pending approval with no task, deferred ones included (`WorkspaceSource:265-267`) (D15) | Contract | No |
| `tasks` | D8. While the steward's run is in progress, only its entry: `'search'` while its current action is a tool call of kind search, `'schedule'` or `'remember'` during a D14 window, else `'act'`. Otherwise one `{kind:'act'}` per box task that is working and not archived (`WorkspaceSource:268-270`). A `{kind:'transcribe'}` entry first while `VoiceController.phase == .transcribing` (`VoiceController.swift:66`). `'long'` only from the box flag. | Contract objects, interim rules | The steward's entry: only after the page first opened. Box tasks: no |
| `offline` | `box.networkMode == .viaComputer`, Only Local (`AgentComputer/Domain/Contract/Objects/ContractBox.swift:23`; `InhereContractSettingsModel.isOnlyLocal`, `InhereContractSettingsModel.swift:196`) (D11) | Contract (the box object) | No |
| `done()` | The notifier's live `.completed` (`InhereContractTaskNotifier.swift:118`), as an observed count | Contract objects, app rule | No |
| `failed()` | The notifier's live `.failed` (`:119`), as an observed count | Contract objects, app rule | No |
| `hop(kind)` | The reactions that jump (`InhereContractAssistantReactions.swift:72-77`) and the end of a steward run (`InhereContractStewardPage.swift:131-134`), as an observed sequence (D2) | App | Acknowledged and the run end: the steward page |
| `pending` | `assistantStatus.needsOwner.count` (`WorkspaceSource:271-273`, `:416-424`) | Contract | No |
| `night` | `nightHours`, 23:00-06:59 by the device clock (`InhereContractAssistantAvatar.swift:26`), each minute | App | No, but each surface needs a minute clock |
| `reach` | `'lost'` from `connectionStatus == .unreachable` (`WorkspaceSource:688-702`), after the avatar has been on, until `.online` (D6) | App rule over the connection | No |

### 4.1 `power`

- **Source.** `InhereContractSession.state` (`AgentComputer/Services/Contract/InhereContractSession.swift:65-67`;
  the class is `@Observable`, `:13-15`). `State` (`:16-31`) has seven cases: unpaired, connecting, connected,
  reconnecting, needsPairing, needsUpdate(boxVersion:), stopped.
- **On** at the first live connection of the run: `isOnline` (`WorkspaceSource:49`) is `state == .connected` and
  caught up, set in `apply` (`:198-206`). And again at the first one after a pairing change (`identityRevision`,
  `:46`; `:186-192`), which also resets the avatar's flags.
- **Off** for `.needsUpdate` and `.stopped`, which do not recover by themselves. `InhereContractSession.retryNow()`
  (`AgentComputer/Services/Contract/InhereContractSession.swift:82-93`), reached through the source's
  `retryConnection()` (`WorkspaceSource:365`), restarts the loop from either, and the next live connection plays
  Turn on again.
- **Never visible:** `.unpaired` and `.needsPairing`. The workspace shows only when
  `AppRootView.showsWorkspace` is true (`AgentComputer/App/AppRootView.swift:23-26`), the root is rebuilt when it
  flips (`.id`, `:58`), and the source reaches the workspace through the environment (`:59`). So every controller is
  made fresh after re-pairing.
- **`connecting` and `reconnecting` change nothing.** At launch the disk replica is restored and the state goes
  straight to `.connecting` (`InhereContractSession.swift:141-156`, `:148`). If the box cannot be reached from launch,
  there is no first live connection: the avatar stays Off, and the banner and the sidebar say why (D6).
- **Observe:** a new observed flag on the source, `avatarIsOn` (step 7a). UI tests never connect.

### 4.2 `recording`

- **Source.** `VoiceController.shared.phase` (`VoiceController.swift:16`; `@Observable`, `:11`; `Phase`, `:15`).
  `startRecording` sets `.preparing` (`:42`), then `.recording` (`:56`); `finishRecording` sets `.transcribing`
  (`:66`) while the box transcribes (`:72`), then `.idle` (`:76`).
- **Rule (D16).** `recording = isLive && phase == .recording`. `.preparing` (the mic warming up) changes nothing.
- **Meaning.** Box dictation for the owner's composer: up to 30 s (`SPEC/021-voice.md:11`). It needs `voice_stt`
  and a connection, and only macOS has it (`hasVoice`, `InhereContractSession.swift:97-103`).
- **Cancelled** on every disconnect (`InhereContractSession.swift:368`) and when the app goes to the background or
  is hidden (`AppRootView.swift:63-68`).
- **The clock.** `VoiceController` keeps no start time, so the app stamps one when the phase becomes `.recording`
  (step 7g). The page gets only `recording: true`; the clock is filled in natively (`{t}`, [§6](#6-lines-and-the-copy-check)).
- **Whose dictation.** `owner` (`:17`) is a fresh id per composer session, so a global observer knows only that some
  composer dictates. That is enough for the avatar.
- **Later.** Meetings and memos have no recorder in the app and no contract object. The contract request asks for a
  recording object with its elapsed time ([§7](#7-contract-requests-and-the-spec-030-d8-amendment)); then `recording`
  comes from it.

### 4.3 `conversation`: speaking and listening

**Speaking (05): the steward writing its reply.** Rule six of the contract's current action
(`TaskTimeline.projectCurrentAction`, `AgentComputer/Core/TaskTimeline.swift:796-830`) gives no current action while a
message is written (`:826-829`). The steward model has:

- `hasRunInProgress` (`AgentComputer/Services/Contract/InhereContractConversationViewModel.swift:162`);
- `controller.currentAction` (`AgentComputer/Core/ConversationRunController.swift:129`; the controller is
  `@Observable`, `:12`), set at `InhereContractConversationViewModel.swift:866-873`.

While a run is in progress, `currentAction` is also nil while the steward's own approval card shows, or was just
answered (`:841-844`). The agent ranks the conversation above attention, so the rule leaves that time out:

```
speaking = stewardModel != nil
        && stewardModel.hasRunInProgress
        && stewardModel.controller.currentAction == nil
        && no approval with status == .pending && taskID == nil && !deferred
        || VoiceController.shared.isReading
```

- Narration written between tool calls also counts: a message's phase (commentary or final answer) is known only
  when it completes.
- **Read-aloud** (`VoiceController.isReading`, `VoiceController.swift:32`: `.generating`, then `.playing`) also gives Speaking. macOS
  only, with `voice_tts`, and always the page on screen: reading is cancelled when the page goes, on disconnect and
  in the background.
- **Page-bound.** The steward model is made when the steward page first opens, and never closed after that. It is
  held in an `@ObservationIgnored` property (`WorkspaceSource:79`), so step 7b adds an observed revision. Before the
  page first opens in a run, the steward's run is unknown and treated as idle, as today (`WorkspaceSource:260-261`).
  Its `controller` reference is `@ObservationIgnored` (`InhereContractConversationViewModel.swift:19`), but the
  controller itself is observed.

**Listening (03): the owner typing.**

- `isTyping` on the steward page (`InhereContractStewardPage.swift:37`), set from `onDraftFrame` (`:90`). Wired on
  macOS only (`AgentComputer/Features/Workspace/TaskConversationView.swift:972-986`): any text counts, whitespace
  included (`:978`).
- It is view `@State`; step 7c lifts it onto the source so every surface sees it.
- **As today, typing does not cover Waiting or Working.** The page turns only Idle, Watching and Pending into
  Listening while the owner types (`InhereContractStewardPage.swift:152-160`). The agent ranks the conversation
  above attention and the tasks, so the app keeps that rule itself (decision 4, match the app's statuses): it sends
  listening only when `typing && !waitsForOwner && stewardEntry == nil`. Without the guard, typing would show
  Listening over the steward's approval and its run ([§12](#12-open-owner-decisions-and-follow-ups), Q1).

### 4.4 `conversation`: thinking

Not sent in v1 (D7). Its candidate, if the owner wants 06 driven: the steward's run is in progress and
`currentAction?.source == "thinking"` (`TaskTimeline.swift:826-829`). That covers reasoning and the gaps between
steps. The app already shows it as "Thinking…" in the timeline
(`AgentComputer/Features/Workspace/TaskTimelineActivityRows.swift:125-133`). The run would then split three ways:
thinking (06), tool calls (07 or 12), writing (05). Changes into a conversation state are urgent, so a run with many
short steps would flip quickly; the app may want to hold each for a moment. No Strings key is added for 06 until it
is driven.

### 4.5 `attention`

- **Source.** `store.approvals` where `status == .pending && taskID == nil` (`WorkspaceSource:265-267`). Fields in
  `AgentComputer/Domain/Contract/Objects/ContractApproval.swift`: `taskID` (`:13`), `status` (`:17`), `title`
  (`:19`), `deferred` (`:29`).
- **Deferred approvals** (the "to confirm" cards a background run leaves while it carries on) count, as in today's
  mood (D15). `needsOwner` and rule six leave them out; excluding them is an owner option.
- The steward has no questions: a question always has a task. Task approvals never count here: they are pending
  (`SPEC/031-personal-assistant.md:142`).
- The page gets `attention: {}`. The title never crosses.

### 4.6 `tasks`

**The box tasks.** `store.tasks` where `status == .working && !archived` (`WorkspaceSource:268-270`), all projects.
Not counted: `waiting` (waiting for a condition), `inputRequired` (in pending) and finished tasks. One
`{kind:'act'}` each, until the contract has `task.kind`. One gives Working (07), two or more Orb working (11).

**The steward's entry (D8, option B).** While the steward's run is in progress, `tasks` holds only the steward's
own entry, and the box tasks are not sent. This keeps today's mood order (working, `WorkspaceSource:264`, over
watching, `:268-270`) and its line "On it…". When the run ends, the box tasks come back as a held change. The entry's
kind:

| Kind | When | Source |
|---|---|---|
| `'search'` | The steward's current action is a tool call of kind search | `currentAction.source == "tool_call" && currentAction.kind == "search"` (`TaskTimeline.swift:816-821`; `KnownToolKind.search`, `AgentComputer/Domain/Contract/Objects/ContractItem.swift:336`). Tool names are opaque, so go by kind. |
| `'schedule'` | A D14 window: a trigger the steward made arrived live | `origin.via == .steward && origin.sessionID == stewardSessionID` (`ContractTrigger.swift:31`; `Origin`, `AgentComputer/Domain/Contract/ContractCommon.swift:185`; `Via.steward`, `:206`) |
| `'remember'` | A D14 window: a memory the steward made arrived live | `source.by?.known == .steward && source.sessionID == stewardSessionID` (`ContractMemory.swift:16`, `:41`; `By = OpenValue<KnownBy>`, `:59-66`; `known`, `AgentComputer/Domain/Contract/ContractCoding.swift:98`) |
| `'act'` | Otherwise | — |

- **D14 windows.** The steward makes the trigger or memory at the end of its tool call, so the window can start only
  when the object arrives. It lasts until the run ends, and at least 7 s. Compare against a live baseline, as the
  notifier does (`InhereContractTaskNotifier.swift:94-110`), so a reconnect's catch-up never opens one. The owner's
  own triggers, Apple Reminders made by the Mac executor, and the overnight memory batch are not the steward's.
- **Transcribing.** While `VoiceController.phase == .transcribing`, a `{kind:'transcribe'}` entry goes first. With
  the steward's entry too, that is two entries: Orb working.
- **`'long'`** is sent only from the box's long-horizon flag. `ContractTask` has neither a kind nor a flag
  (`AgentComputer/Domain/Contract/Objects/ContractTask.swift:14-39`), and no interim heuristic is used (D10).
- **Once the contract has `task.kind`**, each box task is sent with its own kind, and the steward's interim rules go
  ([§7](#7-contract-requests-and-the-spec-030-d8-amendment)).
- The page gets kinds only: at most 32 entries, and an unknown kind becomes `act`.

### 4.7 `offline`: the privacy light

- **Source (D11).** Only Local: `box.networkMode == .viaComputer` (`ContractBox.swift:23`), read as
  `settings.isOnlyLocal` (`InhereContractSettingsModel.swift:196`). The box has no direct internet, its requests go
  through the Mac, and it treats every run as `no_cloud` (`ContractBox.swift:22`).
- **Observe.** `settings` is a lazy `@ObservationIgnored` property of the source (`WorkspaceSource:26`), but the
  settings model is `@Observable` (`InhereContractSettingsModel.swift:14-16`) and its `box` reads the replica (`:37`).
  While the box cannot be reached it shows the replica's last value.
- **What it changes.** The light's Offline dress, on every state; and the line at Idle only: "Only Local · nothing
  is sent to cloud models" (`resident.avatar.localOnly`) in place of "Right here if you need me". Pending's and
  Night's lines stay.
- **Option.** The box-wide `privacyMode == .noCloud`, "Local model" (`boxPrivacyMode`, `WorkspaceSource:641`;
  `PrivacyMode`, `ContractCommon.swift:129-136`), with `resident.avatar.localModel`. Use box values, not a task's or a
  project's: the avatar is the steward's.
- It never means "can't reach the box": that is `reach`.

### 4.8 `done()` and `failed()`

- **Source.** `InhereContractTaskNotifier.check` (`AgentComputer/Services/Contract/InhereContractTaskNotifier.swift:92-167`):
  a task whose status changed into `.completed` (`:118`) or `.failed` (`:119`) calls `react(to:)` (`:170-178`), which
  shows "One done!" (`:173`) or "A task failed" (`:174`). `cancelled` gives nothing (`:126`).
- **Only while live.** When not live the notifier drops its baseline (`:94-98`), and the first live check records a
  new one without reacting (`:106-110`), so catch-up never counts. Every task counts, not only the steward's.
- **Observe.** The notifier is a plain class. Add two observed counters on the source that only grow, bumped in
  `react(to:)` (step 7d). Do not key off the reaction: a newer reaction replaces it (`show` clears the queue,
  `InhereContractAssistantReactions.swift:91-94`).
- **Send.** The surface sends the difference since its last call: `apply(status, done: Δ, failed: Δ)`. The page calls
  `done()` that many times and `failed()` once, with no label (the oldest task comes off), then the full status.
  The power goes first: when the status in the same call turns the power off, the page sends the status alone, so
  Turn off comes at once and the finish, the failure and any hop sent with it are dropped (P1: Turn off in 6.3 ms,
  no Complete, Stumble or Hop). A finish that comes while Stumble, Found or Hop shows waits for it, then Complete
  shows for its whole hold ([§2.5](#25-one-shots-and-the-hold)).
- **Started by** `WorkspaceTaskRunCoordinator.startContractNotifications`
  (`AgentComputer/Features/Workspace/WorkspaceTaskRunCoordinator.swift:87-92`), from the workspace views
  (`ProjectWorkspaceView.swift:253`, `MobileWorkspaceView.swift:137`); one notifier per source (`WorkspaceSource:293-299`).
- **Edge.** A reason-code change on a task that is already completed fires `.completed` again, as the reaction does
  today.

### 4.9 `hop(kind)`

The app's reactions that jump (`Reaction.jumps`, `InhereContractAssistantReactions.swift:72-77`) and the run end, by
kind (D2):

| Reaction | Fired by | Avatar |
|---|---|---|
| acknowledged, "Got it!" | Sending on the steward page (`InhereContractStewardPage.swift:226`) | `hop('acknowledged')` |
| reminder, "Ding! …" | The notifier: a reminder trigger ran (`InhereContractTaskNotifier.swift:157-166`) | `hop('reminder')` |
| summary, "N done today…" | Tapping the header (`InhereContractStewardPage.swift:83-85`) or the panel | `hop('summary')` |
| reconnected, "Back online!" | The notifier, at a new baseline after having been live (`:108`) | Found, if Adrift was showing; else `hop('reconnected')` |
| The end of a steward run | `pokeAll()` today (`InhereContractStewardPage.swift:131-134`) | `hop('replied')` |
| taskDone, "One done!" | The notifier (`:173`) | Complete, through `done()`; no hop |
| taskFailed, needsYou, greeting, overnight | — | Nothing: they never jumped |

- **Reduce Motion.** `present` jumps only when Reduce Motion is off (`:104`); keep that check where the hop is
  counted. The host page also drops a hop that arrives while still.
- **Observe.** `assistantReactions` is an `@ObservationIgnored let` on the source (`WorkspaceSource:36`), but the object
  is `@Observable`. A newer reaction can replace an older one before a view updates (`InhereContractAssistantReactions.swift:91-94`), so step 7f adds a
  count that only grows and the latest kind.
- "Back online!" also fires after a full sync reset with no disconnect, and after re-pairing. Neither reached
  Adrift, so each gives `hop('reconnected')`.
- Hop has no line of its own: the reaction's text takes the chip for 4 s (`:84`), as today.

### 4.10 `pending`

- **Source.** `assistantStatus.needsOwner.count` (`WorkspaceSource:271-273`; `needsOwner`,
  `AgentComputer/Services/Contract/InhereContractAssistantStatus.swift:35`, built in `make`, `:59`, at `:82-107`): pending,
  non-deferred approvals, pending questions, and tasks that need input.
- Today's mood shows it only when nothing is working; the agent ranks it under the tasks too.
- The steward's own approval counts here and also as attention.
- **Picture and line (D9).** One pip per thing up to five; the line says the real N ("N things waiting on you",
  `resident.avatar.pending`).

### 4.11 `night`

- `InhereContractAssistantAvatar.nightHours` (`AgentComputer/Features/Workspace/InhereContractAssistantAvatar.swift:26`):
  23:00-06:59 by the device's `Calendar.current`. SPEC-031 says 23:00 to 07:00 (`SPEC/031-personal-assistant.md:144`).
- Used only where Idle would show: under pending and the tasks.
- It lives in the view: each surface needs a minute clock (step 7h).
- The box has its own time zone (`ContractBox.swift:15`), which can differ from the device's. The device's is used,
  as today.

### 4.12 `reach`

- **Source.** `WorkspaceSource.connectionStatus` (`:688-702`; the enum is in
  `AgentComputer/Services/Contract/InhereContractConnectionStatus.swift:11-33`):

| Status | When | Avatar (D6) |
|---|---|---|
| `.reconnecting` | Connecting or reconnecting for under 10 s (`unreachableAfter`, `InhereContractSession.swift:72`), counted from the first failure | Nothing changes |
| `.unreachable(onLocalNetwork:isConnecting:)` | After 10 s (`isUnreachable`, `:71`) | `reach: 'lost'`, if the avatar has been on: Adrift |
| `.syncing` | Connected, catching up | Nothing changes |
| `.online` | Live | `reach: null`: Found, if it was lost |
| `.needsUpdate`, `.stopped` | — | Power off ([§4.1](#41-power)) |

- **"After the avatar has been on."** `.reconnecting` also follows a failed first attempt at launch, so the state
  alone does not say the app was ever connected. The app's own flags (`lostConnection`, `WorkspaceSource:83`; the
  notifier's `hasBeenLive`, `InhereContractTaskNotifier.swift:45`) are private and not observed, so step 7a adds
  `avatarReachLost`, latched from `.unreachable` until `.online`.
- **Why 10 s.** The banner and the sidebar say "Can’t reach the box" only after 10 s. A blip under 10 s shows nothing
  in the avatar either, and its "Back online!" reaction hops.
- **Found and its reaction.** At `.online` the notifier shows "Back online!" (`:108`) as it does today, and the avatar
  plays Found. The app sends no hop for that reconnect.
- **A new loss during Found** cancels it: back to Adrift.
- **While a surface is stopped** (`run(false)`), its controller keeps sending the reach the avatar had when it
  stopped, so a box lost and back again meanwhile never reaches its agent: no Adrift, no Found, then or after
  `run(true)`. Starting again sends the real reach: a box back after Adrift showed plays Found then (P1: Found
  5.4-12.2 ms after `run(true)`, then Idle 3.72 s after it). This is decision 14 applied to the reach; the app
  sends `reach` as it is, always.

### 4.13 What the app must make observable

| Member | Today | Change (step) |
|---|---|---|
| The avatar is on, and the box is lost | Private flags, not observed (`WorkspaceSource:83`; `InhereContractTaskNotifier.swift:45`) | Two observed flags on the source (7a) |
| Whether the steward model exists | `@ObservationIgnored` (`WorkspaceSource:79`) | An observed revision (7b) |
| `isTyping` | Steward page `@State` (`InhereContractStewardPage.swift:37`) | An observed property on the source (7c) |
| Completions and failures | The notifier is a plain class | Two observed counters (7d) |
| The Scheduling and Remembering window | Nothing | An observed window on the source (7e) |
| Hops | `current` only; a newer reaction replaces an older one | A count and the latest kind (7f) |
| The recording's start | Not kept | A stamp in `VoiceController` (7g) |
| Night | The header's minute clock | A minute clock per surface (7h) |

Already observed: the session's `state` and `isUnreachable`; the source's `isOnline` and `issue`; the replica (tasks,
approvals, triggers, memories, boxes); `VoiceController.phase` and `isReading`; `assistantReactions.current`; and,
once the steward model exists, its `hasRunInProgress` and its controller's `currentAction`. Non-view code can use
the `withObservationTracking` re-arm loop of `AppBadgeManager.track` (`AgentComputer/Services/AppBadgeManager.swift:44-53`)
or `WorkspaceSource.track` (`WorkspaceSource:115-122`).

## 5. The states table

- **Rank** is the place in [D4](#23-which-state-wins): 1 wins over everything. The conversation states share
  rank 4, and the one-task states share rank 12.
- **Urgent** states come at once; **held** states wait for the `debounce` and `minDwell`
  ([§2.4](#24-urgent-and-held-changes)).
- Lengths in seconds. The first ten are in `avatar-system/states-runtime.js:843-856`. The rest come from the motion
  files restored at `:1941`. The built runtime reports all 22 as below (`InHereAvatar.STATES`).
- **Line key** is the app's `Localizable.xcstrings` key. "New" means a new key ([§6.1](#61-keys-and-words)).

| # | id | Picture | App status | Rank | Urgent or held | Plays, length | Line key |
|---|---|---|---|---|---|---|---|
| 01 | `on` | Turn on (`spark`) | The first live connection of the run, or after a pairing change | 2 | Urgent | Once, 7.683, then the state the status gives | `resident.avatar.on` (new) |
| 02 | `idle` | `idle-morph` | Nothing going on | 15 | Held | Loop, 14.917 | `resident.avatar.idle`; `resident.avatar.localOnly` (new) under the privacy light |
| 03 | `listening` | `listen-ripple` | The owner typing in the steward composer (macOS) | 4 | Urgent | Loop, 10.2 | `resident.avatar.listening` |
| 04 | `recording` | Twelve ticks fill the ring like a clock face, round a dot that swells with the voice (`rec-ring`) | Box dictation recording (macOS); later the contract's recording object | 3 | Urgent | Loop, 20.4 | `resident.avatar.recording` (new), with the clock |
| 05 | `speaking` | `speak-bars` | The steward writing its reply; read-aloud (macOS) | 4 | Urgent | Loop, 11.933 | `resident.avatar.speaking` (new) |
| 06 | `thinking` | `think-swarm10` | Not sent in v1 (D7) | 4 | Urgent | Loop, 11.883 | None until driven |
| 07 | `working` | `work-orbit` | The steward's run ("On it…"); or one box task | 12 | Held | Loop, 15.75 | `resident.avatar.working` for the steward's run; `resident.avatar.watching` for one box task ("Keeping an eye on 1 task", Q3) |
| 08 | `complete` | `done-glide` | A task finished while live ("One done!") | 6 | Urgent | Loop, 7.5, left once its picture is 4.1 s in (`SEEN.complete`) and `completeHold` (3.2 s) has passed; asked for while Stumble, Found or Hop shows, it waits for it, and its hold starts once that has played | `resident.reaction.taskDone` |
| 09 | `attention` | `attn-knock` | A pending approval with no task ("Waiting for your nod") | 5 | Urgent | Loop, 1.8 | `resident.avatar.waiting` |
| 10 | `off` | Turn off (`windDown`), then the empty screen | Needs an update, stopped; dark (without Turn off) before the first live connection | 1 | Urgent | Once, 6.567, then empty | `resident.avatar.off` (new) |
| 11 | `orb-working` | Orbits, each at its own pace | Two or more task entries ("Keeping an eye on N tasks") | 11 | Held | Loop, 13.37 | `resident.avatar.watching` |
| 12 | `orb-searching` | A globe with a scan sweeping round it | The steward's run searching | 12 | Held | Loop, 9.37 | `resident.avatar.searching` (new) |
| 13 | `orb-listening` | A voice rolling down through the tiers, like speech turning into lines | Box dictation transcribing (macOS) | 12 | Held | Loop, 10.2 | `resident.avatar.transcribing` (new) |
| 14 | `orb-solving` | Two layers of five soft squares scramble one unhurried move at a time, then every move runs back (the cube) | A long-horizon task, from the box's flag (option (a)); not sent until it exists | 12 | Held | Loop, 11.00 | `resident.avatar.longTask` (new) |
| 15 | `orb-weaving` | New beads plaited into strands round a sphere | The steward remembering something (a D14 window) | 12 | Held | Loop, 10.37 | `resident.avatar.remembering` (new) |
| 16 | `pending` | Pips like a die (one to five), counted through | Things waiting on the owner ("N things waiting on you") | 13 | Held | Loop, 9.87; count 1-5 | `resident.avatar.pending` |
| 17 | `night` | The ring lying almost flat, breathing every 7.5 s | Idle at night, 23:00-06:59 ("Dozing…") | 14 | Held | Loop, 24.57 | `resident.avatar.sleeping` |
| 18 | `adrift` | A loose ring rocking over a faint ring of dots, with a call running round it twice a loop | Can’t reach the box, after 10 s | 10 | Held | Loop, 9.97 | `resident.avatar.offline` |
| 19 | `found` | The loose ring draws true, and a single sweep runs round it | The reconnect after Adrift ("Back online!") | 8 | Urgent | Once, 3.07 | `resident.reaction.reconnected` |
| 20 | `stumble` | The marks slide down together into a heap, held a moment, then gather into the dot from its middle | A task failed while live ("A task failed") | 7 | Urgent | Once, 4.794 | `resident.reaction.taskFailed` |
| 21 | `hop` | The ring crouches, makes a low, slow leap, and lands with a soft squash and a rebound | The reactions that jump, and the end of a steward run | 9 | Urgent | Once, 3.525 | None: the reaction's own text shows |
| 22 | `scheduling` | Ten sizes trade places, seven slow trades with a rest after each, until each stands at its own hour; then a slow read | The steward adding a trigger (a D14 window) | 12 | Held | Loop, 11.685 | `resident.avatar.scheduling` (new) |

Notes:

- The ten built-in pictures are named by their engine motions in [../states.html](../states.html). The orb pictures
  are described in [README.md](README.md), "The states: one for each status"; the new ones in the motion files in
  `motions/` and `demo/new-states/`.
- The calmer tempo (2026-12-10, [§1.1](#11-binding-decisions)) changed the pictures and the lengths of 14, 20, 21
  and 22, and their still poses.
- The orb depth fix changed the pictures of 11, 12, 13 and 15 (their stills lost 34-35% of their ink), not their
  lengths. Images and videos of the orb states made before it no longer match
  ([§12](#12-open-owner-decisions-and-follow-ups)).
- `InHereLiquid.STATUS` is this table in the studio's words, with `zh`, `en` and `when` for each state.

## 6. Lines and the copy check

The chip line stays (decision 2). The app writes it from its own keys; the page only says which state the line
speaks for. No user data goes into the page, and none comes out.

### 6.1 Keys and words

Every text below passes the app's copy check ([§6.3](#63-the-copy-check)). `{n}` is the number of box tasks, `{p}`
the number of things waiting, `{t}` the recording clock. In English, `{n}` and `{p}` take plural variations
(one: "task", "thing"). Apostrophes are ’ (U+2019). Accessors are in `AgentComputer/Core/Strings+Resident.swift`.

| State | Key | New? | zh | en | Accessor |
|---|---|---|---|---|---|
| on | `resident.avatar.on` | New | 你好，我来了 | Hello, I’m here | `avatarOn` |
| idle | `resident.avatar.idle` | Reused | 我在这儿，有事叫我 | Right here if you need me | `avatarIdle` (`:106`) |
| idle under the privacy light | `resident.avatar.localOnly` | New | 仅本地 · 不会发给云端模型 | Only Local · nothing is sent to cloud models | `avatarLocalOnly` |
| (option, D11) | `resident.avatar.localModel` | Only if chosen | 本地模型 · 不会发给云端模型 | Local model · nothing is sent to cloud models | — |
| listening | `resident.avatar.listening` | Reused | 竖起耳朵听着 | All ears | `avatarListening` (`:113`) |
| recording | `resident.avatar.recording` | New | 正在录音 {t} | Recording {t} | `avatarRecording(_:)` |
| speaking | `resident.avatar.speaking` | New | 正在回答… | Answering… | `avatarSpeaking` |
| thinking | none until driven (D7) | — | (studio: 让我想想…) | (studio: Thinking…) | — |
| working, the steward's run | `resident.avatar.working` | Reused | 正在埋头干活… | On it… | `avatarWorking` (`:107`) |
| working, one box task; orb-working | `resident.avatar.watching` | Reused | 正盯着 {n} 个任务 | Keeping an eye on {n} tasks | `avatarWatching(_:)` (`:62-64`) |
| complete | `resident.reaction.taskDone` | Reused | 做完一个！ | One done! | `reactionTaskDone` (`:81`) |
| attention | `resident.avatar.waiting` | Reused | 等你点个头 | Waiting for your nod | `avatarWaiting` (`:114`) |
| off | `resident.avatar.off` | New | 再见 | Goodbye | `avatarOff` |
| orb-searching | `resident.avatar.searching` | New | 正在搜索 | Searching | `avatarSearching` |
| orb-listening | `resident.avatar.transcribing` | New | 正在转写… | Transcribing… | `avatarTranscribing` |
| orb-solving | `resident.avatar.longTask` | New (D10) | 正在一步步做 | Working step by step | `avatarLongTask` |
| orb-weaving | `resident.avatar.remembering` | New | 正在记下来 | Remembering | `avatarRemembering` |
| pending | `resident.avatar.pending` | Reused | 有 {p} 件事等你 | {p} things waiting on you | `avatarPending(_:)` (`:65-67`) |
| night | `resident.avatar.sleeping` | Reused (kept) | 睡着了… | Dozing… | `avatarSleeping` (`:79`) |
| adrift | `resident.avatar.offline` | Reused | 无法连接盒子 | Can’t reach the box | `avatarOffline` (`:108`) |
| found | `resident.reaction.reconnected` | Reused | 又连上了！ | Back online! | `reactionReconnected` (`:90`) |
| stumble | `resident.reaction.taskFailed` | Reused | 有个任务失败了 | A task failed | `reactionTaskFailed` (`:82`) |
| hop | none | — | the reaction's own text | the reaction's own text | — |
| scheduling | `resident.avatar.scheduling` | New | 正在添加触发器 | Adding a trigger | `avatarScheduling` |

- Ten new keys (eleven with `localModel`); the patches for the accessors and the catalog are in
  [native/swift-repo/](native/swift-repo/) ([step 6](#step-6-add-the-strings)).
- `resident.avatar.offline` keeps its key and its meaning, "can't reach the box": keys are stable
  (`SPEC/012-localization.md:47-48`). The studio's `offline` is the privacy light, so the privacy keys are
  `localOnly` and `localModel`.
- 14's words are new because 14 has a new meaning (D10). Alternatives considered: 在做一件大事 / On a big one;
  这件要花点时间 / This one takes a while.
- Scheduling uses the app's word, 触发器 / trigger, as in 已添加触发器：%@ / Trigger added: %@ (`:115-117`). The
  studio's old 正在安排日程 / Scheduling used a word the app dropped.
- Remembering says 正在记下来; 记住 stays for the finished form, 记住了：%@ / Remembered: %@ (`:118-120`).
- **One box task** (Working, with no steward run, owner decision 4) keeps today's line: 正盯着 1 个任务 / Keeping an
  eye on 1 task (`watching(1)`; Q3's default). The studio's own demo says 正在埋头干活… / On it… for one `act` task,
  whoever runs it: its `CAPTIONS` cannot tell the steward's run from a box task. That is the one place where the
  demo and the app say different words for the same state, on purpose. Nothing in the code changes for it:
  `AvatarLine` already gives `watching(n)` for the box tasks.
- The studio's `CAPTIONS` say the same words (D13), so the web demo and the app agree, except for one box task
  (above). In the studio a line can also carry a task's title (for example 正在做：{label} / Working on: {label}).
  The app shows no titles (D12); keys with a title are an owner option. A title is user data inserted at run time,
  outside the catalog and its check: never "fix" one.

### 6.2 Composing the line

What the app needs, and where it comes from:

| Piece | Source |
|---|---|
| The state the line speaks for | The page's `line` message and `ready.line`, kept as `LiquidAvatarController.lineState` |
| Counts, flags, the clock | `AvatarLine.Facts`, filled from the same status the avatar gets (`facts(_:now:)` in step 8) |
| The locale | The App's locale, as the chip resolves text today (`Strings.resolved`, `AgentComputer/Core/Strings.swift:896-907`) |

The recipe ([native/AvatarLine.swift](native/AvatarLine.swift)):

1. Keep the last line state that is not Hop. Hop has no line, so the chip keeps the line it had.
2. `AvatarLine.line(lineState, facts, locale:)` gives a `LocalizedStringResource`:
   - Idle: `localOnly` under the privacy light, else `idle`;
   - Working and Orb working: `working` ("On it…") while the steward's run is in progress, else `watching(n)` for
     the box tasks, one included ("Keeping an eye on 1 task", not the demo's "On it…"), as `assistantMood` does
     today (`InhereContractWorkspaceSource.swift:262-275`).
     Orb working while the steward runs comes from a transcription beside the steward's entry;
   - Pending: `pending(p)`;
   - Recording: `recording(t)`, with `AvatarLine.clock`: whole seconds, `mm:ss` under an hour and `h:mm:ss` from
     an hour, in Foundation's duration style for the App's locale (`SPEC/012-localization.md:64`);
   - where a count is already 0 (the agent still holds the state for a moment), the line falls back to the line
     at rest: Pending, then Night, then Idle, in the agent's order.
3. The header's chip is `reaction?.text ?? line`, as today (`InhereContractAssistantAvatar.swift:98`). A reaction
   takes the chip for 4 s, and none shows while the owner types (`InhereContractStewardPage.swift:84`).
4. The status panel shows the line alone (`InhereContractAssistantStatusPanel.swift:104`).

Why it stays in step with the picture:

- **Turn on.** While the avatar holds the next state behind Turn on (when Turn on began late,
  [§2.5](#25-one-shots-and-the-hold)), the agent's line is still Turn on's, so the chip says "Hello, I’m here" until
  the picture changes.
- **Held changes.** No `line` message comes while a change is held, so the chip does not run ahead of the state.
- **Order.** The agent sets a state's line before it announces the state.
- **Counts.** The counts are the app's live ones, so while the agent holds a change (0.25-0.8 s) a count can be
  ahead of the picture. When a count reaches 0, the line is the one the agent is about to show.

In the view:

- `AppTextSwap` keys its swap by the string key (`AgentComputer/Shared/Components/AppStateMotion.swift:78`,
  `:81`). A line whose key stays the same (the clock ticking, a count) changes in place, so the clock does not swap
  each second.
- The header's digit roll (`number`, `InhereContractAssistantAvatar.swift:80-91`) covers the watching and pending
  lines, as today.
- The chip is one line with `fixedSize` (`:107-108`). The longest new line is the privacy line.
- The recording clock needs a one-second clock while recording, for example
  `TimelineView(.periodic(from: start, by: 1))`; the header's own clock is `.everyMinute` (`:97`).
- The surface's accessibility value is the line without the reaction ([§8.6](#86-accessibility-reduce-motion-and-platforms)).

### 6.3 The copy check

`make validate-catalog` (`Makefile:73-75`) parses `AgentComputer/Resources/Localizable.xcstrings` and then runs
`python3 Scripts/check-copy.py` on it. It is part of `make verify` (`Makefile:52`), and like every check it runs at
merge or when the user asks (`CLAUDE.md:39`, `AGENTS.md:31`).

The script walks every zh-Hans and en value, plural and device variations included, skips `debug.*` keys and a
short allow list, and exits 1 on any hit. The rules (`Scripts/check-copy.py:12-27`):

| Language | Pattern | Reason (as printed) |
|---|---|---|
| zh | `[「」『』《》]` | 中文引号只用 “ ” |
| zh | `管家` | 常驻 AI 叫「个人助理」 |
| zh | `您` / `主人` | 称呼只用「你」 |
| zh | `载入` | 用「加载」 |
| zh | `(?<![A-Za-z])[Aa]gent` | agent 叫「智能体」 |
| zh | `•` | 分隔符用「 · 」 |
| zh | `～\|zZ` | 不卖萌 |
| zh | `没建成\|没发出去\|没连上\|没成(?!功)` | 状态用「未… / 无法…」 |
| en | `[A-Za-z]'[A-Za-z]` | 撇号用 ’ |
| en | `\bUnable to\b\|\bCannot\b\|\bCould not\b` | 用 Can’t / Couldn’t |
| en | `\bPlease\b` | 不用 Please |

It does not check tone, missing translations, format specifiers, plural completeness or key names (the script says
tone is left to people, `:4`).

How the words above were checked: a verbatim copy of the script's rules, allow list and value walk was run on the
studio's old captions, the composed lines, the app's own resident keys, every proposal with sample values, and the
`407ea9b` catalog with the new entries added: 0 problems for the words above. The copy was validated against the
app's own record (160 hits before its 12-08 rewrite, 0 after, `SPEC/012-localization.md:19`). The app's own check
was not run.

This round the two patches in [native/swift-repo/](native/swift-repo/) were applied to copies of the `407ea9b`
files: `git apply --check` passes, and the catalog goes from 3,149 keys to 3,159, the ten new ones, with no
existing entry changed. The copy of the rules finds 0 problems in the patched catalog, as in the original. Each new
entry's zh and en values (the clock filled in), and each reused key's with counts of 1 and 3, 54 lines in all,
pass.

### 6.4 Failures and fixes

The studio's old captions, before this round:

| Old line | Problem | Now |
|---|---|---|
| zh idle 在这儿呢，有事叫我～ | Fails `～\|zZ` 不卖萌 (`Scripts/check-copy.py:20`). The 12-08 rewrite took `～` and the final 呢 out of this very key | 我在这儿，有事叫我 (`resident.avatar.idle`) |
| zh off 再见～ | Fails the same rule | 再见 (`resident.avatar.off`) |
| zh on 你好，我来啦 | Passes, but against the rewrite: the final 啦 went (连上啦 became 又连上了！) | 你好，我来了 |
| en on Hello, I am here | Passes, but the app writes contractions | Hello, I’m here |
| en idle Right here. Call me anytime. | Passes, but two sentences with full stops; the app's chip lines have none | Right here if you need me |
| zh 14 正在安排日程 | Passes, but 日程 is not the app's word; the app says 触发器 | 14 is the long-horizon task now (正在一步步做); Scheduling says 正在添加触发器 |
| zh privacy 离线中 · 数据只留在设备里 / en Offline · your data stays on the device | Pass, but 离线 means "disconnected" in the app, 设备 means the phone or computer, and `X中` is not the app's form (正在X) | 仅本地 · 不会发给云端模型 / Only Local · nothing is sent to cloud models |

From the side-chat brief (Adrift is new, so this was never a studio caption):

| Line in the brief | Problem | Now |
|---|---|---|
| en adrift Can't reach the box (straight apostrophe) | Fails `[A-Za-z]'[A-Za-z]` 撇号用 ’ | Can’t reach the box (the catalog's) |

### 6.5 Other copy rules

- Every user-facing text goes through `Strings` (`CLAUDE.md:93`, `AGENTS.md:28`, `AGENTS.md:39`).
- Keys are stable semantic paths, with English as the `defaultValue` (`SPEC/012-localization.md:47-48`).
- A parameterized text is a whole sentence in the catalog (`:62`); plurals use plural variations (`:63`); dates,
  times and numbers use `FormatStyle` with the App's locale (`:64`).
- Text derived from data is built by `Strings`' parameterized methods (`:65`; `CLAUDE.md:97`; `AGENTS.md:41`).
- The writing follows inhere-ui 0.4 `specs/system.md` §9 (`SPEC/012-localization.md:16`). That file is not in the
  app repo and was not read; the judgments above rest on the app's own 12-08 rewrite.

## 7. Contract requests and the SPEC-030 D8 amendment

### 7.1 Why the app needs an exception

SPEC-030 D8 (`SPEC/030-inhere-contracts-integration.md:219`) says that what the contract does not have is not built,
and no hidden entry or code is kept for it. `AGENTS.md:22` and `CLAUDE.md:18` restate it. Decision 1 sends states
the contract has no source for: Recording, Transcribing, Searching, Scheduling and Remembering. Until the contract
has the fields, the app infers them from signals it already has. That is app-side code for features outside the
contract, so it needs a written exception.

The precedent is voice. It was deleted under SPEC-030 D8 (D-9, `SPEC/030-inhere-contracts-integration.md:235`) and came
back by an owner decision recorded in SPEC-021 (`SPEC/021-voice.md:5-9`, which names itself the formal source) and
ADR-128 (`.harness/decision-log.md:202`). But voice went into the contract first, as the capabilities `voice_stt`
and `voice_tts`. The avatar's interim signals stay app-side, so they need a real exception to SPEC-030 D8, not a
precedent.

### 7.2 What the amendment allows

The owner's words (2026-12-09): send every state; interim app signals stand in until the contract has them; the
owner amends SPEC-030 D8 for these interim avatar signals only.

| Interim signal | Stands in for | Rule ([§4](#4-signals)) | Ends when |
|---|---|---|---|
| `VoiceController.phase == .recording` | The recording object | D16 | The recording object lands |
| `VoiceController.phase == .transcribing` | `task.kind = transcribe` | [§4.6](#46-tasks) | `task.kind` lands |
| The steward's current action is a tool call of kind search | `task.kind = search` | [§4.6](#46-tasks) | `task.kind` lands |
| A steward-made trigger arriving live (a D14 window) | `task.kind = schedule` | D14 | `task.kind` lands |
| A steward-made memory arriving live (a D14 window) | `task.kind = remember` | D14 | `task.kind` lands |

- Only the avatar and its line read these. No other feature, entry or screen may use them.
- The long-horizon task (14) has no interim signal: it waits for the flag (D10).
- Everything else the avatar reads is already in the contract (approvals, tasks, triggers, memories, the box's
  network mode, the current action) or is the app's own state (the connection, typing, the clock, the reactions).
- **Sunset.** When a field lands, the app switches that input to the contract and deletes the interim code for it
  in the same change.

Where it is written ([§3, step 10](#step-10-the-apps-documents)):

1. **SPEC-030 §5**: a new row D10 after D9 in the decision table (`:213-220`), and a dated entry under 当前迭代
   (`:361`), in the format of the entries there (an anchor, a `### 2026-12-09 · …` heading, bullets ending with
   验证). Draft: [native/swift-repo/SPEC-030.D8.md](native/swift-repo/SPEC-030.D8.md).
2. **SPEC-031 §29**: the avatar's own section names itself the formal source of the decision, as SPEC-021 does.
3. **ADR-131** in `.harness/decision-log.md`.
4. **`AGENTS.md:22` and `CLAUDE.md:18`**: an exception clause next to the SPEC-030 D8 restatement, in the same
   commit.

### 7.3 What the box team is asked for

Sent through the contract repo's change process, which `SPEC/021-voice.md:24` links. Draft, in Chinese:
[native/swift-repo/CONTRACT-REQUEST.md](native/swift-repo/CONTRACT-REQUEST.md).

| Field | What | Why | Until then |
|---|---|---|---|
| `task.kind` | One of `act`, `search`, `transcribe`, `schedule`, `remember` on each task, set by the box; unknown values read as `act` | Each box task shows its own state (07, 12, 13, 22, 15), and the steward's own entry no longer needs inference | Box tasks are all `act`; the steward's entry is inferred (§7.2) |
| A recording object | One per recording on the box, meetings and memos: its status (recording, finished), when it started, and its elapsed time; optionally a title | Recording (04) for every recording, not only the Mac's dictation, with a clock from the box | macOS dictation only, with the app's own stamp |
| A long-horizon flag | A boolean on a task that the box plans to run long (many steps, hours or days) | 14 (`orb-solving`) shows a long-horizon task (option (a)) | 14 is not sent |

- The fields are additive and optional, so an older box and an older app keep working. The app maps an unknown kind
  to `act` and a missing flag to false.
- Titles stay out of the page whatever the contract carries: the chip shows counts only (D12).

## 8. Surfaces, colours and the web view

### 8.1 Surfaces and use sites

`SURFACES` (`avatar-system/liquid-avatar.js:1515`):

| Surface | Body | Paper | Light | Trims | Lean | Use |
|---|---|---|---|---|---|---|
| `device` | round screen | white | yes | yes | no | The device's front display |
| `app` | round screen | white | yes | yes | yes | The app's avatar: this app's header and status panel |
| `voice` | round screen | white | yes | yes | no | A voice surface |
| `icon` | round screen | white | yes | no | no | Small icons (readable at 26 px) |
| `chip` | bare | none | no | no | no | Ink only, on transparent |

- In this app: the steward page header (44 pt) and the status panel (150 pt, decision 5) are live, on the `app`
  surface; the macOS sidebar row (20 pt) is a still image (decision 6); the iOS tab bar keeps `inhere-mark`
  ([§3, step 9](#step-9-replace-the-use-sites-and-remove-botavatarskit)).
- `view.opts` is live: `ink` and `paper` may change at any time and take effect at the next draw. The light's dark
  look follows the ink each frame: an ink whose luma is above 140 gives the dark light.
- The `app` surface leans its ink toward the pointer from `pointermove` and `pointerleave`. The web view takes no
  pointer events (on macOS its `hitTest` returns nil; on iOS user interaction is off), so in the app it leans only
  through `lean(toward:)`, which v1 does not use (decision 8).
- The `chip` surface has no paper. In this view on macOS it would show a paper-coloured disc, because the web view
  is opaque and clipped round. The app does not use it.

### 8.2 Colours

- Ink and paper come from new DT tokens, light and dark, made as the other adaptive colours are
  (`OreoAdaptiveColor`, `AgentComputer/Shared/Components/DesignTokens.swift:22`). Avoid a name that collides with the
  existing `settings.avatar` (`:288-290`).
- The page takes CSS colour strings. Put the bridge in `DesignTokens.swift` next to `DT.CSSFont` (`:1032`), for
  example `DT.CSSColor.avatarInk(_ scheme:)` returning `rgb(26 26 26)`.
- Recommended values (decision 13): ink `#1A1A1A` on paper `#FFFFFF` in light; ink `#FFFFFF` on paper `#1A1A1A` in
  dark, which is the view's own dark swap.
- An appearance change calls `look(ink:paper:)`: the same view and process, no new boot (P1).
- The Lime and Lilac light, and the Offline dress of the privacy light, are part of the asset, in the vendored
  shader. They are not colours the app hard codes, and the ADR says so.
- The Flower's hex literal (`AgentComputer/Features/Workspace/InhereContractAssistantAvatar.swift:55`) goes.

### 8.3 Transparency and the round clip

- **macOS.** A `WKWebView` draws an opaque background, and only the private `drawsBackground` key turns it off (P2).
  Do not use it. The page paints the paper colour, and the app clips the round body: `.clipShape(Circle())` in
  `LiquidAvatarView`, or the layer's `cornerRadius` with `masksToBounds`.
- Checked (P1) with `cacheDisplay`: the layer clip left 21.1% clear and the SwiftUI clip 20.7%, with the corners at
  alpha 0; a perfect circle leaves 21.46%. `takeSnapshot` ignores clips made by the host. No window capture was
  taken (it needs screen-capture permission, which was not asked for), so the composited picture in a real window
  is not verified.
- **iOS and visionOS.** The public `isOpaque = false` with a clear background. Typechecked only.
- `LiquidAvatarView` stays transparent (opacity 0) until the page reports `ready`, so no blank frame shows.

### 8.4 Lifecycle

Measured in P1 with this round's files and native code: the two final runs of the main checks and the two of the
checks of the new states and calls ([§9.1](#91-p1-the-reference-code-in-a-real-web-view)).

| When | What happens | Measured (P1) |
|---|---|---|
| A surface first shows | The web view is made, the rule list compiled once and installed, the page loaded and booted with the current status, colours and mode | Ready 0.27-0.31 s after the web view was made, compiling the rule list included; WebGL2; scale 2.0 |
| Made with power off | The agent starts in `off` and the screen is empty, without Turn off | Ink 0.00% |
| Power on | Turn on, then the state the status gives | `on` in 5.6-7.0 ms; Idle 7.85-7.86 s later; Pending, or a task, 7.68-7.70 s later |
| A task finished | `apply(status, done: 1)` | Complete in 5.8-6.4 ms; Working again 4.53-4.54 s later from Orb working with a task left; Idle 4.16-4.17 s later when it was the last |
| A task failed | `apply(status, failed: 1)` | Stumble in 6.2-6.5 ms, in still mode too; Working 5.45-5.46 s after the call, from Orb working with a task left; in still mode, Night 5.04-5.07 s after |
| A reaction hops | `apply(status, hop: .acknowledged)` | Hop in 5.8-7.1 ms; Working 4.08-4.09 s after the call; a new kind sent during Hop (`schedule`) shows 4.09-4.10 s after the hop, once Hop has played; dropped while still (no Hop, 0 px change) |
| The box is lost for 10 s, then back | `reach` `'lost'`, then `nil` | Adrift 0.21-0.27 s after `'lost'` (held); Found 6.2-6.3 ms after `nil`, then Night 3.71-3.72 s after; a new loss 1 s into Found, Adrift 0.23-0.27 s later |
| Hidden: the view goes, the iOS steward tab is not displayed, the scene is not active, the macOS app hides | `run(false)` | 0 px change in 0.6 s; an urgent change still reported; a held one waits; a done, a failure and a hop sent meanwhile show nothing (decision 14); the page keeps the reach it had when it stopped, so a box lost and back meanwhile shows no Adrift or Found (the agent was given no new reach), and after Adrift a box back shows no Found while stopped |
| Shown again | `run(true)`, and the full status again | The held change 0.81-0.82 s later when the state had just changed (`minDwell`), 0.26-0.27 s otherwise; moving again; no Complete, Stumble or Hop for what was sent while hidden, then or with the next status; the real reach goes with the status: a box back after Adrift showed plays Found at once (5.4-12.2 ms), then Idle 3.72 s after; a box lost and back while hidden shows nothing in the 1.5 s after |
| No display frames (window offscreen) | WebKit stops `requestAnimationFrame` | An urgent change at once; a held one 0.80-0.81 s after frames returned |
| Appearance changes | `look(ink:paper:)` | Same process, no new boot; paper corner [26,26,26,255] in dark |
| Reduce Motion changes | `still(_:)` | [§2.7](#27-still-mode-reduce-motion) |
| The web content process ends | Reload and boot with the current status, at most 3 times in 60 s (`pageEnded()`) | Back 0.20 s later, in Working, with no states replayed, in a new process |
| Commands before the page is up | Kept, then sent with the boot; the one-shots kept are dropped if the surface is stopped when the page comes up | States `working`, `complete`, or `working`, `stumble` for a failure; the queued dark look used; stopped before the boot, no `complete`, and a failure and a hop both dropped; a done or a failure sent before a SwiftUI view first showed plays with the boot |
| The controller is released | The web view and its process go | Freed |

App specifics:

- The iOS steward tab stays mounted and reports whether it is displayed
  (`InhereContractStewardPage.swift:108`, `setDisplayed`). Pass that as `isActive`.
- `scenePhase` covers the background. Whether it changes when the macOS app hides was not verified. The app already
  observes `NSApplication.didHideNotification` (`AgentComputer/App/AppRootView.swift:63-68`); feed it into
  `isActive`. WebKit also stops frames for windows it cannot see.
- On iOS, WebKit stops `requestAnimationFrame` in the background and runs it at 30 fps in Low Power Mode (P2; P1's
  hardened run on battery with Low Power Mode also got 30 frames a second on macOS). The motion is timed, not
  counted in frames, so it plays the same at 30 fps.
- Each surface has its own agent, in its own page. They get the same status at the same moments, so surfaces that
  have both been running change together, within a frame or so. A surface that started later, or was stopped, can
  differ on a held change by up to `minDwell` (0.8 s). This follows from the code; it was not measured.

**Cost of several surfaces:**

| Measured | Value |
|---|---|
| Web content processes | One per web view: three views gave three processes of 61,440, 54,752 and 55,008 KB resident (P2) |
| Each web content process | P1: 62,400-63,040 KB resident, a 36-38 MB physical footprint (the 22-state files before the calmer tempo: 59,008-66,288 KB, 35-36 MB). With the fifteen-state files it was 51,120-61,168 KB; this round's page and scripts are only about 59,900 bytes larger, and where the rest comes from was not measured. P2: 53,808-68,832 KB resident; footprint 23-38 MB, peaking at 41-42 MB |
| The shared GPU process | 52,000-78,896 KB resident with one view; 83,872 KB with three (P2) |
| A bridge call | 0.65 ms round trip (P2) |
| Drawing | The demo's four views together (464, 176, 52 and 36 px at 2×) about 5 ms a frame in Chrome ([README.md](README.md), "What has been checked") |
| Ready | P1: 0.27-0.31 s after the web view was made, with the app already running. P2: 0.38-0.41 s after launch |

So the header and the status panel are live, the panel only while it shows, and the sidebar is an image. Profile on
the oldest supported iPhone with Instruments before fixing a memory budget.

### 8.5 Setup and security baseline

Required. Every item is in the reference code ([native/LiquidAvatarView.swift](native/LiquidAvatarView.swift) and
[native/host.html](native/host.html)).

| Requirement | Where | Checked (P1) |
|---|---|---|
| A non-persistent website data store | `websiteDataStore = .nonPersistent()` in the controller's web view setup | The store is not persistent |
| A content rule list that blocks every load but `file:`, compiled once and installed before the first load | `offlineRules()` | 0 connections reached a listener on 127.0.0.1, in every run; a control web view without the rule list made some (4 or 8) |
| Navigation: only the first main-frame load of the host page | `LiquidAvatarBridge`, `decidePolicyFor` | A reload and a load of another file in the folder were both cancelled |
| No windows opened by script | `javaScriptCanOpenWindowsAutomatically = false` | |
| Media capture denied; `createMic` never called | `requestMediaCapturePermissionFor`; the host page has no microphone | The deny path exists but was not exercised |
| Link previews off | `allowsLinkPreview = false` | Off |
| Inspectable only in DEBUG | `isInspectable` under `#if DEBUG` | Not inspectable without DEBUG |
| No user data in the page | `full()` in the host page: kinds, flags and counts | Kinds, flags and counts only |
| Fixed commands; arguments as JSON values | `send(_:_:)`; `InHereBridge.call` | |
| A message handler that holds its owner weakly and checks the web view, the main frame, the page's path and the message's shape | `LiquidAvatarBridge` (`weak var owner`) and the controller's message check | Wrong-shape messages change nothing |

- Device audio belongs to `VoiceController` ("Device audio is exclusive",
  `AgentComputer/Services/Voice/VoiceController.swift:9`), so the page never opens a microphone.
- The app already has the same patterns: a rule list and a navigation delegate in
  `AgentComputer/Features/Workspace/ArtifactHTMLPreview.swift:28-38` and `:89-108`; a weak message handler,
  `callAsyncJavaScript` with arguments, and message checks in
  `AgentComputer/Services/Browser/Platform/BrowserWebKitBridge.swift:54-60`, `:89-101` and `:121-159`.
- The host page has no Content Security Policy; the rule list is the network barrier. If one is added, it must allow
  `'unsafe-eval'` (for `states-runtime.js`) and the page's inline scripts.
- The page may read every file in its own folder (`allowingReadAccessTo` the page's folder). If resources are
  flattened, that is the bundle's resource root. Navigation is limited to one load and the network is blocked.
- A resource that fails to load is reported with its file URL, which holds the app's install path. `lastError` is
  for logs only.

**Optional hardening (decision 10).** Inject the scripts as `WKUserScript`s into a named `WKContentWorld`, with
`allowsContentJavaScript = false`. In P1's hardened runs the page's world saw neither the libraries nor the bridge;
the named world saw both, and `eval` worked; it drew and moved; `apply` with a done count gave Complete, with a
failure Stumble and with a hop Hop, each handing over to the status's state; each `line` message carried only its
type and state. This round: 13 of 13 checks in 1 run on AC power, ready with WebGL2 in 22 ms, 60 frames in 1 s.
Earlier rounds: 13 of 13 in each of 2 runs (ready in 24-25 ms, 61 frames in 1 s); ready in 25-96 ms; 8 of 8 checks
on AC power (60-61 frames in 1 s), 7 of 8 on battery with Low Power Mode, where `requestAnimationFrame` gave 30
frames and the check wants more (the unchanged runtime gave 30 too). Error forwarding was observed, not checked: a
rejection arrived with its message, but an exception thrown in the named world arrived as "Script error." with no
stack. It needs the bridge script moved out of the host page, because the page's inline scripts do not run with its
JavaScript off. Not in v1.

### 8.6 Accessibility, Reduce Motion and platforms

- **VoiceOver.** The web view is hidden from accessibility, and the canvas is `aria-hidden`. The surface view that
  wraps it is the avatar's element ([step 9](#step-9-replace-the-use-sites-and-remove-botavatarskit)): it keeps the
  label `Strings.Navigation.agent` and gives the line (without the reaction) as its value, as
  `InhereContractAssistantAvatar.swift:50-52` does today. Do not post an announcement for each state: the value
  updates, and reactions keep their current behaviour. The header still combines its children (`:118`).
- **Reduce Motion.** Still mode ([§2.7](#27-still-mode-reduce-motion)): no motion, no hop; the picture, the line and
  the accessibility value still change. The chip's text change already follows Reduce Motion (`AppTextSwap`).
- **Low Power Mode.** 30 fps; the motion plays the same.
- **Background.** Frames stop, and the view stops the avatar from `scenePhase` and `isActive`.
- **visionOS.** The app builds iOS and macOS only: `SUPPORTED_PLATFORMS = "iphoneos iphonesimulator macosx"` and
  `TARGETED_DEVICE_FAMILY = "1,2"` (`AgentComputer.xcodeproj/project.pbxproj:476`, `:484`). `CLAUDE.md:9` still lists
  visionOS 26.5 and `1,2,7`, and `CLAUDE.md:7` and `AGENTS.md:7` say iOS / macOS / visionOS. The reference code
  typechecks for visionOS through its `UIViewRepresentable` branch.
- **iPad.** As iOS.

### 8.7 The Flower's behaviours

What the Flower did (`SPEC/031-personal-assistant.md` §8 and §14), and what each becomes (decision 7):

| The Flower | Now |
|---|---|
| Sleeps at night (23:00-07:00) when nothing goes on | Night (17), where Idle would show |
| Jumps for "Got it!", "Ding!", the day's summary, "Back online!", "One done!" and at the end of a steward run (`pokeAll()`) | Hop (21) for acknowledged, reminder, summary and the run end; Complete for "One done!"; Found or Hop for "Back online!" (D2) |
| The face with a mouth while the steward's own approval waits | Attention (09) |
| The whirl while the steward answers | Working (07), Searching (12), Scheduling (22) or Remembering (15) for its run; Speaking (05) while it writes the reply |
| Sleeps when the box cannot be reached | Adrift (18), after 10 s |
| Turns to look at the composer while the owner types | Listening (03); the look goes |
| Turns to look at "Waiting on you" for a new item (`looksAtInbox`), with the mouth face | Dropped: the reaction's text "Something needs a look" shows, and the pending count changes |
| Follows the pointer (macOS hover, `BotAvatarPointer`) | Dropped; `lean(toward:)` exists, not in v1 (decision 8) |

## 9. Proof and numbers

All on one Mac: Apple M1 Max, macOS 26.5.2, Xcode 26.5, Swift 6.3.2. The harnesses are not in this repo.

### 9.1 P1: the reference code in a real web view

The controller, the host page and the two files in a real `WKWebView`, in an offscreen window that is never key or
frontmost, with a 90 s limit.

| Round | Files | Result |
|---|---|---|
| After the review (r9) | The files in the SHA-256 list at the top: a finish asked during a one-shot shows Complete with a `completeHold` of 0 too, Night's and Complete's light no longer step at their loop's seam, and Orb-weaving's beads shrink away as they peel out and gather in; host.html and the Swift files unchanged | Main: 68 of 68 in 1 run. New states and calls: 51 of 51 in 1 run. Hardened: 13 of 13 in 1 run. Survey at `POSE`: 2 of 2; the 22 stills are the same to the byte as in the run below, the least distinct pair off and night at 4,778 px. The web content process: 62,528 KB resident, a 37 MB footprint. All on AC power |
| This round (r9) | The 22-state files at the calmer tempo, with Scheduling's light fix; this round's native code: `apply` turns the power off first, and the controller holds the reach while stopped | Main: 68 of 68 in each of 2 runs: r7's 63, and 5 of the reach held while stopped (a box lost and back while stopped never reaches the agent; the box lost while running gives Adrift; stopped after Adrift showed, the box back is held, no Found; `run(true)` sends the real reach and Found plays at once; Found plays to its end, then Idle). New states and calls: 51 of 51 in each of 2 runs; the power-off check now sends a finish, a failure and a hop in the same call as the power going off and wants Turn off alone, and the Stumble and Hop checks name their new lengths. Hardened: 13 of 13 in 1 run. Survey at `POSE`: all 22 stills distinct; the least distinct pair is off and night at 4,778 px. Trials on an earlier build of the harness passed too (68 of 68, 51 of 51). Controls: the main checks with r7's `LiquidAvatarView.swift` fail the 2 checks of the reach held (66 of 68), and the new states and calls with r7's host page fail the power-off check (50 of 51). All on AC power |
| Before the calmer tempo (r7) | The 22-state files and r7's native code | Main: 63 of 63 in each of 4 runs, the 59 earlier checks unchanged and 4 of the line. New states and calls: 51 of 51 in each of the 2 final runs (49 of 49 in each of 2 runs before the 2 checks of Complete in still mode were added). Hardened: 13 of 13 in each of 2 runs (8 earlier; 5 new: the line with `ready`, a failure and a hop each at once and each handing over, the `line` message's fields). Survey at `POSE`: all 22 stills distinct; the least distinct pair is off and night at 4,778 px. All on AC power |
| After the orb depth fix (r6) | The fifteen-state files | 59 of 59 in each of 4 runs (3 on battery with Low Power Mode, 1 on AC). Hardened: 8 of 8 on AC, 7 of 8 on battery with Low Power Mode (30 frames a second, where the check wants more; the unchanged runtime gave 30 too). Survey: all 15 stills distinct; the least distinct pair is off and orb-searching at 6,324 px |
| First handoff (r5) | The fifteen-state files at `8803b11` | 59 of 59 (an earlier run, before decision 14 moved into the controller, passed its 53). Hardened: 8 of 8. Survey: all 15 stills distinct |

The ranges in [§2.4](#24-urgent-and-held-changes), [§2.7](#27-still-mode-reduce-motion) and
[§8.4](#84-lifecycle) are this round's. Against r7, the one-shots moved, by design: Stumble hands over about 1.83 s
later and Hop about 1.30 s later, as their pictures grew by 1.824 s and 1.305 s; Found did not change. Every other
timing is within r7's values or at most 0.02 s outside them (0.6 ms for the changes that come at once); the checks
of the reach held while stopped are new. Resident memory is within r7's range, and the footprint up to 2 MB above it
(36-38 MB against 35-36 MB). In still mode a held change resolved 0.66 s after it was sent in both runs (in r7, one
250 ms tick later in 2 of 4 runs). Against the fifteen-state rounds (r5 and r6), resident memory is higher, as it
was in r7.

In r7 one regression in the native code was found by P1 and fixed before the final runs. SwiftUI's
`.onChange(of:initial:)` calls `run(false)` before the view first appears, and that dropped a done, failure or hop
kept before the page was up. Now `pageLoaded()` drops the kept one-shots only if the surface is stopped when the
page comes up; the checks "a done (or a failure) sent before a SwiftUI view first shows plays with the boot" pass.

**Typecheck.** This round's three files end with 0 errors and 0 warnings in all nine runs, with the patched
`Strings+Resident.swift` from [native/swift-repo/](native/swift-repo/) and a stand-in for the rest of `Strings`; so do
`AvatarStatus.swift` and `LiquidAvatarView.swift` alone, without `AvatarLine.swift` and the stand-ins. The nine: iOS 17 Simulator, macOS 14 and the visionOS 26 Simulator, each in Swift 5 with
default isolation `MainActor` (the app's settings, `AgentComputer.xcodeproj/project.pbxproj:480`, `:483`) and in
Swift 6; then macOS and iOS with the app's upcoming features, and macOS with `DEBUG` defined. Each must end with no
errors and no warnings. In zsh (`${=p}` splits the pair):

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

`AvatarLine.swift` calls the app's `Strings.Resident` accessors, so outside the app it needs a stand-in that
declares them (`Strings-stub.swift` above is any file that does; it is not shipped). In the app, after step 6, it
compiles as is. The first handoff's files typechecked with no errors or warnings for all three platforms, in Swift 5
with default main-actor isolation and in Swift 6. Nothing ran on iOS or visionOS.

### 9.2 P2-P5 and R

| Tag | What | Kept here | Rerun this round? |
|---|---|---|---|
| P2 | An earlier web view proof on macOS: processes, memory, frame loop, transparency | [§8.4](#84-lifecycle), [§8.3](#83-transparency-and-the-round-clip), [§9.5](#95-what-the-proofs-ran-into) | No: the web view, the host page's shape and the frame loop are unchanged |
| P3 | JavaScriptCore: the two files in a bare `JSContext`, JIT on and off, through a scripted day | [§10.1](#101-path-b-javascriptcore-and-metal) | No. The 22-state files add states and code; the costs are of the fifteen-state files |
| P4 | Renderers: Chrome against `WKWebView`, and a Metal port of the two shaders | [§10.1](#101-path-b-javascriptcore-and-metal) | No. The shaders did not change this round: the ink shader, its vertex shader and the light's header in `liquid-avatar.js`, and the light shader (`LIQUID_FS`) with its vertex shader and header in `states-runtime.js`, are the same text as at `8803b11` |
| P5 | Agent timing in Node at 60 fps | [§2.4](#24-urgent-and-held-changes) | No: the fifteen states' holds did not change. Orb-solving's picture did (the calmer tempo), so P5's time for leaving Complete after an orb state (4.57-4.58 s) was not measured again for it. The one-shots' hand-over times are from `check.mjs` (R) and P1 |
| R | `node avatar-system/check.mjs` ends with "all good"; [equivalence.html](equivalence.html) says "All 22 states match the engine's own drawing." | Step 2 | Yes: "all good" (exit 0, about 50 s), including its new light check (within each of the 22 states the light never steps in a frame, across its loop's seam too, in the rim, hue, flow, sheen, and the lights' strength and place; the sharpest change is 3.3× the frames beside it) and the finish that waits for a one-shot (with a `completeHold` of 0 too); "All 22 states match the engine's own drawing." with WebGL2 in headless Chrome, 0.26-1.82 % of the ink different, 30 pixels off by more than half over 132 frames |

### 9.3 What was not run

- iOS and visionOS: typechecked, never run. Nothing was compiled inside the app.
- The app's tests, builds and copy check: not run (the app runs them at merge). The words were checked with a copy
  of `Scripts/check-copy.py`'s rules ([§6.3](#63-the-copy-check)).
- The app-side sketches in [§3](#3-step-by-step-from-the-studio-to-the-app) (the mapping, the observation changes,
  the surface view): not compiled.
- The round clip in a real window capture; the media-capture refusal; a tap on the header through the web view
  (which declines every hit); whether `scenePhase` changes when the macOS app hides.
- The chip's width, swap and digit roll with the new lines: not looked at.
- How long `.preparing` and `.transcribing` last in practice; whether the iOS agent tab builds the steward page
  before it is first selected (and so whether the steward's run is known on iOS from launch); whether the box could
  send a message's phase while it streams.

### 9.4 Known limitations

- One agent per web view: each surface times its own holds ([§8.4](#84-lifecycle)).
- A stopped surface's clock stops: urgent changes still show, held ones wait until it runs, one-shots sent while
  it is stopped are dropped (decision 14), and its page keeps the reach it had when it stopped until it runs.
- After three reloads in a minute the controller stops trying, and the surface stays empty until its controller is
  made again.
- The still pictures are taken with `jump()`, which is not a supported call yet, and after live motion a still's
  light can be in another phase than before.
- The hardened mode was proven on macOS only.
- The hashes are of this round's files on a feature branch; record them again from main.
- §29 and ADR-131 were the next free numbers at `407ea9b`; a parallel branch may take them.
- Not written: the app's own types, `DT.CSSColor`, the licence text, the component demo, the sidebar image.

### 9.5 What the proofs ran into

Kept from the first handoff; still true of the web view and the host page.

- `scenePhase` reads `.background` in a hosting view outside an App scene; the harness set it to active.
- `takeSnapshot` ignores clips made by the host; use `cacheDisplay` or a window capture
  ([§8.3](#83-transparency-and-the-round-clip)).
- Under `file://`, an error thrown inside a library reaches `window.onerror` only as "Script error.", because each
  file is its own origin. The host page's own try/catch (around each frame, each still and the WebGL setup) keeps
  the message.
- WebKit stops `requestAnimationFrame` for offscreen or hidden windows (P2: 0 callbacks). A private occlusion switch
  gave 62-66 fps; do not use it.
- App Nap slowed the harness while it was hidden (P2).
- `devicePixelRatio` is the window's backing scale (P2).
- `isInspectable` needs iOS 16.4 or macOS 13.3; the app's targets are above that.
- Functions in a bubble's payload cannot cross the bridge. This app does not use bubbles.
- Compile the rule list once and reuse it (`offlineRules()` in `native/LiquidAvatarView.swift`).

## 10. Paths B and C

Path A is binding (decision 3). These two stay documented, without code, for the day the avatar is wanted where a
web view cannot run. The text names the symbols of `liquid-avatar.js` rather than its lines.

### 10.1 Path B: JavaScriptCore and Metal

Not built for the app, and no reference code. Measured on macOS with the fifteen-state files (P3, P4).

**Architecture**

- One `JSContext` on one serial queue at `.userInteractive` runs the two files unchanged. No shim is needed: the
  files fall back to `globalThis` where there is no `window` (`avatar-system/states-runtime.js:800`, `:1937`; the
  last line of `liquid-avatar.js`), and no browser global is read during a day (P3). Install a console forwarder:
  JavaScriptCore's `console` prints only to Web Inspector, and the avatar reports the failures it survives only
  through it.
- Each frame, one call into JavaScript ticks the avatar and fills a 140-float head with the counts and uniforms; the
  host copies the head and the first `n` drops.
- A Metal renderer draws the ink and the light, from a port of the two shaders.
- The main and render threads never call JavaScript. The agent's events hop to the main thread asynchronously.

**Frame data.** `frame.buf` is the same `Float32Array(16*128)` every tick; only its first `n` drops belong to the
frame. Each drop is 16 floats (`packInto`):

| Floats | Meaning |
|---|---|
| 0, 1 | Centre x, y |
| 2 | Paper gap |
| 3 | Goo |
| 4-7 | Inverse frame matrix |
| 8, 9 | Box half-size |
| 10 | Corner radius |
| 11 | Distance scale (the frame's smallest singular value) |
| 12, 13 | Superellipse size and exponent |
| 14 | Blend |
| 15 | Bound (1e6 when the frame is not round) |

- Order: plain drops first (dying ones last), then trims, then cut pieces back to front. The shader relies on it:
  each piece cuts its gap out of what is drawn before it.
- At most 128 drops. Orb working had 52: 10 main and 42 trims (P4, and again after the orb fix); orb-searching peaks
  at 34. Of the seven new states, Adrift peaks at 30 (10 marks and 20 trims) and the other six at 10 (Pending with
  any count of pips), at rest over a loop at 60 fps with this round's files. In `check.mjs` the most drops in a
  frame are 52 in its tour, 55 in its random interrupts (during a change) and 11 in its power cycle.
- Views under 24 px (40 px with `trims: 'auto'`) leave out `[trimFrom, trimTo)`.
- Reading it: one call and two copies took 16.5 µs median with no JIT. Field-by-field `JSValue` reads took 38.1 µs;
  `JSValue.toArray()` of the buffer took 214-230 µs. Avoid it.

**Uniforms**

- Ink: 48 bytes. Count, pixel size, ink colour (premultiplied), dilate, wobble and time.
- Light: 736 bytes (184 floats). Rim, hue, warp, sheen, mix, offline mix, dark flag, the offline palette, 24 lights,
  4 blooms and 2 waves.
- Keep the clocks in `Double` and wrap them before converting to `Float`: time modulo 20π, the light's clock modulo
  200π. The light picture is capped at 640 px.
- Per view per frame: at most 8 KB of drops, 736 B and 48 B of uniforms.
- Compositing: premultiplied source-over on sRGB-encoded values; no `_srgb` pixel formats.

**GLSL to MSL.** The 19 points the port had to get right (P4):

1. Flip y.
2. The sign of `dFdy`.
3. Derivative pairing on odd sizes: a texture one pixel larger, with its origin's y at 1.
4. No early return before the derivatives.
5. Guard `atan2` at (0, 0).
6. Write `smoothstep` out.
7. `pow` with a negative base: square instead.
8. `mod` against `fmod` (the unused simplex noise is dropped).
9. `texelFetch` becomes a buffer read.
10. `float` everywhere, never `half`.
11. Loops.
12. `vec3` arrays as `float4`.
13. Syntax.
14. Fast math is fine.
15. Premultiplied output, cleared, no blending.
16. The vertex from `vertex_id`.
17. `HAS_DERIV`.
18. Assemble the light shader's head, `LIQUID_FS` and the bead code in that order.
19. Port `LIQUID_FS` again on each sync that changes it.

**Threading and frame pacing**

- One serial queue at `.userInteractive`. At `.background` the tick was about 5× slower on the median, with stalls
  of up to 298 ms (P3).
- Each tick writes into one of three `MTLBuffer` slots, and the renderer draws the newest finished one (recommended,
  not built).
- Drive it from the display link, with each step capped at 0.1 s as `avatar.start()` does. A frame is 8.3 ms at
  120 Hz.

**JavaScript cost.** Tick plus readout, in µs, over a scripted day (P3, fifteen-state files):

| Run | Median | p95 | p99 | Max |
|---|---|---|---|---|
| JIT on | 34.1 | 252.8 | 391.1 | 1428.2 |
| JIT off (no entitlement: the iOS case) | 244.7 | 1020.5 | 1643.8 | 4008.0 |
| JIT off, 120 Hz | 239.9 | 918.4 | | |

- At 60 Hz: 373 µs a frame with no JIT, about 2.2% of a performance core; 70 µs with the JIT, about 0.4%. Twice that
  at 120 Hz.
- The worst frames with no JIT are the change into Orb working (p95 2.63 ms, max 4.01 ms); Orb working at rest has a
  median of 1.45 ms.
- Load: `states-runtime.js` 21-23 ms, `liquid-avatar.js` 3 ms.
- Footprint: 19.5 MB peak with no JIT, about 85 MB with the JIT.
- An iOS app's own `JSContext` gets no JIT. On macOS the JIT needs `com.apple.security.cs.allow-jit`; the app runs
  with the hardened runtime (`AgentComputer.xcodeproj/project.pbxproj:665`, `:723`) and its entitlements do not have
  it.

**Parity.** What P4 showed:

- Chrome and `WKWebView` produced 37 identical drop buffers, 549 uniforms identical after rounding to `Float`, and
  identical pictures.
- The Metal port matched within 1 level of 255 when its pictures were placed as GL places them (up to 17 levels on
  4 px otherwise).
- `JSContext` plus Metal, end to end: 11 pictures within 1 level. The composite was within 2 levels inside the
  circle. At the edge it differed by up to 59, where the browsers differ from each other by 37-58.

Not confirmed: iOS, other GPUs, the layer's settings live, an offline Metal compile (the Metal toolchain is not
installed here), and the composite of the `drop` body. To prove parity in an app, draw every state at rest with both
paths at the same time and compare, as [equivalence.html](equivalence.html) compares the avatar with the engine.

**What would call for Path B**

- The avatar is wanted live where no web view runs, and JavaScriptCore and Metal are available there. Neither was
  checked for widgets, Live Activities or watchOS. Widgets and Live Activities draw snapshots rather than frames, so
  a still image per state may be enough there.
- The web views prove too costly in the app, measured with Instruments on the oldest supported device.

Either way it adds a second renderer, against `AGENTS.md:44`, and the owner decides.

### 10.2 Path C: a Swift port

A Swift port would copy the agent (its choice of state, holds, one-shots and timing), the motion model and the
motions, and both shaders: 2,076 lines of `liquid-avatar.js` and 1,942 of
`states-runtime.js`, itself generated from `states.html`. It would be a second implementation of the same behaviour
(`AGENTS.md:44`). Every studio change would need a port and a new parity proof, and `check.mjs` and
`equivalence.html` test only the JavaScript. Consider it only if the avatar must run live where neither a web view
nor JavaScriptCore can, and a still image is not enough.

## 11. Acceptance list

Before copying files from the studio: `node avatar-system/check.mjs` ends with "all good", and
[equivalence.html](equivalence.html) says "All 22 states match the engine's own drawing."

In the app, automated (at merge, [step 13](#step-13-verify)): unit tests of `agentStatus`, `facts` and
`AvatarLine.line` for each row of [§4](#4-signals) and [§6.1](#61-keys-and-words); `make validate-catalog` passes.

Manual, first in the component demo (no box needed), then in the worktree's test app with a box:

- [ ] Each driven state (all but 06) shows with its line, in light and dark, Chinese and English.
- [ ] **Power.** A surface made before the first live connection is dark. At the first live connection it plays
      Turn on and comes to the state the status gives 7.7-7.9 s later (Idle after its hold, Pending or a task at
      once). A surface opened later starts in the current state, without Turn on. Needs-update plays Turn off; a
      finish, a failure or a hop sent with the power going off shows nothing before it.
- [ ] **Done.** A task finishing shows Complete at once, then the state the remaining status gives after about
      4.1-4.7 s (about 3.5 s under Reduce Motion). The chip says "One done!". A task finishing while Stumble or
      Hop shows: Complete once it has played, then for its whole hold, and Stumble or Hop does not come back after it.
- [ ] **Failed.** A task failing shows Stumble at once, then the state underneath when Stumble ends
      (about 5.5 s after the call; 5.0-5.1 s under Reduce Motion). The chip says "A task failed".
- [ ] **Hop.** Sending a message, a reminder, a tap on the header, and the end of a steward run each play Hop once,
      under the reaction's text, then the state underneath about 4.1 s after. Under Reduce Motion, no hop; the text
      still shows.
- [ ] **Reach.** Stop the box: for 10 s nothing changes; when the banner shows, Adrift and "Can’t reach the box".
      Start it again: Found and "Back online!", then the state the status gives. A drop under 10 s gives no
      Adrift, and "Back online!" with a Hop.
- [ ] **Before the first live connection**, with the box off at launch: the avatar stays dark, and the banner and
      the sidebar say why.
- [ ] **Pending.** With 3 things waiting and nothing running: three pips and "3 things waiting on you". With 7:
      five pips and "7 things waiting on you". A count that changes while Pending shows reaches the pips at the next
      loop, and the line at once.
- [ ] **Night.** Between 23:00 and 06:59, with nothing else going on: Night and "Dozing…". Pending or a task still
      shows over it.
- [ ] **Only Local.** Turning it on changes the light's dress on every state, and Idle's line to "Only Local ·
      nothing is sent to cloud models"; Pending's and Night's lines stay.
- [ ] **The steward's run.** Working and "On it…"; Searching while its tool call is a search; after it adds a
      trigger, Scheduling and "Adding a trigger" until the run ends and for at least 7 s; after it remembers
      something, Remembering and "Remembering". While it writes its reply: Speaking and "Answering…". While its own
      approval waits: Attention and "Waiting for your nod", not Speaking.
- [ ] **Box tasks.** One running task and no steward run: Working and "Keeping an eye on 1 task" (not the studio
      demo's "On it…"). Two: Orb working and "Keeping an eye on 2 tasks". A steward run hides the count until it
      ends.
- [ ] **macOS typing.** Text in the steward composer: Listening and "All ears" over Idle, Night, Pending and the box
      tasks; not over Waiting or the steward's run, as today. No reaction shows while typing.
- [ ] **macOS dictation.** Recording, with the clock counting whole seconds ("Recording 00:07"); then Transcribing
      and "Transcribing…"; read-aloud gives Speaking.
- [ ] **Reduce Motion.** No motion; the picture, the line and the accessibility value still change.
- [ ] **Stopped surfaces.** iOS: switching away from the steward tab, and sending the app to the background, stop
      the avatar; coming back continues it with the current status, without replaying Complete, Stumble or Hop. A
      box lost and back while stopped shows no Adrift or Found; a box back after Adrift showed plays Found on
      coming back.
- [ ] **Appearance.** New colours, no flash, no reload.
- [ ] **VoiceOver** reads "Personal agent" and the line; the web view is not focusable.
- [ ] **The header** still answers a tap with the day's summary.
- [ ] **Network and memory.** No network traffic from the web content process; memory per web view within the range
      in [§8.4](#84-lifecycle).

## 12. Open owner decisions and follow-ups

### 12.1 For the owner

The defaults D1-D16 ([§1.2](#12-defaults-the-owner-may-change)) and the kept decisions 1-14
([§1.3](#13-decisions-kept-from-the-first-handoff)) are open as listed there. This round adds:

| # | Question | Recommended default |
|---|---|---|
| Q1 | **Typing over Waiting and over the steward's run** ([§4.3](#43-conversation-speaking-and-listening)). Today typing turns only Idle, Watching and Pending into Listening. The agent ranks the conversation above attention and the tasks, so the sketch adds a guard to keep that. Without it, typing would show Listening over both | Keep today's rule, as the sketch does |
| Q2 | **The chip while the avatar is off.** Before the first live connection the line state is `off`, so the chip says "Goodbye" | Before the first live connection, show today's line for "not online", "Can’t reach the box" (`resident.avatar.offline`); keep "Goodbye" for needs-update and stopped |
| Q3 | **One box task as 07.** The chip says 正盯着 1 个任务 / "Keeping an eye on 1 task" (today's line), not a title, and not the studio demo's 正在埋头干活… / "On it…", which the demo says for any one `act` task ([§6.1](#61-keys-and-words)) | As written (D12); no code change |
| Q4 | **The 10 s before Adrift.** Adrift waits for the banner (D6); a short drop shows nothing | As written |
| Q5 | **Night's clock.** The device's time zone, as today; the box has its own (`ContractBox.swift:15`) | The device's |

Q2 changes the surface sketch in step 9 by a line; dropping Q1's guard changes the mapping in step 8 by a line.

### 12.2 Follow-ups in the studio

- Merge `avatar-system/` and `motions/` to main, so the app can vendor from a main commit
  (this round's files are `8803b11` plus changes not committed yet; the SHA-256s at the top identify them).
- A supported still call (a state's picture at a pose, with no change) to replace `jump()` in the host page, with
  pose times design has approved for all 22 states (in `POSE`, the seven new ones and Orb-solving are the studio's
  picks from a scan, four of them picked again for the calmer tempo; design has not seen them), and with the light's
  phase fixed, so a still after live motion matches the one before it.
- Export the sidebar image: Idle's still, light and dark, 20 pt at 1× and 2×.
- Images and videos of the orb states made before the orb depth fix no longer match, including the demo video
  `demo/InHere_Liquid_Avatar_Demo.mp4` that [README.md](README.md) describes, and neither do those of Orb-solving,
  Stumble, Hop and Scheduling made before the calmer tempo. Render them again from the current files, and add the
  seven new states.
- If hardening is adopted: move the bridge script out of the host page.

### 12.3 Follow-ups in the app

- `AGENTS.md:56` still names the iteration `0.0.2`; the branch is `feature/0.0.3/...`.
- `CLAUDE.md:7`, `CLAUDE.md:9` and `AGENTS.md:7` still list visionOS, which the project no longer builds
  ([§8.6](#86-accessibility-reduce-motion-and-platforms)).
- SPEC-031 says the steward session is watched only while its page is open (`SPEC/031-personal-assistant.md:202`);
  the code keeps watching it after the first open.
- When the contract lands `task.kind`, the recording object or the long-horizon flag, switch that input and delete
  its interim code ([§7](#7-contract-requests-and-the-spec-030-d8-amendment)).
