import Testing
@testable import SevenSevenSevenCore

private let a = GrammarItem(id: "a", label: "A", shape: .circle, x: 0.2, y: 0.5)
private let b = GrammarItem(id: "b", label: "B", shape: .square, x: 0.5, y: 0.5)
private let c = GrammarItem(id: "c", label: "C", shape: .triangle, x: 0.8, y: 0.5)

@Test func aZoneHoldsTheItemsNamedInIt() {
    let beat = GrammarBeat(
        prose: "Two things share a position.",
        items: [a, b, c],
        zones: [GrammarZone(id: "z", label: "one position", items: ["a", "b"])],
        arrows: []
    )
    #expect(beat.issues.isEmpty)
    #expect(beat.items(in: "z").map(\.id) == ["a", "b"])
}

@Test func anArrowAnchoredToAnItemIsValid() {
    let beat = GrammarBeat(
        prose: "One produces the other.",
        items: [a, b],
        zones: [],
        arrows: [GrammarArrow(from: "a", to: "b", label: "produces")]
    )
    #expect(beat.issues.isEmpty)
}

@Test func anArrowAnchoredToAZoneIsRejected() {
    // An arrow leaving a zone boundary claims the whole position produces the
    // target, which is almost always false and never what the sources say.
    let beat = GrammarBeat(
        prose: "Bad.",
        items: [a, b],
        zones: [GrammarZone(id: "z", label: "one position", items: ["a"])],
        arrows: [GrammarArrow(from: "z", to: "b", label: "produces")]
    )
    #expect(beat.issues.contains { $0.contains("z") && $0.contains("item") })
}

@Test func anArrowToAnUnknownEndpointIsRejected() {
    let beat = GrammarBeat(
        prose: "Bad.",
        items: [a],
        zones: [],
        arrows: [GrammarArrow(from: "a", to: "nowhere", label: "x")]
    )
    #expect(beat.issues.contains { $0.contains("nowhere") })
}

@Test func aZoneNamingAMissingItemIsRejected() {
    let beat = GrammarBeat(
        prose: "Bad.",
        items: [a],
        zones: [GrammarZone(id: "z", label: "z", items: ["a", "ghost"])],
        arrows: []
    )
    #expect(beat.issues.contains { $0.contains("ghost") })
}

@Test func proseIsCappedAtThreeSentences() {
    let beat = GrammarBeat(prose: "One. Two. Three. Four.", items: [], zones: [], arrows: [])
    #expect(beat.issues.contains { $0.contains("three sentences") })
}

@Test func layerZeroIsWellFormedAndUsesNoTraditionVocabulary() {
    // Layer Zero teaches the grammar on empty forms. No Hebrew, no planets,
    // no names — if any appear, the layer has stopped being vocabulary-free.
    let forbidden = ["Kether", "Chesed", "Jupiter", "Kaph", "Sephirah", "Tarot", "Crowley"]
    #expect(!LayerZero.beats.isEmpty)
    for beat in LayerZero.beats {
        #expect(beat.issues.isEmpty, "\(beat.prose.prefix(30)) — \(beat.issues)")
        for word in forbidden {
            #expect(!beat.prose.contains(word), "Layer Zero must not name \(word)")
        }
    }
}
