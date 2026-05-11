
import { useState, useEffect, useRef, useCallback } from 'react';
import { ResourceDock } from './components/ResourceDock';
import { Stage, InteractionMode } from './components/Stage';
import { RightSidebar } from './components/RightSidebar';
import { DiceRoller } from './components/DiceRoller';
import { CombatManager } from './components/CombatManager';
import { CharacterSheet } from './components/CharacterSheet';
import { MonsterSheet } from './components/MonsterSheet';
import { InteractiveModal } from './components/InteractiveModal';
import { TokenPreviewModal } from './components/TokenPreviewModal';
import { DiceTrayModal } from './components/DiceTrayModal';
import { CharacterCreatorModal } from './components/CharacterCreatorModal';
import { BestiaryModal } from './components/BestiaryModal';
import MainMenu from './components/MainMenu';
import { SpellAnimationType } from './components/SpellAnimation';
import { DrawingToolbar } from './components/DrawingToolbar';
import { TemplateTools } from './components/TemplateTools';
import { WallTools } from './components/WallTools';
import { PlayerView } from './PlayerView';

import { Asset, Token, GridConfig, AudioChannel, PlayingTrack, WeatherType, InventoryItem, CombatSession, SpellVFXMapping, Drawing, DrawingTool, Template, TemplateType, Wall, WallType, LightSource } from './types';
import { CombatLogEntry } from './components/CombatLog';
import { Save, Download, Upload, Trash2, HardDrive, Home } from 'lucide-react';
import { usePersistence } from './hooks/usePersistence';
import { useSceneManager } from './hooks/useSceneManager';
import { useMapSaveLoad, SavedMapData } from './hooks/useMapSaveLoad';
import { useVFX } from './hooks/useVFX';
import { useSoundEffects } from './hooks/useSoundEffects';
import { getMonsterTokenUrl } from './utils/assetUtils';

import * as DB from './utils/storage';
import * as RPG from './utils/rpgSystem';
import * as Combat from './utils/combatResolver';

const DEFAULT_GRID: GridConfig = { size: 50, opacity: 0.3, color: '#ffffff', showCoordinates: true, gridType: 'square' };
const DEFAULT_CHANNELS: AudioChannel[] = [
    { id: 'music', tracks: [] },
    { id: 'ambience', tracks: [] },
    { id: 'sfx', tracks: [] },
];

// === VFX AUTO-LOADER: Convention over Configuration ===
// Helper: Normalize spell/action name to snake_case filename
const normalizeToFilename = (name: string): string => {
    return name
        .toLowerCase()
        .replace(/\s*\(.*?\)\s*/g, '')      // Remove parenthetical content like "(Lvl 3)"
        .replace(/['']/g, '')                // Remove apostrophes (Melf's -> Melfs)
        .replace(/[^a-z0-9\s]/g, '')         // Remove special characters
        .trim()
        .replace(/\s+/g, '_');               // Replace spaces with underscores
};

