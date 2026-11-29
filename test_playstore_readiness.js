#!/usr/bin/env node

/**
 * Cyber Battle Arena - Google Play Store & Mobile Cross-Device Readiness Test
 */

const fs = require('fs');
const path = require('path');

console.log('===============================================================');
console.log(' CYBER BATTLE ARENA - PLAY STORE & MOBILE READINESS TEST      ');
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

// Check 1: Web Manifest Play Store Compliance
const manifestPaths = [
    path.join(__dirname, 'docs', 'manifest.json'),
    path.join(__dirname, 'src', 'main', 'resources', 'static', 'manifest.json')
];

manifestPaths.forEach(mPath => {
    assert(fs.existsSync(mPath), `${mPath} exists`);
    if (fs.existsSync(mPath)) {
        const manifest = JSON.parse(fs.readFileSync(mPath, 'utf8'));
        assert(manifest.id === 'com.cyberbattlearena.twa', `${mPath} defines ID com.cyberbattlearena.twa`);
        assert(manifest.orientation === 'landscape', `${mPath} defines orientation: landscape`);
        assert(Array.isArray(manifest.categories) && manifest.categories.includes('games'), `${mPath} categorizes as games`);
        assert(Array.isArray(manifest.screenshots) && manifest.screenshots.length >= 4, `${mPath} includes Play Store screenshots`);
    }
});

// Check 2: Digital Asset Links
const assetlinkPaths = [
    path.join(__dirname, 'docs', '.well-known', 'assetlinks.json'),
    path.join(__dirname, 'src', 'main', 'resources', 'static', '.well-known', 'assetlinks.json')
];

assetlinkPaths.forEach(aPath => {
    assert(fs.existsSync(aPath), `${aPath} exists`);
    if (fs.existsSync(aPath)) {
        const al = JSON.parse(fs.readFileSync(aPath, 'utf8'));
        assert(Array.isArray(al) && al[0].target.package_name === 'com.cyberbattlearena.twa', `${aPath} targets com.cyberbattlearena.twa`);
    }
});

// Check 3: twa-manifest.json
const twaManifest = path.join(__dirname, 'twa-manifest.json');
assert(fs.existsSync(twaManifest), 'twa-manifest.json exists');
if (fs.existsSync(twaManifest)) {
    const twa = JSON.parse(fs.readFileSync(twaManifest, 'utf8'));
    assert(twa.packageId === 'com.cyberbattlearena.twa', 'twa-manifest.json has correct packageId');
    assert(twa.orientation === 'landscape', 'twa-manifest.json has orientation landscape');
}

// Check 4: Android Project Structure
const androidProjectFiles = [
    path.join('android', 'build.gradle'),
    path.join('android', 'settings.gradle'),
    path.join('android', 'gradle.properties'),
    path.join('android', 'app', 'build.gradle'),
    path.join('android', 'app', 'proguard-rules.pro'),
    path.join('android', 'app', 'src', 'main', 'AndroidManifest.xml'),
    path.join('android', 'app', 'src', 'main', 'java', 'com', 'cyberbattlearena', 'twa', 'MainActivity.java'),
    path.join('android', 'app', 'src', 'main', 'res', 'values', 'strings.xml'),
    path.join('android', 'app', 'src', 'main', 'res', 'values', 'colors.xml'),
    path.join('android', 'app', 'src', 'main', 'res', 'values', 'styles.xml')
];

androidProjectFiles.forEach(f => {
    assert(fs.existsSync(path.join(__dirname, f)), `Android file exists: ${f}`);
});

// Check 5: Android Mipmap densities
['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi'].forEach(d => {
    assert(fs.existsSync(path.join(__dirname, 'android', 'app', 'src', 'main', 'res', `mipmap-${d}`, 'ic_launcher.png')), `Android mipmap-${d} icon exists`);
});

// Check 6: Android Manifest attributes
const androidManifestContent = fs.readFileSync(path.join(__dirname, 'android', 'app', 'src', 'main', 'AndroidManifest.xml'), 'utf8');
assert(androidManifestContent.includes('android:screenOrientation="sensorLandscape"'), 'AndroidManifest locks sensorLandscape');
assert(androidManifestContent.includes('android:hardwareAccelerated="true"'), 'AndroidManifest enables hardware acceleration');
assert(androidManifestContent.includes('android.permission.INTERNET'), 'AndroidManifest declares INTERNET permission');

// Check 7: Mobile orientation helper in HTML
const htmlContent = fs.readFileSync(path.join(__dirname, 'docs', 'index.html'), 'utf8');
assert(htmlContent.includes('ROTATE DEVICE TO LANDSCAPE'), 'index.html includes landscape rotation guidance');
assert(htmlContent.includes('mobileBypassBtn'), 'index.html retains mobileBypassBtn hook');
assert(htmlContent.includes('touchControlsToggleGroup'), 'index.html includes touch controls settings toggle');

// Check 8: Responsive landscape mobile CSS
const cssContent = fs.readFileSync(path.join(__dirname, 'docs', 'css', 'style.css'), 'utf8');
assert(cssContent.includes('@media (orientation: portrait) and (max-width: 900px)'), 'CSS uses orientation: portrait helper');
assert(cssContent.includes('@media (orientation: landscape)'), 'CSS hides orientation banner in landscape');
assert(cssContent.includes('@media (max-height: 540px)'), 'CSS includes compact landscape mobile tuning');
assert(cssContent.includes('touch-action: none !important'), 'CSS sets touch-action: none on gameCanvas');

// Check 9: Touch Controls Engine in JS
const jsContent = fs.readFileSync(path.join(__dirname, 'docs', 'js', 'game.js'), 'utf8');
assert(jsContent.includes('touchControlPreference'), 'game.js manages touchControlPreference');
assert(jsContent.includes('shouldShowTouchControls'), 'game.js includes shouldShowTouchControls logic');
assert(jsContent.includes('updateTouchControlsVisibility'), 'game.js calls updateTouchControlsVisibility');

console.log('===============================================================');
console.log(`TOTAL CHECKS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log('===============================================================');

if (failed === 0) {
    console.log('🎉 ALL PLAY STORE & MOBILE CROSS-DEVICE TESTS PASSED!');
    process.exit(0);
} else {
    process.exit(1);
}
