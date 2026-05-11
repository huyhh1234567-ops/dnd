const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const os = require('os');

// Disable hardware acceleration for compatibility
app.disableHardwareAcceleration();

let dmWindow;
let playerWindow;

// ═══════════════════════════════════════════
// CHARACTER SHEET WEB SERVER (HTTP + SSE)
// ═══════════════════════════════════════════
const SHEET_PORT = 7777;
let latestTokensState = {}; // tokenId -> token data
let sseClients = new Map(); // tokenId -> Set<response>

// Player View State
let latestPlayerViewState = null;
let latestMapImageData = null;
let mapImageVersion = 0;
let latestAssetImages = {};  // assetId -> base64 data URL for token images
let diceRolls = [];          // Recent dice rolls from all players (circular buffer, max 20)
let diceRollVersion = 0;     // Incremented on each new roll

// Tunnel for public access (cross-network)
let activeTunnel = null;
let publicUrl = null;

function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) return iface.address;
        }
    }
    return '127.0.0.1';
}

function startSheetServer() {
    const server = http.createServer((req, res) => {
        const url = new URL(req.url, `http://localhost:${SHEET_PORT}`);

        // CORS headers
        res.setHeader('Access-Control-Allow-Origin', '*');

        // Route: GET /sheet/:tokenId — Serve character sheet HTML
        const sheetMatch = url.pathname.match(/^\/sheet\/(.+)$/);
        if (sheetMatch && req.method === 'GET') {
            const tokenId = decodeURIComponent(sheetMatch[1]);
            const htmlPath = path.join(__dirname, 'sheet-client.html');
            
            let html;
            if (fs.existsSync(htmlPath)) {
                html = fs.readFileSync(htmlPath, 'utf-8');
            } else {
                html = getEmbeddedSheetHTML();
            }
            // Inject tokenId
            html = html.replace('__TOKEN_ID__', tokenId);
            html = html.replace('__SSE_URL__', `/api/stream/${encodeURIComponent(tokenId)}`);
            
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(html);
            return;
        }

        // Route: GET /api/stream/:tokenId — SSE stream
        const sseMatch = url.pathname.match(/^\/api\/stream\/(.+)$/);
        if (sseMatch && req.method === 'GET') {
            const tokenId = decodeURIComponent(sseMatch[1]);
            
            // Headers to prevent proxy buffering (Cloudflare, nginx, etc.)
            res.writeHead(200, {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache, no-transform',
                'Connection': 'keep-alive',
                'X-Accel-Buffering': 'no',
                'Transfer-Encoding': 'chunked',
            });
            res.flushHeaders();

            // Always send connected event first
            res.write(`event: connected\ndata: {"tokenId":"${tokenId}","hasData":${!!latestTokensState[tokenId]}}\n\n`);

            // Send current state immediately if available
            if (latestTokensState[tokenId]) {
                res.write(`data: ${JSON.stringify(latestTokensState[tokenId])}\n\n`);
            }

            // Register client
            if (!sseClients.has(tokenId)) sseClients.set(tokenId, new Set());
            sseClients.get(tokenId).add(res);
            console.log(`[SSE] Client connected for token ${tokenId.substring(0,8)}... (${sseClients.get(tokenId).size} clients)`);

            // Heartbeat every 5s (shorter interval to keep tunnel alive)
            const heartbeat = setInterval(() => res.write(': heartbeat\n\n'), 5000);

            req.on('close', () => {
                clearInterval(heartbeat);
                sseClients.get(tokenId)?.delete(res);
                console.log(`[SSE] Client disconnected for token ${tokenId.substring(0,8)}...`);
            });
            return;
        }

        // Route: GET /api/data/:tokenId — Polling endpoint (works through any proxy)
        const dataMatch = url.pathname.match(/^\/api\/data\/(.+)$/);
        if (dataMatch && req.method === 'GET') {
            const tokenId = decodeURIComponent(dataMatch[1]);
            const tokenData = latestTokensState[tokenId];
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(tokenData || null));
            return;
        }

        // Route: GET /api/tokens — List available tokens
        if (url.pathname === '/api/tokens' && req.method === 'GET') {
            const tokenList = Object.values(latestTokensState)
                .filter(t => t.actorType === 'player')
                .map(t => ({ id: t.id, name: t.name, class: t.class, level: t.level }));
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(tokenList));
            return;
        }

        // ═══════════════════════════════════════════
        // PLAYER VIEW ROUTES
        // ═══════════════════════════════════════════

        // Route: GET /player-view — Serve the React app in Player mode
        if (url.pathname === '/player-view' && req.method === 'GET') {
            const distPath = path.join(__dirname, 'dist', 'index.html');
            if (fs.existsSync(distPath)) {
                let html = fs.readFileSync(distPath, 'utf-8');
                // Inject web player mode flag and redirect ?mode=player
                const injectScript = `<script>window.__WEB_PLAYER_VIEW__ = true;</script>`;
                html = html.replace('</head>', injectScript + '\n</head>');
                // Fix asset paths to be absolute (Vite builds with relative paths)
                html = html.replace(/href="\.\//g, 'href="/dist/');
                html = html.replace(/src="\.\//g, 'src="/dist/');
                html = html.replace(/"\.\/assets\//g, '"/dist/assets/');
                res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(html);
            } else {
                // Fallback to simple HTML client if no build
                const fallbackPath = path.join(__dirname, 'player-view-client.html');
                if (fs.existsSync(fallbackPath)) {
                    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
                    res.end(fs.readFileSync(fallbackPath, 'utf-8'));
                } else {
                    res.writeHead(404, { 'Content-Type': 'text/plain' });
                    res.end('Player View not available. Run "npm run build" first.');
                }
            }
            return;
        }

        // Route: Serve dist/ static files (JS, CSS, images, audio for the React app)
        // Vite build uses absolute paths: /assets/xxx.js, /index.css
        const isDistFile = url.pathname.startsWith('/dist/')
            || url.pathname.startsWith('/assets/')
            || url.pathname === '/index.css';
        if (isDistFile && req.method === 'GET') {
            // Map /assets/xxx → dist/assets/xxx, /index.css → try dist/index.css then root
            let filePath;
            if (url.pathname.startsWith('/dist/')) {
                filePath = path.join(__dirname, url.pathname);
            } else {
                filePath = path.join(__dirname, 'dist', url.pathname);
                // Fallback to project root if not in dist
                if (!fs.existsSync(filePath)) filePath = path.join(__dirname, url.pathname);
            }
            if (fs.existsSync(filePath)) {
                const ext = path.extname(filePath).toLowerCase();
                const mimeTypes = {
                    '.js': 'application/javascript',
                    '.css': 'text/css',
                    '.svg': 'image/svg+xml',
                    '.png': 'image/png',
                    '.jpg': 'image/jpeg',
                    '.jpeg': 'image/jpeg',
                    '.webp': 'image/webp',
                    '.webm': 'video/webm',
                    '.mp3': 'audio/mpeg',
                    '.ogg': 'audio/ogg',
                    '.wav': 'audio/wav',
                    '.woff': 'font/woff',
                    '.woff2': 'font/woff2',
                    '.ttf': 'font/ttf',
                    '.json': 'application/json',
                };
                res.writeHead(200, {
                    'Content-Type': mimeTypes[ext] || 'application/octet-stream',
                    'Cache-Control': 'max-age=3600',
                });
                res.end(fs.readFileSync(filePath));
            } else {
                res.writeHead(404);
                res.end('Not found');
            }
            return;
        }

        // Route: POST /api/dice-roll — Player broadcasts a dice roll
        if (url.pathname === '/api/dice-roll' && req.method === 'POST') {
            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', () => {
                try {
                    const roll = JSON.parse(body);
                    roll.timestamp = Date.now();
                    roll.id = `roll_${diceRollVersion++}`;
                    diceRolls.push(roll);
                    if (diceRolls.length > 20) diceRolls.shift(); // Keep max 20

                    // Forward to DM's Electron window via IPC
                    if (dmWindow && !dmWindow.isDestroyed()) {
                        dmWindow.webContents.send('player-dice-roll', roll);
                    }
                    // Forward to local Player Window via IPC
                    if (playerWindow && !playerWindow.isDestroyed()) {
                        playerWindow.webContents.send('player-dice-roll', roll);
                    }

                    console.log(`[Dice] 🎲 ${roll.playerName || 'Player'} rolled D${roll.sides}: ${roll.result}`);
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ ok: true, id: roll.id }));
                } catch (e) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Invalid JSON' }));
                }
            });
            return;
        }

        // Route: GET /api/dice-rolls — Get recent dice rolls (for polling)
        if (url.pathname === '/api/dice-rolls' && req.method === 'GET') {
            const sinceVersion = parseInt(url.searchParams.get('since') || '0');
            const newRolls = diceRolls.filter(r => {
                const rollVer = parseInt(r.id.split('_')[1]);
                return rollVer >= sinceVersion;
            });
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ rolls: newRolls, version: diceRollVersion }));
            return;
        }

        // Route: GET /api/player-data — Polling endpoint for Player View (lightweight, no map image)
        if (url.pathname === '/api/player-data' && req.method === 'GET') {
            // Inject recent dice rolls into player data
            const data = latestPlayerViewState ? { ...latestPlayerViewState, diceRolls, diceRollVersion } : null;
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(data));
            return;
        }

        // Route: GET /api/player-map — Serve map image as binary (fast, cached)
        if (url.pathname === '/api/player-map' && req.method === 'GET') {
            // Client sends ?v=N to check version
            const clientVersion = url.searchParams.get('v');
            if (clientVersion && parseInt(clientVersion) === mapImageVersion) {
                res.writeHead(304); // Not Modified
                res.end();
                return;
            }

            if (!latestMapImageData) {
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ version: mapImageVersion, hasMap: false }));
                return;
            }

            // Convert data:image/xxx;base64,... → binary buffer
            const b64Match = latestMapImageData.match(/^data:(image\/[a-z+]+);base64,(.+)$/i);
            if (b64Match) {
                const mimeType = b64Match[1];
                const buffer = Buffer.from(b64Match[2], 'base64');
                res.writeHead(200, {
                    'Content-Type': mimeType,
                    'Content-Length': buffer.length,
                    'X-Map-Version': String(mapImageVersion),
                    'Cache-Control': 'no-cache',
                });
                res.end(buffer);
                console.log(`[Player View] Served map image: ${(buffer.length/1024/1024).toFixed(1)}MB (binary, ~${((latestMapImageData.length - buffer.length)/1024/1024).toFixed(1)}MB saved)`);
            } else {
                // Non-base64 URL (http:// etc) — send as redirect
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ version: mapImageVersion, redirect: latestMapImageData }));
            }
            return;
        }

        // Route: GET /api/asset/:id — Serve token/asset images as binary
        const assetMatch = url.pathname.match(/^\/api\/asset\/(.+)$/);
        if (assetMatch && req.method === 'GET') {
            const assetId = decodeURIComponent(assetMatch[1]);
            const assetData = latestAssetImages[assetId];
            if (!assetData) {
                res.writeHead(404, { 'Content-Type': 'text/plain' });
                res.end('Asset not found');
                return;
            }
            const b64Match = assetData.match(/^data:(image\/[a-z+]+|audio\/[a-z0-9+]+);base64,(.+)$/i);
            if (b64Match) {
                const buffer = Buffer.from(b64Match[2], 'base64');
                res.writeHead(200, {
                    'Content-Type': b64Match[1],
                    'Content-Length': buffer.length,
                    'Cache-Control': 'max-age=3600',
                });
                res.end(buffer);
            } else {
                res.writeHead(302, { 'Location': assetData });
                res.end();
            }
            return;
        }

        // 404
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
    });

    server.listen(SHEET_PORT, '0.0.0.0', () => {
        const ip = getLocalIP();
        console.log(`📋 Character Sheet Server running at http://${ip}:${SHEET_PORT}`);
    });

    server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.warn(`⚠️ Port ${SHEET_PORT} in use, trying ${SHEET_PORT + 1}`);
            server.listen(SHEET_PORT + 1, '0.0.0.0');
        }
    });
}

