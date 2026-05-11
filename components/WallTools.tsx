import { Wall, WallType } from '../types';
import { Square, DoorOpen, Eye, EyeOff, Trash2 } from 'lucide-react';

interface WallToolsProps {
    walls: Wall[];
    activeWallType: WallType | null;
    onWallTypeChange: (type: WallType | null) => void;
    onClearWalls: () => void;
}

const WALL_TYPES: { id: WallType; icon: any; label: string; color: string }[] = [
    { id: 'normal', icon: Square, label: 'Wall', color: '#64748b' },
    { id: 'door', icon: DoorOpen, label: 'Door', color: '#f59e0b' },
    { id: 'invisible', icon: EyeOff, label: 'Invisible', color: '#8b5cf6' },
    { id: 'window', icon: Eye, label: 'Window', color: '#3b82f6' },
];

export function WallTools({ walls, activeWallType, onWallTypeChange, onClearWalls }: WallToolsProps) {
    return (
        <div className="absolute top-16 left-4 z-30 bg-slate-900/95 backdrop-blur-sm border border-slate-600 rounded-lg shadow-2xl p-3 min-w-[200px]">
            <div className="text-xs font-bold text-amber-500 mb-2 uppercase tracking-wider">
                Wall Tools
            </div>

            {/* Wall Type Buttons */}
            <div className="grid grid-cols-2 gap-2 mb-3">
                {WALL_TYPES.map((type) => {
                    const Icon = type.icon;
                    const isActive = activeWallType === type.id;
                    return (
                        <button
                            key={type.id}
                            onClick={() => onWallTypeChange(isActive ? null : type.id)}
                            className={`p-3 rounded transition-all border-2 ${isActive
                                ? 'bg-amber-600 border-amber-500 text-white'
                                : 'bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700'
                                }`}
                            title={type.label}
                        >
                            <Icon size={16} className="mx-auto mb-1" style={{ color: isActive ? 'white' : type.color }} />
                            <div className="text-xs font-bold">{type.label}</div>
                        </button>
                    );
                })}
            </div>

            {/* Wall Count */}
            <div className="text-xs text-slate-400 mb-2">
                Walls: {walls.length}
            </div>

            {/* Clear Button */}
            {walls.length > 0 && (
                <button
                    onClick={onClearWalls}
                    className="w-full bg-red-800 hover:bg-red-700 text-white py-2 px-3 rounded text-xs font-bold transition-colors flex items-center justify-center gap-2"
                >
                    <Trash2 size={14} />
                    Clear All Walls
                </button>
            )}

            {/* Instructions */}
            <div className="border-t border-slate-600 pt-2 mt-2 text-[10px] text-slate-500">
                <p className="mb-1">• Click to start wall</p>
                <p className="mb-1">• Click again to finish</p>
                <p>• Right-click to cancel</p>
            </div>
        </div>
    );
}
