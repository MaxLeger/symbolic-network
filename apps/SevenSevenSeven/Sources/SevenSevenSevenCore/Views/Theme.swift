import SwiftUI

public enum Theme {
    public static let ground = Color(red: 0.071, green: 0.063, blue: 0.055)    // #12100e
    public static let surface = Color(red: 0.102, green: 0.086, blue: 0.063)   // #1a1610
    public static let contested = Color(red: 0.137, green: 0.102, blue: 0.063) // #231a10
    public static let path = Color(red: 0.541, green: 0.427, blue: 0.204)      // #8a6d34
    public static let accent = Color(red: 0.910, green: 0.725, blue: 0.333)    // #e8b955
    public static let text = Color(red: 0.941, green: 0.902, blue: 0.824)      // #f0e6d2
    public static let muted = Color(red: 0.420, green: 0.388, blue: 0.341)     // #6b6357

    // The two primitives of the visual grammar are distinguished by hue as well
    // as by form: zones are green and contain, arrows are gold and derive.
    public static let zone = Color(red: 0.478, green: 0.604, blue: 0.427)      // #7a9a6b
    public static let zoneFill = Color(red: 0.086, green: 0.125, blue: 0.059)  // #16200f
}
