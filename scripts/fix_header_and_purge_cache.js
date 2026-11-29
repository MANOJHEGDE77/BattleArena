const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('--- PURGING CACHE & FIXING TOPBAR HEADER ---');

const ROOT = path.resolve(__dirname, '..');
const DOCS_HTML = path.join(ROOT, 'docs', 'index.html');
const DOCS_CSS = path.join(ROOT, 'docs', 'css', 'style.css');
const DOCS_JS = path.join(ROOT, 'docs', 'js', 'game.js');
const DOCS_SW = path.join(ROOT, 'docs', 'sw.js');

const SRC_HTML = path.join(ROOT, 'src', 'main', 'resources', 'static', 'index.html');
const SRC_CSS = path.join(ROOT, 'src', 'main', 'resources', 'static', 'css', 'style.css');
const SRC_JS = path.join(ROOT, 'src', 'main', 'resources', 'static', 'js', 'game.js');
const SRC_SW = path.join(ROOT, 'src', 'main', 'resources', 'static', 'sw.js');

// 1. UPDATE docs/index.html
let html = fs.readFileSync(DOCS_HTML, 'utf8');

// Update CSS and JS cache buster versions
html = html.replace(/href="css\/style\.css[^"]*"/, 'href="css/style.css?v=3.0.0"');
html = html.replace(/src="js\/game\.js[^"]*"/, 'src="js/game.js?v=3.0.0"');

// Fix the header closing tags and completely REMOVE authButtons from the header
const headerStart = html.indexOf('<div class="topbar-actions">');
const headerEnd = html.indexOf('</header>', headerStart);

if (headerStart === -1 || headerEnd === -1) {
    throw new Error('Could not find topbar-actions in index.html');
}

const newTopbarActionsHtml = `<div class="topbar-actions">
                <!-- Install Desktop App Button -->
                <button class="icon-action-btn btn-install-app" id="installAppBtn" type="button" title="Install Cyber Arena as Desktop App">
                    <svg class="action-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    <span class="install-app-tag">APP</span>
                </button>

                <!-- Sound Toggle -->
                <button class="icon-action-btn" id="soundToggleBtn" type="button" title="Audio Synthesizer [M]">
                    <svg class="action-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                    <span class="audio-bars-indicator active" id="audioBarsIndicator"><span></span><span></span><span></span></span>
                    <span id="soundToggleText" style="display: none;">Sound: ON</span>
                </button>

                <!-- Tactical Intel / Guide [H] -->
                <button class="icon-action-btn" id="openIntelBtn" type="button" title="Intel & Keybinds [H]">
                    <svg class="action-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                </button>

                <!-- Settings [Esc] -->
                <button class="icon-action-btn" id="openSettingsBtn" type="button" title="Audio & Systems Settings">
                    <svg class="action-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                </button>

                <!-- Fullscreen Toggle [F11] -->
                <button class="icon-action-btn" id="fullscreenToggleBtn" type="button" title="Toggle Fullscreen Mode [F11]">
                    <svg class="action-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
                </button>

                <!-- Share Game -->
                <button class="icon-action-btn" id="topbarShareBtn" type="button" title="Share Cyber Arena to Social Media">
                    <svg class="action-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                </button>

                <!-- Network Telemetry -->
                <div class="telemetry-pill" id="serverStatus" title="Server Connectivity">
                    <span class="status-dot checking"></span>
                    <span class="telemetry-text" id="statusText">ONLINE</span>
                    <span class="telemetry-sep">|</span>
                    <span class="telemetry-ping" id="hudPing">-- ms</span>
                </div>

                <!-- Persistent Active Pilot Profile Dossier (Always Active, 0-Friction) -->
                <div class="player-profile-badge" id="userProfileBadge" role="button" tabindex="0" title="Click to Edit Callsign / Manage Pilot Profile">
                    <div class="profile-avatar">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    </div>
                    <div class="profile-info">
                        <div class="profile-name-row">
                            <span class="profile-callsign" id="usernameDisplay">Pilot</span>
                            <span class="profile-level-badge" id="userLevelBadge">LVL 1</span>
                        </div>
                        <div class="profile-meta-row">
                            <span class="profile-title-tag" id="userTitleBadge">RECRUIT</span>
                            <span class="profile-stat" id="highScoreBadge">BEST: 0</span>
                        </div>
                    </div>
                    <button class="btn-edit-callsign-icon" id="openProfileModalBtn" type="button" title="Edit Callsign / Manage Pilot Profile">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button class="btn-logout-icon" id="logoutBtn" type="button" style="display: none;" title="Reset Session"></button>
                </div>
            </div>\n        `;