// Push update to all SSE clients watching a specific token
function broadcastTokenUpdate(tokenId, tokenData) {
    latestTokensState[tokenId] = tokenData;
    const clients = sseClients.get(tokenId);
    if (clients) {
        const payload = `data: ${JSON.stringify(tokenData)}\n\n`;
        for (const client of clients) {
            try { client.write(payload); } catch (e) { clients.delete(client); }
        }
    }
}

// Store latest player view scene state (for polling)
function broadcastPlayerViewUpdate(sceneState) {
    // Extract map image data separately to keep polling lightweight
    const mapUrl = sceneState && sceneState.mapAsset && sceneState.mapAsset.url;
    
    // CRITICAL: Only accept base64 data: URLs — blob: URLs don't work in external browsers
    const isUsableUrl = mapUrl && (mapUrl.startsWith('data:') || mapUrl.startsWith('http'));
    const isBlobUrl = mapUrl && mapUrl.startsWith('blob:');
    
    if (isUsableUrl && mapUrl !== latestMapImageData) {
        latestMapImageData = mapUrl;
        mapImageVersion++;
        console.log(`[Player View] ✅ Map updated (version ${mapImageVersion}, ${(mapUrl.length / 1024 / 1024).toFixed(1)}MB, type: ${mapUrl.substring(0, 30)}...)`);
    } else if (isBlobUrl && !latestMapImageData) {
        // blob: URL received but no base64 yet — wait for App.tsx to convert
        console.log(`[Player View] ⏳ Received blob: URL, waiting for base64 conversion...`);
    } else if (!mapUrl && latestMapImageData) {
        latestMapImageData = null;
        mapImageVersion++;
        console.log(`[Player View] Map cleared`);
    }

    // Store lightweight state (strip heavy map image URL, add version flag)
    const lightState = { ...sceneState };
    if (lightState.mapAsset) {
        lightState.mapAsset = { ...lightState.mapAsset, url: '__server__' }; // Placeholder
    }
    lightState.mapVersion = mapImageVersion;
    lightState.hasMap = !!latestMapImageData; // Let client know if map is available
    
    // Strip ALL non-web-accessible asset URLs (blob:, /assets/local/..., file:, etc.)
    // Web browser must use /api/asset/:id endpoint to get images from server cache
    if (lightState.assets) {
        lightState.assets = lightState.assets.map(a => {
            if (!a.url) return { ...a, url: '__server__' };
            // Keep http/https and data: URLs as-is (they work in browsers)
            if (a.url.startsWith('http://') || a.url.startsWith('https://') || a.url.startsWith('data:')) {
                return a;
            }
            // Everything else (blob:, /assets/xxx, file://, etc.) → mark for server serving
            return { ...a, url: '__server__' };
        });
    }
    
    // Log token count for debugging
    const tokenCount = lightState.tokens ? lightState.tokens.length : 0;
    if (tokenCount > 0 && !latestPlayerViewState) {
        console.log(`[Player View] First state received: ${tokenCount} tokens, map: ${isUsableUrl ? 'base64' : (isBlobUrl ? 'blob(waiting)' : 'none')}`);
    }
    // Extract and cache token asset images from broadcast
    if (sceneState.tokenAssetImages) {
        const newCount = Object.keys(sceneState.tokenAssetImages).length;
        const oldCount = Object.keys(latestAssetImages).length;
        Object.assign(latestAssetImages, sceneState.tokenAssetImages);
        if (newCount > oldCount) console.log(`[Player View] Cached ${Object.keys(latestAssetImages).length} asset images`);
    }
    
    // Strip heavy tokenAssetImages from polling response
    delete lightState.tokenAssetImages;
    
    latestPlayerViewState = lightState;
}

