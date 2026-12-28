import SwiftUI
import UIKit

public struct ContentView: View {
    @ObservedObject var bridge: WebGameBridge
    @ObservedObject private var power = ThermalPowerManager.shared

    public init(bridge: WebGameBridge) {
        self.bridge = bridge
    }

    public var body: some View {
        ZStack(alignment: .top) {
            SecondHomeWebView(bridge: bridge)
                .ignoresSafeArea()

            // Subtle comic cooling indicator only when iOS reports serious/critical heat
            if power.isThermallyThrottled {
                HStack(spacing: 6) {
                    Image(systemName: "leaf.fill")
                        .font(.system(size: 11, weight: .bold))
                        .foregroundStyle(Color(red: 0.35, green: 0.56, blue: 0.25))
                    Text("Cool Mode Active")
                        .font(.system(size: 11, weight: .heavy, design: .rounded))
                        .foregroundStyle(Color(red: 0.23, green: 0.16, blue: 0.13))
                }
                .padding(.horizontal, 12)
                .padding(.vertical, 5)
                .background(Color(red: 0.96, green: 0.98, blue: 0.94))
                .clipShape(Capsule())
                .overlay(
                    Capsule()
                        .stroke(Color(red: 0.23, green: 0.16, blue: 0.13), lineWidth: 2)
                )
                .padding(.top, 8)
                .allowsHitTesting(false)
                .transition(.opacity)
            }

            // Warm cream comic splash fades smoothly once the WebView reports ready
            if !bridge.isWebReady {
                ZStack {
                    Color(red: 1.0, green: 0.984, blue: 0.949)
                        .ignoresSafeArea()
                    VStack(spacing: 12) {
                        Image(systemName: "house.fill")
                            .font(.system(size: 46, weight: .bold))
                            .foregroundStyle(Color(red: 0.91, green: 0.48, blue: 0.53))
                        Text("Second Home")
                            .font(.system(size: 26, weight: .bold, design: .rounded))
                            .foregroundStyle(Color(red: 0.23, green: 0.16, blue: 0.13))
                        Text("Warming up the kettle...")
                            .font(.system(size: 13, weight: .semibold, design: .rounded))
                            .foregroundStyle(Color(red: 0.43, green: 0.31, blue: 0.25))
                    }
                }
                .transition(.opacity)
            }
        }
        .animation(.easeOut(duration: 0.28), value: bridge.isWebReady)
        .animation(.easeInOut(duration: 0.2), value: power.isThermallyThrottled)
        .sheet(item: $bridge.sharePayload) { item in
            ShareSheet(items: [item.message, item.url])
        }
    }
}

private struct ShareSheet: UIViewControllerRepresentable {
    let items: [Any]

    func makeUIViewController(context: Context) -> UIActivityViewController {
        UIActivityViewController(activityItems: items, applicationActivities: nil)
    }

    func updateUIViewController(_ uiViewController: UIActivityViewController, context: Context) {}
}
