#!/usr/bin/env node

/**
 * Cyber Battle Arena - Google Play Store & Android Packaging Utility
 * Validates web manifests, assetlinks, Android wrapper project, and builds icons.
 */

const fs = require('fs');
const path = require('path');

console.log('===============================================================');
console.log(' CYBER BATTLE ARENA - GOOGLE PLAY STORE PACKAGING UTILITY      ');
console.log('===============================================================');

const ROOT_DIR = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT_DIR, 'docs');
const ANDROID_DIR = path.join(ROOT_DIR, 'android');

let errors = 0;
let warnings = 0;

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

// 1. Validate Web App Manifest
const manifestPath = path.join(DOCS_DIR, 'manifest.json');
check('docs/manifest.json exists', fs.existsSync(manifestPath));
if (fs.existsSync(manifestPath)) {
    try {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        check('Manifest has valid ID', manifest.id === 'com.cyberbattlearena.twa');
        check('Manifest orientation is landscape', manifest.orientation === 'landscape');
        check('Manifest categories includes games', Array.isArray(manifest.categories) && manifest.categories.includes('games'));
        check('Manifest screenshots configured for Play Store', Array.isArray(manifest.screenshots) && manifest.screenshots.length >= 4);
        check('Manifest icons configured', Array.isArray(manifest.icons) && manifest.icons.length >= 3);
    } catch (e) {
        check('Manifest is valid JSON', false, e.message);
    }
}

// 2. Validate Digital Asset Links
const assetlinksPath = path.join(DOCS_DIR, '.well-known', 'assetlinks.json');
check('docs/.well-known/assetlinks.json exists', fs.existsSync(assetlinksPath));
if (fs.existsSync(assetlinksPath)) {
    try {
        const assetlinks = JSON.parse(fs.readFileSync(assetlinksPath, 'utf8'));
        check('Asset links is array', Array.isArray(assetlinks) && assetlinks.length > 0);
        check('Asset links targets com.cyberbattlearena.twa', assetlinks[0].target && assetlinks[0].target.package_name === 'com.cyberbattlearena.twa');
    } catch (e) {
        check('Asset links is valid JSON', false, e.message);
    }
}

// 3. Validate twa-manifest.json
const twaManifestPath = path.join(ROOT_DIR, 'twa-manifest.json');
check('twa-manifest.json exists', fs.existsSync(twaManifestPath));
if (fs.existsSync(twaManifestPath)) {
    try {
        const twa = JSON.parse(fs.readFileSync(twaManifestPath, 'utf8'));
        check('TWA package ID matches', twa.packageId === 'com.cyberbattlearena.twa');
        check('TWA orientation is landscape', twa.orientation === 'landscape');
    } catch (e) {
        check('TWA manifest is valid JSON', false, e.message);
    }
}

// 4. Validate Android Studio Project Structure
const requiredAndroidFiles = [
    'build.gradle',
    'settings.gradle',
    'gradle.properties',
    path.join('app', 'build.gradle'),
    path.join('app', 'proguard-rules.pro'),
    path.join('app', 'src', 'main', 'AndroidManifest.xml'),
    path.join('app', 'src', 'main', 'java', 'com', 'cyberbattlearena', 'twa', 'MainActivity.java'),
    path.join('app', 'src', 'main', 'res', 'values', 'strings.xml'),
    path.join('app', 'src', 'main', 'res', 'values', 'colors.xml'),
    path.join('app', 'src', 'main', 'res', 'values', 'styles.xml')
];

requiredAndroidFiles.forEach(relPath => {
    const fullPath = path.join(ANDROID_DIR, relPath);
    check(`Android project file: ${relPath}`, fs.existsSync(fullPath));
});

// 5. Verify Mipmap Icons
const densities = ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi'];
densities.forEach(d => {
    const iconPath = path.join(ANDROID_DIR, 'app', 'src', 'main', 'res', `mipmap-${d}`, 'ic_launcher.png');
    check(`Android icon mipmap-${d}`, fs.existsSync(iconPath));
});

console.log('===============================================================');
if (errors === 0) {
    console.log('🎉 ALL PLAY STORE & ANDROID ASSETS VERIFIED 100% READY!');
    console.log('---------------------------------------------------------------');
    console.log('BUILD & DEPLOYMENT INSTRUCTIONS:');
    console.log('1. ANDROID STUDIO (Recommended):');
    console.log('   - Open the "android/" folder in Android Studio.');
    console.log('   - Select "Build > Generate Signed Bundle / APK".');
    console.log('   - Choose "Android App Bundle (.aab)" and sign with your release keystore.');
    console.log('2. BUBBLEWRAP CLI:');
    console.log('   - Run: npx @bubblewrap/cli build');
    console.log('   - Generates release signed .aab ready to upload to Google Play Console.');
    console.log('3. GRADLE COMMAND LINE:');
    console.log('   - cd android && ./gradlew bundleRelease');
    console.log('---------------------------------------------------------------');
    console.log('Refer to GOOGLE_PLAY_STORE_GUIDE.md for step-by-step submission guide!');
    console.log('===============================================================');
    process.exit(0);
} else {
    console.error(`💥 Found ${errors} error(s) in packaging readiness.`);
    process.exit(1);
}
