#!/usr/bin/env bash
# Wraps the built binary in a .app bundle so it can be launched from Finder
# rather than through `swift run`.
set -euo pipefail

cd "$(dirname "$0")"
CONFIG="${1:-release}"
swift build -c "$CONFIG"

BINARY=".build/$CONFIG/SevenSevenSeven"
APP="SevenSevenSeven.app"

rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS"
cp "$BINARY" "$APP/Contents/MacOS/SevenSevenSeven"

cat > "$APP/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleName</key><string>777</string>
    <key>CFBundleDisplayName</key><string>777</string>
    <key>CFBundleIdentifier</key><string>local.symbolic-network.SevenSevenSeven</string>
    <key>CFBundleExecutable</key><string>SevenSevenSeven</string>
    <key>CFBundlePackageType</key><string>APPL</string>
    <key>CFBundleShortVersionString</key><string>1.0</string>
    <key>LSMinimumSystemVersion</key><string>14.0</string>
    <key>NSHighResolutionCapable</key><true/>
</dict>
</plist>
PLIST

echo "Built $APP"
echo "It searches upward from its own location for data/graph.json, so keep it"
echo "inside the repo, or pick the file once via the open panel."
