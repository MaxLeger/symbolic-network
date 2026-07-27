import SwiftUI

public struct PathSegment: Identifiable {
    public let pathID: String
    public let from: CGPoint
    public let to: CGPoint
    public let glyph: String
    public var id: String { pathID }
}

public enum TreeGeometry {
    /// Endpoints come from each Path node's two PATH_OF edges, so the Tree is
    /// never a second hardcoded copy of the topology.
    public static func pathSegments(in store: GraphStore) -> [PathSegment] {
        store.allNodes
            .filter { $0.category == .path }
            .compactMap { path in
                let neighbors = store.neighbors(of: path.id)
                let termini = neighbors
                    .filter { $0.edge.relationshipType == .pathOf && $0.isOutbound }
                    .map(\.node.id)
                guard termini.count == 2,
                      let from = TreeLayout.position(for: termini[0]),
                      let to = TreeLayout.position(for: termini[1]) else { return nil }

                let glyph = neighbors
                    .first { $0.node.category == .hebrewLetter }
                    .flatMap { $0.node.metadata?["glyph"]?.stringValue } ?? "·"

                return PathSegment(pathID: path.id, from: from, to: to, glyph: glyph)
            }
            .sorted { $0.pathID < $1.pathID }
    }

    public static func scale(_ point: CGPoint, in size: CGSize, inset: CGFloat) -> CGPoint {
        CGPoint(
            x: inset + point.x * (size.width - inset * 2),
            y: inset + point.y * (size.height - inset * 2)
        )
    }
}

public struct TreeView: View {
    let store: GraphStore
    let selectedID: String?
    /// True when the current node is off-Tree, so the retained selection is
    /// shown faintly rather than as the live one.
    let selectionIsStale: Bool
    /// Nodes on the current route, drawn lit so a computed path is visible.
    let routeIDs: Set<String>
    let onSelect: (String) -> Void

    @State private var hoveredID: String?
    @State private var zoom: CGFloat = 1
    @State private var baseZoom: CGFloat = 1
    @State private var pan: CGSize = .zero
    @State private var basePan: CGSize = .zero

    public init(
        store: GraphStore,
        selectedID: String?,
        selectionIsStale: Bool = false,
        routeIDs: Set<String> = [],
        onSelect: @escaping (String) -> Void
    ) {
        self.store = store
        self.selectedID = selectedID
        self.selectionIsStale = selectionIsStale
        self.routeIDs = routeIDs
        self.onSelect = onSelect
    }

    private var segments: [PathSegment] { TreeGeometry.pathSegments(in: store) }
    private var sephiroth: [Node] { store.allNodes.filter { $0.category == .sephirah } }

    private func strokeColor(selected: Bool, hovered: Bool, onRoute: Bool) -> Color {
        if hovered { return Theme.accent }
        if selected { return selectionIsStale ? Theme.accent.opacity(0.45) : Theme.accent }
        if onRoute { return Theme.accent.opacity(0.8) }
        return Theme.path
    }

    public var body: some View {
        GeometryReader { proxy in
            let size = proxy.size
            let inset: CGFloat = 52

            ZStack {
                ForEach(segments) { segment in
                    let a = TreeGeometry.scale(segment.from, in: size, inset: inset)
                    let b = TreeGeometry.scale(segment.to, in: size, inset: inset)
                    let selected = selectedID == segment.pathID
                    let hovered = hoveredID == segment.pathID
                    let onRoute = routeIDs.contains(segment.pathID)
                    let line = Path { path in
                        path.move(to: a)
                        path.addLine(to: b)
                    }

                    line.stroke(
                        strokeColor(selected: selected, hovered: hovered, onRoute: onRoute),
                        lineWidth: (selected && !selectionIsStale) || hovered ? 3.5 : (onRoute ? 2.5 : 1.5)
                    )

                    // A wide invisible stroke over the line so the whole path is
                    // clickable, not just the glyph badge at its midpoint.
                    line.stroke(Color.clear, lineWidth: 16)
                        .contentShape(line.strokedPath(StrokeStyle(lineWidth: 16)))
                        .onHover { hoveredID = $0 ? segment.pathID : nil }
                        .onTapGesture { onSelect(segment.pathID) }
                        .help(store.node(id: segment.pathID)?.label ?? "")

                    Text(segment.glyph)
                        .font(.system(size: 15))
                        .foregroundStyle(strokeColor(selected: selected, hovered: hovered, onRoute: onRoute))
                        .frame(width: 24, height: 24)
                        .background(Circle().fill(Theme.ground))
                        .position(x: (a.x + b.x) / 2, y: (a.y + b.y) / 2)
                        .onHover { hoveredID = $0 ? segment.pathID : nil }
                        .onTapGesture { onSelect(segment.pathID) }
                        .help(store.node(id: segment.pathID)?.label ?? "")
                }

                ForEach(sephiroth) { node in
                    if let normalised = TreeLayout.position(for: node.id) {
                        let point = TreeGeometry.scale(normalised, in: size, inset: inset)
                        let selected = selectedID == node.id
                        let hovered = hoveredID == node.id
                        let onRoute = routeIDs.contains(node.id)

                        ZStack {
                            Circle()
                                .fill(Theme.surface)
                                .overlay(
                                    Circle().stroke(
                                        strokeColor(selected: selected, hovered: hovered, onRoute: onRoute),
                                        lineWidth: (selected && !selectionIsStale) || hovered ? 2.5 : (onRoute ? 2 : 1.5)
                                    )
                                )
                            Text(node.label)
                                .font(.system(size: 11))
                                .foregroundStyle(Theme.text)
                                .minimumScaleFactor(0.7)
                                .padding(.horizontal, 4)
                        }
                        .frame(width: 66, height: 66)
                        .position(point)
                        .onHover { hoveredID = $0 ? node.id : nil }
                        .onTapGesture { onSelect(node.id) }
                        .help(node.label)
                    }
                }
            }
            .scaleEffect(zoom)
            .offset(pan)
            .contentShape(Rectangle())
            .gesture(
                SimultaneousGesture(
                    // Both gestures report values relative to their own start, so
                    // each needs a stored base or every new gesture snaps back.
                    MagnificationGesture()
                        .onChanged { zoom = max(0.5, min(3, baseZoom * $0)) }
                        .onEnded { _ in baseZoom = zoom },
                    DragGesture()
                        .onChanged {
                            pan = CGSize(
                                width: basePan.width + $0.translation.width,
                                height: basePan.height + $0.translation.height
                            )
                        }
                        .onEnded { _ in basePan = pan }
                )
            )
            .onTapGesture(count: 2) {
                withAnimation(.easeOut(duration: 0.2)) {
                    zoom = 1; baseZoom = 1; pan = .zero; basePan = .zero
                }
            }
        }
        .background(Theme.ground)
    }
}
