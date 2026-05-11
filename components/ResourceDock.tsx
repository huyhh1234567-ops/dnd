import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Asset, AssetType, WeatherType, ScenePackage } from '../types';
import { Map, User, Music, Upload, Play, Pause, Trash2, GripVertical, CheckCircle, CloudSun, Box, Clapperboard, Save, PlayCircle, XCircle, Shield, Sparkles, FolderOpen, Search, X } from 'lucide-react';
import { WeatherControls } from './WeatherControls';

interface ResourceDockProps {
    assets: Asset[];
    onUpload: (files: FileList, type: AssetType, category?: string) => void;
    onRemoveAsset: (id: string) => void;
    onSetMap: (assetId: string | null) => void;
    currentMapId: string | null;
    // Weather Props
    weatherType: WeatherType;
    setWeatherType: (t: WeatherType) => void;
    intensity: number;
    setIntensity: (n: number) => void;
    darkness: number;
    setDarkness: (n: number) => void;
    // Scene Props
    scenes: ScenePackage[];
    onSaveScene: (name: string) => void;
    onActivateScene: (id: string) => void;
    onDeleteScene: (id: string) => void;
    // Bestiary
    onOpenBestiary?: () => void;
    // Character Creator
    onOpenCharacterCreator?: () => void;
}

