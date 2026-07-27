import SwiftUI

public struct SearchField: View {
    let store: GraphStore
    @Binding var text: String
    let onSelect: (String) -> Void

    @State private var showingResults = false

    public init(store: GraphStore, text: Binding<String>, onSelect: @escaping (String) -> Void) {
        self.store = store
        self._text = text
        self.onSelect = onSelect
    }

    private var results: [Node] { Array(store.search(text).prefix(12)) }

    public var body: some View {
        TextField("Search", text: $text)
            .textFieldStyle(.roundedBorder)
            .frame(width: 220)
            .onChange(of: text) { _, new in
                showingResults = !new.trimmingCharacters(in: .whitespaces).isEmpty
            }
            .onSubmit {
                if let first = results.first {
                    onSelect(first.id)
                    text = ""
                    showingResults = false
                }
            }
            .popover(isPresented: $showingResults, arrowEdge: .bottom) {
                VStack(alignment: .leading, spacing: 0) {
                    if results.isEmpty {
                        Text("No matches").font(.caption)
                            .foregroundStyle(Theme.muted).padding(10)
                    } else {
                        ForEach(results) { node in
                            Button {
                                onSelect(node.id)
                                text = ""
                                showingResults = false
                            } label: {
                                HStack {
                                    Text(node.label).font(.system(size: 12))
                                        .foregroundStyle(Theme.text)
                                    Spacer()
                                    Text(node.category.rawValue).font(.system(size: 10))
                                        .foregroundStyle(Theme.muted)
                                }
                                .padding(.horizontal, 10)
                                .padding(.vertical, 6)
                                .contentShape(Rectangle())
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
                .frame(width: 300)
                .background(Theme.surface)
            }
    }
}
