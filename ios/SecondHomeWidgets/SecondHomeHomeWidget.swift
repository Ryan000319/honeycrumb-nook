import WidgetKit
import SwiftUI

struct SecondHomeEntry: TimelineEntry {
    let date: Date
    let snapshot: SecondHomeSnapshot
}

struct SecondHomeProvider: TimelineProvider {
    func placeholder(in context: Context) -> SecondHomeEntry {
        SecondHomeEntry(date: Date(), snapshot: .placeholder)
    }

    func getSnapshot(in context: Context, completion: @escaping (SecondHomeEntry) -> Void) {
        completion(SecondHomeEntry(date: Date(), snapshot: AppGroupStore.shared.loadSnapshot()))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<SecondHomeEntry>) -> Void) {
        let entry = SecondHomeEntry(date: Date(), snapshot: AppGroupStore.shared.loadSnapshot())
        // Refresh gently every 30 minutes to minimize widget battery overhead
        let nextRefresh = Calendar.current.date(byAdding: .minute, value: 30, to: Date()) ?? Date().addingTimeInterval(1800)
        completion(Timeline(entries: [entry], policy: .after(nextRefresh)))
    }
}

struct SecondHomeHomeWidgetEntryView: View {
    @Environment(\.widgetFamily) private var family
    var entry: SecondHomeEntry

    private let ink = Color(red: 0.23, green: 0.16, blue: 0.13)
    private let cream = Color(red: 1.0, green: 0.984, blue: 0.949)
    private let rose = Color(red: 0.91, green: 0.48, blue: 0.53)
    private let honey = Color(red: 0.96, green: 0.77, blue: 0.32)
    private let matcha = Color(red: 0.58, green: 0.75, blue: 0.45)

    var body: some View {
        switch family {
        case .systemSmall:
            smallView
        case .systemMedium:
            mediumView
        case .accessoryCircular:
            accessoryCircularView
        case .accessoryRectangular:
            accessoryRectangularView
        case .accessoryInline:
            Text("Day \(entry.snapshot.cozyDays) | Jar \(entry.snapshot.dreamJarPercent)%")
        default:
            smallView
        }
    }