html = html.slice(0, headerStart) + newTopbarActionsHtml + html.slice(headerEnd);

// Place compatibility hidden elements at the bottom before </body>
const bottomCompatMarker = '<!-- Hidden compatibility elements ensuring no script crashes -->';
const bottomCompatIndex = html.indexOf(bottomCompatMarker);
if (bottomCompatIndex !== -1) {
    const hiddenCompat = `<!-- Hidden compatibility elements ensuring no script crashes -->
    <div id="authButtons" style="display: none !important; visibility: hidden !important; position: absolute; left: -9999px;">
        <button id="quickGuestPlayBtn" type="button" style="display: none;"></button>
        <button id="openAuthModalBtn" type="button" style="display: none;"></button>
    </div>`;
    html = html.replace(bottomCompatMarker, hiddenCompat);
}

fs.writeFileSync(DOCS_HTML, html, 'utf8');
console.log('✔ Fixed docs/index.html header and removed authButtons from visible DOM');

// 2. UPDATE docs/sw.js - Bump Cache Version & Force Cache Eviction
let sw = fs.readFileSync(DOCS_SW, 'utf8');
sw = sw.replace(/const CACHE_NAME = '[^']*';/, "const CACHE_NAME = 'cyber-arena-v3.0.0';");
fs.writeFileSync(DOCS_SW, sw, 'utf8');
console.log('✔ Updated docs/sw.js to version cyber-arena-v3.0.0');

// 3. UPDATE docs/css/style.css - Enforce absolute suppression of any rogue auth box
let css = fs.readFileSync(DOCS_CSS, 'utf8');
const rogueSuppression = `
/* ABSOLUTE SUPPRESSION OF LEGACY AUTH ELEMENTS */
#authButtons,
.auth-buttons-wrap,
#quickGuestPlayBtn,
#openAuthModalBtn,
.auth-guest-divider {
    display: none !important;
    visibility: hidden !important;
    opacity: 0 !important;
    pointer-events: none !important;
    position: absolute !important;
    left: -99999px !important;
    width: 0 !important;
    height: 0 !important;
    overflow: hidden !important;
}
`;
if (!css.includes('ABSOLUTE SUPPRESSION OF LEGACY AUTH ELEMENTS')) {
    css += '\n' + rogueSuppression;
    fs.writeFileSync(DOCS_CSS, css, 'utf8');
    console.log('✔ Added CSS rogue suppression for legacy auth elements');
}

// 4. UPDATE docs/js/game.js - Clear stale caches immediately
let js = fs.readFileSync(DOCS_JS, 'utf8');
const cacheEvictSnippet = `
// Immediate Stale Cache Eviction
if (typeof window !== 'undefined' && 'caches' in window) {
    caches.keys().then(keys => {
        keys.forEach(k => {
            if (k !== 'cyber-arena-v3.0.0') caches.delete(k);
        });
    });
}
`;
if (!js.includes('Immediate Stale Cache Eviction')) {
    js = cacheEvictSnippet + '\n' + js;
    fs.writeFileSync(DOCS_JS, js, 'utf8');
    console.log('✔ Added client-side stale cache eviction in docs/js/game.js');
}

// 5. MIRROR TO src/main/resources/static/
fs.copyFileSync(DOCS_HTML, SRC_HTML);
fs.copyFileSync(DOCS_CSS, SRC_CSS);
fs.copyFileSync(DOCS_JS, SRC_JS);
fs.copyFileSync(DOCS_SW, SRC_SW);

// 6. VERIFY SHA256 MATCH
function sha256(filePath) {
    return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

const files = ['index.html', 'css/style.css', 'js/game.js', 'sw.js'];
files.forEach(f => {
    const h1 = sha256(path.join(ROOT, 'docs', f));
    const h2 = sha256(path.join(ROOT, 'src', 'main', 'resources', 'static', f));
    if (h1 !== h2) throw new Error('Mismatch on ' + f);
    console.log(`✔ SHA256 MATCH (${f}): ${h1.slice(0, 16)}...`);
});

console.log('--- PURGE & TOPBAR FIX COMPLETED SUCCESSFULLY ---');
