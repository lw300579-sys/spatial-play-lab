// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "JikuSportsNative",
    platforms: [
        .iOS(.v16),
        .macOS(.v13),
    ],
    products: [
        .library(
            name: "JikuSportsNative",
            targets: ["JikuSportsNative"]
        ),
    ],
    targets: [
        .target(
            name: "JikuSportsNative",
            dependencies: []
        ),
        .testTarget(
            name: "JikuSportsNativeTests",
            dependencies: ["JikuSportsNative"]
        ),
    ]
)
