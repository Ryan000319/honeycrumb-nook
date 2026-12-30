import Foundation
import WebKit
import Combine

/// Prevents WKUserContentController from strongly retaining WebGameBridge.
private final class WeakScriptMessageHandler: NSObject, WKScriptMessageHandler {
    private weak var delegate: WKScriptMessageHandler?

    init(_ delegate: WKScriptMessageHandler) {
        self.delegate = delegate
        super.init()
    }

    func userContentController(
        _ userContentController: WKUserContentController,
        didReceive message: WKScriptMessage
    ) {
        delegate?.userContentController(userContentController, didReceive: message)
    }
}

@MainActor
public final class WebGameBridge: NSObject, ObservableObject, WKScriptMessageHandler {
    public static let handlerName = "secondHome"
    public static let apiOrigin = "https://honeycrumb-nook.honeycrumb.workers.dev"

    @Published public var isWebReady: Bool = false
    @Published public var sharePayload: ShareItem?

    public struct ShareItem: Identifiable {
        public let id = UUID()
        public let url: URL
        public let message: String
    }

    public weak var webView: WKWebView?
    private var pendingEvents: [(type: String, payload: [String: Any])] = []
    private var latestSnapshot: SecondHomeSnapshot = AppGroupStore.shared.loadSnapshot()

    public override init() {
        super.init()

        ThermalPowerManager.shared.setChangeHandler { [weak self] profile in
            self?.sendPowerProfile(profile)
        }
        LiveActivityManager.shared.onPushToken = { [weak self] token in
            #if DEBUG
            let sandbox = true
            #else
            let sandbox = false
            #endif
            self?.sendPushToken(apnsToken: nil, liveActivityToken: token, sandbox: sandbox)
        }
        LiveActivityManager.shared.onStateChange = { [weak self] active in
            self?.dispatchToJS(type: "liveActivityState", payload: ["active": active])
        }
    }

    public func configure(userContentController: WKUserContentController) {
        userContentController.removeScriptMessageHandler(forName: Self.handlerName)
        userContentController.add(WeakScriptMessageHandler(self), name: Self.handlerName)

        let initialPower = ThermalPowerManager.shared.currentProfile
        let powerJSON = (try? JSONEncoder().encode(initialPower))
            .flatMap { String(data: $0, encoding: .utf8) } ?? "{}"

        let bootstrapJS = """
        window.SecondHomeNative = {
          isNative: true,
          platform: 'ios',
          apiOrigin: '\(Self.apiOrigin)',
          appVersion: '5.5.0',
          powerProfile: \(powerJSON),
          postMessage: function(type, payload) {
            if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.\(Self.handlerName)) {
              window.webkit.messageHandlers.\(Self.handlerName).postMessage({ type: type, payload: payload || {} });
            }
          }
        };
        """
        let script = WKUserScript(source: bootstrapJS, injectionTime: .atDocumentStart, forMainFrameOnly: true)
        userContentController.addUserScript(script)
    }

    public func teardown(userContentController: WKUserContentController?) {
        userContentController?.removeScriptMessageHandler(forName: Self.handlerName)
        isWebReady = false
        webView = nil
        AppDelegate.configureAudioSession(voiceActive: false)
    }

    public nonisolated func userContentController(
        _ userContentController: WKUserContentController,
        didReceive message: WKScriptMessage
    ) {
        guard let body = message.body as? [String: Any],
              let type = body["type"] as? String else {
            return
        }
        let payload = (body["payload"] as? [String: Any]) ?? [:]
        Task { @MainActor in
            self.handleMessage(type: type, payload: payload)
        }
    }

    private static func mapHapticKind(_ rawKind: String) -> String {
        switch rawKind.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() {
        case "soft", "light", "tap":
            return "tap"
        case "pop", "medium", "merge", "coin":
            return "coin"
        case "heavy", "heartbeat":
            return "heartbeat"
        case "warn", "warning", "miss", "error":
            return "warning"
        case "nudge":
            return "nudge"
        case "fever", "win", "success", "celebrate":
            return "celebrate"
        default:
            return "tap"
        }
    }

