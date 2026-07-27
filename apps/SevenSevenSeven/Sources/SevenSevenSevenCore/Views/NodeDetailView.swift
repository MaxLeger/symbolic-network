import SwiftUI

public struct CorrespondenceGroup: Identifiable {
    public let category: Category
    public let neighbors: [Neighbor]
    /// True when two or more CORRESPONDS_TO edges into this category disagree
    /// about tradition. Every row in such a group is marked — the app takes no
    /// position on which reading wins.
    public let isContested: Bool

    public var id: String { category.rawValue }

    public static func build(for node: Node, in store: GraphStore) -> [CorrespondenceGroup] {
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

public struct NodeDetailView: View {
    let store: GraphStore
    let node: Node
    let pinnedID: String?
    let onSelect: (String) -> Void
    let onPin: (String?) -> Void

    public init(
        store: GraphStore,
        node: Node,
        pinnedID: String? = nil,
        onSelect: @escaping (String) -> Void,
        onPin: @escaping (String?) -> Void = { _ in }
    ) {
        self.store = store
        self.node = node
        self.pinnedID = pinnedID
        self.onSelect = onSelect
        self.onPin = onPin
    }

    private var glyph: String? { node.metadata?["glyph"]?.stringValue }

    private var route: [Neighbor] {
        guard let pinnedID, pinnedID != node.id else { return [] }
        return store.route(from: pinnedID, to: node.id)
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                header
                if let description = node.description {
                    Text(description)
                        .font(.system(size: 13))
                        .italic()
                        .foregroundStyle(Theme.text.opacity(0.75))
                }
                routeSection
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

    private var header: some View {
        HStack(alignment: .center, spacing: 14) {
            if let glyph {
                Text(glyph).font(.system(size: 40)).foregroundStyle(Theme.accent)
            }
            VStack(alignment: .leading, spacing: 3) {
                Text(node.label).font(.system(size: 19)).foregroundStyle(Theme.text)
                Text("\(node.category.rawValue) · \(node.tradition.rawValue)")
                    .font(.caption).foregroundStyle(Theme.muted)
            }
            Spacer()
            Button(pinnedID == node.id ? "Unpin" : "Pin as origin") {
                onPin(pinnedID == node.id ? nil : node.id)
            }
            .font(.system(size: 11))
        }
    }

    @ViewBuilder
    private var routeSection: some View {
        if let pinnedID, pinnedID != node.id, let origin = store.node(id: pinnedID) {
            VStack(alignment: .leading, spacing: 6) {
                Text("ROUTE FROM \(origin.label.uppercased())")
                    .font(.system(size: 10)).tracking(1.4)
                    .foregroundStyle(Theme.accent)

                if route.isEmpty {
                    Text("No route found.")
                        .font(.system(size: 11)).foregroundStyle(Theme.muted)
                } else {
                    Text("\(route.count) hop\(route.count == 1 ? "" : "s")")
                        .font(.system(size: 10)).foregroundStyle(Theme.muted)
                    ForEach(Array(route.enumerated()), id: \.offset) { index, hop in
                        Button { onSelect(hop.node.id) } label: {
                            HStack(spacing: 8) {
                                Text("\(index + 1)")
                                    .font(.system(size: 9))
                                    .foregroundStyle(Theme.muted)
                                    .frame(width: 14)
                                Text(hop.node.label)
                                    .font(.system(size: 12))
                                    .foregroundStyle(Theme.text)
                                Spacer()
                                Text(hop.edge.relationshipType.rawValue)
                                    .font(.system(size: 9))
                                    .foregroundStyle(Theme.muted)
                            }
                            .padding(.horizontal, 11)
                            .padding(.vertical, 7)
                            .background(Theme.contested)
                            .clipShape(RoundedRectangle(cornerRadius: 8))
                            .contentShape(Rectangle())
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
        }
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
                // The relation is always shown, using inverse_label when the edge
                // points inward — without it every row reads the same and there is
                // no way to tell PATH_OF from RULES, or inbound from outbound.
                VStack(alignment: .trailing, spacing: 2) {
                    Text(String(format: "%.1f", neighbor.edge.weight))
                        .font(.system(size: 10)).foregroundStyle(Theme.muted)
                    Text(label)
                        .font(.system(size: 9))
                        .foregroundStyle(neighbor.isOutbound ? Theme.muted : Theme.muted.opacity(0.75))
                    if let tradition = neighbor.edge.tradition {
                        Text(tradition.rawValue)
                            .font(.system(size: 10)).foregroundStyle(Theme.muted)
                    }
                }
            }
            .padding(.horizontal, 11)
            .padding(.vertical, 9)
            .background(contested ? Theme.contested : Theme.surface)
            .overlay(alignment: .leading) {
                if contested { Rectangle().fill(Theme.accent).frame(width: 2) }
            }
            .clipShape(RoundedRectangle(cornerRadius: 8))
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}
