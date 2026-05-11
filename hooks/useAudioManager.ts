import { useState, useRef, useCallback, useEffect } from 'react';
import { Asset } from '../types';

/**
 * Represents an actively playing audio track
 */
export interface PlayingTrack {
    id: string;
    assetId: string;
    name: string;
    url: string;
    category: 'music' | 'ambience' | 'sfx';
    volume: number;
    loop: boolean;
    audio: HTMLAudioElement;
}

/**
 * Hook for managing multiple simultaneous audio tracks
 * Supports play, stop, volume control, and looping for Music, Ambience, and SFX
 */
export function useAudioManager() {
    const [playingTracks, setPlayingTracks] = useState<PlayingTrack[]>([]);
    const trackIdCounter = useRef(0);

    /**
     * Start playing an audio track
     */
    const playTrack = useCallback((asset: Asset, volume: number = 0.5, loop: boolean = true) => {
        // Check if this asset is already playing
        const existingTrack = playingTracks.find(t => t.assetId === asset.id);
        if (existingTrack) {
            console.log('[AudioManager] Track already playing:', asset.name);
            return existingTrack.id;
        }

        // Create audio element
        const audio = new Audio(asset.url);
        audio.volume = Math.max(0, Math.min(1, volume));
        audio.loop = loop;

        // Generate unique track ID
        const trackId = `track-${++trackIdCounter.current}`;

        const newTrack: PlayingTrack = {
            id: trackId,
            assetId: asset.id,
            name: asset.name,
            url: asset.url,
            category: asset.category as 'music' | 'ambience' | 'sfx',
            volume,
            loop,
            audio
        };

        // Handle track ended event (only matters if loop is false)
        audio.addEventListener('ended', () => {
            if (!audio.loop) {
                setPlayingTracks(prev => prev.filter(t => t.id !== trackId));
            }
        });

        // Start playing
        audio.play().catch(err => {
            console.warn('[AudioManager] Play error:', err.message);
        });

        setPlayingTracks(prev => [...prev, newTrack]);
        console.log('[AudioManager] Started playing:', asset.name, '| Loop:', loop);

        return trackId;
    }, [playingTracks]);

    /**
     * Stop a specific track
     */
    const stopTrack = useCallback((trackId: string) => {
        setPlayingTracks(prev => {
            const track = prev.find(t => t.id === trackId);
            if (track) {
                track.audio.pause();
                track.audio.currentTime = 0;
                console.log('[AudioManager] Stopped track:', track.name);
            }
            return prev.filter(t => t.id !== trackId);
        });
    }, []);

    /**
     * Update track settings (volume, loop)
     */
    const updateTrack = useCallback((trackId: string, updates: { volume?: number; loop?: boolean }) => {
        setPlayingTracks(prev => prev.map(track => {
            if (track.id === trackId) {
                if (updates.volume !== undefined) {
                    track.audio.volume = Math.max(0, Math.min(1, updates.volume));
                    track.volume = updates.volume;
                }
                if (updates.loop !== undefined) {
                    track.audio.loop = updates.loop;
                    track.loop = updates.loop;
                }
                console.log('[AudioManager] Updated track:', track.name, updates);
            }
            return track;
        }));
    }, []);

    /**
     * Stop all playing tracks
     */
    const stopAll = useCallback(() => {
        playingTracks.forEach(track => {
            track.audio.pause();
            track.audio.currentTime = 0;
        });
        setPlayingTracks([]);
        console.log('[AudioManager] Stopped all tracks');
    }, [playingTracks]);

    /**
     * Check if a specific asset is currently playing
     */
    const isPlaying = useCallback((assetId: string) => {
        return playingTracks.some(t => t.assetId === assetId);
    }, [playingTracks]);

    /**
     * Get track by asset ID
     */
    const getTrackByAssetId = useCallback((assetId: string) => {
        return playingTracks.find(t => t.assetId === assetId);
    }, [playingTracks]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            playingTracks.forEach(track => {
                track.audio.pause();
                track.audio.currentTime = 0;
            });
        };
    }, []);

    return {
        playingTracks,
        playTrack,
        stopTrack,
        updateTrack,
        stopAll,
        isPlaying,
        getTrackByAssetId
    };
}
