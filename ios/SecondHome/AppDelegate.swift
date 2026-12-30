import UIKit
import UserNotifications
import AVFoundation

public final class AppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    public weak var bridge: WebGameBridge?

    @MainActor
    private static var isVoiceAudioActive: Bool = false

    @MainActor
    public static func configureAudioSession(voiceActive: Bool = false) {
        isVoiceAudioActive = voiceActive
        do {
            let session = AVAudioSession.sharedInstance()
            if voiceActive {
                try session.setCategory(
                    .playAndRecord,
                    mode: .voiceChat,
                    options: [.defaultToSpeaker, .allowBluetooth, .mixWithOthers]
                )
            } else {
                try session.setCategory(
                    .playback,
                    mode: .default,
                    options: [.mixWithOthers]
                )
            }
            try session.setActive(true)
        } catch {
            // Keep launch and voice toggling resilient if audio hardware is temporarily unavailable
        }
    }

    @MainActor
    public static func restoreAudioSessionForForeground() {
        configureAudioSession(voiceActive: isVoiceAudioActive)
    }

    @MainActor
    public static func deactivateAudioSessionForBackground() {
        do {
            try AVAudioSession.sharedInstance().setActive(
                false,
                options: [.notifyOthersOnDeactivation]
            )
        } catch {
            // Ignore deactivation errors if audio hardware is already idle
        }
    }

    public func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
        AppDelegate.configureAudioSession(voiceActive: false)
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
