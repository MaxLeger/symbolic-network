# Swift Navigation App — Design

**Date:** 2026-07-26
**Status:** Approved
**Scope:** `apps/SevenSevenSeven/` — a read-only SwiftUI macOS app for navigating the 777 correspondence graph

---

## Overview

The graph now holds 94 nodes and 108 edges, every edge citing its 777 column. The CLI `view` command proves the data is navigable but shows one node at a time with no sense of place. This app replaces the planned Phase 4 CLI search with a spatial interface: the Tree of Life held permanently on screen, with every correspondence reachable by travelling from it.

The app runs on the same machine that authors the graph. It reads `data/graph.json` directly from disk and reloads when that file changes, so the CLI and the seeder remain the only way the graph is written and their edits appear immediately. The app never writes.

---

## The navigation model

**The Tree is canonical geometry, not a computed layout.** The positions of the ten Sephiroth carry meaning — the three pillars, the descent from Kether to Malkuth, the Abyss between Binah and Chesed. A force-directed layout would discard that and produce a hairball at 94 nodes.

So the diagram plots exactly the 32 entities that have a place on the Tree:

- the 10 Sephiroth, at hardcoded canonical coordinates
- the 22 Paths, drawn between the termini named in their own `PATH_OF` edges

The remaining 62 nodes — Hebrew letters, Tarot trumps, planets, metals, elements — have no canonical position on the Tree. They are never plotted. They are reached by selecting a Sephirah or Path and travelling through its correspondences. This is the decision that keeps the diagram legible, and it is a deliberate constraint rather than a limitation to be lifted later.

**Competing attributions are shown side by side, never resolved.** Where the graph holds both a Hermetic and a Thelemic reading of the same path — Path 15 corresponds to the Emperor at weight 1.0 and to the Star at 0.9 — the detail pane renders both rows with their weight, tradition, and citation. The app never picks a winner and never hides the minority reading. This is the whole reason the graph carries weights and traditions.

---

## Why macOS

The graph is authored on this machine by the TypeScript CLI and the seeder. Putting the reader on the same machine means it can watch the real file rather than ship a stale copy, and it means a split-view layout where the Tree never leaves the screen. Both are strictly better than the phone equivalent.

The views are written against SwiftUI primitives available on both platforms, so an iOS target stays reachable. Building it now would double the surface for no gain.

---

## Project structure

```
symbolic-network/
├── data/graph.json              — existing, single source of truth
├── src/                         — existing TypeScript authoring tools
└── apps/SevenSevenSeven/        — NEW (Swift Package)
    ├── Package.swift
    ├── make-app.sh                    — wraps the binary into a .app bundle
    ├── Sources/SevenSevenSeven/
    │   ├── SevenSevenSevenApp.swift
    │   ├── Models/
    │   │   ├── GraphModels.swift      — Codable mirror of the Zod schema
    │   │   └── JSONValue.swift        — Codable sum type for open metadata
    │   ├── Store/
    │   │   ├── GraphLocator.swift     — finds graph.json on disk
    │   │   ├── GraphStore.swift       — load + traversal + reload
    │   │   ├── GraphFileMonitor.swift — watches graph.json for writes
    │   │   └── TreeLayout.swift       — canonical Sephiroth coordinates
    │   └── Views/
    │       ├── RootView.swift         — NavigationSplitView shell
    │       ├── TreeView.swift
    │       ├── NodeDetailView.swift
    │       └── SearchField.swift
    └── Tests/SevenSevenSevenTests/
        ├── DecodeContractTests.swift
        ├── GraphStoreTests.swift
        ├── GraphLocatorTests.swift
        └── TreeTopologyTests.swift
```

**Swift Package rather than an Xcode project.** There is no supported command-line way to generate an `.xcodeproj`, so a package is what allows `swift build` and `swift test` to run headlessly — which the test-first loop depends on. The package still opens in Xcode if wanted.

Two consequences that must be handled explicitly:

- A bare SPM executable launches as an accessory process with no Dock presence or menu bar focus. `SevenSevenSevenApp.init` calls `NSApplication.shared.setActivationPolicy(.regular)` to correct this.
- `make-app.sh` assembles `SevenSevenSeven.app` around the built binary with a minimal `Info.plist`, so the app is double-clickable rather than launched through `swift run`.

---

## Data pipeline

`GraphStore` loads `data/graph.json` from disk at launch. The path is resolved in this order:

1. A path stored in `UserDefaults`, if the user has previously chosen a file.
2. An upward walk from the executable's own directory, testing `data/graph.json` at each ancestor and stopping at the filesystem root or after eight levels.
3. Otherwise the app shows a "locate graph.json" screen with an `NSOpenPanel`, and stores the choice for next launch.

