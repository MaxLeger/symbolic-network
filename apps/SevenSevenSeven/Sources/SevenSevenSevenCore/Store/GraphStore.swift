import Foundation
import Observation

public struct Neighbor: Identifiable, Hashable {
    public let node: Node
    public let edge: Edge
    /// True when `edge.source` is the node the query started from. Precomputed
    /// so views can pick between the relationship label and its inverse without
    /// re-deriving direction.
    public let isOutbound: Bool

    public var id: String { "\(edge.source)-\(edge.relationshipType.rawValue)-\(edge.target)" }
}

@Observable
public final class GraphStore {
    public private(set) var graph: Graph
    public private(set) var loadError: String?
    public let url: URL

    private var nodesByID: [String: Node] = [:]
    private var edgesByNodeID: [String: [Edge]] = [:]

    public init(url: URL) throws {
        self.url = url
        self.graph = try Self.decode(from: url)
        reindex()
    }

    private static func decode(from url: URL) throws -> Graph {
        try JSONDecoder().decode(Graph.self, from: Data(contentsOf: url))
    }

    /// `uniquingKeysWith` rather than `uniqueKeysWithValues`: the latter traps at
    /// runtime on a duplicate id. The TypeScript side already rejects duplicates,
    /// so a crash here would be an unhelpful way to learn the file was hand-edited.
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

    public var allNodes: [Node] { graph.nodes }

    public func node(id: String) -> Node? { nodesByID[id] }

    /// Follows edges in both directions. `bidirectional` on an edge is a claim
    /// about the relation's symmetry, not a traversal switch.
    public func neighbors(of id: String) -> [Neighbor] {
        (edgesByNodeID[id] ?? []).compactMap { edge in
            let isOutbound = edge.source == id
            let otherID = isOutbound ? edge.target : edge.source
            guard let other = nodesByID[otherID] else {
                // The TypeScript side guarantees no dangling edges, so this is
                // defence in depth — but it should say so rather than vanish.
                FileHandle.standardError.write(
                    Data("777: edge \(edge.source) -> \(edge.target) references missing node \(otherID)\n".utf8)
                )
                return nil
            }
            return Neighbor(node: other, edge: edge, isOutbound: isOutbound)
        }
    }

    /// Matches label, description, and any string in metadata — which is where
    /// Hebrew transliterations and Golden Dawn trump titles live.
    public func search(_ query: String) -> [Node] {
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

    /// Breadth-first shortest route between two nodes, following edges in both
    /// directions. Returns the hops taken, empty when no route exists or when
    /// origin and destination are the same node.
    public func route(from origin: String, to destination: String) -> [Neighbor] {
        guard origin != destination,
              nodesByID[origin] != nil,
              nodesByID[destination] != nil else { return [] }

        var cameFrom: [String: Neighbor] = [:]
        var visited: Set<String> = [origin]
        var queue: [String] = [origin]
        var head = 0

        while head < queue.count {
            let current = queue[head]
            head += 1

            for hop in neighbors(of: current) where !visited.contains(hop.node.id) {
                visited.insert(hop.node.id)
                cameFrom[hop.node.id] = hop
                if hop.node.id == destination {
                    var route: [Neighbor] = []
                    var cursor = destination
                    while let hop = cameFrom[cursor] {
                        route.append(hop)
                        cursor = hop.isOutbound ? hop.edge.source : hop.edge.target
                        if cursor == origin { break }
                    }
                    return route.reversed()
                }
                queue.append(hop.node.id)
            }
        }
        return []
    }

    /// Re-reads from disk. A decode failure leaves the loaded graph untouched
    /// and records the error, because reloads fire on partial writes.
    public func reload() {
        do {
            graph = try Self.decode(from: url)
            reindex()
            loadError = nil
        } catch {
            loadError = String(describing: error)
        }
    }
}
