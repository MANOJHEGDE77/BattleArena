const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('--- STARTING USER-FRIENDLY ZERO-LOGIN PROFILE UPGRADE ---');

const ROOT = path.resolve(__dirname, '..');
const DOCS_HTML = path.join(ROOT, 'docs', 'index.html');
const DOCS_CSS = path.join(ROOT, 'docs', 'css', 'style.css');
const DOCS_JS = path.join(ROOT, 'docs', 'js', 'game.js');

const SRC_HTML = path.join(ROOT, 'src', 'main', 'resources', 'static', 'index.html');
const SRC_CSS = path.join(ROOT, 'src', 'main', 'resources', 'static', 'css', 'style.css');
const SRC_JS = path.join(ROOT, 'src', 'main', 'resources', 'static', 'js', 'game.js');

// -------------------------------------------------------------
// 1. UPDATE docs/index.html
// -------------------------------------------------------------
let html = fs.readFileSync(DOCS_HTML, 'utf8');

// A. Topbar: Make userProfileBadge always active and hide authButtons
const oldTopbarProfileStart = html.indexOf('<!-- User Profile Badge (When Logged In) -->');
const oldTopbarProfileEnd = html.indexOf('</div>\n        </header>', oldTopbarProfileStart);

if (oldTopbarProfileStart === -1 || oldTopbarProfileEnd === -1) {
    throw new Error('Could not find User Profile Badge section in docs/index.html');
}

const newTopbarProfileHtml = `<!-- Persistent Active Pilot Profile Dossier (Always Active, Zero Login Friction) -->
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

                <!-- Hidden fallback auth triggers for internal compatibility -->
                <div class="auth-buttons-wrap" id="authButtons" style="display: none !important;">
                    <button class="btn-ghost-action" id="quickGuestPlayBtn" type="button" style="display: none;"><span>GUEST ENTRY</span></button>
                    <button class="btn-accent-action" id="openAuthModalBtn" type="button" style="display: none;">LOGIN</button>
                </div>`;

html = html.slice(0, oldTopbarProfileStart) + newTopbarProfileHtml + html.slice(oldTopbarProfileEnd);

// B. Career View: Add Callsign Edit & Reset Career Data buttons
const oldCareerCallsign = `<h3 class="pilot-callsign-display" id="profileStatUsername">Guest</h3>`;
const newCareerCallsign = `<div class="pilot-callsign-edit-row">
                                    <h3 class="pilot-callsign-display" id="profileStatUsername">Pilot</h3>
                                    <button class="btn-career-callsign-edit" id="careerEditCallsignBtn" type="button" title="Change Pilot Callsign">✏️ EDIT</button>
                                </div>`;

if (html.includes(oldCareerCallsign)) {
    html = html.replace(oldCareerCallsign, newCareerCallsign);
}

const oldCareerDeployBtn = `<button class="btn-career-deploy" id="careerDeployBtn" type="button" onclick="switchView('play')">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                            <span>DEPLOY COMBAT MATCH</span>
                        </button>`;

const newCareerDeployAndReset = `<button class="btn-career-deploy" id="careerDeployBtn" type="button" onclick="switchView('play')">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                            <span>DEPLOY COMBAT MATCH</span>
                        </button>

                        <!-- Pilot Profile Data Management -->
                        <div class="career-management-footer">
                            <button class="btn-career-reset" id="careerResetProfileBtn" type="button" title="Delete career records and start fresh">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                                <span>RESET CAREER DATA</span>
                            </button>
                        </div>`;

if (html.includes(oldCareerDeployBtn)) {
    html = html.replace(oldCareerDeployBtn, newCareerDeployAndReset);
}

// C. Replace #authModal with modern Pilot Profile & Callsign Modal (0-friction, no password required)
const oldAuthModalStart = html.indexOf('<div class="modal-overlay" id="authModal" style="display: none;">');
const oldAuthModalEnd = html.indexOf('<!-- ========================================================================= -->\n    <!-- PVP COMBAT EMULATOR MODAL', oldAuthModalStart);

if (oldAuthModalStart === -1 || oldAuthModalEnd === -1) {
    throw new Error('Could not find #authModal in docs/index.html');
}

