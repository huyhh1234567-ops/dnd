import React, { useState, useEffect } from 'react';
import { ScenePackage, Token, GridConfig, WeatherType, Drawing, Template, Wall, LightSource } from '../types';
import * as DB from '../utils/storage';

interface UseSceneManagerProps {
    tokens: Token[];
    gridConfig: GridConfig;
    mapAssetId: string | null;
    weather: { type: WeatherType, intensity: number };
    drawings: Drawing[];
    templates: Template[];
    walls: Wall[];
    lightSources: LightSource[];
    setTokens: React.Dispatch<React.SetStateAction<Token[]>>;
    setGridConfig: React.Dispatch<React.SetStateAction<GridConfig>>;
    setMapAssetId: React.Dispatch<React.SetStateAction<string | null>>;
    setWeather: React.Dispatch<React.SetStateAction<{ type: WeatherType, intensity: number }>>;
    setDrawings: React.Dispatch<React.SetStateAction<Drawing[]>>;
    setTemplates: React.Dispatch<React.SetStateAction<Template[]>>;
    setWalls: React.Dispatch<React.SetStateAction<Wall[]>>;
    setLightSources: React.Dispatch<React.SetStateAction<LightSource[]>>;
}

export const useSceneManager = ({
    tokens, gridConfig, mapAssetId, weather, drawings, templates, walls, lightSources,
    setTokens, setGridConfig, setMapAssetId, setWeather, setDrawings, setTemplates, setWalls, setLightSources
}: UseSceneManagerProps) => {
    const [scenes, setScenes] = useState<ScenePackage[]>([]);
    const [loading, setLoading] = useState(false);

    // Initial Load of Scenes
    useEffect(() => {
        loadScenesList();
    }, []);

    const loadScenesList = async () => {
        try {
            const list = await DB.getAllScenesFromDB();
            setScenes(list.sort((a, b) => b.timestamp - a.timestamp));
        } catch (e) {
            console.error("Failed to load scenes", e);
        }
    };

    const saveSnapshot = async (name: string) => {
        if (!name.trim()) return;

        // 1. Filter out Players (Only Monsters & Objects)
        const entities = tokens.filter(t => t.actorType !== 'player');

        const newScene: ScenePackage = {
            id: crypto.randomUUID(),
            name,
            timestamp: Date.now(),
            mapAssetId,
            gridConfig,
            weather,
            entities,
            drawings,
            templates,
            walls,
            lightSources
        };

        await DB.saveSceneToDB(newScene);
        await loadScenesList();
    };

    const activateScene = async (sceneId: string) => {
        const scene = scenes.find(s => s.id === sceneId);
        if (!scene) return;

        try {
            setLoading(true);

            // 1. Preserve Players
            const currentPlayers = tokens.filter(t => t.actorType === 'player');

            // 2. Regenerate IDs for Scene Entities to prevent conflicts
            const entities = scene.entities || [];
            const newEntities = entities.map(e => ({
                ...e,
                id: crypto.randomUUID(),
            }));

            // 3. Apply State (with defensive defaults for old scene data)
            setMapAssetId(scene.mapAssetId ?? null);
            if (scene.gridConfig) setGridConfig(scene.gridConfig);
            setWeather(scene.weather && typeof scene.weather === 'object' && 'type' in scene.weather
                ? scene.weather
                : { type: 'none' as WeatherType, intensity: 50 }
            );
            setDrawings(scene.drawings || []);
            setTemplates(scene.templates || []);
            setWalls(scene.walls || []);
            setLightSources(scene.lightSources || []);

            // Merge
            setTokens([...currentPlayers, ...newEntities]);
        } catch (err) {
            console.error('[SceneManager] Failed to activate scene:', err);
        } finally {
            setLoading(false);
        }
    };

    const deleteScene = async (id: string) => {
        if (!window.confirm("Xóa scene này?")) return;
        await DB.deleteSceneFromDB(id);
        await loadScenesList();
    };

    return {
        scenes,
        saveSnapshot,
        activateScene,
        deleteScene,
        loading
    };
};