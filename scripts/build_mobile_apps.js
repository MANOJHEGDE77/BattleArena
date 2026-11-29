#!/usr/bin/env node

/**
 * Cyber Battle Arena - Universal Cross-Platform Mobile Packaging Engine (Android & iOS)
 * Validates, prepares, and inspects native Android and iOS application wrappers.
 */

const fs = require('fs');
const path = require('path');

console.log('===============================================================');
console.log(' CYBER BATTLE ARENA - CROSS-PLATFORM MOBILE ENGINE (iOS & ANDROID)');
console.log('===============================================================');

const ROOT_DIR = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT_DIR, 'docs');
const ANDROID_DIR = path.join(ROOT_DIR, 'android');
const IOS_DIR = path.join(ROOT_DIR, 'ios');

let errors = 0;

function check(label, condition, errorMsg = '') {
    if (condition) {
        console.log(`✅ ${label}`);
        return true;
    } else {
        console.error(`❌ FAILED: ${label} - ${errorMsg}`);
        errors++;
        return false;
    }
}

// 1. Validate Capacitor Configuration
const capConfigPath = path.join(ROOT_DIR, 'capacitor.config.json');
check('capacitor.config.json exists', fs.existsSync(capConfigPath));
if (fs.existsSync(capConfigPath)) {
    try {
        const cap = JSON.parse(fs.readFileSync(capConfigPath, 'utf8'));
        check('Capacitor App ID configured', cap.appId === 'com.cyberbattlearena.app');
        check('Capacitor webDir set to docs', cap.webDir === 'docs');
        check('Capacitor iOS configuration present', Boolean(cap.ios));
        check('Capacitor Android configuration present', Boolean(cap.android));
    } catch (e) {
        check('capacitor.config.json is valid JSON', false, e.message);
    }
}

// 2. Validate Android Wrapper Project
const requiredAndroid = [
    'build.gradle',
    'settings.gradle',
    'gradle.properties',
    path.join('app', 'build.gradle'),
    path.join('app', 'src', 'main', 'AndroidManifest.xml'),
    path.join('app', 'src', 'main', 'java', 'com', 'cyberbattlearena', 'twa', 'MainActivity.java'),
    path.join('app', 'src', 'main', 'res', 'values', 'strings.xml')
];
requiredAndroid.forEach(f => {
    check(`Android: ${f}`, fs.existsSync(path.join(ANDROID_DIR, f)));
});

// 3. Validate iOS Xcode Project
const requiredIos = [
    path.join('App', 'App.xcodeproj', 'project.pbxproj'),
    path.join('App', 'App', 'AppDelegate.swift'),
    path.join('App', 'App', 'ViewController.swift'),
    path.join('App', 'App', 'Info.plist'),
    path.join('App', 'App', 'Assets.xcassets', 'AppIcon.appiconset', 'Contents.json'),
    path.join('App', 'App', 'Assets.xcassets', 'AppIcon.appiconset', 'AppIcon-192.png'),
    path.join('App', 'App', 'Assets.xcassets', 'AppIcon.appiconset', 'AppIcon-512.png')
];
requiredIos.forEach(f => {
    check(`iOS: ${f}`, fs.existsSync(path.join(IOS_DIR, f)));
});

// 4. Validate HTML & CSS Safe-Area Insets for iOS & Android
const htmlPath = path.join(DOCS_DIR, 'index.html');
const cssPath = path.join(DOCS_DIR, 'css', 'style.css');

if (fs.existsSync(htmlPath)) {
    const html = fs.readFileSync(htmlPath, 'utf8');
    check('HTML has viewport-fit=cover for iPhone notch/island', html.includes('viewport-fit=cover'));
    check('HTML has apple-mobile-web-app-capable', html.includes('apple-mobile-web-app-capable'));
    check('HTML links apple-touch-icon', html.includes('apple-touch-icon'));
}

if (fs.existsSync(cssPath)) {
    const css = fs.readFileSync(cssPath, 'utf8');
    check('CSS uses safe-area-inset for touch overlay', css.includes('env(safe-area-inset-'));
    check('CSS sets -webkit-touch-callout: none', css.includes('-webkit-touch-callout: none'));
}

console.log('===============================================================');
if (errors === 0) {
    console.log('🎉 ALL CROSS-PLATFORM MOBILE ASSETS VERIFIED 100% READY!');
    console.log('---------------------------------------------------------------');
    console.log('NATIVE APP DEPLOYMENT OPTIONS:');
    console.log('');
    console.log('📱 FOR ANDROID (Google Play Store & APK):');
    console.log('   - Android Studio: Open the "android/" folder and click Build > Generate Signed Bundle / APK.');
    console.log('   - Gradle: Run "cd android && ./gradlew bundleRelease".');
    console.log('   - Bubblewrap: Run "npx @bubblewrap/cli build".');
    console.log('');
    console.log('🍏 FOR iOS (Apple App Store & iPhone / iPad):');
    console.log('   - Xcode: Open "ios/App/App.xcodeproj" in Xcode on macOS.');
    console.log('   - Select your connected iPhone or iPad and hit Run (Cmd + R).');
    console.log('   - Archive & Distribute to App Store Connect / TestFlight via Product > Archive.');
    console.log('   - Instant iOS Home Screen App: Open Safari -> Tap Share -> "Add to Home Screen".');
    console.log('');
    console.log('⚡ VIA CAPACITOR CLI:');
    console.log('   - Run "npx cap sync" to synchronize web assets to both platforms.');
    console.log('   - Run "npx cap open ios" to launch Xcode.');
    console.log('   - Run "npx cap open android" to launch Android Studio.');
    console.log('===============================================================');
    process.exit(0);
} else {
    console.error(`💥 Found ${errors} error(s) in cross-platform mobile readiness.`);
    process.exit(1);
}