const newProfileModalHtml = `<div class="modal-overlay" id="authModal" style="display: none;">
        <div class="modal-card modal-profile-deck">
            <div class="modal-header profile-modal-header">
                <div class="profile-header-crest">
                    <span class="profile-crest-icon">🪪</span>
                    <div>
                        <h3 class="profile-modal-title">PILOT PROFILE &amp; CALLSIGN</h3>
                        <p class="profile-modal-subtitle">Customize your combat callsign, review saved stats, or reset career data</p>
                    </div>
                </div>
                <button class="modal-close-btn" id="closeAuthModalBtn" type="button" aria-label="Close Profile Modal">&times;</button>
            </div>
            <div class="modal-body profile-modal-body">
                <div class="auth-alert" id="authAlert" style="display: none;"></div>

                <!-- Section 1: Callsign Customization -->
                <div class="profile-edit-card">
                    <div class="form-group">
                        <label for="authUsername" class="field-label-tactical">ACTIVE PILOT CALLSIGN</label>
                        <div class="callsign-input-wrap">
                            <input type="text" id="authUsername" placeholder="e.g. Apex_Pilot, Shadow_Viper" maxlength="20" autocomplete="off" class="form-input callsign-input">
                            <button type="button" class="btn-random-callsign" id="randomizeCallsignBtn" title="Generate random pilot callsign">🎲 RANDOM</button>
                        </div>
                        <span class="field-hint-tactical">Every time you play, your kills, wins, and XP are automatically saved to this profile.</span>
                    </div>
                    <button type="button" class="btn-submit btn-save-callsign" id="saveCallsignBtn">💾 SAVE CALLSIGN</button>
                </div>

                <!-- Section 2: Lifetime Career Telemetry Summary -->
                <div class="profile-summary-grid" id="modalProfileStatsSummary">
                    <div class="profile-summary-cell">
                        <span class="summary-lbl">PROGRESSION</span>
                        <span class="summary-val text-accent" id="modalProfileLvl">LVL 1</span>
                        <span class="summary-sub" id="modalProfileXp">0 / 1000 XP</span>
                    </div>
                    <div class="profile-summary-cell">
                        <span class="summary-lbl">COMBAT RECORD</span>
                        <span class="summary-val text-teal" id="modalProfileKd">0K / 0D</span>
                        <span class="summary-sub" id="modalProfileWins">0 Victories</span>
                    </div>
                    <div class="profile-summary-cell">
                        <span class="summary-lbl">PERSONAL BEST</span>
                        <span class="summary-val text-gold" id="modalProfileHighScore">0 PTS</span>
                        <span class="summary-sub" id="modalProfileTotalScore">0 Total Pts</span>
                    </div>
                </div>

                <!-- Section 3: Reset / Delete Career Data ("if the same player deletes") -->
                <div class="profile-danger-zone">
                    <div class="danger-zone-meta">
                        <span class="danger-title">RESET CAREER &amp; START FRESH</span>
                        <span class="danger-desc">Clears all saved battle records, wins, and kills, allowing you to re-initialize a clean pilot dossier.</span>
                    </div>
                    <button type="button" class="btn-danger-outline" id="resetCareerDataBtn">🗑️ RESET CAREER DATA</button>
                </div>

                <!-- Hidden legacy elements preserving complete backward compatibility with any internal code -->
                <form id="authForm" style="display: none;">
                    <input type="password" id="authPassword" value="auto_saved_profile">
                    <button type="submit" id="authSubmitBtn"></button>
                    <button type="button" id="tabLoginBtn"></button>
                    <button type="button" id="tabRegisterBtn"></button>
                </form>
                <button type="button" id="modalGuestPlayBtn" style="display: none;"></button>
            </div>
        </div>
    </div>\n\n    `;

html = html.slice(0, oldAuthModalStart) + newProfileModalHtml + html.slice(oldAuthModalEnd);

fs.writeFileSync(DOCS_HTML, html, 'utf8');
console.log('✔ Successfully updated docs/index.html');

// -------------------------------------------------------------
// 2. UPDATE docs/js/game.js
// -------------------------------------------------------------
let js = fs.readFileSync(DOCS_JS, 'utf8');

