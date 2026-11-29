const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');

console.log('--- CREATING CYBER BATTLE ARENA DESKTOP APP SHORTCUT ---');

const ROOT_DIR = path.resolve(__dirname, '..');
const iconPath = path.join(ROOT_DIR, 'docs', 'assets', 'app-icon.ico');
const vbsPath = path.join(ROOT_DIR, 'CyberArena.vbs');

// 1. Create silent launcher CyberArena.vbs (runs app cleanly with no background cmd window)
const vbsContent = `Dim shell, fso, currentDir
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
currentDir = fso.GetParentFolderName(WScript.ScriptFullName)
shell.CurrentDirectory = currentDir
shell.Run "cmd /c """ & currentDir & "\\CyberArena.bat""", 0, False
`;
fs.writeFileSync(vbsPath, vbsContent, 'utf8');
console.log('✔ Created silent launcher: CyberArena.vbs');

// 2. Query actual Windows Desktop path dynamically
let desktopPath = '';
try {
    desktopPath = execSync(`powershell -NoProfile -Command "[Environment]::GetFolderPath('Desktop')"`, { encoding: 'utf8' }).trim();
} catch (e) {
    desktopPath = path.join(os.homedir(), 'Desktop');
}

if (!fs.existsSync(desktopPath)) {
    const oneDriveDesktop = path.join(os.homedir(), 'OneDrive', 'Desktop');
    if (fs.existsSync(oneDriveDesktop)) {
        desktopPath = oneDriveDesktop;
    }
}

console.log(`Detected Windows Desktop at: ${desktopPath}`);
const shortcutPath = path.join(desktopPath, 'Cyber Battle Arena.lnk');

// 3. Create Windows Shortcut with custom app icon
try {
    const psCommands = [
        `$WshShell = New-Object -ComObject WScript.Shell`,
        `$Shortcut = $WshShell.CreateShortcut('${shortcutPath.replace(/'/g, "''")}')`,
        `$Shortcut.TargetPath = '${vbsPath.replace(/'/g, "''")}'`,
        `$Shortcut.WorkingDirectory = '${ROOT_DIR.replace(/'/g, "''")}'`,
        `$Shortcut.IconLocation = '${iconPath.replace(/'/g, "''")},0'`,
        `$Shortcut.Description = 'Cyber Battle Arena - Standalone Tactical Combat Game'`,
        `$Shortcut.Save()`
    ].join('; ');

    execSync(`powershell -NoProfile -ExecutionPolicy Bypass -Command "${psCommands}"`, { stdio: 'inherit' });

    if (fs.existsSync(shortcutPath)) {
        console.log(`🎉 SUCCESS: Created Windows Desktop App Shortcut at: ${shortcutPath}`);
    } else {
        console.warn('⚠️ Shortcut file not verified.');
    }
} catch (err) {
    console.error('Failed to create Desktop shortcut via PowerShell:', err.message);
}

console.log('--- SHORTCUT CREATION PROCESS COMPLETE ---');
