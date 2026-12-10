<!-- 贴进 AgentComputer-SwiftUI 的 SPEC/031-personal-assistant.md。
     第 29 节放在第 28 节（:368–381）之后、「### 23. 现状与剩余」（:382）之前，锚点写法同 :368。§8 的标注和 PD-108 的改法见文末。
     贴之前再核对编号：.harness/context/current-session.md 记的并行分支（feature/0.0.3/inspiration）可能也加了节。
     <提交>、<日期> 换成 studio main 上的提交和主人批准的日子。SHA-256 和「验证」里的数来自 studio 这一轮还没提交的文件，合入 main 后再核对一遍。
     细节都在 studio 仓库的 avatar-system/NATIVE-INTEGRATION.md，这里只记决定和 App 这边怎么做。 -->

<a id="liquid-avatar-20261209"></a>
### 29. 形象换成 InHere 液态形象（主人 2026-12-09 定，2026-12-10 选定新状态）

本节是这次形象决定的正式出处，同 [SPEC-021](021-voice.md#voice-relay-product-decision) 的做法。

§8 的 Flower 换成 studio 的 InHere 液态形象：圆形里的一团墨水，22 个状态，自带一个 agent，按系统状态自己挑状态、管过渡和停留。App 不画、不挑，只把状态交给它，再按它报回的状态用自己的文案写胶囊那一行。接法见 studio 仓库的 [NATIVE-INTEGRATION.md](https://github.com/inhere-ai/inhere-avatar-animation-studio/blob/main/avatar-system/NATIVE-INTEGRATION.md)，参考代码在同目录的 `native/`。

主人 12-09 在旁聊里定的四条：
1. **每个状态都发**，隐私灯也发。契约里还没有的（录音、转写、搜索、添加触发器、记下来），先由 App 从已有的信号推断，只给形象用；SPEC-030 的 D8 为这几样开一个例外（SPEC-030 D10）。同时请盒子端在契约里加 `task.kind`、录音对象和长任务标记（见下面「请盒子端加的」）。
2. **胶囊那一行留着**：App 按 `resident.avatar.*` 的键自己拼，能用现有的键就用现有的，每句都过 `Scripts/check-copy.py`。网页不收任何用户数据，数字由 App 自己填。
3. **写清楚系统怎么工作、一步步怎么接**：studio 的 NATIVE-INTEGRATION.md。每处形象仍是一个 `WKWebView`，原样跑 studio 的两个 JS。
4. **和 App 的状态一一对上**，缺的状态由 studio 补（下表）。

主人 12-10 从旁聊给的几种里选定：有事等你用骰子点（pending-b），夜里用躺下（night-a），连不上用呼唤（adrift-a），重新连上用找到（adrift-found），失败用瘫下（stumble-a），跳一下用跳起（hop-b），添加触发器用排序（schedule-a）。系统从 15 个状态变成 22 个：原来 15 个顺序不变，新的 7 个排在 16–22。同一天又把四个状态放慢：失败、跳一下、添加触发器和长任务（14），四个散开、收拢都更慢更软，失败、跳一下散开前、收拢后在点上多停一会儿，添加触发器、长任务散开后先停一下再动；跳得更低更慢，失败的一堆停半秒左右，添加触发器换 7 次、每次之后停一下，长任务出去 4 步、回来 4 步。长度：失败 4.794 秒、跳一下 3.525 秒、添加触发器一圈 11.685 秒、长任务一圈 11.00 秒。

- **状态**：参考代码在 studio 仓库，macOS 上真跑过；App 里还没动，先等文末「主人要定的」。
- **目标**：三处形象换成液态形象，跟着管家、任务、连接、录音变；移除 BotAvatarsKit。
- **验收**：inhereComponents 的形象页逐个状态看过（浅暗、中英、减弱动态）；inhereTest 里页头、助理页、侧栏看过；iOS 切走管家页、App 进后台时形象停下，回来接着走，停着时做完、失败的任务和跳一下都不补播，停着时盒子断开又连上也不播漂着、找到；任务做完先「完成」，约 4.1–4.7 秒（开了减弱动态约 3.5 秒）后换成剩下的状态给的那个；失败、跳一下正在播时做完的任务，等它播完才播「完成」，「完成」照样停满，失败、跳一下不再回来；断开超过 10 秒才「漂着」，连回来播「找到」。逐条见 studio 文档第 11 节。
- **来源**：`inhere-ai/inhere-avatar-animation-studio` 的 `avatar-system/states-runtime.js` 和 `liquid-avatar.js`，原样拷贝，不改一字；升级只整份替换，并改这里的提交和 SHA-256。
  - 现在是 `8803b11` 之上还没提交的改动（`feature/liquid-avatar-system`，还没合入 main），下面的 SHA-256 认的是这一版文件；合入后按 main 的提交 `<提交>` 重记。
  - `liquid-avatar.js`：`5ca8f45417dbfcb2484bc4e50d1408e438afba093d45eac6bd11f2840df1a2da`
  - `states-runtime.js`：`1fcd12f686db2f7961a655ffb4cf8839c3dd4f4ba8d435c9c3155f9a72453c73`
  - `avatar-system/states-runtime.js:7` 写明 Orb 状态的动作参照 thinking-orbs（MIT）：`AgentComputer/Resources/ThirdParty/` 加一份 `thinking-orbs-LICENSE.txt`，挨着 Lucide、SwiftTerm 的许可。
- **文件**（`AgentComputer/` 下只加这些）：
  - `AgentComputer/Resources/LiquidAvatar/`：上面两个 JS，加宿主页 `liquid-avatar-host.html`（由 studio 的 `avatar-system/native/host.html` 改来，是 App 自己的文件，App 可以改；改名是因为资源可能被拍平到包的根目录，名字要唯一）。找页面照 `AgentComputer/Services/Browser/Platform/BrowserWebKitBridge.swift:64–65`，先找子目录，再找根目录。
  - `AgentComputer/Shared/Components/LiquidAvatarView.swift`：studio 的 `avatar-system/native/LiquidAvatarView.swift` 并进 `AvatarStatus.swift`，文件头按 `DesignTokens.swift` 的格式改。状态的字段、22 个状态、任务种类、跳的种类都留着（这次全都要发）；表面可以只留 `app`。
  - `AgentComputer/Features/Workspace/InhereContractAssistantAvatar.swift`：放 studio 的 `avatar-system/native/AvatarLine.swift`（胶囊那一行怎么拼）和下面的映射。它的文件头写着形象只在这一处定（`InhereContractAssistantAvatar.swift:8`）。
  - `AgentComputer/Core/Strings+Resident.swift` 和 `AgentComputer/Resources/Localizable.xcstrings`：新键，见下面「文字」；补丁在 studio 的 `avatar-system/native/swift-repo/`。
  - `AgentComputer/Assets.xcassets/assistant-avatar.imageset/`：侧栏的静态图。待机的静止画面，20pt 的 1x、2x，浅、暗两种外观，共四张 PNG，按原样渲染，不当模板；目录格式照 `inhere-mark.imageset`，暗色外观照 `LaunchLogo.imageset` 的写法。
  - studio 的其他东西（演示页、研究、工具）不进 `AgentComputer/`，不然三个 App 都会带上。
- **放在哪**（取代 §8 的「放在哪」）：
  - 管家页页头 44pt：`app` 表面，一直动。
  - 右栏「助理」页 150pt：`app` 表面（或 `device`，主人定），只在这一页显示时动。
  - macOS 侧栏「个人助理」20pt：换成静态图 `assistant-avatar`，不再读状态，照旧 `.accessibilityHidden(true)`。每个网页视图各占一个网页进程（参考代码实测每个常驻 62,400–63,040 KB、物理占用 36–38 MB），这一行的文字已经写了在跑什么、在等什么。
  - iOS 标签栏照旧是 `inhere-mark` 静态图（`AgentComputer/Features/Navigation/TabBarView.swift:56`）。
  - 网页视图不接点按：点一下留在原生视图上。网页视图对辅助功能隐藏；包着它的表面视图是形象的辅助功能元素：标签 `Strings.Navigation.agent`，值是胶囊那一行（不含反应），同今天 `InhereContractAssistantAvatar.swift:50–52` 的做法。页头照旧合并子元素（:118）。

**和 App 状态的对应**（主人 12-09 定）

| App 现在的状态 | 形象 | 胶囊的键 |
|---|---|---|
| 待机「我在这儿，有事叫我」 | 02 待机 | `resident.avatar.idle`；开了仅本地时 `resident.avatar.localOnly`（新） |
| 管家在写回答（新的状态，契约当前动作第六条：写正文时没有当前动作） | 05 说话 | `resident.avatar.speaking`（新） |
| 管家在干活「正在埋头干活…」 | 07 干活 | `resident.avatar.working` |
| 盯着几个任务「正盯着 N 个任务」 | 11 几个任务；一个任务时按它的种类 | `resident.avatar.watching` |
| 长任务（盒子加的标记，方案 (a)） | 14 一块块拼好（cube） | `resident.avatar.longTask`（新） |
| 在听「竖起耳朵听着」 | 03 在听 | `resident.avatar.listening` |
| 等你点头「等你点个头」 | 09 等你确认 | `resident.avatar.waiting` |
| 反应「做完一个！」 | 08 完成 | `resident.reaction.taskDone` |
| 有事等你「有 N 件事等你」 | 16 有事等你（新） | `resident.avatar.pending` |
| 深夜待机「睡着了…」（23:00–06:59） | 17 夜里（新） | `resident.avatar.sleeping`（保留） |
| 「无法连接盒子」 | 18 漂着（新）；连回来播 19 找到（新），「又连上了！」 | `resident.avatar.offline`；`resident.reaction.reconnected` |
| 反应「有个任务失败了」 | 20 失败（新） | `resident.reaction.taskFailed` |
| 今天会跳的反应 | 21 跳一下（新） | 没有自己的一句，显示反应的话 |
| 管家在添加触发器 | 22 添加触发器（新）；14 改成长任务 | `resident.avatar.scheduling`（新） |
| 录音（macOS 听写） | 04 录音 | `resident.avatar.recording`（新），带时钟 |
| 转写（macOS 听写） | 13 转写 | `resident.avatar.transcribing`（新） |
| 管家在搜索 | 12 搜索 | `resident.avatar.searching`（新） |
| 管家在记东西 | 15 记下来 | `resident.avatar.remembering`（新） |
| 开机、关机 | 01、10 | `resident.avatar.on`、`resident.avatar.off`（新） |

**状态从哪来**（「临时」是契约补上之前由 App 推断的，SPEC-030 D8 的例外（D10）只管这几样）

| 形象收的 | App 里的来源（`407ea9b`） | 契约还是临时 |
|---|---|---|
| `power` | 这次运行第一次 `isOnline`（`InhereContractWorkspaceSource.swift:49`，在 `apply` 里设，:198–206）时开，换配对后再开一次；`needsUpdate`、`stopped` 时关。没配对、要重新配对时不显示形象 | App 按连接定 |
| `recording` | `VoiceController.shared.phase == .recording`（`AgentComputer/Services/Voice/VoiceController.swift:56`）；`.preparing` 不算 | 临时 |
| `conversation` | 说话：管家有一轮在跑、`controller.currentAction == nil`（第六条，`AgentComputer/Core/TaskTimeline.swift:826–829`），而且没有管家自己的、不是延后确认的待批；或者 macOS 朗读（`isReading`，`VoiceController.swift:32`）。在听：管家输入框有字（`isTyping`，挪到数据源上），同今天，管家自己的待批在、管家在跑时不算。说话优先。思考不发 | 契约（第六条）／App |
| `attention` | 没有 `taskID` 的待批，含延后确认的（`InhereContractWorkspaceSource.swift:265–267`） | 契约 |
| `tasks` | 管家在跑时只发管家自己那一条：当前动作是 search 类工具调用时 `search`，添加触发器、记东西的那段时间是 `schedule`、`remember`，别的时候 `act`。管家没在跑时，每个未归档、`working` 的任务一条 `act`（`InhereContractWorkspaceSource.swift:268–270`）。转写时前面加一条 `transcribe`。`long` 只等盒子的标记 | 契约对象，临时规则 |
| `offline`（隐私灯） | `box.networkMode == .viaComputer`（仅本地，`InhereContractSettingsModel.swift:196` 的 `isOnlyLocal`） | 契约 |
| `done()`、`failed()` | 通知器在直播中看到的完成、失败（`InhereContractTaskNotifier.swift:118`、:119），记成只增不减的次数 | 契约对象，App 规则 |
| `hop(kind)` | 收到、提醒、点形象的概况、管家回答完；「又连上了！」没漂过时也跳 | App |
| `pending` | `assistantStatus.needsOwner.count`（`InhereContractWorkspaceSource.swift:271–273`） | 契约 |
| `night` | `nightHours`（`InhereContractAssistantAvatar.swift:26`），设备时间，每分钟看一次 | App |
| `reach` | `connectionStatus == .unreachable`（`InhereContractWorkspaceSource.swift:688–702`）且形象开过机时 `lost`，到 `.online` 为止 | App 按连接定 |

**主人可以改的默认**（照建议先做；序号同 studio 文档里的 D1–D16，和 SPEC-030 的 D 编号无关）
1. 跳一下是一个一次性的状态，不叠在别的状态上。
2. 哪些反应跳：收到、提醒、点形象的概况、管家回答完（今天的 `pokeAll()`）。「做完一个！」播完成，不跳；「又连上了！」在漂着时播找到，断开不到 10 秒没漂过就跳一下。开了减弱动态不跳，同今天。
3. 一次性状态（完成、失败、找到、跳一下）播完再交给下面的状态；开关机、录音、对话、等你点头照样立刻打断。失败、找到、跳一下正在播时来了完成，等它播完再播完成，完成照样停满；一次性状态被这四样以外的状态换下去，就算播过了，不再回来。
4. 先后：关机 › 开机 › 录音 › 对话 › 等你点头 › 完成 › 失败 › 找到 › 跳一下 › 漂着 › 几个任务 › 一个任务（按种类，含长任务、添加触发器）› 有事等你 › 夜里 › 待机。今天的样子把「无法连接盒子」放最前（`InhereContractWorkspaceSource.swift:263`），这里等你点头和一次性状态排在漂着前面。
5. 失败、跳一下、找到算急的，立刻换；有事等你、夜里、漂着不急，要稳一会儿再换。
6. 漂着：连不上超过 10 秒（`.unreachable`，和提示条一样）才开始，而且只在这次运行里形象开过机之后；`.reconnecting`、`.syncing` 不变；回到 `.online` 播找到；找到时又断开，回到漂着。第一次连上之前形象一直关着，提示条和侧栏说明原因。
7. 06 思考不发。以后要发，来源是第六条的 `thinking`；发之前不加键。
8. 管家在跑时，`tasks` 只发管家自己那一条，盒子任务等它停了再发，同今天「干活」压过「盯着」（选项 B）。
9. 有事等你：画面最多 5 个点，文字写真实的数；数只在这个状态开始时或两圈之间才变。
10. 14 的文字是「正在一步步做 / Working step by step」；盒子加标记之前不发 14，不靠 App 猜。
11. 隐私灯是仅本地（`box.networkMode == .viaComputer`），只换待机那一句：「仅本地 · 不会发给云端模型」。可选：盒子级的本地模型（`privacyMode == .noCloud`），用 `resident.avatar.localModel`。
12. 胶囊不写任务标题，只写数，同今天；带标题的键可选。
13. App 已有的文案优先，别的状态用新键；studio 的 `CAPTIONS` 改成同样的话。
14. 添加触发器、记下来：管家建的触发器或记忆在直播中到达起，到这一轮结束，至少 7 秒。
15. 等你点头：管家自己的待批，延后确认的也算，同今天。
16. 录音：`VoiceController.phase == .recording`，`.preparing` 不算；时钟用 App 自己在变成 `.recording` 时记的时间。

**App 里的接法**（一步步的做法和示意代码在 studio 文档第 3 节）

- `InhereContractWorkspaceSource.swift`：
  - `assistantMood`（:260–275）换成形象要的 `Status`（新名字，`assistantStatus` 已被占用，:416）；
  - `Snapshot`（:96–112）加 `isUnreachable`，在 `read()` 里读；`apply(_:)`（:185–213）里记「形象开着」「盒子丢了」两个可观察的标记，换配对时清掉（:186–192）；
  - `stewardModel` 是 `@ObservationIgnored`（:79）：加一个可观察的版本号，`stewardConversation()`（:301–308）建好模型时加一；
  - 加可观察的 `stewardIsTyping`、完成次数、失败次数、添加触发器／记下来的那段时间。
- `InhereContractTaskNotifier.swift`：`react(to:)`（:170–178）里 `.taskDone`（:173）、`.taskFailed`（:174）各给次数加一；快照里加管家建的触发器和记忆，直播中新出现时开那段时间；:108 显示「又连上了！」时，没漂过就跳一下。
- `InhereContractAssistantReactions.swift`：删 `import BotAvatarsKit`（:11）、`looksAtInbox`（:80）；`present`（:101–115）里 :104 的 `pokeAll()` 换成记一次跳（只增的次数和最近的种类），仍然只在没开减弱动态时记。
- `VoiceController.swift`：变成 `.recording`（:56）时记下开始时间。
- `InhereContractStewardPage.swift`：删 `import BotAvatarsKit`（:12）、看「待你处理」（:119–130）、跟鼠标（:140–149）；回答完跳一下（:131–134）改成记一次 `replied`；:152–160 的打字覆盖去掉，打字经 `stewardIsTyping` 交给形象；`lookAtDraft`（:162–173）只记打字；:84 传给页头、:176 传给状态面板的 `mood` 换成状态。
- `InhereContractAssistantAvatar.swift`：`Mood`（:15–23）、`BotAvatar` 和它的 `.id`（:43–47）、`#1FCC6A`（:55）、睡觉的样子（:57–64）、`showsMouth`（:95）、整个 `Mood.label` 扩展（:123–143）删掉，`nightHours`（:26）留着；页头的 `number`（:80–91）改从事实取：盯任务时是任务数，有事等你时是等你的数；胶囊照旧 `reaction?.text ?? 那一行`（:98）。
- `InhereContractAssistantStatusPanel.swift`：`var mood`（:22）和它那一行（:104）换成状态和 `AvatarLine` 拼的那一行；150pt 形象的控制器放在面板的 `@State` 里。
- `ProjectWorkspaceView.swift:545–547`：换成 `assistant-avatar` 静态图。
- 删 `ThirdParty/BotAvatarsKit/`，在 Xcode 的 Package Dependencies 里去掉包（不手改 `project.pbxproj`）。
- 不给这些视图加 `.id`：每换一次 id 就是一个新的网页视图。

- **文字**：新加十个键（中英都有，英文的数字用复数变体），补丁在 studio 的 `avatar-system/native/swift-repo/`：
  - `resident.avatar.on` 你好，我来了 / Hello, I’m here；`resident.avatar.off` 再见 / Goodbye；
  - `resident.avatar.localOnly` 仅本地 · 不会发给云端模型 / Only Local · nothing is sent to cloud models；
  - `resident.avatar.recording` 正在录音 {时钟} / Recording {时钟}，时钟按 App 语言的时长格式（`SPEC/012-localization.md:64`）；
  - `resident.avatar.speaking` 正在回答… / Answering…；`resident.avatar.searching` 正在搜索 / Searching；
  - `resident.avatar.transcribing` 正在转写… / Transcribing…；`resident.avatar.longTask` 正在一步步做 / Working step by step；
  - `resident.avatar.remembering` 正在记下来 / Remembering；`resident.avatar.scheduling` 正在添加触发器 / Adding a trigger。
  - 其余沿用现有的键；`resident.avatar.sleeping` 留着给夜里用。反应照旧：原生文字在胶囊里停 4 秒，打字时不显示。
  - studio 原来的「在这儿呢，有事叫我～」「再见～」过不了 check-copy（`Scripts/check-copy.py:20` 的 `～|zZ`），已改成上面的话。
- **颜色**：墨色、底色是新的 DT 令牌（浅、暗各一，先取 studio 的默认：浅色墨 `#1A1A1A`、底 `#FFFFFF`，暗色反过来），由 DT 里挨着 `CSSFont` 的 `CSSColor` 转成 CSS 颜色字符串交给网页；换外观调 `look(ink:paper:)`，同一个视图、同一个网页进程。形象里的 Lime、Lilac 光和隐私灯的样子是素材的一部分，在 studio 的着色器里，不算 App 写死的颜色（ADR-131）。
- **透明**：不用私有的 `drawsBackground`。macOS 上网页视图不透明，网页自己涂底色，App 用 `clipShape(Circle())` 裁圆；iOS 用公开的 `isOpaque = false`。
- **安全**（都要有，参考代码已有）：不存数据的网站数据存储；第一次加载前装好拦下全部网络加载的内容规则；导航只放行第一次加载宿主页；拒绝摄像头和麦克风，不调 `createMic`（设备音频归 `VoiceController`）；关掉链接预览；只在 DEBUG 下可检查；网页里没有用户数据，只有种类、开关和数；命令是固定的几条，参数走 JSON；消息处理弱引用宿主，并核对来源框架和消息形状。
- **停和走**：每处形象的网页视图跟它的 SwiftUI 视图同生共死。视图消失、iOS 管家页被切走（`setDisplayed(false)`）、`scenePhase` 不是 active、macOS App 隐藏时停下；回来时接着走，并重发全部状态。停着时来的完成、失败、跳一下都丢掉，回来也不补播；停着时网页留着停下那一刻的连接情况（`reach`），盒子断开又连上不播漂着和找到，漂着时停下、停着时连回来的，回来时播找到。同一次调用里关机和完成、失败、跳一下一起来时，宿主页先关机，那几样丢掉。网页进程没了就重新加载，按当前状态启动，一分钟最多三次。
- **减弱动态**：用静止模式：不播动作，不跳，每个状态一张静止画面，状态和文字照常变（同 `AppStateMotion` 的做法）。各状态取第几秒的画面（宿主页的 `POSE`；新的 7 个和长任务 14 是 studio 把每张画面和其他 21 张比过后挑的：有事等你 3、夜里 16.2、漂着 6、找到 1.7、失败 3.3、跳一下 1.65、添加触发器 5.3、长任务 6.3 秒，后四个按放慢以后的动作重挑过）要设计看一眼。
- **Flower 的行为**：夜里睡觉 → 夜里；跳一下 → 跳一下；等你点头时带嘴的脸 → 等你确认；干活时的光带 → 干活、搜索、添加触发器、记下来；没连上时睡觉 → 漂着。转头看输入框、看「待你处理」、跟着鼠标看都删掉。
- **请盒子端加的**（走契约仓库的改动流程，草稿是 studio 的 `CONTRACT-REQUEST.md`）：`task.kind`（act、search、transcribe、schedule、remember）、录音对象（会议、备忘，带已录时长）、长任务标记。哪一项进了契约，App 就改成读契约，同一次改动里删掉那一项的推断。
- **文档**：§8 加「已被取代」（见下）；PD-108 改一句；SPEC-030 加 D10 和一条当前迭代；ADR-131；AGENTS.md 红线 8 和 CLAUDE.md 第 7 行、约束 9 一起改白名单，两边 SPEC-030 D8 的复述旁加例外；SPEC-002 加两行：令牌（墨色、底色、`CSSColor`）和 inhereComponents 的形象演示页。
- **测试**（合并时或主人要求时才跑）：映射和 `AvatarLine` 的单元测试放 task 类（`inhereUnitTests/Task/`）；改了 Strings 跑 `make validate-catalog` 和 platform 类。手动验收用 inhereComponents 的形象页（不用盒子：两种尺寸加侧栏静态图、浅暗、中英、减弱动态，按钮切到各个状态、完成、失败、跳一下）和 inhereTest。不做像素对比测试。
- **验证**：参考代码在 macOS 上用这一轮 22 个状态的文件（四个状态放慢以后）真跑过：主检查 68 项，2 遍全过（上一轮的 63 项加停着时留住 `reach` 的 5 项）；新状态和新调用 51 项，2 遍全过；加固 13 项，1 遍全过；22 张静止画面两两不同。全程接着电源。建网页视图后 0.27–0.31 秒就绪；开机后 7.85–7.86 秒到待机，有事等你或有任务时 7.68–7.70 秒直接到；急的变化 5.6–8.1 毫秒到，要等的 0.19–0.27 秒；还有一个任务时完成后 4.53–4.54 秒回到干活，最后一个做完 4.16–4.17 秒后回到待机；失败 5.45–5.46 秒后、跳一下 4.08–4.09 秒后回到干活，找到 3.71–3.72 秒后回到夜里；`reach` 设成连不上后 0.21–0.27 秒漂着，找到时又断开 0.23–0.27 秒后回到漂着；关机和完成、失败、跳一下在同一次调用里来时 6.3 毫秒关机，那三样都不播；静止模式 1 秒内 0 像素变化，状态照样变，不跳；停下后急的变化照到，要等的在恢复后 0.81–0.82 秒到；停着时来的完成、失败、跳一下回来都不补播；停着时盒子断开又连上，停着时和恢复后都不播漂着、找到；漂着时停下、停着时连回来的，恢复时立刻播找到（5.4–12.2 毫秒），3.72 秒后回到待机；网页进程被杀后 0.20 秒恢复，从当前状态起；换暗色不重建；装了内容规则页面连不到本机端口（每次 0 次连接；不装的对照有 4 次）；重新加载和跳到别的文件都被拦。这之后评审又修了几处（上面的 SHA-256 认的是修好后的文件），主检查、新状态和新调用、加固、静止画面用修好后的文件又各跑了一遍，都全过，22 张静止画面和修之前逐字节相同。上一轮跑的时候找出并修好了参考代码的一处回退：页面起来之前留下的完成、失败、跳一下，被 SwiftUI 第一次的 `run(false)` 丢掉了。圆形裁剪用 `cacheDisplay` 看过四角透明，没用窗口截屏核对。三个 Swift 文件类型检查都是 0 错误、0 警告：iOS 17、macOS 14、visionOS 26，Swift 5 主 actor 默认隔离和 Swift 6 各一遍，另加 App 的 upcoming features 和 DEBUG 三遍。iOS、visionOS 没跑过。文案用 check-copy 规则的一份原样拷贝查过（打了补丁的目录 0 处问题），App 自己的检查没跑。App 里还没放，没编译；客户端测试未运行。

**主人要定的**（括号里是建议）
1. 批准引入 studio 的两个 JS（原样、不改一字），加 App 自己的宿主页 `liquid-avatar-host.html`，AGENTS.md:42、CLAUDE.md:7 和 :98 一起改白名单（批准）。
2. SPEC-030 D8 加例外 D10：形象的临时信号（批准，主人 12-09 已口头定，落到文档上）。
3. 改 PD-108 的第一条（§11）：「形象是客户端里的 Flower」（改成「形象是 InHere 液态形象」）。
4. 上面 16 条默认，逐条照做还是改。
5. 打字时的在听压不压过等你点头和管家在跑（建议同今天：不压过；形象里对话排在等你点头和任务前面，所以 App 自己挡一下）。
6. 第一次连上之前形象是关着的，胶囊照形象会写「再见」，不合适（建议：第一次连上之前照今天写「无法连接盒子」；版本对不上、出错停下时照形象写「再见」）。
7. 助理页 150pt 用 `app` 还是 `device` 表面（`app`，和页头一样）。
8. 侧栏 20pt：静态图，还是再开一个 `icon` 网页视图（静态图，浅、暗各一，从 studio 导出一次）。
9. macOS 页头跟着鼠标侧倾：`lean(toward:)`，转发现有的悬停（v1 不做）。
10. 减弱动态时各状态的静止画面（设计看过再定；studio 另提一个正式的「静止」调用，顺带把光的相位定住）。
11. 加固：脚本放进单独的 content world，关掉网页自己的 JavaScript（v1 不用）。
12. `thinking-orbs-LICENSE.txt` 的文字（上游的 MIT 原文，放在 `AgentComputer/Resources/ThirdParty/`）。
13. 墨色、底色令牌的值（studio 的默认）。
14. 形象停着时做完、失败的任务和跳一下（不补播：只挪起点）；停着时盒子断开又连上（不播漂着、找到；漂着时停下、停着时连回来的，回来时播找到）。
15. 只有一个盒子任务时，胶囊照今天写「正盯着 1 个任务」，不写标题（照写）。
16. 夜里按设备的时间，同今天；盒子有自己的时区（`AgentComputer/Domain/Contract/Objects/ContractBox.swift:15`）（用设备的）。

- **下一步**：主人定上面 16 条 → studio 合入 main，重记提交和 SHA-256 → 把请求发给盒子端 → 从 `feature/0.0.3/all` 开 `feature/0.0.3/liquid_avatar`，照 studio 文档第 3 节改。

---

**§8 的标注**：在「### 8. 助理的形象：Bot avatars 的 Flower（2026-12-07）」（:132）标题下第一行加：

> **已被 [§29](#liquid-avatar-20261209) 取代（2026-12-09）**：形象换成 InHere 液态形象，BotAvatarsKit 移除。下面是 Flower 当时的记录。

**PD-108**（:182）：把「形象是客户端里的 Flower」换成「形象是 InHere 液态形象（§29）」，名字那半句不变。