// Ensure ensureLocalArcadeProfile never sets null or Guest, and updateAuthState always displays profile
const oldUpdateAuthState = `function updateAuthState(user) {
    if (user && user.username) {
        authButtons.style.display = 'none';
        userProfileBadge.style.display = 'flex';
        if (openMatchHistoryBtn) openMatchHistoryBtn.style.display = 'inline-block';
        usernameDisplay.textContent = user.username;
        highScoreBadge.textContent = \`BEST: \${user.highestScore || 0}\`;
        player.name = user.username;
        hudPlayer.textContent = user.username;
    } else {
        userProfileBadge.style.display = 'none';
        if (openMatchHistoryBtn) openMatchHistoryBtn.style.display = 'none';
        authButtons.style.display = 'flex';
        player.name = 'Guest';
        hudPlayer.textContent = 'Guest';
    }
}`;

const newUpdateAuthState = `function updateAuthState(user) {
    const profile = (user && user.username) ? user : getLocalArcadeProfile();
    currentUserProfile = profile;

    if (authButtons) authButtons.style.display = 'none';
    if (userProfileBadge) userProfileBadge.style.display = 'flex';
    if (openMatchHistoryBtn) openMatchHistoryBtn.style.display = 'inline-block';

    if (usernameDisplay) usernameDisplay.textContent = profile.username;
    if (highScoreBadge) highScoreBadge.textContent = \`BEST: \${profile.highestScore || 0}\`;
    const userLevelBadge = document.getElementById('userLevelBadge');
    const userTitleBadge = document.getElementById('userTitleBadge');
    if (userLevelBadge) userLevelBadge.textContent = \`LVL \${profile.level || 1}\`;
    if (userTitleBadge) userTitleBadge.textContent = profile.equippedTitle || 'RECRUIT';

    player.name = profile.username;
    if (hudPlayer) hudPlayer.textContent = profile.username;

    const authUsernameInput = document.getElementById('authUsername');
    if (authUsernameInput) authUsernameInput.value = profile.username;

    // Update modal telemetry summary
    const modalLvl = document.getElementById('modalProfileLvl');
    const modalXp = document.getElementById('modalProfileXp');
    const modalKd = document.getElementById('modalProfileKd');
    const modalWins = document.getElementById('modalProfileWins');
    const modalHighScore = document.getElementById('modalProfileHighScore');
    const modalTotalScore = document.getElementById('modalProfileTotalScore');

    if (modalLvl) modalLvl.textContent = \`LVL \${profile.level || 1}\`;
    if (modalXp) modalXp.textContent = \`\${(profile.xp || 0) % 1000} / 1000 XP\`;
    if (modalKd) modalKd.textContent = \`\${profile.kills || 0}K / \${profile.deaths || 0}D\`;
    if (modalWins) modalWins.textContent = \`\${profile.wins || 0} Victories\`;
    if (modalHighScore) modalHighScore.textContent = \`\${profile.highestScore || 0} PTS\`;
    if (modalTotalScore) modalTotalScore.textContent = \`\${profile.totalScore || 0} Total Pts\`;

    // Also update career view if currently mounted
    if (typeof renderLocalCareerProfile === 'function') {
        renderLocalCareerProfile();
    }
}`;

if (js.includes(oldUpdateAuthState)) {
    js = js.replace(oldUpdateAuthState, newUpdateAuthState);
    console.log('✔ Updated updateAuthState() for zero-friction active profile display');
} else {
    console.warn('⚠️ Could not find exact oldUpdateAuthState snippet');
}

// Update verifyExistingSession() so it NEVER drops to logged-out state
const oldVerifySession = `async function verifyExistingSession() {
    const token = localStorage.getItem(JWT_STORAGE_KEY);
    if (!token) {
        updateAuthState(null);
        return;
    }

    try {
        const response = await fetch('/api/auth/me', {
            headers: {
                'Authorization': \`Bearer \${token}\`
            }
        });

        if (response.ok) {
            const profile = await response.json();
            updateAuthState(profile);
        } else {
            // Token invalid or expired
            localStorage.removeItem(JWT_STORAGE_KEY);
            updateAuthState(null);
        }
    } catch {
        // Network error during validation
        updateAuthState(null);
    }
}`;