// ═══════════════════════════════════════════
// IPC HANDLERS
// ═══════════════════════════════════════════

// Broadcast state from DM to Player
ipcMain.on('dm-state-update', (event, data) => {
    if (playerWindow && !playerWindow.isDestroyed()) {
        playerWindow.webContents.send('player-state-update', data);
    }

    // Push token updates to SSE clients (character sheets)
    const tokenList = data.allPlayerTokens || data.tokens || [];
    if (Array.isArray(tokenList)) {
        let pushed = 0;
        for (const token of tokenList) {
            if (token.id && token.actorType === 'player') {
                broadcastTokenUpdate(token.id, token);
                pushed++;
            }
        }
        if (pushed > 0) console.log(`[SSE] Pushed ${pushed} player token(s) to web clients`);
    }

    // Store full scene state for Player View web polling
    broadcastPlayerViewUpdate(data);
});

// Dice roll from Electron player window → broadcast to DM + store for web polling
ipcMain.on('dm-dice-roll', (event, roll) => {
    roll.timestamp = Date.now();
    roll.id = `roll_${diceRollVersion++}`;
    diceRolls.push(roll);
    if (diceRolls.length > 20) diceRolls.shift();

    // Forward to DM window
    if (dmWindow && !dmWindow.isDestroyed()) {
        dmWindow.webContents.send('player-dice-roll', roll);
    }
    // Forward to player window (so other local views see it)
    if (playerWindow && !playerWindow.isDestroyed() && event.sender !== playerWindow.webContents) {
        playerWindow.webContents.send('player-dice-roll', roll);
    }
    console.log(`[Dice IPC] 🎲 ${roll.playerName || 'Player'} rolled D${roll.sides}: ${roll.result}`);
});

