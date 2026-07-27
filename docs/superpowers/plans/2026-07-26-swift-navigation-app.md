# Swift Navigation App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a read-only SwiftUI macOS app that displays the Tree of Life as canonical geometry and lets the user travel through the 777 correspondence graph.

**Architecture:** A Swift Package at `apps/SevenSevenSeven/` with two targets — `SevenSevenSevenCore`, a library holding every model, store, and view, and `SevenSevenSeven`, a thin executable containing only the `@main` entry point. Tests import the library. The app never writes to the graph.

**Tech Stack:** Swift 6.2, SwiftUI, Swift Testing (`import Testing`), AppKit for `NSOpenPanel` and activation policy, Dispatch for file watching. No third-party dependencies.

**Reference:** `docs/superpowers/specs/2026-07-26-swift-navigation-app-design.md`

---

## Two structural decisions

**Library plus thin executable.** An SPM `executableTarget` fails to link without an entry point, so a single-target package cannot compile — and therefore cannot be tested — until the `@main` App exists. Putting the logic in a library target sidesteps this entirely: the library builds and tests standalone from Task 2 onward, and the executable stays a five-line shell. Only `RootView` needs `public` visibility; everything else is internal and reached by tests through `@testable import`.

**Leaf-first view order.** Views are built `Theme` → `TravelHistory` → `TreeView` → `NodeDetailView` → `SearchField` → `RootView`. `RootView` references the other three, so building it earlier would break compilation of the whole module including the test target, stranding the red phase of every task after it. Document order equals execution order throughout — never skip ahead.

---

## File Structure

| File | Target | Responsibility |
|---|---|---|
| `Package.swift` | — | Manifest: library, executable, test target |
| `Sources/SevenSevenSeven/main.swift` | exe | `@main` App, activation policy, window config |
| `Sources/SevenSevenSevenCore/Models/JSONValue.swift` | lib | Codable sum type for the open `metadata` bag |
| `Sources/SevenSevenSevenCore/Models/GraphModels.swift` | lib | `Node`, `Edge`, `Graph`, and the three enums |
| `Sources/SevenSevenSevenCore/Store/GraphLocator.swift` | lib | Pure path resolution — upward walk for `data/graph.json` |
| `Sources/SevenSevenSevenCore/Store/GraphStore.swift` | lib | Decode, index, traverse, search, reload |
| `Sources/SevenSevenSevenCore/Store/GraphFileMonitor.swift` | lib | `DispatchSource` watch with re-arm on replace |
| `Sources/SevenSevenSevenCore/Store/TreeLayout.swift` | lib | Canonical Sephiroth coordinates |
| `Sources/SevenSevenSevenCore/Views/Theme.swift` | lib | Colour constants |
| `Sources/SevenSevenSevenCore/Views/TravelHistory.swift` | lib | Back/forward stack, pure and testable |
| `Sources/SevenSevenSevenCore/Views/TreeView.swift` | lib | Tree rendering and interaction |
| `Sources/SevenSevenSevenCore/Views/NodeDetailView.swift` | lib | Grouped correspondences, contested marking |
| `Sources/SevenSevenSevenCore/Views/SearchField.swift` | lib | Toolbar search + results popover |
| `Sources/SevenSevenSevenCore/Views/RootView.swift` | lib | Split view shell, selection state, error surfaces |
| `make-app.sh` | — | Bundles the binary into `SevenSevenSeven.app` |

Tests live in `Tests/SevenSevenSevenCoreTests/`.

**All commands below run from `apps/SevenSevenSeven/` unless stated otherwise.**

---

## Task 1: Package scaffold

**Files:**
- Create: `apps/SevenSevenSeven/Package.swift`
- Create: `apps/SevenSevenSeven/Sources/SevenSevenSevenCore/Placeholder.swift`
- Create: `apps/SevenSevenSeven/Sources/SevenSevenSeven/main.swift`
- Create: `apps/SevenSevenSeven/Tests/SevenSevenSevenCoreTests/ScaffoldTests.swift`

- [ ] **Step 1: Create `Package.swift`**

```swift
// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "SevenSevenSeven",
    platforms: [.macOS(.v14)],
    targets: [
        .target(name: "SevenSevenSevenCore"),
        .executableTarget(name: "SevenSevenSeven", dependencies: ["SevenSevenSevenCore"]),
        .testTarget(name: "SevenSevenSevenCoreTests", dependencies: ["SevenSevenSevenCore"]),
    ]
)
```

- [ ] **Step 2: Create a placeholder in the library**

`Sources/SevenSevenSevenCore/Placeholder.swift`:

```swift
public enum Placeholder {
    public static let ok = true
}
```

- [ ] **Step 3: Create the executable entry point**

`Sources/SevenSevenSeven/main.swift`. It shows a placeholder until Task 15 swaps in `RootView`.

```swift
import SwiftUI
import AppKit

@main
struct SevenSevenSevenApp: App {
    init() {
        // A bare SPM executable launches as an accessory process with no Dock
        // icon and no menu bar focus. This makes it behave like a normal app.
        NSApplication.shared.setActivationPolicy(.regular)
        NSApplication.shared.activate(ignoringOtherApps: true)
    }

    var body: some Scene {
        WindowGroup("777") {
            Text("777")
                .frame(minWidth: 1000, minHeight: 700)
                .preferredColorScheme(.dark)
        }
    }
}
```

A file named `main.swift` normally implies top-level code, which conflicts with `@main`. SwiftPM only applies that rule to the file literally named `main.swift` in an executable target — so name this file `SevenSevenSevenApp.swift` instead. Create it at `Sources/SevenSevenSeven/SevenSevenSevenApp.swift` and do **not** create a `main.swift`.

- [ ] **Step 4: Write the scaffold test**

`Tests/SevenSevenSevenCoreTests/ScaffoldTests.swift`:

```swift
import Testing
@testable import SevenSevenSevenCore

@Test func packageBuildsAndTestsRun() {
    #expect(Placeholder.ok)
}
```

- [ ] **Step 5: Build and test**

Run: `swift build && swift test`
Expected: build SUCCESS, 1 test PASS. This task verifies the toolchain, not behaviour — it is the one task without a red phase.

- [ ] **Step 6: Commit**

```bash
git add apps/SevenSevenSeven
git commit -m "chore: scaffold SevenSevenSeven package with library and executable targets"
```

---

## Task 2: JSONValue

The `metadata` bag holds integers, strings, and string arrays. `[String: Any]` is not `Codable`, so a sum type is required.

**Files:**
- Create: `Sources/SevenSevenSevenCore/Models/JSONValue.swift`
- Create: `Tests/SevenSevenSevenCoreTests/JSONValueTests.swift`

- [ ] **Step 1: Write the failing test**

```swift
import Testing
import Foundation
@testable import SevenSevenSevenCore

@Test func decodesTheMetadataShapesUsedByTheGraph() throws {
    let json = """
    {"number": 15, "attribution": "Aries", "connects": ["chokmah-qabalah", "tiphareth-qabalah"]}
    """.data(using: .utf8)!

    let decoded = try JSONDecoder().decode([String: JSONValue].self, from: json)

    #expect(decoded["number"]?.intValue == 15)
    #expect(decoded["attribution"]?.stringValue == "Aries")
    #expect(decoded["connects"]?.stringArrayValue == ["chokmah-qabalah", "tiphareth-qabalah"])
}

@Test func roundTripsThroughEncoding() throws {
    let json = #"{"number": 4, "gematria": 72}"#.data(using: .utf8)!
    let decoded = try JSONDecoder().decode([String: JSONValue].self, from: json)
    let reencoded = try JSONEncoder().encode(decoded)
    let again = try JSONDecoder().decode([String: JSONValue].self, from: reencoded)
    #expect(again == decoded)
}

@Test func decodesBoolWithoutCollapsingItToAnInt() throws {
    let json = #"{"flag": true}"#.data(using: .utf8)!
    let decoded = try JSONDecoder().decode([String: JSONValue].self, from: json)
    #expect(decoded["flag"] == .bool(true))
}
```

