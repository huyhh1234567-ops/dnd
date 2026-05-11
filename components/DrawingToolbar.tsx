
import { DrawingTool, Drawing } from '../types';
import { Pencil, Square, Circle, Minus, Type, Trash2, MousePointer } from 'lucide-react';

interface DrawingToolbarProps {
    activeTool: DrawingTool;
    onToolChange: (tool: DrawingTool) => void;
    color: string;
    onColorChange: (color: string) => void;
    strokeWidth: number;
    onStrokeWidthChange: (width: number) => void;
    fill: boolean;
    onFillChange: (fill: boolean) => void;
    fillOpacity: number;
    onFillOpacityChange: (opacity: number) => void;
    onClearAll: () => void;
    drawings: Drawing[];
}

const COLORS = [
    '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ffff00',
    '#ff00ff', '#00ffff', '#ffa500', '#800080', '#000000'
];

export function DrawingToolbar({
    activeTool,
    onToolChange,
    color,
    onColorChange,
    strokeWidth,
    onStrokeWidthChange,
    fill,
    onFillChange,
    fillOpacity,
    onFillOpacityChange,
    onClearAll,
    drawings
}: DrawingToolbarProps) {
    const tools: { id: DrawingTool; icon: any; label: string }[] = [
        { id: 'select', icon: MousePointer, label: 'Select' },
        { id: 'freehand', icon: Pencil, label: 'Freehand' },
        { id: 'rectangle', icon: Square, label: 'Rectangle' },
        { id: 'circle', icon: Circle, label: 'Circle' },
        { id: 'line', icon: Minus, label: 'Line' },
        { id: 'text', icon: Type, label: 'Text' },
        { id: 'erase', icon: Trash2, label: 'Erase' },
    ];

    return (
        <div className="absolute top-16 left-4 z-30 bg-slate-800/95 backdrop-blur-sm border border-slate-600 rounded-lg shadow-2xl p-3 min-w-[200px]">
            <div className="text-xs font-bold text-amber-500 mb-2 uppercase tracking-wider">Drawing Tools</div>

            {/* Tool Buttons */}
            <div className="grid grid-cols-4 gap-1 mb-3">
                {tools.map((tool) => {
                    const Icon = tool.icon;
                    const isActive = activeTool === tool.id;
                    return (
                        <button
                            key={tool.id}
                            onClick={() => onToolChange(tool.id)}
                            className={`p-2 rounded transition-all ${isActive
                                ? 'bg-amber-600 text-white shadow-lg'
                                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                }`}
                            title={tool.label}
                        >
                            <Icon size={16} />
                        </button>
                    );
                })}
            </div>

            {/* Color Picker */}
            <div className="mb-3">
                <label className="text-xs text-slate-400 mb-1 block">Color</label>
                <div className="grid grid-cols-5 gap-1">
                    {COLORS.map((c) => (
                        <button
                            key={c}
                            onClick={() => onColorChange(c)}
                            className={`w-8 h-8 rounded border-2 transition-all ${color === c ? 'border-amber-500 scale-110' : 'border-slate-600'
                                }`}
                            style={{ backgroundColor: c }}
                            title={c}
                        />
                    ))}
                </div>
                <input
                    type="color"
                    value={color}
                    onChange={(e) => onColorChange(e.target.value)}
                    className="w-full mt-2 h-8 rounded border border-slate-600 bg-slate-700"
                />
            </div>

            {/* Stroke Width */}
            <div className="mb-3">
                <label className="text-xs text-slate-400 mb-1 block">
                    Stroke Width: {strokeWidth}px
                </label>
                <input
                    type="range"
                    min="1"
                    max="20"
                    value={strokeWidth}
                    onChange={(e) => onStrokeWidthChange(Number(e.target.value))}
                    className="w-full"
                />
            </div>

            {/* Fill Options */}
            {(activeTool === 'rectangle' || activeTool === 'circle') && (
                <>
                    <div className="mb-3 flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={fill}
                            onChange={(e) => onFillChange(e.target.checked)}
                            className="w-4 h-4"
                            id="fill-checkbox"
                        />
                        <label htmlFor="fill-checkbox" className="text-xs text-slate-300">
                            Fill Shape
                        </label>
                    </div>

                    {fill && (
                        <div className="mb-3">
                            <label className="text-xs text-slate-400 mb-1 block">
                                Fill Opacity: {Math.round(fillOpacity * 100)}%
                            </label>
                            <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.1"
                                value={fillOpacity}
                                onChange={(e) => onFillOpacityChange(Number(e.target.value))}
                                className="w-full"
                            />
                        </div>
                    )}
                </>
            )}

            {/* Actions */}
            <div className="border-t border-slate-600 pt-3 mt-3">
                <button
                    onClick={onClearAll}
                    disabled={drawings.length === 0}
                    className="w-full bg-red-800 hover:bg-red-700 disabled:bg-slate-700 disabled:text-slate-500 text-white py-2 px-3 rounded text-xs font-bold transition-colors flex items-center justify-center gap-2"
                >
                    <Trash2 size={14} />
                    Clear All ({drawings.length})
                </button>
            </div>
        </div>
    );
}