// Open Player Window
ipcMain.on('open-player-window', async () => {
    if (!playerWindow || playerWindow.isDestroyed()) {
        await createPlayerWindow();
    }
});

// Close Player Window
ipcMain.on('close-player-window', () => {
    if (playerWindow && !playerWindow.isDestroyed()) {
        playerWindow.close();
    }
});

// Get sheet server info (local + public tunnel URL)
ipcMain.handle('get-sheet-server-info', () => {
    const ip = getLocalIP();
    return {
        ip, port: SHEET_PORT,
        baseUrl: `http://${ip}:${SHEET_PORT}`,
        publicUrl: publicUrl || null,
        tunnelActive: !!activeTunnel
    };
});

// Get player view URL info
ipcMain.handle('get-player-view-info', () => {
    const ip = getLocalIP();
    return {
        ip, port: SHEET_PORT,
        localUrl: `http://${ip}:${SHEET_PORT}/player-view`,
        publicUrl: publicUrl ? `${publicUrl}/player-view` : null,
        tunnelActive: !!activeTunnel
    };
});

// Configure ngrok token
ipcMain.handle('config-ngrok-token', async (event, token) => {
    return new Promise((resolve) => {
        const { exec } = require('child_process');
        exec(`npx -y ngrok config add-authtoken ${token.trim()}`, (error, stdout, stderr) => {
            if (error) {
                resolve({ success: false, error: stderr || error.message });
            } else {
                resolve({ success: true });
            }
        });
    });
});

