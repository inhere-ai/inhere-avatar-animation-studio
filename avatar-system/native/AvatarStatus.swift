// AvatarStatus.swift
//
// The values that cross the bridge to native/host.html: the status the agent turns into a state, the
// twenty-two states, the task kinds, the hop kinds and the surfaces (avatar-system/README.md, "The agent: status
// in, state out" and "Views"; liquid-avatar.js createAgent and SURFACES). Kinds, flags and counts only: no
// labels, so no user data reaches the page. A host keeps only the fields it drives (NATIVE-INTEGRATION.md,
// "The status").

import Foundation

/// The system's status, as `agent.update` takes it. It always encodes every field (null, false, 0 or [] where
/// one is clear), so applying it replaces the whole status: the agent merges what it is sent, and a field left
/// out would keep its last value.
nonisolated struct AvatarStatus: Equatable, Sendable, Encodable {
    /// Off shows Turn off and then nothing; off to on plays Turn on (7.68 s) before any other state.
    var power: AvatarPower = .on
    /// A recording runs (it outranks the conversation, so anyone near can see it).
    var recording = false
    var conversation: AvatarConversation?
    /// Something needs the owner's OK.
    var attention = false
    /// One entry per task in progress: one gives that kind's state, two or more give orb-working.
    var tasks: [AvatarTaskKind] = []
    /// The privacy light: the internet is cut off to keep data private (the light changes, the state does not).
    /// Not "can't reach the box": that is `reach`.
    var offline = false
    /// Things waiting on the owner: Pending, one pip for each up to five (more show five). 0 clears it.
    var pending = 0
    /// Night hours: Night shows where Idle would.
    var night = false
    /// `.lost`: the box can't be reached (Adrift). Lost, then nil again while on, plays Found once.
    var reach: AvatarReach?

    private enum Key: String, CodingKey { case power, recording, conversation, attention, tasks, offline, pending, night, reach }
    private enum TaskKey: String, CodingKey { case kind }

    func encode(to encoder: any Encoder) throws {
        var c = encoder.container(keyedBy: Key.self)
        try c.encode(power, forKey: .power)
        try c.encode(recording, forKey: .recording)
        try c.encode(conversation, forKey: .conversation)            // null when there is none
        if attention { _ = c.nestedContainer(keyedBy: Key.self, forKey: .attention) } else { try c.encodeNil(forKey: .attention) }   // {} or null
        var list = c.nestedUnkeyedContainer(forKey: .tasks)
        for kind in tasks {
            var task = list.nestedContainer(keyedBy: TaskKey.self)
            try task.encode(kind, forKey: .kind)
        }
        try c.encode(offline, forKey: .offline)
        try c.encode(max(0, pending), forKey: .pending)
        try c.encode(night, forKey: .night)
        try c.encode(reach, forKey: .reach)                          // "lost" or null
    }
}

nonisolated enum AvatarPower: String, Sendable, Encodable {
    case on, off
}

/// Where a conversation with the owner stands.
nonisolated enum AvatarConversation: String, Sendable, Encodable {
    case listening, thinking, speaking
}

/// What a task is doing: act is Working; the others have states of their own (search orb-searching, transcribe
/// orb-listening, schedule Scheduling, remember orb-weaving, long, a long-horizon task, orb-solving).
nonisolated enum AvatarTaskKind: String, Sendable, Encodable, CaseIterable {
    case act, search, transcribe, schedule, remember, long
}

/// Whether the box can be reached. There is one value: lost.
nonisolated enum AvatarReach: String, Sendable, Encodable {
    case lost
}

/// What set off a Hop: the app's jumping reactions (Got it!, Ding!, the day's summary, Back online! after a
/// short drop) and the end of a steward run. The page plays Hop for any of them and never shows the kind.
nonisolated enum AvatarHopKind: String, Sendable, Encodable, CaseIterable {
    case acknowledged, reminder, summary, reconnected, replied
}

/// The twenty-two states, in the system's order (01-22). Each stands for exactly one status of the system; the
/// page reports the one the agent announces, and the one its line speaks for.
nonisolated enum AvatarState: String, Sendable, CaseIterable {
    case on, idle, listening, recording, speaking, thinking, working, complete, attention, off
    case orbWorking = "orb-working", orbSearching = "orb-searching", orbListening = "orb-listening"
    case orbSolving = "orb-solving", orbWeaving = "orb-weaving"
    case pending, night, adrift, found, stumble, hop, scheduling
}

/// Where the avatar is drawn: device (the round screen), app (the companion, whose ink can lean toward a
/// point), voice, icon (no trims, for small sizes), chip (the bare ink, no paper).
nonisolated enum AvatarSurface: String, Sendable, CaseIterable {
    case device, app, voice, icon, chip
}
