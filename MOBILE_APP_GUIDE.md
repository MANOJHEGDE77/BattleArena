# 📱 Universal Cross-Platform Mobile App Guide (iOS & Android)

**Cyber Battle Arena** is engineered as a true universal cross-platform gaming app. It runs with 60 FPS hardware-accelerated ballistics, dual-stick tactile controls, and immersive full-screen display across both **Apple iOS (iPhone & iPad)** and **Google Android (Phones, Tablets, Foldables, and Chromebooks)**.

---

## 🏗️ Architecture Overview

The game utilizes a high-performance native container architecture:

```
                          Cyber Battle Arena Game Engine
                       (WebGL / Canvas / Web Audio / WASM)
                                       │
                ┌──────────────────────┴──────────────────────┐
                ▼                                             ▼
       🍏 Apple iOS App                             🤖 Android App
  (Xcode Project / WKWebView)                    (Android Studio / TWA)
   • Swift 5.0 Native Shell                       • Java 17 + Android 14/15 SDK
   • Metal GPU Acceleration                       • Direct3D / OpenGL / Vulkan
   • AVAudioSession Game Audio                    • Sensor Landscape Lock
   • iPhone Notch / Island Insets                 • Zero URL Bar Asset Links
   • Location: ios/App/                           • Location: android/
```

---

## 🍏 Part 1: Apple iOS App (iPhone & iPad)

### Method 1: Build with Xcode (For App Store & TestFlight)

The complete native iOS Xcode project is located in `ios/App/App.xcodeproj`.

1. **Open in Xcode**:
   - On a Mac, double-click or open:
     ```bash
     open ios/App/App.xcodeproj
     ```
2. **Select Your Signing Team**:
   - Click on the top-level **App** project in the left navigator.
   - Go to the **Signing & Capabilities** tab.
   - Check **Automatically manage signing** and select your **Apple Developer Team**.
   - Bundle Identifier: `com.cyberbattlearena.ios` (or your custom company identifier).
3. **Run on Device or Simulator**:
   - Connect your iPhone or iPad via USB (or choose any iOS Simulator, e.g., iPhone 15 Pro / iPad Pro).
   - Press <kbd>Cmd</kbd> + <kbd>R</kbd> (or click the **Play** button in Xcode).
   - The app installs and launches instantly in full-screen landscape!
4. **Publish to App Store / TestFlight**:
   - Select device target: **Any iOS Device (arm64)**.
   - Click **Product > Archive** from the menu.
   - Once the archive completes, click **Distribute App > App Store Connect**.
   - Your build will appear in App Store Connect for TestFlight beta testing and App Store review!

---

### Method 2: Instant 1-Click iOS Home Screen App (Zero App Store Wait)

iOS Safari supports installing Web Apps directly to the iPhone/iPad home screen with full standalone capabilities:

1. Open **Safari** on your iPhone or iPad.
2. Navigate to your game URL: `https://cyber-battle-arena.vercel.app` (or your deployed server).
3. Tap the **Share** button (`⎋` box with arrow up at the bottom of Safari).
4. Scroll down and tap **Add to Home Screen**.
5. Tap **Add** in the top-right corner.
6. The **Cyber Arena** icon appears right on your iPhone/iPad home screen!
7. Tapping the icon launches the game in **full-screen landscape mode** with:
   - Zero Safari browser address bar
   - Dedicated GPU canvas rasterization
   - Automatic notch & Dynamic Island padding
   - Persistent pilot progress and career stats saved locally.

---

## 🤖 Part 2: Google Android App (Google Play Store & APK)

The complete native Android project is located in `android/`.

### Method 1: Android Studio (Recommended)

1. Open **Android Studio**.
2. Click **Open** and select the `android` folder (`battlle-arena/android`).
3. Click **Build > Generate Signed Bundle / APK...**
4. Select **Android App Bundle (.aab)** for Google Play Store, or **APK** for direct device sideloading.
5. Select your `release.keystore` and build the release package.

### Method 2: Command Line (Gradle)

```powershell
cd android
./gradlew assembleRelease  # For direct release .apk
./gradlew bundleRelease    # For Google Play Store .aab bundle
```

### Method 3: Google Bubblewrap CLI (TWA)

```bash
npm install -g @bubblewrap/cli
npx @bubblewrap/cli build
```

> 📖 **Full Google Play Store Submission Guide**:
> Refer to [GOOGLE_PLAY_STORE_GUIDE.md](file:///c:/Users/kanni/IdeaProjects/battlle-arena/GOOGLE_PLAY_STORE_GUIDE.md) for complete keystore commands, Digital Asset Links setup, content rating answers, and Play Console rollout steps.

---

## ⚡ Part 3: Capacitor CLI Unified Workflow

This project includes a fully configured `capacitor.config.json` that bridges both platforms under a single command line:

```json
{
  "appId": "com.cyberbattlearena.app",
  "appName": "Cyber Battle Arena",
  "webDir": "docs",
  "server": {
    "url": "https://cyber-battle-arena.vercel.app"
  }
}
```

### Useful Capacitor Commands:
```bash
# Sync web game changes to both native projects
npx cap sync

# Open Android project in Android Studio
npx cap open android

# Open iOS project in Xcode (on macOS)
npx cap open ios

# Run directly on an attached Android device
npx cap run android

# Run directly on an attached iPhone
npx cap run ios
```

---

## 🎨 Store Listing Assets Ready to Submit

Both Apple App Store and Google Play Store graphic requirements are satisfied:

| Asset | Source in Repository | Spec |
|---|---|---|
| **App Icon (Universal)** | `docs/assets/icon-512.png` | 512×512 & 1024×1024 32-bit PNG |
| **Feature Graphic / Banner**| `docs/assets/social-preview.png` | 1024×500 px PNG |
| **Screenshot 1 (Matchmaking)** | `docs/assets/snap_play.png` | 1422×804 px 16:9 Landscape |
| **Screenshot 2 (Combat Arena)**| `docs/assets/snap_combat.png` | 1422×804 px 16:9 Landscape |
| **Screenshot 3 (Class Roster)**| `docs/assets/snap_operators.png` | 1422×804 px 16:9 Landscape |
| **Screenshot 4 (Career Stats)** | `docs/assets/snap_career.png` | 1422×804 px 16:9 Landscape |

---

## 🧪 Verification & Health Check

Run the mobile validation suite anytime from your terminal:

```bash
# Verify all mobile assets (Android & iOS)
npm run mobile

# Run 28 automated mobile cross-platform tests
npm run test:mobile

# Run Google Play Store readiness tests
npm run test:playstore
```
