<!-- 贴进 AgentComputer-SwiftUI 的 SPEC/030-inhere-contracts-integration.md，两处：
     1. §5「已定和待定的事」的表格（:213–220）：在 D9 那一行（:220）后面加 D10。D4～D6 在「仍待定」那张表里，D10 是下一个空号。
     2. 「## 当前迭代」（:361）下面加一条，放在第一条（:363 的锚点）前面，格式照那几条：锚点、「### 日期 · 标题」、几条要点、最后一条「验证」。
     和 SPEC-031 §29、ADR-131、AGENTS.md:22、CLAUDE.md:18 的例外同一次提交。主人批准后再贴；批准的日子不是 12-09 就改掉日期。 -->

## 1. §5 表格的新一行（:220 之后）

| D10 | 个人助理形象的临时信号（主人 2026-12-09 定，D8 的例外） | **只给形象用的临时信号可以先做**：契约还没有 `task.kind`、录音对象和长任务标记时，App 从已有信号推断录音（`VoiceController` 在录音）、转写（在转写）、搜索（管家的当前动作是 search 类工具调用）、添加触发器和记下来（管家建的触发器、记忆在直播中到达），只用来选形象的状态和胶囊那一行，别的功能、入口、页面都不许用。契约补上哪一项，就在同一次改动里改读契约、删掉那一项的推断。长任务没有推断，等契约的标记。已请盒子端加这三样，见 [SPEC-031 §29](031-personal-assistant.md#liquid-avatar-20261209)。其余照 D8 |

## 2. 「当前迭代」的新一条

<a id="avatar-interim-signals-20261209"></a>
### 2026-12-09 · 个人助理形象的临时信号（D8 的例外，D10）

- 主人 12-09 定：个人助理的形象换成 InHere 液态形象以后，每个状态都发，契约里还没有的先由 App 推断；D8 为此开一个例外（§5 的 D10），只管形象的这几样信号。决定的正式出处是 [SPEC-031 §29](031-personal-assistant.md#liquid-avatar-20261209)。
- 推断的几样（都在 `407ea9b` 上核对过）：
  - 录音：`VoiceController.shared.phase == .recording`（`AgentComputer/Services/Voice/VoiceController.swift:56`），只有 macOS 的听写；时钟用 App 变成录音时自己记的时间。
  - 转写：`VoiceController.shared.phase == .transcribing`（`VoiceController.swift:66`）。
  - 搜索：管家在跑、当前动作是 `tool_call` 且种类是 `search`（`AgentComputer/Core/TaskTimeline.swift:816–821`）。
  - 添加触发器：管家建的触发器（`origin.via == .steward`，`AgentComputer/Domain/Contract/ContractCommon.swift:204–206`）在直播中到达，到这一轮结束，至少 7 秒；追平补回来的不算。
  - 记下来：管家记的记忆（`source.by?.known == .steward`，`AgentComputer/Domain/Contract/Objects/ContractMemory.swift:59–66`；`by` 是 `OpenValue<KnownBy>`，取 `known`，`AgentComputer/Domain/Contract/ContractCoding.swift:98`）在直播中到达，同上。
- 不在例外里的：形象读的别的东西本来就在契约里（审批、任务、触发器、记忆、盒子的上网方式、当前动作），或者是 App 自己的状态（连接、打字、时钟、反应），不算契约外的功能。长任务（形象的 14）没有推断，等契约的标记。
- 先例：语音按 D8 删过（D-9，:235），后来按主人的决定恢复，记在 [SPEC-021](021-voice.md#voice-relay-product-decision) 和 ADR-128。但语音先进了契约（`voice_stt`、`voice_tts`），形象的这几样留在 App 里，所以要写明例外，而不是照语音的先例。
- 请盒子端加的三样：`task.kind`（act、search、transcribe、schedule、remember）、录音对象（会议、备忘，带已录时长）、长任务标记。走契约仓库的改动流程（SPEC-021 :24 链到的那份）。哪一项进了契约，App 就改读契约，同一次改动里删掉那一项的推断。
- 验证：只改文档，没有代码改动；测试未运行。
