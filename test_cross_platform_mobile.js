#!/usr/bin/env node

/**
 * Cyber Battle Arena - Cross-Platform Mobile Test Suite (iOS & Android)
 */

const fs = require('fs');
const path = require('path');

console.log('===============================================================');
console.log(' CYBER BATTLE ARENA - CROSS-PLATFORM MOBILE VERIFICATION     ');
console.log('===============================================================');

let passed = 0;
let failed = 0;

function assert(condition, message) {
    if (condition) {
        console.log(`✅ PASSED: ${message}`);
        passed++;
    } else {
        console.error(`❌ FAILED: ${message}`);
        failed++;
    }
}

// 1. Capacitor Configuration Checks
const capPath = path.join(__dirname, 'capacitor.config.json');
assert(fs.existsSync(capPath), 'capacitor.config.json exists');
if (fs.existsSync(capPath)) {
    const cap = JSON.parse(fs.readFileSync(capPath, 'utf8'));
    assert(cap.appId === 'com.cyberbattlearena.app', 'Capacitor appId is com.cyberbattlearena.app');
    assert(cap.appName === 'Cyber Battle Arena', 'Capacitor appName is Cyber Battle Arena');
    assert(cap.webDir === 'docs', 'Capacitor webDir points to docs');
    assert(cap.ios && cap.ios.scrollEnabled === false, 'Capacitor disables iOS rubberband scrolling');
}

// 2. iOS Native Project Checks
const iosDir = path.join(__dirname, 'ios', 'App');
assert(fs.existsSync(path.join(iosDir, 'App.xcodeproj', 'project.pbxproj')), 'iOS Xcode project exists');
assert(fs.existsSync(path.join(iosDir, 'App', 'AppDelegate.swift')), 'iOS AppDelegate.swift exists');
assert(fs.existsSync(path.join(iosDir, 'App', 'ViewController.swift')), 'iOS ViewController.swift exists');
assert(fs.existsSync(path.join(iosDir, 'App', 'Info.plist')), 'iOS Info.plist exists');
assert(fs.existsSync(path.join(iosDir, 'App', 'Assets.xcassets', 'AppIcon.appiconset', 'Contents.json')), 'iOS AppIcon Contents.json exists');
assert(fs.existsSync(path.join(iosDir, 'App', 'Assets.xcassets', 'AppIcon.appiconset', 'AppIcon-192.png')), 'iOS AppIcon-192.png exists');
assert(fs.existsSync(path.join(iosDir, 'App', 'Assets.xcassets', 'AppIcon.appiconset', 'AppIcon-512.png')), 'iOS AppIcon-512.png exists');

// 3. Inspect iOS Swift Implementations
const vcContent = fs.readFileSync(path.join(iosDir, 'App', 'ViewController.swift'), 'utf8');
assert(vcContent.includes('WKWebView'), 'ViewController configures WKWebView');
assert(vcContent.includes('allowsInlineMediaPlayback = true'), 'ViewController enables inline media playback');
assert(vcContent.includes('prefersStatusBarHidden'), 'ViewController hides status bar for gaming');
assert(vcContent.includes('supportedInterfaceOrientations'), 'ViewController locks landscape orientation');

const appDelegateContent = fs.readFileSync(path.join(iosDir, 'App', 'AppDelegate.swift'), 'utf8');
assert(appDelegateContent.includes('AVAudioSession.sharedInstance()'), 'AppDelegate configures game audio session');

const infoPlistContent = fs.readFileSync(path.join(iosDir, 'App', 'Info.plist'), 'utf8');
assert(infoPlistContent.includes('UIInterfaceOrientationLandscapeLeft'), 'Info.plist specifies landscape orientation');
assert(infoPlistContent.includes('UIRequiresFullScreen'), 'Info.plist specifies UIRequiresFullScreen');

// 4. Android Project Checks
const androidDir = path.join(__dirname, 'android');
assert(fs.existsSync(path.join(androidDir, 'build.gradle')), 'Android build.gradle exists');
assert(fs.existsSync(path.join(androidDir, 'app', 'build.gradle')), 'Android app/build.gradle exists');
assert(fs.existsSync(path.join(androidDir, 'app', 'src', 'main', 'AndroidManifest.xml')), 'Android Manifest exists');
assert(fs.existsSync(path.join(androidDir, 'app', 'src', 'main', 'java', 'com', 'cyberbattlearena', 'twa', 'MainActivity.java')), 'Android MainActivity.java exists');

// 5. HTML & CSS Cross-Platform Directives
const htmlContent = fs.readFileSync(path.join(__dirname, 'docs', 'index.html'), 'utf8');
assert(htmlContent.includes('viewport-fit=cover'), 'HTML specifies viewport-fit=cover for iPhone notch');
assert(htmlContent.includes('apple-mobile-web-app-capable'), 'HTML specifies apple-mobile-web-app-capable');
assert(htmlContent.includes('apple-touch-icon'), 'HTML specifies apple-touch-icon');

const cssContent = fs.readFileSync(path.join(__dirname, 'docs', 'css', 'style.css'), 'utf8');
assert(cssContent.includes('env(safe-area-inset-'), 'CSS implements safe-area-inset padding');
assert(cssContent.includes('-webkit-touch-callout: none'), 'CSS disables touch callouts');

console.log('===============================================================');
console.log(`TOTAL CHECKS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log('===============================================================');

if (failed === 0) {
    console.log('🎉 ALL CROSS-PLATFORM MOBILE CHECKS (iOS & ANDROID) PASSED!');
    process.exit(0);
} else {
    process.exit(1);
}
