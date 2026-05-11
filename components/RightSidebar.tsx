
import React, { useState, Fragment } from 'react';
import { Asset, Token, GridConfig, AudioChannel, PlayingTrack, InventoryItem, SpellVFXMapping, CompendiumEntry, JournalEntry, JournalFolder, RollTable } from '../types';
import { AudioMixer } from './AudioMixer';
import { SpellVFXPanel } from './SpellVFXPanel';
import { CompendiumPanel } from './CompendiumPanel';
import { JournalPanel } from './JournalPanel';
import { JournalEditorModal } from './JournalEditorModal';
import { RollTablePanel } from './RollTablePanel';
import { ChevronDown, ChevronRight, Layers, Map, Users, Crosshair, Trash2, Skull, Shield, Box, PenTool, MessageSquare, Gift, Backpack, LogOut, Eye, Eraser, CloudFog, UserMinus, GripVertical, Plus, Link } from 'lucide-react';
import { ItemRow } from './ItemRow';

interface RightSidebarProps {
    tokens: Token[];
    assets: Asset[];
    gridConfig: GridConfig;
    setGridConfig: (c: GridConfig) => void;
    mapAsset: Asset | null;
    onClearMap: () => void;
    selectedTokenId: string | null;
    onSelectToken: (id: string | null) => void;
    onCenterView: (id: string) => void;
    onDeleteToken: (id: string) => void;
    onPermanentDeleteToken?: (id: string) => void;
    audioChannels: AudioChannel[];
    onAddTrack: (channelId: string, assetId: string) => void; // NEW
    onUpdateTrack: (channelId: string, trackId: string, updates: Partial<PlayingTrack>) => void; // NEW
    onRemoveTrack: (channelId: string, trackId: string) => void; // NEW
    onCreateAsset?: (asset: Asset) => void;
    onUpdateToken?: (t: Token) => void;
    partyInventory: InventoryItem[];
    onDistributeItem: (itemId: string, targetTokenId: string) => void;
    onUpdatePartyItem: (item: InventoryItem) => void;
    onDeletePartyItem?: (itemId: string) => void;

    // Fog Props passed from App
    fogEnabled: boolean;
    setFogEnabled: (b: boolean) => void;
    fogEditMode: boolean;
    setFogEditMode: (b: boolean) => void;
    fogTool: 'reveal' | 'hide';
    setFogTool: (t: 'reveal' | 'hide') => void;
    fogBrushSize: number;
    setFogBrushSize: (n: number) => void;

    // Spell VFX Props
    spellVFXMappings: SpellVFXMapping[];
    onAddSpellVFX: (mapping: SpellVFXMapping) => void;
    onRemoveSpellVFX: (spellName: string) => void;
    scenes?: { id: string, name: string }[];
}

