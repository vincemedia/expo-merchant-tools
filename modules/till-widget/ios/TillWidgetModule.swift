import ExpoModulesCore
import WidgetKit

public class TillWidgetModule: Module {
  public func definition() -> ModuleDefinition {
    Name("TillWidget")
    Function("publish") { (snapshot: String) in
      guard let identifier = Bundle.main.bundleIdentifier,
            let group = FileManager.default.containerURL(
              forSecurityApplicationGroupIdentifier: "group.\(identifier).widgets"
            ) else { return }
      let file = group.appendingPathComponent("shift.json")
      if snapshot.isEmpty {
        try? FileManager.default.removeItem(at: file)
      } else {
        do {
          try Data(snapshot.utf8).write(to: file, options: [.atomic, .completeFileProtection])
          var url = file
          var properties = URLResourceValues()
          properties.isExcludedFromBackup = true
          try? url.setResourceValues(properties)
        } catch {
          try? FileManager.default.removeItem(at: file)
        }
      }
      WidgetCenter.shared.reloadTimelines(ofKind: "MyShift")
    }
  }
}