export const ResourceDock: React.FC<ResourceDockProps> = ({
    assets, onUpload, onRemoveAsset, onSetMap, currentMapId,
    weatherType, setWeatherType, intensity, setIntensity, darkness, setDarkness,
    scenes, onSaveScene, onActivateScene, onDeleteScene,
    onOpenBestiary,
    onOpenCharacterCreator
}) => {
    const [activeTab, setActiveTab] = useState<'maps' | 'tokens' | 'objects' | 'items' | 'audio' | 'atmosphere' | 'scenes' | 'vfx'>('tokens');
    const [audioPreviewId, setAudioPreviewId] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [newSceneName, setNewSceneName] = useState('');
    const [selectedParentScene, setSelectedParentScene] = useState<string>('');
    const [showSceneInput, setShowSceneInput] = useState(false);
    const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});
    const sceneNameInputRef = useRef<HTMLInputElement>(null);

    // Force focus scene name input (autoFocus may not work in Electron)
    useEffect(() => {
        if (showSceneInput && sceneNameInputRef.current) {
            setTimeout(() => sceneNameInputRef.current?.focus(), 50);
        }
    }, [showSceneInput]);

    // Map Browser State
    const [browserPath, setBrowserPath] = useState<string>(''); // Relative to assets/Map
    const [browserContent, setBrowserContent] = useState<{ folders: string[], files: { name: string, path: string }[] }>({ folders: [], files: [] });

    const refreshBrowser = useCallback(() => {
        if (window.electronAPI) {
            window.electronAPI.browseMapFolder(browserPath)
                .then(setBrowserContent)
                .catch(err => console.error("Failed to browse map folder:", err));
        }
    }, [browserPath]);

    useEffect(() => {
        if (activeTab === 'maps') {
            refreshBrowser();
        }
    }, [activeTab, browserPath, refreshBrowser]);

    const navigateUp = () => {
        const parts = browserPath.split(/[/\\]/);
        parts.pop();
        setBrowserPath(parts.join('/'));
    };

    const navigateInto = (folderName: string) => {
        setBrowserPath(prev => prev ? `${prev}/${folderName}` : folderName);
    };

    const handleLocalMapSelect = async (filePath: string) => {
        if (!window.electronAPI) return;

        try {
            const buffer = await window.electronAPI.readMapFile(filePath);
            if (!buffer) throw new Error("Failed to read file buffer");

            const blob = new Blob([new Uint8Array(buffer)]);
            const fileName = filePath.split(/[/\\]/).pop() || 'Local Map';
            const ext = fileName.split('.').pop()?.toLowerCase();
            const mimeType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : ext === 'gif' ? 'image/gif' : 'image/jpeg';

            const file = new File([blob], fileName, { type: mimeType });
            const dataTransfer = new DataTransfer();
            dataTransfer.items.add(file);

            // Upload the map - it will auto-set as background in onUpload handler
            onUpload(dataTransfer.files, 'image', 'map');
        } catch (e) {
            console.error("Failed to load local map", e);
            alert("Failed to load map file.");
        }
    };

    // Helper to trigger file input
    const fileInputRef = useRef<HTMLInputElement>(null);
    const folderInputRef = useRef<HTMLInputElement>(null);
    const [uploadCategory, setUploadCategory] = useState<string>('');
    const [isDropZoneActive, setIsDropZoneActive] = useState(false);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            // Determine type based on tab
            let type: 'image' | 'audio' | 'video' = 'image';
            if (activeTab === 'audio') type = 'audio';
            else if (activeTab === 'vfx') type = 'video';

            // Determine Category
            let category = uploadCategory;
            if (activeTab === 'maps') category = 'map';
            else if (activeTab === 'tokens') category = 'token';
            else if (activeTab === 'objects') category = 'object';
            else if (activeTab === 'items') category = 'item-icon';
            else if (activeTab === 'vfx') category = 'vfx';

            onUpload(e.target.files, type, category);
            e.target.value = ''; // Reset
        }
    };

    // Handle drag-drop files from file explorer
    const handleFileDrop = async (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDropZoneActive(false);

        // Skip non-uploadable tabs
        if (activeTab === 'atmosphere' || activeTab === 'scenes') return;

        // Determine type based on tab
        let type: 'image' | 'audio' | 'video' = 'image';
        if (activeTab === 'audio') type = 'audio';
        else if (activeTab === 'vfx') type = 'video';

        // Determine Category
        let category = '';
        if (activeTab === 'maps') category = 'map';
        else if (activeTab === 'tokens') category = 'token';
        else if (activeTab === 'objects') category = 'object';
        else if (activeTab === 'items') category = 'item-icon';
        else if (activeTab === 'vfx') category = 'vfx';
        else if (activeTab === 'audio') category = 'music';

        // Helper to recursively get files from directory entries
        const getFilesFromEntry = async (entry: FileSystemEntry): Promise<File[]> => {
            if (entry.isFile) {
                return new Promise((resolve) => {
                    (entry as FileSystemFileEntry).file((file) => resolve([file]));
                });
            } else if (entry.isDirectory) {
                const dirReader = (entry as FileSystemDirectoryEntry).createReader();
                return new Promise((resolve) => {
                    dirReader.readEntries(async (entries) => {
                        const files: File[] = [];
                        for (const e of entries) {
                            const subFiles = await getFilesFromEntry(e);
                            files.push(...subFiles);
                        }
                        resolve(files);
                    });
                });
            }
            return [];
        };

        // Check if we have items (for folder support)
        if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
            const allFiles: File[] = [];
            const items = Array.from(e.dataTransfer.items) as DataTransferItem[];

            for (const item of items) {
                const entry = item.webkitGetAsEntry?.();
                if (entry) {
                    const files = await getFilesFromEntry(entry);
                    allFiles.push(...files);
                } else {
                    // Fallback for items without entry API
                    const file = item.getAsFile();
                    if (file) allFiles.push(file);
                }
            }

            if (allFiles.length > 0) {
                // Create a fake FileList-like object
                const dt = new DataTransfer();
                allFiles.forEach(f => dt.items.add(f));
                onUpload(dt.files, type, category);
            }
        } else if (e.dataTransfer.files.length > 0) {
            // Fallback to regular files
            onUpload(e.dataTransfer.files, type, category);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        // Only show drop zone for uploadable tabs
        if (activeTab !== 'atmosphere' && activeTab !== 'scenes') {
            setIsDropZoneActive(true);
        }
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDropZoneActive(false);
    };

    const triggerUpload = (category: string = '') => {
        setUploadCategory(category);
        if (fileInputRef.current) fileInputRef.current.click();
    };

    const triggerFolderUpload = (category: string = '') => {
        setUploadCategory(category);
        if (folderInputRef.current) folderInputRef.current.click();
    };

    const handleDragStart = (e: React.DragEvent, asset: Asset) => {
        e.dataTransfer.setData('application/json', JSON.stringify({
            type: 'ASSET_DRAG',
            assetId: asset.id,
            assetType: asset.type,
            assetCategory: asset.category,
            url: asset.url // PASS URL FOR ITEM ROW DROPS
        }));
        e.dataTransfer.effectAllowed = 'copy';
    };

    const toggleAudioPreview = (asset: Asset) => {
        if (audioPreviewId === asset.id) {
            audioRef.current?.pause();
            setAudioPreviewId(null);
        } else {
            if (audioRef.current) {
                audioRef.current.src = asset.url;
                audioRef.current.play();
            }
            setAudioPreviewId(asset.id);
        }
    };

    // Search state
    const [searchQuery, setSearchQuery] = useState('');

    // Filter Assets by category AND search query
    const filterBySearch = (assetList: Asset[]) => {
        if (!searchQuery.trim()) return assetList;
        const query = searchQuery.toLowerCase();
        return assetList.filter(a => a.name.toLowerCase().includes(query));
    };

    const mapAssets = filterBySearch(assets.filter(a => a.type === 'image' && a.category === 'map'));
    const tokenAssets = filterBySearch(assets.filter(a => a.type === 'image' && a.category === 'token'));
    const objectAssets = filterBySearch(assets.filter(a => a.type === 'image' && a.category === 'object'));
    const itemAssets = filterBySearch(assets.filter(a => a.type === 'image' && a.category === 'item-icon'));
    const audioAssets = filterBySearch(assets.filter(a => a.type === 'audio'));
    const vfxAssets = filterBySearch(assets.filter(a => a.type === 'video' && a.category === 'vfx'));

    const tabClass = (id: string, color: string) => `flex-1 py-3 flex justify-center items-center gap-2 text-xs font-bold uppercase tracking-wider transition-colors ${activeTab === id ? `bg-slate-800 text-${color}-400 border-b-2 border-${color}-400` : 'text-slate-500 hover:text-slate-300'}`;

    return (
        <div className="flex flex-col h-full bg-slate-900 border-r border-slate-700 w-72 shrink-0 select-none">
            <input type="file" ref={fileInputRef} className="hidden" multiple onChange={handleFileSelect} accept={activeTab === 'audio' ? 'audio/*' : activeTab === 'vfx' ? 'video/webm' : 'image/png, image/jpeg, image/webp, image/gif'} />
            {/* @ts-ignore - webkitdirectory is non-standard but widely supported */}
            <input type="file" ref={folderInputRef} className="hidden" multiple onChange={handleFileSelect} accept={activeTab === 'audio' ? 'audio/*' : activeTab === 'vfx' ? 'video/webm' : 'image/png, image/jpeg, image/webp, image/gif'} {...{ webkitdirectory: "" }} />
            <audio ref={audioRef} onEnded={() => setAudioPreviewId(null)} className="hidden" />

            {/* TABS HEADER */}
            <div className="flex border-b border-slate-700 bg-slate-950 overflow-x-auto custom-scrollbar">
                <button onClick={() => setActiveTab('scenes')} className={tabClass('scenes', 'pink')} title="Scenes">
                    <Clapperboard size={14} />
                </button>
                <button onClick={() => setActiveTab('maps')} className={tabClass('maps', 'blue')} title="Maps">
                    <Map size={14} />
                </button>
                <button onClick={() => setActiveTab('tokens')} className={tabClass('tokens', 'emerald')} title="Tokens">
                    <User size={14} />
                </button>
                <button onClick={() => setActiveTab('objects')} className={tabClass('objects', 'amber')} title="Objects">
                    <Box size={14} />
                </button>
                <button onClick={() => setActiveTab('items')} className={tabClass('items', 'yellow')} title="Items">
                    <Shield size={14} />
                </button>
                <button onClick={() => setActiveTab('atmosphere')} className={tabClass('atmosphere', 'red')} title="Atmosphere">
                    <CloudSun size={14} />
                </button>
                <button onClick={() => setActiveTab('audio')} className={tabClass('audio', 'purple')} title="Audio">
                    <Music size={14} />
                </button>
                <button onClick={() => setActiveTab('vfx')} className={tabClass('vfx', 'cyan')} title="VFX Effects">
                    <Sparkles size={14} />
                </button>
            </div>

            {/* CONTENT AREA */}
            <div
                className="flex-1 overflow-y-auto bg-slate-900 p-3 relative"
                onDrop={handleFileDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
            >
                {/* Drop Zone Overlay */}
                {isDropZoneActive && (
                    <div className="absolute inset-0 bg-blue-500/20 border-2 border-dashed border-blue-400 z-50 flex items-center justify-center pointer-events-none">
                        <div className="bg-slate-900/90 px-4 py-3 rounded-lg text-center">
                            <Upload size={32} className="mx-auto mb-2 text-blue-400" />
                            <p className="text-sm text-blue-300 font-bold">Thả file để upload</p>
                            <p className="text-xs text-slate-400 mt-1">vào tab {activeTab}</p>
                        </div>
                    </div>
                )}

                {/* SEARCH BAR - Show for asset tabs only */}
                {['maps', 'tokens', 'objects', 'items', 'audio', 'vfx'].includes(activeTab) && (
                    <div className="relative mb-3">
                        <Search size={14} className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-slate-500" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Tìm kiếm..."
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-8 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-2.5 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-white"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>
                )}

                {/* --- SCENES TAB --- */}
                {activeTab === 'scenes' && (
                    <div className="space-y-4">
                        {!showSceneInput ? (
                            <button
                                onClick={() => setShowSceneInput(true)}
                                className="w-full py-3 bg-pink-900/30 border border-pink-700 rounded-lg text-pink-300 hover:bg-pink-900/50 hover:text-white flex flex-col items-center gap-1 transition-colors"
                            >
                                <Save size={20} />
                                <span className="text-xs font-bold">Snapshot Current Scene</span>
                            </button>
                        ) : (
                            <div className="bg-slate-800 p-3 rounded border border-slate-600 space-y-2 animate-in fade-in slide-in-from-top-2">
                                <div className="space-y-1">
                                    <label className="text-[10px] text-slate-400 uppercase font-bold">Thêm vào Scene (Tùy chọn)</label>
                                    <select
                                        value={selectedParentScene}
                                        onChange={(e) => setSelectedParentScene(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs text-white focus:border-pink-500 outline-none"
                                    >
                                        <option value="">-- Không (Scene gốc) --</option>
                                        {scenes.filter(s => !s.name.includes(' / ')).map(s => (
                                            <option key={s.id} value={s.name}>{s.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] text-slate-400 uppercase font-bold">Tên Scene</label>
                                    <input
                                        ref={sceneNameInputRef}
                                        value={newSceneName}
                                        onChange={(e) => setNewSceneName(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && newSceneName.trim()) {
                                                const finalName = selectedParentScene ? `${selectedParentScene} / ${newSceneName.trim()}` : newSceneName.trim();
                                                onSaveScene(finalName);
                                                setShowSceneInput(false);
                                                setNewSceneName('');
                                                setSelectedParentScene('');
                                            }
                                        }}
                                        className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white focus:border-pink-500 outline-none"
                                        placeholder="VD: Phục kích"
                                        autoFocus
                                    />
                                </div>
                                <div className="flex gap-2 pt-1">
                                    <button onClick={() => { setShowSceneInput(false); setSelectedParentScene(''); setNewSceneName(''); }} className="flex-1 py-1 bg-slate-700 text-[10px] rounded hover:bg-slate-600">Hủy</button>
                                    <button
                                        onClick={() => { 
                                            const finalName = selectedParentScene ? `${selectedParentScene} / ${newSceneName.trim()}` : newSceneName.trim();
                                            onSaveScene(finalName); 
                                            setShowSceneInput(false); 
                                            setNewSceneName(''); 
                                            setSelectedParentScene('');
                                        }}
                                        disabled={!newSceneName.trim()}
                                        className="flex-1 py-1 bg-pink-600 text-[10px] rounded hover:bg-pink-500 disabled:opacity-50 font-bold"
                                    >
                                        Lưu
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="space-y-2">
                            {(() => {
                                const rootScenes = scenes.filter(s => !s.name.includes(' / '));
                                const subScenes = scenes.filter(s => s.name.includes(' / '));
                                
                                // Group sub-scenes by their parent's exact name
                                const childrenMap: Record<string, typeof scenes> = {};
                                subScenes.forEach(sub => {
                                    const parts = sub.name.split(' / ');
                                    const parentName = parts[0].trim();
                                    if (!childrenMap[parentName]) childrenMap[parentName] = [];
                                    childrenMap[parentName].push(sub);
                                });

                                // Find sub-scenes that don't have a matching root scene (orphans)
                                const orphanedSubScenes = subScenes.filter(sub => {
                                    const parentName = sub.name.split(' / ')[0].trim();
                                    return !rootScenes.some(r => r.name === parentName);
                                });

                                const renderSceneCard = (scene: typeof scenes[0], isSubScene = false, children: typeof scenes = []) => {
                                    const thumbAsset = assets.find(a => a.id === scene.mapAssetId);
                                    const displayName = isSubScene ? scene.name.split(' / ').slice(1).join(' / ') : scene.name;
                                    const hasChildren = children.length > 0;
                                    const isExpanded = expandedFolders[scene.name];
                                    
                                    return (
                                        <div key={scene.id} className="flex flex-col gap-1">
                                            <div className={`bg-slate-800 rounded border ${isSubScene ? 'border-slate-600 ml-4' : 'border-slate-700'} overflow-hidden group hover:border-pink-500 transition-colors`}>
                                                {thumbAsset && !isSubScene && (
                                                    <div className="h-16 w-full bg-black relative">
                                                        <img src={thumbAsset.url} className="w-full h-full object-cover opacity-60" />
                                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent" />
                                                    </div>
                                                )}
                                                <div className="p-2">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="font-bold text-xs text-slate-200 truncate pr-2">{displayName}</span>
                                                        <span className="text-[9px] text-slate-500 shrink-0">{new Date(scene.timestamp).toLocaleDateString()}</span>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => onActivateScene(scene.id)}
                                                            className="flex-1 py-1.5 bg-pink-700 hover:bg-pink-600 text-white text-[10px] font-bold rounded flex items-center justify-center gap-1"
                                                        >
                                                            <PlayCircle size={12} /> Activate
                                                        </button>
                                                        {hasChildren && (
                                                            <button
                                                                onClick={() => setExpandedFolders(p => ({...p, [scene.name]: !p[scene.name]}))}
                                                                className={`px-3 py-1.5 font-bold text-[10px] rounded flex items-center justify-center gap-1 transition-colors ${isExpanded ? 'bg-slate-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                                                            >
                                                                <FolderOpen size={12} className={isExpanded ? 'text-yellow-400' : 'text-yellow-500'} /> 
                                                                {children.length}
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => onDeleteScene(scene.id)}
                                                            className="px-2 bg-slate-700 hover:bg-red-900 text-slate-400 hover:text-red-300 rounded"
                                                        >
                                                            <Trash2 size={12} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                            {hasChildren && isExpanded && (
                                                <div className="flex flex-col gap-1 border-l-2 border-slate-700 ml-2 pl-2 mt-1 mb-2">
                                                    {children.map(child => renderSceneCard(child, true))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                };

                                return (
                                    <>
                                        {rootScenes.map(rootScene => renderSceneCard(rootScene, false, childrenMap[rootScene.name] || []))}
                                        
                                        {orphanedSubScenes.length > 0 && (
                                            <div className="mt-4 pt-2 border-t border-slate-700">
                                                <div className="text-[10px] text-slate-500 uppercase font-bold mb-2">Orphaned Sub-Scenes</div>
                                                {orphanedSubScenes.map(sub => renderSceneCard(sub, true))}
                                            </div>
                                        )}

                                        {scenes.length === 0 && <p className="text-center text-slate-600 text-xs italic mt-4">No saved scenes.</p>}
                                    </>
                                );
                            })()}
                        </div>
                    </div>
                )}

                {/* --- ATMOSPHERE TAB --- */}
                {activeTab === 'atmosphere' && (
                    <WeatherControls
                        weatherType={weatherType} setWeatherType={setWeatherType}
                        intensity={intensity} setIntensity={setIntensity}
                        darkness={darkness} setDarkness={setDarkness}
                    />
                )}

                {/* --- MAPS TAB --- */}
                {activeTab === 'maps' && (
                    <div className="space-y-4">
                        {currentMapId && (
                            <button
                                onClick={() => onSetMap(null)}
                                className="w-full py-2 bg-red-900/30 border border-red-800 hover:bg-red-900/50 text-red-300 rounded text-xs font-bold flex items-center justify-center gap-2 mb-2"
                            >
                                <XCircle size={14} /> Unload Current Map
                            </button>
                        )}

                        <div className="flex gap-2">
                            <button
                                onClick={() => triggerUpload('map')}
                                className="flex-1 py-3 border-2 border-dashed border-slate-700 rounded-lg text-slate-400 hover:border-blue-500 hover:text-blue-400 flex flex-col items-center gap-1 transition-colors"
                            >
                                <Upload size={18} />
                                <span className="text-[10px] font-bold">Upload Files</span>
                            </button>
                            <button
                                onClick={() => triggerFolderUpload('map')}
                                className="flex-1 py-3 border-2 border-dashed border-slate-700 rounded-lg text-slate-400 hover:border-blue-500 hover:text-blue-400 flex flex-col items-center gap-1 transition-colors"
                            >
                                <FolderOpen size={18} />
                                <span className="text-[10px] font-bold">Upload Folder</span>
                            </button>
                        </div>

                        {/* LOCAL LIBRARY SECTION */}
                        {window.electronAPI && (
                            <div className="space-y-2 border-t border-slate-700 pt-2">
                                <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
                                    <div className="flex items-center gap-2">
                                        <FolderOpen size={14} />
                                        <span>Local: /{browserPath}</span>
                                    </div>
                                    <div className="flex gap-2">
                                        {browserPath && (
                                            <button onClick={navigateUp} className="text-blue-400 hover:text-white flex items-center gap-1 text-xs">
                                                <span>.. Up</span>
                                            </button>
                                        )}
                                        <button onClick={refreshBrowser} className="text-blue-400 hover:text-blue-300 text-xs">
                                            Refresh
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-slate-950 rounded border border-slate-800 p-3 min-h-[150px] max-h-[450px] overflow-y-auto custom-scrollbar">
                                    {/* FOLDER LIST */}
                                    <div className="grid grid-cols-2 gap-3 mb-3">
                                        {browserContent.folders.map(folder => (
                                            <button
                                                key={folder}
                                                onClick={() => navigateInto(folder)}
                                                className="flex flex-col items-center p-3 rounded bg-slate-800 hover:bg-slate-700 hover:border-blue-500 border border-transparent transition-colors"
                                                title={folder}
                                            >
                                                <FolderOpen size={32} className="text-yellow-500 mb-2" />
                                                <span className="text-xs text-slate-200 truncate w-full text-center font-medium">{folder}</span>
                                            </button>
                                        ))}
                                    </div>

                                    {/* FILE LIST */}
                                    <div className="grid grid-cols-1 gap-3">
                                        {browserContent.files.length === 0 && browserContent.folders.length === 0 && (
                                            <div className="col-span-1 text-center text-slate-600 text-xs italic py-4">
                                                Empty folder
                                            </div>
                                        )}

                                        {browserContent.files.map(file => (
                                            <div
                                                key={file.path}
                                                className="group relative aspect-video bg-black rounded-lg border-2 border-slate-700 cursor-pointer overflow-hidden hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/20 transition-all"
                                                onClick={() => handleLocalMapSelect(file.path)}
                                                title={file.name}
                                            >
                                                <img
                                                    src={new URL(file.path, window.location.origin).href}
                                                    alt={file.name}
                                                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                                                />
                                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <span className="text-xs font-bold text-white bg-blue-600 px-3 py-1.5 rounded-lg shadow-lg">🎨 Set Background</span>
                                                </div>
                                                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent px-2 py-2 text-[10px] text-slate-200 truncate font-medium">
                                                    {file.name}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )

                        }

                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-700">
                            <div className="text-[10px] font-bold text-slate-500 uppercase">Uploaded Maps</div>
                            {mapAssets.length > 0 && (
                                <button
                                    onClick={() => {
                                        if (confirm(`Xóa tất cả ${mapAssets.length} maps đã upload?`)) {
                                            mapAssets.forEach(a => onRemoveAsset(a.id));
                                        }
                                    }}
                                    className="text-[10px] text-red-400 hover:text-red-300 flex items-center gap-1 px-2 py-1 rounded hover:bg-red-900/20 transition-colors"
                                    title="Clear All Maps"
                                >
                                    <Trash2 size={12} />
                                    <span>Clear All</span>
                                </button>
                            )}
                        </div>
                        {/* END LOCAL LIBRARY SECTION */}

                        <div className="grid grid-cols-1 gap-3">
                            {mapAssets.map(asset => (
                                <div
                                    key={asset.id}
                                    className={`relative group rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${currentMapId === asset.id ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-slate-700 hover:border-slate-500'}`}
                                    onClick={() => onSetMap(asset.id)}
                                >
                                    <div className="aspect-video bg-black">
                                        <img src={asset.url} alt={asset.name} className="w-full h-full object-contain opacity-70 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {currentMapId === asset.id ? (
                                            <span className="flex items-center gap-1 text-blue-400 font-bold bg-black/80 px-2 py-1 rounded text-xs"><CheckCircle size={12} /> Active</span>
                                        ) : (
                                            <span className="text-white text-xs font-bold bg-black/50 px-2 py-1 rounded">Set Background</span>
                                        )}
                                    </div>
                                    <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (confirm("Delete this map asset?")) onRemoveAsset(asset.id);
                                            }}
                                            className="p-1 bg-red-500/80 text-white rounded hover:bg-red-600"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                    <div className="bg-slate-800 px-2 py-1 text-xs truncate text-slate-300 font-mono">{asset.name}</div>
                                </div>
                            ))}
                            {mapAssets.length === 0 && <p className="text-center text-slate-600 text-xs italic mt-4">No maps uploaded.</p>}
                        </div>
                    </div>
                )}

                {/* --- TOKENS TAB --- */}
                {activeTab === 'tokens' && (
                    <div className="space-y-4">
                        {/* Upload Options */}
                        <div className="flex gap-2">
                            <button
                                onClick={() => triggerUpload('token')}
                                className="flex-1 py-3 border-2 border-dashed border-slate-700 rounded-lg text-slate-400 hover:border-emerald-500 hover:text-emerald-400 flex flex-col items-center gap-1 transition-colors"
                            >
                                <Upload size={18} />
                                <span className="text-[10px] font-bold">Upload Files</span>
                            </button>
                            <button
                                onClick={() => triggerFolderUpload('token')}
                                className="flex-1 py-3 border-2 border-dashed border-slate-700 rounded-lg text-slate-400 hover:border-emerald-500 hover:text-emerald-400 flex flex-col items-center gap-1 transition-colors"
                            >
                                <FolderOpen size={18} />
                                <span className="text-[10px] font-bold">Upload Folder</span>
                            </button>
                        </div>

                        {/* Bestiary Quick Spawn */}
                        {onOpenBestiary && (
                            <button
                                onClick={onOpenBestiary}
                                className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-lg text-sm transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg border-2 border-purple-400/30"
                            >
                                📖 Bestiary - Tạo Nhanh
                            </button>
                        )}

                        {/* Character Creator */}
                        {onOpenCharacterCreator && (
                            <button
                                onClick={onOpenCharacterCreator}
                                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-lg text-sm transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg border-2 border-emerald-400/30"
                            >
                                ⚔️ Tạo Nhân Vật
                            </button>
                        )}

                        <div className="flex items-center justify-between mb-2">
                            <div className="text-[10px] font-bold text-slate-500 uppercase">Uploaded Tokens</div>
                            {tokenAssets.length > 0 && (
                                <button
                                    onClick={() => {
                                        if (confirm(`Xóa tất cả ${tokenAssets.length} tokens đã upload?`)) {
                                            tokenAssets.forEach(a => onRemoveAsset(a.id));
                                        }
                                    }}
                                    className="text-[10px] text-red-400 hover:text-red-300 flex items-center gap-1 px-2 py-1 rounded hover:bg-red-900/20 transition-colors"
                                >
                                    <Trash2 size={12} />
                                    <span>Clear All</span>
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                            {tokenAssets.map(asset => (
                                <div
                                    key={asset.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, asset)}
                                    className="group relative aspect-square bg-slate-800 rounded-full border border-slate-600 cursor-grab active:cursor-grabbing hover:border-emerald-400 overflow-hidden shadow-lg"
                                >
                                    <img src={asset.url} alt={asset.name} className="w-full h-full object-contain" />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                        <GripVertical className="text-white opacity-70" />
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (confirm("Delete this token asset?")) onRemoveAsset(asset.id);
                                        }}
                                        className="absolute top-0 right-0 p-0.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transform scale-75 hover:bg-red-600"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        {tokenAssets.length === 0 && <p className="text-center text-slate-600 text-xs italic mt-4">No tokens uploaded.</p>}
                    </div>
                )}

                {/* --- OBJECTS TAB --- */}
                {activeTab === 'objects' && (
                    <div className="space-y-4">
                        {/* QUICK OBJECT CREATOR */}
                        <div className="bg-gradient-to-br from-amber-900/40 to-orange-900/40 border-2 border-amber-700/50 rounded-lg p-3 space-y-2">
                            <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
                                <Box size={14} />
                                <span>🎯 Tạo Object Nhanh</span>
                            </div>
                            <p className="text-[10px] text-amber-200/60 italic">Kéo icon vào map để tạo object tương tác</p>

                            <div className="grid grid-cols-6 gap-2">
                                {[
                                    { id: 'default', label: '⭐', name: 'Vật Thể Bí Ẩn' },
                                    { id: 'magnifier', label: '🔍', name: 'Manh Mối' },
                                    { id: 'chest', label: '📦', name: 'Rương' },
                                    { id: 'sign', label: '📋', name: 'Bảng Chỉ Dẫn' },
                                    { id: 'scroll', label: '📜', name: 'Cuộn Giấy' },
                                    { id: 'portal', label: '🚪', name: 'Cổng Dịch Chuyển' },
                                ].map(icon => (
                                    <div
                                        key={icon.id}
                                        draggable
                                        onDragStart={(e) => {
                                            e.dataTransfer.setData('application/json', JSON.stringify({
                                                type: 'QUICK_OBJECT_CREATE',
                                                iconType: icon.id,
                                                objectName: icon.name
                                            }));
                                            e.dataTransfer.effectAllowed = 'copy';
                                        }}
                                        className="flex flex-col items-center p-2 bg-slate-800 hover:bg-amber-700 rounded-lg border-2 border-slate-700 hover:border-amber-500 cursor-grab active:cursor-grabbing transition-all hover:scale-105 hover:shadow-lg hover:shadow-amber-500/20 group"
                                        title={icon.name}
                                    >
                                        <span className="text-2xl mb-1">{icon.label}</span>
                                        <span className="text-[9px] text-slate-400 group-hover:text-amber-300 font-medium text-center leading-tight">{icon.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => triggerUpload('object')}
                                className="flex-1 py-3 border-2 border-dashed border-slate-700 rounded-lg text-slate-400 hover:border-amber-500 hover:text-amber-400 flex flex-col items-center gap-1 transition-colors"
                            >
                                <Upload size={18} />
                                <span className="text-[10px] font-bold">Upload Files</span>
                            </button>
                            <button
                                onClick={() => triggerFolderUpload('object')}
                                className="flex-1 py-3 border-2 border-dashed border-slate-700 rounded-lg text-slate-400 hover:border-amber-500 hover:text-amber-400 flex flex-col items-center gap-1 transition-colors"
                            >
                                <FolderOpen size={18} />
                                <span className="text-[10px] font-bold">Upload Folder</span>
                            </button>
                        </div>

                        <div className="flex items-center justify-between mb-2">
                            <div className="text-[10px] font-bold text-slate-500 uppercase">Uploaded Objects</div>
                            {objectAssets.length > 0 && (
                                <button
                                    onClick={() => {
                                        if (confirm(`Xóa tất cả ${objectAssets.length} objects đã upload?`)) {
                                            objectAssets.forEach(a => onRemoveAsset(a.id));
                                        }
                                    }}
                                    className="text-[10px] text-red-400 hover:text-red-300 flex items-center gap-1 px-2 py-1 rounded hover:bg-red-900/20 transition-colors"
                                >
                                    <Trash2 size={12} />
                                    <span>Clear All</span>
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                            {objectAssets.map(asset => (
                                <div
                                    key={asset.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, asset)}
                                    className="group relative aspect-square bg-slate-800 rounded-md border border-slate-600 cursor-grab active:cursor-grabbing hover:border-amber-400 overflow-hidden shadow-lg"
                                >
                                    <img src={asset.url} alt={asset.name} className="w-full h-full object-contain" />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                        <GripVertical className="text-white opacity-70" />
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (confirm("Delete this object asset?")) onRemoveAsset(asset.id);
                                        }}
                                        className="absolute top-0 right-0 p-0.5 bg-red-500 text-white rounded opacity-0 group-hover:opacity-100 transform scale-75 hover:bg-red-600"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        {objectAssets.length === 0 && <p className="text-center text-slate-600 text-xs italic mt-4">No objects uploaded.</p>}
                    </div>
                )}

                {/* --- ITEMS TAB (NEW) --- */}
                {activeTab === 'items' && (
                    <div className="space-y-4">
                        <div className="flex gap-2">
                            <button
                                onClick={() => triggerUpload('item-icon')}
                                className="flex-1 py-3 border-2 border-dashed border-slate-700 rounded-lg text-slate-400 hover:border-yellow-500 hover:text-yellow-400 flex flex-col items-center gap-1 transition-colors"
                            >
                                <Upload size={18} />
                                <span className="text-[10px] font-bold">Upload Files</span>
                            </button>
                            <button
                                onClick={() => triggerFolderUpload('item-icon')}
                                className="flex-1 py-3 border-2 border-dashed border-slate-700 rounded-lg text-slate-400 hover:border-yellow-500 hover:text-yellow-400 flex flex-col items-center gap-1 transition-colors"
                            >
                                <FolderOpen size={18} />
                                <span className="text-[10px] font-bold">Upload Folder</span>
                            </button>
                        </div>

                        <div className="flex items-center justify-between mb-2">
                            <div className="text-[10px] font-bold text-slate-500 uppercase">Uploaded Items</div>
                            {itemAssets.length > 0 && (
                                <button
                                    onClick={() => {
                                        if (confirm(`Xóa tất cả ${itemAssets.length} items đã upload?`)) {
                                            itemAssets.forEach(a => onRemoveAsset(a.id));
                                        }
                                    }}
                                    className="text-[10px] text-red-400 hover:text-red-300 flex items-center gap-1 px-2 py-1 rounded hover:bg-red-900/20 transition-colors"
                                >
                                    <Trash2 size={12} />
                                    <span>Clear All</span>
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-4 gap-2">
                            {itemAssets.map(asset => (
                                <div
                                    key={asset.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, asset)}
                                    className="group relative aspect-square bg-slate-800 rounded border border-slate-600 cursor-grab active:cursor-grabbing hover:border-yellow-400 flex items-center justify-center p-1"
                                >
                                    <img src={asset.url} alt={asset.name} className="w-full h-full object-contain" />
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (confirm("Delete this item icon?")) onRemoveAsset(asset.id);
                                        }}
                                        className="absolute top-0 right-0 p-0.5 bg-red-500 text-white rounded opacity-0 group-hover:opacity-100 transform scale-75 hover:bg-red-600"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        {itemAssets.length === 0 && <p className="text-center text-slate-600 text-xs italic mt-4">No icons uploaded.</p>}
                    </div>
                )}

                {/* --- AUDIO TAB --- */}
                {activeTab === 'audio' && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-1">
                            {['music', 'ambience', 'sfx'].map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => triggerUpload(cat)}
                                    className="py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded text-[10px] uppercase font-bold text-slate-400 hover:text-purple-400 flex flex-col items-center gap-1"
                                >
                                    <Upload size={12} /> {cat}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center justify-between mb-2 mt-4">
                            <div className="text-[10px] font-bold text-slate-500 uppercase">Uploaded Audio</div>
                            {audioAssets.length > 0 && (
                                <button
                                    onClick={() => {
                                        if (confirm(`Xóa tất cả ${audioAssets.length} audio đã upload?`)) {
                                            audioAssets.forEach(a => onRemoveAsset(a.id));
                                        }
                                    }}
                                    className="text-[10px] text-red-400 hover:text-red-300 flex items-center gap-1 px-2 py-1 rounded hover:bg-red-900/20 transition-colors"
                                >
                                    <Trash2 size={12} />
                                    <span>Clear All</span>
                                </button>
                            )}
                        </div>

                        <div className="space-y-2">
                            {audioAssets.map(asset => (
                                <div
                                    key={asset.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, asset)}
                                    className="flex items-center gap-2 p-2 bg-slate-800 rounded border border-slate-700 hover:border-purple-500 group"
                                >
                                    <button
                                        onClick={() => toggleAudioPreview(asset)}
                                        className={`p-1.5 rounded-full shrink-0 ${audioPreviewId === asset.id ? 'bg-purple-500 text-white animate-pulse' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}
                                    >
                                        {audioPreviewId === asset.id ? <Pause size={10} fill="currentColor" /> : <Play size={10} fill="currentColor" />}
                                    </button>

                                    <div className="flex-1 min-w-0">
                                        <div className="text-xs font-medium text-slate-200 truncate">{asset.name}</div>
                                        <div className="text-[10px] text-slate-500 uppercase">{asset.category || 'audio'}</div>
                                    </div>

                                    <GripVertical size={14} className="text-slate-600 cursor-grab active:cursor-grabbing" />

                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (confirm("Delete this audio asset?")) onRemoveAsset(asset.id);
                                        }}
                                        className="text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            ))}
                            {audioAssets.length === 0 && <p className="text-center text-slate-600 text-xs italic mt-4">No audio uploaded.</p>}
                        </div>
                    </div>
                )}

                {/* --- VFX TAB --- */}
                {activeTab === 'vfx' && (
                    <div className="space-y-4">
                        <div className="flex gap-2">
                            <button
                                onClick={() => triggerUpload('vfx')}
                                className="flex-1 py-3 border-2 border-dashed border-slate-700 rounded-lg text-slate-400 hover:border-cyan-500 hover:text-cyan-400 flex flex-col items-center gap-1 transition-colors"
                            >
                                <Upload size={18} />
                                <span className="text-[10px] font-bold">Upload Files</span>
                            </button>
                            <button
                                onClick={() => triggerFolderUpload('vfx')}
                                className="flex-1 py-3 border-2 border-dashed border-slate-700 rounded-lg text-slate-400 hover:border-cyan-500 hover:text-cyan-400 flex flex-col items-center gap-1 transition-colors"
                            >
                                <FolderOpen size={18} />
                                <span className="text-[10px] font-bold">Upload Folder</span>
                            </button>
                        </div>

                        <div className="text-[10px] text-slate-500 bg-slate-800/50 p-2 rounded border border-slate-700">
                            <p className="mb-1">💡 <strong>Hướng dẫn:</strong></p>
                            <p>Kéo thả video VFX vào Spell trong Character Sheet để gắn hiệu ứng.</p>
                        </div>

                        <div className="flex items-center justify-between mb-2 mt-4">
                            <div className="text-[10px] font-bold text-slate-500 uppercase">Uploaded VFX</div>
                            {vfxAssets.length > 0 && (
                                <button
                                    onClick={() => {
                                        if (confirm(`Xóa tất cả ${vfxAssets.length} VFX đã upload?`)) {
                                            vfxAssets.forEach(a => onRemoveAsset(a.id));
                                        }
                                    }}
                                    className="text-[10px] text-red-400 hover:text-red-300 flex items-center gap-1 px-2 py-1 rounded hover:bg-red-900/20 transition-colors"
                                >
                                    <Trash2 size={12} />
                                    <span>Clear All</span>
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            {vfxAssets.map(asset => (
                                <div
                                    key={asset.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, asset)}
                                    className="group relative bg-slate-800 rounded border border-slate-600 cursor-grab active:cursor-grabbing hover:border-cyan-400 overflow-hidden"
                                >
                                    <div className="aspect-video bg-black flex items-center justify-center">
                                        <Sparkles size={24} className="text-cyan-500/50" />
                                    </div>
                                    <div className="p-1.5">
                                        <div className="text-[10px] font-medium text-slate-300 truncate">{asset.name}</div>
                                        <div className="text-[9px] text-cyan-500 uppercase">VFX VIDEO</div>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (confirm("Delete this VFX asset?")) onRemoveAsset(asset.id);
                                        }}
                                        className="absolute top-1 right-1 p-0.5 bg-red-500 text-white rounded opacity-0 group-hover:opacity-100 transform scale-75 hover:bg-red-600"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        {vfxAssets.length === 0 && <p className="text-center text-slate-600 text-xs italic mt-4">No VFX videos uploaded.</p>}
                    </div>
                )}

            </div>
        </div>
    );
};
