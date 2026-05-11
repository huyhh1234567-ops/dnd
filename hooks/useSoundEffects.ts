import { useCallback } from 'react';

/**
 * Normalize spell/action/weather name to snake_case filename
 * Example: "Fire Bolt" -> "fire_bolt", "Rain" -> "rain"
 */
const normalizeToFilename = (name: string): string => {
    return name
        .toLowerCase()
        .replace(/\s*\(.*?\)\s*/g, '')      // Remove parenthetical content
        .replace(/['']/g, '')                // Remove apostrophes
        .replace(/[^a-z0-9\s]/g, '')         // Remove special characters
        .trim()
        .replace(/\s+/g, '_');               // Replace spaces with underscores
};

/**
 * Auto-load all sound files from ./assets/ directories
 */
const loadSoundEffects = () => {
    try {
        // Load Weather Sounds
        const weatherModules = import.meta.glob('../assets/Weather Sound/**/*.{mp3,wav,ogg}', {
            eager: true,
            query: '?url',
            import: 'default'
        }) as Record<string, string>;

        // Load Activity Sounds (for spells and actions)
        const activityModules = import.meta.glob('../assets/Activitie Sound/**/*.{mp3,wav,ogg}', {
            eager: true,
            query: '?url',
            import: 'default'
        }) as Record<string, string>;

        const weatherMap: Record<string, string> = {};
        const activityMap: Record<string, string> = {};

        // Build weather sound map
        for (const path in weatherModules) {
            const filename = path.split('/').pop()?.replace(/\.(mp3|wav|ogg)$/i, '') || '';
            if (filename) {
                weatherMap[filename.toLowerCase()] = weatherModules[path];
            }
        }

        // Build activity sound map
        for (const path in activityModules) {
            const filename = path.split('/').pop()?.replace(/\.(mp3|wav|ogg)$/i, '') || '';
            if (filename) {
                activityMap[filename.toLowerCase()] = activityModules[path];
            }
        }

        console.log('[Sound] Loaded Weather Sounds:', Object.keys(weatherMap));
        console.log('[Sound] Loaded Activity Sounds:', Object.keys(activityMap));

        return { weatherMap, activityMap };
    } catch (error) {
        console.warn('[Sound] Failed to load sound effects:', error);
        return { weatherMap: {}, activityMap: {} };
    }
};

const { weatherMap: WEATHER_SOUNDS, activityMap: ACTIVITY_SOUNDS } = loadSoundEffects();

/**
 * Global audio cache shared across all hook instances
 * This ensures we can stop sounds even if they were started from a different component instance
 */
const globalAudioCache = new Map<string, HTMLAudioElement>();

/**
 * Hook for playing sound effects
 * Provides centralized sound management with auto-loading from assets
 */
export function useSoundEffects() {

    /**
     * Play a sound effect
     * @param soundUrl URL of the sound file
     * @param volume Volume level (0.0 to 1.0)
     * @param loop Whether to loop the sound
     */
    const playSound = useCallback((soundUrl: string, volume: number = 0.5, loop: boolean = false) => {
        try {
            // Get or create audio element
            let audio = globalAudioCache.get(soundUrl);

            if (!audio) {
                audio = new Audio(soundUrl);
                globalAudioCache.set(soundUrl, audio);
            }

            audio.volume = Math.max(0, Math.min(1, volume));
            audio.loop = loop;
            audio.currentTime = 0; // Reset to start

            audio.play().catch(err => {
                console.warn('[Sound] Play error:', err.message);
            });

            return audio;
        } catch (error) {
            console.warn('[Sound] Error playing sound:', error);
            return null;
        }
    }, []);

    /**
     * Stop a sound effect
     */
    const stopSound = useCallback((soundUrl: string) => {
        const audio = globalAudioCache.get(soundUrl);
        if (audio) {
            audio.pause();
            audio.currentTime = 0;
        }
    }, []);

    /**
     * Play weather sound by weather type
     */
    const playWeatherSound = useCallback((weatherType: string, volume: number = 0.3) => {
        const normalized = normalizeToFilename(weatherType);
        const soundUrl = WEATHER_SOUNDS[normalized];

        if (soundUrl) {
            console.log('[Sound] Playing weather sound:', weatherType, '->', normalized);
            return playSound(soundUrl, volume, true); // Loop weather sounds
        } else {
            console.log('[Sound] No weather sound found for:', weatherType);
            return null;
        }
    }, [playSound]);

    /**
     * Stop weather sound by weather type
     */
    const stopWeatherSound = useCallback((weatherType: string) => {
        const normalized = normalizeToFilename(weatherType);
        const soundUrl = WEATHER_SOUNDS[normalized];

        if (soundUrl) {
            console.log('[Sound] Stopping weather sound:', weatherType, '->', normalized);
            stopSound(soundUrl);
        }
    }, [stopSound]);

    /**
     * Play spell/action sound by spell name
     */
    const playSpellSound = useCallback((spellName: string, volume: number = 0.6) => {
        const normalized = normalizeToFilename(spellName);
        const soundUrl = ACTIVITY_SOUNDS[normalized];

        if (soundUrl) {
            console.log('[Sound] Playing spell sound:', spellName, '->', normalized);
            return playSound(soundUrl, volume, false);
        } else {
            console.log('[Sound] No spell sound found for:', spellName);
            return null;
        }
    }, [playSound]);

    /**
     * Stop all sounds
     */
    const stopAllSounds = useCallback(() => {
        globalAudioCache.forEach((audio) => {
            audio.pause();
            audio.currentTime = 0;
        });
    }, []);

    return {
        playSound,
        stopSound,
        playWeatherSound,
        stopWeatherSound,
        playSpellSound,
        stopAllSounds,
        // Expose maps for debugging
        availableWeatherSounds: Object.keys(WEATHER_SOUNDS),
        availableSpellSounds: Object.keys(ACTIVITY_SOUNDS)
    };
}
