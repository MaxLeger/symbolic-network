import Testing
@testable import SevenSevenSevenCore

private func store() throws -> GraphStore { try GraphStore(url: realGraphURL()) }

@Test func aPositionOpensIntoAZoneHoldingEverythingAssignedThere() throws {
    let beat = try store().zoneBeat(for: "chesed-qabalah")
    let inZone = Set(beat.items(in: "zone").map(\.id))

    // The Sephirah itself is in the zone; it is one of the things at position 4.
    #expect(inZone.contains("chesed-qabalah"))
    #expect(inZone.contains("planet-jupiter"))
    #expect(inZone.contains("deity-poseidon-greek"))
    #expect(inZone.contains("number-10"))
    #expect(beat.issues.isEmpty)
}

@Test func adjacentPositionsAreNotInsideTheZone() throws {
    // Paths 16, 19, 20 and 21 terminate at Chesed but are not at position 4 —
    // they are positions 16, 19, 20 and 21. A zone holds what is assigned to
    // this row, and a path is its own row.
    let beat = try store().zoneBeat(for: "chesed-qabalah")
    let inZone = beat.items(in: "zone")

    for item in inZone where item.id != "chesed-qabalah" {
        #expect(!item.id.hasPrefix("path-"), "\(item.id) is an adjacent position, not a member")
    }
    #expect(!inZone.contains { $0.id.hasSuffix("-qabalah") && $0.id != "chesed-qabalah" })
}

@Test func aZoneCarriesNoArrowsBetweenItsOwnMembers() throws {
    // Everything in one position is assigned together. Nothing there produces
    // anything else there, so no arrow may join two members of the zone.
    let beat = try store().zoneBeat(for: "chesed-qabalah")
    let inZone = Set(beat.items(in: "zone").map(\.id))
    for arrow in beat.arrows {
        #expect(!(inZone.contains(arrow.from) && inZone.contains(arrow.to)),
                "\(arrow.from) -> \(arrow.to) joins two members of one zone")
    }
}

@Test func theMetalHangsOutsideTheZoneOnAnArrow() throws {
    // Tin is at position 21, not 4. It is the one thing Chesed reaches that is
    // not assigned with it, and it arrives through Jupiter.
    let beat = try store().zoneBeat(for: "chesed-qabalah")
    let inZone = Set(beat.items(in: "zone").map(\.id))

    #expect(!inZone.contains("metal-tin"))
    let arrow = beat.arrows.first { $0.to == "metal-tin" }
    #expect(arrow?.from == "planet-jupiter")
    #expect(arrow?.label.isEmpty == false)
}

@Test func aPositionWithNoDeeperReachHasNoArrows() throws {
    // Kether reaches nothing at depth two — no metal hangs off it.
    let beat = try store().zoneBeat(for: "kether-qabalah")
    #expect(beat.arrows.isEmpty)
    #expect(beat.issues.isEmpty)
}

@Test func everyPositionProducesADrawableBeat() throws {
    let s = try store()
    for node in s.allNodes where node.category == .sephirah || node.category == .path {
        let beat = try s.zoneBeat(for: node.id)
        #expect(beat.issues.isEmpty, "\(node.id): \(beat.issues)")
        #expect(!beat.items.isEmpty, "\(node.id) opened into nothing")
    }
}

@Test func anUnknownPositionThrows() throws {
    #expect(throws: (any Error).self) { try store().zoneBeat(for: "no-such-node") }
}
