import Testing
import Foundation
@testable import SevenSevenSevenCore

@Test func findsTheGraphByWalkingUpFromANestedDirectory() throws {
    let root = URL(fileURLWithPath: NSTemporaryDirectory())
        .appendingPathComponent("locator-\(UUID().uuidString)")
    let dataDir = root.appendingPathComponent("data")
    let nested = root.appendingPathComponent("apps/App/.build/debug")
    try FileManager.default.createDirectory(at: dataDir, withIntermediateDirectories: true)
    try FileManager.default.createDirectory(at: nested, withIntermediateDirectories: true)
    defer { try? FileManager.default.removeItem(at: root) }

    let graph = dataDir.appendingPathComponent("graph.json")
    try Data(#"{"nodes":[],"edges":[]}"#.utf8).write(to: graph)

    // Compare paths rather than URLs: NSTemporaryDirectory resolves through a
    // /private symlink, so two URLs for the same file can differ.
    let found = GraphLocator.searchUpward(from: nested)
    #expect(found?.standardizedFileURL.path == graph.standardizedFileURL.path)
}

@Test func returnsNilWhenNoGraphExistsAbove() throws {
    let root = URL(fileURLWithPath: NSTemporaryDirectory())
        .appendingPathComponent("locator-empty-\(UUID().uuidString)")
    try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
    defer { try? FileManager.default.removeItem(at: root) }

    #expect(GraphLocator.searchUpward(from: root, maxLevels: 3) == nil)
}

@Test func stopsAfterTheLevelLimit() throws {
    let root = URL(fileURLWithPath: NSTemporaryDirectory())
        .appendingPathComponent("locator-deep-\(UUID().uuidString)")
    let dataDir = root.appendingPathComponent("data")
    let deep = root.appendingPathComponent("a/b/c/d/e")
    try FileManager.default.createDirectory(at: dataDir, withIntermediateDirectories: true)
    try FileManager.default.createDirectory(at: deep, withIntermediateDirectories: true)
    defer { try? FileManager.default.removeItem(at: root) }
    try Data(#"{"nodes":[],"edges":[]}"#.utf8)
        .write(to: dataDir.appendingPathComponent("graph.json"))

    #expect(GraphLocator.searchUpward(from: deep, maxLevels: 2) == nil)
    #expect(GraphLocator.searchUpward(from: deep, maxLevels: 6) != nil)
}
