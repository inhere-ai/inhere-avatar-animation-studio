// LiquidAvatarView.swift
//
// The InHere liquid avatar in a web view, for SwiftUI on iOS 17, iPadOS 17, visionOS and macOS 14 and later.
// One controller owns one WKWebView that runs native/host.html, which loads states-runtime.js and
// liquid-avatar.js (copied unchanged from avatar-system/) from its own folder. The page keeps the agent; the
// host sends the full status (AvatarStatus.swift) and writes its own words for the state the agent's line speaks
// for, which the page reports (AvatarLine.swift). NATIVE-INTEGRATION.md has the whole story.
//
//     @State private var avatar = LiquidAvatarController(page: url, surface: .app, ink: ink, paper: paper, status: status)
//     LiquidAvatarView(controller: avatar).frame(width: 44, height: 44)
//     avatar.apply(status)                      // whenever the status changes
//     avatar.apply(status, done: 1)             // a task finished: Complete, then the new status, in one frame
//     avatar.apply(status, failed: 1)           // a task failed: Stumble
//     avatar.apply(status, hop: .acknowledged)  // a reaction that jumps: Hop (the page drops it while still)
//     avatar.state, avatar.lineState            // the state the page reports, and the one its line speaks for

import SwiftUI
import WebKit

/// Owns the web view, sends the status, and reports the state. Commands sent before the page is up are kept
/// (the latest status, colours and modes, and the one-shots: the finished and failed counts and the latest hop)
/// and go with the boot, the one-shots only if the avatar runs then.
@MainActor @Observable
final class LiquidAvatarController {
    /// What the page found when it booted.
    struct Ready: Equatable {
        let webGL2: Bool
        let scale: Double
    }

    /// The state the agent last announced; nil until the page first boots, then kept through a reload.
    private(set) var state: AvatarState?
    /// The state the agent's line speaks for, which the chip's words follow (AvatarLine.line). It changes with
    /// the agent's own line: it waits while a change is held back, and it is Turn on while Turn on holds the
    /// next state. Nil until the page first boots, then kept through a reload.
    private(set) var lineState: AvatarState?
    /// Nil until the page has booted and drawn, and again while it loads anew.
    private(set) var ready: Ready?
    /// The last failure the page or the web view reported, for logs (never shown).
    private(set) var lastError: String?

    let surface: AvatarSurface
    /// Made when a view first shows it, so a controller that SwiftUI makes and drops costs no web view.
    @ObservationIgnored private(set) lazy var webView: WKWebView = makeWebView()

    @ObservationIgnored private let page: URL
    @ObservationIgnored private let bridge = LiquidAvatarBridge()
    @ObservationIgnored private var status: AvatarStatus
    @ObservationIgnored private var ink: String
    @ObservationIgnored private var paper: String
    @ObservationIgnored private var isStill: Bool
    @ObservationIgnored private var isRunning = true
    @ObservationIgnored private var finished = 0
    @ObservationIgnored private var failures = 0
    @ObservationIgnored private var hopKind: AvatarHopKind?
    /// While the avatar is stopped, the reach the page keeps: the one it had when it stopped (run).
    @ObservationIgnored private var stoppedReach: AvatarReach?
    @ObservationIgnored private var isBooted = false
    @ObservationIgnored private var expectsLoad = false
    @ObservationIgnored private var reloads: [ContinuousClock.Instant] = []

    /// - Parameters:
    ///   - page: host.html in the app bundle (a file URL); states-runtime.js and liquid-avatar.js sit next to it.
    ///   - ink, paper: CSS colours, for example `rgb(26 26 26)`.
    ///   - status: the status to start from. Power off starts dark; on starts in its state, without Turn on.
    ///   - still: a still picture for each state instead of motion (Reduce Motion).
    init(page: URL, surface: AvatarSurface, ink: String, paper: String, status: AvatarStatus, still: Bool = false) {
        self.page = page
        self.surface = surface
        self.ink = ink
        self.paper = paper
        self.status = status
        self.isStill = still
        bridge.owner = self
    }

    /// The full status, whenever it changes, with the one-shots since the last call: `done` tasks finished
    /// (Complete), `failed` tasks failed (Stumble) and a reaction that jumps (Hop; the latest of several). They
    /// show before the status, in the same frame; with the power off the page drops them. They count only while
    /// the avatar runs: while it is stopped they are dropped, so the baseline moves without them and an old one
    /// never plays when it runs again (the reach is held as well: run). Ones kept for a page that is not up yet
    /// go with its boot if the avatar runs then (pageLoaded).
    func apply(_ status: AvatarStatus, done: Int = 0, failed: Int = 0, hop: AvatarHopKind? = nil) {
        self.status = status
        if isRunning {
            finished += max(0, done)
            failures += max(0, failed)
            if let hop { hopKind = hop }
        }
        if isBooted { sendStatus() }
    }

