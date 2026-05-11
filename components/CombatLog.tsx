
import { ScrollText, Trash2 } from 'lucide-react';

export interface CombatLogEntry {
    id: string;
    timestamp: number;
    type: 'attack' | 'damage' | 'heal' | 'status' | 'turn' | 'info';
    actor: string;
    target?: string;
    message: string;
    roll?: string;
}

interface CombatLogProps {
    entries: CombatLogEntry[];
    onClear: () => void;
}

export function CombatLog({ entries, onClear }: CombatLogProps) {
    const getEntryColor = (type: CombatLogEntry['type']) => {
        switch (type) {
            case 'attack': return 'text-red-400';
            case 'damage': return 'text-orange-400';
            case 'heal': return 'text-green-400';
            case 'status': return 'text-purple-400';
            case 'turn': return 'text-blue-400';
            default: return 'text-slate-400';
        }
    };

    return (
        <div className="bg-slate-900 rounded-lg border border-slate-600 flex flex-col flex-1 min-h-0">
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b border-slate-700">
                <div className="flex items-center gap-2">
                    <ScrollText size={16} className="text-amber-500" />
                    <span className="font-bold text-sm text-slate-300">Combat Log</span>
                    <span className="text-xs text-slate-500">({entries.length})</span>
                </div>
                <button
                    onClick={onClear}
                    className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
                    disabled={entries.length === 0}
                >
                    <Trash2 size={12} />
                    Clear
                </button>
            </div>

            {/* Log Entries */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2 text-xs font-mono">
                {entries.length === 0 ? (
                    <div className="text-center text-slate-500 py-8">
                        No combat activity yet
                    </div>
                ) : (
                    entries.slice().reverse().map((entry) => (
                        <div
                            key={entry.id}
                            className={`${getEntryColor(entry.type)} leading-relaxed`}
                        >
                            <span className="text-slate-500">
                                [{new Date(entry.timestamp).toLocaleTimeString()}]
                            </span>
                            {' '}
                            <span className="font-bold">{entry.actor}</span>
                            {entry.target && (
                                <>
                                    {' → '}
                                    <span className="font-bold">{entry.target}</span>
                                </>
                            )}
                            {': '}
                            {entry.message}
                            {entry.roll && (
                                <span className="text-amber-400 ml-2">
                                    [{entry.roll}]
                                </span>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