const newVerifySession = `async function verifyExistingSession() {
    const profile = getLocalArcadeProfile();
    currentUserProfile = profile;
    updateAuthState(profile);

    const token = localStorage.getItem(JWT_STORAGE_KEY);
    if (!token) {
        return;
    }

    try {
        const response = await fetch('/api/auth/me', {
            headers: {
                'Authorization': \`Bearer \${token}\`
            }
        });

        if (response.ok) {
            const data = await response.json();
            if (data && data.username) {
                currentUserProfile = Object.assign(profile, data);
                saveLocalArcadeProfile(currentUserProfile);
                updateAuthState(currentUserProfile);
            }
        }
    } catch {
        // Keep running local profile seamlessly
    }
}`;

if (js.includes(oldVerifySession)) {
    js = js.replace(oldVerifySession, newVerifySession);
    console.log('✔ Updated verifyExistingSession() so profile is never reset to logged-out state');
} else {
    console.warn('⚠️ Could not find exact oldVerifySession snippet');
}

// Add Profile modal handlers: Callsign Save, Randomize, and Career Reset
const newProfileHandlersCode = `
// =============================================================================
// USER-FRIENDLY PILOT PROFILE & CALLSIGN MANAGEMENT (NO LOGIN FRICTION)
// =============================================================================
function setupUserFriendlyProfileHandlers() {
    const userProfileBadgeEl = document.getElementById('userProfileBadge');
    const openProfileModalBtn = document.getElementById('openProfileModalBtn');
    const careerEditBtn = document.getElementById('careerEditCallsignBtn');
    const saveCallsignBtn = document.getElementById('saveCallsignBtn');
    const randomizeBtn = document.getElementById('randomizeCallsignBtn');
    const resetCareerBtn = document.getElementById('resetCareerDataBtn');
    const careerResetProfileBtn = document.getElementById('careerResetProfileBtn');
    const authUsernameInput = document.getElementById('authUsername');

    function openPilotProfileModal() {
        const p = getLocalArcadeProfile();
        if (authUsernameInput) authUsernameInput.value = p.username || 'Pilot';
        updateAuthState(p);
        openModal();
    }

    if (userProfileBadgeEl) {
        userProfileBadgeEl.addEventListener('click', (e) => {
            if (e.target.closest('#logoutBtn')) return;
            openPilotProfileModal();
        });
    }
    if (openProfileModalBtn) {
        openProfileModalBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openPilotProfileModal();
        });
    }
    if (careerEditBtn) {
        careerEditBtn.addEventListener('click', openPilotProfileModal);
    }

    // Save Callsign
    if (saveCallsignBtn) {
        saveCallsignBtn.addEventListener('click', () => {
            const raw = authUsernameInput ? authUsernameInput.value.trim() : '';
            if (!raw || raw.length < 2) {
                showTacticalToast('Callsign Error', 'Callsign must be at least 2 characters.', '⚠️');
                return;
            }
            const clean = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20);
            const p = getLocalArcadeProfile();
            p.username = clean;
            saveLocalArcadeProfile(p);
            updateAuthState(p);
            closeModal();
            showTacticalToast('Callsign Updated', \`Active callsign set to: \${clean}\`, '🪪');
        });
    }

    // Randomize Callsign
    if (randomizeBtn) {
        randomizeBtn.addEventListener('click', () => {
            const prefixes = ['Apex', 'Shadow', 'Viper', 'Nova', 'Pulse', 'Cyber', 'Titan', 'Ghost', 'Phantom', 'Zero', 'Echo', 'Neon'];
            const suffixes = ['Striker', 'Hunter', 'Sniper', 'Warrior', 'Pilot', 'Blade', 'Vanguard', 'Knight', 'Reaper', 'Core'];
            const randPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
            const randSuffix = suffixes[Math.floor(Math.random() * suffixes.length)];
            const randNum = Math.floor(10 + Math.random() * 90);
            const generated = \`\${randPrefix}_\${randSuffix}\${randNum}\`;
            if (authUsernameInput) authUsernameInput.value = generated;
        });
    }

    // Reset Career Data & Start Fresh ("if the same player deletes")
    function performCareerReset() {
        const confirmed = window.confirm('⚠️ Reset Career Profile?\\n\\nThis will delete your lifetime kills, wins, XP progression, and match history so you can start fresh as a new pilot.\\n\\nAre you sure you want to proceed?');
        if (!confirmed) return;

        localStorage.removeItem('CYBER_ARENA_LOCAL_PROFILE');
        localStorage.removeItem(JWT_STORAGE_KEY);

        const newProfile = getLocalArcadeProfile();
        updateAuthState(newProfile);
        closeModal();
        showTacticalToast('Career Reset', \`Fresh pilot initialized: \${newProfile.username}\`, '🗑️');
    }

    if (resetCareerBtn) {
        resetCareerBtn.addEventListener('click', performCareerReset);
    }
    if (careerResetProfileBtn) {
        careerResetProfileBtn.addEventListener('click', performCareerReset);
    }
}
`;

