import { useState } from 'react';
import { CompendiumEntry } from '../types';
import { Book, Swords, Package } from 'lucide-react';

interface CompendiumPanelProps {
    entries: CompendiumEntry[];
    onDragStart: (entry: CompendiumEntry) => void;
}

const CATEGORIES = ['monsters', 'items', 'spells', 'all'] as const;

export function CompendiumPanel({ entries, onDragStart }: CompendiumPanelProps) {
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState<typeof CATEGORIES[number]>('all');

    const filtered = entries.filter(e => {
        const matchesSearch = e.name.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = category === 'all' || e.category === category;
        return matchesSearch && matchesCategory;
    });

    const getCategoryIcon = (cat: string) => {
        switch (cat) {
            case 'monsters': return Swords;
            case 'items': return Package;
            case 'spells': return Book;
            default: return Book;
        }
    };

    return (
        <div className="bg-slate-900 border border-slate-600 rounded-lg h-full flex flex-col">
            <div className="p-4 border-b border-slate-700">
                <div className="flex items-center gap-2 mb-3">
                    <Book size={20} className="text-amber-500" />
                    <h2 className="font-bold text-lg">Compendium</h2>
                </div>

                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search compendium..."
                    className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-sm mb-2"
                />

                <div className="flex gap-1">
                    {CATEGORIES.map((cat) => {
                        const Icon = getCategoryIcon(cat);
                        return (
                            <button
                                key={cat}
                                onClick={() => setCategory(cat)}
                                className={`flex-1 px-2 py-1 rounded text-xs ${category === cat
                                    ? 'bg-amber-600 text-white'
                                    : 'bg-slate-700 text-slate-300'
                                    }`}
                            >
                                <Icon size={12} className="inline mr-1" />
                                {cat}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1">
                {filtered.map((entry) => (
                    <div
                        key={entry.id}
                        draggable
                        onDragStart={() => onDragStart(entry)}
                        className="p-2 bg-slate-800 hover:bg-slate-700 rounded cursor-move border border-slate-600"
                    >
                        <div className="font-bold text-sm">{entry.name}</div>
                        <div className="text-xs text-slate-500">{entry.category}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}