// Start public tunnel (Cloudflare → ngrok fallback)
ipcMain.handle('start-sheet-tunnel', async () => {
    if (activeTunnel) return { url: publicUrl, error: null };
    const localUrl = `http://${getLocalIP()}:${SHEET_PORT}/player-view`;

    // ═══ TRY CLOUDFLARE FIRST ═══
    for (let attempt = 1; attempt <= 2; attempt++) {
        try {
            const { bin } = require('cloudflared');
            const { spawn } = require('child_process');
            console.log(`[Tunnel] Cloudflare attempt ${attempt}/2...`);

            const result = await new Promise((resolve) => {
                const proc = spawn(bin, ['tunnel', '--url', `http://localhost:${SHEET_PORT}`, '--no-autoupdate']);
                let resolved = false;
                const onData = (data) => {
                    const text = data.toString();
                    // Check for rate limit
                    if (text.includes('429') || text.includes('Too Many Requests')) {
                        if (!resolved) { resolved = true; resolve({ success: false, error: 'rate-limited' }); }
                        try { proc.kill(); } catch(e) {}
                        return;
                    }
                    const match = text.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
                    if (match && !resolved) {
                        resolved = true;
                        publicUrl = match[0];
                        activeTunnel = proc;
                        console.log(`🌐 Cloudflare tunnel: ${publicUrl}`);
                        resolve({ url: publicUrl, error: null, success: true });
                    }
                };
                proc.stdout.on('data', onData);
                proc.stderr.on('data', onData);
                proc.on('exit', (code) => {
                    activeTunnel = null; publicUrl = null;
                    if (!resolved) { resolved = true; resolve({ success: false, error: `exit ${code}` }); }
                });
                setTimeout(() => {
                    if (!resolved) { resolved = true; try { proc.kill(); } catch(e) {} resolve({ success: false, error: 'timeout' }); }
                }, 25000);
            });

            if (result.success) return result;
            if (result.error === 'rate-limited') {
                console.log('[Tunnel] Cloudflare rate-limited, switching to ngrok...');
                break; // Skip remaining Cloudflare retries
            }
            if (attempt < 2) await new Promise(r => setTimeout(r, 2000));
        } catch (err) {
            console.error(`[Tunnel] Cloudflare error:`, err.message);
        }
    }

    // ═══ FALLBACK: NGROK ═══
    try {
        console.log('[Tunnel] Trying ngrok fallback...');
        const { spawn, execSync } = require('child_process');
        const http = require('http');

        // Kill any existing ngrok processes first
        try { execSync('taskkill /F /IM ngrok.exe 2>nul', { stdio: 'ignore' }); } catch(e) {}
        await new Promise(r => setTimeout(r, 1000));

        // Start ngrok
        const ngrokBin = require('path').join(require('os').homedir(), 'AppData', 'Local', 'Microsoft', 'WinGet', 'Links', 'ngrok.exe');
        let ngrokCmd = 'ngrok';
        // Try npx ngrok if direct binary not found
        const proc = spawn('npx', ['-y', 'ngrok', 'http', String(SHEET_PORT)], {
            stdio: 'pipe',
            shell: true,
            detached: false
        });

        let resolved = false;
        let output = '';

        proc.stdout.on('data', (d) => { output += d.toString(); });
        proc.stderr.on('data', (d) => {
            output += d.toString();
            if (output.includes('ERR_NGROK') || output.includes('authtoken')) {
                if (!resolved) {
                    resolved = true;
                    // Will be caught below
                }
            }
        });

        // Wait for ngrok to start, then query API
        await new Promise(r => setTimeout(r, 5000));

        // Check for auth errors in output
        if (output.includes('ERR_NGROK') || output.includes('sign up') || output.includes('authtoken') || output.includes('authentication failed')) {
            try { proc.kill(); } catch(e) {}
            return {
                url: null,
                error: `Cloudflare bị rate-limit. Ngrok cần auth token.\n\n1. Vào https://ngrok.com → đăng ký free\n2. Copy auth token từ dashboard\n3. Mở terminal chạy: npx ngrok config add-authtoken YOUR_TOKEN\n4. Thử lại`,
                needsNgrokAuth: true
            };
        }

        // Poll ngrok local API to get the public URL
        for (let i = 0; i < 10; i++) {
            try {
                const apiResult = await new Promise((resolve, reject) => {
                    const req = http.get('http://127.0.0.1:4040/api/tunnels', (res) => {
                        let data = '';
                        res.on('data', (chunk) => data += chunk);
                        res.on('end', () => {
                            try { resolve(JSON.parse(data)); } catch(e) { reject(e); }
                        });
                    });
                    req.on('error', reject);
                    req.setTimeout(3000, () => { req.destroy(); reject(new Error('timeout')); });
                });

                if (apiResult.tunnels && apiResult.tunnels.length > 0) {
                    const tunnel = apiResult.tunnels.find(t => t.proto === 'https') || apiResult.tunnels[0];
                    publicUrl = tunnel.public_url;
                    activeTunnel = proc;
                    console.log(`🌐 Ngrok tunnel: ${publicUrl}`);
                    return { url: publicUrl, error: null, success: true };
                }
            } catch (e) {
                // API not ready yet, retry
            }
            await new Promise(r => setTimeout(r, 2000));
        }

        // If we get here, ngrok started but no tunnel found
        try { proc.kill(); } catch(e) {}
        console.log('[Tunnel] Ngrok started but no tunnel URL found');
    } catch (err) {
        console.error('[Tunnel] Ngrok error:', err.message);
    }

    return {
        url: null,
        error: `Cả Cloudflare và Ngrok đều thất bại.\nDùng LAN URL: ${localUrl}`
    };
});

