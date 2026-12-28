# Second Home for iOS (Native SwiftUI + Apple Ecosystem)

Full native iOS 17+ wrapper for **Second Home** combining the crisp cel-art game engine with native Apple ecosystem features and deep thermal/battery optimization.

## Install on iPhone Without a Mac (Windows / Linux / iPhone)
GitHub Actions builds `SecondHome.ipa` automatically in the cloud on `macos-15` and publishes it to the rolling `ios-latest` GitHub Release:
- **Direct `.ipa` download:** `https://github.com/Ryan000319/honeycrumb-nook/releases/download/ios-latest/SecondHome.ipa`
- **AltStore / SideStore source feed:** `https://honeycrumb-nook.honeycrumb.workers.dev/ios/altstore.json`

To install it on your iPhone using a **free Apple ID** (no Mac and no paid Apple Developer account needed):
1. **Sideloadly (Windows PC, easiest one-time setup):** Install Sideloadly + iTunes (non-Microsoft Store version) on Windows, plug in your iPhone via USB, drag in `SecondHome.ipa`, enter your free Apple ID, and click **Start**. Then on iPhone go to **Settings -> General -> VPN & Device Management** to trust your profile.
2. **SideStore or AltStore (wireless auto-refresh):** Add `https://honeycrumb-nook.honeycrumb.workers.dev/ios/altstore.json` inside SideStore or AltStore to install and refresh updates directly from your iPhone.
3. **Instant Safari Web App (zero install):** Open `https://honeycrumb-nook.honeycrumb.workers.dev/` in iPhone Safari -> tap **Share** -> **Add to Home Screen** for full-screen play with the 60fps ProMotion cap and Battery Saver.

## Included Apple Ecosystem Features
- **Dynamic Island & Lock Screen Live Activity** (`SecondHomeWidgets/SecondHomeLiveActivity.swift`): Partner online status, room name, Cozy Days streak, Dream Jar progress bar, and deep-link `Nudge` / `Open` actions.
- **Home Screen & Lock Screen Widgets** (`SecondHomeWidgets/SecondHomeHomeWidget.swift`): `.systemSmall`, `.systemMedium`, `.accessoryCircular`, `.accessoryRectangular`, and `.accessoryInline`.
- **Thermal & Battery Governor** (`ThermalPowerManager.swift` + `js/ios-bridge.js`): Caps 120Hz ProMotion iPhones cleanly at 60fps, steps down to 30fps on Low Power Mode or `fair` heat, 20fps Cool Mode on `serious`/`critical` heat, dynamically scales canvas DPR (`2 -> 1.5 -> 1.25`), suspends idle `AudioContext` DSP after 15s, and fully halts RAF + network pings in background.
- **Core Haptics Engine** (`CozyHapticsEngine.swift`): Tactile taps, coin clicks, heartbeat cuddles, nudge rhythms, and celebrations with `isAutoShutdownEnabled = true` and thermal safety cut-off.
- **Siri & App Intents** (`AppIntents/SecondHomeIntents.swift`): Hands-free `Send a cozy nudge in Second Home`, `Check my streak in Second Home`, and `Open my Bakery/Garden/Loft`.
- **Push Notifications & Interactive Nudges** (`AppDelegate.swift` + `NotificationScheduler.swift`): APNs alerts with `Send Heart Back` quick action plus local anniversary and daily streak reminders.
- **Universal Links & Native Share Sheet** (`LocalAssetSchemeHandler.swift`, `WebGameBridge.swift`): `https://honeycrumb-nook.honeycrumb.workers.dev/?room=...` opens directly in the app; `Invite` triggers native `UIActivityViewController`.

## Quick Start on macOS (Xcode 15.4+)
1. Install XcodeGen: `brew install xcodegen`
2. Stage the web bundle: `bash ios/scripts/sync-web-bundle.sh`
3. Copy `ios/Config/Signing.xcconfig.example` to `ios/Config/Signing.xcconfig` and fill in your `DEVELOPMENT_TEAM`.
4. Generate the Xcode project: `cd ios && xcodegen generate` (from repo root: `xcodegen generate --spec ios/project.yml`).
5. Open `ios/SecondHome.xcodeproj` and press Run on an iPhone 15 Pro / 16 Pro simulator to test Dynamic Island and widgets.

## Optional Cloudflare Worker Secrets for Live Links & APNs
Configure these in Cloudflare Workers (`wrangler secret put ...` or environment variables) to light up live download buttons and push alerts automatically:
- `IOS_APP_STORE_URL`: App Store link (enables App Store button on `/ios` and in-app modal).
- `IOS_TESTFLIGHT_URL`: TestFlight public beta link.
- `IOS_IPA_URL`: Signed `.ipa` release asset URL (enables Direct `.ipa` + AltStore source feed at `/ios/altstore.json`).
- `IOS_VERSION`: Display version string (defaults to `5.2.0`).
- `APPLE_TEAM_ID`: 10-character Apple Team ID (served in `/.well-known/apple-app-site-association`).
- `APNS_KEY_ID`, `APNS_TEAM_ID`, `APNS_PRIVATE_KEY_P8`: Optional APNs ES256 key to send real push alerts and Dynamic Island remote updates.
