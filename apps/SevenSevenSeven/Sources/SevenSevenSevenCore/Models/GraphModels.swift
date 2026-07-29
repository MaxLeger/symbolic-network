import Foundation

public enum Category: String, Codable, Hashable, CaseIterable, Sendable {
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
    case hexagram = "Hexagram"
}

public enum Tradition: String, Codable, Hashable, CaseIterable, Sendable {
    case hermetic = "Hermetic"
    case thelemic = "Thelemic"
    case qabalah = "Qabalah"
    case norse = "Norse"
    case roman = "Roman"
    case greek = "Greek"
    case egyptian = "Egyptian"
    case universal = "Universal"
    case iChing = "I Ching"
}

public enum Relationship: String, Codable, Hashable, CaseIterable, Sendable {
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
    /// 錯 — flip every line. An involution, hence bidirectional.
    case complementOf = "COMPLEMENT_OF"
    /// 綜 — reverse the order of the lines. An involution, hence bidirectional.
    case inverseOf = "INVERSE_OF"
    /// One moving line. The transformation 777 has no equivalent of.
    case lineChange = "LINE_CHANGE"
}

public struct Node: Codable, Identifiable, Hashable, Sendable {
    public let id: String
    public let label: String
    public let category: Category
    public let tradition: Tradition
    public let description: String?
    public let archetypeID: String?
    public let metadata: [String: JSONValue]?

    enum CodingKeys: String, CodingKey {
        case id, label, category, tradition, description, metadata
        case archetypeID = "archetype_id"
    }
}

public struct Edge: Codable, Hashable, Sendable {
    public let source: String
    public let target: String
    public let relationshipType: Relationship
    public let weight: Double
    public let inverseLabel: String?
    public let bidirectional: Bool
    public let tradition: Tradition?
    public let notes: String?

    enum CodingKeys: String, CodingKey {
        case source, target, weight, bidirectional, tradition, notes
        case relationshipType = "relationship_type"
        case inverseLabel = "inverse_label"
    }

    public init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        source = try container.decode(String.self, forKey: .source)
        target = try container.decode(String.self, forKey: .target)
        relationshipType = try container.decode(Relationship.self, forKey: .relationshipType)
        weight = try container.decode(Double.self, forKey: .weight)
        inverseLabel = try container.decodeIfPresent(String.self, forKey: .inverseLabel)
        tradition = try container.decodeIfPresent(Tradition.self, forKey: .tradition)
        notes = try container.decodeIfPresent(String.self, forKey: .notes)
        // Zod declares this `.default(false)`, so a hand-edited file may omit it.
        // Failing the whole decode over a missing optional flag would blank the
        // app for a file the TypeScript side considers valid.
        bidirectional = try container.decodeIfPresent(Bool.self, forKey: .bidirectional) ?? false
    }
}

public struct Graph: Codable, Sendable {
    public let nodes: [Node]
    public let edges: [Edge]
}
