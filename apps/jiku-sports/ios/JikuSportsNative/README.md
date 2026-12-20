# JikuSportsNative (iOS Shell Package)

Swift Package bridging the unified `apps/jiku-sports` web/PWA suite (`WKWebView`) to:
- **Apple HealthKit** (`HKWorkoutBuilder` for Boxing, Tennis, Baseball, Functional Strength)
- **StoreKit 2** (`com.jiku.sports.pro.monthly` / `com.jiku.sports.pro.yearly`)
- **UNUserNotificationCenter** (native daily Triathlon reminders)
- **AVRoutePickerView** (AirPlay to Living Room TV)
- **UIImpactFeedbackGenerator / UINotificationFeedbackGenerator** (native haptics)

## Build & TestFlight
1. Build web bundle: `cd apps/jiku-sports && npm run bundle:sports && npm run build`
2. Create an Xcode iOS App target (`com.jiku.sports`), add this local Swift Package (`JikuSportsNative`), copy `Info.plist.template` keys, and enable HealthKit + In-App Purchase + Push Notifications capabilities.
3. Run unit tests on macOS: `swift test`
