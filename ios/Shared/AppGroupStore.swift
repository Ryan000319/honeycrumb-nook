import Foundation

#if canImport(WidgetKit)
import WidgetKit
#endif

public final class AppGroupStore {
    public static let shared = AppGroupStore()
    public static let suiteName = "group.com.honeycrumb.secondhome"
    private let snapshotKey = "second_home_snapshot_v1"
    private let lastReloadKey = "second_home_last_widget_reload"
    private let pendingRoomKey = "second_home_pending_room_id"

    private var defaults: UserDefaults {
        UserDefaults(suiteName: Self.suiteName) ?? .standard
    }

    private init() {}

    public func saveSnapshot(_ snapshot: SecondHomeSnapshot, reloadWidgets: Bool = true) {
        guard let data = try? JSONEncoder().encode(snapshot) else { return }
        defaults.set(data, forKey: snapshotKey)

        guard reloadWidgets else { return }
        let now = Date().timeIntervalSince1970
        let lastReload = defaults.double(forKey: lastReloadKey)
        // Throttle WidgetKit timeline reloads to conserve battery
        if now - lastReload >= 30 {
            defaults.set(now, forKey: lastReloadKey)
            #if canImport(WidgetKit)
            WidgetCenter.shared.reloadTimelines(ofKind: "SecondHomeHomeWidget")
            #endif
        }
    }

    public func loadSnapshot() -> SecondHomeSnapshot {
        guard
            let data = defaults.data(forKey: snapshotKey),
            let decoded = try? JSONDecoder().decode(SecondHomeSnapshot.self, from: data)
        else {
            return .placeholder
        }
        return decoded
    }

    public func setPendingRoomId(_ roomId: String) {
        defaults.set(roomId, forKey: pendingRoomKey)
    }

    public func consumePendingRoomId() -> String? {
        guard let value = defaults.string(forKey: pendingRoomKey), !value.isEmpty else {
            return nil
        }
        defaults.removeObject(forKey: pendingRoomKey)
        return value
    }
}
