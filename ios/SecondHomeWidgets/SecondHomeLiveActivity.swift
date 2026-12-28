import ActivityKit
import WidgetKit
import SwiftUI

struct SecondHomeLiveActivity: Widget {
    private let ink = Color(red: 0.23, green: 0.16, blue: 0.13)
    private let cream = Color(red: 1.0, green: 0.984, blue: 0.949)
    private let rose = Color(red: 0.91, green: 0.48, blue: 0.53)
    private let honey = Color(red: 0.96, green: 0.77, blue: 0.32)
    private let matcha = Color(red: 0.58, green: 0.75, blue: 0.45)

    var body: some WidgetConfiguration {
        ActivityConfiguration(for: SecondHomeActivityAttributes.self) { context in
            // Lock Screen / Notification Center Banner
            VStack(alignment: .leading, spacing: 8) {
                HStack(spacing: 8) {
                    Image(systemName: context.state.partnerOnline ? "heart.fill" : "house.fill")
                        .font(.system(size: 16, weight: .bold))
                        .foregroundStyle(rose)
                    Text("Second Home")
                        .font(.system(size: 14, weight: .bold, design: .rounded))
                        .foregroundStyle(ink)
                    Spacer()
                    Text("Day \(context.state.cozyDays)")
                        .font(.system(size: 12, weight: .heavy, design: .rounded))
                        .foregroundStyle(ink)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 3)
                        .background(honey.opacity(0.65))
                        .clipShape(Capsule())
                        .overlay(Capsule().stroke(ink, lineWidth: 1.5))
                }

                Text(context.state.statusText)
                    .font(.system(size: 13, weight: .semibold, design: .rounded))
                    .foregroundStyle(ink.opacity(0.85))
                    .lineLimit(1)

                HStack(spacing: 8) {
                    VStack(alignment: .leading, spacing: 3) {
                        HStack {
                            Text("Dream Jar")
                                .font(.system(size: 10.5, weight: .bold, design: .rounded))
                                .foregroundStyle(ink.opacity(0.7))
                            Spacer()
                            Text("\(context.state.dreamJarCurrent)/\(context.state.dreamJarCost)")
                                .font(.system(size: 10.5, weight: .heavy, design: .rounded))
                                .foregroundStyle(ink)
                        }
                        ProgressView(value: Double(min(100, max(0, context.state.dreamJarPercent))), total: 100)
                            .tint(honey)
                    }
                    Link(destination: URL(string: "secondhome://nudge")!) {
                        Text("Nudge")
                            .font(.system(size: 11.5, weight: .heavy, design: .rounded))
                            .foregroundStyle(ink)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 5)
                            .background(rose.opacity(0.32))
                            .clipShape(Capsule())
                            .overlay(Capsule().stroke(ink, lineWidth: 1.5))
                    }
                }
            }
            .padding(14)
            .activityBackgroundTint(cream)
            .activitySystemActionForegroundColor(ink)
        } dynamicIsland: { context in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    HStack(spacing: 6) {
                        Image(systemName: context.state.partnerOnline ? "heart.fill" : "cup.and.saucer.fill")
                            .foregroundStyle(rose)
                        VStack(alignment: .leading, spacing: 1) {
                            Text(context.attributes.partnerName)
                                .font(.system(size: 13, weight: .bold, design: .rounded))
                            Text(context.state.activeRoomLabel)
                                .font(.system(size: 10.5, weight: .semibold, design: .rounded))
                                .foregroundStyle(.secondary)
                        }
                    }
                }
                DynamicIslandExpandedRegion(.trailing) {
                    HStack(spacing: 4) {
                        Image(systemName: "flame.fill")
                            .foregroundStyle(honey)
                        Text("Day \(context.state.cozyDays)")
                            .font(.system(size: 12.5, weight: .heavy, design: .rounded))
                    }
                }
                DynamicIslandExpandedRegion(.center) {
                    Text(context.state.statusText)
                        .font(.system(size: 11.5, weight: .semibold, design: .rounded))
                        .lineLimit(1)
                }
                DynamicIslandExpandedRegion(.bottom) {
                    HStack(spacing: 10) {
                        VStack(alignment: .leading, spacing: 3) {
                            Text("Dream Jar \(context.state.dreamJarPercent)%")
                                .font(.system(size: 10, weight: .bold, design: .rounded))
                            ProgressView(value: Double(min(100, max(0, context.state.dreamJarPercent))), total: 100)
                                .tint(honey)
                        }
                        Link(destination: URL(string: "secondhome://nudge")!) {
                            Label("Nudge", systemImage: "heart.fill")
                                .font(.system(size: 11, weight: .bold, design: .rounded))
                                .padding(.horizontal, 10)
                                .padding(.vertical, 5)
                                .background(rose.opacity(0.28))
                                .clipShape(Capsule())
                        }
                        Link(destination: URL(string: "secondhome://room/\(context.attributes.roomCode)")!) {
                            Label("Open", systemImage: "house.fill")
                                .font(.system(size: 11, weight: .bold, design: .rounded))
                                .padding(.horizontal, 10)
                                .padding(.vertical, 5)
                                .background(matcha.opacity(0.32))
                                .clipShape(Capsule())
                        }
                    }
                    .padding(.top, 4)
                }
            } compactLeading: {
                Image(systemName: context.state.partnerOnline ? "heart.fill" : "house.fill")
                    .foregroundStyle(context.state.partnerOnline ? rose : matcha)
            } compactTrailing: {
                Text("D\(context.state.cozyDays)")
                    .font(.system(size: 12, weight: .heavy, design: .rounded))
                    .foregroundStyle(honey)
            } minimal: {
                Image(systemName: "heart.fill")
                    .foregroundStyle(rose)
            }
            .widgetURL(URL(string: "secondhome://room/\(context.attributes.roomCode)"))
            .keylineTint(rose)
        }
    }
}
