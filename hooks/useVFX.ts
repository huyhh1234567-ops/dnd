import { useState, useCallback } from 'react';

export interface VFXEffect {
    id: string;
    x: number;           // Grid position
    y: number;
    videoUrl: string;
    scale?: number;      // Default 1
}

let effectIdCounter = 0;

/**
 * Hook for managing VFX video effects on the map
 * 
 * Usage in App.tsx:
 * ```tsx
 * const { activeEffects, playVFX, clearEffect } = useVFX();
 * 
 * // When casting spell with vfxAssetId:
 * playVFX(targetX, targetY, vfxAsset.url, { scale: 2 });
 * 
 * // Pass to Stage:
 * <Stage ... vfxEffects={activeEffects} onVFXComplete={clearEffect} />
 * ```
 */
export function useVFX() {
    const [activeEffects, setActiveEffects] = useState<VFXEffect[]>([]);

    const playVFX = useCallback((
        x: number,
        y: number,
        videoUrl: string,
        options?: { scale?: number }
    ) => {
        const effect: VFXEffect = {
            id: `vfx-${Date.now()}-${effectIdCounter++}`,
            x,
            y,
            videoUrl,
            scale: options?.scale ?? 1
        };

        setActiveEffects(prev => [...prev, effect]);

        console.log(`[VFX] Playing effect at (${x}, ${y}):`, videoUrl);
    }, []);

    const clearEffect = useCallback((effectId: string) => {
        setActiveEffects(prev => prev.filter(e => e.id !== effectId));
        console.log(`[VFX] Effect ${effectId} completed and removed`);
    }, []);

    const clearAllEffects = useCallback(() => {
        setActiveEffects([]);
    }, []);

    return {
        activeEffects,
        playVFX,
        clearEffect,
        clearAllEffects
    };
}
