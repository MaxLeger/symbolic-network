// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "SevenSevenSeven",
    platforms: [.macOS(.v14)],
    targets: [
        .target(
            name: "SevenSevenSevenCore",
            swiftSettings: [.swiftLanguageMode(.v5)]
        ),
        .executableTarget(
            name: "SevenSevenSeven",
            dependencies: ["SevenSevenSevenCore"],
            swiftSettings: [.swiftLanguageMode(.v5)]
        ),
        .testTarget(
            name: "SevenSevenSevenCoreTests",
            dependencies: ["SevenSevenSevenCore"],
            swiftSettings: [.swiftLanguageMode(.v5)]
        ),
    ]
)
