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

    // Totals grow as columns are seeded, so they are asserted as a floor.
    // What must never change are the canonical counts below.
    #expect(graph.nodes.count >= 104)
    #expect(graph.edges.count >= 124)
}

@Test func theCanonicalCountsHold() throws {
    let data = try Data(contentsOf: realGraphURL())
    let graph = try JSONDecoder().decode(Graph.self, from: data)
    let byCategory = Dictionary(grouping: graph.nodes, by: \.category)

    // Fixed by the structure of the system, not by how much has been seeded.
    #expect(byCategory[.sephirah]?.count == 10)
    #expect(byCategory[.path]?.count == 22)
    #expect(byCategory[.hebrewLetter]?.count == 22)
    #expect(byCategory[.tarot]?.count == 22)

    // The seven classical planets and their seven metals.
    #expect(byCategory[.planet]?.count == 7)
    #expect(byCategory[.metal]?.count == 7)

    // One mystic number per Sephirah, each the nth triangular number.
    let mystic = byCategory[.number] ?? []
    #expect(mystic.count == 10)
    for node in mystic {
        let n = node.metadata?["sephirah_number"]?.intValue
        let value = node.metadata?["value"]?.intValue
        #expect(n != nil && value != nil)
        if let n, let value { #expect(value == n * (n + 1) / 2) }
    }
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

@Test func treatsAMissingBidirectionalFlagAsFalse() throws {
    // Zod declares bidirectional as .default(false), so a file the TypeScript
    // side accepts may omit it. Decoding must not fail over that.
    let json = """
    {"nodes":[],"edges":[{"source":"a","target":"b","relationship_type":"RULES","weight":1.0}]}
    """
    let graph = try JSONDecoder().decode(Graph.self, from: Data(json.utf8))
    #expect(graph.edges.first?.bidirectional == false)
}

@Test func stillRejectsAnEdgeMissingARequiredField() throws {
    let json = #"{"nodes":[],"edges":[{"source":"a","target":"b","weight":1.0}]}"#
    #expect(throws: DecodingError.self) {
        try JSONDecoder().decode(Graph.self, from: Data(json.utf8))
    }
}

@Test func decodesTheMetadataShapesUsedByTheGraph() throws {
    let json = """
    {"number": 15, "attribution": "Aries", "connects": ["chokmah-qabalah", "tiphareth-qabalah"]}
    """.data(using: .utf8)!

    let decoded = try JSONDecoder().decode([String: JSONValue].self, from: json)

    #expect(decoded["number"]?.intValue == 15)
    #expect(decoded["attribution"]?.stringValue == "Aries")
    #expect(decoded["connects"]?.stringArrayValue == ["chokmah-qabalah", "tiphareth-qabalah"])
}

@Test func metadataRoundTripsThroughEncoding() throws {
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
