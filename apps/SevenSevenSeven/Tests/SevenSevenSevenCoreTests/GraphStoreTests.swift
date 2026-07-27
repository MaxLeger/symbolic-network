import Testing
import Foundation
@testable import SevenSevenSevenCore

func makeStore() throws -> GraphStore {
    try GraphStore(url: realGraphURL())
}

@Test func loadsEveryNodeFromDisk() throws {
    let store = try makeStore()
    #expect(store.allNodes.count >= 104)
    #expect(store.allNodes.count == Set(store.allNodes.map(\.id)).count, "ids must be unique")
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

@Test func searchesLabelsDescriptionsAndTrumpNames() throws {
    let store = try makeStore()

    #expect(store.search("tiphareth").contains { $0.id == "tiphareth-qabalah" })
    #expect(store.search("HERMIT").contains { $0.id == "tarot-9-hermit" })
    // "Wheel of Fortune" is the Golden Dawn title, held in metadata.
    #expect(store.search("wheel of fortune").contains { $0.id == "tarot-10-fortune" })
    #expect(store.search("").isEmpty)
    #expect(store.search("   ").isEmpty)
}

@Test func routesFromAMetalToADistantTrump() throws {
    let store = try makeStore()
    let route = store.route(from: "metal-gold", to: "tarot-19-sun")

    #expect(!route.isEmpty, "gold should reach the Sun trump through the Tree")
    #expect(route.last?.node.id == "tarot-19-sun")
}

@Test func routeToSelfIsEmpty() throws {
    let store = try makeStore()
    #expect(store.route(from: "metal-gold", to: "metal-gold").isEmpty)
}

@Test func routeToAnUnknownNodeIsEmpty() throws {
    let store = try makeStore()
    #expect(store.route(from: "metal-gold", to: "no-such-node").isEmpty)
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
