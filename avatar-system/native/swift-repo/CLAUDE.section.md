<!-- 贴进 AgentComputer-SwiftUI 的 CLAUDE.md，和 AGENTS.section.md 同一次提交，两边说的是同一件事。
     主人批准引入（白名单）和 SPEC-030 D10 之后再贴；<提交> 换成 studio main 上的提交，<日期> 换成批准的日子。 -->

## 第 7 行（概述）

把「以及本地放置的 BotAvatarsKit（个人助理形象，MIT），均已获批。」换成：

> 以及 studio 的 InHere 液态形象（个人助理形象；两个 JS 原样放在 `AgentComputer/Resources/LiquidAvatar/`，由系统 WebKit 运行），均已获批。

## SPEC-030 D8 的例外（CLAUDE.md:18）

在「**契约里没有的功能不做、不留隐藏入口**（SPEC-030 D8）。」后面接一句，和 AGENTS.md:22 一样：

> 唯一的例外是个人助理形象的临时信号（SPEC-030 D10，主人 2026-12-09 定）：契约还没有 `task.kind`、录音对象和长任务标记时，App 从已有信号推断录音、转写、搜索、添加触发器、记下来这几个状态，只给形象和它的胶囊用；契约补上哪一项，就在同一次改动里删掉那一项的推断。

## 约束 9（CLAUDE.md:98，第三方依赖白名单）

把 BotAvatarsKit 那一句（「……的 BotAvatarsKit（MIT，个人助理的形象；……用户 2026-12-07 批准）。」）换成：

> InHere 液态形象（`inhere-ai/inhere-avatar-animation-studio` 的 `avatar-system/states-runtime.js` 与 `liquid-avatar.js`，个人助理的形象；这两个 JS 按 studio main 提交 `<提交>` 原样放进 `AgentComputer/Resources/LiquidAvatar/`，不改一字，升级只整份替换并同步 SPEC-031 §29 记的提交与 SHA-256；同目录的宿主页 `liquid-avatar-host.html` 是 App 自己的文件，由 studio 的 `avatar-system/native/host.html` 改来，App 可以改；由系统 WebKit 运行，每处形象一个 `WKWebView`（`AgentComputer/Shared/Components/LiquidAvatarView.swift`），不是 Swift 包；网页只收状态的种类、开关和数，不传用户数据，内容规则拦下全部网络加载；Orb 状态的动作参照 thinking-orbs（MIT，许可见 `AgentComputer/Resources/ThirdParty/thinking-orbs-LICENSE.txt`）；用户 <日期> 批准）。

句末「新增依赖必须先征得用户同意，并同步更新本条与 AGENTS.md。」不变。

## 第 9 行（部署目标）：已经和工程对不上（可选，另起一次改，主人定）

工程只编 iOS 和 macOS：`SUPPORTED_PLATFORMS = "iphoneos iphonesimulator macosx"`（`AgentComputer.xcodeproj/project.pbxproj:476`），`TARGETED_DEVICE_FAMILY = "1,2"`（:484），只剩工程级的 `XROS_DEPLOYMENT_TARGET = 26.5`（:590）。第 9 行还写着 visionOS 26.5 和 `1,2,7`，第 7 行和 AGENTS.md:7 也写「iOS / macOS / visionOS」。和形象无关，建议改成：

> - 部署目标：iOS 17.0 / macOS 14.0（以 `project.pbxproj` 为准），`TARGETED_DEVICE_FAMILY = 1,2`

形象的参考代码在 visionOS 上也能通过类型检查（走 `UIViewRepresentable` 那一支），所以这一处改不改都不影响形象。
