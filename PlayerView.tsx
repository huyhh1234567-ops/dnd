import { useEffect, useState, useCallback, useRef } from 'react';
import { Stage, InteractionMode } from './components/Stage';
import { Asset, Token, GridConfig, WeatherType, Drawing, Template, Wall, LightSource, InventoryItem, CombatSession, AudioChannel } from './types';
import { CombatLogEntry } from './components/CombatLog';
import { InteractiveModal } from './components/InteractiveModal';
import { CharacterSheet } from './components/CharacterSheet';
import { MonsterSheet } from './components/MonsterSheet';
import { TokenPreviewModal } from './components/TokenPreviewModal';
import { DiceRoller } from './components/DiceRoller';
import { DiceTrayModal } from './components/DiceTrayModal';

interface DiceRollNotification {
    id: string;
    playerName: string;
    sides: number;
    result: number;
    timestamp: number;
}

/**
 * Player View - Interactive display window
 * Receives state updates from DM window via IPC, but allows full Stage interaction:
 * - Pan / Zoom / Navigate
 * - Select tokens, view character sheets
 * - Double-click interactive objects (chests, signs, portals)
 * - Measurement ruler (Ctrl+Click)
 * - Token preview (Space/hold)
 * 
 * Does NOT include management panels:
 * - No ResourceDock (asset management)
 * - No RightSidebar (grid settings, audio, etc.)
 * - No CombatManager (initiative, actions)
 * - No Drawing/Template/Wall tools
 * - No Fog of War editing
 */