    /// Starts or stops the avatar. Stopped, nothing moves: an urgent change is still reported at once, a held
    /// one waits. The page keeps the reach it had when the avatar stopped, so a box lost and back again while it
    /// is stopped never reaches the agent (no Adrift, no Found). Starting again sends the full status again, the
    /// real reach with it: a box back after Adrift showed plays Found then (decision 14, as for the one-shots).
    func run(_ on: Bool) {
        guard on != isRunning else { return }
        isRunning = on
        if !on { stoppedReach = status.reach }
        guard isBooted else { return }
        send("run", [on])
        if on { sendStatus() }
    }

    /// A still picture for each state instead of motion; the state and its changes still follow the status.
    func still(_ on: Bool) {
        guard on != isStill else { return }
        isStill = on
        if isBooted { send("still", [on]) }
    }

    /// New colours for the same view, for example after the appearance changes.
    func look(ink: String, paper: String) {
        guard ink != self.ink || paper != self.paper else { return }
        self.ink = ink
        self.paper = paper
        if isBooted { send("look", [ink, paper]) }
    }

    /// The app surface's ink leans toward a point (x and y from -1 to 1, the view's centre at 0); nil: none.
    func lean(toward point: CGPoint?) {
        guard isBooted else { return }
        send("lean", [point.map { Double($0.x) }, point.map { Double($0.y) }])
    }

    // MARK: The page

    private func makeWebView() -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .nonPersistent()
        configuration.preferences.javaScriptCanOpenWindowsAutomatically = false
        configuration.userContentController.add(bridge, name: "inhere")
        let webView = LiquidAvatarWebView(frame: .zero, configuration: configuration)
        webView.navigationDelegate = bridge
        webView.uiDelegate = bridge
        webView.allowsLinkPreview = false
        #if DEBUG
        webView.isInspectable = true
        #endif
        #if !os(macOS)
        webView.isOpaque = false
        webView.backgroundColor = .clear
        webView.isUserInteractionEnabled = false
        webView.scrollView.isScrollEnabled = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        #endif
        let contents = configuration.userContentController
        Task { [weak self] in
            // No load until every network load is blocked.
            do {
                contents.add(try await Self.offlineRules())
                self?.load()
            } catch {
                self?.lastError = "content rules: \(error.localizedDescription)"
            }
        }
        return webView
    }

    private func load() {
        guard page.isFileURL else { lastError = "the page is not a file: \(page.lastPathComponent)"; return }
        isBooted = false
        expectsLoad = true
        webView.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
    }

    private static var rules: WKContentRuleList?

    /// Blocks every load but the page's own files.
    private static func offlineRules() async throws -> WKContentRuleList {
        if let rules { return rules }
        let source = """
        [{"trigger":{"url-filter":".*"},"action":{"type":"block"}},
         {"trigger":{"url-filter":"^file:"},"action":{"type":"ignore-previous-rules"}}]
        """
        guard let compiled = try await WKContentRuleListStore.default()
            .compileContentRuleList(forIdentifier: "inhere.LiquidAvatar.offline", encodedContentRuleList: source) else {
            throw CocoaError(.featureUnsupported)
        }
        rules = compiled
        return compiled
    }

    /// The status as the page gets it: while the avatar is stopped, with the reach it had when it stopped.
    private var sent: AvatarStatus {
        var copy = status
        if !isRunning { copy.reach = stoppedReach }
        return copy
    }

    private func sendStatus() {
        send("apply", [finished, sent, failures, hopKind])
        finished = 0
        failures = 0
        hopKind = nil
    }

    /// Every command is the same script; its name and its arguments travel as values.
    private func send(_ name: String, _ arguments: [any Encodable]) {
        guard let data = try? JSONEncoder().encode(LiquidAvatarArguments(values: arguments)) else { return }
        webView.callAsyncJavaScript("return window.InHereBridge.call(name, JSON.parse(args));",
                                    arguments: ["name": name, "args": String(decoding: data, as: UTF8.self)],
                                    in: nil, in: .page) { [weak self] result in
            if case .failure(let error) = result { self?.lastError = "\(name): \(error.localizedDescription)" }
        }
    }

    // MARK: From the web view (LiquidAvatarBridge)

    /// Only the one load of the page that `load()` asked for.
    fileprivate func allows(_ action: WKNavigationAction) -> Bool {
        guard expectsLoad, action.targetFrame?.isMainFrame == true, let url = action.request.url, url.isFileURL,
              url.standardizedFileURL.path == page.standardizedFileURL.path else { return false }
        expectsLoad = false
        return true
    }

    fileprivate func pageLoaded() {
        isBooted = true
        send("boot", [LiquidAvatarBoot(surface: surface.rawValue, ink: ink, paper: paper, status: sent, still: isStill, run: isRunning)])
        // Stopped, it boots with the reach it had when it stopped (sent). One-shots kept while the page loaded
        // show only if it runs now (stopped, they are dropped, as in apply); a stop and start before then, as a
        // SwiftUI view's first appearance makes, does not drop them.
        if !isRunning { finished = 0; failures = 0; hopKind = nil }
        if finished > 0 || failures > 0 || hopKind != nil { sendStatus() }
    }

    /// The web content process ended: load the page again and boot it with the current status, at most three
    /// times a minute.
    fileprivate func pageEnded() {
        isBooted = false
        ready = nil
        let now = ContinuousClock.now
        reloads = reloads.filter { $0.duration(to: now) < .seconds(60) } + [now]
        guard reloads.count <= 3 else { lastError = "the page ended \(reloads.count) times in a minute"; return }
        load()
    }

    fileprivate func failed(_ message: String) {
        lastError = message
    }

    fileprivate func receive(_ message: WKScriptMessage) {
        guard message.webView === webView, message.frameInfo.isMainFrame,
              message.frameInfo.request.url?.standardizedFileURL.path == page.standardizedFileURL.path,
              let body = message.body as? [String: Any], let type = body["type"] as? String else { return }
        switch type {
        case "ready":
            guard let webGL2 = body["webgl2"] as? Bool, let scale = body["dpr"] as? Double,
                  let id = body["state"] as? String else { return }
            state = AvatarState(rawValue: id)
            lineState = (body["line"] as? String).flatMap { AvatarState(rawValue: $0) }
            ready = Ready(webGL2: webGL2, scale: scale)
        case "state":
            guard let id = body["state"] as? String, let next = AvatarState(rawValue: id) else { return }
            state = next
        case "line":
            // Sent for every new line, the recording's clock each second included: only a new state counts.
            guard let id = body["state"] as? String, let next = AvatarState(rawValue: id), next != lineState else { return }
            lineState = next
        case "error":
            let kind = body["kind"] as? String ?? "error", text = body["message"] as? String ?? ""
            lastError = String("\(kind): \(text)".prefix(500))
        default:
            return
        }
    }
}

