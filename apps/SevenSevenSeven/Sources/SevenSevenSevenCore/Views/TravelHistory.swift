public struct TravelHistory {
    private var back: [String] = []
    private var forward: [String] = []
    public private(set) var current: String?

    public init() {}

    public var canGoBack: Bool { !back.isEmpty }
    public var canGoForward: Bool { !forward.isEmpty }

    public mutating func visit(_ id: String) {
        guard id != current else { return }
        if let current { back.append(current) }
        current = id
        forward.removeAll()
    }

    @discardableResult
    public mutating func goBack() -> String? {
        guard let previous = back.popLast() else { return nil }
        if let current { forward.append(current) }
        current = previous
        return previous
    }

    @discardableResult
    public mutating func goForward() -> String? {
        guard let next = forward.popLast() else { return nil }
        if let current { back.append(current) }
        current = next
        return next
    }
}