- [ ] **Step 2: Run to verify it fails**

Run: `swift test --filter JSONValueTests`
Expected: FAIL — `cannot find 'JSONValue' in scope`

- [ ] **Step 3: Implement `JSONValue`**

```swift
import Foundation

/// The schema's `metadata` field is an open bag. This models exactly the JSON
/// value kinds that can appear in it while staying Codable and Hashable.
enum JSONValue: Codable, Hashable, Sendable {
    case string(String)
    case int(Int)
    case double(Double)
    case bool(Bool)
    case array([JSONValue])
    case object([String: JSONValue])
    case null

    init(from decoder: Decoder) throws {
        let container = try decoder.singleValueContainer()
        if container.decodeNil() {
            self = .null
        } else if let value = try? container.decode(Bool.self) {
            self = .bool(value)
        } else if let value = try? container.decode(Int.self) {
            self = .int(value)
        } else if let value = try? container.decode(Double.self) {
            self = .double(value)
        } else if let value = try? container.decode(String.self) {
            self = .string(value)
        } else if let value = try? container.decode([JSONValue].self) {
            self = .array(value)
        } else if let value = try? container.decode([String: JSONValue].self) {
            self = .object(value)
        } else {
            throw DecodingError.dataCorruptedError(
                in: container, debugDescription: "Unsupported JSON value in metadata"
            )
        }
    }

    func encode(to encoder: Encoder) throws {
        var container = encoder.singleValueContainer()
        switch self {
        case .string(let value): try container.encode(value)
        case .int(let value): try container.encode(value)
        case .double(let value): try container.encode(value)
        case .bool(let value): try container.encode(value)
        case .array(let value): try container.encode(value)
        case .object(let value): try container.encode(value)
        case .null: try container.encodeNil()
        }
    }

    var stringValue: String? { if case .string(let v) = self { return v }; return nil }
    var intValue: Int? { if case .int(let v) = self { return v }; return nil }
    var stringArrayValue: [String]? {
        guard case .array(let items) = self else { return nil }
        return items.compactMap(\.stringValue)
    }
}
```

Bool is decoded before Int deliberately — `JSONDecoder` will otherwise read `true` as `1`, which the third test pins down.

- [ ] **Step 4: Run to verify it passes**

Run: `swift test --filter JSONValueTests`
Expected: PASS, 3 tests

- [ ] **Step 5: Commit**

```bash
git add apps/SevenSevenSeven
git commit -m "feat: add JSONValue for the open metadata bag"
```

---

## Task 3: Graph models and the decode contract

This is the boundary between TypeScript and Swift. The test decodes the real `data/graph.json`, not a fixture.

**Files:**
- Create: `Sources/SevenSevenSevenCore/Models/GraphModels.swift`
- Create: `Tests/SevenSevenSevenCoreTests/TestSupport.swift`
- Create: `Tests/SevenSevenSevenCoreTests/DecodeContractTests.swift`
- Delete: `Sources/SevenSevenSevenCore/Placeholder.swift`
- Delete: `Tests/SevenSevenSevenCoreTests/ScaffoldTests.swift`

- [ ] **Step 1: Write the shared test helper**

`#filePath` locates the repo deterministically regardless of where the test binary runs.

`Tests/SevenSevenSevenCoreTests/TestSupport.swift`:

```swift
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
```

- [ ] **Step 2: Write the failing test**

`Tests/SevenSevenSevenCoreTests/DecodeContractTests.swift`:

```swift
import Testing
import Foundation
@testable import SevenSevenSevenCore

@Test func theHelperFindsTheRealGraphFile() {
    #expect(FileManager.default.fileExists(atPath: realGraphURL().path),
            "expected data/graph.json at \(realGraphURL().path)")
}

@Test func decodesTheRealGraphFile() throws {
    let data = try Data(contentsOf: realGraphURL())
    let graph = try JSONDecoder().decode(Graph.self, from: data)

    #expect(graph.nodes.count == 94)
    #expect(graph.edges.count == 108)
}

@Test func everyCategoryAndTraditionInTheDataMapsToAnEnumCase() throws {
    // Decoding at all proves this: an unmapped raw value throws rather than
    // being skipped. This test states the intent explicitly.
    let data = try Data(contentsOf: realGraphURL())
    let graph = try JSONDecoder().decode(Graph.self, from: data)

    #expect(Set(graph.nodes.map(\.category)).contains(.path))
    #expect(Set(graph.nodes.map(\.category)).contains(.hebrewLetter))
    #expect(Set(graph.nodes.map(\.category)).contains(.tarot))
    #expect(Set(graph.edges.compactMap(\.tradition)).contains(.thelemic))
}

@Test func decodingRejectsAnUnknownCategory() throws {
    let json = #"{"nodes":[{"id":"x","label":"X","category":"Sigil","tradition":"Hermetic"}],"edges":[]}"#
    #expect(throws: DecodingError.self) {
        try JSONDecoder().decode(Graph.self, from: Data(json.utf8))
    }
}

@Test func preservesSnakeCaseFieldsAndMetadata() throws {
    let data = try Data(contentsOf: realGraphURL())
    let graph = try JSONDecoder().decode(Graph.self, from: data)

    let path15 = try #require(graph.nodes.first { $0.id == "path-15-heh" })
    #expect(path15.archetypeID == "archetype-15-heh")
    #expect(path15.metadata?["number"]?.intValue == 15)
    #expect(path15.metadata?["connects"]?.stringArrayValue?.count == 2)

    let pathOf = try #require(graph.edges.first { $0.relationshipType == .pathOf })
    #expect(pathOf.notes?.isEmpty == false)
}
```

- [ ] **Step 3: Run to verify it fails**

Run: `swift test --filter DecodeContractTests`
Expected: FAIL — `cannot find 'Graph' in scope`

- [ ] **Step 4: Implement the models**

```swift
import Foundation

enum Category: String, Codable, Hashable, CaseIterable, Sendable {
    case sephirah = "Sephirah"
    case path = "Path"
    case planet = "Planet"
    case element = "Element"
    case tarot = "Tarot"
    case deity = "Deity"
    case color = "Color"
    case metal = "Metal"
    case incense = "Incense"
    case hebrewLetter = "HebrewLetter"
    case number = "Number"
}

enum Tradition: String, Codable, Hashable, CaseIterable, Sendable {
    case hermetic = "Hermetic"
    case thelemic = "Thelemic"
    case qabalah = "Qabalah"
    case norse = "Norse"
    case roman = "Roman"
    case greek = "Greek"
    case egyptian = "Egyptian"
    case universal = "Universal"
}

enum Relationship: String, Codable, Hashable, CaseIterable, Sendable {
    case correspondsTo = "CORRESPONDS_TO"
    case rules = "RULES"
    case exaltsIn = "EXALTS_IN"
    case vibratesTo = "VIBRATES_TO"
    case symbolizes = "SYMBOLIZES"
    case pathOf = "PATH_OF"
    case isAspectOf = "IS_ASPECT_OF"
    case opposes = "OPPOSES"
    case emanatesFrom = "EMANATES_FROM"
    case sharesArchetypeWith = "SHARES_ARCHETYPE_WITH"
}

struct Node: Codable, Identifiable, Hashable, Sendable {
    let id: String
    let label: String
    let category: Category
    let tradition: Tradition
    let description: String?
    let archetypeID: String?
    let metadata: [String: JSONValue]?

    enum CodingKeys: String, CodingKey {
        case id, label, category, tradition, description, metadata
        case archetypeID = "archetype_id"
    }
}

struct Edge: Codable, Hashable, Sendable {
    let source: String
    let target: String
    let relationshipType: Relationship
    let weight: Double
    let inverseLabel: String?
    let bidirectional: Bool
    let tradition: Tradition?
    let notes: String?

    enum CodingKeys: String, CodingKey {
        case source, target, weight, bidirectional, tradition, notes
        case relationshipType = "relationship_type"
        case inverseLabel = "inverse_label"
    }
}

struct Graph: Codable, Sendable {
    let nodes: [Node]
    let edges: [Edge]
}
```

