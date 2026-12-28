import Foundation
import UIKit
import Combine

@MainActor
public final class ThermalPowerManager: ObservableObject {
    public static let shared = ThermalPowerManager()

    @Published public private(set) var currentProfile: PowerProfilePayload
    @Published public private(set) var isThermallyThrottled: Bool = false

    private var cancellables = Set<AnyCancellable>()
    private var onChange: ((PowerProfilePayload) -> Void)?

    private init() {
        UIDevice.current.isBatteryMonitoringEnabled = true
        let initial = Self.readCurrentProfile()
        self.currentProfile = initial
        self.isThermallyThrottled = initial.thermalState == "serious" || initial.thermalState == "critical"
        observeSystemSignals()
    }

    public func setChangeHandler(_ handler: @escaping (PowerProfilePayload) -> Void) {
        self.onChange = handler
        handler(currentProfile)
    }

    private func observeSystemSignals() {
        let nc = NotificationCenter.default
        let names: [Notification.Name] = [
            ProcessInfo.thermalStateDidChangeNotification,
            Notification.Name.NSProcessInfoPowerStateDidChange,
            UIDevice.batteryLevelDidChangeNotification,
            UIDevice.batteryStateDidChangeNotification,
            UIAccessibility.reduceMotionStatusDidChangeNotification,
        ]
        for name in names {
            nc.publisher(for: name)
                .receive(on: DispatchQueue.main)
                .sink { [weak self] _ in
                    self?.refresh()
                }
                .store(in: &cancellables)
        }
    }

    public func refresh() {
        let next = Self.readCurrentProfile()
        if next != currentProfile {
            currentProfile = next
            isThermallyThrottled = next.thermalState == "serious" || next.thermalState == "critical"
            onChange?(next)
        }
    }

    public static func readCurrentProfile() -> PowerProfilePayload {
        let thermal: String
        switch ProcessInfo.processInfo.thermalState {
        case .nominal: thermal = "nominal"
        case .fair: thermal = "fair"
        case .serious: thermal = "serious"
        case .critical: thermal = "critical"
        @unknown default: thermal = "nominal"
        }

        let lowPower = ProcessInfo.processInfo.isLowPowerModeEnabled
        let rawBattery = UIDevice.current.batteryLevel
        let battery = (UIDevice.current.batteryState == .charging || UIDevice.current.batteryState == .full)
            ? -1.0
            : (rawBattery >= 0 ? Double(rawBattery) : -1.0)
        let reduceMotion = UIAccessibility.isReduceMotionEnabled

        return PowerProfilePayload(
            thermalState: thermal,
            lowPowerMode: lowPower,
            batteryLevel: battery,
            reduceMotion: reduceMotion
        )
    }
}
