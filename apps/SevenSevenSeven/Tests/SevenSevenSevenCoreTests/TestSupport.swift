import Foundation

/// Tests/SevenSevenSevenCoreTests/X.swift -> repo root is five levels up.
func repoRootURL() -> URL {
    URL(fileURLWithPath: #filePath)
        .deletingLastPathComponent()  // SevenSevenSevenCoreTests
        .deletingLastPathComponent()  // Tests
        .deletingLastPathComponent()  // SevenSevenSeven
        .deletingLastPathComponent()  // apps
        .deletingLastPathComponent()  // repo root
}

func realGraphURL() -> URL {
    repoRootURL().appendingPathComponent("data/graph.json")
}
