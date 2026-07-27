import CoreGraphics

/// Canonical Tree of Life positions, normalised to the unit square with y
/// increasing downward. These are not computed — the geometry is meaningful
/// and fixed, so it is stated rather than derived.
public enum TreeLayout {
    public static let positions: [String: CGPoint] = [
        "kether-qabalah":    CGPoint(x: 0.50, y: 0.05),
        "chokmah-qabalah":   CGPoint(x: 0.78, y: 0.17),
        "binah-qabalah":     CGPoint(x: 0.22, y: 0.17),
        "chesed-qabalah":    CGPoint(x: 0.78, y: 0.38),
        "geburah-qabalah":   CGPoint(x: 0.22, y: 0.38),
        "tiphareth-qabalah": CGPoint(x: 0.50, y: 0.50),
        "netzach-qabalah":   CGPoint(x: 0.78, y: 0.66),
        "hod-qabalah":       CGPoint(x: 0.22, y: 0.66),
        "yesod-qabalah":     CGPoint(x: 0.50, y: 0.78),
        "malkuth-qabalah":   CGPoint(x: 0.50, y: 0.92),
    ]

    public static func position(for id: String) -> CGPoint? { positions[id] }
}
