import Foundation

#if canImport(ActivityKit)
import ActivityKit
#endif

public struct SecondHomeSnapshot: Codable, Equatable, Sendable {
    public var roomCode: String
    public var role: String
    public var playerName: String
    public var partnerName: String
    public var activeRoomId: String
    public var activeRoomLabel: String
    public var partnerOnline: Bool
    public var statusText: String
    public var activityKind: String
    public var cozyDays: Int
    public var coins: Int
    public var dreamJarCurrent: Int
    public var dreamJarCost: Int
    public var dreamJarPercent: Int
    public var dreamJarTitle: String
    public var activePetName: String
    public var activePetSpecies: String
    public var nextAnniversaryTitle: String
    public var nextAnniversaryDays: Int
    public var latestMood: String
    public var latestNudgeText: String
    public var updatedAt: TimeInterval

    public init(
        roomCode: String = "COZY",
        role: String = "you",
        playerName: String = "You",
        partnerName: String = "Maya",
        activeRoomId: String = "bakery",
        activeRoomLabel: String = "Bakery",
        partnerOnline: Bool = false,
        statusText: String = "Cozy in Bakery",
        activityKind: String = "cozy",
        cozyDays: Int = 1,
        coins: Int = 110,
        dreamJarCurrent: Int = 20,
        dreamJarCost: Int = 60,
        dreamJarPercent: Int = 33,
        dreamJarTitle: String = "Dream Jar",
        activePetName: String = "Miso",
        activePetSpecies: String = "pet_cat",
        nextAnniversaryTitle: String = "",
        nextAnniversaryDays: Int = -1,
        latestMood: String = "",
        latestNudgeText: String = "",
        updatedAt: TimeInterval = Date().timeIntervalSince1970 * 1000
    ) {
        self.roomCode = roomCode
        self.role = role
        self.playerName = playerName
        self.partnerName = partnerName
        self.activeRoomId = activeRoomId
        self.activeRoomLabel = activeRoomLabel
        self.partnerOnline = partnerOnline
        self.statusText = statusText
        self.activityKind = activityKind
        self.cozyDays = cozyDays
        self.coins = coins
        self.dreamJarCurrent = dreamJarCurrent
        self.dreamJarCost = dreamJarCost
        self.dreamJarPercent = dreamJarPercent
        self.dreamJarTitle = dreamJarTitle
        self.activePetName = activePetName
        self.activePetSpecies = activePetSpecies
        self.nextAnniversaryTitle = nextAnniversaryTitle
        self.nextAnniversaryDays = nextAnniversaryDays
        self.latestMood = latestMood
        self.latestNudgeText = latestNudgeText
        self.updatedAt = updatedAt
    }

    public static let placeholder = SecondHomeSnapshot()
}

public struct PowerProfilePayload: Codable, Equatable, Sendable {
    public var thermalState: String
    public var lowPowerMode: Bool
    public var batteryLevel: Double
    public var reduceMotion: Bool

    public init(thermalState: String, lowPowerMode: Bool, batteryLevel: Double, reduceMotion: Bool) {
        self.thermalState = thermalState
        self.lowPowerMode = lowPowerMode
        self.batteryLevel = batteryLevel
        self.reduceMotion = reduceMotion
    }
}

#if canImport(ActivityKit)
public struct SecondHomeActivityAttributes: ActivityAttributes {
    public struct ContentState: Codable, Hashable {
        public var partnerOnline: Bool
        public var activeRoomLabel: String
        public var statusText: String
        public var activityKind: String
        public var cozyDays: Int
        public var dreamJarCurrent: Int
        public var dreamJarCost: Int
        public var dreamJarPercent: Int
        public var activePetName: String

        public init(
            partnerOnline: Bool,
            activeRoomLabel: String,
            statusText: String,
            activityKind: String,
            cozyDays: Int,
            dreamJarCurrent: Int,
            dreamJarCost: Int,
            dreamJarPercent: Int,
            activePetName: String
        ) {
            self.partnerOnline = partnerOnline
            self.activeRoomLabel = activeRoomLabel
            self.statusText = statusText
            self.activityKind = activityKind
            self.cozyDays = cozyDays
            self.dreamJarCurrent = dreamJarCurrent
            self.dreamJarCost = dreamJarCost
            self.dreamJarPercent = dreamJarPercent
            self.activePetName = activePetName
        }

        public init(from snapshot: SecondHomeSnapshot) {
            self.partnerOnline = snapshot.partnerOnline
            self.activeRoomLabel = snapshot.activeRoomLabel
            self.statusText = snapshot.statusText
            self.activityKind = snapshot.activityKind
            self.cozyDays = snapshot.cozyDays
            self.dreamJarCurrent = snapshot.dreamJarCurrent
            self.dreamJarCost = snapshot.dreamJarCost
            self.dreamJarPercent = snapshot.dreamJarPercent
            self.activePetName = snapshot.activePetName
        }

        private enum CodingKeys: String, CodingKey {
            case partnerOnline, activeRoomLabel, statusText, activityKind
            case cozyDays, dreamJarCurrent, dreamJarCost, dreamJarPercent, activePetName
        }

        public init(from decoder: Decoder) throws {
            let c = try decoder.container(keyedBy: CodingKeys.self)
            self.partnerOnline = try c.decodeIfPresent(Bool.self, forKey: .partnerOnline) ?? false
            self.activeRoomLabel = try c.decodeIfPresent(String.self, forKey: .activeRoomLabel) ?? "Bakery"
            self.statusText = try c.decodeIfPresent(String.self, forKey: .statusText) ?? "Cozy in Bakery"
            self.activityKind = try c.decodeIfPresent(String.self, forKey: .activityKind) ?? "cozy"
            self.cozyDays = try c.decodeIfPresent(Int.self, forKey: .cozyDays) ?? 1
            self.dreamJarCurrent = try c.decodeIfPresent(Int.self, forKey: .dreamJarCurrent) ?? 0
            self.dreamJarCost = try c.decodeIfPresent(Int.self, forKey: .dreamJarCost) ?? 60
            self.dreamJarPercent = try c.decodeIfPresent(Int.self, forKey: .dreamJarPercent) ?? 0
            self.activePetName = try c.decodeIfPresent(String.self, forKey: .activePetName) ?? "Miso"
        }
    }

    public var roomCode: String
    public var partnerName: String

    public init(roomCode: String, partnerName: String) {
        self.roomCode = roomCode
        self.partnerName = partnerName
    }
}
#endif