if (!js.includes('setupUserFriendlyProfileHandlers')) {
    // Append and hook into initialization
    js += '\n' + newProfileHandlersCode;
    const oldDomLoad = `document.addEventListener('DOMContentLoaded', () => {`;
    if (js.includes(oldDomLoad)) {
        js = js.replace(oldDomLoad, `${oldDomLoad}\n    setupUserFriendlyProfileHandlers();\n    ensureLocalArcadeProfile();`);
        console.log('✔ Hooked setupUserFriendlyProfileHandlers into DOMContentLoaded');
    }
}

// Ensure multiplayer match over also saves stats to profile
const oldHandleMatchOver = `function handleMatchOver(msg) {`;
const newHandleMatchOverWithSaving = `function handleMatchOver(msg) {
    try {
        const profile = getLocalArcadeProfile();
        profile.totalGames = (profile.totalGames || 0) + 1;
        const isWinner = msg.winner === player.name;
        if (isWinner) profile.wins = (profile.wins || 0) + 1;
        profile.kills = (profile.kills || 0) + (player.kills || 0);
        profile.deaths = (profile.deaths || 0) + (player.deaths || 0);
        profile.totalScore = (profile.totalScore || 0) + (player.score || 0);
        profile.highestScore = Math.max(profile.highestScore || 0, player.score || 0);
        const earnedXp = Math.max(25, (player.score || 0) + (isWinner ? 100 : 0));
        profile.xp = (profile.xp || 0) + earnedXp;
        profile.level = Math.max(1, Math.floor(profile.xp / 1000) + 1);

        if (!profile.matches) profile.matches = [];
        profile.matches.unshift({
            roomId: activeRoom ? activeRoom.roomId : 'ONLINE',
            roomName: activeRoom ? activeRoom.name : 'Multiplayer Arena',
            winner: msg.winner || 'Unknown',
            winnerUsername: msg.winner || 'Unknown',
            finishedAt: Date.now(),
            playerScore: player.score || 0,
            durationSeconds: 120,
            scores: (msg.players || []).reduce((acc, p) => { acc[p.username] = p.score || 0; return acc; }, {})
        });
        if (profile.matches.length > 25) profile.matches.pop();
        saveLocalArcadeProfile(profile);
        updateAuthState(profile);
    } catch (e) {
        console.warn('Error saving multiplayer match to local profile:', e);
    }
`;

if (js.includes(oldHandleMatchOver)) {
    js = js.replace(oldHandleMatchOver, newHandleMatchOverWithSaving);
    console.log('✔ Enhanced handleMatchOver with persistent automatic profile saving');
}

fs.writeFileSync(DOCS_JS, js, 'utf8');
console.log('✔ Successfully updated docs/js/game.js');

// -------------------------------------------------------------
// 3. UPDATE docs/css/style.css
// -------------------------------------------------------------
let css = fs.readFileSync(DOCS_CSS, 'utf8');

