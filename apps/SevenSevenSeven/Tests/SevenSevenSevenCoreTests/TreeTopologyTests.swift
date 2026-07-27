import Testing
import Foundation
import CoreGraphics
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
