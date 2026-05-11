
import { RollTable } from '../types';
import { Dice6, Play, Plus, Edit2 } from 'lucide-react';

interface RollTablePanelProps {
    tables: RollTable[];
    onCreateTable: () => void;
    onEditTable: (table: RollTable) => void;
    onRollTable: (tableId: string) => void;
}

export function RollTablePanel({ tables, onCreateTable, onEditTable, onRollTable }: RollTablePanelProps) {
    return (
        <div className="bg-slate-900 border border-slate-600 rounded-lg h-full flex flex-col">
            <div className="p-4 border-b border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Dice6 size={20} className="text-amber-500" />
                    <h2 className="font-bold text-lg">Roll Tables</h2>
                </div>
                <button
                    onClick={onCreateTable}
                    className="p-2 bg-amber-600 hover:bg-amber-500 rounded"
                >
                    <Plus size={16} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {tables.map((table) => (
                    <div
                        key={table.id}
                        className="bg-slate-800 border border-slate-600 rounded p-3"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div>
                                <div className="font-bold">{table.name}</div>
                                <div className="text-xs text-slate-500">
                                    {table.entries.length} entries • {table.formula}
                                </div>
                            </div>
                            <div className="flex gap-1">
                                <button
                                    onClick={() => onRollTable(table.id)}
                                    className="p-2 bg-green-600 hover:bg-green-500 rounded"
                                    title="Roll"
                                >
                                    <Play size={14} />
                                </button>
                                <button
                                    onClick={() => onEditTable(table)}
                                    className="p-2 bg-blue-600 hover:bg-blue-500 rounded"
                                    title="Edit"
                                >
                                    <Edit2 size={14} />
                                </button>
                            </div>
                        </div>

                        <div className="text-xs text-slate-400 space-y-1">
                            {table.entries.slice(0, 3).map((entry) => (
                                <div key={entry.id}>
                                    {entry.range}: {entry.text.substring(0, 30)}...
                                </div>
                            ))}
                            {table.entries.length > 3 && (
                                <div className="text-slate-600">
                                    +{table.entries.length - 3} more...
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {tables.length === 0 && (
                    <div className="text-center text-slate-500 py-8">
                        No roll tables yet
                    </div>
                )}
            </div>
        </div>
    );
}