// Auto-load all VFX files from ./assets/VFX/ using Vite's glob import
const vfxModules = import.meta.glob('./assets/VFX/*.webm', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

// Build VFX map: filename (without extension) -> URL
const buildVFXMap = (): Record<string, string> => {
    const map: Record<string, string> = {};
    for (const path in vfxModules) {
        // Extract filename without extension from path like "./assets/VFX/fireball.webm"
        const filename = path.split('/').pop()?.replace(/\.webm$/i, '') || '';
        if (filename) {
            map[filename.toLowerCase()] = vfxModules[path];
        }
    }
    return map;
};

const AUTO_VFX_MAP = buildVFXMap();
console.log('[VFX Auto-Loader] Loaded VFX files:', Object.keys(AUTO_VFX_MAP));

interface FloatingText {
    id: string;
    x: number;
    y: number;
    text: string;
    color: string;
}

export default function App() {
    // Detect window mode from URL params or web player flag
    const urlParams = new URLSearchParams(window.location.search);
    const isWebPlayerView = !!(window as any).__WEB_PLAYER_VIEW__;
    const mode = isWebPlayerView ? 'player' : (urlParams.get('mode') || 'dm');

    // If Player mode, render PlayerView only
    if (mode === 'player') {
        return <PlayerView />;
    }

    // DM mode - continue with full UI
    // --- STATE ---
    const [assets, setAssets] = useState<Asset[]>([]);
    const [tokens, setTokens] = useState<Token[]>([]);
    const [mapAssetId, setMapAssetId] = useState<string | null>(null);
    const [gridConfig, setGridConfig] = useState<GridConfig>(DEFAULT_GRID);
    const [weather, setWeather] = useState<{ type: WeatherType, intensity: number }>({ type: 'none', intensity: 50 });
    const [darkness, setDarkness] = useState(0);
    const [audioChannels, setAudioChannels] = useState<AudioChannel[]>(DEFAULT_CHANNELS);
    const [partyInventory, setPartyInventory] = useState<InventoryItem[]>([]);
    const [spellVFXMappings, setSpellVFXMappings] = useState<SpellVFXMapping[]>([]);
    const [mapOffset, setMapOffset] = useState<{ x: number, y: number }>({ x: 0, y: 0 });

    // DRAWING SYSTEM STATE
    const [drawings, setDrawings] = useState<Drawing[]>([]);
    const [activeTool, setActiveTool] = useState<DrawingTool>('select');
    const [drawingColor, setDrawingColor] = useState('#ff0000');
    const [drawingStroke, setDrawingStroke] = useState(3);
    const [drawingFill, setDrawingFill] = useState(false);
    const [drawingFillOpacity, setDrawingFillOpacity] = useState(0.3);
    const [showDrawingTools] = useState(false);

    // AOE TEMPLATE SYSTEM STATE
    const [templates, setTemplates] = useState<Template[]>([]);
    const [activeTemplateType, setActiveTemplateType] = useState<TemplateType | null>(null);
    const [templateColor, setTemplateColor] = useState('#ff0000');
    const [templateSize, setTemplateSize] = useState(15); // feet
    const [templateOpacity, setTemplateOpacity] = useState(0.4);
    const [showTemplateTools] = useState(false);



    // LIGHTING & VISION SYSTEM STATE
    const [walls, setWalls] = useState<Wall[]>([]);
    const [activeWallType, setActiveWallType] = useState<WallType | null>(null);
    const [showWallTools] = useState(false);
    const [lightSources, setLightSources] = useState<LightSource[]>([]);
    const [globalIllumination,] = useState(0.0); // 0 = bright, 1 = dark - DEFAULT BRIGHT LIKE FOUNDRY

    const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
    const [centerSignalId, setCenterSignalId] = useState<string | null>(null);
    const [combatList, setCombatList] = useState<string[]>([]);
    const [turnIndex, setTurnIndex] = useState(0);
    const [showCharSheet, setShowCharSheet] = useState(false);
    const [showSystemMenu, setShowSystemMenu] = useState(false);

    // GLOBAL INTERACTION MODE
    const [interactionMode, setInteractionMode] = useState<InteractionMode>('IDLE');

    // MOVEMENT & COMBAT LOGIC
    const [movementHistory, setMovementHistory] = useState<Record<string, number>>({});

    // FOG OF WAR STATE
    const [fogEnabled, setFogEnabled] = useState(false);
    const [fogEditMode, setFogEditMode] = useState(false);
    const [fogTool, setFogTool] = useState<'reveal' | 'hide'>('reveal');
    const [fogBrushSize, setFogBrushSize] = useState(3);

    // COMBAT & EFFECTS STATE
    const [targetingAction, setTargetingAction] = useState<RPG.CombatAction | null>(null);
    const [hoveredRange, setHoveredRange] = useState<number | null>(null);
    const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);

    const [combatSession, setCombatSession] = useState<CombatSession | null>(null);

    // COMBAT LOG STATE
    const [combatLog, setCombatLog] = useState<CombatLogEntry[]>([]);

    // SPELL ANIMATION STATE
    interface ActiveAnimation {
        type: SpellAnimationType;
        color: string;
        from: { x: number; y: number };
        to: { x: number; y: number };
        onComplete: () => void;
        aoeSize?: number;
    }
    const [activeSpellAnimation, setActiveSpellAnimation] = useState<ActiveAnimation | null>(null);

    // DROP & CREATION STATE
    const [pendingDrop, setPendingDrop] = useState<{ assetId: string, x: number, y: number, category: string } | null>(null);
    const [showCharacterCreator, setShowCharacterCreator] = useState(false);
    const [interactiveModalTokenId, setInteractiveModalTokenId] = useState<string | null>(null);
    const [showBestiaryModal, setShowBestiaryModal] = useState(false);
    const [previewTokenId, setPreviewTokenId] = useState<string | null>(null); // Token preview on hold

    // PLAYER VIEW SHARE STATE
    const [showPlayerViewShare, setShowPlayerViewShare] = useState(false);
    const [playerViewUrl, setPlayerViewUrl] = useState<string | null>(null);
    const [playerViewPublicUrl, setPlayerViewPublicUrl] = useState<string | null>(null);
    const [playerViewTunnelLoading, setPlayerViewTunnelLoading] = useState(false);
    const [playerViewCopied, setPlayerViewCopied] = useState(false);

    // Player dice roll notifications (from web/IPC)
    const [playerDiceRolls, setPlayerDiceRolls] = useState<Array<{
        id: string; playerName: string; sides: number; result: number; timestamp: number;
    }>>([]);

    // MAP SAVE/LOAD STATE
    const [showMainMenu, setShowMainMenu] = useState(true);
    const [currentMapId, setCurrentMapId] = useState<string | null>(null);
    const [currentMapName, setCurrentMapName] = useState<string>('Untitled Map');

    const importInputRef = useRef<HTMLInputElement>(null);

    const { status, exportCampaign, importCampaign, resetCampaign } = usePersistence(
        { assets, tokens, gridConfig, weather, audioChannels, mapAssetId, drawings, templates, walls, lightSources },
        { setAssets, setTokens, setGridConfig, setWeather, setAudioChannels, setMapAssetId, setDrawings, setTemplates, setWalls, setLightSources }
    );

    const { scenes, saveSnapshot, activateScene, deleteScene, loading: sceneLoading } = useSceneManager({
        tokens, gridConfig, mapAssetId, weather, drawings, templates, walls, lightSources,
        setTokens, setGridConfig, setMapAssetId, setWeather, setDrawings, setTemplates, setWalls, setLightSources
    });

    // VFX VIDEO EFFECTS HOOK
    const { activeEffects: vfxEffects, playVFX, clearEffect: clearVFX } = useVFX();

    // SOUND EFFECTS HOOK
    const { playSpellSound } = useSoundEffects();

    // MAP SAVE/LOAD HOOK
    const { saveMap } = useMapSaveLoad();

    // Auto-save current map whenever state changes (DEBOUNCED)
    const autoSaveTimer = useRef<number | undefined>(undefined);
    useEffect(() => {
        if (!currentMapId || showMainMenu) return; // Don't save if on main menu

        // Debounce auto-save to avoid excessive localStorage writes during rapid interactions
        if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
        autoSaveTimer.current = window.setTimeout(() => {
            const mapData = {
                id: currentMapId,
                name: currentMapName,
                background: mapAssetId,
                tokens: tokens.filter(t => t.onBoard), // Only save tokens on board
                walls,
                lightSources,
                fogOfWar: { enabled: fogEnabled }, // Can expand with actual fog data
                combatState: {
                    combatList,
                    turnIndex,
                    movementHistory
                },
                gridSettings: {
                    cellSize: gridConfig.size,
                    opacity: gridConfig.opacity,
                    color: gridConfig.color,
                    type: gridConfig.gridType
                },
                weatherSettings: weather
            };
            saveMap(mapData);
        }, 1000); // 1s debounce

        return () => { if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current); };
    }, [tokens, walls, lightSources, fogEnabled, combatList, turnIndex, weather, gridConfig, mapAssetId, currentMapId, currentMapName, showMainMenu, saveMap]);

    // Persist spell VFX mappings to localStorage
    useEffect(() => {
        const saved = localStorage.getItem('spellVFXMappings');
        if (saved) {
            try {
                setSpellVFXMappings(JSON.parse(saved));
            } catch (e) {
                console.error('Failed to parse spellVFXMappings from localStorage', e);
            }
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('spellVFXMappings', JSON.stringify(spellVFXMappings));
    }, [spellVFXMappings]);

    // Listen for player dice rolls via IPC
    useEffect(() => {
        const api = (window as any).electronAPI;
        if (!api?.onPlayerDiceRoll) return;
        api.onPlayerDiceRoll((roll: any) => {
            setPlayerDiceRolls(prev => [{
                id: roll.id || `roll_${Date.now()}`,
                playerName: roll.playerName || 'Player',
                sides: roll.sides,
                result: roll.result,
                timestamp: roll.timestamp || Date.now()
            }, ...prev].slice(0, 10));
        });
    }, []);

    // Auto-clear old dice roll notifications
    useEffect(() => {
        if (playerDiceRolls.length === 0) return;
        const timer = setInterval(() => {
            setPlayerDiceRolls(prev => prev.filter(r => Date.now() - r.timestamp < 8000));
        }, 2000);
        return () => clearInterval(timer);
    }, [playerDiceRolls.length > 0]);

    // IPC: Broadcast state changes to Player window (DM mode only)
    // PERFORMANCE: Cache base64 conversion per mapAssetId to avoid re-converting on every state tick
    const mapBase64Cache = useRef<{ mapAssetId: string | null; base64Url: string | null }>({ mapAssetId: null, base64Url: null });
    const ipcBroadcastTimer = useRef<number | undefined>(undefined);
    const [mapBase64Ready, setMapBase64Ready] = useState(0);
    const assetBase64Cache = useRef<Map<string, string>>(new Map());

    // Pre-convert map to base64 when mapAssetId changes (only once per map)
    useEffect(() => {
        if (mode !== 'dm') return;
        const currentMapAsset = mapAssetId ? assets.find(a => a.id === mapAssetId) || null : null;

        // If mapAssetId hasn't changed, skip
        if (mapBase64Cache.current.mapAssetId === mapAssetId) return;

        if (!currentMapAsset || !currentMapAsset.url.startsWith('blob:')) {
            // Not a blob URL (or no map) - cache the raw URL
            mapBase64Cache.current = { mapAssetId, base64Url: currentMapAsset?.url || null };
            return;
        }

        // Convert blob → base64 (original quality, no resize/compress)
        // Map loads in background on web client so large files won't block UI
        const convertMap = async () => {
            try {
                console.log('[DM] Converting map to base64 (original quality)...');
                const response = await fetch(currentMapAsset.url);
                const blob = await response.blob();
                const reader = new FileReader();
                const base64 = await new Promise<string>((resolve) => {
                    reader.onloadend = () => resolve(reader.result as string);
                    reader.readAsDataURL(blob);
                });
                mapBase64Cache.current = { mapAssetId, base64Url: base64 };
                console.log('[DM] ✅ Map cached as base64 (' + (base64.length / 1024 / 1024).toFixed(1) + 'MB)');
                setMapBase64Ready(v => v + 1);
            } catch (e) {
                console.error('[DM] Failed to convert map:', e);
                mapBase64Cache.current = { mapAssetId, base64Url: currentMapAsset.url };
                setMapBase64Ready(v => v + 1);
            }
        };
        convertMap();
    }, [mapAssetId, assets, mode]);

    // Convert on-board token asset URLs to base64 for web sharing
    // Must convert ALL non-http/data URLs (blob:, /assets/..., file://) since browsers can't access them
    useEffect(() => {
        if (mode !== 'dm') return;
        const neededIds = new Set<string>();
        tokens.filter(t => t.onBoard).forEach(t => { if (t.assetId) neededIds.add(t.assetId); });
        // Also cache audio assets for web playback
        audioChannels.forEach(ch => {
            ch.tracks.forEach(t => { if (t.assetId) neededIds.add(t.assetId); });
        });
        neededIds.forEach(async (assetId) => {
            if (assetBase64Cache.current.has(assetId)) return;
            const asset = assets.find(a => a.id === assetId);
            if (!asset || !asset.url) return;
            // Skip if already base64 or http URL
            if (asset.url.startsWith('data:') || asset.url.startsWith('http://') || asset.url.startsWith('https://')) {
                assetBase64Cache.current.set(assetId, asset.url);
                return;
            }
            // Convert blob: and local paths (/assets/...) to base64
            try {
                const resp = await fetch(asset.url);
                const blob = await resp.blob();
                const reader = new FileReader();
                const b64 = await new Promise<string>((resolve) => {
                    reader.onloadend = () => resolve(reader.result as string);
                    reader.readAsDataURL(blob);
                });
                assetBase64Cache.current.set(assetId, b64);
                console.log(`[DM] ✅ Asset cached: ${asset.name} (${(b64.length / 1024).toFixed(0)}KB)`);
            } catch (e) { console.error(`[DM] Failed to cache asset ${assetId}:`, e); }
        });
    }, [tokens, assets, mode, audioChannels]);

    // Debounced IPC broadcast - batches rapid state changes
    const broadcastToPlayer = useCallback(() => {
        if (typeof window === 'undefined' || !(window as any).electronAPI || mode !== 'dm') return;
        const electronAPI = (window as any).electronAPI;

        const currentMapAsset = mapAssetId ? assets.find(a => a.id === mapAssetId) || null : null;

        // Use cached base64 URL if available, otherwise use raw URL
        let mapAssetForBroadcast = currentMapAsset;
        if (currentMapAsset && mapBase64Cache.current.mapAssetId === mapAssetId && mapBase64Cache.current.base64Url) {
            mapAssetForBroadcast = { ...currentMapAsset, url: mapBase64Cache.current.base64Url };
        }

        // Build token asset images map for web clients
        const tokenAssetImages: Record<string, string> = {};
        tokens.filter(t => t.onBoard !== false && t.assetId).forEach(t => {
            const cached = assetBase64Cache.current.get(t.assetId);
            if (cached) tokenAssetImages[t.assetId] = cached;
        });

        // Build audio asset base64 for web clients
        audioChannels.forEach(ch => {
            ch.tracks.filter(t => t.playing && t.assetId).forEach(t => {
                const cached = assetBase64Cache.current.get(t.assetId);
                if (cached) tokenAssetImages[t.assetId] = cached;
            });
        });

        const stateData = {
            mapAsset: mapAssetForBroadcast,
            tokens: tokens.filter(t => t.onBoard !== false),
            allPlayerTokens: tokens.filter(t => t.actorType === 'player'),
            assets,
            gridConfig,
            weatherType: weather.type,
            weatherIntensity: weather.intensity,
            darkness,
            drawings,
            templates,
            walls,
            lightSources,
            vfxEffects,
            mapOffset,
            interactiveModalTokenId,
            selectedTokenId,
            previewTokenId,
            tokenAssetImages,
            audioChannels,
            // Combat state for player view
            combatSession,
            floatingTexts,
            combatLog,
            combatList,
            turnIndex,
        };

        electronAPI.sendStateUpdate(stateData);
    }, [mode, tokens, mapAssetId, assets, gridConfig, weather, darkness, drawings, templates, walls, lightSources, vfxEffects, mapOffset, interactiveModalTokenId, selectedTokenId, previewTokenId, mapBase64Ready, combatSession, floatingTexts, combatLog, combatList, turnIndex, audioChannels]);

    useEffect(() => {
        if (mode !== 'dm') return;
        // Debounce IPC broadcasts to 100ms to batch rapid state changes
        if (ipcBroadcastTimer.current) clearTimeout(ipcBroadcastTimer.current);
        ipcBroadcastTimer.current = window.setTimeout(broadcastToPlayer, 100);
        return () => { if (ipcBroadcastTimer.current) clearTimeout(ipcBroadcastTimer.current); };
    }, [broadcastToPlayer, mode]);

    // --- HOTKEYS ---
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
                setTargetingAction(null);
                setCombatSession(null);
            }

            // Delete/Backspace - Unload selected token
            if ((key === 'delete' || key === 'backspace') && selectedTokenId) {
                e.preventDefault();
                handleUnloadToken(selectedTokenId);
            }

            // M - Enter movement mode for selected token
            if (key === 'm' && !e.ctrlKey && !e.metaKey && selectedTokenId) {
                e.preventDefault();
                setInteractionMode('MOVEMENT_PLANNING');
            }

            // A - Show action menu / enter targeting mode
            if (key === 'a' && !e.ctrlKey && !e.metaKey && selectedTokenId) {
                e.preventDefault();
                // If we have a targeting action, enter targeting
                if (targetingAction) {
                    setInteractionMode('TARGETING');
                }
            }

            // R - Quick roll d20 via dice tray
            if (key === 'r' && !e.ctrlKey && !e.metaKey) {
                e.preventDefault();
                window.dispatchEvent(new Event('quickRollD20'));
            }

            // Space - Toggle preview for selected token
            if (key === ' ' && selectedTokenId) {
                e.preventDefault();

                // Toggle preview - if showing, hide it; if hidden, show it
                if (previewTokenId === selectedTokenId) {
                    console.log('[App] Space pressed - hiding preview');
                    setPreviewTokenId(null);
                } else if (!previewTokenId) {
                    console.log('[App] Space pressed - showing preview for:', selectedTokenId);
                    setPreviewTokenId(selectedTokenId);
                }
            }

            // Space - Next turn in initiative
            if (key === ' ') {
                e.preventDefault();
                if (combatList.length > 0) {
                    const nextIndex = (turnIndex + 1) % combatList.length;
                    handleTurnChange(nextIndex);
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedTokenId, tokens, interactionMode, targetingAction, combatList, turnIndex, gridConfig]);

    // --- ACTIONS ---
    // --- BESTIARY SPAWN ---
    const handleSpawnMonster = (monsterTemplate: Partial<Token>) => {
        // Get viewport center position
        const viewportCenterX = window.innerWidth / 2;
        const viewportCenterY = window.innerHeight / 2;

        // Convert to world coordinates (approximate - you may need actual viewport ref)
        const worldX = viewportCenterX / 50; // Assuming gridSize 50
        const worldY = viewportCenterY / 50;

        // Use variant URL if provided (from BestiaryModal), otherwise get default
        const tokenUrl = monsterTemplate.assetId || getMonsterTokenUrl(monsterTemplate.name || 'unknown');
        let assetId = assets.find(a => a.url === tokenUrl)?.id;

        // If asset doesn't exist, create it
        if (!assetId) {
            const newAsset: Asset = {
                id: crypto.randomUUID(),
                name: monsterTemplate.name || 'Monster',
                category: 'token',
                type: 'image',
                url: tokenUrl
            };
            setAssets([...assets, newAsset]);
            assetId = newAsset.id;
        }

        // Create new token from monster template
        const newToken: Token = {
            ...monsterTemplate as Token,
            id: crypto.randomUUID(),
            assetId: assetId,
            x: Math.floor(worldX),
            y: Math.floor(worldY),
            onBoard: true,
            conditions: [],
            notes: '',
            inventory: monsterTemplate.inventory || []
        };

        setTokens([...tokens, newToken]);
        setSelectedTokenId(newToken.id);
        setShowBestiaryModal(false);
        console.log('[Bestiary] Spawned:', newToken.name, 'at', newToken.x, newToken.y, 'with image:', tokenUrl);
    };

    const handleTokenUpdate = (updatedToken: Token) => {
        setTokens(prev => {
            const oldToken = prev.find(t => t.id === updatedToken.id);

            // CHECK FOR MONSTER DEATH & XP AWARD
            if (oldToken && oldToken.hp.current > 0 && updatedToken.hp.current <= 0 && updatedToken.actorType === 'monster') {
                const cr = updatedToken.challengeRating;
                // Only award if CR is defined
                if (cr !== undefined) {
                    const xpReward = RPG.getXPForCR(cr);

                    if (xpReward > 0) {
                        // Find all living players to share XP
                        // Note: We use 'prev' here to get current players state
                        const livingPlayers = prev.filter(t => t.actorType === 'player' && t.hp.current > 0);

                        if (livingPlayers.length > 0) {
                            const xpShare = Math.floor(xpReward / livingPlayers.length);

                            // Log to combat log
                            const logId = crypto.randomUUID();
                            const logEntry: CombatLogEntry = {
                                id: logId,
                                timestamp: Date.now(),
                                type: 'info',
                                actor: 'System',
                                message: `Party gains ${xpReward} XP from defeating ${updatedToken.name} (${xpShare} XP each).`
                            };
                            setCombatLog(currentLog => [...currentLog, logEntry]);

                            // Return new tokens array with updated players AND updated monster
                            return prev.map(t => {
                                // If this is the monster being updated
                                if (t.id === updatedToken.id) return updatedToken;

                                // If this is a living player, give XP
                                if (t.actorType === 'player' && t.hp.current > 0) {
                                    const newPlayer = RPG.gainXP(t, xpShare);

                                    // Visual Feedback
                                    addFloatingText(t.x, t.y, `+${xpShare} XP`, '#fbbf24'); // Gold

                                    // Level Up Check
                                    if ((newPlayer.level || 1) > (t.level || 1)) {
                                        setTimeout(() => {
                                            addFloatingText(t.x, t.y - 1, `⭐ LEVEL ${newPlayer.level}!`, '#22c55e');
                                            playSpellSound('divine_smite', 0.5); // Use existing sound as placeholder
                                        }, 1500); // Show after XP text

                                        // Log Level Up
                                        setCombatLog(current => [...current, {
                                            id: crypto.randomUUID(),
                                            timestamp: Date.now(),
                                            type: 'info',
                                            actor: t.name,
                                            message: `reached Level ${newPlayer.level}!`
                                        }]);
                                    }

                                    return newPlayer;
                                }

                                return t;
                            });
                        }
                    }
                }
            }

            // Standard update if no XP event
            return prev.map(t => t.id === updatedToken.id ? updatedToken : t);
        });
    };

    const handleUnloadToken = (id: string) => {
        // Soft Delete: Remove from board, keep in roster
        setTokens(prev => prev.map(t => t.id === id ? { ...t, onBoard: false } : t));
        if (selectedTokenId === id) setSelectedTokenId(null);
    };

    const handlePermanentDeleteToken = (id: string) => {
        setTokens(prev => prev.filter(t => t.id !== id));
        if (selectedTokenId === id) setSelectedTokenId(null);
    };

    const handleRestoreToken = (id: string, x: number, y: number) => {
        setTokens(prev => prev.map(t => t.id === id ? { ...t, onBoard: true, x, y } : t));
    };

    const handleTurnChange = (newIndex: number) => {
        setTurnIndex(newIndex);
        // Reset movement for the token that is about to start their turn
        if (combatList[newIndex]) {
            const activeId = combatList[newIndex];
            setMovementHistory(prev => ({
                ...prev,
                [activeId]: 0 // Reset usage
            }));
        }
    };

    const handleCommitMovement = (id: string, distance: number) => {
        setMovementHistory(prev => ({
            ...prev,
            [id]: (prev[id] || 0) + distance
        }));
    };

    const handleInteractObject = (tokenId: string) => {
        const obj = tokens.find(t => t.id === tokenId);
        if (!obj) return;

        // Portal: directly activate the linked scene
        if (obj.interactiveIcon === 'portal' && obj.linkedSceneId) {
            const scene = scenes.find(s => s.id === obj.linkedSceneId);
            if (scene) {
                activateScene(obj.linkedSceneId);
            } else {
                alert('Scene liên kết không còn tồn tại! Hãy kiểm tra lại cài đặt Cổng.');
            }
            return;
        }

        // Normal interactive object: show modal
        setInteractiveModalTokenId(tokenId);
    };

    const handleClaimReward = () => {
        if (!interactiveModalTokenId) return;
        const obj = tokens.find(t => t.id === interactiveModalTokenId);
        if (obj && obj.rewards && obj.rewards.length > 0) {
            handleTokenUpdate({ ...obj, isRewardClaimed: true, rewards: [] }); // Clear items from chest

            // Move items to Party Inventory
            const newItems = obj.rewards.map(r => ({
                ...r,
                id: crypto.randomUUID() // Re-ID to avoid conflicts
            }));

            setPartyInventory(prev => [...prev, ...newItems]);
            setInteractiveModalTokenId(null);
        }
    };

    const handleDistributeItem = (itemId: string, targetTokenId: string) => {
        const item = partyInventory.find(i => i.id === itemId);
        const target = tokens.find(t => t.id === targetTokenId);
        if (item && target) {
            setPartyInventory(prev => prev.filter(i => i.id !== itemId));
            handleTokenUpdate({ ...target, inventory: [...target.inventory, item] });
        }
    };

    const handlePartyItemUpdate = (updatedItem: InventoryItem) => {
        setPartyInventory(prev => prev.map(i => i.id === updatedItem.id ? updatedItem : i));
    };

    const handleDeletePartyItem = (itemId: string) => {
        setPartyInventory(prev => prev.filter(i => i.id !== itemId));
    };

    // --- COMBAT HANDLERS ---
    const handleGlobalCancel = () => {
        setInteractionMode('IDLE');
        setTargetingAction(null);
        setPendingDrop(null);
        if (fogEditMode) setFogEditMode(false);
    };

    const handleActionSelect = (action: RPG.CombatAction) => {
        // Toggle logic
        if (targetingAction?.id === action.id && interactionMode === 'TARGETING') {
            handleGlobalCancel();
        } else if (selectedTokenId) {
            setTargetingAction(action);
            setInteractionMode('TARGETING');
        }
    };

    const handleTargetToken = (targetId: string) => {
        if (!targetingAction || !selectedTokenId) return;
        const attacker = tokens.find(t => t.id === selectedTokenId);
        const target = tokens.find(t => t.id === targetId);
        if (!attacker || !target) return;

        // 1. Validate Range
        const rangeCheck = Combat.validateActionRange(attacker, target, targetingAction);

        // 2. Create session using combat resolver
        const session = Combat.createCombatSession(attacker, target, targetingAction, rangeCheck);

        // 3. If out of range, show cancelled session
        if (!rangeCheck.valid) {
            setCombatSession(session);
            setTargetingAction(null);
            setInteractionMode('IDLE');
            return;
        }

        // 4. Determine action type and handle accordingly
        const actionType = Combat.getActionType(targetingAction);

        // === VFX AUTO-TRIGGER (Convention over Configuration) ===
        // Immediately play VFX when target is selected (if VFX file exists)
        const normalizedActionName = normalizeToFilename(targetingAction.name);
        const autoVfxUrl = AUTO_VFX_MAP[normalizedActionName];
        if (autoVfxUrl) {
            console.log('[VFX] Auto-trigger:', targetingAction.name, '->', normalizedActionName);
            playVFX(target.x, target.y, autoVfxUrl, { scale: 2 });
        }

        // === SOUND EFFECT AUTO-TRIGGER ===
        // Play spell/action sound effect
        playSpellSound(targetingAction.name, 0.6);


        if (actionType === 'save' && targetingAction.saveAbility && targetingAction.saveDC) {
            // Save-based action: Roll target's saving throw with animation
            const saveResult = Combat.rollSavingThrow(
                target,
                targetingAction.saveAbility,
                targetingAction.saveDC
            );
            const updatedSession = Combat.processSavingThrow(session, saveResult);

            // Start with rolling phase to show animation
            setCombatSession({ ...updatedSession, phase: 'rolling-save' });

            // After animation, show result
            setTimeout(() => {
                setCombatSession(prev => prev ? { ...prev, phase: 'result-save' } : null);
            }, 1000);
        } else if (actionType === 'attack') {
            // Attack-based action: Don't roll yet - wait for user to click "Roll to Hit"
            // Store toHitBonus in session for later use
            setCombatSession({
                ...session,
                phase: 'init-attack',
                attackRoll: {
                    total: 0,
                    base: 0,
                    mod: targetingAction.toHitBonus,
                    isCrit: false,
                    isCritFail: false
                }
            });
        } else {
            // Utility/Heal - just create session
            setCombatSession(session);
        }

        setTargetingAction(null);
        setInteractionMode('IDLE');
    };

    const handleRollAttack = () => {
        if (!combatSession) return;

        // Get toHitBonus from stored attackRoll.mod
        const toHitBonus = combatSession.attackRoll?.mod || 0;

        // Show rolling animation first
        setCombatSession({ ...combatSession, phase: 'rolling-attack' });

        // Actually roll the dice after animation starts
        setTimeout(() => {
            // Roll the d20 NOW
            const hitRoll = RPG.parseAndRoll(`1d20 + ${toHitBonus}`);

            // Process the attack roll result
            const updatedSession = Combat.processAttackRoll(combatSession, hitRoll, toHitBonus);

            // Determine hit result
            const hitResult = Combat.checkHitOrMiss(
                updatedSession.attackRoll!,
                combatSession.targetAC || 10
            );

            setCombatSession(prev => prev ? { ...updatedSession, phase: 'result-attack', hitResult } : null);
        }, 1000);
    };



    const handleRollDamage = () => {
        if (!combatSession) return;
        const attacker = tokens.find(t => t.id === combatSession.sourceId);
        const target = tokens.find(t => t.id === combatSession.targetId);
        const activeAction = attacker ? RPG.getCombatActions(attacker).find(a => a.name === combatSession.actionName) : null;

        if (!activeAction || !target) return;

        const dmgRoll = RPG.parseAndRoll(`${activeAction.damageDice} + ${activeAction.damageBonus}`);

        // Use combat resolver to calculate damage with modifiers
        const updatedSession = Combat.processDamageRoll(
            combatSession,
            dmgRoll,
            activeAction.damageType,
            target.damageModifiers
        );

        // Fill in formula
        if (updatedSession.damageRoll) {
            updatedSession.damageRoll.formula = `${activeAction.damageDice}+${activeAction.damageBonus}`;
        }

        setCombatSession({ ...updatedSession, phase: 'rolling-damage' });
        setTimeout(() => {
            setCombatSession(prev => prev ? { ...prev, phase: 'result-damage' } : null);
        }, 1000);
    };

    const handleApplyDamage = () => {
        if (!combatSession) return;
        const attacker = tokens.find(t => t.id === combatSession.sourceId);
        const target = tokens.find(t => t.id === combatSession.targetId);
        if (!target) return;

        // Store session data before closing modal
        const sessionData = { ...combatSession };

        // Actual damage application function
        const applyDamageNow = () => {
            let updatedTarget = tokens.find(t => t.id === sessionData.targetId);
            if (!updatedTarget) return;

            // Apply damage
            if (Combat.shouldApplyDamage(sessionData) && sessionData.damageRoll) {
                const finalDmg = sessionData.damageRoll.finalDamage;
                updatedTarget = { ...updatedTarget, hp: { ...updatedTarget.hp, current: Math.max(0, updatedTarget.hp.current - finalDmg) } };

                // Show damage with modifier indicator
                let dmgText = `-${finalDmg}`;
                if (sessionData.damageRoll.modifier === 'resistance') dmgText += ' (Kháng)';
                if (sessionData.damageRoll.modifier === 'vulnerability') dmgText += ' (Yếu)';
                if (sessionData.damageRoll.modifier === 'immunity') dmgText = '0 (Miễn nhiễm)';

                addFloatingText(updatedTarget.x, updatedTarget.y, dmgText, finalDmg > 0 ? 'red' : 'gray');
            }

            // Apply conditions
            if (Combat.shouldApplyConditions(sessionData) && sessionData.conditionsToApply) {
                updatedTarget = Combat.applyConditions(updatedTarget, sessionData.conditionsToApply);
                sessionData.conditionsToApply.forEach(cond => {
                    addFloatingText(updatedTarget!.x, updatedTarget!.y, `+${cond}`, 'purple');
                });
            }

            handleTokenUpdate(updatedTarget);
            setActiveSpellAnimation(null);
        };

        // STEP 1: Close dice modal immediately
        setCombatSession(null);

        // If no attacker (self-targeted or save spells), apply damage directly without animation
        if (!attacker) {
            applyDamageNow();
            return;
        }

        // Get animation info from action (if spell)
        const action = sessionData.action;
        const animationType = (action?.animationType as SpellAnimationType) || 'projectile';
        const animationColor = action?.animationColor || '#ff5722';
        const aoeSize = action?.aoeSize;

        // Calculate pixel positions for animation - FROM CASTER TO TARGET
        const attackerPos = {
            x: attacker.x * gridConfig.size + (attacker.size * gridConfig.size) / 2,
            y: attacker.y * gridConfig.size + (attacker.size * gridConfig.size) / 2
        };
        const targetPos = {
            x: target.x * gridConfig.size + (target.size * gridConfig.size) / 2,
            y: target.y * gridConfig.size + (target.size * gridConfig.size) / 2
        };

        // STEP 2: Trigger animation (from caster to target), then apply damage on complete
        console.log('Animation Debug:', {
            action: sessionData.action,
            animationType,
            animationColor,
            attacker: { name: attacker.name, x: attacker.x, y: attacker.y },
            target: { name: target.name, x: target.x, y: target.y },
            attackerPos,
            targetPos
        });

        // Check for VFX video - PRIORITY: Auto-loaded files > Manual mappings
        const spellName = sessionData.actionName;
        const normalizedName = normalizeToFilename(spellName);

        console.log('[VFX] Spell:', spellName, '-> Normalized:', normalizedName);
        console.log('[VFX] Auto-loaded VFX available:', Object.keys(AUTO_VFX_MAP));

        // 1. First check auto-loaded VFX files (Convention over Configuration)
        const autoVfxUrl = AUTO_VFX_MAP[normalizedName];
        if (autoVfxUrl) {
            console.log('[VFX] ✓ Found auto-loaded VFX:', normalizedName, '->', autoVfxUrl);
            playVFX(target.x, target.y, autoVfxUrl, { scale: 2 });
        } else {
            // 2. Fallback to manual mappings
            console.log('[VFX] No auto VFX, checking manual mappings...');
            const vfxMapping = spellVFXMappings.find(m => m.spellName.toLowerCase() === spellName.toLowerCase());

            if (vfxMapping) {
                const vfxAsset = assets.find(a => a.id === vfxMapping.vfxAssetId);
                if (vfxAsset) {
                    console.log('[VFX] ✓ Found manual mapping:', spellName, '->', vfxAsset.name);
                    playVFX(target.x, target.y, vfxAsset.url, { scale: 2 });
                } else {
                    console.warn('[VFX] Manual mapping asset not found:', vfxMapping.vfxAssetId);
                }
            } else {
                console.log('[VFX] No VFX found for:', spellName);
            }
        }

        setActiveSpellAnimation({
            type: animationType,
            color: animationColor,
            from: attackerPos,
            to: targetPos,
            aoeSize: aoeSize,
            onComplete: applyDamageNow
        });
    };

    const addFloatingText = (x: number, y: number, text: string, color: string = 'white') => {
        const id = crypto.randomUUID();
        setFloatingTexts(prev => [...prev, { id, x, y, text, color }]);
        setTimeout(() => setFloatingTexts(prev => prev.filter(ft => ft.id !== id)), 1000);
    };

    // === AUDIO CHANNEL HANDLERS ===
    const handleAddTrack = (channelId: string, assetId: string) => {
        setAudioChannels(prev => prev.map(c => {
            if (c.id !== channelId) return c;

            const newTrack: PlayingTrack = {
                id: crypto.randomUUID(),
                assetId,
                volume: 0.5,
                playing: false,
                loop: channelId !== 'sfx' // Auto-loop for music/ambience
            };

            return { ...c, tracks: [...c.tracks, newTrack] };
        }));
    };

    const handleUpdateTrack = (channelId: string, trackId: string, updates: Partial<PlayingTrack>) => {
        setAudioChannels(prev => prev.map(c => {
            if (c.id !== channelId) return c;

            return {
                ...c,
                tracks: c.tracks.map(t => t.id === trackId ? { ...t, ...updates } : t)
            };
        }));
    };

    const handleRemoveTrack = (channelId: string, trackId: string) => {
        setAudioChannels(prev => prev.map(c => {
            if (c.id !== channelId) return c;

            return { ...c, tracks: c.tracks.filter(t => t.id !== trackId) };
        }));
    };



    const finalizeTokenCreation = (type: 'player' | 'monster' | 'interactive') => {
        if (!pendingDrop) return;
        const { assetId, x, y } = pendingDrop;
        const a = assets.find(x => x.id === assetId);
        if (!a) return;

        if (type === 'player') {
            // LAUNCH WIZARD
            setShowCharacterCreator(true);
            // Don't clear pendingDrop yet, wizard needs it
            return;
        }

        const baseToken: any = {
            id: crypto.randomUUID(), assetId, x, y, size: 1,
            name: a.name.split('.')[0],
            actorType: type,
            onBoard: true,
            stats: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
            hp: { current: 10, max: 10, temp: 0 },
            armorClass: 10, initiative: 0, speed: 30,
            inventory: [], conditions: [], notes: '',
            proficiencyBonus: 2,
            savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
            skills: {},
        };

        if (type === 'monster') {
            baseToken.creatureType = 'Humanoid'; baseToken.challengeRating = 0; baseToken.xpValue = 10;
            baseToken.sizeCategory = 'Medium'; baseToken.naturalArmor = 0;
            baseToken.senses = 'Passive Perception 10'; baseToken.languages = 'Common';
            baseToken.monsterTraits = [];
            baseToken.monsterActions = [{ id: crypto.randomUUID(), name: 'Attack', type: 'melee', desc: 'Melee Weapon Attack: +0 to hit, reach 5 ft., one target. Hit: 1d4 damage.', toHit: 0, reach: 5, hitDamage: '1d4' }];
            baseToken.level = 0; baseToken.xp = { current: 0, max: 0 }; baseToken.class = ''; baseToken.race = '';
            baseToken.spells = []; baseToken.spellSlots = {};
            baseToken.hitDice = { total: 0, current: 0, face: 8 }; baseToken.deathSaves = { successes: 0, failures: 0 };
            baseToken.rewards = [];
        } else {
            baseToken.noticeTitle = a.name.split('.')[0];
            baseToken.noticeContent = "You see nothing unusual.";
            baseToken.hasReward = false; // Deprecated, but keeping for logic safety if needed
            baseToken.isRewardClaimed = false;
            // Initial reward based on the dropped icon if it was an item-icon
            const initialRewards: InventoryItem[] = [];
            if (pendingDrop.category === 'item-icon') {
                initialRewards.push({
                    id: crypto.randomUUID(),
                    name: a.name.split('.')[0],
                    qty: 1,
                    type: 'gear',
                    description: '',
                    isEquipped: false,
                    imageSrc: a.url,
                    stats: {}
                });
            }
            baseToken.rewards = initialRewards;
            baseToken.hp = { current: 1, max: 1 };
        }

        setTokens(p => [...p, baseToken]);
        setPendingDrop(null);
    };

    const handleCharacterWizardSave = (newToken: Token) => {
        setTokens(p => [...p, newToken]);
        setShowCharacterCreator(false);
        setPendingDrop(null);
    };

    // --- MAP SAVE/LOAD HANDLERS ---
    const handleNewMap = (backgroundUrl: string, mapName: string) => {
        // Create new map with fresh state
        const newMapId = crypto.randomUUID();

        // Background is optional - user can add it later by drag & drop
        let bgAssetId: string | null = null;
        if (backgroundUrl) {
            const existingAsset = assets.find(a => a.url === backgroundUrl);
            if (existingAsset) {
                bgAssetId = existingAsset.id;
            } else {
                const newAsset: Asset = {
                    id: crypto.randomUUID(),
                    name: mapName,
                    category: 'map',
                    type: 'image',
                    url: backgroundUrl
                };
                setAssets([...assets, newAsset]);
                bgAssetId = newAsset.id;
            }
        }

        // Reset all state for new map
        setTokens([]);
        setWalls([]);
        setLightSources([]);
        setDrawings([]);
        setTemplates([]);
        setCombatList([]);
        setTurnIndex(0);
        setMovementHistory({});
        setSelectedTokenId(null);
        setMapAssetId(bgAssetId);
        setCurrentMapId(newMapId);
        setCurrentMapName(mapName);
        setShowMainMenu(false);

        // Open Player window when new map is created (Electron only)
        if (typeof window !== 'undefined' && (window as any).electronAPI) {
            const electronAPI = (window as any).electronAPI;
            console.log('[DM] New map created - opening Player window');
            electronAPI.openPlayerWindow();

            // Broadcast state multiple times with increasing delays to ensure delivery
            const broadcastState = () => {
                const mapAsset = bgAssetId ? assets.find(a => a.id === bgAssetId) : null;
                console.log('[DM] Broadcasting initial state - Map:', mapAsset?.name || 'null');

                electronAPI.sendStateUpdate({
                    mapAsset,
                    tokens: [],
                    assets,
                    gridConfig,
                    weatherType: weather.type,
                    weatherIntensity: weather.intensity,
                    darkness,
                    drawings: [],
                    templates: [],
                    walls: [],
                    lightSources: [],
                    vfxEffects: [],
                    mapOffset: { x: 0, y: 0 }, // Initial center position

                    // Modal states (all closed for new map)
                    interactiveModalTokenId: null,
                    showCharSheet: false,
                    selectedTokenId: null,
                    previewTokenId: null
                });
            };

            // Send multiple times to ensure Player receives it
            setTimeout(broadcastState, 500);
            setTimeout(broadcastState, 1000);
            setTimeout(broadcastState, 2000);
        }
    };

    const handleLoadMap = (mapData: SavedMapData) => {
        // Load map state
        setCurrentMapId(mapData.id);
        setCurrentMapName(mapData.name);

        // Load background
        if (mapData.background) {
            setMapAssetId(mapData.background);
        }

        // Load tokens
        setTokens(mapData.tokens || []);

        // Load walls and lighting
        setWalls(mapData.walls || []);
        setLightSources(mapData.lightSources || []);

        // Load fog of war
        if (mapData.fogOfWar) {
            setFogEnabled(mapData.fogOfWar.enabled || false);
        }

        // Load combat state
        if (mapData.combatState) {
            setCombatList(mapData.combatState.combatList || []);
            setTurnIndex(mapData.combatState.turnIndex || 0);
            setMovementHistory(mapData.combatState.movementHistory || {});
        }

        // Load grid settings
        if (mapData.gridSettings) {
            setGridConfig({
                size: mapData.gridSettings.cellSize,
                opacity: mapData.gridSettings.opacity,
                color: mapData.gridSettings.color,
                gridType: mapData.gridSettings.type,
                showCoordinates: true
            });
        }

        // Load weather
        if (mapData.weatherSettings) {
            setWeather(mapData.weatherSettings);
        }

        setShowMainMenu(false);

        // Open Player window when map is loaded (Electron only)
        if (typeof window !== 'undefined' && (window as any).electronAPI) {
            const electronAPI = (window as any).electronAPI;
            console.log('[DM] Map loaded - opening Player window');
            electronAPI.openPlayerWindow();

            // Immediately broadcast current state to Player window
            setTimeout(() => {
                const mapAsset = mapAssetId ? assets.find(a => a.id === mapAssetId) : null;
                const stateData = {
                    mapAsset,
                    tokens: tokens.filter(t => t.onBoard),
                    assets,
                    gridConfig,
                    weatherType: weather.type,
                    weatherIntensity: weather.intensity,
                    darkness,
                    drawings,
                    templates,
                    walls,
                    lightSources,
                    vfxEffects,
                    mapOffset, // Use loaded map offset

                    // Modal states (reset on load)
                    interactiveModalTokenId: null,
                    showCharSheet: false,
                    selectedTokenId: null,
                    previewTokenId: null
                };
                electronAPI.sendStateUpdate(stateData);
                console.log('[DM] Initial state sent to newly opened Player window');
            }, 500); // Wait 500ms for Player window to load
        }
    };

    // --- SYNC FOG EDIT MODE TO INTERACTION MODE ---
    useEffect(() => {
        if (fogEditMode) setInteractionMode('FOG_EDIT');
        else if (interactionMode === 'FOG_EDIT') setInteractionMode('IDLE');
    }, [fogEditMode]);

    const selectedToken = tokens.find(t => t.id === selectedTokenId) || null;
    const selectedTokenAsset = selectedToken ? assets.find(a => a.id === selectedToken.assetId) : null;
    const interactiveToken = tokens.find(t => t.id === interactiveModalTokenId);

    // Derived: Current Action Range
    const activeRange = targetingAction ? RPG.parseRange(targetingAction.range) : null;



    return (
        <>
            {/* Main Menu - Separate Screen */}
            {showMainMenu ? (
                <MainMenu
                    onNewMap={handleNewMap}
                    onLoadMap={handleLoadMap}
                    showCloseButton={currentMapId !== null}
                    onClose={() => setShowMainMenu(false)}
                />
            ) : (
                /* Game UI - Only show when not in main menu */
                <div className="flex h-screen bg-black text-slate-200 font-sans overflow-hidden">

                    {/* Drawing Toolbar */}
                    {showDrawingTools && (
                        <DrawingToolbar
                            activeTool={activeTool}
                            onToolChange={setActiveTool}
                            color={drawingColor}
                            onColorChange={setDrawingColor}
                            strokeWidth={drawingStroke}
                            onStrokeWidthChange={setDrawingStroke}
                            fill={drawingFill}
                            onFillChange={setDrawingFill}
                            fillOpacity={drawingFillOpacity}
                            onFillOpacityChange={setDrawingFillOpacity}
                            onClearAll={() => setDrawings([])}
                            drawings={drawings}
                        />
                    )}

                    {/* AoE Template Tools */}
                    {showTemplateTools && (
                        <TemplateTools
                            activeTemplate={activeTemplateType}
                            onTemplateChange={setActiveTemplateType}
                            templateColor={templateColor}
                            onColorChange={setTemplateColor}
                            templateSize={templateSize}
                            onSizeChange={setTemplateSize}
                            opacity={templateOpacity}
                            onOpacityChange={setTemplateOpacity}
                            templates={templates}
                            onClearAll={() => setTemplates([])}
                        />
                    )}

                    {/* Wall Tools */}
                    {showWallTools && (
                        <WallTools
                            walls={walls}
                            activeWallType={activeWallType}
                            onWallTypeChange={setActiveWallType}
                            onClearWalls={() => setWalls([])}
                        />
                    )}

                    {showCharacterCreator && pendingDrop && (
                        <CharacterCreatorModal
                            assetId={pendingDrop.assetId}
                            dropX={pendingDrop.x}
                            dropY={pendingDrop.y}
                            onClose={() => { setShowCharacterCreator(false); setPendingDrop(null); }}
                            onSave={handleCharacterWizardSave}
                        />
                    )}

                    {interactiveModalTokenId && interactiveToken && (
                        <InteractiveModal
                            token={interactiveToken}
                            onClose={() => setInteractiveModalTokenId(null)}
                            onClaim={handleClaimReward}
                        />
                    )}

                    {combatSession && (
                        <DiceTrayModal
                            session={combatSession}
                            attackerName={tokens.find(t => t.id === combatSession.sourceId)?.name || 'Attacker'}
                            targetName={tokens.find(t => t.id === combatSession.targetId)?.name || 'Target'}
                            onClose={() => setCombatSession(null)}
                            onMinimize={() => setCombatSession({ ...combatSession, minimized: !combatSession.minimized })}
                            onRollAttack={handleRollAttack}
                            onRollDamage={handleRollDamage}
                            onApplyDamage={handleApplyDamage}
                        />
                    )}

                    {pendingDrop && !showCharacterCreator && (
                        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm">
                            <div className="bg-slate-900 border border-slate-600 p-6 rounded-lg shadow-2xl max-w-sm w-full">
                                <h3 className="text-lg font-bold text-white mb-4 text-center">Create New Entity</h3>
                                {pendingDrop.category === 'object' || pendingDrop.category === 'item-icon' ? (
                                    <div className="space-y-4">
                                        <p className="text-center text-sm text-slate-300">
                                            {pendingDrop.category === 'item-icon' ? 'Create a loot pile?' : 'Create an interactive object?'}
                                        </p>
                                        <button onClick={() => finalizeTokenCreation('interactive')} className="w-full bg-amber-600 hover:bg-amber-500 text-white p-4 rounded-lg flex flex-col items-center gap-2 transition-colors">
                                            <span className="text-2xl">📦</span>
                                            <span className="font-bold">Interactive Object</span>
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-4">
                                        <button onClick={() => finalizeTokenCreation('player')} className="bg-blue-600 hover:bg-blue-500 text-white p-4 rounded-lg flex flex-col items-center gap-2 transition-colors">
                                            <span className="text-2xl">🛡️</span>
                                            <span className="font-bold">Player</span>
                                        </button>
                                        <button onClick={() => finalizeTokenCreation('monster')} className="bg-red-800 hover:bg-red-700 text-white p-4 rounded-lg flex flex-col items-center gap-2 transition-colors">
                                            <span className="text-2xl">🐉</span>
                                            <span className="font-bold">Monster</span>
                                        </button>
                                    </div>
                                )}
                                <button onClick={() => setPendingDrop(null)} className="w-full mt-4 py-2 text-slate-400 hover:text-white text-sm">Cancel</button>
                            </div>
                        </div>
                    )}

                    {sceneLoading || status === 'loading' ? (
                        <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center text-amber-500">
                            <div className="animate-spin mb-4"><HardDrive size={48} /></div>
                            <h2 className="text-xl font-bold tracking-widest">{sceneLoading ? 'LOADING SCENE...' : 'LOADING CAMPAIGN...'}</h2>
                        </div>
                    ) : null}

                    <ResourceDock
                        assets={assets}
                        onUpload={(files, type, cat) => {
                            const newAssets: Asset[] = [];
                            (Array.from(files) as File[]).forEach(f => {
                                const a = { id: crypto.randomUUID(), name: f.name, type, category: cat as any, url: URL.createObjectURL(f) };
                                DB.saveAssetToDB(a, f);
                                newAssets.push(a);
                            });
                            setAssets(p => [...p, ...newAssets]);

                            // Auto-set as map if uploading map
                            if (cat === 'map' && newAssets.length > 0) {
                                console.log('[App] Auto-setting uploaded map:', newAssets[0].name);
                                setMapAssetId(newAssets[0].id);
                            }
                        }}
                        onRemoveAsset={(id) => {
                            setAssets(p => p.filter(a => a.id !== id));
                            if (mapAssetId === id) setMapAssetId(null);
                        }}
                        onSetMap={setMapAssetId}
                        currentMapId={mapAssetId}
                        weatherType={weather.type}
                        setWeatherType={(t) => setWeather(p => ({ ...p, type: t }))}
                        intensity={weather.intensity}
                        setIntensity={(n) => setWeather(p => ({ ...p, intensity: n }))}
                        darkness={darkness}
                        setDarkness={setDarkness}
                        scenes={scenes}
                        onSaveScene={saveSnapshot}
                        onActivateScene={activateScene}
                        onDeleteScene={deleteScene}
                        onOpenBestiary={() => setShowBestiaryModal(true)}
                        onOpenCharacterCreator={() => {
                            // Open character creator without needing to drop a token first
                            // Create a temporary default token image
                            setShowCharacterCreator(true);
                        }}
                    />

                    <div className="flex-1 flex flex-col relative min-w-0">
                        {/* TOOLBAR */}
                        <div className="h-12 bg-slate-900 border-b border-slate-700 flex items-center px-4 justify-between shrink-0 z-50 shadow-md">
                            <div className="flex items-center gap-6">
                                <h1 className="font-bold text-amber-500 tracking-wider text-lg">VTT ENGINE</h1>
                                <div className="flex items-center gap-2 text-xs font-mono text-slate-400 border-l border-slate-700 pl-4">
                                    {status === 'saving' && <span className="text-yellow-500 flex items-center gap-1"><Save size={12} className="animate-pulse" /> Saving...</span>}
                                    {status === 'saved' && <span className="text-emerald-500 flex items-center gap-1"><Save size={12} /> Saved</span>}
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                {/* Drawing Tools Toggle - REMOVED */}
                                {/* <button
                                    onClick={() => setShowDrawingTools(!showDrawingTools)}
                                    className={`text-xs px-3 py-1.5 rounded text-white flex items-center gap-2 border transition-colors ${showDrawingTools
                                        ? 'bg-amber-600 border-amber-500'
                                        : 'bg-slate-800 hover:bg-slate-700 border-slate-600'
                                        }`}
                                >
                                    <Pen size={14} /> Drawing Tools
                                </button> */}

                                {/* AoE Templates Toggle - REMOVED */}
                                {/* <button
                                    onClick={() => setShowTemplateTools(!showTemplateTools)}
                                    className={`text-xs px-3 py-1.5 rounded text-white flex items-center gap-2 border transition-colors ${showTemplateTools
                                        ? 'bg-amber-600 border-amber-500'
                                        : 'bg-slate-800 hover:bg-slate-700 border-slate-600'
                                        }`}
                                >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10" />
                                        <path d="M12 12 L12 2" />
                                    </svg>
                                    AoE Templates
                                </button> */}

                                {/* Wall Tools Toggle - REMOVED */}
                                {/* <button
                                    onClick={() => setShowWallTools(!showWallTools)}
                                    className={`text-xs px-3 py-1.5 rounded text-white flex items-center gap-2 border transition-colors ${showWallTools
                                        ? 'bg-amber-600 border-amber-500'
                                        : 'bg-slate-800 hover:bg-slate-700 border-slate-600'
                                        }`}
                                >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="3" y="3" width="18" height="18" />
                                        <line x1="3" y1="12" x2="21" y2="12" />
                                    </svg>
                                    Wall Tools
                                </button> */}

                                {/* Share Player View Button */}
                                <div className="relative">
                                    <button
                                        onClick={async () => {
                                            setShowPlayerViewShare(!showPlayerViewShare);
                                            if (!showPlayerViewShare && (window as any).electronAPI) {
                                                try {
                                                    const info = await (window as any).electronAPI.getPlayerViewInfo();
                                                    setPlayerViewUrl(info.localUrl);
                                                    setPlayerViewPublicUrl(info.publicUrl);
                                                } catch (e) { console.error('Failed to get player view info:', e); }
                                            }
                                        }}
                                        className={`text-xs px-3 py-1.5 rounded text-white flex items-center gap-2 border transition-colors ${
                                            showPlayerViewShare
                                                ? 'bg-emerald-600 border-emerald-500'
                                                : 'bg-emerald-700/60 hover:bg-emerald-600 border-emerald-600/50'
                                        }`}
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                                            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                                        </svg>
                                        Share Player View
                                    </button>
                                    {showPlayerViewShare && (
                                        <div
                                            className="absolute top-full right-0 mt-2 w-80 bg-slate-800 border border-emerald-600/40 rounded-lg shadow-2xl p-4 z-[9999] pointer-events-auto"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <h4 className="text-sm font-bold text-emerald-400 mb-3 flex items-center gap-2">
                                                <span className="inline-block w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                                                Share Player View
                                            </h4>

                                            {/* LAN URL */}
                                            {playerViewUrl && (
                                                <div className="mb-3">
                                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Mạng LAN</label>
                                                    <div className="flex items-center gap-1">
                                                        <input readOnly value={playerViewUrl} className="flex-1 bg-slate-900 border border-slate-600 text-xs text-slate-200 px-2 py-1.5 rounded font-mono truncate" />
                                                        <button
                                                            onClick={() => {
                                                                navigator.clipboard.writeText(playerViewUrl);
                                                                setPlayerViewCopied(true);
                                                                setTimeout(() => setPlayerViewCopied(false), 2000);
                                                            }}
                                                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-2.5 py-1.5 rounded transition-colors shrink-0"
                                                        >
                                                            {playerViewCopied ? '✓' : '📋'}
                                                        </button>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Public Tunnel URL */}
                                            <div className="mb-3">
                                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Internet (Cloudflare / Ngrok)</label>
                                                {playerViewPublicUrl && !playerViewPublicUrl.startsWith('ERROR:') ? (
                                                    <div className="flex items-center gap-1">
                                                        <input readOnly value={playerViewPublicUrl} className="flex-1 bg-slate-900 border border-slate-600 text-xs text-slate-200 px-2 py-1.5 rounded font-mono truncate" />
                                                        <button
                                                            onClick={() => {
                                                                navigator.clipboard.writeText(playerViewPublicUrl);
                                                                setPlayerViewCopied(true);
                                                                setTimeout(() => setPlayerViewCopied(false), 2000);
                                                            }}
                                                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-2.5 py-1.5 rounded transition-colors shrink-0"
                                                        >
                                                            {playerViewCopied ? '✓' : '📋'}
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={async () => {
                                                            if (!(window as any).electronAPI) return;
                                                            setPlayerViewTunnelLoading(true);
                                                            setPlayerViewPublicUrl(null);
                                                            try {
                                                                const result = await (window as any).electronAPI.startSheetTunnel();
                                                                if (result.url) {
                                                                    setPlayerViewPublicUrl(result.url + '/player-view');
                                                                } else {
                                                                    setPlayerViewPublicUrl('ERROR:' + (result.error || 'Tunnel không khả dụng'));
                                                                }
                                                            } catch (e) {
                                                                setPlayerViewPublicUrl('ERROR:Không thể kết nối tunnel');
                                                            }
                                                            setPlayerViewTunnelLoading(false);
                                                        }}
                                                        disabled={playerViewTunnelLoading}
                                                        className="w-full bg-blue-600/80 hover:bg-blue-500 disabled:bg-slate-700 text-white text-xs py-2 rounded transition-colors flex items-center justify-center gap-2"
                                                    >
                                                        {playerViewTunnelLoading ? (
                                                            <><span className="inline-block w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> Đang kết nối (Cloudflare → Ngrok)...</>
                                                        ) : (
                                                            <>🌐 Tạo Link Internet</>
                                                        )}
                                                    </button>
                                                )}
                                                {/* Error message with multi-line support & Ngrok Input */}
                                                {playerViewPublicUrl && playerViewPublicUrl.startsWith('ERROR:') && (
                                                    <div className="text-[10px] text-amber-400 mt-2 p-2 bg-slate-900 border border-amber-900/50 rounded whitespace-pre-line">
                                                        ⚠️ {playerViewPublicUrl.replace('ERROR:', '')}
                                                        
                                                        {playerViewPublicUrl.includes('Ngrok cần auth token') && (
                                                            <div className="mt-3 flex gap-2">
                                                                <input 
                                                                    type="text" 
                                                                    id="ngrok-token-input"
                                                                    placeholder="Dán ngrok authtoken vào đây..."
                                                                    className="flex-1 bg-black border border-slate-700 text-slate-200 px-2 py-1 rounded focus:border-amber-500 outline-none"
                                                                />
                                                                <button 
                                                                    className="bg-amber-600 hover:bg-amber-500 text-white px-3 py-1 rounded transition-colors whitespace-nowrap"
                                                                    onClick={async (e) => {
                                                                        const btn = e.currentTarget;
                                                                        const input = document.getElementById('ngrok-token-input') as HTMLInputElement;
                                                                        if (!input || !input.value.trim() || !(window as any).electronAPI) return;
                                                                        
                                                                        btn.innerText = 'Đang lưu...';
                                                                        btn.disabled = true;
                                                                        
                                                                        const res = await (window as any).electronAPI.configNgrokToken(input.value.trim());
                                                                        if (res.success) {
                                                                            btn.innerText = 'Đã lưu ✓';
                                                                            btn.classList.replace('bg-amber-600', 'bg-emerald-600');
                                                                            btn.classList.replace('hover:bg-amber-500', 'hover:bg-emerald-500');
                                                                            setTimeout(() => {
                                                                                setPlayerViewPublicUrl(null); // Clear error to allow retry
                                                                            }, 1500);
                                                                        } else {
                                                                            btn.innerText = 'Lỗi!';
                                                                            btn.disabled = false;
                                                                            alert('Lỗi: ' + res.error);
                                                                        }
                                                                    }}
                                                                >
                                                                    Lưu Token
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            <p className="text-[10px] text-slate-500 leading-relaxed">
                                                Người chơi mở link trên trình duyệt bất kỳ để xem bản đồ trực tiếp. Cập nhật real-time mỗi 1.5 giây.
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="relative">
                                    <button onClick={() => setShowSystemMenu(!showSystemMenu)} className="text-xs bg-slate-800 hover:bg-slate-700 border border-slate-600 px-3 py-1.5 rounded text-white flex items-center gap-2">
                                        <HardDrive size={14} /> System
                                    </button>
                                    {showSystemMenu && (
                                        <div
                                            className="absolute top-full right-0 mt-2 w-48 bg-slate-800 border border-slate-600 rounded shadow-xl py-1 z-[9999] pointer-events-auto"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <button
                                                onClick={(e) => {
                                                    console.log('🏠 Back to Menu clicked!', e);
                                                    console.log('Current showMainMenu:', showMainMenu);

                                                    // Go back immediately without confirmation
                                                    setShowMainMenu(true);
                                                    setShowSystemMenu(false);
                                                    console.log('✅ Navigating to Main Menu...');
                                                }}
                                                className="w-full text-left px-4 py-2 text-xs text-slate-300 hover:bg-slate-700 hover:text-white flex items-center gap-2 cursor-pointer"
                                            >
                                                <Home size={12} /> Quay về Menu
                                            </button>
                                            <div className="h-px bg-slate-700 my-1" />
                                            <button onClick={(e) => { e.stopPropagation(); exportCampaign(); setShowSystemMenu(false); }} className="w-full text-left px-4 py-2 text-xs text-slate-300 hover:bg-slate-700 hover:text-white flex items-center gap-2 cursor-pointer"><Download size={12} /> Export Campaign</button>
                                            <button onClick={(e) => { e.stopPropagation(); importInputRef.current?.click(); }} className="w-full text-left px-4 py-2 text-xs text-slate-300 hover:bg-slate-700 hover:text-white flex items-center gap-2 cursor-pointer"><Upload size={12} /> Import Campaign</button>
                                            <input ref={importInputRef} type="file" accept=".json" className="hidden" onChange={(e) => { if (e.target.files?.[0]) importCampaign(e.target.files[0]); setShowSystemMenu(false); }} />
                                            <div className="h-px bg-slate-700 my-1" />
                                            <button onClick={(e) => { e.stopPropagation(); resetCampaign(); setShowSystemMenu(false); }} className="w-full text-left px-4 py-2 text-xs text-red-400 hover:bg-slate-700 hover:text-red-300 flex items-center gap-2 cursor-pointer"><Trash2 size={12} /> Reset Data</button>
                                        </div>
                                    )}
                                </div>
                                {selectedToken && selectedToken.actorType !== 'interactive' && (
                                    <button onClick={() => setShowCharSheet(true)} className="text-xs bg-blue-600 hover:bg-blue-500 px-4 py-1.5 rounded text-white font-bold shadow-lg">
                                        {selectedToken.actorType === 'monster' ? 'View Stat Block' : 'Edit Character'}
                                    </button>
                                )}
                            </div>
                        </div>

                        <Stage
                            mapAsset={assets.find(a => a.id === mapAssetId) || null}
                            tokens={tokens}
                            assets={assets}
                            gridConfig={gridConfig}
                            weatherType={weather.type}
                            weatherIntensity={weather.intensity}
                            darkness={darkness}
                            onDropAsset={(aidOrTokenId, x, y, category) => {
                                if (category === 'roster_token') {
                                    handleRestoreToken(aidOrTokenId, x, y);
                                } else if (category === 'quick_object') {
                                    // Quick Object Creator - instant creation without modal
                                    const iconType = aidOrTokenId as 'default' | 'magnifier' | 'chest' | 'sign' | 'scroll';
                                    const objectNames: Record<string, string> = {
                                        'default': 'Vật Thể Bí Ẩn',
                                        'magnifier': 'Manh Mối',
                                        'chest': 'Rương',
                                        'sign': 'Bảng Chỉ Dẫn',
                                        'scroll': 'Cuộn Giấy',
                                        'portal': 'Cổng Dịch Chuyển'
                                    };

                                    const newToken: Token = {
                                        id: crypto.randomUUID(),
                                        assetId: '', // No asset needed for quick objects
                                        x, y, size: 1,
                                        name: objectNames[iconType] || 'Object',
                                        actorType: 'interactive',
                                        onBoard: true,
                                        interactiveIcon: iconType,
                                        noticeTitle: objectNames[iconType],
                                        noticeContent: '',
                                        noticePages: [''],
                                        markerOpacity: 1,
                                        rewards: [],
                                        isRewardClaimed: false,
                                        stats: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
                                        hp: { current: 1, max: 1, temp: 0 },
                                        armorClass: 10, initiative: 0, speed: 30,
                                        inventory: [], conditions: [], notes: '',
                                        proficiencyBonus: 2,
                                        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
                                        skills: {},
                                    };

                                    setTokens(p => [...p, newToken]);
                                } else if (category === 'token' || category === 'object' || category === 'item-icon') {
                                    setPendingDrop({ assetId: aidOrTokenId, x, y, category });
                                }
                            }}
                            onUpdateToken={handleTokenUpdate}
                            onSelectToken={setSelectedTokenId}
                            selectedTokenId={selectedTokenId}
                            centerOnTokenId={centerSignalId}

                            interactionMode={interactionMode}
                            setInteractionMode={setInteractionMode}
                            onTargetToken={handleTargetToken}
                            targetingRange={activeRange}

                            floatingTexts={floatingTexts}
                            hoveredRange={hoveredRange}
                            onInteractObject={handleInteractObject}

                            // Fog Props passed through App state
                            fogEnabled={fogEnabled}
                            fogTool={fogTool}
                            fogBrushSize={fogBrushSize}

                            // Movement Props
                            movementHistory={movementHistory}
                            onCommitMovement={handleCommitMovement}

                            // Global Interactions
                            onCancelInteraction={handleGlobalCancel}

                            // Spell Animation
                            spellAnimation={activeSpellAnimation}

                            // VFX Video Effects
                            vfxEffects={vfxEffects}
                            onVFXComplete={clearVFX}

                            // Drawing System
                            drawings={drawings}
                            onDrawingsChange={setDrawings}
                            activeTool={activeTool}
                            drawingColor={drawingColor}
                            drawingStroke={drawingStroke}
                            drawingFill={drawingFill}
                            drawingFillOpacity={drawingFillOpacity}

                            // AOE Template System
                            templates={templates}
                            onTemplatesChange={setTemplates}
                            activeTemplateType={activeTemplateType}
                            templateColor={templateColor}
                            templateSize={templateSize}
                            templateOpacity={templateOpacity}

                            // Lighting & Vision Props
                            walls={walls}
                            onWallsChange={setWalls}
                            activeWallType={activeWallType}
                            lightSources={lightSources}
                            onLightSourcesChange={setLightSources}
                            globalIllumination={globalIllumination}

                            // Interactive Object Props
                            onTokenInteract={(tokenId) => setInteractiveModalTokenId(tokenId)}
                            onTokenPreview={(tokenId) => {
                                console.log('[App] onTokenPreview called with tokenId:', tokenId);
                                setPreviewTokenId(tokenId);
                            }} // Token preview handler

                            // Map Offset Props
                            mapOffset={mapOffset}
                            onMapOffsetChange={setMapOffset}
                        />

                        <DiceRoller playerName="DM" />

                        {/* Player Dice Roll Feed (from remote players) */}
                        {playerDiceRolls.length > 0 && (
                            <div className="absolute top-4 left-4 z-40 flex flex-col gap-1.5 pointer-events-none max-w-[220px]">
                                {playerDiceRolls.map(roll => {
                                    const age = Date.now() - roll.timestamp;
                                    const opacity = age > 6000 ? 0.3 : age > 4000 ? 0.6 : 1;
                                    const isCrit = roll.result === roll.sides;
                                    const isFail = roll.result === 1;
                                    return (
                                        <div
                                            key={roll.id}
                                            className="bg-slate-900/95 backdrop-blur-sm border border-amber-500/30 rounded-lg px-3 py-2 shadow-xl transition-opacity duration-500"
                                            style={{ opacity }}
                                        >
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] text-slate-500">🎲</span>
                                                <span className="text-amber-400 text-xs font-bold truncate max-w-[90px]">{roll.playerName}</span>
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
                    </div>

                    <div className="flex flex-col w-80 shrink-0 border-l border-slate-700 bg-slate-900 z-10 shadow-2xl">
                        <div className="flex-1 overflow-hidden flex flex-col">
                            <RightSidebar
                                tokens={tokens} assets={assets} gridConfig={gridConfig} setGridConfig={setGridConfig}
                                mapAsset={assets.find(a => a.id === mapAssetId) || null} onClearMap={() => setMapAssetId(null)}
                                selectedTokenId={selectedTokenId} onSelectToken={setSelectedTokenId}
                                onCenterView={(id) => { setCenterSignalId(id); setTimeout(() => setCenterSignalId(null), 100); setSelectedTokenId(id); }}
                                onDeleteToken={handleUnloadToken} // Use unload here by default, use Permanent delete inside Roster row
                                onPermanentDeleteToken={handlePermanentDeleteToken} // For roster permanent delete
                                audioChannels={audioChannels}
                                onAddTrack={handleAddTrack}
                                onUpdateTrack={handleUpdateTrack}
                                onRemoveTrack={handleRemoveTrack}
                                onCreateAsset={(asset) => setAssets(prev => [...prev, asset])}
                                onUpdateToken={handleTokenUpdate}
                                partyInventory={partyInventory}
                                onDistributeItem={handleDistributeItem}
                                onUpdatePartyItem={handlePartyItemUpdate}
                                onDeletePartyItem={handleDeletePartyItem}

                                // Fog Props
                                fogEnabled={fogEnabled} setFogEnabled={setFogEnabled}
                                fogEditMode={fogEditMode} setFogEditMode={setFogEditMode}
                                fogTool={fogTool} setFogTool={setFogTool}
                                fogBrushSize={fogBrushSize} setFogBrushSize={setFogBrushSize}

                                // Spell VFX Props
                                spellVFXMappings={spellVFXMappings}
                                onAddSpellVFX={(mapping) => setSpellVFXMappings(prev => [...prev, mapping])}
                                onRemoveSpellVFX={(spellName) => setSpellVFXMappings(prev => prev.filter(m => m.spellName.toLowerCase() !== spellName.toLowerCase()))}
                                scenes={scenes}
                            />
                        </div>
                        <CombatManager
                            tokens={tokens} activeTokenId={selectedTokenId} onUpdateToken={handleTokenUpdate}
                            combatList={combatList} setCombatList={setCombatList} turnIndex={turnIndex}
                            onTurnChange={handleTurnChange}
                            onActionSelect={handleActionSelect}
                            isTargeting={!!targetingAction}
                            targetingActionId={targetingAction?.id || null}
                            onCancel={handleGlobalCancel}
                            onHoverAction={(range) => setHoveredRange(range)}
                            combatLog={combatLog}
                            onClearLog={() => setCombatLog([])}
                        />
                    </div>

                    {showCharSheet && selectedToken && selectedToken.actorType !== 'interactive' && (
                        selectedToken.actorType === 'monster' ? (
                            <MonsterSheet
                                token={selectedToken}
                                assetUrl={selectedTokenAsset?.url}
                                onClose={() => setShowCharSheet(false)}
                                onUpdate={handleTokenUpdate}
                            />
                        ) : (
                            <CharacterSheet
                                token={selectedToken}
                                assetUrl={selectedTokenAsset?.url}
                                onClose={() => setShowCharSheet(false)}
                                onUpdate={handleTokenUpdate}
                            />
                        )
                    )}



                    {/* Interactive Object Modal */}
                    {interactiveModalTokenId && (() => {
                        const interactiveToken = tokens.find(t => t.id === interactiveModalTokenId);
                        if (!interactiveToken) return null;
                        return (
                            <InteractiveModal
                                token={interactiveToken}
                                onClose={() => setInteractiveModalTokenId(null)}
                                onClaim={() => {
                                    if (interactiveToken.rewards && !interactiveToken.isRewardClaimed) {
                                        // Add rewards to party inventory
                                        setPartyInventory([...partyInventory, ...interactiveToken.rewards]);
                                        // Mark as claimed
                                        handleTokenUpdate({ ...interactiveToken, isRewardClaimed: true });
                                        setInteractiveModalTokenId(null);
                                    }
                                }}
                            />
                        );
                    })()}

                    {/* Bestiary Modal */}
                    {showBestiaryModal && (
                        <BestiaryModal
                            onClose={() => setShowBestiaryModal(false)}
                            onSpawn={handleSpawnMonster}
                        />
                    )}

                    {/* Character Creator Modal */}
                    {showCharacterCreator && (
                        <CharacterCreatorModal
                            onClose={() => setShowCharacterCreator(false)}
                            onSave={(token) => {
                                // Similar pattern to handleSpawnMonster
                                const tokenUrl = token.assetId;

                                // Check if asset already exists
                                let assetId = assets.find(a => a.url === tokenUrl)?.id;

                                // If asset doesn't exist, create it
                                if (!assetId && tokenUrl) {
                                    const newAsset: Asset = {
                                        id: crypto.randomUUID(),
                                        name: token.name || 'Character',
                                        category: 'token',
                                        type: 'image',
                                        url: tokenUrl
                                    };
                                    setAssets(prev => [...prev, newAsset]);
                                    assetId = newAsset.id;
                                }

                                // Add token with correct assetId reference
                                const finalToken = {
                                    ...token,
                                    assetId: assetId || tokenUrl, // Use assetId or fallback to URL
                                    onBoard: true
                                };

                                setTokens(prev => [...prev, finalToken]);
                                setShowCharacterCreator(false);
                            }}
                        />
                    )}

                    {/* Token Preview Modal - Hold to view */}
                    {previewTokenId && (() => {
                        const token = tokens.find(t => t.id === previewTokenId);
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
            )}
        </>
    );
}
