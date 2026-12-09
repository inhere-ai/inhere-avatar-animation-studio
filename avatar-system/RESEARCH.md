# Research: what an avatar system for a personal agent is

The team asked for an avatar system "like Meta's Muse or Today.ai", with a careful look at what being the avatar of a
personal agent means. This is what we found, on 2026-12-08, and how it shaped `avatar-system/`.

**How it was made.**
- Four research lenses ran in parallel: the Muse app, Muse Charm and Muse's other surfaces, Today, and other agents'
  presences (OpenAI, Google, Amazon, Apple, Microsoft).
- A skeptic then re-read each lens's primary sources and corrected or struck what did not hold. Their verdicts are folded
  into the synthesis below.
- We also opened the products ourselves (see the next section). Tags in the synthesis say where each fact comes from.
- One lens also came across an unverified copy of Muse's internal agent files posted on GitHub. Details that rested only
  on it were left out of the synthesis, and it is not linked here.

## First-hand look

- **Today** (today.ai).
  - The avatar is a soft periwinkle-to-pale-blue orb whose face is two stacked pearl-white dots: the colon of the
    "Today:" wordmark, so the brand mark is the face.
  - It is pinned top-centre of the chat on phone and desktop. Under it a chip carries the two-dot glyph and a line such as
    "Working on: First Impression · Launch Page Visual Design ›". The dots turn as a spinner and the line scrolls as a
    marquee.
  - Proactive messages are bubbles whose tail points at the orb.
- **Meta Muse** (muse.ai).
  - The phone mock puts the avatar top-centre as the chat's header, with the name and a status pill under it
    ("Booking tickets…"). Messages can be proactive.
  - A live browser card shows the agent at work, and an approval card asks before an order is placed (Allow / Deny).
  - Its design write-up, *How We Designed Muse*, makes the case for a snippet of what the agent is doing under the avatar,
    and for tapping the avatar to see the full activity log and the permissions you have granted.
  - *Bringing Your Muse to Life* (research.meta.ai) describes voice and avatar as one streaming system. Each chunk of
    motion carries on from the last, so the character stays coherent from turn to turn and reacts the instant you
    interrupt.
