import Testing
import Foundation
@testable import SevenSevenSevenCore

actor Fired {
    private(set) var value = false
    func mark() { value = true }
}

@Test func firesWhenTheWatchedFileIsRewritten() async throws {
    let temp = URL(fileURLWithPath: NSTemporaryDirectory())
        .appendingPathComponent("watch-\(UUID().uuidString).json")
    try Data("{}".utf8).write(to: temp)
    defer { try? FileManager.default.removeItem(at: temp) }

    let fired = Fired()
    let monitor = GraphFileMonitor(url: temp, debounce: .milliseconds(50)) {
        Task { await fired.mark() }
    }
    monitor.start()
    defer { monitor.stop() }

    try await Task.sleep(for: .milliseconds(150))
    try Data(#"{"nodes":[],"edges":[]}"#.utf8).write(to: temp)
    try await Task.sleep(for: .milliseconds(600))

    #expect(await fired.value)
}

@Test func firesWhenTheFileIsReplacedRatherThanRewritten() async throws {
    let temp = URL(fileURLWithPath: NSTemporaryDirectory())
        .appendingPathComponent("replace-\(UUID().uuidString).json")
    try Data("{}".utf8).write(to: temp)
    defer { try? FileManager.default.removeItem(at: temp) }

    let fired = Fired()
    let monitor = GraphFileMonitor(url: temp, debounce: .milliseconds(50)) {
        Task { await fired.mark() }
    }
    monitor.start()
    defer { monitor.stop() }
    try await Task.sleep(for: .milliseconds(150))

    // Atomic replace: write a sibling then swap it over the target. This
    // invalidates the original descriptor, so the monitor must re-arm.
    let sibling = temp.deletingLastPathComponent()
        .appendingPathComponent("tmp-\(UUID().uuidString)")
    try Data(#"{"nodes":[],"edges":[]}"#.utf8).write(to: sibling)
    _ = try FileManager.default.replaceItemAt(temp, withItemAt: sibling)
    try await Task.sleep(for: .milliseconds(800))

    #expect(await fired.value)
}