// MARK: - The view

/// The avatar for SwiftUI: round, left out of accessibility (the host labels its own view), shown once the
/// page has drawn, and stopped while it cannot be seen.
struct LiquidAvatarView: View {
    let controller: LiquidAvatarController
    /// The host's own reason to stop it, for example a tab that is not displayed.
    var isActive = true

    @Environment(\.scenePhase) private var scenePhase
    @State private var isShown = false

    var body: some View {
        LiquidAvatarWebViewHost(webView: controller.webView)
            .clipShape(Circle())
            .opacity(controller.ready == nil ? 0 : 1)
            .accessibilityHidden(true)
            .onAppear { isShown = true }
            .onDisappear { isShown = false }
            .onChange(of: isShown && isActive && scenePhase == .active, initial: true) { _, on in controller.run(on) }
    }
}

#if os(macOS)
/// Takes no clicks, scrolls or hover: they go to the views around it.
private final class LiquidAvatarWebView: WKWebView {
    override func hitTest(_ point: NSPoint) -> NSView? { nil }
}

private struct LiquidAvatarWebViewHost: NSViewRepresentable {
    let webView: WKWebView
    func makeNSView(context: Context) -> WKWebView { webView }
    func updateNSView(_ view: WKWebView, context: Context) {}
}
#else
private typealias LiquidAvatarWebView = WKWebView

private struct LiquidAvatarWebViewHost: UIViewRepresentable {
    let webView: WKWebView
    func makeUIView(context: Context) -> WKWebView { webView }
    func updateUIView(_ view: WKWebView, context: Context) {}
}
#endif

// MARK: - The bridge

/// The web view's delegates and its message handler in one object. WKUserContentController keeps its
/// handler for good, so this holds the controller weakly; the controller keeps it (the delegates are weak).
@MainActor
private final class LiquidAvatarBridge: NSObject, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    weak var owner: LiquidAvatarController?

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping @MainActor @Sendable (WKNavigationActionPolicy) -> Void) {
        decisionHandler(owner?.allows(navigationAction) == true ? .allow : .cancel)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        owner?.pageLoaded()
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: any Error) {
        owner?.failed("load: \(error.localizedDescription)")
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: any Error) {
        owner?.failed("load: \(error.localizedDescription)")
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        owner?.pageEnded()
    }

    /// The avatar never listens: the device's audio belongs to the app.
    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo,
                 type: WKMediaCaptureType, decisionHandler: @escaping @MainActor @Sendable (WKPermissionDecision) -> Void) {
        decisionHandler(.deny)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        owner?.receive(message)
    }
}

/// boot's one argument.
nonisolated private struct LiquidAvatarBoot: Encodable {
    let surface: String
    let ink: String
    let paper: String
    let status: AvatarStatus
    let still: Bool
    let run: Bool
}

/// A command's arguments, as one JSON array.
nonisolated private struct LiquidAvatarArguments: Encodable {
    let values: [any Encodable]
    func encode(to encoder: any Encoder) throws {
        var list = encoder.unkeyedContainer()
        for value in values { try list.encode(value) }
    }
}
