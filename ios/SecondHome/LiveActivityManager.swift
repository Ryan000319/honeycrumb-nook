import Foundation
import ActivityKit

@MainActor
public final class LiveActivityManager {
    public static let shared = LiveActivityManager()

    private var currentActivity: Activity<SecondHomeActivityAttributes>?
    private var pushTokenTask: Task<Void, Never>?
    private var lastUpdateAt: TimeInterval = 0
    private var lastContentState: SecondHomeActivityAttributes.ContentState?

    public var onPushToken: ((String) -> Void)?
    public var onStateChange: ((Bool) -> Void)?

    public var isActive: Bool {
        currentActivity != nil || !Activity<SecondHomeActivityAttributes>.activities.isEmpty
    }

    private init() {
        if let existing = Activity<SecondHomeActivityAttributes>.activities.first {
            currentActivity = existing
            observePushTokens(for: existing)
        }
    }

    public func start(with snapshot: SecondHomeSnapshot) {
        guard ActivityAuthorizationInfo().areActivitiesEnabled else {
            onStateChange?(false)
            return
        }

        let contentState = SecondHomeActivityAttributes.ContentState(from: snapshot)
        if let existing = currentActivity ?? Activity<SecondHomeActivityAttributes>.activities.first {
            currentActivity = existing
            update(with: snapshot, force: true)
            onStateChange?(true)
            return
        }

        let attributes = SecondHomeActivityAttributes(
            roomCode: snapshot.roomCode,
            partnerName: snapshot.partnerName
        )
        do {
            let activity = try Activity.request(
                attributes: attributes,
                content: .init(state: contentState, staleDate: Date().addingTimeInterval(3600)),
                pushType: .token
            )
            currentActivity = activity
            lastContentState = contentState
            lastUpdateAt = Date().timeIntervalSince1970
            observePushTokens(for: activity)
            onStateChange?(true)
        } catch {
            onStateChange?(false)
        }
    }

    public func update(with snapshot: SecondHomeSnapshot, force: Bool = false) {
        guard let activity = currentActivity ?? Activity<SecondHomeActivityAttributes>.activities.first else {
            return
        }
        currentActivity = activity
        let nextState = SecondHomeActivityAttributes.ContentState(from: snapshot)
        let now = Date().timeIntervalSince1970

        if !force {
            if nextState == lastContentState { return }
            if now - lastUpdateAt < 10 { return }
        }
        lastContentState = nextState
        lastUpdateAt = now

        Task {
            await activity.update(.init(state: nextState, staleDate: Date().addingTimeInterval(3600)))
        }
    }

    public func end() {
        pushTokenTask?.cancel()
        pushTokenTask = nil
        let targetActivities = Activity<SecondHomeActivityAttributes>.activities
        currentActivity = nil
        lastContentState = nil
        onStateChange?(false)

        Task {
            for activity in targetActivities {
                await activity.end(nil, dismissalPolicy: .immediate)
            }
        }
    }

    private func observePushTokens(for activity: Activity<SecondHomeActivityAttributes>) {
        pushTokenTask?.cancel()
        pushTokenTask = Task { [weak self] in
            for await tokenData in activity.pushTokenUpdates {
                let hex = tokenData.map { String(format: "%02x", $0) }.joined()
                await MainActor.run {
                    self?.onPushToken?(hex)
                }
            }
        }
    }
}