    private var smallView: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Image(systemName: entry.snapshot.partnerOnline ? "heart.fill" : "house.fill")
                    .font(.system(size: 16, weight: .bold))
                    .foregroundStyle(rose)
                Spacer()
                Text("D\(entry.snapshot.cozyDays)")
                    .font(.system(size: 12, weight: .heavy, design: .rounded))
                    .foregroundStyle(ink)
                    .padding(.horizontal, 7)
                    .padding(.vertical, 2)
                    .background(honey.opacity(0.65))
                    .clipShape(Capsule())
                    .overlay(Capsule().stroke(ink, lineWidth: 1.5))
            }

            Spacer(minLength: 0)

            Text(entry.snapshot.partnerName)
                .font(.system(size: 15, weight: .bold, design: .rounded))
                .foregroundStyle(ink)
                .lineLimit(1)
            Text(entry.snapshot.activeRoomLabel)
                .font(.system(size: 11.5, weight: .semibold, design: .rounded))
                .foregroundStyle(ink.opacity(0.7))

            ProgressView(value: Double(min(100, max(0, entry.snapshot.dreamJarPercent))), total: 100)
                .tint(honey)
            Text("Jar \(entry.snapshot.dreamJarCurrent)/\(entry.snapshot.dreamJarCost)")
                .font(.system(size: 10, weight: .heavy, design: .rounded))
                .foregroundStyle(ink.opacity(0.75))
        }
        .padding(14)
        .containerBackground(cream, for: .widget)
        .widgetURL(URL(string: "secondhome://room/\(entry.snapshot.roomCode)"))
    }

    private var mediumView: some View {
        HStack(spacing: 14) {
            VStack(alignment: .leading, spacing: 6) {
                HStack(spacing: 6) {
                    Image(systemName: entry.snapshot.partnerOnline ? "heart.fill" : "house.fill")
                        .foregroundStyle(rose)
                    Text("Second Home")
                        .font(.system(size: 14, weight: .bold, design: .rounded))
                        .foregroundStyle(ink)
                }
                Text(entry.snapshot.statusText)
                    .font(.system(size: 12.5, weight: .semibold, design: .rounded))
                    .foregroundStyle(ink.opacity(0.8))
                    .lineLimit(2)

                Spacer(minLength: 0)

                HStack(spacing: 6) {
                    Link(destination: URL(string: "secondhome://nudge")!) {
                        Text("Nudge")
                            .font(.system(size: 11, weight: .heavy, design: .rounded))
                            .foregroundStyle(ink)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 5)
                            .background(rose.opacity(0.32))
                            .clipShape(Capsule())
                            .overlay(Capsule().stroke(ink, lineWidth: 1.5))
                    }
                    Link(destination: URL(string: "secondhome://play")!) {
                        Text("Play")
                            .font(.system(size: 11, weight: .heavy, design: .rounded))
                            .foregroundStyle(ink)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 5)
                            .background(matcha.opacity(0.38))
                            .clipShape(Capsule())
                            .overlay(Capsule().stroke(ink, lineWidth: 1.5))
                    }
                }
            }

            VStack(alignment: .trailing, spacing: 6) {
                Text("Day \(entry.snapshot.cozyDays)")
                    .font(.system(size: 16, weight: .heavy, design: .rounded))
                    .foregroundStyle(ink)
                    .padding(.horizontal, 10)
                    .padding(.vertical, 4)
                    .background(honey.opacity(0.75))
                    .clipShape(Capsule())
                    .overlay(Capsule().stroke(ink, lineWidth: 1.5))

                Spacer(minLength: 0)

                VStack(alignment: .trailing, spacing: 3) {
                    Text("Dream Jar \(entry.snapshot.dreamJarPercent)%")
                        .font(.system(size: 10.5, weight: .bold, design: .rounded))
                        .foregroundStyle(ink.opacity(0.75))
                    ProgressView(value: Double(min(100, max(0, entry.snapshot.dreamJarPercent))), total: 100)
                        .tint(honey)
                        .frame(width: 96)
                    Text("Pet: \(entry.snapshot.activePetName)")
                        .font(.system(size: 10, weight: .bold, design: .rounded))
                        .foregroundStyle(ink.opacity(0.65))
                }
            }
        }
        .padding(14)
        .containerBackground(cream, for: .widget)
        .widgetURL(URL(string: "secondhome://room/\(entry.snapshot.roomCode)"))
    }

    private var accessoryCircularView: some View {
        Gauge(value: Double(min(100, max(0, entry.snapshot.dreamJarPercent))), in: 0...100) {
            Image(systemName: "heart.fill")
        } currentValueLabel: {
            Text("\(entry.snapshot.cozyDays)")
                .font(.system(size: 11, weight: .bold, design: .rounded))
        }
        .gaugeStyle(.accessoryCircular)
        .containerBackground(for: .widget) { Color.clear }
    }

    private var accessoryRectangularView: some View {
        VStack(alignment: .leading, spacing: 2) {
            HStack(spacing: 4) {
                Image(systemName: "heart.fill")
                Text("Day \(entry.snapshot.cozyDays) with \(entry.snapshot.partnerName)")
                    .font(.system(size: 12, weight: .bold, design: .rounded))
            }
            Text("\(entry.snapshot.activeRoomLabel) | Jar \(entry.snapshot.dreamJarPercent)%")
                .font(.system(size: 11, weight: .semibold, design: .rounded))
            ProgressView(value: Double(min(100, max(0, entry.snapshot.dreamJarPercent))), total: 100)
        }
        .containerBackground(for: .widget) { Color.clear }
    }
}

struct SecondHomeHomeWidget: Widget {
    let kind: String = "SecondHomeHomeWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: SecondHomeProvider()) { entry in
            SecondHomeHomeWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Second Home")
        .description("See your Cozy Days streak, Dream Jar progress, and partner status at a glance.")
        .supportedFamilies([
            .systemSmall,
            .systemMedium,
            .accessoryCircular,
            .accessoryRectangular,
            .accessoryInline,
        ])
    }
}
