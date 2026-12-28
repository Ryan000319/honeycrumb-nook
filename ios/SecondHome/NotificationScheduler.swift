import Foundation
import UserNotifications
import UIKit

@MainActor
public final class NotificationScheduler {
    public static let shared = NotificationScheduler()

    public static let partnerNudgeCategory = "PARTNER_NUDGE"
    public static let actionSendHeartBack = "SEND_HEART_BACK"
    public static let actionOpenNook = "OPEN_NOOK"

    private init() {}

    public func registerCategories() {
        let sendBack = UNNotificationAction(
            identifier: Self.actionSendHeartBack,
            title: "Send Heart Back",
            options: [.foreground]
        )
        let openNook = UNNotificationAction(
            identifier: Self.actionOpenNook,
            title: "Open Nook",
            options: [.foreground]
        )
        let category = UNNotificationCategory(
            identifier: Self.partnerNudgeCategory,
            actions: [sendBack, openNook],
            intentIdentifiers: [],
            options: []
        )
        UNUserNotificationCenter.current().setNotificationCategories([category])
    }

    public func requestPermissionAndRegister() {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { granted, _ in
            guard granted else { return }
            DispatchQueue.main.async {
                UIApplication.shared.registerForRemoteNotifications()
            }
        }
    }

    public func syncAnniversaries(payload: [String: Any]) {
        let center = UNUserNotificationCenter.current()
        center.getPendingNotificationRequests { requests in
            let staleIds = requests
                .map(\.identifier)
                .filter { $0.hasPrefix("sh_anniv_") || $0 == "sh_daily_streak" }
            center.removePendingNotificationRequests(withIdentifiers: staleIds)

            let partnerName = (payload["partnerName"] as? String) ?? "your partner"
            let items = (payload["items"] as? [[String: Any]]) ?? []
            let formatter = DateFormatter()
            formatter.dateFormat = "yyyy-MM-dd"

            for item in items.prefix(8) {
                guard
                    let id = item["id"] as? String,
                    let title = item["title"] as? String,
                    let dateStr = item["date"] as? String,
                    let date = formatter.date(from: dateStr)
                else {
                    continue
                }
                var comps = Calendar.current.dateComponents([.month, .day], from: date)
                comps.hour = 9
                comps.minute = 0

                let content = UNMutableNotificationContent()
                content.title = title
                content.body = "Special day in Second Home with \(partnerName)!"
                content.sound = .default
                content.categoryIdentifier = Self.partnerNudgeCategory

                let trigger = UNCalendarNotificationTrigger(dateMatching: comps, repeats: true)
                let req = UNNotificationRequest(identifier: "sh_anniv_\(id)", content: content, trigger: trigger)
                center.add(req, withCompletionHandler: nil)
            }

            // Gentle daily evening streak reminder
            var streakComps = DateComponents()
            streakComps.hour = 20
            streakComps.minute = 30
            let streakContent = UNMutableNotificationContent()
            streakContent.title = "Second Home"
            streakContent.body = "Stop by the nook to keep your Cozy Days streak glowing with \(partnerName)."
            streakContent.sound = .default
            let streakTrigger = UNCalendarNotificationTrigger(dateMatching: streakComps, repeats: true)
            let streakReq = UNNotificationRequest(identifier: "sh_daily_streak", content: streakContent, trigger: streakTrigger)
            center.add(streakReq, withCompletionHandler: nil)
        }
    }
}