    private func handleMessage(type: String, payload: [String: Any]) {
        switch type {
        case "ready":
            isWebReady = true
            sendPowerProfile(ThermalPowerManager.shared.currentProfile)
            dispatchToJS(type: "liveActivityState", payload: ["active": LiveActivityManager.shared.isActive])
            flushPendingEvents()

        case "haptic":
            let kind = (payload["kind"] as? String) ?? "tap"
            CozyHapticsEngine.shared.play(kind: Self.mapHapticKind(kind))

        case "voiceAudioSession":
            let active = (payload["active"] as? Bool) ?? false
            AppDelegate.configureAudioSession(voiceActive: active)

        case "snapshot":
            if let data = try? JSONSerialization.data(withJSONObject: payload),
               let snap = try? JSONDecoder().decode(SecondHomeSnapshot.self, from: data) {
                latestSnapshot = snap
                AppGroupStore.shared.saveSnapshot(snap)
                LiveActivityManager.shared.update(with: snap)
            }

        case "liveActivityStart":
            if let data = try? JSONSerialization.data(withJSONObject: payload),
               let snap = try? JSONDecoder().decode(SecondHomeSnapshot.self, from: data) {
                latestSnapshot = snap
                AppGroupStore.shared.saveSnapshot(snap)
            }
            LiveActivityManager.shared.start(with: latestSnapshot)

        case "liveActivityEnd":
            LiveActivityManager.shared.end()

        case "shareInvite":
            let urlStr = (payload["url"] as? String) ?? Self.apiOrigin
            let roomCode = (payload["roomCode"] as? String) ?? ""
            if let url = URL(string: urlStr) {
                let text = roomCode.isEmpty
                    ? "Join our Second Home!"
                    : "Join our Second Home room (\(roomCode))!"
                sharePayload = ShareItem(url: url, message: text)
            }

        case "requestNotifications":
            NotificationScheduler.shared.requestPermissionAndRegister()

        case "syncAnniversaries":
            NotificationScheduler.shared.syncAnniversaries(payload: payload)

        default:
            break
        }
    }

    public func sendPowerProfile(_ profile: PowerProfilePayload) {
        dispatchToJS(
            type: "powerProfile",
            payload: [
                "thermalState": profile.thermalState,
                "lowPowerMode": profile.lowPowerMode,
                "batteryLevel": profile.batteryLevel,
                "reduceMotion": profile.reduceMotion,
            ]
        )
    }

    public func sendLifecycle(phase: String) {
        if phase == "background" {
            CozyHapticsEngine.shared.stopForBackground()
        }
        dispatchToJS(type: "lifecycle", payload: ["phase": phase])
    }

    public func sendDeepLink(roomCode: String?, roomId: String?, action: String?) {
        var payload: [String: Any] = [:]
        if let roomCode, !roomCode.isEmpty { payload["roomCode"] = roomCode }
        if let roomId, !roomId.isEmpty { payload["roomId"] = roomId }
        if let action, !action.isEmpty { payload["action"] = action }
        guard !payload.isEmpty else { return }
        dispatchToJS(type: "deepLink", payload: payload)
    }

    public func sendPushToken(apnsToken: String?, liveActivityToken: String?, sandbox: Bool) {
        var payload: [String: Any] = [
            "bundleId": Bundle.main.bundleIdentifier ?? "com.honeycrumb.secondhome",
            "sandbox": sandbox,
        ]
        if let apnsToken, !apnsToken.isEmpty { payload["apnsToken"] = apnsToken }
        if let liveActivityToken, !liveActivityToken.isEmpty { payload["liveActivityToken"] = liveActivityToken }
        dispatchToJS(type: "pushToken", payload: payload)
    }

    public func sendNotificationAction(actionId: String, roomCode: String) {
        dispatchToJS(type: "notificationAction", payload: ["actionId": actionId, "roomCode": roomCode])
    }

    private func dispatchToJS(type: String, payload: [String: Any]) {
        guard isWebReady, let webView else {
            pendingEvents.append((type, payload))
            if pendingEvents.count > 24 {
                pendingEvents.removeFirst()
            }
            return
        }
        guard let data = try? JSONSerialization.data(withJSONObject: payload),
              let json = String(data: data, encoding: .utf8) else {
            return
        }
        let safeType = type.replacingOccurrences(of: "'", with: "")
        let js = "window.__shReceiveNativeEvent && window.__shReceiveNativeEvent('\(safeType)', \(json));"
        webView.evaluateJavaScript(js, completionHandler: nil)
    }

    private func flushPendingEvents() {
        let queued = pendingEvents
        pendingEvents.removeAll()
        for item in queued {
            dispatchToJS(type: item.type, payload: item.payload)
        }
    }
}