const PanelSection: React.FC<{
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
    defaultOpen?: boolean
}> = ({ title, icon, children, defaultOpen = true }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    return (
        <div className="border-b border-slate-700 bg-slate-900">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full p-3 flex items-center justify-between text-slate-300 hover:bg-slate-800 transition-colors"
            >
                <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider">
                    {icon} {title}
                </div>
                {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
            {isOpen && <div className="p-3 bg-slate-800/50">{children}</div>}
        </div>
    );
};

const TokenRow: React.FC<{
    token: Token;
    isSelected: boolean;
    onSelect: () => void;
    onCenter: () => void;
    onDelete: () => void;
}> = ({ token, isSelected, onSelect, onCenter, onDelete }) => (
    <div
        className={`flex items-center justify-between p-2 rounded text-xs transition-colors border mb-1 ${isSelected ? 'bg-blue-900/20 border-blue-500/50 text-blue-200' : 'bg-slate-900 border-transparent hover:bg-slate-700/50 text-slate-300'}`}
    >
        <button
            onClick={onSelect}
            className="flex-1 text-left truncate font-medium flex items-center gap-2"
        >
            <span className={`w-2 h-2 rounded-full ${token.actorType === 'monster' ? 'bg-red-500' : token.actorType === 'interactive' ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
            {token.name}
            {token.onBoard === false && <span className="text-[10px] text-slate-500 italic">(Stored)</span>}
        </button>

        <div className="flex items-center gap-1 opacity-50 hover:opacity-100">
            {token.onBoard !== false && (
                <button
                    title="Center View"
                    onClick={onCenter}
                    className="p-1 hover:text-white hover:bg-slate-600 rounded"
                >
                    <Crosshair size={12} />
                </button>
            )}
            <button
                title={token.onBoard === false ? "Permanently Delete" : "Unload (Store)"}
                onClick={onDelete}
                className="p-1 hover:text-red-400 hover:bg-slate-600 rounded"
            >
                {token.onBoard === false ? <Trash2 size={12} /> : <UserMinus size={12} />}
            </button>
        </div>
    </div>
);

const RosterRow: React.FC<{
    token: Token;
    onDelete: () => void;
}> = ({ token, onDelete }) => {

    const handleDragStart = (e: React.DragEvent) => {
        e.dataTransfer.setData('application/json', JSON.stringify({
            type: 'ROSTER_TOKEN_DRAG',
            tokenId: token.id
        }));
    };

    return (
        <div
            draggable
            onDragStart={handleDragStart}
            className="flex items-center justify-between p-2 rounded text-xs bg-slate-900/50 border border-slate-700/50 hover:border-slate-500 cursor-grab active:cursor-grabbing mb-1 group"
        >
            <div className="flex items-center gap-2 flex-1 min-w-0">
                <GripVertical size={12} className="text-slate-600" />
                <div className="flex flex-col min-w-0">
                    <span className="font-bold text-slate-300 truncate">{token.name}</span>
                    <span className="text-[10px] text-slate-500 capitalize">{token.class || token.actorType} {(token.level || 0) > 0 ? `Lvl ${token.level}` : ''}</span>
                </div>
            </div>
            <button
                title="Permanently Delete"
                onClick={(e) => { e.stopPropagation(); onDelete(); }}
                className="p-1 text-slate-500 hover:text-red-400 hover:bg-slate-800 rounded opacity-0 group-hover:opacity-100 transition-opacity"
            >
                <Trash2 size={12} />
            </button>
        </div>
    );
};


export const RightSidebar: React.FC<RightSidebarProps> = ({
    tokens, assets, gridConfig, setGridConfig, mapAsset, onClearMap,
    selectedTokenId, onSelectToken, onCenterView, onDeleteToken, onPermanentDeleteToken,
    audioChannels, onAddTrack, onUpdateTrack, onRemoveTrack, onCreateAsset, onUpdateToken,
    partyInventory, onDistributeItem, onUpdatePartyItem, onDeletePartyItem,
    fogEnabled, setFogEnabled, fogEditMode, setFogEditMode, fogTool, setFogTool, fogBrushSize, setFogBrushSize,
    spellVFXMappings, onAddSpellVFX, onRemoveSpellVFX, scenes = []
}) => {

    // GM TOOLS SAMPLE STATE (TODO: Move to App.tsx later)
    const [compendiumEntries] = useState<CompendiumEntry[]>([]);
    const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
    const [journalFolders, setJournalFolders] = useState<JournalFolder[]>([]);
    const [rollTables, setRollTables] = useState<RollTable[]>([]);

    console.log('[RightSidebar] Rendered. Available scenes:', scenes?.length);
    const [editingJournalEntry, setEditingJournalEntry] = useState<JournalEntry | null>(null);

    // GM TOOLS HANDLERS
    const handleCreateJournalEntry = () => {
        const newEntry: JournalEntry = {
            id: crypto.randomUUID(),
            title: 'New Journal Entry',
            content: 'Write your notes here...',
            type: 'note',
            visible: true,
            createdAt: Date.now(),
            updatedAt: Date.now()
        };
        setJournalEntries(prev => [...prev, newEntry]);
    };

    const handleEditJournalEntry = (entry: JournalEntry) => {
        setEditingJournalEntry(entry);
    };

    const handleSaveJournalEntry = (updatedEntry: JournalEntry) => {
        setJournalEntries(prev => prev.map(e =>
            e.id === updatedEntry.id ? updatedEntry : e
        ));
    };

    const handleDeleteJournalEntry = (entryId: string) => {
        if (confirm('Delete this journal entry?')) {
            setJournalEntries(prev => prev.filter(e => e.id !== entryId));
        }
    };

    const handleCreateJournalFolder = () => {
        const folderName = prompt('Folder name:');
        if (folderName) {
            const newFolder: JournalFolder = {
                id: crypto.randomUUID(),
                name: folderName,
                collapsed: false
            };
            setJournalFolders(prev => [...prev, newFolder]);
        }
    };

    const handleCreateRollTable = () => {
        const tableName = prompt('Roll table name:');
        if (tableName) {
            const newTable: RollTable = {
                id: crypto.randomUUID(),
                name: tableName,
                description: '',
                formula: '1d100',
                entries: [
                    { id: crypto.randomUUID(), range: '1-50', text: 'Common result', weight: 50 },
                    { id: crypto.randomUUID(), range: '51-100', text: 'Rare result', weight: 50 }
                ]
            };
            setRollTables(prev => [...prev, newTable]);
        }
    };

    const handleEditRollTable = (table: RollTable) => {
        const newName = prompt('Edit table name:', table.name);
        if (newName !== null) {
            setRollTables(prev => prev.map(t =>
                t.id === table.id ? { ...t, name: newName } : t
            ));
        }
    };

    const handleRollTable = (tableId: string) => {
        const table = rollTables.find(t => t.id === tableId);
        if (!table) return;

        // Simple d100 roll
        const roll = Math.floor(Math.random() * 100) + 1;
        const result = table.entries.find(entry => {
            const [min, max] = entry.range.split('-').map(Number);
            return roll >= min && roll <= max;
        });

        alert(`Rolled ${roll} on ${table.name}:\n${result?.text || 'No result found'}`);
    };

    // Filter visible tokens
    const visibleTokens = tokens.filter(t => t.onBoard !== false);

    const heroes = visibleTokens.filter(t => t.actorType === 'player');
    const monsters = visibleTokens.filter(t => t.actorType === 'monster');
    const objects = visibleTokens.filter(t => t.actorType === 'interactive');

    // Filter roster tokens (only off-board/stored tokens)
    const rosterTokens = tokens.filter(t => t.onBoard === false);

    const selectedToken = tokens.find(t => t.id === selectedTokenId);

    // MODE 1: INTERACTIVE OBJECT CONFIGURATOR
    if (selectedToken && selectedToken.actorType === 'interactive' && onUpdateToken) {

        const addReward = () => {
            const newItem: InventoryItem = {
                id: crypto.randomUUID(),
                name: 'New Item',
                qty: 1,
                type: 'gear',
                isEquipped: false,
                description: '',
                stats: {}
            };
            onUpdateToken({ ...selectedToken, rewards: [...(selectedToken.rewards || []), newItem] });
        };

        const updateReward = (updated: InventoryItem) => {
            const newRewards = (selectedToken.rewards || []).map(r => r.id === updated.id ? updated : r);
            onUpdateToken({ ...selectedToken, rewards: newRewards });
        };

        const deleteReward = (id: string) => {
            const newRewards = (selectedToken.rewards || []).filter(r => r.id !== id);
            onUpdateToken({ ...selectedToken, rewards: newRewards });
        };

        // Multi-page message handling
        const pages = selectedToken.noticePages || (selectedToken.noticeContent ? [selectedToken.noticeContent] : []);

        const addPage = () => {
            onUpdateToken({ ...selectedToken, noticePages: [...pages, ''] });
        };

        const updatePage = (index: number, content: string) => {
            const newPages = [...pages];
            newPages[index] = content;
            onUpdateToken({ ...selectedToken, noticePages: newPages, noticeContent: newPages[0] || '' });
        };

        const deletePage = (index: number) => {
            const newPages = pages.filter((_, i) => i !== index);
            onUpdateToken({ ...selectedToken, noticePages: newPages, noticeContent: newPages[0] || '' });
        };

        return (
            <div className="flex flex-col h-full bg-slate-900 border-l border-slate-700 w-80 shrink-0 overflow-y-auto custom-scrollbar">
                <div className="p-4 bg-slate-950 border-b border-amber-900/30 flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-2 text-amber-500 font-bold uppercase tracking-widest mb-1">
                            <PenTool size={16} /> Cấu Hình Object
                        </div>
                        <input
                            value={selectedToken.name}
                            onChange={e => onUpdateToken({ ...selectedToken, name: e.target.value })}
                            className="bg-transparent text-sm font-bold text-white outline-none border-b border-dashed border-slate-700 focus:border-amber-500 w-full"
                            placeholder="Tên object..."
                        />
                    </div>
                    <button onClick={() => onSelectToken(null)} className="text-slate-500 hover:text-white"><LogOut size={14} /></button>
                </div>

                <div className="p-4 space-y-6">
                    {/* ICON & APPEARANCE */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase">
                            <Eye size={12} /> Hiển Thị
                        </div>

                        {/* Icon Type Selector */}
                        <div className="grid grid-cols-6 gap-1">
                            {[
                                { id: 'default', label: '⭐' },
                                { id: 'magnifier', label: '🔍' },
                                { id: 'chest', label: '📦' },
                                { id: 'sign', label: '📋' },
                                { id: 'scroll', label: '📜' },
                                { id: 'portal', label: '🚪' },
                            ].map(icon => (
                                <button
                                    key={icon.id}
                                    onClick={() => onUpdateToken({ ...selectedToken, interactiveIcon: icon.id as any })}
                                    className={`py-2 text-lg rounded transition-all ${(selectedToken.interactiveIcon || 'default') === icon.id
                                        ? 'bg-amber-600 text-white shadow-lg scale-105'
                                        : 'bg-slate-800 hover:bg-slate-700'
                                        }`}
                                    title={icon.id}
                                >
                                    {icon.label}
                                </button>
                            ))}
                        </div>

                        {/* Opacity Slider */}
                        <div>
                            <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase mb-1">
                                <span>Độ Trong Suốt</span>
                                <span>{Math.round((selectedToken.markerOpacity ?? 1) * 100)}%</span>
                            </div>
                            <input
                                type="range" min="0" max="100" step="5"
                                value={Math.round((selectedToken.markerOpacity ?? 1) * 100)}
                                onChange={(e) => onUpdateToken({ ...selectedToken, markerOpacity: parseInt(e.target.value) / 100 })}
                                className="w-full h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer"
                            />
                            <p className="text-[10px] text-slate-600 italic mt-1">Giảm về 0% để ẩn marker sau khi setup</p>
                        </div>
                    </div>

                    {/* SCENE LINK CONFIG (Only for Portal) */}
                    {selectedToken.interactiveIcon === 'portal' && (
                        <div className="space-y-3">
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase">
                                <Link size={12} /> Liên Kết Scene
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] text-slate-500 block mb-1">Chuyển sang Scene khi tương tác</label>
                                <select
                                    value={selectedToken.linkedSceneId || ''}
                                    onChange={(e) => onUpdateToken({ ...selectedToken, linkedSceneId: e.target.value || undefined })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-xs text-white focus:border-blue-500 outline-none"
                                >
                                    <option value="">-- Không có --</option>
                                    {scenes.map(s => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                                <p className="text-[10px] text-slate-500 italic mt-1">
                                    Click đúp (hoặc click chuột phải) vào cổng sẽ tự động chuyển sang map này.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* NORMAL OBJECTIVE CONFIGS */}
                    {selectedToken.interactiveIcon !== 'portal' && (
                        <>
                            {/* MESSAGE CONFIG - MULTI-PAGE */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
                                    <div className="flex items-center gap-2"><MessageSquare size={12} /> Thông Điệp ({pages.length} trang)</div>
                                    <button onClick={addPage} className="text-amber-400 hover:text-amber-300 flex items-center gap-1">
                                        <Plus size={12} /> Thêm Trang
                                    </button>
                                </div>

                                <input
                                    placeholder="Tiêu đề (VD: Chiếc Rương Cổ)"
                                    value={selectedToken.noticeTitle || ''}
                                    onChange={e => onUpdateToken({ ...selectedToken, noticeTitle: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-xs text-white focus:border-amber-500 outline-none"
                                />

                                {/* Multi-page messages */}
                                {pages.length === 0 ? (
                                    <div className="text-center p-4 border-2 border-dashed border-slate-800 rounded text-slate-600 text-xs italic">
                                        Chưa có trang nào. Click "Thêm Trang" để bắt đầu.
                                    </div>
                                ) : (
                                    <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                                        {pages.map((page, idx) => (
                                            <div key={idx} className="relative">
                                                <div className="absolute top-1 left-2 text-[10px] text-amber-600 font-bold">Trang {idx + 1}</div>
                                                <textarea
                                                    placeholder={`Nội dung trang ${idx + 1}...`}
                                                    value={page}
                                                    onChange={e => updatePage(idx, e.target.value)}
                                                    className="w-full h-20 bg-slate-800 border border-slate-700 rounded px-3 pt-5 pb-2 text-xs text-slate-300 focus:border-amber-500 outline-none resize-none"
                                                />
                                                {pages.length > 1 && (
                                                    <button
                                                        onClick={() => deletePage(idx)}
                                                        className="absolute top-1 right-1 text-red-400 hover:text-red-300 p-1"
                                                        title="Xóa trang"
                                                    >
                                                        <Trash2 size={10} />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* LOOT CONFIG */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
                                    <div className="flex items-center gap-2"><Gift size={12} /> Phần Thưởng / Loot</div>
                                    <button onClick={addReward} className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
                                        <Plus size={12} /> Thêm
                                    </button>
                                </div>

                                <div className="space-y-2">
                                    {(selectedToken.rewards || []).map(item => (
                                        <ItemRow
                                            key={item.id}
                                            item={item}
                                            onUpdate={updateReward}
                                            onDelete={deleteReward}
                                        />
                                    ))}
                                    {(selectedToken.rewards || []).length === 0 && (
                                        <div className="text-center p-4 border-2 border-dashed border-slate-800 rounded text-slate-600 text-xs italic">
                                            Không có vật phẩm bên trong.
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center gap-2 mt-2">
                                    <input
                                        type="checkbox"
                                        checked={selectedToken.isRewardClaimed || false}
                                        onChange={e => onUpdateToken({ ...selectedToken, isRewardClaimed: e.target.checked })}
                                        id="claimed"
                                    />
                                    <label htmlFor="claimed" className="text-xs text-slate-400 cursor-pointer select-none">Đánh dấu đã loot / Rỗng</label>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        );
    }

    // MODE 2: STANDARD LISTS
    return (
        <Fragment>
            <div className="flex flex-col h-full bg-slate-900 border-l border-slate-700 w-80 shrink-0 overflow-y-auto">

                {/* 0. PARTY LOOT */}
                <PanelSection title="Party Loot / Unclaimed" icon={<Backpack size={14} />}>
                    <div className="space-y-2">
                        {partyInventory.length === 0 && <div className="text-xs text-slate-500 italic text-center py-2">No unclaimed items.</div>}
                        {partyInventory.map(item => (
                            <ItemRow
                                key={item.id}
                                item={item}
                                onUpdate={onUpdatePartyItem}
                                onDelete={onDeletePartyItem}
                                onDistribute={onDistributeItem}
                                possibleRecipients={heroes}
                            />
                        ))}
                    </div>
                </PanelSection>

                {/* 1. ROSTER (NEW) */}
                <PanelSection title={`Roster (${rosterTokens.length})`} icon={<Users size={14} />}>
                    <div className="space-y-1">
                        <p className="text-[10px] text-slate-500 mb-2 italic">Drag tokens to the map to deploy.</p>
                        {rosterTokens.map(token => (
                            <RosterRow
                                key={token.id}
                                token={token}
                                onDelete={() => {
                                    if (confirm(`Permanently delete '${token.name}'? This cannot be undone.`)) {
                                        // Fix: Use onPermanentDeleteToken if available, otherwise unload
                                        if (onPermanentDeleteToken) {
                                            onPermanentDeleteToken(token.id);
                                        } else {
                                            onDeleteToken(token.id);
                                        }
                                    }
                                }}
                            />
                        ))}
                        {rosterTokens.length === 0 && <div className="text-xs text-slate-500 italic text-center py-2">No tokens in roster.</div>}
                    </div>
                </PanelSection>

                {/* 2. AUDIO MIXER */}
                <PanelSection title="Audio Mixer" icon={<Layers size={14} />}>
                    <div className="space-y-4">
                        <AudioMixer
                            channels={audioChannels}
                            assets={assets}
                            onAddTrack={onAddTrack}
                            onUpdateTrack={onUpdateTrack}
                            onRemoveTrack={onRemoveTrack}
                            onCreateAsset={onCreateAsset}
                        />
                    </div>
                </PanelSection>

                {/* SPELL VFX MANAGER */}
                <SpellVFXPanel
                    assets={assets}
                    mappings={spellVFXMappings}
                    onAddMapping={onAddSpellVFX}
                    onRemoveMapping={onRemoveSpellVFX}
                />

                {/* 3. MAP & FOG */}
                <PanelSection title="Map & Fog" icon={<Map size={14} />}>
                    <div className="space-y-4">
                        {/* CURRENT MAP */}
                        <div className="bg-slate-900 p-2 rounded border border-slate-700 mb-2">
                            <label className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Current Map</label>
                            <div className="text-xs text-slate-200 truncate flex items-center justify-between">
                                {mapAsset ? mapAsset.name : <span className="text-slate-500 italic">No Map Loaded</span>}
                                {mapAsset && (
                                    <button onClick={onClearMap} className="text-red-400 hover:text-red-300">
                                        <Trash2 size={12} />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* GRID CONFIG */}
                        <div className="space-y-3 border-b border-slate-800 pb-4">
                            {/* Grid Size */}
                            <div>
                                <div className="flex justify-between text-xs text-slate-400 mb-1">
                                    <span>Grid Size</span>
                                    <span>{gridConfig.size}px</span>
                                </div>
                                <input
                                    type="range" min="20" max="200" step="5"
                                    value={gridConfig.size}
                                    onChange={(e) => setGridConfig({ ...gridConfig, size: parseInt(e.target.value) })}
                                    className="w-full h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>

                            {/* Grid Opacity */}
                            <div>
                                <div className="flex justify-between text-xs text-slate-400 mb-1">
                                    <span>Grid Opacity</span>
                                    <span>{Math.round(gridConfig.opacity * 100)}%</span>
                                </div>
                                <input
                                    type="range" min="0" max="100" step="5"
                                    value={gridConfig.opacity * 100}
                                    onChange={(e) => setGridConfig({ ...gridConfig, opacity: parseInt(e.target.value) / 100 })}
                                    className="w-full h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>

                            {/* Grid Color */}
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-slate-400">Grid Color</span>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="color"
                                        value={gridConfig.color}
                                        onChange={(e) => setGridConfig({ ...gridConfig, color: e.target.value })}
                                        className="w-8 h-6 rounded cursor-pointer bg-transparent border border-slate-600"
                                    />
                                    <span className="text-[10px] text-slate-500 font-mono">{gridConfig.color}</span>
                                </div>
                            </div>

                            {/* Grid Type */}
                            <div>
                                <span className="text-xs text-slate-400 block mb-2">Grid Type</span>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setGridConfig({ ...gridConfig, gridType: 'square' })}
                                        className={`flex-1 py-2 text-xs font-bold rounded transition-colors ${gridConfig.gridType === 'square'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                            }`}
                                    >
                                        ◻ Square
                                    </button>
                                    <button
                                        onClick={() => setGridConfig({ ...gridConfig, gridType: 'hex' })}
                                        className={`flex-1 py-2 text-xs font-bold rounded transition-colors ${gridConfig.gridType === 'hex'
                                            ? 'bg-purple-600 text-white'
                                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                            }`}
                                    >
                                        ⬡ Hexagon
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* FOG CONTROLS */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-400 uppercase">Fog of War</span>
                                <div className="flex items-center gap-2">
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" checked={fogEnabled} onChange={e => setFogEnabled(e.target.checked)} className="sr-only peer" />
                                        <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                                    </label>
                                </div>
                            </div>

                            {fogEnabled && (
                                <div className="bg-slate-950 p-3 rounded border border-slate-800 space-y-3 animate-in fade-in slide-in-from-top-2">
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => { setFogEditMode(true); setFogTool('reveal'); }}
                                            className={`py-2 text-xs font-bold rounded flex items-center justify-center gap-2 ${fogEditMode && fogTool === 'reveal' ? 'bg-amber-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                                        >
                                            <Eraser size={14} /> Reveal
                                        </button>
                                        <button
                                            onClick={() => { setFogEditMode(true); setFogTool('hide'); }}
                                            className={`py-2 text-xs font-bold rounded flex items-center justify-center gap-2 ${fogEditMode && fogTool === 'hide' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                                        >
                                            <CloudFog size={14} /> Hide
                                        </button>
                                    </div>

                                    <div>
                                        <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase mb-1">
                                            <span>Brush Size</span>
                                            <span>{fogBrushSize} cells</span>
                                        </div>
                                        <input
                                            type="range" min="1" max="8"
                                            value={fogBrushSize}
                                            onChange={(e) => setFogBrushSize(parseInt(e.target.value))}
                                            className="w-full h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer"
                                        />
                                    </div>

                                    {fogEditMode && (
                                        <button
                                            onClick={() => setFogEditMode(false)}
                                            className="w-full py-1 text-[10px] bg-red-900/30 text-red-300 hover:bg-red-900/50 rounded border border-red-900/50"
                                        >
                                            Stop Editing (ESC)
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                    </div>
                </PanelSection>

                {/* 4. ACTIVE ON BOARD */}
                <PanelSection title={`Active Heroes (${heroes.length})`} icon={<Shield size={14} />}>
                    <div className="space-y-1 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                        {heroes.map(token => (
                            <TokenRow
                                key={token.id} token={token} isSelected={selectedTokenId === token.id}
                                onSelect={() => onSelectToken(token.id)}
                                onCenter={() => onCenterView(token.id)}
                                onDelete={() => onDeleteToken(token.id)} // This will now soft-delete
                            />
                        ))}
                        {heroes.length === 0 && <div className="text-xs text-slate-500 italic p-2">None active. Drag from Roster.</div>}
                    </div>
                </PanelSection>

                <PanelSection title={`Active Monsters (${monsters.length})`} icon={<Skull size={14} />}>
                    <div className="space-y-1 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                        {monsters.map(token => (
                            <TokenRow
                                key={token.id} token={token} isSelected={selectedTokenId === token.id}
                                onSelect={() => onSelectToken(token.id)}
                                onCenter={() => onCenterView(token.id)}
                                onDelete={() => onDeleteToken(token.id)}
                            />
                        ))}
                        {monsters.length === 0 && <div className="text-xs text-slate-500 italic p-2">None active. Drag from Roster.</div>}
                    </div>
                </PanelSection>

                <PanelSection title={`Active Objects (${objects.length})`} icon={<Box size={14} />}>
                    <div className="space-y-1 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                        {objects.map(token => (
                            <TokenRow
                                key={token.id} token={token} isSelected={selectedTokenId === token.id}
                                onSelect={() => onSelectToken(token.id)}
                                onCenter={() => onCenterView(token.id)}
                                onDelete={() => onDeleteToken(token.id)}
                            />
                        ))}
                    </div>
                </PanelSection>

                {/* GM TOOLS: COMPENDIUM */}
                <div className="border-b border-slate-700">
                    <CompendiumPanel
                        entries={compendiumEntries}
                        onDragStart={() => console.warn('Compendium drag-to-spawn not yet implemented')}
                    />
                </div>

                {/* GM TOOLS: JOURNAL */}
                <div className="border-b border-slate-700">
                    <JournalPanel
                        entries={journalEntries}
                        folders={journalFolders}
                        onCreateEntry={handleCreateJournalEntry}
                        onEditEntry={handleEditJournalEntry}
                        onDeleteEntry={handleDeleteJournalEntry}
                        onCreateFolder={handleCreateJournalFolder}
                    />
                </div>

                {/* GM TOOLS: ROLL TABLES */}
                <div className="border-b border-slate-700">
                    <RollTablePanel
                        tables={rollTables}
                        onCreateTable={handleCreateRollTable}
                        onEditTable={handleEditRollTable}
                        onRollTable={handleRollTable}
                    />
                </div>

            </div>

            {/* Journal Editor Modal - Rendered outside sidebar to avoid z-index/overflow issues */}
            {editingJournalEntry && (
                <JournalEditorModal
                    entry={editingJournalEntry}
                    onClose={() => setEditingJournalEntry(null)}
                    onSave={handleSaveJournalEntry}
                />
            )}

        </Fragment>
    );
};
