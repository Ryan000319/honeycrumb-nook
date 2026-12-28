import SwiftUI

@main
struct SecondHomeApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) private var appDelegate
    @StateObject private var bridge = WebGameBridge()
    @Environment(\.scenePhase) private var scenePhase

    var body: some Scene {
        WindowGroup {
            ContentView(bridge: bridge)
                .onAppear {
                    appDelegate.bridge = bridge
                    if let pendingRoom = AppGroupStore.shared.consumePendingRoomId() {
                        bridge.sendDeepLink(roomCode: nil, roomId: pendingRoom, action: nil)
                    }
                }
                .onOpenURL { url in
                    handleIncomingURL(url)
                }
                .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { activity in
                    if let url = activity.webpageURL {
                        handleIncomingURL(url)
                    }
                }
        }
        .onChange(of: scenePhase) { _, nextPhase in
            switch nextPhase {
            case .active:
                AppDelegate.configureAudioSession()
                ThermalPowerManager.shared.refresh()
                bridge.sendLifecycle(phase: "active")
                if let pendingRoom = AppGroupStore.shared.consumePendingRoomId() {
                    bridge.sendDeepLink(roomCode: nil, roomId: pendingRoom, action: nil)
                }
            case .inactive:
                bridge.sendLifecycle(phase: "inactive")
            case .background:
                bridge.sendLifecycle(phase: "background")
            @unknown default:
                break
            }
        }
    }

    private func handleIncomingURL(_ url: URL) {
        let components = URLComponents(url: url, resolvingAgainstBaseURL: false)
        let query = Dictionary(
            uniqueKeysWithValues: (components?.queryItems ?? []).compactMap { item in
                item.value.map { (item.name.lowercased(), $0) }
            }
        )

        var roomCode = query["room"]
        var roomId = query["roomid"]
        var action: String? = query["action"]

        if url.scheme?.lowercased() == "secondhome" {
            let host = (url.host ?? "").lowercased()
            let pathRoom = url.path.trimmingCharacters(in: CharacterSet(charactersIn: "/")).lowercased()
            if host == "nudge" {
                action = "nudge"
            } else if host == "play" {
                action = "play"
            } else if host == "cuddle" {
                action = "cuddle"
            } else if host == "room" {
                if ["bakery", "garden", "loft"].contains(pathRoom) {
                    roomId = pathRoom
                } else if pathRoom.count >= 4 {
                    roomCode = pathRoom.uppercased()
                }
            }
        }

        bridge.sendDeepLink(roomCode: roomCode, roomId: roomId, action: action)
    }
}
