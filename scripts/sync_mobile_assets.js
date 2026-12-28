#!/usr/bin/env node
/**
 * Syncs the latest optimized web game bundle (docs/) into:
 *  - android/app/src/main/assets/public/   (standalone offline Android APK/AAB)
 *  - ios/App/App/public/                   (standalone offline iOS Xcode app)
 *  - desktop/public/ (+ build/icon.png)    (standalone Electron desktop app)
 *  - src/main/resources/static/            (Spring Boot full-stack server mirror)
 */
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT_DIR, 'docs');
const TARGETS = [
    path.join(ROOT_DIR, 'android', 'app', 'src', 'main', 'assets', 'public'),
    path.join(ROOT_DIR, 'ios', 'App', 'App', 'public'),
    path.join(ROOT_DIR, 'desktop', 'public'),
    path.join(ROOT_DIR, 'src', 'main', 'resources', 'static')
];

function copyDirRecursive(src, dest, skipFn = () => false) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
        if (skipFn(entry.name)) continue;
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);
        if (entry.isDirectory()) {
            copyDirRecursive(srcPath, destPath, skipFn);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
    }
}

function cleanDir(dir) {
    if (fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true });
    }
    fs.mkdirSync(dir, { recursive: true });
}

let count = 0;
function countFiles(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) countFiles(full);
        else count++;
    }
}

console.log('===============================================================');
console.log(' SYNCING GAME ASSETS TO ANDROID, iOS, DESKTOP & STATIC SERVER');
console.log('===============================================================');

for (const target of TARGETS) {
    const isClientBundle = target.includes('android') || target.includes('ios') || target.includes('desktop');
    if (isClientBundle) {
        cleanDir(target);
        copyDirRecursive(
            DOCS_DIR,
            target,
            (name) => name === '.well-known' || name.startsWith('snap_') || name === 'current_ui_snap.png'
        );
    } else {
        copyDirRecursive(DOCS_DIR, target, () => false);
    }
    count = 0;
    countFiles(target);
    console.log(`✅ Synced ${count} files -> ${path.relative(ROOT_DIR, target)}`);
}

// Copy 512x512 icon for electron-builder (auto-generates .ico / .icns / Linux icons)
const desktopBuildDir = path.join(ROOT_DIR, 'desktop', 'build');
fs.mkdirSync(desktopBuildDir, { recursive: true });
fs.copyFileSync(path.join(DOCS_DIR, 'assets', 'icon-512.png'), path.join(desktopBuildDir, 'icon.png'));
console.log('✅ Synced desktop/build/icon.png');
console.log('===============================================================');