- [ ] **Step 5: Delete the scaffold placeholders**

```bash
rm Sources/SevenSevenSevenCore/Placeholder.swift Tests/SevenSevenSevenCoreTests/ScaffoldTests.swift
```

- [ ] **Step 6: Run to verify it passes**

Run: `swift test`
Expected: PASS, 8 tests

- [ ] **Step 7: Commit**

```bash
git add -A apps/SevenSevenSeven
git commit -m "feat: add Codable graph models with a decode contract test"
```

---

## Task 4: TreeLayout and topology guard

**Files:**
- Create: `Sources/SevenSevenSevenCore/Store/TreeLayout.swift`
- Create: `Tests/SevenSevenSevenCoreTests/TreeTopologyTests.swift`

- [ ] **Step 1: Write the failing test**

```swift
import Testing
import Foundation
@testable import SevenSevenSevenCore

@Test func everySephirahHasCanonicalCoordinates() throws {
    let data = try Data(contentsOf: realGraphURL())
    let graph = try JSONDecoder().decode(Graph.self, from: data)
    let sephiroth = graph.nodes.filter { $0.category == .sephirah }

    #expect(sephiroth.count == 10)
    for node in sephiroth {
        #expect(TreeLayout.position(for: node.id) != nil, "no coordinate for \(node.id)")
    }
}

@Test func everyPathHasExactlyTwoTerminiAndBothAreSephiroth() throws {
    let data = try Data(contentsOf: realGraphURL())
    let graph = try JSONDecoder().decode(Graph.self, from: data)
    let paths = graph.nodes.filter { $0.category == .path }

    #expect(paths.count == 22)

    let sephirahIDs = Set(graph.nodes.filter { $0.category == .sephirah }.map(\.id))
    for path in paths {
        let termini = graph.edges
            .filter { $0.source == path.id && $0.relationshipType == .pathOf }
            .map(\.target)
        #expect(termini.count == 2, "\(path.id) has \(termini.count) termini")
        for terminus in termini {
            #expect(sephirahIDs.contains(terminus))
            #expect(TreeLayout.position(for: terminus) != nil)
        }
    }
}

@Test func coordinatesAreNormalisedToTheUnitSquare() {
    for position in TreeLayout.positions.values {
        #expect(position.x >= 0 && position.x <= 1)
        #expect(position.y >= 0 && position.y <= 1)
    }
}
```

- [ ] **Step 2: Run to verify it fails**

Run: `swift test --filter TreeTopologyTests`
Expected: FAIL — `cannot find 'TreeLayout' in scope`

- [ ] **Step 3: Implement `TreeLayout`**

```swift
import CoreGraphics

/// Canonical Tree of Life positions, normalised to the unit square with y
/// increasing downward. These are not computed — the geometry is meaningful
/// and fixed, so it is stated rather than derived.
enum TreeLayout {
    static let positions: [String: CGPoint] = [
        "kether-qabalah":    CGPoint(x: 0.50, y: 0.05),
        "chokmah-qabalah":   CGPoint(x: 0.78, y: 0.17),
        "binah-qabalah":     CGPoint(x: 0.22, y: 0.17),
        "chesed-qabalah":    CGPoint(x: 0.78, y: 0.38),
        "geburah-qabalah":   CGPoint(x: 0.22, y: 0.38),
        "tiphareth-qabalah": CGPoint(x: 0.50, y: 0.50),
        "netzach-qabalah":   CGPoint(x: 0.78, y: 0.66),
        "hod-qabalah":       CGPoint(x: 0.22, y: 0.66),
        "yesod-qabalah":     CGPoint(x: 0.50, y: 0.78),
        "malkuth-qabalah":   CGPoint(x: 0.50, y: 0.92),
    ]

    static func position(for id: String) -> CGPoint? { positions[id] }
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `swift test --filter TreeTopologyTests`
Expected: PASS, 3 tests

- [ ] **Step 5: Commit**

```bash
git add apps/SevenSevenSeven
git commit -m "feat: add canonical Tree layout with a topology guard"
```

---

## Task 5: GraphLocator

**Files:**
- Create: `Sources/SevenSevenSevenCore/Store/GraphLocator.swift`
- Create: `Tests/SevenSevenSevenCoreTests/GraphLocatorTests.swift`

- [ ] **Step 1: Write the failing test**

```swift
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
```

The first test compares `.path` rather than the URLs themselves, because `NSTemporaryDirectory()` on macOS resolves through a `/private` symlink and two URLs for the same file can differ.

- [ ] **Step 2: Run to verify it fails**

Run: `swift test --filter GraphLocatorTests`
Expected: FAIL — `cannot find 'GraphLocator' in scope`

- [ ] **Step 3: Implement `GraphLocator`**

```swift
import Foundation

/// Finds `data/graph.json`. The binary sits at different depths below the repo
/// depending on whether it runs from .build/debug or from inside a .app bundle,
/// so the location is discovered rather than assumed.
enum GraphLocator {
    static let userDefaultsKey = "graphFilePath"

