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
                AppDelegate.restoreAudioSessionForForeground()
                ThermalPowerManager.shared.refresh()
                bridge.sendLifecycle(phase: "active")
                if let pendingRoom = AppGroupStore.shared.consumePendingRoomId() {
                    bridge.sendDeepLink(roomCode: nil, roomId: pendingRoom, action: nil)
                }
            case .inactive:
                bridge.sendLifecycle(phase: "inactive")
            case .background:
                bridge.sendLifecycle(phase: "background")
                AppDelegate.deactivateAudioSessionForBackground()
            @unknown default:
                break
            }
        }
    }

    private static let knownRoomIds: Set<String> = [
        "bakery", "living", "kitchen", "office", "garden", "loft", "bath",
        "dest_paris", "dest_beach", "dest_kyoto", "dest_alps", "dest_santorini",
        "dest_aurora", "dest_venice", "dest_seoul", "dest_tuscany", "dest_maldives",
    ]

    private func handleIncomingURL(_ url: URL) {
        let components = URLComponents(url: url, resolvingAgainstBaseURL: false)
        let query = Dictionary(
            uniqueKeysWithValues: (components?.queryItems ?? []).compactMap { item in
                item.value.map { (item.name.lowercased(), $0) }
            }
        )

        var roomCode = query["room"]
        var roomId = query["roomid"]?.lowercased()
        var action: String? = query["action"]

        if let queryRoomId = roomId, !Self.knownRoomIds.contains(queryRoomId) {
            roomId = nil
        }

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
                if Self.knownRoomIds.contains(pathRoom) {
                    roomId = pathRoom
                } else if pathRoom.count >= 4 {
                    roomCode = pathRoom.uppercased()
                }
            } else if host == "travel" {
                if Self.knownRoomIds.contains(pathRoom) {
                    roomId = pathRoom
                } else if Self.knownRoomIds.contains("dest_\(pathRoom)") {
                    roomId = "dest_\(pathRoom)"
                }
            }
        }

        bridge.sendDeepLink(roomCode: roomCode, roomId: roomId, action: action)
    }
}
