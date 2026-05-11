const { contextBridge, ipcRenderer } = require('electron');

// Expose IPC API to renderer process
contextBridge.exposeInMainWorld('electronAPI', {
    // DM Window: Send state updates to Player window
    sendStateUpdate: (data) => {
        ipcRenderer.send('dm-state-update', data);
    },

    // Player Window: Listen for state updates from DM
    onStateUpdate: (callback) => {
        ipcRenderer.on('player-state-update', (event, data) => {
            callback(event, data);
        });
    },

    // DM Window: Open Player window
    openPlayerWindow: () => {
        ipcRenderer.send('open-player-window');
    },

    // DM Window: Close Player window
    closePlayerWindow: () => {
        ipcRenderer.send('close-player-window');
    },

    // Get window mode (dm or player)
    getMode: () => {
        return new URLSearchParams(window.location.search).get('mode') || 'dm';
    },

    // ASSET BROWSER API
    browseMapFolder: (relativePath) => ipcRenderer.invoke('browse-asset-folder', 'Map', relativePath),
    readMapFile: (filePath) => ipcRenderer.invoke('read-asset-file', filePath),

    // CHARACTER SHEET SHARING - Get server URL info
    getSheetServerInfo: () => ipcRenderer.invoke('get-sheet-server-info'),
    startSheetTunnel: () => ipcRenderer.invoke('start-sheet-tunnel'),
    stopSheetTunnel: () => ipcRenderer.invoke('stop-sheet-tunnel'),

    // PLAYER VIEW SHARING
    getPlayerViewInfo: () => ipcRenderer.invoke('get-player-view-info'),
    
    // NGROK
    configNgrokToken: (token) => ipcRenderer.invoke('config-ngrok-token', token),

    // DICE ROLL BROADCAST
    onPlayerDiceRoll: (callback) => {
        ipcRenderer.on('player-dice-roll', (event, roll) => callback(roll));
    },
    sendDiceRoll: (roll) => {
        ipcRenderer.send('dm-dice-roll', roll);
    },
});

// Also expose original electron API for compatibility
contextBridge.exposeInMainWorld('electron', {
    platform: process.platform,
    version: process.versions.electron,
});

console.log('[Preload] IPC API exposed to renderer');
