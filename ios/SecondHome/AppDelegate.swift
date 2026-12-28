import UIKit
import UserNotifications
import AVFoundation

public final class AppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    public weak var bridge: WebGameBridge?

    public static func configureAudioSession() {
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try session.setActive(true)
        } catch {
            // Keep launch resilient if audio hardware is temporarily unavailable
        }
    }

    public func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
        AppDelegate.configureAudioSession()
        UNUserNotificationCenter.current().delegate = self
        Task { @MainActor in
            NotificationScheduler.shared.registerCategories()
        }
        return true
    }

    public func application(
        _ application: UIApplication,
        didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data
    ) {
        let hex = deviceToken.map { String(format: "%02x", $0) }.joined()
        #if DEBUG
        let sandbox = true
        #else
        let sandbox = false
        #endif
        Task { @MainActor in
            self.bridge?.sendPushToken(apnsToken: hex, liveActivityToken: nil, sandbox: sandbox)
        }
    }

    public func application(
        _ application: UIApplication,
        didFailToRegisterForRemoteNotificationsWithError error: Error
    ) {
        // Simulator or unsigned builds may not have APNs entitlements; fail silently
    }

    public func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification,
        withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void
    ) {
        completionHandler([.banner, .sound])
    }

    public func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        didReceive response: UNNotificationResponse,
        withCompletionHandler completionHandler: @escaping () -> Void
    ) {
        let actionId = response.actionIdentifier
        let userInfo = response.notification.request.content.userInfo
        let roomCode = (userInfo["roomCode"] as? String) ?? ""

        Task { @MainActor in
            if actionId == NotificationScheduler.actionSendHeartBack {
                self.bridge?.sendNotificationAction(actionId: actionId, roomCode: roomCode)
            } else if !roomCode.isEmpty {
                self.bridge?.sendDeepLink(roomCode: roomCode, roomId: nil, action: "nudge")
            }
        }
        completionHandler()
    }
}