const profileStyles = `
/* ==========================================================================
   USER-FRIENDLY PILOT PROFILE & CALLSIGN STYLES (ZERO LOGIN FRICTION)
   ========================================================================== */
.player-profile-badge {
    display: flex !important;
    align-items: center;
    gap: 10px;
    padding: 6px 14px;
    background: linear-gradient(135deg, rgba(14, 22, 42, 0.85) 0%, rgba(8, 12, 24, 0.95) 100%);
    border: 1px solid rgba(22, 200, 242, 0.35);
    border-radius: 8px;
    cursor: pointer;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.08);
    transition: all 0.2s ease;
}

.player-profile-badge:hover {
    border-color: var(--cyan-primary);
    box-shadow: 0 0 16px rgba(22, 200, 242, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.15);
    transform: translateY(-1px);
}

.btn-edit-callsign-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    background: rgba(22, 200, 242, 0.12);
    border: 1px solid rgba(22, 200, 242, 0.25);
    border-radius: 6px;
    color: var(--cyan-primary);
    cursor: pointer;
    transition: all 0.15s ease;
}

.btn-edit-callsign-icon svg {
    width: 14px;
    height: 14px;
}

.btn-edit-callsign-icon:hover {
    background: var(--cyan-primary);
    color: #060912;
    box-shadow: 0 0 10px var(--cyan-primary);
}

/* Career Callsign Edit Row */
.pilot-callsign-edit-row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 4px 0;
}

.btn-career-callsign-edit {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 8px;
    background: rgba(22, 200, 242, 0.12);
    border: 1px solid rgba(22, 200, 242, 0.3);
    border-radius: 4px;
    color: var(--cyan-primary);
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
}

.btn-career-callsign-edit:hover {
    background: rgba(22, 200, 242, 0.25);
    border-color: var(--cyan-primary);
    box-shadow: 0 0 8px rgba(22, 200, 242, 0.3);
}

.career-management-footer {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid rgba(148, 163, 184, 0.1);
}

.btn-career-reset {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    padding: 9px 14px;
    background: rgba(239, 68, 68, 0.08);
    border: 1px solid rgba(239, 68, 68, 0.25);
    border-radius: 6px;
    color: #f87171;
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.5px;
    cursor: pointer;
    transition: all 0.2s ease;
}

.btn-career-reset svg {
    width: 14px;
    height: 14px;
}

.btn-career-reset:hover {
    background: rgba(239, 68, 68, 0.18);
    border-color: #ef4444;
    color: #ffffff;
    box-shadow: 0 0 12px rgba(239, 68, 68, 0.35);
}

/* Modal Profile Deck */
.modal-profile-deck {
    max-width: 540px;
    width: 95vw;
    background: linear-gradient(180deg, rgba(12, 18, 34, 0.98) 0%, rgba(6, 9, 18, 0.98) 100%);
    border: 1px solid rgba(22, 200, 242, 0.35);
    border-radius: 12px;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.85), 0 0 32px rgba(22, 200, 242, 0.15);
    overflow: hidden;
}

.profile-modal-header {
    padding: 18px 24px 14px 24px;
    border-bottom: 1px solid rgba(148, 163, 184, 0.12);
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.profile-header-crest {
    display: flex;
    align-items: center;
    gap: 12px;
}

.profile-crest-icon {
    font-size: 1.6rem;
    filter: drop-shadow(0 0 10px rgba(22, 200, 242, 0.6));
}

.profile-modal-title {
    font-family: var(--font-display);
    font-size: 1.1rem;
    font-weight: 800;
    letter-spacing: 1px;
    color: #ffffff;
    margin: 0;
}

.profile-modal-subtitle {
    font-size: 0.72rem;
    color: var(--text-muted);
    margin: 2px 0 0 0;
}

.profile-modal-body {
    padding: 20px 24px;
    display: flex;
    flex-direction: column;
    gap: 18px;
}

.profile-edit-card {
    padding: 16px 18px;
    background: rgba(14, 20, 36, 0.6);
    border: 1px solid rgba(22, 200, 242, 0.2);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.field-label-tactical {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    font-weight: 800;
    letter-spacing: 0.5px;
    color: var(--cyan-primary);
    margin-bottom: 6px;
    display: block;
}

.callsign-input-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
}

.callsign-input {
    flex: 1;
    padding: 10px 14px;
    background: rgba(6, 8, 16, 0.85);
    border: 1px solid rgba(148, 163, 184, 0.2);
    border-radius: 6px;
    color: #ffffff;
    font-family: var(--font-mono);
    font-size: 0.92rem;
    font-weight: 700;
    letter-spacing: 0.5px;
    outline: none;
    transition: border-color 0.2s ease;
}

.callsign-input:focus {
    border-color: var(--cyan-primary);
    box-shadow: 0 0 12px rgba(22, 200, 242, 0.3);
}

.btn-random-callsign {
    padding: 10px 14px;
    background: rgba(245, 158, 11, 0.12);
    border: 1px solid rgba(245, 158, 11, 0.3);
    border-radius: 6px;
    color: #fbbf24;
    font-family: var(--font-mono);
    font-size: 0.74rem;
    font-weight: 800;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.2s ease;
}

.btn-random-callsign:hover {
    background: rgba(245, 158, 11, 0.25);
    box-shadow: 0 0 10px rgba(245, 158, 11, 0.4);
}

.field-hint-tactical {
    font-size: 0.7rem;
    color: var(--text-muted);
    margin-top: 4px;
    display: block;
}

.btn-save-callsign {
    width: 100%;
    padding: 11px;
    font-family: var(--font-mono);
    font-size: 0.82rem;
    font-weight: 800;
    letter-spacing: 1px;
}

.profile-summary-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
}

.profile-summary-cell {
    background: rgba(8, 12, 24, 0.7);
    border: 1px solid rgba(148, 163, 184, 0.12);
    border-radius: 6px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.summary-lbl {
    font-family: var(--font-mono);
    font-size: 0.62rem;
    color: var(--text-muted);
    font-weight: 700;
}

.summary-val {
    font-family: var(--font-mono);
    font-size: 0.95rem;
    font-weight: 800;
}

.summary-sub {
    font-family: var(--font-mono);
    font-size: 0.65rem;
    color: var(--text-muted);
}

.profile-danger-zone {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 16px;
    background: rgba(239, 68, 68, 0.06);
    border: 1px solid rgba(239, 68, 68, 0.2);
    border-radius: 8px;
}

.danger-zone-meta {
    flex: 1;
}

.danger-title {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    font-weight: 800;
    color: #f87171;
    display: block;
}

.danger-desc {
    font-size: 0.68rem;
    color: var(--text-muted);
    margin-top: 2px;
    display: block;
}

.btn-danger-outline {
    padding: 8px 12px;
    background: rgba(239, 68, 68, 0.12);
    border: 1px solid rgba(239, 68, 68, 0.35);
    border-radius: 6px;
    color: #f87171;
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.2s ease;
}

.btn-danger-outline:hover {
    background: #ef4444;
    color: #ffffff;
    box-shadow: 0 0 12px rgba(239, 68, 68, 0.5);
}
`;