// Stop public tunnel
ipcMain.handle('stop-sheet-tunnel', async () => {
    if (activeTunnel) {
        activeTunnel.kill();
        activeTunnel = null;
        publicUrl = null;
        console.log('🔒 Tunnel stopped');
    }
    return { ok: true };
});

// Browse Asset Folder
ipcMain.handle('browse-asset-folder', async (event, rootCategory, relativePath = '') => {
    try {
        const targetPath = path.join(__dirname, 'assets', rootCategory, relativePath);
        const assetsRoot = path.join(__dirname, 'assets');
        if (!targetPath.startsWith(assetsRoot)) return { folders: [], files: [] };
        if (!fs.existsSync(targetPath)) return { folders: [], files: [] };

        const dirents = await fs.promises.readdir(targetPath, { withFileTypes: true });
        const folders = dirents.filter(d => d.isDirectory()).map(d => d.name);
        const files = dirents
            .filter(d => d.isFile() && /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(d.name))
            .map(d => ({ name: d.name, path: path.join(targetPath, d.name) }));
        return { folders, files };
    } catch (error) {
        console.error('Failed to browse assets:', error);
        return { folders: [], files: [] };
    }
});

// Read Asset File
ipcMain.handle('read-asset-file', async (event, filePath) => {
    try { return await fs.promises.readFile(filePath); }
    catch (error) { console.error('Failed to read file:', filePath, error); return null; }
});

