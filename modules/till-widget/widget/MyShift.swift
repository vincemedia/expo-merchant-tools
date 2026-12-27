import SwiftUI
import WidgetKit

private struct Summary: Decodable {
  let asOf: Double
  let mode, headline, detail, action: String
  let urgent: Bool

  var expiry: Date { Date(timeIntervalSince1970: asOf / 1000 + 7200) }

  static let sample = Summary(asOf: Date().timeIntervalSince1970 * 1000, mode: "Demo",
                              headline: "€128.50", detail: "16 payments", action: "New sale", urgent: false)

  static func read() -> Summary? {
    guard let bundle = Bundle.main.bundleIdentifier,
          let folder = FileManager.default.containerURL(
            forSecurityApplicationGroupIdentifier: "group.\(bundle.dropLast(".MyShift".count)).widgets"),
          let data = try? Data(contentsOf: folder.appendingPathComponent("shift.json")),
          let summary = try? JSONDecoder().decode(Self.self, from: data),
          summary.expiry > Date(), summary.expiry.timeIntervalSinceNow <= 7200
    else { return nil }
    return summary
  }
}

private struct Entry: TimelineEntry {
  let date: Date
  let summary: Summary?
}

private struct Provider: TimelineProvider {
  func placeholder(in context: Context) -> Entry { Entry(date: Date(), summary: .sample) }

  func getSnapshot(in context: Context, completion: @escaping (Entry) -> Void) {
    completion(Entry(date: Date(), summary: context.isPreview ? .sample : .read()))
  }

  func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
    let summary = Summary.read()
    var entries = [Entry(date: Date(), summary: summary)]
    if let summary { entries.append(Entry(date: summary.expiry, summary: nil)) }
    completion(Timeline(entries: entries, policy: .never))
  }
}

private struct ShiftView: View {
  let summary: Summary?
  @Environment(\.widgetFamily) private var family
  @Environment(\.colorScheme) private var scheme
  private let gold = Color(red: 1, green: 0.69, blue: 0)
  private var paper: Color {
    scheme == .dark ? Color(white: 0.105) : Color(red: 0.97, green: 0.965, blue: 0.945)
  }
  private var symbol: String { summary?.urgent == true ? "exclamationmark.circle.fill" : "bag.fill" }
  private var lockTitle: String {
    guard let mode = summary?.mode, !mode.isEmpty else { return "My shift" }
    return "\(mode) · My shift"
  }
  private var action: String { summary?.action ?? "Open till" }

  @ViewBuilder private var content: some View {
    if family == .accessoryRectangular {
      VStack(alignment: .leading, spacing: 2) {
        Label(lockTitle, systemImage: symbol).font(.caption.bold())
        Text(action + " ›").font(.headline)
      }
    } else {
      VStack(alignment: .leading, spacing: 8) {
        HStack(spacing: 7) {
          Image(systemName: symbol).font(.system(size: 15, weight: .bold))
            .foregroundStyle(.black).frame(width: 29, height: 29)
            .background(gold, in: RoundedRectangle(cornerRadius: 9))
          Text("My shift").font(.system(.headline, design: .rounded))
          Spacer(minLength: 4)
          if let s = summary {
            Text((s.mode.isEmpty ? "Updated " : s.mode + " · ") +
              Date(timeIntervalSince1970: s.asOf / 1000).formatted(date: .omitted, time: .shortened))
              .font(.caption.weight(.medium)).foregroundStyle(.secondary)
          }
        }
        Spacer(minLength: 0)
        Text(summary?.headline ?? "Merchant Tools")
          .font(.system(size: 35, weight: .bold, design: .rounded)).monospacedDigit().privacySensitive()
        HStack(spacing: 6) {
          Text(summary?.detail ?? "See your latest shift").font(.subheadline.weight(.medium))
            .foregroundStyle(.secondary).privacySensitive()
          Spacer(minLength: 0)
          HStack(spacing: 5) {
            Text(action)
            Image(systemName: "arrow.up.right").font(.caption.bold())
          }.font(.system(.subheadline, design: .rounded).bold())
            .padding(.horizontal, 12).padding(.vertical, 7).foregroundStyle(.black)
            .background(gold, in: Capsule())
        }
      }
    }
  }

  @ViewBuilder private var card: some View {
    if #available(iOSApplicationExtension 17.0, *) {
      content.containerBackground(for: .widget) { family == .systemMedium ? paper : Color.clear }
    } else if family == .systemMedium {
      content.padding(16).background(paper)
    } else {
      content
    }
  }

  var body: some View {
    card.lineLimit(1).minimumScaleFactor(0.55)
      .widgetURL(URL(string: "merchanttools:///?widget=shift"))
  }
}

@main
struct MyShift: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "MyShift", provider: Provider()) { entry in
      ShiftView(summary: entry.summary)
    }
    .configurationDisplayName("My Shift")
    .description("See your shift at a glance and jump back into the till.")
    .supportedFamilies([.systemMedium, .accessoryRectangular])
  }
}
