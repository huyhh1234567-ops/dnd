import React, { useState, useMemo } from 'react';
import { SpellData } from '../types';
import { SPELL_DB } from '../data/spells';
import { getMaxSpellLevel } from '../utils/rpgSystem';
import { Search, Filter, BookOpen, X, Sparkles } from 'lucide-react';

interface SpellPickerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (spell: SpellData) => void;
    playerClass: string;
    characterLevel: number;
}

export const SpellPickerModal: React.FC<SpellPickerModalProps> = ({
    isOpen,
    onClose,
    onSelect,
    playerClass,
    characterLevel
}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [showAllClasses, setShowAllClasses] = useState(false);

    // Calculate max spell level for this character
    const maxSpellLevel = getMaxSpellLevel(characterLevel, playerClass);

    // Filter spells
    const filteredSpells = useMemo(() => {
        return SPELL_DB.filter(spell => {
            // Level constraint
            if (spell.level > maxSpellLevel) return false;

            // Class filter
            if (!showAllClasses && !spell.classes.includes(playerClass.toLowerCase())) return false;

            // Search filter
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                return (
                    spell.name.toLowerCase().includes(query) ||
                    spell.school.toLowerCase().includes(query) ||
                    spell.description.toLowerCase().includes(query)
                );
            }

            return true;
        });
    }, [searchQuery, showAllClasses, playerClass, maxSpellLevel]);

    // Group by level
    const spellsByLevel = useMemo(() => {
        const groups: Record<number, SpellData[]> = {};
        filteredSpells.forEach(spell => {
            if (!groups[spell.level]) groups[spell.level] = [];
            groups[spell.level].push(spell);
        });
        return groups;
    }, [filteredSpells]);

    const handleSelect = (spell: SpellData) => {
        onSelect(spell);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-slate-900 border-2 border-[#d4af37] rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">

                {/* HEADER */}
                <div className="p-6 border-b border-slate-700 bg-gradient-to-r from-slate-900 to-slate-800">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <BookOpen size={28} className="text-[#d4af37]" />
                            <div>
                                <h2 className="text-2xl font-bold text-white">Spell Library</h2>
                                <p className="text-sm text-slate-400">
                                    {playerClass} • Level {characterLevel} • Max Spell Level: {maxSpellLevel}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    {/* SEARCH BAR */}
                    <div className="relative mb-3">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                        <input
                            type="text"
                            placeholder="Search spells by name, school, or description..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:border-[#d4af37] focus:outline-none"
                        />
                    </div>

                    {/* CLASS FILTER TOGGLE */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setShowAllClasses(!showAllClasses)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${showAllClasses
                                    ? 'bg-[#d4af37] text-slate-900'
                                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                }`}
                        >
                            <Filter size={16} />
                            {showAllClasses ? 'Showing All Classes' : `Show ${playerClass} Only`}
                        </button>
                        <span className="text-xs text-slate-500">
                            {filteredSpells.length} spell{filteredSpells.length !== 1 ? 's' : ''} available
                        </span>
                    </div>
                </div>

                {/* SPELL LIST */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                    {Object.keys(spellsByLevel).length === 0 ? (
                        <div className="text-center py-12">
                            <Sparkles size={48} className="mx-auto mb-4 text-slate-600" />
                            <p className="text-slate-400 text-lg">No spells found</p>
                            <p className="text-slate-600 text-sm mt-2">
                                Try adjusting your filters or search query
                            </p>
                        </div>
                    ) : (
                        Object.keys(spellsByLevel)
                            .map(Number)
                            .sort((a, b) => a - b)
                            .map(level => (
                                <div key={level} className="space-y-3">
                                    <h3 className="text-lg font-bold text-[#d4af37] flex items-center gap-2 sticky top-0 bg-slate-900 py-2 z-10">
                                        {level === 0 ? 'Cantrips' : `Level ${level} Spells`}
                                        <span className="text-xs text-slate-500 font-normal">
                                            ({spellsByLevel[level].length})
                                        </span>
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {spellsByLevel[level].map(spell => (
                                            <SpellCard
                                                key={spell.id}
                                                spell={spell}
                                                onSelect={handleSelect}
                                                playerClass={playerClass}
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))
                    )}
                </div>
            </div>
        </div>
    );
};

// ============= SPELL CARD COMPONENT =============
interface SpellCardProps {
    spell: SpellData;
    onSelect: (spell: SpellData) => void;
    playerClass: string;
}

const SpellCard: React.FC<SpellCardProps> = ({ spell, onSelect, playerClass }) => {
    const [expanded, setExpanded] = useState(false);

    const isClassSpell = spell.classes.includes(playerClass.toLowerCase());

    const schoolColors: Record<string, string> = {
        'Evocation': 'text-red-400',
        'Abjuration': 'text-blue-400',
        'Conjuration': 'text-yellow-400',
        'Divination': 'text-purple-400',
        'Enchantment': 'text-pink-400',
        'Illusion': 'text-indigo-400',
        'Necromancy': 'text-green-400',
        'Transmutation': 'text-orange-400'
    };

    return (
        <div
            className={`bg-slate-800 border rounded-lg p-4 hover:border-[#d4af37] transition-all cursor-pointer ${expanded ? 'border-[#d4af37]' : 'border-slate-700'
                } ${!isClassSpell ? 'opacity-60' : ''}`}
            onClick={() => setExpanded(!expanded)}
        >
            {/* Card Header */}
            <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                    <h4 className="font-bold text-white text-base mb-1">{spell.name}</h4>
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs font-bold ${schoolColors[spell.school] || 'text-slate-400'}`}>
                            {spell.school}
                        </span>
                        {!isClassSpell && (
                            <span className="text-[10px] px-2 py-0.5 bg-slate-700 text-slate-400 rounded uppercase">
                                Other Class
                            </span>
                        )}
                    </div>
                </div>
                <div className="text-xs text-slate-400 whitespace-nowrap ml-2">
                    {spell.castingTime}
                </div>
            </div>

            {/* Quick Info */}
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 mb-3">
                <div><span className="font-bold text-slate-500">Range:</span> {spell.range}</div>
                <div><span className="font-bold text-slate-500">Duration:</span> {spell.duration}</div>
            </div>

            {/* Expanded Details */}
            {expanded && (
                <div className="border-t border-slate-700 pt-3 mt-3 space-y-2 animate-in slide-in-from-top-2 fade-in">
                    <p className="text-sm text-slate-300 leading-relaxed">{spell.description}</p>

                    {spell.damage && (
                        <div className="text-xs">
                            <span className="font-bold text-[#d4af37]">Damage:</span>{' '}
                            <span className="text-slate-300">{spell.damage} {spell.damageType}</span>
                        </div>
                    )}

                    <div className="text-xs text-slate-500">
                        <span className="font-bold">Components:</span> {spell.components}
                    </div>

                    <div className="text-xs text-slate-500">
                        <span className="font-bold">Classes:</span> {spell.classes.map(c => c.charAt(0).toUpperCase() + c.slice(1)).join(', ')}
                    </div>

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onSelect(spell);
                        }}
                        className="w-full mt-3 py-2 bg-[#d4af37] hover:bg-[#c4a030] text-slate-900 font-bold rounded-lg transition-colors"
                    >
                        Add to Spellbook
                    </button>
                </div>
            )}

            {!expanded && (
                <div className="text-xs text-slate-500 italic line-clamp-2">
                    {spell.description}
                </div>
            )}
        </div>
    );
};
