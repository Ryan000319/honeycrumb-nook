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

    private struct AnniversaryItem: Sendable {
        let id: String
        let title: String
        let date: String
        let recurring: Bool
    }

    private static let lastVisitDayDefaultsKey = "second_home_last_visit_day_v1"

    public func syncAnniversaries(payload: [String: Any]) {
        var gregorian = Calendar(identifier: .gregorian)
        gregorian.timeZone = TimeZone.current

        let formatter = DateFormatter()
        formatter.calendar = gregorian
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.timeZone = TimeZone.current
        formatter.dateFormat = "yyyy-MM-dd"

        let now = Date()
        let todayKey = formatter.string(from: now)
        let partnerName = (payload["partnerName"] as? String) ?? "your partner"
        let rawItems = (payload["items"] as? [[String: Any]]) ?? []
        let parsedItems: [AnniversaryItem] = rawItems.prefix(8).compactMap { item in
            guard
                let id = item["id"] as? String, !id.isEmpty,
                let title = item["title"] as? String, !title.isEmpty,
                let dateStr = item["date"] as? String, !dateStr.isEmpty
            else {
                return nil
            }
            let recurring = (item["recurring"] as? Bool) ?? true
            return AnniversaryItem(id: id, title: title, date: dateStr, recurring: recurring)
        }

        let explicitVisitedToday = payload["visitedToday"] as? Bool
        let payloadVisitDay = (payload["lastVisitDateKey"] as? String) ?? ""
        let visitedToday: Bool
        if let explicit = explicitVisitedToday {
            visitedToday = explicit
        } else if !payloadVisitDay.isEmpty {
            visitedToday = (payloadVisitDay == todayKey)
        } else {
            // syncAnniversaries runs during an active session, so today counts as visited
            visitedToday = true
        }
        if visitedToday {
            UserDefaults.standard.set(todayKey, forKey: Self.lastVisitDayDefaultsKey)
        }

        let categoryId = Self.partnerNudgeCategory
        let center = UNUserNotificationCenter.current()
        center.getPendingNotificationRequests { requests in
            let staleIds = requests
                .map(\.identifier)
                .filter { $0.hasPrefix("sh_anniv_") || $0.hasPrefix("sh_daily_streak") }
            center.removePendingNotificationRequests(withIdentifiers: staleIds)

            let localFormatter = DateFormatter()
            localFormatter.calendar = gregorian
            localFormatter.locale = Locale(identifier: "en_US_POSIX")
            localFormatter.timeZone = TimeZone.current
            localFormatter.dateFormat = "yyyy-MM-dd"

            let startOfToday = gregorian.startOfDay(for: now)

            for item in parsedItems {
                guard let parsedDate = localFormatter.date(from: item.date) else {
                    continue
                }

                var comps: DateComponents
                if item.recurring {
                    comps = gregorian.dateComponents([.month, .day], from: parsedDate)
                } else {
                    if gregorian.startOfDay(for: parsedDate) < startOfToday {
                        continue
                    }
                    comps = gregorian.dateComponents([.year, .month, .day], from: parsedDate)
                }
                comps.calendar = gregorian
                comps.hour = 9
                comps.minute = 0

                let content = UNMutableNotificationContent()
                content.title = item.title
                content.body = "Special day in Second Home with \(partnerName)!"
                content.sound = .default
                content.categoryIdentifier = categoryId

                let trigger = UNCalendarNotificationTrigger(dateMatching: comps, repeats: item.recurring)
                let req = UNNotificationRequest(identifier: "sh_anniv_\(item.id)", content: content, trigger: trigger)
                center.add(req, withCompletionHandler: nil)
            }

            // Gentle evening streak reminders: skip today's 20:30 when the user already visited today
            let nowComps = gregorian.dateComponents([.hour, .minute], from: now)
            let nowMinutes = (nowComps.hour ?? 0) * 60 + (nowComps.minute ?? 0)
            let targetMinutes = 20 * 60 + 30
            let startDayOffset = (visitedToday || nowMinutes >= targetMinutes) ? 1 : 0

            for offset in startDayOffset...(startDayOffset + 6) {
                guard let fireDay = gregorian.date(byAdding: .day, value: offset, to: startOfToday) else {
                    continue
                }
                var streakComps = gregorian.dateComponents([.year, .month, .day], from: fireDay)
                streakComps.calendar = gregorian
                streakComps.hour = 20
                streakComps.minute = 30

                let streakContent = UNMutableNotificationContent()
                streakContent.title = "Second Home"
                streakContent.body = "Stop by the nook to keep your Cozy Days streak glowing with \(partnerName)."
                streakContent.sound = .default

                let streakTrigger = UNCalendarNotificationTrigger(dateMatching: streakComps, repeats: false)
                let streakReq = UNNotificationRequest(
                    identifier: "sh_daily_streak_\(offset)",
                    content: streakContent,
                    trigger: streakTrigger
                )
                center.add(streakReq, withCompletionHandler: nil)
            }
        }
    }
}
