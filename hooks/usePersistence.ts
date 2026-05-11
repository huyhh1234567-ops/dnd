
import React, { useState, useEffect, useRef } from 'react';
import { Asset, Token, GridConfig, AudioChannel, WeatherType, Drawing, Template, Wall, LightSource } from '../types';
import * as DB from '../utils/storage';

interface AppState {
  assets: Asset[];
  tokens: Token[];
  gridConfig: GridConfig;
  weather: { type: WeatherType, intensity: number };
  audioChannels: AudioChannel[];
  mapAssetId: string | null;
  drawings: Drawing[];
  templates: Template[];
  walls: Wall[];
  lightSources: LightSource[];
}

interface PersistenceActions {
  setAssets: React.Dispatch<React.SetStateAction<Asset[]>>;
  setTokens: React.Dispatch<React.SetStateAction<Token[]>>;
  setGridConfig: React.Dispatch<React.SetStateAction<GridConfig>>;
  setWeather: React.Dispatch<React.SetStateAction<{ type: WeatherType, intensity: number }>>;
  setAudioChannels: React.Dispatch<React.SetStateAction<AudioChannel[]>>;
  setMapAssetId: React.Dispatch<React.SetStateAction<string | null>>;
  setDrawings: React.Dispatch<React.SetStateAction<Drawing[]>>;
  setTemplates: React.Dispatch<React.SetStateAction<Template[]>>;
  setWalls: React.Dispatch<React.SetStateAction<Wall[]>>;
  setLightSources: React.Dispatch<React.SetStateAction<LightSource[]>>;
}