The upward walk rather than a fixed relative path: the binary sits at `.build/debug/` during development but inside `SevenSevenSeven.app/Contents/MacOS/` once bundled, and those are different depths below the repo. Walking up until `data/graph.json` appears is correct for both, and `GraphLocator` is a pure function over a starting URL so it is directly testable.

**App Sandbox is disabled.** This is a personal tool built from source and run locally, never distributed through the App Store, and disabling the sandbox is what allows it to read the repo file directly. The alternative — sandboxed with a security-scoped bookmark — adds real complexity for no benefit at this scale. This decision is what makes step 2 above viable.

### Live reload

`GraphFileMonitor` wraps a `DispatchSource.makeFileSystemObjectSource` on a file descriptor for `graph.json`, watching `.write`, `.rename`, `.delete`, and `.extend`.

`GraphManager.save()` in the TypeScript project uses `writeFileSync`, which truncates and rewrites in place, so `.write` is the common event. Editors and future atomic writes may instead replace the file, which invalidates the descriptor — so on `.rename` or `.delete` the monitor closes its descriptor and re-establishes the watch against the path rather than the old inode. Events are debounced by 200 ms, because a single save can emit several.

On a reload, a decode failure leaves the previously loaded graph in place and surfaces a non-blocking banner naming the error. A half-written file caught mid-save must not blank the UI.

---

## Models

Swift `Codable` structs mirroring `src/schema.ts` one-to-one. Enums are modelled as Swift enums with `String` raw values, matching the Zod enum cases exactly:

```swift
enum Category: String, Codable { case sephirah = "Sephirah", path = "Path", planet = "Planet", ... }
enum Tradition: String, Codable { case hermetic = "Hermetic", thelemic = "Thelemic", ... }
enum Relationship: String, Codable { case correspondsTo = "CORRESPONDS_TO", rules = "RULES", ... }

struct Node: Codable, Identifiable, Hashable {
    let id: String
    let label: String
    let category: Category
    let tradition: Tradition
    let description: String?
    let archetypeID: String?          // CodingKeys maps archetype_id
    let metadata: [String: JSONValue]?
}

struct Edge: Codable, Hashable {
    let source: String
    let target: String
    let relationshipType: Relationship  // CodingKeys maps relationship_type
    let weight: Double
    let inverseLabel: String?
    let bidirectional: Bool
    let tradition: Tradition?
    let notes: String?
}

struct Graph: Codable { let nodes: [Node]; let edges: [Edge] }
```

`metadata` is an open bag in the schema, holding integers, strings, and string arrays (`connects: [from, to]`). `[String: Any]` is not `Codable`, so it decodes into a small `JSONValue` enum — the one place the Swift side cannot mirror Zod directly.

**Unknown enum cases fail the decode rather than being skipped.** If a new `CategoryEnum` case is added in TypeScript and not here, the app must refuse the load loudly instead of silently dropping every node of that category. The decode contract test below is what catches this before it ships.

---

## GraphStore

The read-only Swift analog of `GraphManager`:

```swift
@Observable final class GraphStore {
    init(url: URL) throws
    private(set) var graph: Graph
    private(set) var loadError: String?

    var allNodes: [Node] { get }
    func node(id: String) -> Node?
    func neighbors(of id: String) -> [Neighbor]
    func search(_ query: String) -> [Node]
    func reload()
}

struct Neighbor { let node: Node; let edge: Edge; let isOutbound: Bool }
```

`neighbors(of:)` follows edges in **both directions**, matching the semantics fixed in `GraphManager` on 2026-07-26 — without this, the seven metals are unreachable from their ruling planets. `isOutbound` is precomputed here rather than leaving callers to compare `edge.source == id`, so the view layer can label an inbound edge with its `inverseLabel` without re-deriving direction.

Nodes are held in a dictionary keyed by id for O(1) lookup; edges are held in an adjacency index rebuilt on every load.

---

## Views

**RootView** — a two-column `NavigationSplitView`. The Tree occupies the content column and never unloads; the detail column shows the selected node. Search lives in the toolbar. Minimum window 1000×700.

**TreeView** — renders the 22 paths as line segments beneath the 10 Sephiroth circles, so the spheres sit over the paths. Each path's midpoint carries its Hebrew glyph. Supports pan and pinch-zoom, with a double-click to reset the view. Hovering a sphere or path raises its stroke and shows a tooltip with the node's label; the selected node is drawn in the accent colour at increased stroke width. Clicking selects.

