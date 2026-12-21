#!/usr/bin/env bash
set -euo pipefail

# One-command pre-flight check before archiving Jiku Sports for TestFlight / App Store.
APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
echo "==> 1/4 Building unified web bundle (Boxing + Tennis + Baseball)..."
cd "$APP_DIR"
npm run bundle:sports
npm run typecheck
npm test
npm run build

echo "==> 2/4 Running JikuSportsNative Swift tests..."
cd "$APP_DIR/ios/JikuSportsNative"
swift test

echo "==> 3/4 Verifying Xcode project & paid-team entitlements..."
test -f "$APP_DIR/ios/JikuSports.PaidTeam.entitlements"
test -d "$APP_DIR/ios/JikuSports.xcodeproj"

echo "==> 4/4 Ready to archive!"
echo "Open: $APP_DIR/ios/JikuSports.xcodeproj"
echo "Then: Select your paid Apple Developer Team -> JikuSports.PaidTeam.entitlements -> Product > Archive -> Upload to TestFlight."
