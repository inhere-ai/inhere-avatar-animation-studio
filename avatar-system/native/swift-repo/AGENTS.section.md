<!-- 贴进 AgentComputer-SwiftUI 的 AGENTS.md，和 CLAUDE.section.md 同一次提交，两边说的是同一件事。
     主人批准引入（白名单）和 SPEC-030 D10 之后再贴；<提交> 换成 studio main 上的提交，<日期> 换成批准的日子。 -->

## 红线 8（AGENTS.md:42）

把末尾 BotAvatarsKit 那一句（「……的 BotAvatarsKit（MIT，个人助理的形象；……用户 2026-12-07 批准）。」）换成：

> InHere 液态形象（`inhere-ai/inhere-avatar-animation-studio` 的 `avatar-system/states-runtime.js` 与 `liquid-avatar.js`，个人助理的形象；这两个 JS 按 studio main 提交 `<提交>` 原样放进 `AgentComputer/Resources/LiquidAvatar/`，不改一字，升级只整份替换并同步 SPEC-031 §29 记的提交与 SHA-256；同目录的宿主页 `liquid-avatar-host.html` 是 App 自己的文件，由 studio 的 `avatar-system/native/host.html` 改来，App 可以改；由系统 WebKit 运行，每处形象一个 `WKWebView`（`AgentComputer/Shared/Components/LiquidAvatarView.swift`），不是 Swift 包；网页只收状态的种类、开关和数，不传用户数据，内容规则拦下全部网络加载；Orb 状态的动作参照 thinking-orbs（MIT，许可见 `AgentComputer/Resources/ThirdParty/thinking-orbs-LICENSE.txt`）；用户 <日期> 批准）。

句末「新增依赖必须先征得用户同意，并同步 CLAUDE.md 红线 9。」不变。

## SPEC-030 D8 的例外（AGENTS.md:22）

在「**契约里没有的功能不做、不留隐藏入口**（SPEC-030 D8）。」后面接一句：

> 唯一的例外是个人助理形象的临时信号（SPEC-030 D10，主人 2026-12-09 定）：契约还没有 `task.kind`、录音对象和长任务标记时，App 从已有信号推断录音、转写、搜索、添加触发器、记下来这几个状态，只给形象和它的胶囊用；契约补上哪一项，就在同一次改动里删掉那一项的推断。

## 第 7 行和第 56 行（可选，另起一次改，主人定）

- AGENTS.md:7 和 CLAUDE.md:7 都写「SwiftUI 多平台应用（iOS / macOS / visionOS）」，工程现在只编 iOS 和 macOS（见 CLAUDE.section.md 末节）。要改就两边一起改成「（iOS / macOS）」。和形象无关。
- AGENTS.md:56 的分支规则还写着当前迭代是 `0.0.2`，集成分支已经是 `feature/0.0.3/all`。和形象无关。