Path endpoints are resolved from the data, not hardcoded a second time: each Path node's two `PATH_OF` edges name its termini, which are then looked up in `TreeLayout`.

**NodeDetailView** — the CLI `view` command made spatial. Header carries the node's label, Hebrew glyph where present, and description. Below it, correspondences grouped by the neighbour's category, each row showing the neighbour's label, the edge's citation from `notes`, its weight, and its tradition.

A group is **contested** when the node has two or more `CORRESPONDS_TO` edges into the same category whose `tradition` values differ — Path 15 pointing at two Tarot trumps under Hermetic and Thelemic is the canonical case. Every row in a contested group is marked, not just the lower-weighted one, since the app takes no position on which reading is correct. Groups with a single edge, or with several edges sharing one tradition, are never marked.

Clicking any row selects that neighbour. When the neighbour is a Sephirah or Path it also moves the Tree selection; when it is not on the Tree, the Tree keeps its current selection dimmed so the user retains their place.

**SearchField** — a toolbar field, focused by ⌘F, filtering all nodes (94 today) by label, description, Hebrew transliteration, and Tarot trump name (both Thoth and Golden Dawn titles, which live in `metadata`). Results appear in a popover; selecting one drives the detail column.

**Travel history** — ⌘[ and ⌘] move back and forward through visited nodes, since travelling through correspondences is the primary interaction and dead-ending is the main way to get lost.

---

## Error handling

| Condition | Behaviour |
|---|---|
| `graph.json` not found at any resolution step | "Locate graph.json" screen with an `NSOpenPanel`; choice persisted |
| Malformed JSON or unknown enum case at launch | Error screen showing the underlying `DecodingError` including key path |
| Malformed JSON on live reload | Previous graph stays loaded; non-blocking banner names the error |
| Edge references a node that does not exist | Neighbour omitted and the discrepancy logged. The TypeScript side already guarantees no dangling edges and a test asserts it, so this is defence in depth |
| Sephirah in the data with no entry in `TreeLayout` | Test failure, not a runtime fallback — the ten Sephiroth are a fixed set |
| File replaced rather than rewritten | Monitor re-establishes its watch against the path, not the stale inode |

---

## Tree layout coordinates

Normalised to the unit square, y increasing downward. The view scales these to its own bounds.

| Sephirah | x | y |
|---|---|---|
| Kether | 0.50 | 0.05 |
| Chokmah | 0.78 | 0.17 |
| Binah | 0.22 | 0.17 |
| Chesed | 0.78 | 0.38 |
| Geburah | 0.22 | 0.38 |
| Tiphareth | 0.50 | 0.50 |
| Netzach | 0.78 | 0.66 |
| Hod | 0.22 | 0.66 |
| Yesod | 0.50 | 0.78 |
| Malkuth | 0.50 | 0.92 |

---

## Visual direction

Dark ground (`#12100e`), gold path strokes (`#8a6d34`, selected `#e8b955`), parchment text (`#f0e6d2`), muted metadata (`#6b6357`). Hebrew glyphs and Tarot trump names carry the accent colour. The app commits to dark only — no light mode in v1.

---

## Testing

Swift Testing (`import Testing`), following the same test-first loop used on the TypeScript side.

**DecodeContractTests** — decodes the real `data/graph.json`, not a fixture. Asserts the node and edge counts match the file, that every `category`, `tradition`, and `relationship_type` value present in the data maps to a Swift enum case, and that a node carrying `metadata` round-trips its values including the `connects` array. This test is the boundary contract between the two languages and is the one that fails when the schemas drift.

**GraphStoreTests** — `neighbors(of:)` returns inbound edges (a metal reaches its ruling planet), `isOutbound` is set correctly in both directions, `node(id:)` returns nil for unknown ids, `search` matches on label, description, and Tarot trump name, and `reload` against a deliberately corrupt file preserves the previously loaded graph and sets `loadError`.

**TreeTopologyTests** — exactly 22 Path nodes exist; each has exactly two `PATH_OF` edges; every terminus is a Sephirah present in `TreeLayout`; all ten Sephiroth have coordinates. This guards the Tree against data changes that would leave a path dangling in space.

---

## Out of scope for v1

- **Pathfinding** between arbitrary nodes. Deferred deliberately; it is the strongest candidate for v2.
- **On-device editing.** Would require reimplementing Zod validation and the duplicate-edge guard in Swift, and would break the single-source-of-truth boundary.
- **iOS target.** The SwiftUI views are written so this stays reachable.
- **Plotting the 62 non-Tree nodes spatially.** A constraint, not a gap — see the navigation model above.
- **Light mode.**
- **App Store distribution.** Precluded by disabling the sandbox, and not wanted.