css += '\n' + profileStyles;
fs.writeFileSync(DOCS_CSS, css, 'utf8');
console.log('✔ Successfully updated docs/css/style.css');

// -------------------------------------------------------------
// 4. MIRROR TO src/main/resources/static/
// -------------------------------------------------------------
fs.copyFileSync(DOCS_HTML, SRC_HTML);
fs.copyFileSync(DOCS_CSS, SRC_CSS);
fs.copyFileSync(DOCS_JS, SRC_JS);

console.log('✔ Successfully mirrored to src/main/resources/static/');

// -------------------------------------------------------------
// 5. VERIFY EXACT SHA256 SYNCHRONIZATION
// -------------------------------------------------------------
function sha256(filePath) {
    return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

const pairs = [
    [DOCS_HTML, SRC_HTML, 'index.html'],
    [DOCS_CSS, SRC_CSS, 'css/style.css'],
    [DOCS_JS, SRC_JS, 'js/game.js']
];

for (const [a, b, label] of pairs) {
    const hashA = sha256(a);
    const hashB = sha256(b);
    if (hashA !== hashB) {
        throw new Error(`Hash mismatch on ${label}!`);
    }
    console.log(`✔ SHA256 MATCH (${label}): ${hashA.slice(0, 16)}...`);
}

console.log('--- USER-FRIENDLY PROFILE UPGRADE COMPLETED SUCCESSFULLY ---');
