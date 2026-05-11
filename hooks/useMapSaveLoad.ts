import { useCallback } from 'react';

export interface SavedMapData {
    id: string;
    name: string;
    savedAt: number;
    background: string | null;
    tokens: any[];
    walls: any[];
    lightSources: any[];
    fogOfWar: any;
    combatState: any;
    gridSettings: {
        cellSize: number;
        opacity: number;
        color: string;
        type: 'square' | 'hex';
    };
    weatherSettings: any;
}

const STORAGE_KEY = 'vtt_saved_maps';
const CURRENT_MAP_KEY = 'vtt_current_map_id';

export function useMapSaveLoad() {
    const getAllMaps = useCallback((): SavedMapData[] => {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading maps:', error);
            return [];
        }
    }, []);

    const saveMap = useCallback((mapData: Omit<SavedMapData, 'savedAt'>) => {
        try {
            const maps = getAllMaps();
            const existingIndex = maps.findIndex(m => m.id === mapData.id);

            const savedMap: SavedMapData = {
                ...mapData,
                savedAt: Date.now(),
            };

            if (existingIndex >= 0) {
                maps[existingIndex] = savedMap;
            } else {
                maps.push(savedMap);
            }

            localStorage.setItem(STORAGE_KEY, JSON.stringify(maps));
            localStorage.setItem(CURRENT_MAP_KEY, mapData.id);

            return true;
        } catch (error) {
            console.error('Error saving map:', error);
            return false;
        }
    }, [getAllMaps]);

    const loadMap = useCallback((mapId: string): SavedMapData | null => {
        try {
            const maps = getAllMaps();
            const map = maps.find(m => m.id === mapId);

            if (map) {
                localStorage.setItem(CURRENT_MAP_KEY, mapId);
            }

            return map || null;
        } catch (error) {
            console.error('Error loading map:', error);
            return null;
        }
    }, [getAllMaps]);

    const deleteMap = useCallback((mapId: string) => {
        try {
            const maps = getAllMaps();
            const filtered = maps.filter(m => m.id !== mapId);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));

            const currentId = localStorage.getItem(CURRENT_MAP_KEY);
            if (currentId === mapId) {
                localStorage.removeItem(CURRENT_MAP_KEY);
            }

            return true;
        } catch (error) {
            console.error('Error deleting map:', error);
            return false;
        }
    }, [getAllMaps]);

    const getCurrentMapId = useCallback((): string | null => {
        return localStorage.getItem(CURRENT_MAP_KEY);
    }, []);

    return {
        getAllMaps,
        saveMap,
        loadMap,
        deleteMap,
        getCurrentMapId,
    };
}
