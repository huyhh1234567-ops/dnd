import React, { useState, useMemo } from 'react';
import { Asset, SpellVFXMapping } from '../types';
import { SPELL_DB } from '../data/spells';
import { Sparkles, Trash2, Film, ChevronDown, ChevronUp, Search, X } from 'lucide-react';

interface SpellVFXPanelProps {
    assets: Asset[];
    mappings: SpellVFXMapping[];
    onAddMapping: (mapping: SpellVFXMapping) => void;
    onRemoveMapping: (spellName: string) => void;
}

export const SpellVFXPanel: React.FC<SpellVFXPanelProps> = ({
    assets,
    mappings,
    onAddMapping,
    onRemoveMapping
}) => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [selectedSpellName, setSelectedSpellName] = useState('');
    const [isDragOver, setIsDragOver] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearchFocused, setIsSearchFocused] = useState(false);

    // Get unique spell names from SPELL_DB, sorted alphabetically
    const availableSpells = useMemo(() => {
        const alreadyMapped = new Set(mappings.map(m => m.spellName.toLowerCase()));
        return SPELL_DB
            .map(s => s.name)
            .filter((name, idx, arr) => arr.indexOf(name) === idx)
            .filter(name => !alreadyMapped.has(name.toLowerCase()))
            .sort((a, b) => a.localeCompare(b));
    }, [mappings]);

    // Filter spells by search query
    const filteredSpells = useMemo(() => {
        if (!searchQuery.trim()) return availableSpells;
        const query = searchQuery.toLowerCase();
        return availableSpells.filter(name => name.toLowerCase().includes(query));
    }, [availableSpells, searchQuery]);

    const handleSpellSelect = (spellName: string) => {
        setSelectedSpellName(spellName);
        setIsSearchFocused(false);
        setSearchQuery('');
    };

    const handleClearSelection = () => {
        setSelectedSpellName('');
        setSearchQuery('');
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = () => {
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);

        if (!selectedSpellName) {
            alert('Vui lòng chọn spell trước!');
            return;
        }

        const jsonData = e.dataTransfer.getData('application/json');
        if (!jsonData) {
            alert('Không có dữ liệu drag! Hãy kéo từ tab VFX bên trái.');
            return;
        }

        let dragData;
        try {
            dragData = JSON.parse(jsonData);
        } catch (err) {
            alert('Dữ liệu drag không hợp lệ!');
            return;
        }

        const assetId = dragData.assetId;
        const assetCategory = dragData.assetCategory;

        if (assetCategory !== 'vfx') {
            alert('Chỉ chấp nhận file VFX! Hãy kéo từ tab VFX bên trái.');
            return;
        }

        const exists = mappings.some(m => m.spellName.toLowerCase() === selectedSpellName.toLowerCase());
        if (exists) {
            alert(`Spell "${selectedSpellName}" đã có VFX. Xóa mapping cũ trước.`);
            return;
        }

        onAddMapping({
            spellName: selectedSpellName,
            vfxAssetId: assetId
        });

        setSelectedSpellName('');
    };

    const getAssetName = (assetId: string) => {
        const asset = assets.find(a => a.id === assetId);
        return asset?.name || 'Unknown';
    };

    return (
        <div className="bg-slate-900 border-b border-slate-700">
            {/* Header */}
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="w-full flex items-center justify-between px-3 py-2 hover:bg-slate-800 transition-colors"
            >
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase">
                    <Sparkles size={14} className="text-purple-400" />
                    Spell VFX
                </div>
                {isCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
            </button>

            {!isCollapsed && (
                <div className="px-3 pb-3 space-y-3">
                    {/* Spell Search & Select */}
                    <div>
                        <label className="text-[10px] text-slate-500 uppercase font-bold block mb-1">
                            Chọn Spell
                        </label>

                        {/* Selected Spell Chip */}
                        {selectedSpellName ? (
                            <div className="bg-purple-900/30 border border-purple-500 rounded px-2 py-1.5 text-sm text-purple-300 font-medium flex items-center justify-between">
                                <span>✨ {selectedSpellName}</span>
                                <button
                                    onClick={handleClearSelection}
                                    className="hover:text-white transition-colors"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        ) : (
                            <div className="relative">
                                <Search size={12} className="absolute left-2 top-1/2 transform -translate-y-1/2 text-slate-500" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    onFocus={() => setIsSearchFocused(true)}
                                    onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                                    placeholder="Click để tìm spell..."
                                    className="w-full bg-slate-950 border border-slate-700 rounded pl-7 pr-2 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-purple-500"
                                />

                                {/* Dropdown List - only show when focused */}
                                {isSearchFocused && (
                                    <div className="absolute top-full left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-slate-950 border border-slate-700 rounded shadow-lg z-50">
                                        {filteredSpells.length === 0 ? (
                                            <div className="text-xs text-slate-500 text-center py-2 italic">
                                                Không tìm thấy spell
                                            </div>
                                        ) : (
                                            filteredSpells.slice(0, 30).map(name => (
                                                <button
                                                    key={name}
                                                    onMouseDown={() => handleSpellSelect(name)}
                                                    className="w-full text-left px-2 py-1.5 text-xs text-slate-300 hover:bg-purple-600/30 transition-colors"
                                                >
                                                    {name}
                                                </button>
                                            ))
                                        )}
                                        {filteredSpells.length > 30 && (
                                            <div className="text-[10px] text-slate-600 text-center py-1 border-t border-slate-700">
                                                ...và {filteredSpells.length - 30} spell khác
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Drop Zone */}
                    <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-lg p-4 text-center transition-all ${isDragOver
                            ? 'border-purple-500 bg-purple-500/10'
                            : 'border-slate-700 hover:border-slate-600'
                            }`}
                    >
                        <Film size={24} className={`mx-auto mb-2 ${isDragOver ? 'text-purple-400' : 'text-slate-600'}`} />
                        <p className="text-xs text-slate-500">
                            {isDragOver ? 'Thả VFX tại đây!' : 'Kéo VFX từ bên trái thả vào đây'}
                        </p>
                        {selectedSpellName && (
                            <p className="text-[10px] text-purple-400 mt-1">
                                ✨ Gán cho: <span className="font-bold">{selectedSpellName}</span>
                            </p>
                        )}
                    </div>

                    {/* Mapped Spells List */}
                    {mappings.length > 0 && (
                        <div className="space-y-1">
                            <div className="text-[10px] text-slate-500 uppercase font-bold">
                                Đã Gán ({mappings.length})
                            </div>
                            {mappings.map(m => (
                                <div
                                    key={m.spellName}
                                    className="flex items-center justify-between bg-slate-800/50 rounded px-2 py-1.5 group"
                                >
                                    <div className="flex items-center gap-2 min-w-0">
                                        <Sparkles size={12} className="text-purple-400 shrink-0" />
                                        <span className="text-xs text-white font-medium truncate">
                                            {m.spellName}
                                        </span>
                                        <span className="text-[10px] text-slate-500 truncate">
                                            → {getAssetName(m.vfxAssetId)}
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => onRemoveMapping(m.spellName)}
                                        className="text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Empty State */}
                    {mappings.length === 0 && (
                        <p className="text-[10px] text-slate-600 text-center italic">
                            Chưa có spell nào được gán VFX
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};
