import Foundation

/// Finds `data/graph.json`. The binary sits at different depths below the repo
/// depending on whether it runs from .build/debug or from inside a .app bundle,
/// so the location is discovered rather than assumed.
public enum GraphLocator {
    public static let userDefaultsKey = "graphFilePath"

    public static func searchUpward(from start: URL, maxLevels: Int = 8) -> URL? {
        var directory = start.standardizedFileURL
        for _ in 0...maxLevels {
            let candidate = directory.appendingPathComponent("data/graph.json")
            if FileManager.default.fileExists(atPath: candidate.path) {
                return candidate
            }
            let parent = directory.deletingLastPathComponent().standardizedFileURL
            if parent == directory { return nil }
            directory = parent
        }
        return nil
    }

    /// Resolution order: remembered choice, then upward walk. A nil result means
    /// the caller must prompt with an open panel.
    public static func locate(
        defaults: UserDefaults = .standard,
        executableDirectory: URL = Bundle.main.bundleURL
    ) -> URL? {
        if let saved = defaults.string(forKey: userDefaultsKey),
           FileManager.default.fileExists(atPath: saved) {
            return URL(fileURLWithPath: saved)
        }
        return searchUpward(from: executableDirectory)
    }

    public static func remember(_ url: URL, defaults: UserDefaults = .standard) {
        defaults.set(url.path, forKey: userDefaultsKey)
    }
}
