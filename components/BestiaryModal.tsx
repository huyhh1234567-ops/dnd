import React, { useState, useMemo } from 'react';
import { X, Search, Skull, Zap, Crown, ArrowLeft } from 'lucide-react';
import { Token } from '../types';
import { BESTIARY_DB } from '../data/bestiary';
import { getMonsterVariants } from '../utils/assetUtils';

interface BestiaryModalProps {
    onClose: () => void;
    onSpawn: (monster: Partial<Token>) => void;
}

export const BestiaryModal: React.FC<BestiaryModalProps> = ({ onClose, onSpawn }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedType, setSelectedType] = useState<string>('all');
    const [selectedCR, setSelectedCR] = useState<string>('all');
    const [selectedMonster, setSelectedMonster] = useState<Partial<Token> | null>(null);

    // Extract unique creature types for filter
    const creatureTypes = useMemo(() => {
        const types = new Set(BESTIARY_DB.map(m => m.creatureType || 'Unknown'));
        return ['all', ...Array.from(types)];
    }, []);

    // CR Range options
    const crRanges = [
        { label: 'All CR', value: 'all' },
        { label: 'CR 0-1 (Weak)', value: '0-1' },
        { label: 'CR 2-5 (Medium)', value: '2-5' },
        { label: 'CR 6-10 (Strong)', value: '6-10' },
        { label: 'CR 11+ (Deadly)', value: '11+' }
    ];

    // Filtered monsters
    const filteredMonsters = useMemo(() => {
        return BESTIARY_DB.filter(monster => {
            // Search filter
            const matchesSearch = monster.name?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false;

            // Type filter
            const matchesType = selectedType === 'all' || monster.creatureType === selectedType;

            // CR filter
            let matchesCR = true;
            if (selectedCR !== 'all' && monster.challengeRating !== undefined) {
                const cr = monster.challengeRating;
                if (selectedCR === '0-1') matchesCR = cr <= 1;
                else if (selectedCR === '2-5') matchesCR = cr >= 2 && cr <= 5;
                else if (selectedCR === '6-10') matchesCR = cr >= 6 && cr <= 10;
                else if (selectedCR === '11+') matchesCR = cr >= 11;
            }

            return matchesSearch && matchesType && matchesCR;
        });
    }, [searchQuery, selectedType, selectedCR]);

    const getCRColor = (cr: number | undefined) => {
        if (!cr) return 'text-slate-400';
        if (cr <= 1) return 'text-green-400';
        if (cr <= 5) return 'text-yellow-400';
        if (cr <= 10) return 'text-orange-400';
        return 'text-red-400';
    };

    const getCRIcon = (cr: number | undefined) => {
        if (!cr) return <Skull size={14} />;
        if (cr <= 5) return <Zap size={14} />;
        return <Crown size={14} />;
    };

    // Get variants for selected monster
    const variants = useMemo(() => {
        if (!selectedMonster || !selectedMonster.id) return [];
        return getMonsterVariants(selectedMonster.id);
    }, [selectedMonster]);

    const handleSelectMonster = (monster: Partial<Token>) => {
        setSelectedMonster(monster);
    };

    const handleBack = () => {
        setSelectedMonster(null);
    };

    const handleSpawnWithVariant = (variantUrl: string) => {
        if (!selectedMonster) return;

        // Spawn monster với stats từ bestiary + ảnh variant đã chọn
        onSpawn({
            ...selectedMonster,
            assetId: variantUrl // Use variant image URL
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="relative w-full max-w-6xl h-[85vh] bg-slate-900 text-slate-100 rounded-lg shadow-2xl overflow-hidden border border-slate-700 flex flex-col">

                {/* HEADER */}
                <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-800">
                    <div className="flex items-center gap-3">
                        {selectedMonster && (
                            <button
                                onClick={handleBack}
                                className="p-2 hover:bg-slate-700 rounded transition-colors"
                                title="Back to monster list"
                            >
                                <ArrowLeft size={20} />
                            </button>
                        )}
                        <Skull size={24} className="text-red-400" />
                        <h2 className="text-2xl font-bold">
                            {selectedMonster ? `${selectedMonster.name} - Chọn Token` : '📖 Bestiary - Sổ Quái Vật'}
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-700 rounded transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {!selectedMonster ? (
                    // STEP 1: Monster Selection
                    <div className="flex flex-1 overflow-hidden">
                        {/* SIDEBAR - Filters */}
                        <div className="w-64 border-r border-slate-700 bg-slate-800/50 p-4 overflow-y-auto custom-scrollbar flex flex-col gap-4">

                            {/* Search */}
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                    <Search size={12} className="inline mr-1" />
                                    Search
                                </label>
                                <input
                                    type="text"
                                    placeholder="Find monster..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded text-sm focus:outline-none focus:border-blue-500"
                                />
                            </div>

                            {/* CR Filter */}
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                    Challenge Rating
                                </label>
                                <select
                                    value={selectedCR}
                                    onChange={(e) => setSelectedCR(e.target.value)}
                                    className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded text-sm focus:outline-none focus:border-blue-500"
                                >
                                    {crRanges.map(range => (
                                        <option key={range.value} value={range.value}>{range.label}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Type Filter */}
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                    Creature Type
                                </label>
                                <select
                                    value={selectedType}
                                    onChange={(e) => setSelectedType(e.target.value)}
                                    className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded text-sm focus:outline-none focus:border-blue-500"
                                >
                                    {creatureTypes.map(type => (
                                        <option key={type} value={type}>
                                            {type === 'all' ? 'All Types' : type}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Monster Count */}
                            <div className="mt-auto pt-4 border-t border-slate-700">
                                <div className="text-xs text-slate-400">
                                    Showing <span className="text-blue-400 font-bold">{filteredMonsters.length}</span> of {BESTIARY_DB.length} monsters
                                </div>
                            </div>
                        </div>

                        {/* MAIN AREA - Monster Grid */}
                        <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {filteredMonsters.map(monster => {
                                    // Show first variant as preview
                                    const previewVariants = getMonsterVariants(monster.id || 'unknown');
                                    const previewUrl = previewVariants[0]?.url || '/tokens/default.png';

                                    return (
                                        <div
                                            key={monster.id}
                                            className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden hover:border-blue-500 transition-all hover:shadow-lg hover:shadow-blue-500/20 cursor-pointer"
                                            onClick={() => handleSelectMonster(monster)}
                                        >
                                            {/* Monster Image */}
                                            <div className="relative h-40 bg-slate-950 flex items-center justify-center overflow-hidden">
                                                <img
                                                    src={previewUrl}
                                                    alt={monster.name}
                                                    className="max-h-full max-w-full object-contain"
                                                    onError={(e) => {
                                                        e.currentTarget.src = '/tokens/default.png';
                                                    }}
                                                />
                                                {/* CR Badge */}
                                                <div className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-bold flex items-center gap-1 ${getCRColor(monster.challengeRating)} bg-slate-900/80 backdrop-blur-sm`}>
                                                    {getCRIcon(monster.challengeRating)}
                                                    CR {monster.challengeRating}
                                                </div>
                                                {/* Variant count */}
                                                {previewVariants.length > 1 && (
                                                    <div className="absolute bottom-2 left-2 px-2 py-1 rounded text-xs font-bold bg-amber-600/80 backdrop-blur-sm">
                                                        {previewVariants.length} variants
                                                    </div>
                                                )}
                                            </div>

                                            {/* Monster Info */}
                                            <div className="p-3">
                                                <h3 className="font-bold text-sm mb-1 truncate" title={monster.name}>
                                                    {monster.name}
                                                </h3>
                                                <div className="text-xs text-slate-400 mb-2">
                                                    {monster.sizeCategory} {monster.creatureType}
                                                </div>
                                                <div className="flex items-center justify-between text-xs text-slate-300 mb-3">
                                                    <span>AC {monster.armorClass}</span>
                                                    <span>HP {monster.hp?.max}</span>
                                                    <span>Speed {monster.speed}ft</span>
                                                </div>

                                                {/* Select Button */}
                                                <button
                                                    className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded text-sm transition-all active:scale-95"
                                                >
                                                    🎭 Select Token
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {filteredMonsters.length === 0 && (
                                <div className="text-center py-20 text-slate-500">
                                    <Skull size={64} className="mx-auto mb-4 opacity-20" />
                                    <p className="text-lg">No monsters found</p>
                                    <p className="text-sm">Try adjusting your filters</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    // STEP 2: Variant Selection
                    <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
                        <div className="mb-4 p-4 bg-slate-800 rounded-lg border border-slate-700">
                            <div className="text-sm text-slate-400 mb-1">Selected Monster</div>
                            <div className="text-xl font-bold">{selectedMonster.name}</div>
                            <div className="text-sm text-slate-400">
                                {selectedMonster.sizeCategory} {selectedMonster.creatureType} • CR {selectedMonster.challengeRating}
                            </div>
                        </div>

                        <div className="mb-3 text-sm font-bold text-slate-300">
                            Chọn Token Variant ({variants.length} available)
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                            {variants.map((variant, idx) => (
                                <div
                                    key={idx}
                                    className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden hover:border-emerald-500 transition-all hover:shadow-lg hover:shadow-emerald-500/20 cursor-pointer"
                                    onClick={() => handleSpawnWithVariant(variant.url)}
                                >
                                    <div className="relative aspect-square bg-slate-950 flex items-center justify-center p-2">
                                        <img
                                            src={variant.url}
                                            alt={variant.name}
                                            className="max-h-full max-w-full object-contain"
                                            onError={(e) => {
                                                e.currentTarget.src = '/tokens/default.png';
                                            }}
                                        />
                                    </div>
                                    <div className="p-2 text-center">
                                        <div className="text-xs font-bold text-slate-300 truncate" title={variant.name}>
                                            {variant.name}
                                        </div>
                                        <button className="w-full mt-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-xs transition-all active:scale-95">
                                            ⚔️ Spawn
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {variants.length === 0 && (
                                <div className="col-span-full text-center py-10 text-slate-500">
                                    <p className="text-sm">No variants found for this monster</p>
                                    <p className="text-xs mt-1">Add images to: assets/Monster/{selectedMonster.id}/</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