export function PlayerView() {
    // State synced from DM window
    const [mapAsset, setMapAsset] = useState<Asset | null>(null);
    const [tokens, setTokens] = useState<Token[]>([]);
    const [assets, setAssets] = useState<Asset[]>([]);
    const [gridConfig, setGridConfig] = useState<GridConfig>({ size: 50, opacity: 0.3, color: '#ffffff', showCoordinates: false, gridType: 'square' });
    const [weatherType, setWeatherType] = useState<WeatherType>('none');
    const [weatherIntensity, setWeatherIntensity] = useState(50);
    const [darkness, setDarkness] = useState(0);
    const [drawings, setDrawings] = useState<Drawing[]>([]);
    const [templates, setTemplates] = useState<Template[]>([]);
    const [walls, setWalls] = useState<Wall[]>([]);
    const [lightSources, setLightSources] = useState<LightSource[]>([]);
    const [globalIllumination] = useState(0.0);
    const [, setVfxEffects] = useState<any[]>([]);
    const [mapOffset, setMapOffset] = useState<{ x: number, y: number }>({ x: 0, y: 0 });
    const [isConnected, setIsConnected] = useState(false);
    const [hasReceivedData, setHasReceivedData] = useState(false);

    // Audio sync from DM
    const [audioChannels, setAudioChannels] = useState<AudioChannel[]>([]);
    const audioElementsRef = useRef<Map<string, HTMLAudioElement>>(new Map());

    // Player identity (persisted in localStorage)
    const [playerName, setPlayerName] = useState(() => localStorage.getItem('vtt_player_name') || 'Player');
    const [showNameInput, setShowNameInput] = useState(!localStorage.getItem('vtt_player_name'));

    // Dice roll feed from other players
    const [diceRollFeed, setDiceRollFeed] = useState<DiceRollNotification[]>([]);
    const lastDiceRollVersion = useRef(0);

    // Detect mobile / web mode
    const isWebMode = !!(window as any).__WEB_PLAYER_VIEW__;
    const isMobile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    // LOCAL interactive state (Player can interact independently)
    const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
    const [interactionMode, setInteractionMode] = useState<InteractionMode>('IDLE');
    const [previewTokenId, setPreviewTokenId] = useState<string | null>(null);
    const [showCharSheet, setShowCharSheet] = useState(false);
    const [interactiveModalTokenId, setInteractiveModalTokenId] = useState<string | null>(null);

    // Movement state (player can move their own tokens)
    const [movementHistory, setMovementHistory] = useState<Record<string, number>>({});

    // Floating text for visual feedback
    interface FloatingText {
        id: string;
        x: number;
        y: number;
        text: string;
        color: string;
    }
    const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);

    // Combat state synced from DM
    const [combatSession, setCombatSession] = useState<CombatSession | null>(null);
    const [combatLog, setCombatLog] = useState<CombatLogEntry[]>([]);
    const [combatList, setCombatList] = useState<string[]>([]);
    const [turnIndex, setTurnIndex] = useState(0);

    // Party inventory (synced from DM or local)
    const [, setPartyInventory] = useState<InventoryItem[]>([]);

    // Sync modal states from DM when DM triggers them
    const [dmInteractiveModalTokenId, setDmInteractiveModalTokenId] = useState<string | null>(null);
    const [dmShowCharSheet, setDmShowCharSheet] = useState(false);
    const [dmSelectedTokenId, setDmSelectedTokenId] = useState<string | null>(null);
    const [dmPreviewTokenId, setDmPreviewTokenId] = useState<string | null>(null);

    // Apply state update from any source (IPC or HTTP)
    const applyStateUpdate = useCallback((data: any) => {
        setHasReceivedData(true);

        if (data.mapAsset !== undefined) setMapAsset(data.mapAsset);
        if (data.tokens) setTokens(data.tokens);
        if (data.assets) setAssets(data.assets);
        if (data.gridConfig) setGridConfig(data.gridConfig);
        if (data.weatherType !== undefined) setWeatherType(data.weatherType);
        if (data.weatherIntensity !== undefined) setWeatherIntensity(data.weatherIntensity);
        if (data.darkness !== undefined) setDarkness(data.darkness);
        if (data.drawings) setDrawings(data.drawings);
        if (data.templates) setTemplates(data.templates);
        if (data.walls) setWalls(data.walls);
        if (data.lightSources) setLightSources(data.lightSources);
        if (data.vfxEffects) setVfxEffects(data.vfxEffects);
        if (data.mapOffset) setMapOffset(data.mapOffset);

        // Audio sync
        if (data.audioChannels) setAudioChannels(data.audioChannels);

        // DM-triggered modal states
        if (data.interactiveModalTokenId !== undefined) setDmInteractiveModalTokenId(data.interactiveModalTokenId);
        if (data.showCharSheet !== undefined) setDmShowCharSheet(data.showCharSheet);
        if (data.selectedTokenId !== undefined) setDmSelectedTokenId(data.selectedTokenId);
        if (data.previewTokenId !== undefined) setDmPreviewTokenId(data.previewTokenId);

        // Combat state from DM
        if (data.combatSession !== undefined) setCombatSession(data.combatSession);
        if (data.floatingTexts) setFloatingTexts(data.floatingTexts);
        if (data.combatLog) setCombatLog(data.combatLog);
        if (data.combatList) setCombatList(data.combatList);
        if (data.turnIndex !== undefined) setTurnIndex(data.turnIndex);

        // Dice rolls from other players (web polling)
        if (data.diceRolls && data.diceRollVersion !== undefined) {
            if (data.diceRollVersion > lastDiceRollVersion.current) {
                const newRolls = (data.diceRolls as any[]).filter((r: any) => {
                    const ver = parseInt(r.id?.split('_')[1] || '0');
                    return ver >= lastDiceRollVersion.current;
                });
                if (newRolls.length > 0) {
                    setDiceRollFeed(prev => [...newRolls.map((r: any) => ({
                        id: r.id,
                        playerName: r.playerName || 'Player',
                        sides: r.sides,
                        result: r.result,
                        timestamp: r.timestamp
                    })), ...prev].slice(0, 10));
                }
                lastDiceRollVersion.current = data.diceRollVersion;
            }
        }
    }, []);

    // Auto-clear old dice notifications
    useEffect(() => {
        if (diceRollFeed.length === 0) return;
        const timer = setInterval(() => {
            setDiceRollFeed(prev => prev.filter(r => Date.now() - r.timestamp < 8000));
        }, 2000);
        return () => clearInterval(timer);
    }, [diceRollFeed.length > 0]);

    // Audio sync: Play/pause/adjust audio to match DM's state
    useEffect(() => {
        const audioMap = audioElementsRef.current;
        const activeTracks = new Set<string>();

        audioChannels.forEach(channel => {
            channel.tracks.forEach(track => {
                if (!track.playing || !track.assetId) return;
                const trackKey = `${track.assetId}_${track.id}`;
                activeTracks.add(trackKey);

                let audio = audioMap.get(trackKey);
                if (!audio) {
                    audio = new Audio();
                    // Resolve audio URL: web mode uses /api/asset/:id, electron uses asset directly
                    const asset = assets.find(a => a.id === track.assetId);
                    const url = asset?.url?.startsWith('http') || asset?.url?.startsWith('data:')
                        ? asset.url
                        : '/api/asset/' + encodeURIComponent(track.assetId);
                    audio.src = url;
                    audio.loop = track.loop;
                    audio.crossOrigin = 'anonymous';
                    audioMap.set(trackKey, audio);
                    audio.play().catch(e => console.warn('[Audio] Autoplay blocked:', e.message));
                }

                // Sync volume
                if (Math.abs(audio.volume - track.volume) > 0.01) {
                    audio.volume = Math.max(0, Math.min(1, track.volume));
                }
                // Sync loop
                audio.loop = track.loop;
                // Resume if paused
                if (audio.paused && track.playing) {
                    audio.play().catch(() => {});
                }
            });
        });

        // Stop tracks no longer active
        audioMap.forEach((audio, key) => {
            if (!activeTracks.has(key)) {
                audio.pause();
                audio.src = '';
                audioMap.delete(key);
            }
        });
    }, [audioChannels, assets]);

    // Listen for state updates via IPC (Electron) or HTTP polling (Web)
    useEffect(() => {
        const isWebMode = !!(window as any).__WEB_PLAYER_VIEW__;
        const hasElectron = typeof window !== 'undefined' && (window as any).electronAPI;

        if (hasElectron) {
            // ═══ ELECTRON MODE: IPC ═══
            const electronAPI = (window as any).electronAPI;
            setIsConnected(true);
            electronAPI.onStateUpdate((_event: any, data: any) => {
                applyStateUpdate(data);
            });
            console.log('[Player View] ✅ IPC Connected');
        } else if (isWebMode) {
            // ═══ WEB MODE: HTTP Polling ═══
            console.log('[Player View] 🌐 Web mode — using HTTP polling');
            let cachedMapVersion = -1;
            let mapObjectUrl: string | null = null;

            // Background map fetcher — runs independently from polling with retry
            let fetchingMap = false;
            const fetchMapInBackground = async (version: number) => {
                if (fetchingMap) return;
                fetchingMap = true;

                for (let attempt = 1; attempt <= 3; attempt++) {
                    try {
                        console.log(`[Web PV] Fetching map (v${version}, attempt ${attempt}/3)...`);
                        const controller = new AbortController();
                        const timeout = setTimeout(() => controller.abort(), 60000); // 60s timeout for large maps

                        const mapRes = await fetch('/api/player-map?v=' + cachedMapVersion + '&t=' + Date.now(), {
                            signal: controller.signal
                        });
                        clearTimeout(timeout);

                        if (mapRes.ok) {
                            const ct = mapRes.headers.get('Content-Type') || '';
                            if (ct.startsWith('image/')) {
                                const blob = await mapRes.blob();
                                if (mapObjectUrl) URL.revokeObjectURL(mapObjectUrl);
                                mapObjectUrl = URL.createObjectURL(blob);
                                cachedMapVersion = version;
                                console.log('[Web PV] ✅ Map loaded:', (blob.size / 1024 / 1024).toFixed(1), 'MB');
                                break; // Success
                            } else {
                                console.log('[Web PV] Map not ready on server, retrying...');
                            }
                        }
                    } catch (e: any) {
                        console.warn(`[Web PV] Map fetch attempt ${attempt} failed:`, e.name === 'AbortError' ? 'timeout' : e.message);
                    }
                    // Wait before retry
                    if (attempt < 3) await new Promise(r => setTimeout(r, 3000));
                }
                fetchingMap = false;
            };

            const poll = async () => {
                try {
                    const res = await fetch('/api/player-data');
                    const data = await res.json();
                    if (!data) return;

                    setIsConnected(true);

                    // Kick off map fetch in BACKGROUND (don't await — don't block state updates)
                    if (data.hasMap && data.mapVersion !== undefined && data.mapVersion !== cachedMapVersion) {
                        fetchMapInBackground(data.mapVersion); // Fire and forget
                    }

                    // Apply cached map URL to mapAsset (use whatever we have now)
                    if (data.mapAsset) {
                        if (mapObjectUrl) {
                            data.mapAsset = { ...data.mapAsset, url: mapObjectUrl };
                        } else {
                            // Map loading in background — pass empty URL so Stage renders (grid, tokens visible)
                            data.mapAsset = { ...data.mapAsset, url: '' };
                        }
                    }

                    // Transform asset URLs: /api/asset/:id for non-web assets
                    if (data.assets) {
                        data.assets = data.assets.map((a: any) => ({
                            ...a,
                            url: (a.url === '__blob__' || a.url === '__server__')
                                ? '/api/asset/' + encodeURIComponent(a.id)
                                : a.url
                        }));
                    }

                    applyStateUpdate(data);
                } catch (e) {
                    // Connection lost — will retry next interval
                    console.warn('[Web PV] Poll error:', e);
                }
            };

            poll(); // Initial fetch
            const interval = setInterval(poll, 1500); // Slightly longer interval for tunnel stability
            return () => {
                clearInterval(interval);
                if (mapObjectUrl) URL.revokeObjectURL(mapObjectUrl);
            };
        } else {
            console.warn('[Player View] ⚠️ No data source available');
        }

        return () => {};
    }, [applyStateUpdate]);

    // Hotkeys for Player View
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Skip when typing in inputs
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) return;
            if ((e.target as HTMLElement).isContentEditable) return;

            const key = e.key.toLowerCase();

            // ESC - Cancel current action
            if (key === 'escape') {
                e.preventDefault();
                setInteractionMode('IDLE');
                setShowCharSheet(false);
                setInteractiveModalTokenId(null);
                setPreviewTokenId(null);
            }

            // Space - Toggle preview for selected token
            if (key === ' ' && selectedTokenId) {
                e.preventDefault();
                if (previewTokenId === selectedTokenId) {
                    setPreviewTokenId(null);
                } else if (!previewTokenId) {
                    setPreviewTokenId(selectedTokenId);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedTokenId, previewTokenId]);

    // Handle interactive object interaction
    const handleInteractObject = useCallback((tokenId: string) => {
        const obj = tokens.find(t => t.id === tokenId);
        if (!obj) return;

        // Portal: We can't activate scenes from player view, 
        // but we can show a message or the DM handles it
        if (obj.interactiveIcon === 'portal') {
            // Just show the interactive modal for portals in player view
            // DM handles the actual scene transition
            console.log('[Player View] Portal interaction - showing info');
        }

        // Show interactive modal for all objects
        setInteractiveModalTokenId(tokenId);
    }, [tokens]);

    // Handle claim reward
    const handleClaimReward = useCallback(() => {
        if (!interactiveModalTokenId) return;
        const obj = tokens.find(t => t.id === interactiveModalTokenId);
        if (obj && obj.rewards && obj.rewards.length > 0 && !obj.isRewardClaimed) {
            // Move items to party inventory (local)
            const newItems = obj.rewards.map(r => ({
                ...r,
                id: crypto.randomUUID()
            }));
            setPartyInventory(prev => [...prev, ...newItems]);

            // Note: The actual token state is owned by DM, so we can only view rewards locally
            // In a full implementation, this would send a message back to DM
            setInteractiveModalTokenId(null);
        }
    }, [interactiveModalTokenId, tokens]);

    // Handle global cancel
    const handleGlobalCancel = useCallback(() => {
        setInteractionMode('IDLE');
    }, []);

    // Handle movement commit (local tracking only)
    const handleCommitMovement = useCallback((id: string, distance: number) => {
        setMovementHistory(prev => ({
            ...prev,
            [id]: (prev[id] || 0) + distance
        }));
    }, []);

    // Determine which modal states to use (player's own take priority over DM's)
    const effectiveInteractiveModalTokenId = interactiveModalTokenId || dmInteractiveModalTokenId;
    const effectiveShowCharSheet = showCharSheet || dmShowCharSheet;
    const effectiveSelectedTokenId = selectedTokenId || dmSelectedTokenId;
    const effectivePreviewTokenId = previewTokenId || dmPreviewTokenId;

    // Show waiting screen until we receive a valid map
    if (!mapAsset) {
        const statusMessage = hasReceivedData
            ? 'Waiting for DM to select map...'
            : (isConnected ? 'Waiting for DM to load map...' : 'Connecting to DM...');

        return (
            <div className="fixed inset-0 bg-slate-950 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4 animate-pulse">👁️</div>
                    <h1 className="text-2xl font-bold text-amber-400 mb-2">Player View</h1>
                    <p className="text-slate-400">{statusMessage}</p>
                    <div className="mt-4 text-xs text-slate-600">
                        Status: {isConnected ? '✅ Connected' : '❌ Not Connected'}
                        {hasReceivedData && ' • Received data, waiting for map...'}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-black text-slate-200 font-sans overflow-hidden">
            {/* Player Name Input Modal (first visit) */}
            {showNameInput && (
                <div className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center p-4">
                    <div className="bg-slate-900 border border-amber-500/50 rounded-xl p-6 max-w-sm w-full shadow-2xl">
                        <div className="text-center mb-4">
                            <div className="text-4xl mb-2">🎭</div>
                            <h2 className="text-xl font-bold text-amber-400">Tên Nhân Vật</h2>
                            <p className="text-sm text-slate-400 mt-1">Nhập tên để hiện khi roll dice</p>
                        </div>
                        <input
                            type="text"
                            value={playerName}
                            onChange={e => setPlayerName(e.target.value)}
                            placeholder="Tên nhân vật..."
                            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white text-center text-lg outline-none focus:border-amber-500 mb-4"
                            autoFocus
                            onKeyDown={e => {
                                if (e.key === 'Enter' && playerName.trim()) {
                                    localStorage.setItem('vtt_player_name', playerName.trim());
                                    setShowNameInput(false);
                                }
                            }}
                        />
                        <button
                            onClick={() => {
                                if (playerName.trim()) {
                                    localStorage.setItem('vtt_player_name', playerName.trim());
                                    setShowNameInput(false);
                                }
                            }}
                            disabled={!playerName.trim()}
                            className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg transition-colors disabled:opacity-40"
                        >
                            Vào Trận ⚔️
                        </button>
                    </div>
                </div>
            )}

            {/* Main Stage Container - Full interactive stage */}
            <div className="flex-1 flex flex-col relative min-w-0">
                <Stage
                    mapAsset={mapAsset}
                    tokens={tokens}
                    assets={assets}
                    gridConfig={gridConfig}
                    weatherType={weatherType}
                    weatherIntensity={weatherIntensity}
                    darkness={darkness}
                    mapOffset={mapOffset}
                    onMapOffsetChange={() => { }}
                    onDropAsset={() => { }}
                    onUpdateToken={() => { }}
                    onSelectToken={setSelectedTokenId}
                    selectedTokenId={effectiveSelectedTokenId}
                    interactionMode={interactionMode}
                    setInteractionMode={setInteractionMode}
                    onTargetToken={() => { }}
                    targetingRange={null}
                    floatingTexts={floatingTexts}
                    fogEnabled={false}
                    fogTool="reveal"
                    fogBrushSize={3}
                    movementHistory={movementHistory}
                    onCommitMovement={handleCommitMovement}
                    onCancelInteraction={handleGlobalCancel}
                    drawings={drawings}
                    onDrawingsChange={() => { }}
                    activeTool="select"
                    drawingColor="#ff0000"
                    drawingStroke={3}
                    drawingFill={false}
                    drawingFillOpacity={0.3}
                    templates={templates}
                    onTemplatesChange={() => { }}
                    activeTemplateType={null}
                    templateColor="#ff0000"
                    templateSize={15}
                    templateOpacity={0.4}
                    walls={walls}
                    onWallsChange={() => { }}
                    activeWallType={null}
                    lightSources={lightSources}
                    onLightSourcesChange={() => { }}
                    globalIllumination={globalIllumination}
                    onInteractObject={handleInteractObject}
                    onTokenInteract={(tokenId) => setInteractiveModalTokenId(tokenId)}
                    onTokenPreview={(tokenId) => setPreviewTokenId(tokenId)}
                    autoFitMap={isWebMode || isMobile}
                />

                {/* Dice Roller - Player can roll dice */}
                <DiceRoller playerName={playerName} />

                {/* Dice Roll Feed — shows other players' rolls */}
                {diceRollFeed.length > 0 && (
                    <div className="absolute top-2 left-2 sm:top-4 sm:left-4 z-40 flex flex-col gap-1.5 pointer-events-none max-w-[200px]">
                        {diceRollFeed.map(roll => {
                            const age = Date.now() - roll.timestamp;
                            const opacity = age > 6000 ? 0.3 : age > 4000 ? 0.6 : 1;
                            const isCrit = roll.result === roll.sides;
                            const isFail = roll.result === 1;
                            return (
                                <div
                                    key={roll.id}
                                    className="bg-slate-900/90 backdrop-blur-sm border border-slate-700/60 rounded-lg px-3 py-1.5 shadow-lg transition-opacity duration-500 animate-in slide-in-from-left-5"
                                    style={{ opacity }}
                                >
                                    <div className="flex items-center gap-2">
                                        <span className="text-amber-400 text-xs font-bold truncate max-w-[80px]">{roll.playerName}</span>
                                        <span className="text-slate-500 text-[10px]">D{roll.sides}</span>
                                        <span className={`text-sm font-black ml-auto ${
                                            isCrit ? 'text-green-400' : isFail ? 'text-red-400' : 'text-white'
                                        }`}>
                                            {roll.result}
                                            {isCrit && ' 🔥'}
                                            {isFail && ' 💀'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Combat Dice Tray - Shows DM's combat rolls in real-time (read-only) */}
                {combatSession && (
                    <DiceTrayModal
                        session={combatSession}
                        attackerName={tokens.find(t => t.id === combatSession.sourceId)?.name || 'Attacker'}
                        targetName={tokens.find(t => t.id === combatSession.targetId)?.name || 'Target'}
                        onClose={() => setCombatSession(null)}
                        onMinimize={() => setCombatSession({ ...combatSession, minimized: !combatSession.minimized })}
                        onRollAttack={() => {}} // Read-only for player
                        onRollDamage={() => {}} // Read-only for player
                        onApplyDamage={() => {}} // Read-only for player
                    />
                )}

                {/* Combat Turn Banner */}
                {combatList.length > 0 && (() => {
                    const activeTokenId = combatList[turnIndex % combatList.length];
                    const activeToken = tokens.find(t => t.id === activeTokenId);
                    if (!activeToken) return null;
                    return (
                        <div className="absolute top-16 left-1/2 -translate-x-1/2 bg-slate-900/95 border border-amber-500/60 rounded-lg px-6 py-2 shadow-2xl z-40 flex items-center gap-3 animate-pulse">
                            <span className="text-amber-400 text-lg">⚔️</span>
                            <span className="text-white text-sm font-bold">{activeToken.name}</span>
                            <span className="text-slate-400 text-xs">đang hành động</span>
                        </div>
                    );
                })()}

                {/* VFX Layer (for effects synced from DM) */}
                {/* VFX is already rendered inside Stage, no need to duplicate */}

                {/* ===== MODALS ===== */}

                {/* Interactive Object Modal */}
                {effectiveInteractiveModalTokenId && (() => {
                    const interactiveToken = tokens.find(t => t.id === effectiveInteractiveModalTokenId);
                    if (!interactiveToken) return null;
                    return (
                        <InteractiveModal
                            token={interactiveToken}
                            onClose={() => {
                                setInteractiveModalTokenId(null);
                                // Don't clear DM's modal state - let DM control that
                            }}
                            onClaim={handleClaimReward}
                        />
                    );
                })()}

                {/* Character/Monster Sheet - Player CAN view character sheets */}
                {effectiveShowCharSheet && effectiveSelectedTokenId && (() => {
                    const token = tokens.find(t => t.id === effectiveSelectedTokenId);
                    if (!token || token.actorType === 'interactive') return null;

                    const asset = assets.find(a => a.id === token.assetId);

                    return token.actorType === 'monster' ? (
                        <MonsterSheet
                            token={token}
                            assetUrl={asset?.url}
                            onClose={() => setShowCharSheet(false)}
                            onUpdate={() => { }} // Players can't edit stat blocks
                        />
                    ) : (
                        <CharacterSheet
                            token={token}
                            assetUrl={asset?.url}
                            onClose={() => setShowCharSheet(false)}
                            onUpdate={() => { }} // Players can't edit (DM controls)
                        />
                    );
                })()}

                {/* Token Preview Modal */}
                {effectivePreviewTokenId && (() => {
                    const token = tokens.find(t => t.id === effectivePreviewTokenId);
                    if (!token) return null;

                    const asset = assets.find(a => a.id === token.assetId);
                    if (!asset) return null;

                    return (
                        <TokenPreviewModal
                            token={token}
                            imageUrl={asset.url}
                            onClose={() => setPreviewTokenId(null)}
                        />
                    );
                })()}
            </div>

            {/* Player View Indicator + Controls — compact on mobile */}
            <div className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-slate-900/90 border border-amber-500/50 rounded-lg px-2 py-1.5 sm:px-4 sm:py-2 shadow-xl z-50">
                <div className="text-amber-400 text-[10px] sm:text-sm font-bold uppercase tracking-wider flex items-center gap-1">
                    <span>👁️</span>
                    <span className="hidden sm:inline">Player View</span>
                    <span className="sm:hidden">{playerName}</span>
                </div>
                <div className="text-slate-400 text-[9px] sm:text-xs mt-0.5">
                    {isConnected ? '✅' : '❌'} {isWebMode ? 'Online' : 'Local'}
                </div>

                {/* Quick Actions */}
                {effectiveSelectedTokenId && (() => {
                    const token = tokens.find(t => t.id === effectiveSelectedTokenId);
                    if (!token || token.actorType === 'interactive') return null;
                    return (
                        <div className="mt-1 sm:mt-2 border-t border-slate-700 pt-1 sm:pt-2 flex flex-col gap-1">
                            <button
                                onClick={() => setShowCharSheet(true)}
                                className="text-[10px] sm:text-xs bg-blue-600/80 hover:bg-blue-500 px-2 sm:px-3 py-1 rounded text-white transition-colors"
                            >
                                {token.actorType === 'monster' ? '📊 Stats' : '📋 Sheet'}
                            </button>
                        </div>
                    );
                })()}
            </div>
        </div>
    );
}
