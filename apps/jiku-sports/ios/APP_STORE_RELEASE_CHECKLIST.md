# Jiku Sports — TestFlight & App Store Release Checklist

This guide takes `apps/jiku-sports/ios/` from free local development straight to **TestFlight** and the **Apple App Store** the moment your paid Apple Developer Program (\$99/yr) is active.

## 1. Enroll & Verify Paid Team Signing
- [ ] Enroll at https://developer.apple.com/programs/enroll/ (\$99/yr).
- [ ] Confirm your paid Team ID in Xcode -> **Settings -> Accounts**.
- [ ] Open `apps/jiku-sports/ios/JikuSports.xcodeproj`.
- [ ] Under **Signing & Capabilities**:
  - Set **Team** to your paid Apple Developer Team.
  - Confirm Bundle ID: `com.ariswerdlow.jiku.sports`.
  - Swap entitlements file to `JikuSports.PaidTeam.entitlements` (enables HealthKit, StoreKit IAP, and `aps-environment: production`).

## 2. Configure App Store Connect
- [ ] Create new iOS app record: **Jiku Sports** (`com.ariswerdlow.jiku.sports`).
- [ ] Add StoreKit 2 In-App Purchase products (matching `JikuSportsNative`):
  - `com.jiku.sports.pro.monthly` (\$7.99/mo auto-renewable)
  - `com.jiku.sports.pro.yearly` (\$49.00/yr auto-renewable)
- [ ] Add Privacy Policy URL: `https://jiku-boxing.vercel.app/privacy.html`
- [ ] Add Terms URL: `https://jiku-boxing.vercel.app/terms.html`
- [ ] Complete App Privacy questionnaire (Camera used strictly on-device for pose tracking; zero raw frames leave the device).

## 3. Build, Archive & Upload to TestFlight
Run the helper script from the repo root:
```bash
./apps/jiku-sports/scripts/prepare-ios-release.sh
```
Then open Xcode (`apps/jiku-sports/ios/JikuSports.xcodeproj`) -> **Product -> Archive** -> **Distribute App -> App Store Connect -> Upload**.

## 4. App Store Screenshots & Review Notes
- Capture 6.7" and 6.1" screenshots directly from the 3 live arenas (Boxing punch/KO replay, Tennis 60 FPS court, Baseball 489 ft moonshot) + Day-0 Passport Card.
- Use `apps/jiku-sports/launch-studio/out/jiku-sports-launch-9x16.mp4` as your vertical **App Preview** clip (trim to 15–30s in App Store Connect).
- In **App Review Notes**, explain that every game includes instant **Tap Mode** so reviewers can play all 3 sports even without stepping back in front of a camera.