    static func searchUpward(from start: URL, maxLevels: Int = 8) -> URL? {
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
    static func locate(
        defaults: UserDefaults = .standard,
        executableDirectory: URL = Bundle.main.bundleURL
    ) -> URL? {
        if let saved = defaults.string(forKey: userDefaultsKey),
           FileManager.default.fileExists(atPath: saved) {
            return URL(fileURLWithPath: saved)
        }
        return searchUpward(from: executableDirectory)
    }

    static func remember(_ url: URL, defaults: UserDefaults = .standard) {
        defaults.set(url.path, forKey: userDefaultsKey)
    }
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `swift test --filter GraphLocatorTests`
Expected: PASS, 3 tests

- [ ] **Step 5: Commit**

```bash
git add apps/SevenSevenSeven
git commit -m "feat: add GraphLocator with upward search for graph.json"
```

---

## Task 6: GraphStore — load and lookup

**Files:**
- Create: `Sources/SevenSevenSevenCore/Store/GraphStore.swift`
- Create: `Tests/SevenSevenSevenCoreTests/GraphStoreTests.swift`

- [ ] **Step 1: Write the failing test**

```swift
import Testing
import Foundation
@testable import SevenSevenSevenCore

func makeStore() throws -> GraphStore {
    try GraphStore(url: realGraphURL())
}

@Test func loadsEveryNodeFromDisk() throws {
    let store = try makeStore()
    #expect(store.allNodes.count == 94)
}

@Test func looksUpNodesByID() throws {
    let store = try makeStore()
    #expect(store.node(id: "path-15-heh")?.label == "Path 15 — Heh")
    #expect(store.node(id: "no-such-node") == nil)
}

@Test func throwsOnAMissingFile() {
    let missing = URL(fileURLWithPath: "/nonexistent/graph.json")
    #expect(throws: (any Error).self) { try GraphStore(url: missing) }
}
```

- [ ] **Step 2: Run to verify it fails**

Run: `swift test --filter GraphStoreTests`
Expected: FAIL — `cannot find 'GraphStore' in scope`

- [ ] **Step 3: Implement the loading half of `GraphStore`**

```swift
import Foundation
import Observation

@Observable
final class GraphStore {
    private(set) var graph: Graph
    private(set) var loadError: String?
    let url: URL

    private var nodesByID: [String: Node] = [:]
    private var edgesByNodeID: [String: [Edge]] = [:]

    init(url: URL) throws {
        self.url = url
        self.graph = try Self.decode(from: url)
        reindex()
    }

    private static func decode(from url: URL) throws -> Graph {
        try JSONDecoder().decode(Graph.self, from: Data(contentsOf: url))
    }

    private func reindex() {
        nodesByID = Dictionary(graph.nodes.map { ($0.id, $0) }, uniquingKeysWith: { first, _ in first })
        edgesByNodeID = [:]
        for edge in graph.edges {
            edgesByNodeID[edge.source, default: []].append(edge)
            if edge.target != edge.source {
                edgesByNodeID[edge.target, default: []].append(edge)
            }
        }
    }

    var allNodes: [Node] { graph.nodes }

    func node(id: String) -> Node? { nodesByID[id] }
}
```

`uniquingKeysWith` rather than `uniqueKeysWithValues`: the latter traps at runtime on a duplicate id. The TypeScript side already rejects duplicates, so a crash here would be an unhelpful way to learn the file was hand-edited.

- [ ] **Step 4: Run to verify it passes**

Run: `swift test --filter GraphStoreTests`
Expected: PASS, 3 tests

- [ ] **Step 5: Commit**

```bash
git add apps/SevenSevenSeven
git commit -m "feat: add GraphStore loading and node lookup"
```

---

## Task 7: GraphStore — bidirectional traversal

Mirrors the `getNeighbors` fix made to `GraphManager` on 2026-07-26. Without it the seven metals are unreachable.

**Files:**
- Modify: `Sources/SevenSevenSevenCore/Store/GraphStore.swift`
- Modify: `Tests/SevenSevenSevenCoreTests/GraphStoreTests.swift`

- [ ] **Step 1: Write the failing test**

Append to `GraphStoreTests.swift`:

```swift
@Test func reachesAMetalFromItsRulingPlanet() throws {
    let store = try makeStore()
    let neighbors = store.neighbors(of: "planet-sun")
    #expect(neighbors.contains { $0.node.id == "metal-gold" && $0.isOutbound })
}

@Test func reachesARulingPlanetFromItsMetal() throws {
    let store = try makeStore()
    let neighbors = store.neighbors(of: "metal-gold")
    let sun = try #require(neighbors.first { $0.node.id == "planet-sun" })
    #expect(sun.isOutbound == false)
    #expect(sun.edge.source == "planet-sun")
    #expect(sun.edge.inverseLabel == "IS_RULED_BY")
}

@Test func aPathReachesBothTerminiItsLetterAndBothTrumps() throws {
    let store = try makeStore()
    let ids = Set(store.neighbors(of: "path-15-heh").map(\.node.id))
    #expect(ids.contains("chokmah-qabalah"))
    #expect(ids.contains("tiphareth-qabalah"))
    #expect(ids.contains("letter-heh"))
    #expect(ids.contains("tarot-4-emperor"))
    #expect(ids.contains("tarot-17-star"))
}

@Test func noNodeIsIsolated() throws {
    let store = try makeStore()
    for node in store.allNodes {
        #expect(!store.neighbors(of: node.id).isEmpty, "\(node.id) is isolated")
    }
}
```

- [ ] **Step 2: Run to verify it fails**

Run: `swift test --filter GraphStoreTests`
Expected: FAIL — `value of type 'GraphStore' has no member 'neighbors'`

- [ ] **Step 3: Add `Neighbor` and `neighbors(of:)`**

Add to `GraphStore.swift`. `edgesByNodeID` is private to the class, so the extension must live in the same file.

```swift
struct Neighbor: Identifiable, Hashable {
    let node: Node
    let edge: Edge
    /// True when `edge.source` is the node the query started from. Precomputed
    /// so views can pick between the relationship label and its inverse without
    /// re-deriving direction.
    let isOutbound: Bool

    var id: String { "\(edge.source)-\(edge.relationshipType.rawValue)-\(edge.target)" }
}

extension GraphStore {
    /// Follows edges in both directions. `bidirectional` on an edge is a claim
    /// about the relation's symmetry, not a traversal switch.
    func neighbors(of id: String) -> [Neighbor] {
        (edgesByNodeID[id] ?? []).compactMap { edge in
            let isOutbound = edge.source == id
            let otherID = isOutbound ? edge.target : edge.source
            guard let other = nodesByID[otherID] else { return nil }
            return Neighbor(node: other, edge: edge, isOutbound: isOutbound)
        }
    }
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `swift test --filter GraphStoreTests`
Expected: PASS, 7 tests

- [ ] **Step 5: Commit**

```bash
git add apps/SevenSevenSeven
git commit -m "feat: add bidirectional neighbour traversal to GraphStore"
```

---

## Task 8: GraphStore — search and reload

**Files:**
- Modify: `Sources/SevenSevenSevenCore/Store/GraphStore.swift`
- Modify: `Tests/SevenSevenSevenCoreTests/GraphStoreTests.swift`

- [ ] **Step 1: Write the failing test**

```swift
@Test func searchesLabelsDescriptionsAndTrumpNames() throws {
    let store = try makeStore()

    #expect(store.search("tiphareth").contains { $0.id == "tiphareth-qabalah" })
    #expect(store.search("HERMIT").contains { $0.id == "tarot-9-hermit" })
    // "Wheel of Fortune" is the Golden Dawn title, held in metadata.
    #expect(store.search("wheel of fortune").contains { $0.id == "tarot-10-fortune" })
    #expect(store.search("").isEmpty)
    #expect(store.search("   ").isEmpty)
}

@Test func reloadPicksUpChangesOnDisk() throws {
    let temp = URL(fileURLWithPath: NSTemporaryDirectory())
        .appendingPathComponent("reload-\(UUID().uuidString).json")
    defer { try? FileManager.default.removeItem(at: temp) }

    try Data(#"{"nodes":[],"edges":[]}"#.utf8).write(to: temp)
    let store = try GraphStore(url: temp)
    #expect(store.allNodes.isEmpty)

    let oneNode = #"{"nodes":[{"id":"a","label":"A","category":"Number","tradition":"Universal"}],"edges":[]}"#
    try Data(oneNode.utf8).write(to: temp)
    store.reload()

    #expect(store.allNodes.count == 1)
    #expect(store.loadError == nil)
}

@Test func aFailedReloadKeepsThePreviousGraphAndReportsTheError() throws {
    let temp = URL(fileURLWithPath: NSTemporaryDirectory())
        .appendingPathComponent("reload-bad-\(UUID().uuidString).json")
    defer { try? FileManager.default.removeItem(at: temp) }

    let oneNode = #"{"nodes":[{"id":"a","label":"A","category":"Number","tradition":"Universal"}],"edges":[]}"#
    try Data(oneNode.utf8).write(to: temp)
    let store = try GraphStore(url: temp)

    try Data("{ this is not json".utf8).write(to: temp)
    store.reload()

    #expect(store.allNodes.count == 1, "a half-written file must not blank the UI")
    #expect(store.loadError != nil)
}
```

- [ ] **Step 2: Run to verify it fails**

Run: `swift test --filter GraphStoreTests`
Expected: FAIL — no member `search` / no member `reload`

- [ ] **Step 3: Implement search and reload**

Add to `GraphStore.swift`; `reindex()` and `decode(from:)` are private to the class, so this extension must live in the same file.

```swift
extension GraphStore {
    /// Matches label, description, and any string in metadata — which is where
    /// Hebrew transliterations and Golden Dawn trump titles live.
    func search(_ query: String) -> [Node] {
        let needle = query.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        guard !needle.isEmpty else { return [] }

        return graph.nodes.filter { node in
            if node.label.lowercased().contains(needle) { return true }
            if node.description?.lowercased().contains(needle) == true { return true }
            guard let metadata = node.metadata else { return false }
            return metadata.values.contains {
                $0.stringValue?.lowercased().contains(needle) == true
            }
        }
    }

    /// Re-reads from disk. A decode failure leaves the loaded graph untouched
    /// and records the error, because reloads fire on partial writes.
    func reload() {
        do {
            graph = try Self.decode(from: url)
            reindex()
            loadError = nil
        } catch {
            loadError = String(describing: error)
        }
    }
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `swift test`
Expected: PASS, 24 tests

- [ ] **Step 5: Commit**

```bash
git add apps/SevenSevenSeven
git commit -m "feat: add search and fault-tolerant reload to GraphStore"
```

---

## Task 9: GraphFileMonitor

**Files:**
- Create: `Sources/SevenSevenSevenCore/Store/GraphFileMonitor.swift`
- Create: `Tests/SevenSevenSevenCoreTests/GraphFileMonitorTests.swift`

- [ ] **Step 1: Write the failing test**

```swift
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
```

- [ ] **Step 2: Run to verify it fails**

Run: `swift test --filter GraphFileMonitorTests`
Expected: FAIL — `cannot find 'GraphFileMonitor' in scope`

- [ ] **Step 3: Implement the monitor**

```swift
import Foundation

/// Watches graph.json and calls `onChange` after a quiet period.
///
/// Two behaviours matter. Writes are debounced, because one save emits several
/// events. And a rename or delete invalidates the descriptor entirely, so the
/// watch is re-established against the path rather than the dead inode —
/// otherwise the first atomic save silently ends all future updates.
final class GraphFileMonitor: @unchecked Sendable {
    private let url: URL
    private let debounce: DispatchTimeInterval
    private let onChange: () -> Void
    private let queue = DispatchQueue(label: "graph-file-monitor")

    private var source: DispatchSourceFileSystemObject?
    private var pending: DispatchWorkItem?
    private var stopped = false

    init(url: URL, debounce: DispatchTimeInterval = .milliseconds(200), onChange: @escaping () -> Void) {
        self.url = url
        self.debounce = debounce
        self.onChange = onChange
    }

    func start() {
        queue.async { [weak self] in self?.arm() }
    }

    func stop() {
        queue.async { [weak self] in
            guard let self else { return }
            stopped = true
            pending?.cancel()
            source?.cancel()
            source = nil
        }
    }

    private func arm() {
        guard !stopped else { return }
        source?.cancel()
        source = nil

        let descriptor = open(url.path, O_EVTONLY)
        guard descriptor >= 0 else {
            // File is momentarily absent mid-replace. Retry shortly.
            queue.asyncAfter(deadline: .now() + .milliseconds(100)) { [weak self] in self?.arm() }
            return
        }

        let newSource = DispatchSource.makeFileSystemObjectSource(
            fileDescriptor: descriptor,
            eventMask: [.write, .extend, .rename, .delete, .attrib],
            queue: queue
        )
        newSource.setEventHandler { [weak self, weak newSource] in
            guard let self, let newSource else { return }
            let events = newSource.data
            scheduleCallback()
            if events.contains(.rename) || events.contains(.delete) {
                queue.asyncAfter(deadline: .now() + .milliseconds(50)) { [weak self] in self?.arm() }
            }
        }
        newSource.setCancelHandler { close(descriptor) }
        source = newSource
        newSource.resume()
    }

    private func scheduleCallback() {
        pending?.cancel()
        let work = DispatchWorkItem { [weak self] in self?.onChange() }
        pending = work
        queue.asyncAfter(deadline: .now() + debounce, execute: work)
    }
}
```

The descriptor is captured by the cancel handler rather than stored on the instance, so a re-arm cannot close the wrong one.

- [ ] **Step 4: Run to verify it passes**

Run: `swift test --filter GraphFileMonitorTests`
Expected: PASS, 2 tests. These are timing-based; if either is flaky, raise the sleeps rather than lowering the debounce.

- [ ] **Step 5: Commit**

```bash
git add apps/SevenSevenSeven
git commit -m "feat: add GraphFileMonitor with re-arm on atomic replace"
```

---

## Task 10: Theme

**Files:**
- Create: `Sources/SevenSevenSevenCore/Views/Theme.swift`

No test — these are constants, verified by eye in Task 16.

- [ ] **Step 1: Create the theme**

```swift
import SwiftUI

enum Theme {
    static let ground = Color(red: 0.071, green: 0.063, blue: 0.055)    // #12100e
    static let surface = Color(red: 0.102, green: 0.086, blue: 0.063)   // #1a1610
    static let contested = Color(red: 0.137, green: 0.102, blue: 0.063) // #231a10
    static let path = Color(red: 0.541, green: 0.427, blue: 0.204)      // #8a6d34
    static let accent = Color(red: 0.910, green: 0.725, blue: 0.333)    // #e8b955
    static let text = Color(red: 0.941, green: 0.902, blue: 0.824)      // #f0e6d2
    static let muted = Color(red: 0.420, green: 0.388, blue: 0.341)     // #6b6357
}
```

- [ ] **Step 2: Verify the module still compiles**

Run: `swift build`
Expected: SUCCESS

- [ ] **Step 3: Commit**

```bash
git add apps/SevenSevenSeven
git commit -m "feat: add colour theme"
```

---

## Task 11: TravelHistory

History logic lives in its own file, separate from any view, so it can be tested directly.

**Files:**
- Create: `Sources/SevenSevenSevenCore/Views/TravelHistory.swift`
- Create: `Tests/SevenSevenSevenCoreTests/TravelHistoryTests.swift`

- [ ] **Step 1: Write the failing test**

```swift
import Testing
@testable import SevenSevenSevenCore

@Test func visitingPushesOntoHistoryAndClearsTheForwardStack() {
    var history = TravelHistory()
    history.visit("a")
    history.visit("b")
    history.visit("c")

    #expect(history.current == "c")
    #expect(history.canGoBack)
    #expect(!history.canGoForward)

    #expect(history.goBack() == "b")
    #expect(history.canGoForward)
    #expect(history.goForward() == "c")

    _ = history.goBack()          // at "b"
    history.visit("d")            // forward stack is discarded
    #expect(!history.canGoForward)
    #expect(history.current == "d")
}

@Test func revisitingTheCurrentNodeIsANoOp() {
    var history = TravelHistory()
    history.visit("a")
    history.visit("a")
    #expect(!history.canGoBack)
}

@Test func backAndForwardAreSafeWhenEmpty() {
    var history = TravelHistory()
    #expect(history.goBack() == nil)
    #expect(history.goForward() == nil)
    #expect(history.current == nil)
}
```

- [ ] **Step 2: Run to verify it fails**

Run: `swift test --filter TravelHistoryTests`
Expected: FAIL — `cannot find 'TravelHistory' in scope`

- [ ] **Step 3: Implement `TravelHistory`**

```swift
struct TravelHistory {
    private var back: [String] = []
    private var forward: [String] = []
    private(set) var current: String?

    var canGoBack: Bool { !back.isEmpty }
    var canGoForward: Bool { !forward.isEmpty }

    mutating func visit(_ id: String) {
        guard id != current else { return }
        if let current { back.append(current) }
        current = id
        forward.removeAll()
    }

    mutating func goBack() -> String? {
        guard let previous = back.popLast() else { return nil }
        if let current { forward.append(current) }
        current = previous
        return previous
    }

    mutating func goForward() -> String? {
        guard let next = forward.popLast() else { return nil }
        if let current { back.append(current) }
        current = next
        return next
    }
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `swift test --filter TravelHistoryTests`
Expected: PASS, 3 tests

- [ ] **Step 5: Commit**

```bash
git add apps/SevenSevenSeven
git commit -m "feat: add tested travel history"
```

---

## Task 12: TreeView

**Files:**
- Create: `Sources/SevenSevenSevenCore/Views/TreeView.swift`
- Create: `Tests/SevenSevenSevenCoreTests/TreeGeometryTests.swift`

Geometry is a pure function so it can be tested without rendering.

- [ ] **Step 1: Write the failing test**

```swift
import Testing
import CoreGraphics
@testable import SevenSevenSevenCore

@Test func buildsOneSegmentPerPathWithResolvedEndpoints() throws {
    let store = try GraphStore(url: realGraphURL())
    let segments = TreeGeometry.pathSegments(in: store)

    #expect(segments.count == 22)
    for segment in segments {
        #expect(segment.from != segment.to)
        #expect(!segment.glyph.isEmpty)
    }

    let path15 = try #require(segments.first { $0.pathID == "path-15-heh" })
    #expect(path15.glyph == "ה")
}

@Test func scalesNormalisedPointsIntoASize() {
    let point = TreeGeometry.scale(CGPoint(x: 0.5, y: 0.25),
                                   in: CGSize(width: 400, height: 800),
                                   inset: 0)
    #expect(point.x == 200)
    #expect(point.y == 200)
}
```

- [ ] **Step 2: Run to verify it fails**

Run: `swift test --filter TreeGeometryTests`
Expected: FAIL — `cannot find 'TreeGeometry' in scope`

- [ ] **Step 3: Implement geometry and the view**

```swift
import SwiftUI

struct PathSegment: Identifiable {
    let pathID: String
    let from: CGPoint
    let to: CGPoint
    let glyph: String
    var id: String { pathID }
}

enum TreeGeometry {
    /// Endpoints come from each Path node's two PATH_OF edges, so the Tree is
    /// never a second hardcoded copy of the topology.
    static func pathSegments(in store: GraphStore) -> [PathSegment] {
        store.allNodes
            .filter { $0.category == .path }
            .compactMap { path in
                let neighbors = store.neighbors(of: path.id)
                let termini = neighbors
                    .filter { $0.edge.relationshipType == .pathOf && $0.isOutbound }
                    .map(\.node.id)
                guard termini.count == 2,
                      let from = TreeLayout.position(for: termini[0]),
                      let to = TreeLayout.position(for: termini[1]) else { return nil }

                let glyph = neighbors
                    .first { $0.node.category == .hebrewLetter }
                    .flatMap { $0.node.metadata?["glyph"]?.stringValue } ?? "·"

                return PathSegment(pathID: path.id, from: from, to: to, glyph: glyph)
            }
            .sorted { $0.pathID < $1.pathID }
    }

    static func scale(_ point: CGPoint, in size: CGSize, inset: CGFloat) -> CGPoint {
        CGPoint(
            x: inset + point.x * (size.width - inset * 2),
            y: inset + point.y * (size.height - inset * 2)
        )
    }
}

struct TreeView: View {
    let store: GraphStore
    let selectedID: String?
    let onSelect: (String) -> Void

    @State private var hoveredID: String?
    @State private var zoom: CGFloat = 1
    @State private var pan: CGSize = .zero

    private var segments: [PathSegment] { TreeGeometry.pathSegments(in: store) }
    private var sephiroth: [Node] { store.allNodes.filter { $0.category == .sephirah } }

    var body: some View {
        GeometryReader { proxy in
            let size = proxy.size
            let inset: CGFloat = 46

            ZStack {
                ForEach(segments) { segment in
                    let a = TreeGeometry.scale(segment.from, in: size, inset: inset)
                    let b = TreeGeometry.scale(segment.to, in: size, inset: inset)
                    let isActive = selectedID == segment.pathID || hoveredID == segment.pathID

                    Path { $0.move(to: a); $0.addLine(to: b) }
                        .stroke(isActive ? Theme.accent : Theme.path,
                                lineWidth: isActive ? 3.5 : 1.5)

                    Text(segment.glyph)
                        .font(.system(size: 15))
                        .foregroundStyle(isActive ? Theme.accent : Theme.path)
                        .padding(4)
                        .background(Circle().fill(Theme.ground))
                        .position(x: (a.x + b.x) / 2, y: (a.y + b.y) / 2)
                        .onHover { hoveredID = $0 ? segment.pathID : nil }
                        .onTapGesture { onSelect(segment.pathID) }
                        .help(store.node(id: segment.pathID)?.label ?? "")
                }

                ForEach(sephiroth) { node in
                    if let normalised = TreeLayout.position(for: node.id) {
                        let point = TreeGeometry.scale(normalised, in: size, inset: inset)
                        let isActive = selectedID == node.id || hoveredID == node.id

                        ZStack {
                            Circle()
                                .fill(Theme.surface)
                                .overlay(Circle().stroke(isActive ? Theme.accent : Theme.path,
                                                         lineWidth: isActive ? 2.5 : 1.5))
                            Text(node.label)
                                .font(.system(size: 11))
                                .foregroundStyle(Theme.text)
                        }
                        .frame(width: 62, height: 62)
                        .position(point)
                        .onHover { hoveredID = $0 ? node.id : nil }
                        .onTapGesture { onSelect(node.id) }
                        .help(node.description ?? node.label)
                    }
                }
            }
            .scaleEffect(zoom)
            .offset(pan)
            .contentShape(Rectangle())
            .gesture(
                SimultaneousGesture(
                    MagnificationGesture().onChanged { zoom = max(0.5, min(3, $0)) },
                    DragGesture().onChanged { pan = $0.translation }
                )
            )
            .onTapGesture(count: 2) { zoom = 1; pan = .zero }
        }
        .background(Theme.ground)
    }
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `swift test --filter TreeGeometryTests`
Expected: PASS, 2 tests

- [ ] **Step 5: Commit**

```bash
git add apps/SevenSevenSeven
git commit -m "feat: add TreeView with data-resolved path segments"
```

---

## Task 13: NodeDetailView and contested grouping

**Files:**
- Create: `Sources/SevenSevenSevenCore/Views/NodeDetailView.swift`
- Create: `Tests/SevenSevenSevenCoreTests/CorrespondenceGroupTests.swift`

- [ ] **Step 1: Write the failing test**

```swift
import Testing
@testable import SevenSevenSevenCore

@Test func marksTarotAsContestedForPathFifteen() throws {
    let store = try GraphStore(url: realGraphURL())
    let path15 = try #require(store.node(id: "path-15-heh"))
    let groups = CorrespondenceGroup.build(for: path15, in: store)

    let tarot = try #require(groups.first { $0.category == .tarot })
    #expect(tarot.isContested, "Emperor at 1.0 Hermetic vs Star at 0.9 Thelemic")
    #expect(tarot.neighbors.count == 2)

    let letter = try #require(groups.first { $0.category == .hebrewLetter })
    #expect(!letter.isContested, "a single edge is never contested")
}

@Test func doesNotMarkAGroupWhoseEdgesShareOneTradition() throws {
    let store = try GraphStore(url: realGraphURL())
    let tiphareth = try #require(store.node(id: "tiphareth-qabalah"))
    let groups = CorrespondenceGroup.build(for: tiphareth, in: store)

    // Eight paths meet at Tiphareth, all Qabalah — many edges, one tradition.
    let paths = try #require(groups.first { $0.category == .path })
    #expect(paths.neighbors.count == 8)
    #expect(!paths.isContested)
}

@Test func sortsNeighborsByDescendingWeight() throws {
    let store = try GraphStore(url: realGraphURL())
    let path15 = try #require(store.node(id: "path-15-heh"))
    let groups = CorrespondenceGroup.build(for: path15, in: store)

    let tarot = try #require(groups.first { $0.category == .tarot })
    #expect(tarot.neighbors.first?.edge.weight == 1.0)
    #expect(tarot.neighbors.last?.edge.weight == 0.9)
}
```

- [ ] **Step 2: Run to verify it fails**

Run: `swift test --filter CorrespondenceGroupTests`
Expected: FAIL — `cannot find 'CorrespondenceGroup' in scope`

- [ ] **Step 3: Implement grouping and the view**

```swift
import SwiftUI

struct CorrespondenceGroup: Identifiable {
    let category: Category
    let neighbors: [Neighbor]
    /// True when two or more CORRESPONDS_TO edges into this category disagree
    /// about tradition. Every row in such a group is marked — the app takes no
    /// position on which reading wins.
    let isContested: Bool

    var id: String { category.rawValue }

    static func build(for node: Node, in store: GraphStore) -> [CorrespondenceGroup] {
        let grouped = Dictionary(grouping: store.neighbors(of: node.id)) { $0.node.category }

        return grouped.map { category, neighbors in
            let correspondences = neighbors.filter { $0.edge.relationshipType == .correspondsTo }
            let traditions = Set(correspondences.compactMap(\.edge.tradition))

            return CorrespondenceGroup(
                category: category,
                neighbors: neighbors.sorted { $0.edge.weight > $1.edge.weight },
                isContested: correspondences.count > 1 && traditions.count > 1
            )
        }
        .sorted { $0.category.rawValue < $1.category.rawValue }
    }
}

struct NodeDetailView: View {
    let store: GraphStore
    let node: Node
    let onSelect: (String) -> Void

    private var glyph: String? { node.metadata?["glyph"]?.stringValue }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                HStack(alignment: .center, spacing: 14) {
                    if let glyph {
                        Text(glyph).font(.system(size: 40)).foregroundStyle(Theme.accent)
                    }
                    VStack(alignment: .leading, spacing: 3) {
                        Text(node.label).font(.system(size: 19)).foregroundStyle(Theme.text)
                        Text("\(node.category.rawValue) · \(node.tradition.rawValue)")
                            .font(.caption).foregroundStyle(Theme.muted)
                    }
                }

                if let description = node.description {
                    Text(description)
                        .font(.system(size: 13))
                        .italic()
                        .foregroundStyle(Theme.text.opacity(0.75))
                }

                ForEach(CorrespondenceGroup.build(for: node, in: store)) { group in
                    VStack(alignment: .leading, spacing: 6) {
                        HStack(spacing: 8) {
                            Text(group.category.rawValue.uppercased())
                                .font(.system(size: 10)).tracking(1.4)
                                .foregroundStyle(Theme.muted)
                            if group.isContested {
                                Text("CONTESTED")
                                    .font(.system(size: 9)).tracking(1.2)
                                    .foregroundStyle(Theme.accent)
                            }
                        }

                        ForEach(group.neighbors) { neighbor in
                            row(neighbor, contested: group.isContested)
                        }
                    }
                }
            }
            .padding(22)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .background(Theme.ground)
    }

    private func row(_ neighbor: Neighbor, contested: Bool) -> some View {
        let label = neighbor.isOutbound
            ? neighbor.edge.relationshipType.rawValue
            : (neighbor.edge.inverseLabel ?? neighbor.edge.relationshipType.rawValue)

        return Button {
            onSelect(neighbor.node.id)
        } label: {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(neighbor.node.label).font(.system(size: 13)).foregroundStyle(Theme.text)
                    if let notes = neighbor.edge.notes {
                        Text(notes).font(.system(size: 10))
                            .foregroundStyle(contested ? Theme.accent.opacity(0.8) : Theme.muted)
                    }
                }
                Spacer()
                VStack(alignment: .trailing, spacing: 2) {
                    Text(String(format: "%.1f", neighbor.edge.weight))
                        .font(.system(size: 10)).foregroundStyle(Theme.muted)
                    Text(neighbor.edge.tradition?.rawValue ?? label)
                        .font(.system(size: 10)).foregroundStyle(Theme.muted)
                }
            }
            .padding(.horizontal, 11)
            .padding(.vertical, 9)
            .background(contested ? Theme.contested : Theme.surface)
            .overlay(alignment: .leading) {
                if contested { Rectangle().fill(Theme.accent).frame(width: 2) }
            }
            .clipShape(RoundedRectangle(cornerRadius: 8))
        }
        .buttonStyle(.plain)
    }
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `swift test --filter CorrespondenceGroupTests`
Expected: PASS, 3 tests

- [ ] **Step 5: Commit**

```bash
git add apps/SevenSevenSeven
git commit -m "feat: add NodeDetailView with contested correspondence groups"
```

---

## Task 14: SearchField

**Files:**
- Create: `Sources/SevenSevenSevenCore/Views/SearchField.swift`

Search behaviour is already covered by `GraphStoreTests.searchesLabelsDescriptionsAndTrumpNames`; this task is presentation only.

- [ ] **Step 1: Implement the view**

```swift
import SwiftUI

struct SearchField: View {
    let store: GraphStore
    @Binding var text: String
    let onSelect: (String) -> Void

    @State private var showingResults = false

    private var results: [Node] { Array(store.search(text).prefix(12)) }

    var body: some View {
        TextField("Search", text: $text)
            .textFieldStyle(.roundedBorder)
            .frame(width: 220)
            .onChange(of: text) { _, new in showingResults = !new.isEmpty }
            .popover(isPresented: $showingResults, arrowEdge: .bottom) {
                VStack(alignment: .leading, spacing: 0) {
                    if results.isEmpty {
                        Text("No matches").font(.caption)
                            .foregroundStyle(Theme.muted).padding(10)
                    } else {
                        ForEach(results) { node in
                            Button {
                                onSelect(node.id)
                                text = ""
                                showingResults = false
                            } label: {
                                HStack {
                                    Text(node.label).font(.system(size: 12))
                                        .foregroundStyle(Theme.text)
                                    Spacer()
                                    Text(node.category.rawValue).font(.system(size: 10))
                                        .foregroundStyle(Theme.muted)
                                }
                                .padding(.horizontal, 10)
                                .padding(.vertical, 6)
                                .contentShape(Rectangle())
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
                .frame(width: 300)
                .background(Theme.surface)
            }
    }
}
```

⌘F focus is wired in Task 15, where the field's focus state can be owned by `RootView`.

- [ ] **Step 2: Build and test**

Run: `swift build && swift test`
Expected: build SUCCESS, 34 tests PASS

- [ ] **Step 3: Commit**

```bash
git add apps/SevenSevenSeven
git commit -m "feat: add search field with results popover"
```

---

## Task 15: RootView and app entry point

**Files:**
- Create: `Sources/SevenSevenSevenCore/Views/RootView.swift`
- Modify: `Sources/SevenSevenSeven/SevenSevenSevenApp.swift`

- [ ] **Step 1: Implement `RootView`**

`RootView` and its initialiser are `public` because the executable target consumes them; everything else stays internal.

```swift
import SwiftUI
import AppKit

public struct RootView: View {
    @State private var store: GraphStore?
    @State private var startupError: String?
    @State private var history = TravelHistory()
    @State private var monitor: GraphFileMonitor?
    @State private var searchText = ""
    @FocusState private var searchFocused: Bool

    public init() {}

    public var body: some View {
        Group {
            if let store {
                loaded(store)
            } else {
                MissingGraphView(error: startupError) { url in
                    GraphLocator.remember(url)
                    load(from: url)
                }
            }
        }
        .background(Theme.ground)
        .onAppear {
            if let url = GraphLocator.locate() {
                load(from: url)
            } else {
                startupError = "Could not find data/graph.json above this app."
            }
        }
    }

    private func loaded(_ store: GraphStore) -> some View {
        NavigationSplitView {
            TreeView(
                store: store,
                selectedID: history.current,
                onSelect: { history.visit($0) }
            )
            .navigationSplitViewColumnWidth(min: 420, ideal: 520)
        } detail: {
            if let id = history.current, let node = store.node(id: id) {
                NodeDetailView(store: store, node: node) { history.visit($0) }
            } else {
                Text("Select a Sephirah or a Path")
                    .foregroundStyle(Theme.muted)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .background(Theme.ground)
            }
        }
        .toolbar {
            ToolbarItem(placement: .navigation) {
                Button { _ = history.goBack() } label: { Image(systemName: "chevron.left") }
                    .disabled(!history.canGoBack)
                    .keyboardShortcut("[", modifiers: .command)
            }
            ToolbarItem(placement: .navigation) {
                Button { _ = history.goForward() } label: { Image(systemName: "chevron.right") }
                    .disabled(!history.canGoForward)
                    .keyboardShortcut("]", modifiers: .command)
            }
            ToolbarItem(placement: .primaryAction) {
                SearchField(store: store, text: $searchText) { history.visit($0) }
                    .focused($searchFocused)
            }
        }
        .background {
            Button("") { searchFocused = true }
                .keyboardShortcut("f", modifiers: .command)
                .hidden()
        }
        .overlay(alignment: .bottom) {
            if let error = store.loadError {
                Text("Reload failed — showing the last good graph. \(error)")
                    .font(.caption)
                    .padding(8)
                    .background(Theme.contested)
                    .foregroundStyle(Theme.accent)
                    .padding()
            }
        }
    }

    private func load(from url: URL) {
        do {
            let loaded = try GraphStore(url: url)
            store = loaded
            startupError = nil
            let watcher = GraphFileMonitor(url: url) {
                Task { @MainActor in loaded.reload() }
            }
            watcher.start()
            monitor = watcher
        } catch {
            startupError = String(describing: error)
        }
    }
}

struct MissingGraphView: View {
    let error: String?
    let onPick: (URL) -> Void

    var body: some View {
        VStack(spacing: 16) {
            Text("777").font(.system(size: 28)).foregroundStyle(Theme.accent)
            Text(error ?? "Could not find data/graph.json")
                .foregroundStyle(Theme.muted)
                .multilineTextAlignment(.center)
                .frame(maxWidth: 520)
            Button("Locate graph.json…") {
                let panel = NSOpenPanel()
                panel.allowedContentTypes = [.json]
                panel.canChooseDirectories = false
                if panel.runModal() == .OK, let url = panel.url { onPick(url) }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Theme.ground)
    }
}
```

- [ ] **Step 2: Swap the placeholder for `RootView`**

Replace the body of `Sources/SevenSevenSeven/SevenSevenSevenApp.swift`:

```swift
import SwiftUI
import AppKit
import SevenSevenSevenCore

@main
struct SevenSevenSevenApp: App {
    init() {
        // A bare SPM executable launches as an accessory process with no Dock
        // icon and no menu bar focus. This makes it behave like a normal app.
        NSApplication.shared.setActivationPolicy(.regular)
        NSApplication.shared.activate(ignoringOtherApps: true)
    }

    var body: some Scene {
        WindowGroup("777") {
            RootView()
                .frame(minWidth: 1000, minHeight: 700)
                .preferredColorScheme(.dark)
        }
    }
}
```

- [ ] **Step 3: Build and test**

Run: `swift build && swift test`
Expected: build SUCCESS, 34 tests PASS

- [ ] **Step 4: Launch and confirm by hand**

Run: `swift run SevenSevenSeven`

Confirm the window opens with the Tree drawn, clicking Tiphareth fills the detail pane, clicking through to a Tarot trump navigates, ⌘[ goes back, and ⌘F focuses search. Quit with ⌘Q.

- [ ] **Step 5: Commit**

```bash
git add apps/SevenSevenSeven
git commit -m "feat: add RootView shell and wire it into the app entry point"
```

---

## Task 16: Bundle into a double-clickable app

**Files:**
- Create: `apps/SevenSevenSeven/make-app.sh`
- Modify: `.gitignore` at the repo root

- [ ] **Step 1: Write the bundling script**

```bash
#!/usr/bin/env bash
# Wraps the built binary in a .app bundle so it can be launched from Finder
# rather than through `swift run`.
set -euo pipefail

cd "$(dirname "$0")"
CONFIG="${1:-release}"
swift build -c "$CONFIG"

BINARY=".build/$CONFIG/SevenSevenSeven"
APP="SevenSevenSeven.app"

rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS"
cp "$BINARY" "$APP/Contents/MacOS/SevenSevenSeven"

cat > "$APP/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleName</key><string>777</string>
    <key>CFBundleDisplayName</key><string>777</string>
    <key>CFBundleIdentifier</key><string>local.symbolic-network.SevenSevenSeven</string>
    <key>CFBundleExecutable</key><string>SevenSevenSeven</string>
    <key>CFBundlePackageType</key><string>APPL</string>
    <key>CFBundleShortVersionString</key><string>1.0</string>
    <key>LSMinimumSystemVersion</key><string>14.0</string>
    <key>NSHighResolutionCapable</key><true/>
</dict>
</plist>
PLIST

echo "Built $APP"
echo "It searches upward from its own location for data/graph.json, so keep it"
echo "inside the repo, or pick the file once via the open panel."
```

- [ ] **Step 2: Make it executable and run it**

```bash
chmod +x make-app.sh
./make-app.sh debug
```

Expected: `Built SevenSevenSeven.app`

- [ ] **Step 3: Launch and verify live reload**

```bash
open SevenSevenSeven.app
```

With the app still open, run `npx tsx scripts/seed-paths.ts` from the repo root. The seeder is idempotent, so it rewrites the file without changing content — confirm the app does not blank, crash, or show the reload-failed banner.

- [ ] **Step 4: Ignore build artefacts**

Append to `.gitignore` at the repo root:

```
apps/SevenSevenSeven/.build/
apps/SevenSevenSeven/SevenSevenSeven.app/
```

- [ ] **Step 5: Commit**

```bash
git add apps/SevenSevenSeven/make-app.sh .gitignore
git commit -m "feat: add make-app.sh to bundle a launchable .app"
```

---

## Self-Review

**Spec coverage.** Navigation model → Tasks 4, 12. Competing attributions → Task 13. Data pipeline and locator → Task 5. Live reload → Tasks 8, 9, 16. Models and JSONValue → Tasks 2, 3. GraphStore API → Tasks 6, 7, 8. RootView, TreeView, NodeDetailView, SearchField → Tasks 12–15. Travel history → Task 11. Error-handling table → Task 6 (missing file), Task 8 (failed reload), Task 15 (`MissingGraphView`, reload banner), Task 4 (missing coordinate is a test failure), Task 9 (file replaced rather than rewritten). Tree coordinates → Task 4. Visual direction → Task 10. Testing section → Tasks 3, 4, 6, 7, 8. SPM structure, activation policy, and `.app` bundling → Tasks 1, 15, 16.

**Type consistency.** `Neighbor(node:edge:isOutbound:)` is defined in Task 7 and used with those labels in Tasks 12 and 13. `TreeLayout.position(for:)` from Task 4 is used in Tasks 4, 12. `GraphStore.search` from Task 8 is consumed in Task 14. `CorrespondenceGroup.build(for:in:)` is defined and consumed in Task 13. `TravelHistory.visit/goBack/goForward/current/canGoBack/canGoForward` from Task 11 are all wired in Task 15. `Theme` members used in Tasks 12–15 are declared in Task 10. `realGraphURL()` is defined once in Task 3's `TestSupport.swift` and reused by Tasks 4, 6, 12, 13. `TreeView(store:selectedID:onSelect:)` and `NodeDetailView(store:node:onSelect:)` and `SearchField(store:text:onSelect:)` are declared in Tasks 12, 13, 14 and called with matching labels in Task 15.

**Compilation order.** Every task leaves the package building. Task 1 supplies an `@main` immediately, so the executable target links from the start; Tasks 2–14 only add to the library; Task 15 is the first to reference `TreeView`, `NodeDetailView`, and `SearchField`, all of which exist by then. Running the tasks in document order never strands a red phase.

**Test count trail.** Task 1: 1. Task 2: 4. Task 3: 8 (the scaffold test is deleted as five decode tests arrive). Task 4: 11. Task 5: 14. Task 6: 17. Task 7: 21. Task 8: 24. Task 9: 26. Task 10: 26. Task 11: 29. Task 12: 31. Task 13: 34. Tasks 14–16 add no tests, so the suite finishes at 34. A count that disagrees means a test was missed or duplicated — investigate rather than editing the number.
