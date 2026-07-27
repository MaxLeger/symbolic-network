import SwiftUI
import AppKit
import SevenSevenSevenCore

@main
struct SevenSevenSevenApp: App {
    init() {
        // A bare SPM executable launches as an accessory process with no Dock
        // icon and no menu bar focus. This makes it behave like a normal app.
        NSApplication.shared.setActivationPolicy(.regular)
        NSApplication.shared.activate(ignoringOtherApps: true)
    }

    var body: some Scene {
        WindowGroup("777") {
            RootView()
                .frame(minWidth: 1000, minHeight: 700)
                .preferredColorScheme(.dark)
        }
    }
}