export const usePersistence = (
  currentState: AppState,
  setters: PersistenceActions
) => {
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'loading' | 'error'>('idle');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const isLoaded = useRef(false);
  const saveTimeout = useRef<number | undefined>(undefined);

  // --- 1. LOAD ON MOUNT ---
  useEffect(() => {
    const loadCampaign = async () => {
      setStatus('loading');
      try {
        // 1. Load JSON State from LocalStorage
        const json = localStorage.getItem('vtt_campaign_state');
        if (!json) {
          isLoaded.current = true;
          setStatus('idle');
          return;
        }

        const state = JSON.parse(json);

        // 2. Rehydrate Assets (Fetch Blobs from IndexedDB)
        const restoredAssets: Asset[] = [];
        const storedAssetsMeta = state.assets || [];

        for (const meta of storedAssetsMeta) {
          try {
            const record = await DB.getAssetFromDB(meta.id);
            if (record && record.blob) {
              restoredAssets.push({
                id: record.id,
                name: record.name,
                type: record.type as any,
                category: record.category,
                url: URL.createObjectURL(record.blob) // Regenerate URL
              });
            } else if (meta.url) {
              // Built-in asset (no blob in IndexedDB) — use saved static URL
              restoredAssets.push({
                id: meta.id,
                name: meta.name,
                type: meta.type,
                category: meta.category,
                url: meta.url
              });
            }
          } catch (e) {
            console.warn(`Failed to restore asset ${meta.id}`, e);
            // Still try to restore from saved URL
            if (meta.url) {
              restoredAssets.push({
                id: meta.id,
                name: meta.name,
                type: meta.type,
                category: meta.category,
                url: meta.url
              });
            }
          }
        }

        // 3. Apply State with Sanitization for Old Data
        const sanitizedTokens = (state.tokens || []).map((t: any) => ({
          ...t,
          // Ensure spellSlots exists if missing
          spellSlots: t.spellSlots || {},
          // Ensure skills exists if missing
          skills: t.skills || {},
          // Ensure inventory exists
          inventory: t.inventory || []
        }));

        setters.setAssets(restoredAssets);
        setters.setTokens(sanitizedTokens);
        setters.setGridConfig(state.gridConfig || { size: 50, opacity: 0.3, color: '#ffffff', showCoordinates: true, gridType: 'square' });
        setters.setWeather(state.weather || { type: 'none', intensity: 50 });

        // MIGRATE AUDIO CHANNELS: old format -> new format
        const migratedChannels = (state.audioChannels || []).map((ch: any) => {
          // If already in new format (has tracks array), keep it
          if (ch.tracks && Array.isArray(ch.tracks)) {
            return ch;
          }

          // Old format: { id, assetId, volume, playing }
          // Convert to: { id, tracks: [] }
          console.log('[Migration] Converting old AudioChannel format:', ch.id);
          return {
            id: ch.id,
            tracks: [] // Reset to empty, user will need to add tracks again
          };
        });

        setters.setAudioChannels(migratedChannels);
        setters.setMapAssetId(state.mapAssetId || null);
        setters.setDrawings(state.drawings || []);
        setters.setTemplates(state.templates || []);
        setters.setWalls(state.walls || []);
        setters.setLightSources(state.lightSources || []);

        isLoaded.current = true;
        setStatus('idle');
      } catch (err) {
        console.error("Load failed", err);
        setStatus('error');
        isLoaded.current = true; // allow app to continue even if load fails
      }
    };

    loadCampaign();
  }, []); // Empty dependency array = run once on mount

  // --- 2. AUTO-SAVE DEBOUNCER ---
  useEffect(() => {
    if (!isLoaded.current) return; // Don't save empty state while loading

    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    setStatus('saving');

    saveTimeout.current = window.setTimeout(async () => {
      try {
        const stateToSave = {
          tokens: currentState.tokens,
          gridConfig: currentState.gridConfig,
          weather: currentState.weather,
          audioChannels: currentState.audioChannels.map(ch => ({
            id: ch.id,
            tracks: ch.tracks.map(t => ({ ...t, playing: false })) // Don't auto-play on reload
          })),
          mapAssetId: currentState.mapAssetId,
          drawings: currentState.drawings,
          templates: currentState.templates,
          walls: currentState.walls,
          lightSources: currentState.lightSources,
          assets: currentState.assets.map(a => ({
            id: a.id,
            name: a.name,
            type: a.type,
            category: a.category,
            url: a.url // Preserve URL for built-in assets that have no IndexedDB blob
          }))
        };

        localStorage.setItem('vtt_campaign_state', JSON.stringify(stateToSave));
        setLastSaved(new Date());
        setStatus('saved');

        // Revert status to idle after a moment
        setTimeout(() => setStatus('idle'), 2000);
      } catch (e) {
        console.error("Auto-save failed", e);
        setStatus('error');
      }
    }, 2000); // 2 Second Debounce

    return () => clearTimeout(saveTimeout.current);
  }, [
    currentState.tokens,
    currentState.gridConfig,
    currentState.weather,
    currentState.audioChannels,
    currentState.mapAssetId,
    currentState.drawings,
    currentState.templates,
    currentState.walls,
    currentState.lightSources,
    currentState.assets.length
  ]);


  // --- 3. EXPORT / IMPORT / RESET ---

  const exportCampaign = async () => {
    setStatus('saving');
    try {
      const dbAssets = await DB.getAllAssetsFromDB();

      // Convert all Blobs to Base64 for a single JSON file
      const serializedAssets = await Promise.all(dbAssets.map(async (record) => ({
        ...record,
        base64: await DB.blobToBase64(record.blob)
      })));

      const exportData = {
        version: 1,
        timestamp: new Date().toISOString(),
        state: {
          tokens: currentState.tokens,
          gridConfig: currentState.gridConfig,
          weather: currentState.weather,
          mapAssetId: currentState.mapAssetId,
          audioChannels: currentState.audioChannels,
          drawings: currentState.drawings,
          templates: currentState.templates,
          walls: currentState.walls,
          lightSources: currentState.lightSources
        },
        assets: serializedAssets
      };

      const blob = new Blob([JSON.stringify(exportData)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Maestro_Campaign_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatus('idle');
    } catch (e) {
      console.error("Export failed", e);
      alert("Export failed. Check console.");
      setStatus('error');
    }
  };

  const importCampaign = async (file: File) => {
    setStatus('loading');
    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (!data.state || !data.assets) throw new Error("Invalid Save File");

      // 1. Clear current DB
      await DB.clearAssetDB();

      // 2. Restore Assets to IDB and State
      const newAssets: Asset[] = [];
      for (const record of data.assets) {
        const blob = await DB.base64ToBlob(record.base64);
        // Save to IDB
        await DB.saveAssetToDB({
          id: record.id,
          name: record.name,
          type: record.type,
          category: record.category,
          url: ''
        }, blob);

        // Add to State
        newAssets.push({
          id: record.id,
          name: record.name,
          type: record.type,
          category: record.category,
          url: URL.createObjectURL(blob)
        });
      }

      // 3. Restore State with Sanitization
      const sanitizedTokens = (data.state.tokens || []).map((t: any) => ({
        ...t,
        spellSlots: t.spellSlots || {},
        skills: t.skills || {},
        inventory: t.inventory || []
      }));

      setters.setAssets(newAssets);
      setters.setTokens(sanitizedTokens);
      setters.setGridConfig(data.state.gridConfig);
      setters.setWeather(data.state.weather);
      setters.setMapAssetId(data.state.mapAssetId);
      setters.setAudioChannels(data.state.audioChannels);
      setters.setDrawings(data.state.drawings || []);
      setters.setTemplates(data.state.templates || []);
      setters.setWalls(data.state.walls || []);
      setters.setLightSources(data.state.lightSources || []);

      // 4. Update LocalStorage
      localStorage.setItem('vtt_campaign_state', JSON.stringify({
        ...data.state,
        tokens: sanitizedTokens,
        assets: newAssets.map(a => ({ id: a.id, name: a.name, type: a.type, category: a.category }))
      }));

      alert("Campaign Imported Successfully!");
      setStatus('idle');
    } catch (e) {
      console.error("Import failed", e);
      alert("Import failed. File might be corrupted.");
      setStatus('error');
    }
  };

  const resetCampaign = async () => {
    if (!window.confirm("Are you sure? This will delete all data.")) return;
    await DB.clearAssetDB();
    localStorage.removeItem('vtt_campaign_state');
    window.location.reload();
  };

  return {
    status,
    lastSaved,
    exportCampaign,
    importCampaign,
    resetCampaign
  };
};