- **AtomicMotion Liquid Chrome Agent** (the liquidity reference).
  - The agent in the corner is a few black ink dots fused with a smooth minimum (blend 0.24 × the dot's scale), each
    driven by its own spring (stiffness 120, damping 18).
  - Poses are just lists of targets, and dots that are not needed hide inside others. Read from its shipped source.
  - Two dots fuse into a bean, three join in a row with liquid necks, melt back to one dot, then a satellite buds off
    and drifts away.
  - The liquid avatar here takes its fusion, springs and budding from this, kept within the approved states.

## Synthesis

Tags: **[doc]** the company's own page, post or designer's words · **[seen]** an image or frame a researcher opened · **[code]** Today's shipped web/desktop code, read but not run (iOS may differ) · **[hands-on]** a reviewer's or owner's report · **[press]** news coverage. Untagged lines in sections 3–5 are our inference or proposal.

### 1. In one paragraph

For a personal agent, the avatar is a status indicator first and a mascot second: on every surface it answers "what is my agent doing, and does it need me?" Muse designed a status pill (about six fixed states, no avatar) before it had a character [doc]. Today gives its face three moods and puts every specific into a one-line capsule fed by one server status [code]. Both keep the visual vocabulary small, let words name the task, and hand approvals, results and failures to explicit UI. Neither has one continuous body: Muse runs three renderers (app clips, a rigged character on its Charm device, streamed video in calls), and Today keeps its breathing blob for the avatar picker. InHere should have one character, drawn by one engine on desk and app, driven by one ranked status, flowing from pose to pose, and never vague about done, needs-you or failed.

### 2. Muse and Today, side by side

**Surfaces**
- Muse: phone header (full figure over a name pill), web (a circle opening a status panel), Mac (a corner pill; an ⌥-Space chat card with the avatar perched on top) [seen]; DM picture, Watch, CarPlay [press]; the whole 2-inch screen of the Muse Charm [doc].
- Today: a ~55 px portrait atop the chat with a one-line capsule on its lower edge [code, seen]; the agent as the last tab (diary, "since" date, 亲密度 level) [seen]; a two-dot mark narrating sign-in and loading; a desktop "Today Pet" of unknown look [code].

**States and what drives them**
- Muse: labels such as "Is working", "Making something", "Is updating memory", given as examples [doc]. About four generated clips per character cover ~7 situations: idle/connecting, working (headphones, laptop), making something (an orb), milestone [seen, hands-on]. No approval, failure or offline visual is documented. The Charm shows listening, processing and speaking; visuals unpublished [doc].
- Today: three face moods, working > replying > idle. One server object knows only idle/working, a phone call and "waiting for your sign-in/details"; a stale "working" resets after 1 h. Calls and waits change only the capsule; a finished task just drops off [code].

**Words**
- Muse: the earliest mock adds a monospace activity line with a task glyph to the pill and one short acknowledgement to the thread [seen]. Shipped, an emoji reaction acknowledges a long task and results arrive as chat bubbles [hands-on]; no chain-of-thought [doc].
- Today: the name at rest, replaced by the status when busy (正在处理：<task>, "Waiting for sign-in"), ranked call > waiting for you > tasks > idle; any background work becomes a scrolling ticker [code].

**Interaction**
- Muse: the avatar opens the audit trail (Activity, Approvals, Upcoming, Identity) [doc, seen]; the live browser (watch, take over, stop) opens from the chat [doc]. Charm: hold the button to talk; the mic stays open until you press again; flip it and it tumbles [doc].
- Today: the avatar opens the agent's Activity; the capsule opens the exact task [code]. No poke or pet reaction was found [code].

**Continuity**
- Muse: same character, name and voice everywhere, but not one motion system. Clips are generated separately from one still, so the face drifts between them [hands-on]; switching is undocumented. Calls stream interruptible generated video, ~870 ms to reply [doc]. Whether Charm and app share live state is undocumented.
- Today: springs throughout; a clip swaps only once the next has loaded, with a 150 ms crossfade. A breathing soft-body blob exists, but only in the avatar picker [code].

### 3. What an avatar system for a personal agent is

1. **It answers one question everywhere: what is it doing, and does it need me?**
   - Evidence: Muse's first designed UI was a status pill for every screen, chosen over chain-of-thought text [doc].
   - For InHere: the avatar is the status on desk and in app; 今天 is its detail.
2. **Few faces, many words.**
   - Evidence: Muse draws ~7 situations with ~4 clips; its labels are open-ended [hands-on, doc]; Today has three moods [code].
   - For InHere: about eight legible families from 19 states; the line names the task.
3. **One status source, one ranking, with expiry.**
   - Evidence: Today feeds face and capsule from one server object and expires a silent "working" [code]; OpenAI's pets rank Needs input > Blocked (failed) > Ready > Running [doc].
   - For InHere: one status object feeds every surface.
4. **Consequences get explicit UI, not moods.**
   - Evidence: Muse's approvals are scoped choices (from Allow once to Always, or Deny), and no approval or failure animation is documented [doc]; Today has no done or failed face [code].
   - For InHere: Needs attention, Complete and a new Failed each pair with a 今天 entry and a notification.
5. **Acknowledge once, then work quietly.**
   - Evidence: Muse's earliest mock pairs one short thread line with a live line in the pill [seen]; shipped Muse acknowledges with an emoji [hands-on].
   - For InHere: a short beat when a 已新建任务 card appears, then Working; Thinking only in conversation.
6. **One character; the silhouette fits the hardware.**
   - Evidence: Muse's character is on phone, Mac, Watch, CarPlay and the Charm [seen, press, doc]; Siri's orb is a pill beside the Dynamic Island, round elsewhere [hands-on].
   - For InHere: the clover-with-eyes and the ink dots read as two characters today.
7. **Voice states follow real audio; the screen is the mic light.**
   - Evidence: Amazon and Google pulse listening with your voice, speaking with theirs, and move a light for thinking; the Charm has no LED: its screen shows the mic is open [doc].
   - For InHere: Listening and Recording must read across a desk and can't be hidden.
8. **Alive at rest, dark when nothing changes.**
   - Evidence: OpenAI's pet spec allows idle only a breath, blink or bob; Codex Micro's lights go out after 3 min, back on a status change [doc].
   - For InHere: a calm Idle, and a Sleep that goes dark.
9. **Continuity is unclaimed ground.**
   - Evidence: Muse users see the face change between clips [hands-on]; Today crossfades [code]; no peer documents interruption mid-move.
   - For InHere: flowing from the current pose is your edge, and a bet to test.
10. **The agent is the user's own.**
    - Evidence: Muse's product head says a corporate logo would spoil something this personal [doc]; Today shows a since-date, diary and closeness level [seen].
    - For InHere: decide what is personal; keep the motion grammar fixed.

### 4. InHere's avatar system

#### a. One character, every surface

One ink character on one round Lime "screen" everywhere; the app avatar is a miniature of the device's face. The glossy clover becomes the app icon or retires (Q1).

| Surface | Size | Shows | For |
|---|---|---|---|
| Device display | Whole round screen; marks within ~70% of the diameter | Every state in full; captions only for needs-you, failed, done, recording time | The body, voice turns, the mic light |
| Companion over the chat | ~56 pt + one-line bubble | The device's state at the same moment, plus the line | Glance while working; click → 今天 |
| Voice presence | ~128 pt above the thread | Listening, Thinking, Speaking from live audio | Talking at the Mac; the transcript stays in the thread |
| Sidebar 个人助理 | 20 pt | Still frame; badge for needs-you or failed | Navigation |
| Menu bar | 18 pt, monochrome | Still glyph; badge | Presence with the window closed |
| Notifications | System | 等你确认 / 完成了 / 没做成 | When nothing is on screen |
| 今天 rows | 12 pt | Each task's state glyph | The list the avatar summarises |

#### b. Status → state

> **Built since, on a stricter rule: one state for each status, and one status for each state.** The system
> now has fifteen states, mapped one to one in [README › The states](README.md#the-states-one-for-each-status).
> Composing, Breathing, Shaping and Connecting are gone. Thinking means only that a reply is being prepared.
> One task shows by its kind (act → Working, search → Searching, transcribe → orb Listening, schedule →
> Solving, remember → Weaving), and two or more tasks show as orb Working. Recording is the new ring of ticks
> from the Motion Kit V3. The table below is the original proposal, kept for its reasoning (holds, Failed,
> Sleep).

The highest row wins the face; the rest goes to the line and 今天. This extends the director in `liquid-avatar.js` (keep its 0.8 s hold and 0.25 s debounce).

| Rank | System status | State | Rule |
|---|---|---|---|
| 1 | Power off / booting | Turn off / Turn on | Plays to the end |
| 2 | Recording (notes, meeting) | Recording + elapsed time | Never hidden |
| 2 | You are speaking | Listening, swelling with your voice | Barge-in jumps here |
| 3 | Reply pending | Thinking | Conversation only |
| 3 | Reply audio | Speaking, bars following its voice | |
| 3 | Conversation open | Listening at rest | The mic is open |
| 4 | 待你处理 not empty | Needs attention, then a held waiting pose | Knock only for new items |
| 5 | Task failed, unseen | Failed (new) | Held until seen |
| 6 | Task finished | Complete, then a Ready tick (new) until opened | Not for chat replies |
| 7 | One task | Its kind's orb: Searching, Solving, Composing, Shaping, Weaving (organising), Connecting (acting in your accounts), Breathing (waiting on others), orb Listening (transcribing), orb Working (unknown) | The line names it |
| 7 | Several tasks | Working, one piece per task (up to 4) | A ticker names them |
| 8 | Nothing | Idle | |
| 9 | ~3 min unchanged; quiet hours | Sleep (new), then dark | A status change wakes it (in quiet hours, only needs-you and voice) |
| – | Offline mode | Offline dress over any state | A mode, not a state |
| – | Connection lost | Current state; the line says so | Offline dress? (Q6) |

- A conversation owns the face; a needs-you arriving meanwhile shows as 另有 1 件等你确认 and knocks afterwards.
- One-shots finish unless ranks 1–3 arrive, which re-target from the current pose.
- Tasks that now fall to Thinking (think, reason, unknown) move to Solving or orb Working.
- A task without a heartbeat says so in its line, then becomes Failed (卡住了), never a silent reset to Idle (Today's indicator does that after 1 h).
- Quiet hours: no sound, no knock; done and failed wait for the morning; needs-you shows as a still pose; mic-open states show in full.

Missing states, drawn from existing parts (solid ink; marks come and go by size):
- **Failed:** Complete's dots fly toward the tick, stall short and settle into a level dash; one knock if you must act. Told by shape first, as the Offline dress is; Coral only if a hue is allowed (Q7).
- **Sleep:** Turn off held a beat before black, breathing at half pace; waking plays the back half of Turn on. Muse's first prototype slept until the app opened [doc].
- **Ready:** Complete's tick, small, resting at the rim until opened (OpenAI's Ready, Codex Micro's green key [doc]).
- **Muted** (if there is a mic switch): a fixed mark outside the Lime palette (Google uses orange, Alexa red [doc]).

#### c. The words layer

- One line, verb then object; the face moves first and the line follows.
- At rest the idle line shows on arrival and on hover, then folds away. Busy lines last as long as the state; needs-you and failed stay until resolved; done stays ~10 s, then lives in 最近结束.
- Warmth ("～") only at rest; consequences are plain and name the task. No line while speaking: the words are in the thread.

Example lines:

- **Turn on / arrival:** 你好，我来啦 / 回来啦～有 2 件等你看
- **Idle:** 在这儿呢，有事叫我～
- **New task:** 收到，这就去办～
- **Listening / Recording:** 我在听… / 正在记录 12:04
- **Thinking:** 让我想想…
- **Orbs:** 正在搜索：周末上海天气 / 正在撰写：周会纪要
- **Connecting:** 正在代你发送：给王总的邮件
- **Several tasks:** 正在做 3 件：整理周报 · 订会议室 · 查航班
- **Needs attention:** 等你确认：这封邮件现在发吗？
- **Complete:** 完成了：周会纪要已整理好
- **Failed / stale:** 没做成：订票页面打不开，点我看原因 / 订会议室 · 5 分钟没有新进展
- **Offline / lost:** 离线中 · 数据只留在设备里 / 网络断了，正在重连…

#### d. Interaction

- **Device:** tap and it says what it is doing or needs; press-and-hold to talk (Q3); press while it speaks to stop. Sending, paying or posting is approved on the Mac (Q4).
- **Companion:** click opens 今天 on the item shown, as Today's capsule opens the exact task [code]; hover shows the full line; drag moves it; right-click quiets it.
- **Sidebar:** opens the 个人助理 chat; the badge counts 待你处理.
- **Menu bar:** a popover with the line, 待你处理 and a composer; a global shortcut opens a composer with the avatar perched on top, like Muse's ⌥-Space card [seen].
- **Task card:** Watch, Stop and Take over live on the 已新建任务 card, as Muse puts its live browser in the chat [doc].

#### e. Transitions and continuity

A personal agent is one being; a body that cuts or restarts between states reads as a playlist. Muse shows the cost (faces drift between generated clips [hands-on]); Siri's iOS 27 orb shows the gain: it comes out of the Dynamic Island, shrinks to think and opens into the answer [hands-on].
- Every status is a target, not a clip: the ink flows on from where it is, at the speed it was going, as the runtime's springs already do.
- Being heard must show within a beat: let your voice swell the current marks while the Listening ring forms, and give barge-in a faster path than the full trip through the circle (the engine's ~0.5 s gather and ~0.62 s emerge).
- Agentic states (working, needs-you, done, failed) show on every surface at once; voice states play fully where you are talking and as a quiet echo elsewhere.
- Reduced motion: one still frame per state, as OpenAI's pets do [doc].
- Test legibility: a flowing change must still read as a change at 20 pt.

#### f. Personality, rest and device events

- **At rest:** Idle's breath plus small irregular life (Today's mark blinks every 2.5–4.5 s [code]); after ~3 min unchanged, Sleep, then dark, back on any change. If the panel is OLED, drift slightly.
- **Arrival:** wake when someone engages, with one line about the day.
- **Device events** (the Charm tumbles when flipped and reacts to its charger [doc]): cable in, the light brightens once; tap, a small bounce; nudged (if sensed), the ink sloshes and settles; network back, a brief Connecting.
- **Variety:** the Charm's outfits change with use [doc]; InHere can vary small details, never the silhouette.
- Personality lives in motion and the idle line, never in approval or error copy.

#### g. Trust

- Done, needs-you and failed are always a state, a line naming the task, and a 今天 entry (plus a notification when you're away). Never a mood alone.
- Working plays only while the backend reports progress; long tasks show elapsed time. Reviewers saw Muse still "working" after ~18 min, and a task stuck in its browser [hands-on].
- Acting for you is distinct (Connecting, 代你); sending, paying, posting and sign-ins go to a scoped approval, as in Muse and Gemini's Chrome agent [doc]. Nothing celebrates on a money or permission step: critics call cute agents "cutewashing", and Engadget cites a Muse address leak after "always allow" [press].
- Listening shows only when the mic is open; Gizmodo found Google's speaker showing listening while Gemini ignored questions [hands-on].

### 5. Open questions for the team

1. **One character.** Retire the clover, redraw it with the engine, or keep it as the app icon? Eyes or none? Jolly and OpenAI's dots have eyes; Siri, Google and Alexa are abstract light; Today's two dots spring into eyes.
2. **Personalisation.** Can users rename or restyle the assistant, as in Muse and Today, and through which parameters?
3. **Device input.** Touch, button, mic, camera, motion sensor? Hold-to-talk, or press to open a conversation as the Charm does? A hardware mic switch?
4. **Approval on the device.** Which 待你处理 items may be resolved on the desk?
5. **Cross-surface voice.** When you talk to the device, does the companion mirror it, echo it, or keep showing task status?
6. **Outage vs Offline.** Should a lost connection wear the Offline dress, built for a chosen privacy mode?
7. **A failure hue.** May failed or needs-you leave Lime (Coral, if Offline keeps Lilac)?
8. **Always on.** Is the display always on, what do quiet hours look like, and is the panel OLED?


## Where `avatar-system/` stands against this

| Recommendation | Built in the demo | Not yet |
|---|---|---|
| One status source, one ranking (§3.3, §4b) | Each of the fifteen states stands for one status. `createAgent` ranks shutting down › starting up › recording › hearing you, preparing a reply, answering › needs your OK › just finished › several tasks › one task by kind › ready. A task change must stand for 0.25 s, and each task state holds at least 0.8 s. | Several tasks drawn with one piece per task. A task with no heartbeat says so, then fails instead of quietly resetting. Conversation open shows as Listening at rest. |
| Few faces, many words (§3.2, §4c) | The chip's line is verb then object (正在搜索：竞品首页视觉) and scrolls when long. Captions come in Chinese and English. | The finished line staying ~10 s. 另有 1 件等你确认 when a needs-you comes in during a conversation. |
| Consequences get explicit UI (§3.4, §4g) | An approval card in the thread (Allow / Deny). Tapping the avatar or the chip opens its activity and the permissions it holds. | New states Failed and Ready, notifications, and 今天 entries. |
| One character on every surface (§3.6, §4a) | Device screen, companion over the chat, 个人助理 sidebar icon and status chip are all one avatar, always in step. A glossy "drop" body is an option for the app. | The team's call on the clover-with-eyes (Q1). A menu-bar glyph. |
| Voice follows real audio (§3.7) | Listening and Recording follow a live microphone when one is attached. Voice states pre-empt everything at once. | Speaking driven by the reply's audio. A faster path for barge-in than the full trip through the dot (about 0.5 s in, 0.6 s out). |
| Alive at rest, dark when nothing changes (§3.8, §4f) | Idle's approved breath. | Sleep, then dark after ~3 min unchanged. Small irregular life at rest. |
| Continuity (§3.9, §4e) | The core of the system: every status is a target, and the ink flows on from where it is at the speed it was going, through any interruption. Checked frame by frame in `check.mjs`. | Reduced motion (one still per state). A legibility test of changes at 20 pt. |
| Interaction (§4d) | Tap the companion or chip for activity and permissions. | Open 今天 on the item shown, hover for the full line, drag, quiet. |

## Sources

### Meta Muse (app)

- <https://x.com/alexcornell/status/2102560084836704642> — Cornell: the status pill was the first UI designed, answers what the agent is doing on every surface, and is a messaging pattern instead of chain-of-thought; the first…
- <https://x.com/alexcornell/status/2103276525701517434> — Every message is in a bubble so Muse feels like an entity, not a tool. Mock shows the top row with profile, pill and phone, and emoji reactions.
- <https://x.com/alexcornell/status/2107135171313209607> — Tab bar rationale: Ideas shows what Muse could do, Goals shows what it is doing; image compares the first prototype with the launch tab bar.
- <https://x.com/alexandr_wang/status/2102573821807202724> — Wang credits Cornell with designing the character; Jolly render image.
- <https://x.com/dps/status/2100815184650788869> — Mac app: ⌥-Space quick chat with the avatar, fn dictation, and a status pill in the screen corner; two screenshots.
- <https://x.com/dps/status/2098261414335160641> — MSL insider: animations play while working and when something great happens, staying consistently Muse yet unique per avatar. Quotes Christine Sed's avatar-customisation…
- <https://x.com/testingcatalog/status/2097472570450726970> — Hands-on of the web version: asking Muse to change its look generates the new look with all animations. The video thumbnail shows the status panel and Activity entries.
- <https://lenny.podhood.com/71c50134-c48d-48a1-84b9-84830ee831c2.md> — Transcript of Mona Sarantakos on Lenny's Podcast: Jolly's origin; the stuffed animal at the top; the headphones-and-laptop animation origin; custom avatars; corporate…
- <https://x.com/lennysan/status/2122371313725808647> — Lenny's takeaways: Jolly was a placeholder; Christine Sed is a Muse engineering manager.
- <https://www.lennysnewsletter.com/p/how-i-ai-how-meta-designed-muse-with> — How I AI write-up: agent at the top of the screen; three levels (emoji, task list, raw logs); fixed structure with dynamic content; chain-of-thought as a latency…
- <https://www.youtube.com/watch?v=4TOLm1g-gCE> — How I AI with Cornell: description, chapters and three-layer status; thumbnail shows Jolly holding the orb.
- <https://www.benkarnaghan.com/writing/designing-the-future-of-ai> — Summary of How I AI: the top layer just says it's working, tapping goes deeper, down to raw code. Links Cornell's X posts.
- <https://www.lennysnewsletter.com/p/how-i-ai-metas-muse-review-how-warp> — Claire Vo: the avatar picks up a tiny laptop for tasks and an orb for media, instead of a spinner; activity feed lineage.
- <https://www.youtube.com/watch?v=2UwemqPkJSQ> — Claire Vo's Muse review chapters, including the avatar change from Polly to Slime.
- <https://www.chatprd.ai/how-i-ai/meta-muse-review-personal-ai-agent> — Avatar changed by a chat prompt; typing animation on a fuzzy laptop; browser view; approvals.
- <https://www.chatprd.ai/how-i-ai/workflows/meta-muse-movie-tickets> — Typing animation signals the task has started; browser view lets you watch progress.
- <https://www.meta.com/help/superintelligence/1385290430137537/> — Meta help: the assistant avatar at the top shows live status (Is working, Is updating memory); Activity log; Upcoming; approval scopes; See task details. Read via…
- <https://www.meta.com/help/superintelligence/1331373868832401/> — Meta help: voice mode, ending with Hang up or Goodbye, background mic, Settings > Voice and Avatar (via search index).
- <https://www.meta.com/help/superintelligence/995796179982326/> — Meta help: visual identity (avatar and tagline) is editable.
- <https://www.meta.com/help/superintelligence/2225571704857152/> — Meta help: Identity.md (name, creature, vibe, tagline), Soul and Memory files reached from the Assistant icon.
- <https://www.meta.com/help/superintelligence/2124746764949121/> — Meta help: watch, take control of, or stop Muse in Chrome; its own tab group; Esc or click to pause.
- <https://xiaohu.ai/en/article/muse-guide-official-safety-cost/> — Secondary summary of Meta's help: status labels next to the avatar (Is working, Making something, Is updating memory); approval-card options.
- <https://about.fb.com/news/2026/11/introducing-muse-ai-voice-expressive-avatars/> — Voice: phone icon at top right; three presence levels; reacts while you talk; interruption; keeps working during calls.
- <https://research.meta.ai/blog/bringing-your-muse-to-life> — Realtime Avatar: 448x768 at 25 fps, about 870 ms latency, coherence across turns, any image; demos don't all match the app.
- <https://www.newsbreak.com/news/4988735947569-muse-has-a-voice-mode-now> — The Verge (Jay Peters) repost: the avatar at the top of the conversation animates in time with its words; hands-on on iOS.
- <https://digg.com/tech/prkucx33> — Summary of The Verge hands-on: occasional pauses, avatar a little uncanny; link to the original Verge article.
- <https://www.techradar.com/ai-platforms-assistants/i-gave-muse-access-to-my-personal-data-and-now-i-know-why-personal-agents-are-probably-going-to-change-the-world> — First-hand (Lance Ulanoff, 28 Sep): Jolly sits at the top of the app working on a tiny laptop; notifications.
- <https://www.techradar.com/ai-platforms-assistants/i-just-met-metas-muse-charm-this-pocket-sized-home-for-your-ai-avatar-is-fun-useful-and-not-at-all-weird> — Charm hands-on: daily outfit changes; on-screen text; square screen.
- <https://www.clearmud.ai/blog/my-first-impressions-on-muse-ai-by-meta-does-it-earn-a-spot> — First-hand: portrait shifts to typing at a desk; clicking the avatar opens activity; Change avatar pre-fills a chat message; approvals in one feed; still working at…
- <https://www.androidauthority.com/meta-muse-one-week-later-hands-on-3718233/> — First-hand: custom cat avatar typing at a laptop while completing tasks; small emoji acknowledgements.
- <https://www.testingcatalog.com/metas-muse-agent-enters-closed-alpha-with-invite-codes/> — Alpha: avatar at the top of the chat; emoji reaction when a task starts.
- <https://www.testingcatalog.com/meta-prepares-screen-viewing-and-web-voice-calls-for-muse/> — Screen-viewing tab in preparation, next to Identity and updates.
- <https://spyglass.org/metas-amusing-muse.md> — M.G. Siegler: the avatar signals thinking or working; it matters because it is tied to a persistent assistant.
- <https://note.com/vegemite0429/n/n1df1ed9a0546> — First-hand: seven situations drawn with four videos; fixed orb move; face drift; only the default still before choosing; four-clip composite and working GIF.
- <https://note.com/bonjinika/n/n39e5d4e58f8d> — First-hand: candidates offered, choose one, animated version prepared automatically; waiting and working states.
- <https://note.com/gentle_hawk873/n/n8eff29d79a4e> — First-hand: waiting and working animations generated automatically; avatar in a small window above the chat.
- <https://github.com/mowthow-works/muse-win-gadets/issues/10> — Community, unverified: 7 states using 5 MP4s (idle, waking, working, making_something, milestone_level_up) and their triggers.
- <https://github.com/Stevenzhou-09/muse-avatar-pack> — Community, unverified: clip contents (headphones and notebook; glowing bubble; milestone), about 8 s each.
- <https://coolhunting.com/tech/slow-is-smooth-how-metas-future-design-studio-built-muse-charm-fast/> — Dye: the character is the interface. Sorrentino: a relationship with the product. A rigged character generated from a description (Charm).
- <https://www.dezeen.com/2026/12/07/metas-muse-charm-design-team-interview/> — Dye: interface work aims to build trust in the model over time.
- <https://sozai.app/transcript/biggest-launch-since-chatgpt-muse/> — Alexandr Wang (Cleo Abram): the agent should be a different entity from the user; cute little guy; unchanged since the first prototype.
- <https://faq.whatsapp.com/1516007700293140> — WhatsApp: Muse is a chat; tap the agent's picture, then Disconnect from {agent name}.
- <https://www.digitaltrends.com/social-media/meta-brought-muse-directly-to-instagram-dms-now-you-dont-even-have-to-leave-the-app-to-let-an-ai-plan-your-life/> — Muse in Instagram DMs as a normal conversation; tap the avatar for Activity or Approvals (via search summary).
- <https://applevis.com/apps/ios/productivity/muse-meta> — Via search snippet: in WhatsApp, status messages appear in the thread; status messages can interrupt VoiceOver reading.
- <https://macrumors.com/2026/11/09/meta-muse-apple-watch> — Watch: the character is front and centre; complication; similar to the Charm.
- <https://app.therundown.ai/guides/how-and-why-to-set-up-meta-muse-desktop> — Mac main window: sidebar (Chat, Search, Feed, Ideas, Goals, Library) and activity panel.
- <https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/> — Keeps working after the app is closed; comes back when it needs approval; audit trail.
- <https://about.fb.com/news/2026/11/introducing-spaces-customize-muse-app/> — Spaces (6 Nov): users can rearrange tabs and navigation.
- <https://www.threads.com/@alexcornell> — Cornell's Threads posts on the tab bar, Ideas/Goals, and designing the whole app around yourself.
- <https://fortune.com/2026/10/02/meta-openai-ai-agent-mascots-jolly-dots-trust/> — Critique of agent mascots and trust; OpenAI's position that a character can't convey all of an agent's limits.
- <https://openai.com/index/introducing-dots/> — OpenAI dots: coloured, named dot agents (a parallel, outside this subject).

### Muse Charm and Muse on other devices

- <https://about.fb.com/news/2026/12/meet-muse-charm-the-on-the-go-device-made-just-for-your-muse/> — Official Charm launch: interface built around the user's Muse, which has the whole screen; outfits and animations change with use; tumbles when flipped; surprise when…
- <https://www.meta.com/en-gb/help/muse-charm/1181480467640620/> — Hold the round button to talk; the screen shows listening, processing and speaking; camera icon; task updates as notifications; long results go to the phone; press to…
- <https://www.meta.com/en-gb/help/muse-charm/1852049812809117/> — The on-screen Muse state shows when the mic is open; no separate light; camera indicator; press to close the mic; Notes session cue, elapsed time and a chime that can't…
- <https://www.meta.com/en-gb/help/muse-charm/1166962762530025/> — Task updates when done, needing input or failed; alerts and suggestions; swipe down for history; history spans Muse devices; Spaces
- <https://www.meta.com/en-gb/help/muse-charm/1655936652731527/> — Character changes made in the Muse app appear on the Charm; settings sync at setup; change the voice by asking
- <https://www.meta.com/en-gb/help/muse-charm/1170061678695896/> — Notes: start phrase, Start button, maximum-volume chime, pauses face-down or when locked, 3-hour cap with a 15-minute reminder, offline queue
- <https://www.meta.com/en-gb/help/muse-charm/1121932790716655/> — Camera: double-press for the viewfinder; hold to ask about the scene
- <https://www.meta.com/en-gb/help/muse-charm/1812577653360642/> — Charging indicator, charging-recovery screen, brightness and screen-timeout settings, charging paused to cool
- <https://www.meta.com/en-gb/help/muse-charm/1452849569606414/> — Depleted-battery screen, low-battery and temperature notices, too-hot-to-start message
- <https://www.meta.com/en-gb/help/muse-charm/1841581116861280/> — Controls: the round button's roles, fingerprint lock and unlock, tap and swipe, power on, off and restart
- <https://www.meta.com/en-gb/help/muse-charm/1773419277077139/> — A long press with an enrolled finger unlocks and starts voice; haptic during enrolment
- <https://www.meta.com/en-gb/help/muse-charm/990952710739250/> — Silent mode is visual and haptic only; DND stores notifications; token usage; out of credits means a lower-tier model
- <https://www.meta.com/en-gb/help/muse-charm/1344417131037633/> — Swipe up for the menu, then left for Settings; device card in the phone app shows connection and battery
- <https://www.meta.com/en-gb/help/muse-charm/1756094486136581/> — Replies also appear as text; screen reader; text size; colour correction
- <https://www.meta.com/en-gb/help/muse-charm/28299071609768199/> — Camera-active indicator; brightness, auto-brightness, text size and screen-timeout settings
- <https://www.meta.com/en-gb/help/muse-charm/1617831182897763/> — Swipe down for quick settings and connection status; device errors shown in the Meta AI app
- <https://www.meta.com/en-gb/help/muse-charm/2935302140186700/> — Connection fallback: Wi-Fi, then mobile data, then the phone over Bluetooth
- <https://www.meta.com/en-gb/help/muse-charm/1400878372121018/> — Setup: QR code, matching pairing codes, product tour
- <https://www.meta.com/en-gb/help/muse-charm/1829098764908304/> — Very few physical controls and no on-screen keyboard
- <https://www.meta.com/en-gb/help/muse-charm/2911056575947717/> — Pairing Meta AI glasses and Bluetooth audio to the Charm
- <https://www.meta.com/en-gb/help/muse-charm/1645260456993247/> — Muse Home Link: screenless dongle and its status-light vocabulary
- <https://www.meta.com/en-gb/help/ai-glasses/1391796469223757/> — Glasses (beta): the Muse's custom name as wake word, or the stock wake words; no visual avatar
- <https://www.meta.com/en-gb/help/artificial-intelligence/995796179982326/> — Customise name, personality, style and memories; the visual identity includes an avatar and tagline; change it by asking
- <https://muse.ai/blog/how-we-designed-muse> — Why personal characters (not a corporate logo); activity snippet under the avatar; tap the avatar for the activity log and permissions; deterministic approval cards
- <https://research.meta.ai/blog/bringing-your-muse-to-life> — Realtime avatar: audio-driven diffusion transformer sharing speech tokens with the voice; 448x768 at 25 fps; about 870 ms latency; three presence levels
- <https://about.fb.com/news/2026/11/introducing-muse-ai-voice-expressive-avatars/> — The avatar reacts as it listens and speaks; voice for glasses and Charm described as coming
- <https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/> — Muse launch, cloud VM agent, proactive notifications only when something is meaningfully new or needs input
- <https://coolhunting.com/tech/slow-is-smooth-how-metas-future-design-studio-built-muse-charm-fast/> — Dye: the character is the interface; Sorrentino on playfulness; studio rules for character, colour, animation and type; rigged character generated almost instantly;…
- <https://www.techradar.com/ai-platforms-assistants/i-just-met-metas-muse-charm-this-pocket-sized-home-for-your-ai-avatar-is-fun-useful-and-not-at-all-weird> — Hands-on: bright square screen; outfit changes daily; narrates what it is doing; text when you can't hear; photos only during a call with the avatar watching; results…
- <https://www.mbi-deepdives.com/muse-charm/> — Owner report: renamed Muse with a new avatar; games including tennis and marble maze; battery about 40% at 6 pm; Spaces inbox; Charm voice model weaker than the app's;…
- <https://thegadgetflow.com/blog/first-impressions-meta-muse-charm/> — First impressions: hold-to-talk, outfits, spinner hidden in menus, overlap with Apple Watch
- <https://github.com/facebookincubator/muse-gadget-sdk> — SDK (Apache-2.0 except the Jollybot avatar): muse_state.h state enum, level, caption, hint, flash and happy calls, own-turn rule; muse_pixel.c poses, timings and…
- <https://techcrunch.com/2026/10/02/meta-wants-you-to-build-your-own-muse-gadget/> — Announcement of the Muse Gadget SDK for third-party devices
- <https://github.com/DontFretBrett/meta-muse-charm-apps> — Community measured spec and design system: 480x480 CSS / 466 px, squircle radius 144, camera keep-clear zone, dark mode locked, panel colour shifts, one accent on dark,…
- <https://www.macrumors.com/2026/11/09/meta-muse-apple-watch/> — Watch app: character front and centre, tap to talk, complication, approvals
- <https://techcrunch.com/2026/11/10/metas-ai-agent-muse-lands-on-apple-watch-and-wear-os/> — Watch and Wear OS launch, requires the phone
- <https://www.watch.impress.co.jp/docs/news/2155063.html> — Hands-on: watch app design is similar to the Charm's
- <https://www.ithinkdiff.com/meta-muse-ai-agent-carplay/> — CarPlay: Call Muse tile with the character and a New Chat tile, voice only
- <https://www.iphoneincanada.ca/2026/12/07/meta-muse-apple-carplay/> — CarPlay launch Dec 7 2026; no text or images; conversations sync from the iPhone
- <https://www.techmeme.com/261201/p36> — Second-hand summary of Bloomberg/Gurman: good at agent tasks, adds little over the watch app, no calls, no phone notifications
- <https://9to5google.com/2026/12/03/metas-muse-charm-is-so-popular-its-reportedly-reviving-the-companys-smartphone-and-smartwatch-plans/> — Second-hand: device constellation strategy, smartwatch revived, home devices seen as ideal for Muse
- <https://www.briefs.co/news/meta-s-299-muse-charm-tops-bosworth-s-expectations-as-succes/> — Second-hand: Bosworth on sales and follow-up devices
- <https://9to5mac.com/2026/12/03/alan-dye-talks-to-mark-gurman-about-apple-tenure-why-he-left-for-meta-more/> — Second-hand: Dye on making future versions more recognisable
- <https://fortune.com/2026/10/02/meta-openai-ai-agent-mascots-jolly-dots-trust/> — Jolly default mascot by Alex Cornell; mascot trust debate; OpenAI's Dots use animated cues to show work
- <https://www.pcgamer.com/software/ai/i-want-to-punt-metas-muse-ai-mascot-back-into-the-cursed-void-from-whence-it-came/> — Criticism of the Jolly mascot's look
- <https://www.creativebloq.com/ai/metas-new-ai-avatar-is-making-me-feel-infantilised> — Criticism that the avatar style infantilises users
- <https://ppc.land/meta-puts-its-muse-agent-in-a-299-pocket-device-with-no-apps/> — Charm specs and no-apps positioning
- <https://www.youtube.com/watch?v=wHn0hTjvFoo> — Meta's Muse tour video by Alex Cornell (Sept 8 2026); only the title, description and chapters were read, not the footage

### Today (today.ai)

- <https://today.ai/> — Homepage: orb + 'Today' capsule phone mocks, capabilities tab with large orb, share image. It also embeds the full app i18n bundle (en/ja/zh), the source of status,…
- <https://today.ai/downloads> — Platforms: macOS 14+ (Apple Silicon/Intel), Windows x64/ARM64, Linux AppImage, iOS, Android, browser extension, China version.
- <https://today.ai/support> — Supported platforms list (iOS, macOS, web).
- <https://todayai.cn/> — China site mocks: Spark portrait, identity capsule at top-left in chat, profile hero with since-date, 亲密度 meter and diary cards.
- <https://apps.apple.com/us/app/today-personal-ai-assistant/id6760608312> — iPhone and iPad screenshots: Spark portrait with name capsule at top of chat, avatar as last tab, profile hero; store captions.
- <https://itunes.apple.com/lookup?id=6760608312> — Seller Today AI PTE. LTD.; first release 2026-08-27; v1.29.1 on 2026-12-06; 3.44 from 18 ratings; release note quoted on live status updates while Today responds.
- <https://play.google.com/store/apps/details?id=ai.today.android.app> — Android app package (Today: AI Personal Assistant).
- <https://www.huxiu.com/article/4901143.html> — Founder background, funding and launch context (no avatar detail).
- <https://www.aicoin.com/en/article/553958> — Funding (>US$200M reported) and investors (no avatar detail).
- <https://www.woshipm.com/ai/6470241.html> — Product analysis: proactive personal-agent positioning and memory (no avatar detail).
- <https://www.woshipm.com/share/6446528.html> — Founder and company background (no avatar detail).
- <https://ai-bot.cn/today-ai/> — Third-party product overview and feature list (no avatar detail).
- <https://x.com/todayaiofficial> — Official X account. Fetch returned HTTP 402, so it was not read.
- today.ai's shipped web code: 15 JavaScript and CSS bundles under `https://today.ai/_next/static/chunks/`, read but not run, on 2026-12-08.

### Other agent presences: OpenAI dots and pets, Google, Amazon, Apple, Microsoft

- <https://fortune.com/2026/10/02/meta-openai-ai-agent-mascots-jolly-dots-trust/> — Jolly is Meta's Muse mascot and dots are OpenAI's; dots unveiled 29 Sep 2026; animated cues while working; Codex Pets inspiration; critiques by Zitron, Joseph and Golin…
- <https://openai.com/index/introducing-dots/> — Dots' surfaces (ChatGPT desktop, web and mobile; Slack/Teams), named coloured characters, Activity for background work, flags for items needing review
- <https://help.openai.com/en/articles/20001530-getting-started-with-your-dot> — Avatar at the top of the conversation opens Activity; choose a character or pet; 'Paused • Tap to resume'; take over the cloud browser and return control; Offline status
- <https://techcrunch.com/2026/09/29/openai-launches-dots-its-bubbly-agentic-avatar/> — Dots described as bubbly little floating cartoons; launch availability; plans for teams of dots
- <https://www.engadget.com/2275148/dont-let-the-adorable-ai-agents-fool-you/> — Dots look like muppets without noses or mouths; Muse privacy incidents; argument that cuteness distracts
- <https://www.huffpost.com/entry/meta-openai-jolly-dots-cute_l_6abffc42e4b02a789b35b0e3> — Dot names and accessories; critiques from Sundar, Fraade-Blanar and Bryson
- <https://www.dazeddigital.com/life-culture/article/71256/1/meta-jolly-openai-jolly-big-tech-is-weaponising-cuteness> — Dazed, 29 Oct 2026: 'cute authority'; Dale, Gn, Negra; descriptions of the dots characters
- <https://theconversation.com/ai-agents-with-friendly-faces-and-adorable-bodies-can-distract-you-from-serious-risks-294339> — 'Cutewashing'; recommendation of plain-language disclosure of what agents can access
- <https://slate.com/technology/2026/10/ai-mark-zuckerberg-meta-muse-mascot.html> — Argument that mascots shift blame and make users forgive errors
- <https://community.openai.com/t/better-dot-avatars-and-more-personalization/1402305> — The default minimalist ring is static; users want it alive without eyes; confusion between dots and pets
- <https://community.openai.com/t/can-we-turn-a-photo-into-a-living-dot-avatar-like-muse/1425070> — User complaint about visible seams between dot animation clips
- <https://community.openai.com/t/a-custom-pet-as-the-persistent-visual-representation-of-my-chatgpt-assistant-during-normal-live-voice-conversations-on-android-without-requiring-chatgpt-work/1401696> — Users ask for one persistent character across text, voice and work
- <https://community.openai.com/t/feature-request-user-assignable-activity-animations-for-chatgpt-pets/1393515> — Many activities share one generic pet animation; requests for failure and victory reactions
- <https://learn.chatgpt.com/docs/pets> — Pet overlay; Running/Needs input/Ready/Blocked and their priority order; reduced motion; drag; Computer Use picture-in-picture attaches to the pet
- <https://github.com/openai/skills/blob/main/skills/.curated/hatch-pet/SKILL.md> — Nine pet animation rows and what each means; guidance that idle stays calm
- <https://raw.githubusercontent.com/openai/skills/main/skills/.curated/hatch-pet/references/animation-rows.md> — Per-row frame counts and timings
- <https://engadget.com/2162796/openai-introduces-ai-generated-pets-for-its-codex-app> — Codex Pets launch (May 2026); notify when done or input is needed
- <https://learn.chatgpt.com/docs/features/codex-micro.md> — Codex Micro key colours, pulsing, dimming and press behaviour
- <https://gizmodo.com/openai-just-launched-its-first-hardware-product-and-its-a-tiny-keyboard-for-bossing-around-ai-agents-2000786080> — Codex Micro hardware and per-agent status lights
- <https://techcrunch.com/2024/05/13/chatgpts-new-face-is-a-black-hole/> — 2024 black-dot voice UI and its waveform; critique favouring an abstract dot over a face
- <https://techcrunch.com/2024/09/24/openai-rolls-out-advanced-voice-mode-with-more-voices-and-a-new-look/> — Blue animated sphere replaces the black dots (Sep 2024)
- <https://techcrunch.com/2025/11/25/chatgpts-voice-mode-is-no-longer-a-separate-interface/> — Voice moved into the chat; the orb becomes optional 'Separate mode'
- <https://help.openai.com/en/articles/20001274> — Voice in chat, GPT-Live interruptions, legacy voice modes retiring 11 Dec 2026
- <https://openai.com/index/continuous-voice-interaction-with-gpt-live/> — Full-duplex voice, provisional transcript line, background handoff to GPT-5.5
- <https://techcrunch.com/2025/10/23/microsofts-mico-is-a-clippy-for-the-ai-era> — Mico listens, reacts and changes colour; on by default and can be turned off; Clippy easter egg
- <https://www.engadget.com/ai/mico-is-microsofts-clippy-for-the-ai-age-174524597.html> — Mico is a yellow smiling blob; an optional presence that pushes back respectfully
- <https://www.euronews.com/2025/10/26/microsoft-hopes-mico-succeeds-where-clippy-failed-as-tech-companies-warily-add-personality> — Study mode (colour, spin, glasses), dancing when excited, Microsoft's middle path between symbol and human avatar
- <https://psyop.com/work/microsoft-ai-mico> — Mico as a fluid form defined by behaviour, follows the user's lead; brief for restraint
- <https://support.microsoft.com/en-us/microsoft-365-copilot/frequently-asked-questions-about-retired-copilot-features> — Mico leaves Copilot Voice from August 2026 for Learn Live; saved looks lost
- <https://thenextweb.com/news/microsoft-copilot-mico-retired-features-killed-app-merge> — Retirement date of 18 Aug 2026; critique that Mico was retired for being unremarkable
- <https://mascotti.studio/blog/who-owns-your-ai-character> — Lesson that a character needs an owner and a job; a face that only accompanies speech can be replaced
- <https://design.google/library/gemini-ai-visual-design> — Gemini gradient and motion principles; designer quotes
- <https://support.google.com/googlehome/answer/7073219?hl=en> — Full Google Home Speaker light-state table
- <https://9to5google.com/2026/06/24/google-home-speaker-review-talk-gemini-to-me-video/> — Reviewer's first-hand impressions of the light ring; the ring feels alive; misses the four dots
- <https://gizmodo.com/google-home-speaker-review-a-faster-way-of-being-frustrated-2000776898> — Purple for Gemini Live; the light said listening while Gemini ignored questions
- <https://support.google.com/gemini/answer/16363185> — Page-edge glow and tab underline while Gemini uses a page
- <https://support.google.com/chrome/answer/16821166?hl=en> — Auto-browse icon on the task tab, notice at the top of the browser, take over / stop
- <https://www.androidauthority.com/gemini-live-neural-expressive-audio-visualizer-redesign-3728666/> — Current pill visualiser and the circle-with-dots test; glitches
- <https://www.androidheadlines.com/2026/10/google-gemini-live-redesign-leak.html> — Floating bubble test with light trails
- <https://www.apple.com/newsroom/2024/06/introducing-apple-intelligence-for-iphone-ipad-and-mac/> — Apple's own wording for the 2024 Siri edge glow
- <https://9to5mac.com/2024/11/03/new-apple-intelligence-siri-looks-different-works-the-same/> — Edge glow reacts to voice; critique of a new look without new capability
- <https://www.macstories.net/stories/ios-and-ipados-27-review/5/> — Hands-on iOS 27 Siri orb behaviour: descends, drops like liquid, shrinks to think, expands into cards
- <https://www.macrumors.com/2026/06/16/iphone-18-could-make-siri-a-circle/> — Pill shape forced by the Dynamic Island; round orb on other devices
- <https://9to5mac.com/2026/06/08/new-siri-whats-new/> — iOS 27 replaces the edge glow; monochrome Mac menu-bar icon; Vision Pro orb
- <https://9to5mac.com/2026/11/12/apple-homeview-review-an-adorable-smart-display-that-earns-its-place/> — Siri blob slides from the top bezel on HomeView; distance-adaptive interface
- <https://www.apple.com/newsroom/2026/10/meet-apple-homeview-a-new-way-to-enjoy-entertainment-and-manage-the-home/> — HomeView faces and proximity personalisation
- <https://digprjsurvey.amazon.com/csad/help/node/T2Xd07kMXxJPkWIgXD> — Echo Show Alexa+ indicators, also mirrored in the Alexa app
- <https://digprjsurvey.amazon.com/csad/help/node/TlILBzEF42VTTsJ1Zj> — Echo Dot Max / Studio light-ring states
- <https://www.aboutamazon.com/news/devices/new-alexa-plus-amazon-devices> — Alexicons and the blue light bar as the follow-up window
- <https://developer.amazon.com/alexa/branding/alexa-guidelines/brand-guidelines/light-ring> — Alexa's main and secondary light states and colours
- <https://www.sesame.com/research/crossing_the_uncanny_valley_of_voice> — Sesame's definition of voice presence and its components
- <https://www.pcworld.com/article/3151873/sesame-ai-voice-app-is-the-best-ive-tested-thats-what-worries-me.html> — Sesame shows background search on screen; concern about human-likeness
- <https://alphasignal.ai/news/sesame-launches-maya-and-miles-as-full-ai-agents-with-their-own-computers> — Sesame agents have their own computers; Oct 2026 release on both platforms; 2027 glasses
- <https://www.dezeen.com/2024/01/16/rabbit-r1-reimagines-digital-experience-ai-powered-device/> — Rabbit r1's pixel bunny, processing and music behaviours, Tamagotchi inspiration
- <https://gizmodo.com/rabbit-r1-review-ai-companion-performance-1851452097> — Ears up while listening; no processing feedback, so users repeated themselves
- <https://www.rabbit.tech/newsroom/rabbitos-2-launch> — rabbitOS 2 feature cards and on-screen conversation flow
- <https://about.fb.com/news/2026/12/meet-muse-charm-the-on-the-go-device-made-just-for-your-muse/> — Muse Charm: 2-inch OLED with the whole screen given to the character; no notifications; tumbles when flipped
- <https://consumer.huawei.com/cn/harmonyos-6/> — HarmonyOS 6 flowing light when Xiaoyi is called