// ═══════════════════════════════════════════
// WINDOW CREATION
// ═══════════════════════════════════════════

async function createDMWindow() {
    dmWindow = new BrowserWindow({
        width: 1600, height: 900, minWidth: 1024, minHeight: 768,
        title: 'VTT Engine - DM Control',
        backgroundColor: '#1a1a1a',
        webPreferences: {
            preload: path.join(__dirname, 'electron-preload.cjs'),
            nodeIntegration: false, contextIsolation: true, webSecurity: false,
        },
        icon: path.join(__dirname, 'build', 'icon.ico'),
    });

    const DEV_SERVER_URL = 'http://localhost:3000';
    try {
        await dmWindow.loadURL(DEV_SERVER_URL + '?mode=dm', { timeout: 2000 });
        console.log('✅ DM Window: Connected to dev server');
        dmWindow.webContents.openDevTools();
    } catch (error) {
        console.log('📦 DM Window: Loading from production build');
        const distPath = path.join(__dirname, 'dist', 'index.html');
        await dmWindow.loadFile(distPath, { query: { mode: 'dm' } });
    }

    dmWindow.on('closed', () => {
        dmWindow = null;
        if (playerWindow && !playerWindow.isDestroyed()) playerWindow.close();
    });
    dmWindow.maximize();
}

async function createPlayerWindow() {
    playerWindow = new BrowserWindow({
        width: 1920, height: 1080,
        title: 'VTT Engine - Player Display',
        backgroundColor: '#0a0a0a',
        fullscreen: false,
        webPreferences: {
            preload: path.join(__dirname, 'electron-preload.cjs'),
            nodeIntegration: false, contextIsolation: true, webSecurity: false,
        },
        icon: path.join(__dirname, 'build', 'icon.ico'),
    });

    const DEV_SERVER_URL = 'http://localhost:3000';
    try {
        await playerWindow.loadURL(DEV_SERVER_URL + '?mode=player', { timeout: 2000 });
        console.log('✅ Player Window: Connected to dev server');
    } catch (error) {
        console.log('📦 Player Window: Loading from production build');
        const distPath = path.join(__dirname, 'dist', 'index.html');
        await playerWindow.loadFile(distPath, { query: { mode: 'player' } });
    }

    playerWindow.on('closed', () => { playerWindow = null; });
    playerWindow.maximize();
}

// ═══════════════════════════════════════════
// EMBEDDED SHEET HTML (fallback)
// ═══════════════════════════════════════════
function getEmbeddedSheetHTML() {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Character Sheet</title></head>
<body style="background:#111;color:#fff;font-family:sans-serif;text-align:center;padding:40px">
<h1>Character Sheet Server Active</h1><p>Please use the sheet-client.html file.</p>
</body></html>`;
}

// ═══════════════════════════════════════════
// APP LIFECYCLE
// ═══════════════════════════════════════════
app.whenReady().then(async () => {
    startSheetServer();
    await createDMWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createDMWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
