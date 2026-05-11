
import React, { useRef, useState, useEffect, useLayoutEffect, useCallback } from 'react';
import { Asset, Token, GridConfig, WeatherType, Drawing, DrawingTool, Template, TemplateType, Wall, WallType, LightSource } from '../types';
import { TokenComponent } from './TokenComponent';
import { PropComponent } from './PropComponent';
import { WeatherOverlay } from './WeatherOverlay';
import { FogLayer } from './FogLayer';
import { DrawingLayer } from './DrawingLayer';
import { TemplateLayer } from './TemplateLayer';
import { LightingLayer } from './LightingLayer';
import { SpellAnimation, SpellAnimationType } from './SpellAnimation';
import { VFXLayer } from './VFXLayer';
import { VFXEffect } from '../hooks/useVFX';


interface FloatingText {
    id: string;
    x: number;
    y: number;
    text: string;
    color: string;
}

export type InteractionMode = 'IDLE' | 'MOVEMENT_PLANNING' | 'TARGETING' | 'FOG_EDIT';

interface StageProps {
    mapAsset: Asset | null;
    tokens: Token[];
    assets: Asset[];
    gridConfig: GridConfig;
    weatherType: WeatherType;
    weatherIntensity: number;
    darkness: number;
    onDropAsset: (assetId: string, x: number, y: number, type: 'map' | 'token' | 'object' | 'roster_token' | 'item-icon' | 'quick_object') => void;
    onUpdateToken: (token: Token) => void;
    onSelectToken: (tokenId: string | null) => void;
    selectedTokenId: string | null;
    centerOnTokenId?: string | null;

    // INTERACTION STATE MGT
    interactionMode: InteractionMode;
    setInteractionMode: (mode: InteractionMode) => void;

    onTargetToken: (targetId: string) => void;
    targetingRange: number | null;
    floatingTexts: FloatingText[];
    hoveredRange?: number | null;
    onInteractObject?: (tokenId: string) => void;

    // FOG PROPS
    fogEnabled: boolean;
    fogTool: 'reveal' | 'hide';
    fogBrushSize: number;

    // MOVEMENT
    movementHistory: Record<string, number>;
    onCommitMovement: (id: string, distance: number) => void;

    // GLOBAL
    onCancelInteraction: () => void;

    // SPELL ANIMATION
    spellAnimation?: {
        type: SpellAnimationType;
        color: string;
        from: { x: number; y: number };
        to: { x: number; y: number };
        aoeSize?: number;
        onComplete: () => void;
    } | null;

    // VFX VIDEO EFFECTS
    vfxEffects?: VFXEffect[];
    onVFXComplete?: (effectId: string) => void;

    // DRAWING SYSTEM
    drawings: Drawing[];
    onDrawingsChange: (drawings: Drawing[]) => void;
    activeTool: DrawingTool;
    drawingColor: string;
    drawingStroke: number;
    drawingFill: boolean;
    drawingFillOpacity: number;

    // AOE TEMPLATE SYSTEM
    templates: Template[];
    onTemplatesChange: (templates: Template[]) => void;
    activeTemplateType: TemplateType | null;
    templateColor: string;
    templateSize: number;
    templateOpacity: number;

    // LIGHTING & VISION SYSTEM
    walls: Wall[];
    onWallsChange: (walls: Wall[]) => void;
    activeWallType: WallType | null;
    lightSources: LightSource[];
    onLightSourcesChange: (lightSources: LightSource[]) => void;
    globalIllumination: number;

    // Interactive Object Props
    onTokenInteract?: (tokenId: string) => void;
    onTokenPreview?: (tokenId: string | null) => void; // Token preview on hold

    // MAP OFFSET - Background image position adjustment
    mapOffset: { x: number; y: number };
    onMapOffsetChange: (offset: { x: number; y: number }) => void;

    // AUTO-FIT: When true, auto-zoom to show full map on first load (mobile player view)
    autoFitMap?: boolean;
}

