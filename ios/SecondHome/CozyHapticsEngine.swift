import Foundation
import CoreHaptics
import UIKit

@MainActor
public final class CozyHapticsEngine {
    public static let shared = CozyHapticsEngine()

    private var engine: CHHapticEngine?
    private let supportsHaptics: Bool
    private let lightImpact = UIImpactFeedbackGenerator(style: .light)
    private let softImpact = UIImpactFeedbackGenerator(style: .soft)
    private let notificationGen = UINotificationFeedbackGenerator()

    private init() {
        self.supportsHaptics = CHHapticEngine.capabilitiesForHardware().supportsHaptics
        prepareEngineIfSupported()
    }

    private func prepareEngineIfSupported() {
        guard supportsHaptics else { return }
        do {
            let nextEngine = try CHHapticEngine()
            // Auto-shutdown lets the Taptic Engine sleep cleanly when idle to save battery
            nextEngine.isAutoShutdownEnabled = true
            nextEngine.playsHapticsOnly = true
            nextEngine.resetHandler = { [weak self] in
                Task { @MainActor in
                    try? self?.engine?.start()
                }
            }
            nextEngine.stoppedHandler = { _ in }
            self.engine = nextEngine
        } catch {
            self.engine = nil
        }
    }

    public func stopForBackground() {
        engine?.stop(completionHandler: nil)
    }

    public func play(kind: String) {
        if ThermalPowerManager.shared.isThermallyThrottled {
            return
        }
        switch kind {
        case "heartbeat":
            playPattern([
                (0.0, 0.55, 0.35),
                (0.14, 0.85, 0.5),
            ])
        case "nudge":
            playPattern([
                (0.0, 0.65, 0.45),
                (0.12, 0.45, 0.3),
                (0.24, 0.8, 0.55),
            ])
        case "coin":
            playPattern([
                (0.0, 0.55, 0.85),
                (0.07, 0.35, 0.95),
            ])
        case "celebrate":
            if supportsHaptics {
                playPattern([
                    (0.0, 0.5, 0.6),
                    (0.09, 0.7, 0.75),
                    (0.19, 0.95, 0.9),
                ])
            } else {
                notificationGen.notificationOccurred(.success)
            }
        case "warning":
            notificationGen.notificationOccurred(.warning)
        default:
            softImpact.impactOccurred(intensity: 0.65)
        }
    }

    private func playPattern(_ beats: [(time: TimeInterval, intensity: Float, sharpness: Float)]) {
        guard supportsHaptics else {
            lightImpact.impactOccurred(intensity: 0.7)
            return
        }
        if engine == nil {
            prepareEngineIfSupported()
        }
        guard let engine else {
            lightImpact.impactOccurred(intensity: 0.7)
            return
        }

        do {
            try engine.start()
            let events = beats.map { beat in
                CHHapticEvent(
                    eventType: .hapticTransient,
                    parameters: [
                        CHHapticEventParameter(parameterID: .hapticIntensity, value: beat.intensity),
                        CHHapticEventParameter(parameterID: .hapticSharpness, value: beat.sharpness),
                    ],
                    relativeTime: beat.time
                )
            }
            let pattern = try CHHapticPattern(events: events, parameters: [])
            let player = try engine.makePlayer(with: pattern)
            try player.start(atTime: 0)
        } catch {
            lightImpact.impactOccurred(intensity: 0.7)
        }
    }
}
