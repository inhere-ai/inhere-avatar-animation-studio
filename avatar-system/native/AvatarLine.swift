// AvatarLine.swift
//
// The chip's line, composed natively (owner decision 2, keep the captions): one Strings key for the state the
// agent's line speaks for (LiquidAvatarController.lineState), filled with the app's own counts and clock. The
// page gets none of it: it reports a state id ('line' in native/host.html), and the counts and the clock stay in
// the app. The words are the app's and pass its copy check (Scripts/check-copy.py). The new keys are in
// swift-repo/Strings+Resident.swift.patch and swift-repo/Localizable.xcstrings.patch. No titles: the chip shows
// counts only (D12). In a surface, for example:
//
//     @State private var lineState: AvatarState?        // Hop has no line: the one before it stays
//     .onChange(of: avatar.lineState, initial: true) { _, new in if let new, new != .hop { lineState = new } }
//     let line = reaction?.text ?? lineState.flatMap { AvatarLine.line($0, facts, locale: locale) }

import Foundation

nonisolated enum AvatarLine {
    /// What the line needs that the page never gets: counts, flags and the recording's time.
    nonisolated struct Facts: Equatable, Sendable {
        /// Box tasks at work (working, not archived): the N of "Keeping an eye on N tasks".
        var runningTasks = 0
        /// The steward's run is in progress (the app then sends only the steward's own entry as `tasks`, D8).
        var stewardRunning = false
        /// Things waiting on the owner: the real N, past the picture's five pips (D9).
        var pending = 0
        /// What the app sends as `night`.
        var night = false
        /// What the app sends as `offline`, the privacy light: Only Local's words replace Idle's (D11).
        var privacyLight = false
        /// How long the recording has run, from the app's own stamp (D16).
        var elapsed: TimeInterval = 0
    }

    /// liquid-avatar.js clockText: whole seconds (a hair over, so 59.9999995 s is 01:00); mm:ss under an hour,
    /// h:mm:ss from an hour. Foundation's duration style in the App's locale (SPEC/012-localization.md:64).
    static func clock(_ seconds: TimeInterval, locale: Locale) -> String {
        let s = seconds.isFinite ? max(0, Int((seconds + 1e-6).rounded(.down))) : 0
        let style: Duration.TimeFormatStyle = s >= 3600
            ? .time(pattern: .hourMinuteSecond(padHourToLength: 1))
            : .time(pattern: .minuteSecond(padMinuteToLength: 2))
        return Duration.seconds(s).formatted(style.locale(locale))
    }

    /// The line for the state the agent's line speaks for. Nil for Hop, which has no line of its own: the chip
    /// keeps the line it had, and the reaction's own text shows over it anyway. The counts are the app's live
    /// ones, so while the agent holds a change back (its debounce and minDwell, 0.25 and 0.8 s) a count can be
    /// ahead of the picture; where it is 0 already, the line is the one the agent is about to show.
    static func line(_ state: AvatarState, _ x: Facts, locale: Locale) -> LocalizedStringResource? {
        typealias S = Strings.Resident
        switch state {
        case .on: return S.avatarOn
        case .idle: return x.privacyLight ? S.avatarLocalOnly : S.avatarIdle
        case .listening: return S.avatarListening
        case .recording: return S.avatarRecording(clock(x.elapsed, locale: locale))
        case .speaking: return S.avatarSpeaking
        // Not sent in v1 (D7). Were it shown, it is a moment of the steward's run, and keeps the run's line.
        case .thinking: return S.avatarWorking
        case .working, .orbWorking: return busy(x)
        case .complete: return S.reactionTaskDone
        case .attention: return S.avatarWaiting
        case .off: return S.avatarOff
        case .orbSearching: return S.avatarSearching
        case .orbListening: return S.avatarTranscribing
        case .orbSolving: return S.avatarLongTask
        case .orbWeaving: return S.avatarRemembering
        case .pending: return x.pending > 0 ? S.avatarPending(x.pending) : atRest(x)
        case .night: return S.avatarSleeping
        case .adrift: return S.avatarOffline
        case .found: return S.reactionReconnected
        case .stumble: return S.reactionTaskFailed
        case .hop: return nil
        case .scheduling: return S.avatarScheduling
        }
    }

    /// Working and Several tasks say what the app says today (the app's assistantMood,
    /// AgentComputer/Services/Contract/InhereContractWorkspaceSource.swift:262-275): the steward's run "On it…" before
    /// the box tasks "Keeping an eye on N tasks", one task included. So one box task with no steward run (07) keeps
    /// today's "Keeping an eye on 1 task" (正盯着 1 个任务): the owner's binding decision 4, match the app's statuses
    /// exactly (NATIVE-INTEGRATION.md §1.1; the default of Q3 in §12.1). The studio's demo says "On it…"
    /// (正在埋头干活…) for one act task, as it cannot tell the steward's run from a box task. With neither, the state
    /// is about to change: the line below them.
    private static func busy(_ x: Facts) -> LocalizedStringResource {
        typealias S = Strings.Resident
        if x.stewardRunning { return S.avatarWorking }
        if x.runningTasks > 0 { return S.avatarWatching(x.runningTasks) }
        return atRest(x)
    }

    /// The line below the tasks, in the agent's order (D4): Pending, then Night, then Idle.
    private static func atRest(_ x: Facts) -> LocalizedStringResource {
        typealias S = Strings.Resident
        if x.pending > 0 { return S.avatarPending(x.pending) }
        if x.night { return S.avatarSleeping }
        return x.privacyLight ? S.avatarLocalOnly : S.avatarIdle
    }
}