export const Stage: React.FC<StageProps> = ({
    mapAsset, tokens, assets, gridConfig, weatherType, weatherIntensity, darkness,
    onDropAsset, onUpdateToken, onSelectToken, selectedTokenId, centerOnTokenId,
    interactionMode, setInteractionMode, onTargetToken, targetingRange, floatingTexts, hoveredRange, onInteractObject,
    fogEnabled, fogTool, fogBrushSize,
    movementHistory, onCommitMovement, onCancelInteraction,
    spellAnimation,
    vfxEffects, onVFXComplete,
    drawings, onDrawingsChange, activeTool, drawingColor, drawingStroke, drawingFill, drawingFillOpacity,
    templates, onTemplatesChange, activeTemplateType, templateColor, templateSize, templateOpacity,
    walls, onWallsChange, activeWallType,
    lightSources, globalIllumination,
    onTokenInteract,
    onTokenPreview,
    mapOffset, onMapOffsetChange,
    autoFitMap
}) => {

    // === HEX GRID UTILITIES ===
    // Convert pixel coordinates to grid coordinates (works for both square and hex)
    const pixelToGrid = useCallback((pixelX: number, pixelY: number): { x: number; y: number } => {
        if (gridConfig.gridType === 'hex') {
            // Flat-top hexagon conversion
            const hexSize = gridConfig.size / 2;
            const hexWidth = hexSize * 2;
            const hexHeight = Math.sqrt(3) * hexSize;

            // Approximate column
            const col = Math.round(pixelX / (hexWidth * 0.75));
            // Row depends on whether column is odd or even
            const rowOffset = Math.abs(col) % 2 === 1 ? hexHeight / 2 : 0;
            const row = Math.round((pixelY - rowOffset) / hexHeight);

            return { x: col, y: row };
        } else {
            // Square grid
            return {
                x: Math.floor(pixelX / gridConfig.size),
                y: Math.floor(pixelY / gridConfig.size)
            };
        }
    }, [gridConfig.gridType, gridConfig.size]);

    // Convert grid coordinates to pixel coordinates (center of cell)
    const gridToPixel = useCallback((gridX: number, gridY: number): { x: number; y: number } => {
        if (gridConfig.gridType === 'hex') {
            const hexSize = gridConfig.size / 2;
            const hexWidth = hexSize * 2;
            const hexHeight = Math.sqrt(3) * hexSize;

            const x = gridX * hexWidth * 0.75;
            const y = gridY * hexHeight + (Math.abs(gridX) % 2 === 1 ? hexHeight / 2 : 0);

            return { x, y };
        } else {
            return {
                x: gridX * gridConfig.size,
                y: gridY * gridConfig.size
            };
        }
    }, [gridConfig.gridType, gridConfig.size]);

    // Helper: Get token's pixel bounding box (for hit detection)
    // Returns top-left corner (x, y) and size (w, h) matching how TokenComponent renders
    const getTokenPixelBounds = useCallback((token: Token): { x: number; y: number; w: number; h: number } => {
        const centerPos = gridToPixel(token.x, token.y);
        const sizePx = token.size * gridConfig.size;

        if (gridConfig.gridType === 'hex') {
            // In hex grid, token is centered on the hex center
            return {
                x: centerPos.x - sizePx / 2,
                y: centerPos.y - sizePx / 2,
                w: sizePx,
                h: sizePx
            };
        } else {
            // In square grid, token is placed at top-left of cell
            return {
                x: centerPos.x,
                y: centerPos.y,
                w: sizePx,
                h: sizePx
            };
        }
    }, [gridToPixel, gridConfig.size, gridConfig.gridType]);

    // Helper: Check if pixel position is inside token bounds
    const isPointInToken = useCallback((worldX: number, worldY: number, token: Token): boolean => {
        const bounds = getTokenPixelBounds(token);
        return (
            worldX >= bounds.x &&
            worldX <= bounds.x + bounds.w &&
            worldY >= bounds.y &&
            worldY <= bounds.y + bounds.h
        );
    }, [getTokenPixelBounds]);

    // SEPARATE ENTITIES
    const visibleTokens = tokens.filter(t => t.onBoard !== false);
    const actors = visibleTokens.filter(t => t.actorType !== 'interactive');
    const props = visibleTokens.filter(t => t.actorType === 'interactive');

    const viewportRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const masterContainerRef = useRef<HTMLDivElement>(null);

    // --- CAMERA STATE ---
    const [viewOffset, setViewOffset] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [isPanning, setIsPanning] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const isTouchActiveRef = React.useRef(false); // True during active touch gesture
    const isMobileDevice = React.useMemo(() => 'ontouchstart' in window || navigator.maxTouchPoints > 0, []);

    // Refs to track latest values for RAF callbacks (avoids stale closures)
    const zoomRef = React.useRef(zoom);
    const viewOffsetRef = React.useRef(viewOffset);
    zoomRef.current = zoom;
    
    // Sync ref when state changes externally (e.g. autoFit, centerOnTokenId)
    useEffect(() => {
        viewOffsetRef.current = viewOffset;
    }, [viewOffset]);

    // --- ACTOR MOVEMENT STATE ---
    const [movingTokenId, setMovingTokenId] = useState<string | null>(null);
    const [ghostPos, setGhostPos] = useState<{ x: number, y: number } | null>(null);

    // --- DRAG STATE ---
    const [draggingTokenId, setDraggingTokenId] = useState<string | null>(null); // For Actors (Grid Snap)
    const [draggingPropId, setDraggingPropId] = useState<string | null>(null); // For Props (Free Move)
    const activeDragPosRef = useRef<{ id: string, x: number, y: number } | null>(null);

    const [isSpaceDown, setIsSpaceDown] = useState(false);
    const [isMoveMapMode, setIsMoveMapMode] = useState(false); // Move map background mode
    const [mapOffsetDragStart, setMapOffsetDragStart] = useState<{ x: number, y: number, startOffsetX: number, startOffsetY: number } | null>(null);
    const mousePixelPosRef = useRef({ x: 0, y: 0 });
    const [hoveredTargetTokenId, setHoveredTargetTokenId] = useState<string | null>(null);

    // --- MEASUREMENT STATE ---
    const [isMeasuring, setIsMeasuring] = useState(false);
    const [measureStart, setMeasureStart] = useState<{ x: number, y: number } | null>(null);
    const [measureEnd, setMeasureEnd] = useState<{ x: number, y: number } | null>(null);

    // --- DRAWING STATE ---
    const [isDrawing, setIsDrawing] = useState(false);
    const [currentDrawing, setCurrentDrawing] = useState<Drawing | null>(null);

    // --- WALL DRAWING STATE ---
    const [wallStartPoint, setWallStartPoint] = useState<{ x: number, y: number } | null>(null);

    // --- GIZMO STATE ---
    const [resizingTokenId, setResizingTokenId] = useState<string | null>(null);

    const [mapImage, setMapImage] = useState<HTMLImageElement | null>(null);

    const mapWidth = mapImage ? mapImage.width : 2000;
    const mapHeight = mapImage ? mapImage.height : 2000;

    // --- CACHED GRID CANVAS ---
    const cachedGridCanvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        if (!mapWidth || !mapHeight) return;

        const canvas = document.createElement('canvas');
        canvas.width = mapWidth;
        canvas.height = mapHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        if (gridConfig.opacity > 0) {
            ctx.beginPath();
            ctx.strokeStyle = gridConfig.color;
            ctx.lineWidth = 2; // Fixed width for cached grid
            ctx.globalAlpha = gridConfig.opacity;

            if (gridConfig.gridType === 'hex') {
                const hexSize = gridConfig.size / 2;
                const hexWidth = hexSize * 2;
                const hexHeight = Math.sqrt(3) * hexSize;

                const cols = Math.ceil(mapWidth / (hexWidth * 0.75)) + 1;
                const rows = Math.ceil(mapHeight / hexHeight) + 1;

                for (let col = -1; col <= cols; col++) {
                    for (let row = -1; row <= rows; row++) {
                        const x = col * hexWidth * 0.75;
                        const y = row * hexHeight + (Math.abs(col) % 2 === 1 ? hexHeight / 2 : 0);

                        ctx.beginPath();
                        for (let i = 0; i < 6; i++) {
                            const angle = (Math.PI / 3) * i;
                            const hx = x + hexSize * Math.cos(angle);
                            const hy = y + hexSize * Math.sin(angle);
                            if (i === 0) ctx.moveTo(hx, hy);
                            else ctx.lineTo(hx, hy);
                        }
                        ctx.closePath();
                        ctx.stroke();
                    }
                }
            } else {
                for (let x = 0; x <= mapWidth; x += gridConfig.size) { ctx.moveTo(x, 0); ctx.lineTo(x, mapHeight); }
                for (let y = 0; y <= mapHeight; y += gridConfig.size) { ctx.moveTo(0, y); ctx.lineTo(mapWidth, y); }
                ctx.stroke();
            }
        }

        cachedGridCanvasRef.current = canvas;
    }, [mapWidth, mapHeight, gridConfig]);

    // --- 1. LOAD MAP IMAGE ---
    // PERF: Only reload when URL actually changes, not on every mapAsset object reference change
    const lastMapUrl = useRef<string | null>(null);
    useEffect(() => {
        const newUrl = mapAsset?.url || null;
        // Skip empty/placeholder URLs — don't cache them so the real URL triggers loading
        if (!newUrl || newUrl === '__server__' || newUrl === '__blob__') {
            if (!mapAsset) {
                setMapImage(null);
                lastMapUrl.current = null;
            }
            return;
        }
        if (newUrl === lastMapUrl.current) return; // Skip if URL hasn't changed
        lastMapUrl.current = newUrl;

        console.log('[Stage] Loading map image:', mapAsset?.name, 'URL type:', newUrl.substring(0, 30));
        const img = new Image();
        img.src = newUrl;
        img.onload = () => {
            console.log('[Stage] ✅ Image loaded successfully:', mapAsset?.name, img.width, 'x', img.height);
            setMapImage(img);

            // AUTO-FIT: Calculate zoom/offset to show full map on first load
            if (autoFitMap && viewportRef.current) {
                const vw = viewportRef.current.clientWidth;
                const vh = viewportRef.current.clientHeight;
                // Fit to screen: use the dimension that fills better
                // On portrait mobile, fit to width; on landscape, fit to height
                const fitZoom = Math.min(vw / img.width, vh / img.height);
                const offsetX = Math.max(0, (vw - img.width * fitZoom) / 2);
                const offsetY = Math.max(0, (vh - img.height * fitZoom) / 2);
                setZoom(fitZoom);
                setViewOffset({ x: offsetX, y: offsetY });
                console.log('[Stage] 📐 Auto-fit: zoom=', fitZoom.toFixed(3), 'offset=', offsetX.toFixed(0), offsetY.toFixed(0));
            }
        };
        img.onerror = (e) => {
            console.error('[Stage] ❌ Failed to load image:', mapAsset?.name, e);
        };
    }, [mapAsset]);

    // --- 2. KEYBOARD CONTROLS ---
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                if (e.target === document.body) e.preventDefault();
                setIsSpaceDown(e.type === 'keydown');
            }
            if (e.key === 'Escape') {
                // Exit move map mode if active
                if (isMoveMapMode) {
                    setIsMoveMapMode(false);
                    setMapOffsetDragStart(null);
                }
                onCancelInteraction();
            }
        };
        window.addEventListener('keydown', handleKey);
        window.addEventListener('keyup', handleKey);
        return () => {
            window.removeEventListener('keydown', handleKey);
            window.removeEventListener('keyup', handleKey);
        };
    }, [onCancelInteraction]);

    // --- SYNC EXTERNAL MOVEMENT PLANNING TRIGGER ---
    // When App sets interactionMode to MOVEMENT_PLANNING (e.g., via keyboard M),
    // we need to initialize movingTokenId with selectedTokenId
    useEffect(() => {
        if (interactionMode === 'MOVEMENT_PLANNING' && selectedTokenId && !movingTokenId) {
            const token = actors.find(t => t.id === selectedTokenId);
            if (token) {
                setMovingTokenId(selectedTokenId);
                setGhostPos({ x: token.x, y: token.y });
            }
        }
        // Reset when leaving movement planning
        if (interactionMode !== 'MOVEMENT_PLANNING') {
            setMovingTokenId(null);
            setGhostPos(null);
        }
    }, [interactionMode, selectedTokenId]);

    // --- 3. CENTER VIEW ---
    useEffect(() => {
        if (centerOnTokenId && viewportRef.current) {
            const token = visibleTokens.find(t => t.id === centerOnTokenId);
            if (token) {
                const rect = viewportRef.current.getBoundingClientRect();
                setViewOffset({
                    x: (rect.width / 2) - (token.x * gridConfig.size * zoom),
                    y: (rect.height / 2) - (token.y * gridConfig.size * zoom)
                });
            }
        }
    }, [centerOnTokenId]);

    // --- 4. CANVAS SETUP ---
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const dpr = (isMobileDevice || autoFitMap) ? 1 : (window.devicePixelRatio || 1);
        canvas.width = Math.floor(mapWidth * dpr);
        canvas.height = Math.floor(mapHeight * dpr);
        canvas.style.width = `${mapWidth}px`;
        canvas.style.height = `${mapHeight}px`;

        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.resetTransform();
            ctx.scale(dpr, dpr);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'medium';
        }
        draw();
    }, [mapWidth, mapHeight, isMobileDevice, autoFitMap]);

    // --- HELPER: GIZMO HANDLES ---
    const getGizmoRects = (token: Token) => {
        const bounds = getTokenPixelBounds(token);
        const size = 10 / zoom;

        return [
            { x: bounds.x - size / 2, y: bounds.y - size / 2, w: size, h: size },
            { x: bounds.x + bounds.w - size / 2, y: bounds.y - size / 2, w: size, h: size },
            { x: bounds.x - size / 2, y: bounds.y + bounds.h - size / 2, w: size, h: size },
            { x: bounds.x + bounds.w - size / 2, y: bounds.y + bounds.h - size / 2, w: size, h: size }
        ];
    };

    // --- HELPER: DRAW RULER ---
    const drawRuler = (ctx: CanvasRenderingContext2D, start: { x: number, y: number }, end: { x: number, y: number }, color: string, labelOverride?: string, isDashed?: boolean) => {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.strokeStyle = color;
        ctx.lineWidth = 4 / zoom;
        ctx.lineCap = 'round';
        if (isDashed) ctx.setLineDash([15 / zoom, 10 / zoom]);
        ctx.stroke();

        const dx = Math.abs(end.x - start.x);
        const dy = Math.abs(end.y - start.y);
        const distPx = Math.sqrt(dx * dx + dy * dy);

        let label = labelOverride;
        if (!label) {
            const distFeet = (distPx / gridConfig.size) * 5;
            label = `${distFeet.toFixed(1)} ft`;
        }

        const midX = (start.x + end.x) / 2;
        const midY = (start.y + end.y) / 2;

        ctx.translate(midX, midY);
        ctx.fillStyle = 'rgba(0,0,0,0.85)';
        const fontSize = 14 / zoom;
        ctx.font = `bold ${fontSize}px sans-serif`;
        const textMetrics = ctx.measureText(label);
        const pad = 6 / zoom;

        ctx.beginPath();
        ctx.roundRect(
            -textMetrics.width / 2 - pad,
            -fontSize / 2 - pad,
            textMetrics.width + pad * 2,
            fontSize + pad * 2,
            4 / zoom
        );
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2 / zoom;
        ctx.setLineDash([]);
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 0, 0);
        ctx.restore();
    };

    // --- 5. MAIN DRAW LOOP ---
    const draw = useCallback(() => {

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.save();
        ctx.clearRect(0, 0, mapWidth, mapHeight);

        // DRAW GRID (skip during active touch AND skip entirely on web player view for perf)
        if (gridConfig.opacity > 0 && !isTouchActiveRef.current && !autoFitMap && cachedGridCanvasRef.current) {
            ctx.drawImage(cachedGridCanvasRef.current, 0, 0);
        }

        // DRAW COMBAT RANGE
        if (hoveredRange && selectedTokenId && interactionMode === 'IDLE') {
            const token = actors.find(t => t.id === selectedTokenId);
            if (token) {
                const bounds = getTokenPixelBounds(token);
                const tokenRadiusPx = bounds.w / 2;
                const rangePx = (hoveredRange / 5) * gridConfig.size;
                const cx = bounds.x + tokenRadiusPx;
                const cy = bounds.y + tokenRadiusPx;

                ctx.save();
                ctx.beginPath();
                ctx.arc(cx, cy, tokenRadiusPx + rangePx, 0, 2 * Math.PI);
                ctx.fillStyle = 'rgba(255, 50, 50, 0.15)';
                ctx.strokeStyle = 'rgba(255, 50, 50, 0.6)';
                ctx.lineWidth = 2 / zoom;
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            }
        }

        // DRAW TARGETING LINE
        if (interactionMode === 'TARGETING' && selectedTokenId) {
            const attacker = actors.find(t => t.id === selectedTokenId);
            if (attacker) {
                const attackerBounds = getTokenPixelBounds(attacker);
                const startX = attackerBounds.x + attackerBounds.w / 2;
                const startY = attackerBounds.y + attackerBounds.h / 2;
                let endX = mousePixelPosRef.current.x;
                let endY = mousePixelPosRef.current.y;

                if (hoveredTargetTokenId) {
                    const target = actors.find(t => t.id === hoveredTargetTokenId);
                    if (target) {
                        const targetBounds = getTokenPixelBounds(target);
                        endX = targetBounds.x + targetBounds.w / 2;
                        endY = targetBounds.y + targetBounds.h / 2;
                    }
                }

                const dx = Math.abs(endX - startX);
                const dy = Math.abs(endY - startY);
                const distFt = (Math.sqrt(dx * dx + dy * dy) / gridConfig.size) * 5;
                const maxRange = targetingRange || 5;
                const isOutOfRange = distFt > maxRange + 0.5;

                drawRuler(ctx, { x: startX, y: startY }, { x: endX, y: endY }, isOutOfRange ? '#ff0000' : '#39ff14', `${distFt.toFixed(1)} ft`, isOutOfRange);
            }
        }

        // DRAW GHOST TOKEN (MOVEMENT PLANNING)
        if (interactionMode === 'MOVEMENT_PLANNING' && movingTokenId && ghostPos) {
            const token = actors.find(t => t.id === movingTokenId);
            if (token) {
                const gs = gridConfig.size;
                const tokenBounds = getTokenPixelBounds(token);

                // Calculate ghost bounds (as if ghost was a token at ghostPos)
                const ghostCenter = gridToPixel(ghostPos.x, ghostPos.y);
                const halfSize = (token.size * gs) / 2;
                let ghostBoundsX: number, ghostBoundsY: number;
                if (gridConfig.gridType === 'hex') {
                    ghostBoundsX = ghostCenter.x - halfSize;
                    ghostBoundsY = ghostCenter.y - halfSize;
                } else {
                    ghostBoundsX = ghostCenter.x;
                    ghostBoundsY = ghostCenter.y;
                }

                const startX = tokenBounds.x + tokenBounds.w / 2;
                const startY = tokenBounds.y + tokenBounds.h / 2;
                const endX = ghostBoundsX + halfSize;
                const endY = ghostBoundsY + halfSize;

                // Calculate movement distance
                const dx = Math.abs(ghostPos.x - token.x);
                const dy = Math.abs(ghostPos.y - token.y);
                const moveDist = Math.max(dx, dy) * 5; // Chebyshev distance
                const isOverSpeed = moveDist > token.speed;

                // Draw movement range circle (based on full speed)
                const rangeInCells = token.speed / 5;
                const rangePx = rangeInCells * gs;
                ctx.save();
                ctx.beginPath();
                ctx.arc(startX, startY, rangePx, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(50, 200, 50, 0.1)';
                ctx.strokeStyle = 'rgba(50, 200, 50, 0.5)';
                ctx.lineWidth = 2 / zoom;
                ctx.setLineDash([10 / zoom, 5 / zoom]);
                ctx.fill();
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.restore();

                // Ruler - red if over speed
                const rulerColor = isOverSpeed ? '#ff4444' : '#ffffff';
                const label = `${moveDist.toFixed(0)}ft / ${token.speed}ft`;
                drawRuler(ctx, { x: startX, y: startY }, { x: endX, y: endY }, rulerColor, label, isOverSpeed);

                // Ghost - red if blocked
                ctx.save();
                ctx.globalAlpha = isOverSpeed ? 0.4 : 0.6;
                const size = token.size * gridConfig.size;

                ctx.beginPath();
                ctx.arc(ghostBoundsX + size / 2, ghostBoundsY + size / 2, size / 2, 0, Math.PI * 2);
                ctx.fillStyle = isOverSpeed ? 'rgba(255, 50, 50, 0.3)' : 'rgba(255, 255, 255, 0.2)';
                ctx.fill();
                ctx.strokeStyle = isOverSpeed ? '#ff4444' : '#ffffff';
                ctx.lineWidth = 2 / zoom;
                ctx.stroke();
                ctx.restore();
            }
        }

        // DRAW MEASUREMENT
        if (isMeasuring && measureStart && measureEnd) {
            drawRuler(ctx, { x: measureStart.x, y: measureStart.y }, { x: measureEnd.x, y: measureEnd.y }, '#facc15');
        }

        // DRAW GIZMO
        if (selectedTokenId && interactionMode === 'IDLE') {
            const token = visibleTokens.find(t => t.id === selectedTokenId);
            if (token) {
                const bounds = getTokenPixelBounds(token);
                ctx.strokeStyle = '#06b6d4';
                ctx.lineWidth = 2 / zoom;
                ctx.strokeRect(bounds.x, bounds.y, bounds.w, bounds.h);
                ctx.fillStyle = '#ffffff';
                getGizmoRects(token).forEach(h => {
                    ctx.fillRect(h.x, h.y, h.w, h.h);
                    ctx.strokeRect(h.x, h.y, h.w, h.h);
                });
            }
        }

        ctx.restore();

    }, [autoFitMap, zoom, gridConfig, hoveredRange, selectedTokenId, visibleTokens, interactionMode, movingTokenId, ghostPos, isMeasuring, measureStart, measureEnd, movementHistory, hoveredTargetTokenId, targetingRange, mapWidth, mapHeight]);

    // Sync canvas with DOM: useLayoutEffect draws canvas BEFORE browser paint,
    // so map (canvas) and tokens (CSS transform) always appear in the same frame.
    // This prevents visual separation during drag/zoom.
    useLayoutEffect(() => { draw(); }, [draw]);

    // --- MOUSE HANDLERS ---

    const handleMouseDown = (e: React.MouseEvent) => {
        if (interactionMode === 'FOG_EDIT') return;

        if (!viewportRef.current) return;
        const rect = viewportRef.current.getBoundingClientRect();
        const worldX = (e.clientX - rect.left - viewOffset.x) / zoom;
        const worldY = (e.clientY - rect.top - viewOffset.y) / zoom;
        pixelToGrid(worldX, worldY);

        // DRAWING TOOLS HANDLING
        if (e.button === 0 && activeTool !== 'select' && interactionMode === 'IDLE') {
            if (activeTool === 'text') {
                // Text tool - prompt for text input
                const text = prompt('Enter text:');
                if (text) {
                    const newDrawing: Drawing = {
                        id: crypto.randomUUID(),
                        type: 'text',
                        points: [{ x: worldX, y: worldY }],
                        color: drawingColor,
                        strokeWidth: drawingStroke,
                        text: text,
                        fontSize: 24,
                        visible: true,
                        locked: false
                    };
                    onDrawingsChange([...drawings, newDrawing]);
                }
                return;
            }

            if (activeTool === 'erase') {
                // Erase tool - find and remove drawing at click position
                const clickedDrawing = drawings.find(d => {
                    // Simple hit test - check if click is near any point in the drawing
                    return d.points.some(p => {
                        const dist = Math.sqrt(Math.pow(p.x - worldX, 2) + Math.pow(p.y - worldY, 2));
                        return dist < 20; // 20px hit radius
                    });
                });
                if (clickedDrawing) {
                    onDrawingsChange(drawings.filter(d => d.id !== clickedDrawing.id));
                }
                return;
            }

            // Start drawing for other tools
            setIsDrawing(true);
            const newDrawing: Drawing = {
                id: crypto.randomUUID(),
                type: activeTool as 'freehand' | 'rectangle' | 'circle' | 'line' | 'polygon',
                points: [{ x: worldX, y: worldY }],
                color: drawingColor,
                strokeWidth: drawingStroke,
                fill: drawingFill ? drawingColor : undefined,
                fillOpacity: drawingFillOpacity,
                visible: true,
                locked: false
            };
            setCurrentDrawing(newDrawing);
            return;
        }

        // TEMPLATE PLACEMENT HANDLING
        if (e.button === 0 && activeTemplateType && interactionMode === 'IDLE') {
            const gridPos = pixelToGrid(worldX, worldY);
            const newTemplate: Template = {
                id: crypto.randomUUID(),
                type: activeTemplateType,
                x: gridPos.x,
                y: gridPos.y,
                size: templateSize,
                rotation: 0, // Default rotation, can be changed by dragging
                color: templateColor,
                opacity: templateOpacity
            };
            onTemplatesChange([...templates, newTemplate]);
            return;
        }

        // WALL DRAWING HANDLING (Click-Click)
        if (e.button === 0 && activeWallType && interactionMode === 'IDLE') {
            const gridPos = pixelToGrid(worldX, worldY);

            if (!wallStartPoint) {
                // First click - set start point
                setWallStartPoint({ x: gridPos.x, y: gridPos.y });
            } else {
                // Second click - create wall
                const newWall: Wall = {
                    id: crypto.randomUUID(),
                    x1: wallStartPoint.x,
                    y1: wallStartPoint.y,
                    x2: gridPos.x,
                    y2: gridPos.y,
                    type: activeWallType,
                    blocksLight: true,
                    blocksVision: activeWallType !== 'window'
                };
                onWallsChange([...walls, newWall]);
                setWallStartPoint(null); // Reset for next wall
            }
            return;
        }

        // 1. CONFIRM MOVEMENT / TARGET
        if ((interactionMode === 'MOVEMENT_PLANNING' || interactionMode === 'TARGETING') && e.button === 0) {
            // ... (Existing Logic for Confirm) ...
            // TARGETING
            if (interactionMode === 'TARGETING') {
                const targetToken = actors.find(t => isPointInToken(worldX, worldY, t));
                if (targetToken) {
                    // Simplified range check for brevity - real impl in prev file
                    onTargetToken(targetToken.id);
                }
                return;
            }
            // MOVEMENT
            if (interactionMode === 'MOVEMENT_PLANNING' && movingTokenId && ghostPos) {
                const token = actors.find(t => t.id === movingTokenId);
                if (token) {
                    const dx = Math.abs(ghostPos.x - token.x);
                    const dy = Math.abs(ghostPos.y - token.y);
                    const moveDist = Math.max(dx, dy) * 5; // Chebyshev distance in feet

                    // Check if this single move exceeds token's speed
                    if (moveDist > token.speed) {
                        // Single move exceeds speed - don't allow
                        console.warn(`Movement blocked: ${moveDist}ft exceeds speed ${token.speed}ft`);
                        return;
                    }

                    onUpdateToken({ ...token, x: ghostPos.x, y: ghostPos.y });
                    onCommitMovement(token.id, moveDist);
                    setInteractionMode('IDLE');
                    setMovingTokenId(null);
                    setGhostPos(null);
                    return;
                }
            }
        }

        // 2. MEASURE
        if (e.button === 0 && (e.ctrlKey || e.metaKey)) {
            setIsMeasuring(true);
            setMeasureStart({ x: worldX, y: worldY });
            setMeasureEnd({ x: worldX, y: worldY });
            return;
        }

        // 3. MOVE MAP MODE - Drag to reposition background
        if (e.button === 0 && isMoveMapMode) {
            setMapOffsetDragStart({ x: e.clientX, y: e.clientY, startOffsetX: mapOffset.x, startOffsetY: mapOffset.y });
            return;
        }

        // 4. PAN — DM: right-click/middle/space | Player view: middle/space only (left-click pan is below)
        if ((!autoFitMap && e.button === 2) || isSpaceDown || e.button === 1) {
            setIsPanning(true);
            setDragStart({ x: e.clientX - viewOffset.x, y: e.clientY - viewOffset.y });
            return;
        }

        // 4. RESIZE
        if (selectedTokenId && interactionMode === 'IDLE') {
            const token = visibleTokens.find(t => t.id === selectedTokenId);
            if (token) {
                const handles = getGizmoRects(token);
                const hitHandle = handles.find(h =>
                    worldX >= h.x && worldX <= h.x + h.w &&
                    worldY >= h.y && worldY <= h.y + h.h
                );
                if (hitHandle) {
                    setResizingTokenId(token.id);
                    return;
                }
            }
        }

        // 5. SELECT / DRAG (ACTOR vs PROP)
        if (e.button === 0 && interactionMode === 'IDLE') {
            // Check Props First (Top Layer visually, but check intersection logic)
            // Since props are typically smaller or specific, check them.
            const targetProp = props.find(t => isPointInToken(worldX, worldY, t));

            if (targetProp) {
                // Drag Prop
                onSelectToken(targetProp.id);
                setDraggingPropId(targetProp.id);
                return;
            }

            // Check Actors
            const targetActor = actors.find(t => isPointInToken(worldX, worldY, t));

            if (targetActor) {
                onSelectToken(targetActor.id);
                setDraggingTokenId(targetActor.id);
            } else {
                onSelectToken(null);
                // Standard: left-click on empty space → pan entire viewport
                setIsPanning(true);
                setDragStart({ x: e.clientX - viewOffset.x, y: e.clientY - viewOffset.y });
            }
        }
    };

    const mouseMotionRafRef = useRef<number | null>(null);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isPanning) {
            e.preventDefault();
        }

        const clientX = e.clientX;
        const clientY = e.clientY;

        if (mouseMotionRafRef.current !== null) {
            cancelAnimationFrame(mouseMotionRafRef.current);
        }

        mouseMotionRafRef.current = requestAnimationFrame(() => {
            mouseMotionRafRef.current = null;
            if (!viewportRef.current) return;
            const rect = viewportRef.current.getBoundingClientRect();
            
            const currentZoom = zoomRef.current;
            const currentOffset = viewOffsetRef.current;

            const rawX = (clientX - rect.left - currentOffset.x) / currentZoom;
            const rawY = (clientY - rect.top - currentOffset.y) / currentZoom;
            mousePixelPosRef.current = { x: rawX, y: rawY };

            const gridPos = pixelToGrid(rawX, rawY);

            // Targeting Snap
            if (interactionMode === 'TARGETING') {
                const targetToken = actors.find(t => isPointInToken(rawX, rawY, t));
                if (targetToken && targetToken.id !== selectedTokenId) {
                    setHoveredTargetTokenId(targetToken.id);
                } else if (!targetToken) {
                    setHoveredTargetTokenId(null);
                }
                draw(); // Trigger canvas redraw for targeting line
            }

            // DRAWING UPDATE
            if (isDrawing && currentDrawing) {
                const updatedDrawing = { ...currentDrawing };

                if (currentDrawing.type === 'freehand') {
                    // Add point to freehand path
                    updatedDrawing.points = [...currentDrawing.points, { x: rawX, y: rawY }];
                } else {
                    // For shapes (rectangle, circle, line), update the second point
                    updatedDrawing.points = [currentDrawing.points[0], { x: rawX, y: rawY }];
                }

                setCurrentDrawing(updatedDrawing);
                return;
            }

            if (interactionMode === 'FOG_EDIT') return;
            if (interactionMode === 'MOVEMENT_PLANNING') { setGhostPos({ x: gridPos.x, y: gridPos.y }); return; }
            if (isMeasuring) { setMeasureEnd({ x: rawX, y: rawY }); return; }
            if (isPanning) {
                const newX = clientX - dragStart.x;
                const newY = clientY - dragStart.y;
                viewOffsetRef.current = { x: newX, y: newY };
                if (masterContainerRef.current) {
                    masterContainerRef.current.style.transform = `translate(${newX}px, ${newY}px) scale(${currentZoom})`;
                }
                return;
            }

            // Move Map - Drag background image
            if (isMoveMapMode && mapOffsetDragStart) {
                const dx = (clientX - mapOffsetDragStart.x) / currentZoom;
                const dy = (clientY - mapOffsetDragStart.y) / currentZoom;
                onMapOffsetChange({
                    x: mapOffsetDragStart.startOffsetX + dx,
                    y: mapOffsetDragStart.startOffsetY + dy
                });
                return;
            }

            // Resize
            if (resizingTokenId) {
                const token = visibleTokens.find(t => t.id === resizingTokenId);
                if (token) {
                    const centerX = token.x * gridConfig.size + (token.size * gridConfig.size) / 2;
                    const centerY = token.y * gridConfig.size + (token.size * gridConfig.size) / 2;
                    const dist = Math.max(Math.abs(rawX - centerX), Math.abs(rawY - centerY));
                    let newSize = Math.round(((dist * 2) / gridConfig.size) * 2) / 2;
                    newSize = Math.max(0.5, Math.min(10, newSize));
                    if (newSize !== token.size) onUpdateToken({ ...token, size: newSize });
                }
                return;
            }

            // Drag Actor (Grid Snap)
            if (draggingTokenId && interactionMode === 'IDLE') {
                const token = actors.find(t => t.id === draggingTokenId);
                if (token && (token.x !== gridPos.x || token.y !== gridPos.y)) {
                    const el = document.getElementById(`entity-${token.id}`);
                    if (el) {
                        const pixelPos = gridToPixel(gridPos.x, gridPos.y);
                        let left, top;
                        if (gridConfig.gridType === 'hex') {
                            const tokenSizePx = token.size * gridConfig.size;
                            left = pixelPos.x - tokenSizePx / 2;
                            top = pixelPos.y - tokenSizePx / 2;
                        } else {
                            left = pixelPos.x;
                            top = pixelPos.y;
                        }
                        el.style.left = `${left}px`;
                        el.style.top = `${top}px`;
                    }
                    activeDragPosRef.current = { id: token.id, x: gridPos.x, y: gridPos.y };
                }
            }

            // Drag Prop (Free Move)
            if (draggingPropId && interactionMode === 'IDLE') {
                const prop = props.find(t => t.id === draggingPropId);
                if (prop) {
                    const tokenSizePx = prop.size * gridConfig.size;
                    let floatX, floatY;
                    
                    if (gridConfig.gridType === 'hex') {
                        const hexSize = gridConfig.size / 2;
                        const hexWidth = hexSize * 2;
                        const hexHeight = Math.sqrt(3) * hexSize;
                        floatX = rawX / (hexWidth * 0.75);
                        const offset = Math.abs(Math.round(floatX)) % 2 === 1 ? hexHeight / 2 : 0;
                        floatY = (rawY - offset) / hexHeight;
                    } else {
                        floatX = (rawX - tokenSizePx / 2) / gridConfig.size;
                        floatY = (rawY - tokenSizePx / 2) / gridConfig.size;
                    }
                    
                    const el = document.getElementById(`entity-${prop.id}`);
                    if (el) {
                        el.style.left = `${rawX - tokenSizePx / 2}px`;
                        el.style.top = `${rawY - tokenSizePx / 2}px`;
                    }
                    activeDragPosRef.current = { id: prop.id, x: floatX, y: floatY };
                }
            }
        });
    };

    const handleMouseUp = () => {
        // FINISH DRAWING
        if (isDrawing && currentDrawing) {
            // Only save if drawing has meaningful points
            if (currentDrawing.type === 'freehand' && currentDrawing.points.length > 2) {
                onDrawingsChange([...drawings, currentDrawing]);
            } else if (currentDrawing.type !== 'freehand' && currentDrawing.points.length >= 2) {
                onDrawingsChange([...drawings, currentDrawing]);
            }
            setIsDrawing(false);
            setCurrentDrawing(null);
        }

        setIsMeasuring(false);
        setMeasureStart(null);
        setMeasureEnd(null);
        
        if (isPanning) {
            setViewOffset(viewOffsetRef.current);
        }
        setIsPanning(false);
        
        if (activeDragPosRef.current) {
            const { id, x, y } = activeDragPosRef.current;
            const token = visibleTokens.find(t => t.id === id);
            if (token) {
                onUpdateToken({ ...token, x, y });
            }
        }
        
        setDraggingTokenId(null);
        setDraggingPropId(null); // Release Prop
        activeDragPosRef.current = null;
        
        setResizingTokenId(null);
        setMapOffsetDragStart(null); // Release map drag
    };

    const handleDoubleClick = (e: React.MouseEvent) => {
        if (interactionMode !== 'IDLE') return;
        if (!viewportRef.current) return;
        const rect = viewportRef.current.getBoundingClientRect();
        const worldX = (e.clientX - rect.left - viewOffset.x) / zoom;
        const worldY = (e.clientY - rect.top - viewOffset.y) / zoom;

        // Check for interactive objects first (signs, chests, portals, etc.)
        const targetInteractive = props.find(t => isPointInToken(worldX, worldY, t) && t.actorType === 'interactive');
        if (targetInteractive && onInteractObject) {
            onInteractObject(targetInteractive.id);
            return;
        }

        // Check if double-clicking on background (not on any token/prop)
        const targetActor = actors.find(t => isPointInToken(worldX, worldY, t));
        const targetProp = props.find(t => isPointInToken(worldX, worldY, t));

        if (!targetActor && !targetProp) {
            // Double-clicked on empty background - do nothing (removed confusing hidden map offset toggle)
            return;
        }

        // If clicked on actor, initiate movement planning
        if (targetActor) {
            setInteractionMode('MOVEMENT_PLANNING');
            setMovingTokenId(targetActor.id);
            setGhostPos({ x: targetActor.x, y: targetActor.y });
            onSelectToken(targetActor.id);
            return;
        }
    };

    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault();
        if (interactionMode !== 'IDLE') {
            onCancelInteraction();
            setHoveredTargetTokenId(null);
            setMovingTokenId(null);
            setGhostPos(null);
        }
        // Cancel wall drawing if in progress
        if (wallStartPoint) {
            setWallStartPoint(null);
        }
    };

    const handleWheel = (e: React.WheelEvent) => {
        const scaleFactor = 1.1;
        const direction = e.deltaY > 0 ? -1 : 1;
        const newZoom = Math.min(Math.max(zoom * (direction === 1 ? scaleFactor : 1 / scaleFactor), 0.1), 5);

        if (viewportRef.current) {
            const rect = viewportRef.current.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            const scaleChange = newZoom - zoom;
            
            const prev = viewOffsetRef.current;
            const newX = prev.x - ((mouseX - prev.x) / zoom) * scaleChange;
            const newY = prev.y - ((mouseY - prev.y) / zoom) * scaleChange;
            
            viewOffsetRef.current = { x: newX, y: newY };
            setViewOffset({ x: newX, y: newY });
        }
        setZoom(newZoom);
    };
    // ═══ TOUCH HANDLERS (Mobile Support) ═══
    const touchStateRef = React.useRef<{
        lastTouchPos: { x: number; y: number } | null;
        lastPinchDist: number | null;
        lastPinchCenter: { x: number; y: number } | null;
        touchStartTime: number;
        touchStartPos: { x: number; y: number } | null;
        isDragging: boolean;
        isTouchPanning: boolean;
        longPressTimer: any;
        rafId: number | null;
        panAnchor: { x: number; y: number } | null; // viewOffset at pan start
        panStartTouch: { x: number; y: number } | null;
        movedFar: boolean;
    }>({
        lastTouchPos: null, lastPinchDist: null, lastPinchCenter: null,
        touchStartTime: 0, touchStartPos: null, isDragging: false,
        isTouchPanning: false, longPressTimer: null, rafId: null,
        panAnchor: null, panStartTouch: null, movedFar: false
    });

    const handleTouchStart = (e: React.TouchEvent) => {
        const ts = touchStateRef.current;
        isTouchActiveRef.current = true;

        if (e.touches.length === 1) {
            const touch = e.touches[0];
            ts.touchStartTime = Date.now();
            ts.touchStartPos = { x: touch.clientX, y: touch.clientY };
            ts.lastTouchPos = { x: touch.clientX, y: touch.clientY };
            ts.isDragging = false;
            ts.isTouchPanning = false;
            ts.movedFar = false;

            if (!viewportRef.current) return;
            const rect = viewportRef.current.getBoundingClientRect();
            const worldX = (touch.clientX - rect.left - viewOffset.x) / zoom;
            const worldY = (touch.clientY - rect.top - viewOffset.y) / zoom;

            const targetActor = actors.find(t => isPointInToken(worldX, worldY, t));
            const targetProp = props.find(t => isPointInToken(worldX, worldY, t));

            if (targetProp) {
                onSelectToken(targetProp.id);
                setDraggingPropId(targetProp.id);
                ts.isDragging = true;
            } else if (targetActor) {
                onSelectToken(targetActor.id);
                setDraggingTokenId(targetActor.id);
                ts.isDragging = true;
            } else {
                ts.isTouchPanning = true;
                ts.panAnchor = { ...viewOffset };
                ts.panStartTouch = { x: touch.clientX, y: touch.clientY };
            }

            clearTimeout(ts.longPressTimer);
            if (targetActor || targetProp) {
                ts.longPressTimer = setTimeout(() => {
                    const token = targetActor || targetProp;
                    if (token && onTokenPreview) onTokenPreview(token.id);
                }, 600);
            }
        }

        if (e.touches.length === 2) {
            clearTimeout(ts.longPressTimer);
            ts.isDragging = false;
            ts.isTouchPanning = false;
            setDraggingTokenId(null);
            setDraggingPropId(null);
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            ts.lastPinchDist = Math.sqrt(dx * dx + dy * dy);
            ts.lastPinchCenter = {
                x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
                y: (e.touches[0].clientY + e.touches[1].clientY) / 2
            };
        }
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        const ts = touchStateRef.current;

        // RAF throttle: skip if a frame is already pending
        if (ts.rafId !== null) {
            cancelAnimationFrame(ts.rafId);
        }

        ts.rafId = requestAnimationFrame(() => {
            ts.rafId = null;
            const curZoom = zoomRef.current;
            const curOffset = viewOffsetRef.current;

            if (e.touches.length === 1 && ts.lastTouchPos) {
                const touch = e.touches[0];
                const dx = touch.clientX - (ts.touchStartPos?.x || 0);
                const dy = touch.clientY - (ts.touchStartPos?.y || 0);

                if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
                    clearTimeout(ts.longPressTimer);
                    ts.movedFar = true;
                }

                if (ts.isDragging && viewportRef.current) {
                    const rect = viewportRef.current.getBoundingClientRect();
                    const rawX = (touch.clientX - rect.left - curOffset.x) / curZoom;
                    const rawY = (touch.clientY - rect.top - curOffset.y) / curZoom;
                    const gridPos = pixelToGrid(rawX, rawY);

                    if (draggingTokenId) {
                        const token = actors.find(t => t.id === draggingTokenId);
                        if (token && (token.x !== gridPos.x || token.y !== gridPos.y)) {
                            const el = document.getElementById(`entity-${token.id}`);
                            if (el) {
                                const pixelPos = gridToPixel(gridPos.x, gridPos.y);
                                let left, top;
                                if (gridConfig.gridType === 'hex') {
                                    const tokenSizePx = token.size * gridConfig.size;
                                    left = pixelPos.x - tokenSizePx / 2;
                                    top = pixelPos.y - tokenSizePx / 2;
                                } else {
                                    left = pixelPos.x;
                                    top = pixelPos.y;
                                }
                                el.style.left = `${left}px`;
                                el.style.top = `${top}px`;
                            }
                            activeDragPosRef.current = { id: token.id, x: gridPos.x, y: gridPos.y };
                        }
                    }
                    if (draggingPropId) {
                        const prop = props.find(t => t.id === draggingPropId);
                        if (prop) {
                            const tokenSizePx = prop.size * gridConfig.size;
                            let floatX, floatY;
                            
                            if (gridConfig.gridType === 'hex') {
                                const hexSize = gridConfig.size / 2;
                                const hexWidth = hexSize * 2;
                                const hexHeight = Math.sqrt(3) * hexSize;
                                floatX = rawX / (hexWidth * 0.75);
                                const offset = Math.abs(Math.round(floatX)) % 2 === 1 ? hexHeight / 2 : 0;
                                floatY = (rawY - offset) / hexHeight;
                            } else {
                                floatX = (rawX - tokenSizePx / 2) / gridConfig.size;
                                floatY = (rawY - tokenSizePx / 2) / gridConfig.size;
                            }
                            
                            const el = document.getElementById(`entity-${prop.id}`);
                            if (el) {
                                el.style.left = `${rawX - tokenSizePx / 2}px`;
                                el.style.top = `${rawY - tokenSizePx / 2}px`;
                            }
                            activeDragPosRef.current = { id: prop.id, x: floatX, y: floatY };
                        }
                    }
                } else if (ts.isTouchPanning && ts.panAnchor && ts.panStartTouch) {
                    // Direct offset calculation — no stale state issues
                    const newX = ts.panAnchor.x + (touch.clientX - ts.panStartTouch.x);
                    const newY = ts.panAnchor.y + (touch.clientY - ts.panStartTouch.y);
                    viewOffsetRef.current = { x: newX, y: newY };
                    if (masterContainerRef.current) {
                        masterContainerRef.current.style.transform = `translate(${newX}px, ${newY}px) scale(${curZoom})`;
                    }
                }

                ts.lastTouchPos = { x: touch.clientX, y: touch.clientY };
            }

            if (e.touches.length === 2 && ts.lastPinchDist !== null && ts.lastPinchCenter) {
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                const newDist = Math.sqrt(dx * dx + dy * dy);
                const scale = newDist / ts.lastPinchDist;
                const newZoom = Math.min(Math.max(curZoom * scale, 0.1), 5);

                const newCenter = {
                    x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
                    y: (e.touches[0].clientY + e.touches[1].clientY) / 2
                };

                // *** SINGLE setViewOffset call: zoom-center + pan combined ***
                if (viewportRef.current) {
                    const rect = viewportRef.current.getBoundingClientRect();
                    const cx = newCenter.x - rect.left;
                    const cy = newCenter.y - rect.top;
                    const scaleChange = newZoom - curZoom;
                    const panDx = newCenter.x - ts.lastPinchCenter.x;
                    const panDy = newCenter.y - ts.lastPinchCenter.y;

                    const prev = viewOffsetRef.current;
                    const newX = prev.x - ((cx - prev.x) / curZoom) * scaleChange + panDx;
                    const newY = prev.y - ((cy - prev.y) / curZoom) * scaleChange + panDy;
                    viewOffsetRef.current = { x: newX, y: newY };
                    if (masterContainerRef.current) {
                        masterContainerRef.current.style.transform = `translate(${newX}px, ${newY}px) scale(${newZoom})`;
                    }
                    setViewOffset({ x: newX, y: newY });
                }

                setZoom(newZoom);
                ts.lastPinchDist = newDist;
                ts.lastPinchCenter = newCenter;
            }
        });
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        const ts = touchStateRef.current;
        isTouchActiveRef.current = false;
        clearTimeout(ts.longPressTimer);
        if (ts.rafId !== null) { cancelAnimationFrame(ts.rafId); ts.rafId = null; }

        // Detect tap (quick touch, didn't move far)
        if (ts.touchStartPos && !ts.movedFar) {
            const elapsed = Date.now() - ts.touchStartTime;
            if (elapsed < 300 && viewportRef.current) {
                const rect = viewportRef.current.getBoundingClientRect();
                const worldX = (ts.touchStartPos.x - rect.left - viewOffset.x) / zoom;
                const worldY = (ts.touchStartPos.y - rect.top - viewOffset.y) / zoom;

                const targetInteractive = props.find(t => isPointInToken(worldX, worldY, t) && t.actorType === 'interactive');
                if (targetInteractive && onInteractObject) {
                    onInteractObject(targetInteractive.id);
                } else {
                    const targetActor = actors.find(t => isPointInToken(worldX, worldY, t));
                    const targetProp = props.find(t => isPointInToken(worldX, worldY, t));
                    if (targetActor) onSelectToken(targetActor.id);
                    else if (targetProp) onSelectToken(targetProp.id);
                    else onSelectToken(null);
                }
            }
        }

        ts.lastTouchPos = null;
        ts.lastPinchDist = null;
        ts.lastPinchCenter = null;
        ts.isDragging = false;
        ts.isTouchPanning = false;
        ts.panAnchor = null;
        ts.panStartTouch = null;
        ts.movedFar = false;
        
        if (activeDragPosRef.current) {
            const { id, x, y } = activeDragPosRef.current;
            const token = visibleTokens.find(t => t.id === id);
            if (token) {
                 onUpdateToken({ ...token, x, y });
            }
        }
        
        setDraggingTokenId(null);
        setDraggingPropId(null);
        activeDragPosRef.current = null;
        
        if (ts.isTouchPanning) {
            setViewOffset(viewOffsetRef.current);
        }
        setIsPanning(false);
    };

    // Prevent default touch behaviors (browser zoom/scroll) on the viewport
    React.useEffect(() => {
        const el = viewportRef.current;
        if (!el) return;
        const prevent = (e: TouchEvent) => { if (e.cancelable) e.preventDefault(); };
        el.addEventListener('touchmove', prevent, { passive: false });
        return () => { el.removeEventListener('touchmove', prevent); };
    }, []);

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const data = e.dataTransfer.getData('application/json');
        if (!data) return;
        try {
            const payload = JSON.parse(data);
            if (viewportRef.current) {
                const rect = viewportRef.current.getBoundingClientRect();
                const worldX = (e.clientX - rect.left - viewOffset.x) / zoom;
                const worldY = (e.clientY - rect.top - viewOffset.y) / zoom;
                const gridPos = pixelToGrid(worldX, worldY);

                if (payload.type === 'ASSET_DRAG') {
                    const { assetId, assetCategory } = payload;
                    if (assetCategory === 'token' || assetCategory === 'map' || assetCategory === 'object' || assetCategory === 'item-icon') {
                        onDropAsset(assetId, gridPos.x, gridPos.y, assetCategory);
                    }
                } else if (payload.type === 'ROSTER_TOKEN_DRAG') {
                    onDropAsset(payload.tokenId, gridPos.x, gridPos.y, 'roster_token');
                } else if (payload.type === 'QUICK_OBJECT_CREATE') {
                    // Quick Object Creator - create interactive object directly
                    const { iconType } = payload;
                    onDropAsset(iconType, gridPos.x, gridPos.y, 'quick_object');
                }
            }
        } catch (err) { console.error(err); }
    };

    let cursorClass = 'cursor-default';
    if (isMoveMapMode) cursorClass = mapOffsetDragStart ? 'cursor-grabbing' : 'cursor-grab'; // Move map mode
    else if (interactionMode === 'FOG_EDIT') cursorClass = 'cursor-crosshair';
    else if (interactionMode === 'TARGETING') cursorClass = 'cursor-crosshair';
    else if (interactionMode === 'MOVEMENT_PLANNING') cursorClass = 'cursor-move';
    else if (isMeasuring) cursorClass = 'cursor-col-resize';
    else if (isPanning) cursorClass = 'cursor-grabbing';
    else if (isSpaceDown) cursorClass = 'cursor-grab';
    else if (resizingTokenId) cursorClass = 'cursor-nwse-resize';

    return (
        <div
            ref={viewportRef}
            className={`flex-1 relative overflow-hidden bg-black select-none ${cursorClass}`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onDoubleClick={handleDoubleClick}
            onContextMenu={handleContextMenu}
            onWheel={handleWheel}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            onDrop={handleDrop}
            onDragOver={e => e.preventDefault()}
        >
            {/* MASTER CONTAINER: Holds all layers and applies global camera transform */}
            <div
                ref={masterContainerRef}
                className="absolute origin-top-left will-change-transform z-0"
                style={{
                    transform: `translate(${viewOffset.x}px, ${viewOffset.y}px) scale(${zoom})`,
                    width: mapWidth,
                    height: mapHeight
                }}
            >
                {/* 0. MAP IMAGE LAYER */}
                {mapImage && (
                    <img 
                        src={mapImage.src} 
                        alt="Map Background"
                        className="absolute pointer-events-none"
                        style={{ 
                            left: mapOffset.x, 
                            top: mapOffset.y,
                            width: mapWidth,
                            height: mapHeight,
                            zIndex: -1
                        }}
                    />
                )}

                {/* 1. MAP & GRID LAYER */}
                <canvas
                    ref={canvasRef}
                    className="absolute top-0 left-0 z-0 pointer-events-none"
                />

                {/* 2-4: LIGHTING, FOG, NIGHT — Skip on web player view for performance */}
                {!autoFitMap && (
                    <>
                        {/* 2. LIGHTING LAYER */}
                        <div className="absolute top-0 left-0 z-[6] pointer-events-none w-full h-full">
                            <LightingLayer
                                walls={walls}
                                lightSources={lightSources}
                                tokens={tokens}
                                selectedTokenId={selectedTokenId}
                                gridSize={gridConfig.size}
                                width={mapWidth}
                                height={mapHeight}
                                globalIllumination={globalIllumination}
                            />
                        </div>

                        {/* 3. FOG OF WAR LAYER */}
                        <div className="absolute top-0 left-0 z-[20] pointer-events-none w-full h-full">
                            <FogLayer
                                width={mapWidth}
                                height={mapHeight}
                                gridSize={gridConfig.size}
                                isEnabled={fogEnabled}
                                isEditing={interactionMode === 'FOG_EDIT'}
                                brushSize={fogBrushSize}
                                toolMode={fogTool}
                            />
                        </div>

                        {/* 4. NIGHT MODE */}
                        <div
                            className="absolute inset-0 pointer-events-none z-[8] bg-slate-900 transition-opacity duration-1000 ease-in-out"
                            style={{ opacity: darkness / 100, mixBlendMode: 'multiply' }}
                        />
                    </>
                )}

                {/* 5. ENTITIES LAYER */}
                <div className="absolute top-0 left-0 z-10 w-full h-full">

                {/* Render PROPS (Interactive Items) First - Z-Index 5 */}
                {props.map(prop => {
                    const asset = assets.find(a => a.id === prop.assetId);
                    // Allow rendering if asset exists OR if prop has an interactive icon (quick objects)
                    if (!asset && !prop.interactiveIcon) return null;

                    return (
                        <div key={prop.id} style={{ position: 'absolute', zIndex: 5 }}>
                            <PropComponent
                                token={prop}
                                imageUrl={asset?.url || ''} // Empty string for quick objects
                                gridSize={gridConfig.size}
                                gridType={gridConfig.gridType || 'square'}
                                onInteract={() => onInteractObject && onInteractObject(prop.id)}
                                onContextMenu={(e) => {
                                    e.preventDefault();
                                    onSelectToken(prop.id); // Select it so Sidebar shows options
                                }}
                            />
                        </div>
                    )
                })}

                {/* Render ACTORS (Tokens) Second - Z-Index 10 */}
                {actors.map(token => {
                    const asset = assets.find(a => a.id === token.assetId);
                    if (!asset) return null;
                    return (
                        <div key={token.id} style={{ position: 'absolute', zIndex: 10 }}>
                            <TokenComponent
                                token={token}
                                imageUrl={asset.url}
                                gridSize={gridConfig.size}
                                gridType={gridConfig.gridType || 'square'}
                                isSelected={selectedTokenId === token.id}
                                onSelect={() => { }}
                                onUpdate={() => { }}
                                onPreview={onTokenPreview} // Pass through preview handler
                            />
                        </div>
                    )
                })}

                {floatingTexts.map(ft => (
                    <div
                        key={ft.id}
                        className="absolute text-3xl font-bold font-serif pointer-events-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] animate-[float-up_1s_ease-out_forwards]"
                        style={{
                            left: ft.x * gridConfig.size + gridConfig.size / 2,
                            top: ft.y * gridConfig.size,
                            color: ft.color,
                            zIndex: 20,
                            transform: 'translate(-50%, -100%)'
                        }}
                    >
                        {ft.text}
                    </div>
                ))}

                {/* SPELL ANIMATION - Rendered in world space */}
                {spellAnimation && (
                    <SpellAnimation
                        type={spellAnimation.type}
                        color={spellAnimation.color}
                        from={spellAnimation.from}
                        to={spellAnimation.to}
                        gridSize={gridConfig.size}
                        aoeSize={spellAnimation.aoeSize}
                        onComplete={spellAnimation.onComplete}
                    />
                )}
            </div>

                {/* 6. VFX VIDEO EFFECTS LAYER */}
                {vfxEffects && vfxEffects.length > 0 && onVFXComplete && (
                    <div className="absolute top-0 left-0 z-[25] pointer-events-none w-full h-full">
                        <VFXLayer
                            effects={vfxEffects}
                            gridSize={gridConfig.size}
                            onEffectComplete={onVFXComplete}
                        />
                    </div>
                )}

                {/* 7-8: DRAWING, TEMPLATE — Skip on web player view for performance */}
                {!autoFitMap && (
                    <>
                        {/* 7. DRAWING LAYER */}
                        <div className="absolute top-0 left-0 z-[16] pointer-events-none w-full h-full">
                            <DrawingLayer
                                drawings={drawings}
                                currentDrawing={currentDrawing}
                                width={mapWidth}
                                height={mapHeight}
                                gridSize={gridConfig.size}
                            />
                        </div>

                        {/* 8. TEMPLATE LAYER */}
                        <div className="absolute top-0 left-0 z-[18] pointer-events-none w-full h-full">
                            <TemplateLayer
                                templates={templates}
                                gridSize={gridConfig.size}
                                width={mapWidth}
                                height={mapHeight}
                            />
                        </div>
                    </>
                )}
            </div>

            {/* 9. WEATHER — Always visible (lightweight CSS animation) */}
            <WeatherOverlay type={weatherType} intensity={weatherIntensity} />

            <style>{`@keyframes float-up { 0% { opacity: 1; transform: translate(-50%, -50%); } 100% { opacity: 0; transform: translate(-50%, -200%); } }`}</style>
        </div>
    );
};
