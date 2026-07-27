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
