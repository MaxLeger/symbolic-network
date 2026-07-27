import SwiftUI
import AppKit

public struct RootView: View {
    @State private var store: GraphStore?
    @State private var startupError: String?
    @State private var history = TravelHistory()
    @State private var monitor: GraphFileMonitor?
    @State private var searchText = ""
    @State private var pinnedID: String?

    public init() {}

    public var body: some View {
        Group {
            if let store {
                loaded(store)
            } else {
                MissingGraphView(error: startupError) { url in
                    GraphLocator.remember(url)
                    load(from: url)
                }
            }
        }
        .background(Theme.ground)
        .onAppear {
            if let url = GraphLocator.locate() {
                load(from: url)
            } else {
                startupError = "Could not find data/graph.json above this app."
            }
        }
    }

    private var routeIDs: Set<String> {
        guard let store, let pinnedID, let current = history.current, pinnedID != current else { return [] }
        var ids = Set(store.route(from: pinnedID, to: current).map(\.node.id))
        ids.insert(pinnedID)
        return ids
    }

    private func loaded(_ store: GraphStore) -> some View {
        NavigationSplitView {
            TreeView(
                store: store,
                selectedID: history.current,
                routeIDs: routeIDs,
                onSelect: { history.visit($0) }
            )
            .navigationSplitViewColumnWidth(min: 420, ideal: 560)
        } detail: {
            if let id = history.current, let node = store.node(id: id) {
                NodeDetailView(
                    store: store,
                    node: node,
                    pinnedID: pinnedID,
                    onSelect: { history.visit($0) },
                    onPin: { pinnedID = $0 }
                )
            } else {
                VStack(spacing: 10) {
                    Text("777").font(.system(size: 30)).foregroundStyle(Theme.accent)
                    Text("Select a Sephirah or a Path")
                        .foregroundStyle(Theme.muted)
                    Text("\(store.allNodes.count) nodes · \(store.graph.edges.count) edges")
                        .font(.caption)
                        .foregroundStyle(Theme.muted.opacity(0.7))
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .background(Theme.ground)
            }
        }
        .toolbar {
            ToolbarItem(placement: .navigation) {
                Button { history.goBack() } label: { Image(systemName: "chevron.left") }
                    .disabled(!history.canGoBack)
                    .keyboardShortcut("[", modifiers: .command)
            }
            ToolbarItem(placement: .navigation) {
                Button { history.goForward() } label: { Image(systemName: "chevron.right") }
                    .disabled(!history.canGoForward)
                    .keyboardShortcut("]", modifiers: .command)
            }
            ToolbarItem(placement: .primaryAction) {
                SearchField(store: store, text: $searchText) { history.visit($0) }
            }
        }
        .overlay(alignment: .bottom) {
            if let error = store.loadError {
                Text("Reload failed — showing the last good graph. \(error)")
                    .font(.caption)
                    .padding(8)
                    .background(Theme.contested)
                    .foregroundStyle(Theme.accent)
                    .clipShape(RoundedRectangle(cornerRadius: 8))
                    .padding()
            }
        }
    }

    private func load(from url: URL) {
        do {
            let loaded = try GraphStore(url: url)
            store = loaded
            startupError = nil
            let watcher = GraphFileMonitor(url: url) {
                DispatchQueue.main.async { loaded.reload() }
            }
            watcher.start()
            monitor = watcher
        } catch {
            startupError = String(describing: error)
        }
    }
}

struct MissingGraphView: View {
    let error: String?
    let onPick: (URL) -> Void

    var body: some View {
        VStack(spacing: 16) {
            Text("777").font(.system(size: 28)).foregroundStyle(Theme.accent)
            Text(error ?? "Could not find data/graph.json")
                .foregroundStyle(Theme.muted)
                .multilineTextAlignment(.center)
                .frame(maxWidth: 520)
            Button("Locate graph.json…") {
                let panel = NSOpenPanel()
                panel.allowedContentTypes = [.json]
                panel.canChooseDirectories = false
                if panel.runModal() == .OK, let url = panel.url { onPick(url) }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Theme.ground)
    }
}
