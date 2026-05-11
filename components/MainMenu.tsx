import React, { useState, useEffect } from 'react';
import { X, Plus, FolderOpen, Trash2, Map as MapIcon } from 'lucide-react';
import { useMapSaveLoad, SavedMapData } from '../hooks/useMapSaveLoad';

interface MainMenuProps {
    onNewMap: (backgroundUrl: string, mapName: string) => void;
    onLoadMap: (mapData: SavedMapData) => void;
    onClose?: () => void;
    showCloseButton?: boolean;
}

export default function MainMenu({ onNewMap, onLoadMap, onClose, showCloseButton = false }: MainMenuProps) {
    const { getAllMaps, deleteMap } = useMapSaveLoad();
    const [savedMaps, setSavedMaps] = useState<SavedMapData[]>([]);
    const [showNewMapDialog, setShowNewMapDialog] = useState(false);
    const [newMapName, setNewMapName] = useState('');

    useEffect(() => {
        loadSavedMaps();
    }, []);

    const loadSavedMaps = () => {
        const maps = getAllMaps();
        setSavedMaps(maps.sort((a, b) => b.savedAt - a.savedAt));
    };

    const handleNewMap = () => {
        if (!newMapName.trim()) {
            alert('Vui lòng nhập tên map!');
            return;
        }

        // Create map without background - user can add it later
        onNewMap('', newMapName.trim());
        setShowNewMapDialog(false);
        setNewMapName('');
    };

    const handleLoadMap = (map: SavedMapData) => {
        onLoadMap(map);
    };

    const handleDeleteMap = (mapId: string, e: React.MouseEvent) => {
        e.stopPropagation();

        if (confirm('Bạn có chắc muốn xóa map này?')) {
            deleteMap(mapId);
            loadSavedMaps();
        }
    };

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleString('vi-VN');
    };

    return (
        <div className="w-full h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl border border-slate-700 max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <MapIcon size={32} className="text-white" />
                        <div>
                            <h1 className="text-2xl font-bold text-white">VTT Engine</h1>
                            <p className="text-indigo-100 text-sm">Map Manager</p>
                        </div>
                    </div>
                    {showCloseButton && onClose && (
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                        >
                            <X size={24} className="text-white" />
                        </button>
                    )}
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <button
                            onClick={() => setShowNewMapDialog(true)}
                            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white p-6 rounded-lg flex flex-col items-center gap-3 transition-all transform hover:scale-105"
                        >
                            <Plus size={40} />
                            <span className="font-semibold text-lg">New Map</span>
                        </button>

                        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-6 rounded-lg flex flex-col items-center gap-3">
                            <FolderOpen size={40} />
                            <span className="font-semibold text-lg">Saved Maps ({savedMaps.length})</span>
                        </div>
                    </div>

                    {/* Saved Maps List */}
                    {savedMaps.length > 0 ? (
                        <div className="space-y-3">
                            <h3 className="text-white font-semibold text-lg mb-3">Your Saved Maps</h3>
                            {savedMaps.map((map) => (
                                <div
                                    key={map.id}
                                    onClick={() => handleLoadMap(map)}
                                    className="bg-slate-700/50 hover:bg-slate-700 border border-slate-600 rounded-lg p-4 cursor-pointer transition-all transform hover:scale-[1.02] group"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <h4 className="text-white font-semibold text-lg">{map.name}</h4>
                                            <p className="text-slate-400 text-sm">
                                                Saved: {formatDate(map.savedAt)}
                                            </p>
                                            <div className="flex gap-4 mt-2 text-xs text-slate-500">
                                                <span>{map.tokens.length} tokens</span>
                                                <span>{map.walls.length} walls</span>
                                                <span>{map.lightSources.length} lights</span>
                                            </div>
                                        </div>

                                        <button
                                            onClick={(e) => handleDeleteMap(map.id, e)}
                                            className="p-2 hover:bg-red-600 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 size={20} className="text-red-400 hover:text-white" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-slate-400">
                            <MapIcon size={64} className="mx-auto mb-4 opacity-30" />
                            <p>No saved maps yet. Create your first map!</p>
                        </div>
                    )}
                </div>

                {/* New Map Dialog */}
                {showNewMapDialog && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                        <div className="bg-slate-800 rounded-xl shadow-2xl border border-slate-700 max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden">
                            <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-4 flex items-center justify-between">
                                <h3 className="text-xl font-bold text-white">Create New Map</h3>
                                <button
                                    onClick={() => setShowNewMapDialog(false)}
                                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                                >
                                    <X size={20} className="text-white" />
                                </button>
                            </div>

                            <div className="p-6 space-y-4">
                                {/* Map Name Input */}
                                <div>
                                    <label className="block text-white font-medium mb-2">Map Name</label>
                                    <input
                                        type="text"
                                        value={newMapName}
                                        onChange={(e) => setNewMapName(e.target.value)}
                                        placeholder="Enter map name..."
                                        className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                        autoFocus
                                    />
                                </div>

                                {/* Create Button */}
                                <button
                                    onClick={handleNewMap}
                                    disabled={!newMapName.trim()}
                                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:from-slate-600 disabled:to-slate-700 text-white py-3 rounded-lg font-semibold transition-all disabled:cursor-not-allowed"
                                >
                                    Create Map
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
