import Foundation
import AppIntents

public enum SecondHomeRoomOption: String, AppEnum {
    case bakery
    case garden
    case loft

    public static var typeDisplayRepresentation: TypeDisplayRepresentation = "Room"
    public static var caseDisplayRepresentations: [SecondHomeRoomOption: DisplayRepresentation] = [
        .bakery: "Bakery",
        .garden: "Garden",
        .loft: "Loft",
    ]
}

public struct SendCozyNudgeIntent: AppIntent {
    public static var title: LocalizedStringResource = "Send a Cozy Nudge"
    public static var description = IntentDescription("Send a Thinking of You nudge to your partner in Second Home even when the app is closed.")
    public static var openAppWhenRun: Bool = false

    public init() {}

    public func perform() async throws -> some IntentResult & ProvidesDialog {
        let snapshot = AppGroupStore.shared.loadSnapshot()
        let roomCode = snapshot.roomCode.isEmpty ? "COZY" : snapshot.roomCode
        let base = "https://honeycrumb-nook.honeycrumb.workers.dev"
        guard let url = URL(string: "\(base)/api/room/\(roomCode)/nudge") else {
            return .result(dialog: "Could not find your room code.")
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try? JSONSerialization.data(withJSONObject: [
            "role": snapshot.role,
            "fromName": snapshot.playerName,
            "source": "siri-intent",
        ])

        do {
            let (_, response) = try await URLSession.shared.data(for: request)
            if let http = response as? HTTPURLResponse, (200...299).contains(http.statusCode) {
                return .result(dialog: "Sent a cozy nudge to \(snapshot.partnerName)!")
            }
        } catch {
            // Fall through to gentle message
        }
        return .result(dialog: "Could not reach your nook right now. Try again in a moment.")
    }
}

public struct OpenSecondHomeRoomIntent: AppIntent {
    public static var title: LocalizedStringResource = "Open Second Home Room"
    public static var description = IntentDescription("Jump straight into your Bakery, Garden, or Loft.")
    public static var openAppWhenRun: Bool = true

    @Parameter(title: "Room")
    public var room: SecondHomeRoomOption

    public init() {}

    public func perform() async throws -> some IntentResult {
        AppGroupStore.shared.setPendingRoomId(room.rawValue)
        return .result()
    }
}

public struct CheckSecondHomeStreakIntent: AppIntent {
    public static var title: LocalizedStringResource = "Check Cozy Days Streak"
    public static var description = IntentDescription("See your Cozy Days streak and Dream Jar progress.")
    public static var openAppWhenRun: Bool = false

    public init() {}

    public func perform() async throws -> some IntentResult & ProvidesDialog {
        let snapshot = AppGroupStore.shared.loadSnapshot()
        return .result(
            dialog: "Day \(snapshot.cozyDays) with \(snapshot.partnerName)! Your Dream Jar is at \(snapshot.dreamJarPercent)% (\(snapshot.dreamJarCurrent)/\(snapshot.dreamJarCost))."
        )
    }
}

public struct SecondHomeShortcuts: AppShortcutsProvider {
    public static var appShortcuts: [AppShortcut] {
        AppShortcut(
            intent: SendCozyNudgeIntent(),
            phrases: [
                "Send a cozy nudge in \(.applicationName)",
                "Nudge my partner in \(.applicationName)",
            ],
            shortTitle: "Cozy Nudge",
            systemImageName: "heart.fill"
        )
        AppShortcut(
            intent: CheckSecondHomeStreakIntent(),
            phrases: [
                "Check my streak in \(.applicationName)",
                "How is our Dream Jar in \(.applicationName)",
            ],
            shortTitle: "Check Streak",
            systemImageName: "flame.fill"
        )
        AppShortcut(
            intent: OpenSecondHomeRoomIntent(),
            phrases: [
                "Open my \(\.$room) in \(.applicationName)",
            ],
            shortTitle: "Open Room",
            systemImageName: "house.fill"
        )
    }
}
