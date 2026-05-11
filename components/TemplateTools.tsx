
import { TemplateType, Template } from '../types';
import { Circle, Square, Minus, Triangle } from 'lucide-react';

interface TemplateToolsProps {
    activeTemplate: TemplateType | null;
    onTemplateChange: (type: TemplateType | null) => void;
    templateColor: string;
    onColorChange: (color: string) => void;
    templateSize: number;
    onSizeChange: (size: number) => void;
    opacity: number;
    onOpacityChange: (opacity: number) => void;
    templates: Template[];
    onClearAll: () => void;
}

const TEMPLATE_TYPES: { id: TemplateType; icon: any; label: string; description: string }[] = [
    { id: 'cone', icon: Triangle, label: 'Cone', description: 'Cone AoE (e.g., Burning Hands)' },
    { id: 'sphere', icon: Circle, label: 'Sphere', description: 'Sphere/Circle AoE (e.g., Fireball)' },
    { id: 'line', icon: Minus, label: 'Line', description: 'Line AoE (e.g., Lightning Bolt)' },
    { id: 'cube', icon: Square, label: 'Cube', description: 'Cube/Square AoE' },
];

const COLORS = [
    { value: '#ff0000', name: 'Fire' },
    { value: '#00ff00', name: 'Poison' },
    { value: '#0000ff', name: 'Cold' },
    { value: '#ffff00', name: 'Lightning' },
    { value: '#ff00ff', name: 'Psychic' },
    { value: '#00ffff', name: 'Thunder' },
];

export function TemplateTools({
    activeTemplate,
    onTemplateChange,
    templateColor,
    onColorChange,
    templateSize,
    onSizeChange,
    opacity,
    onOpacityChange,
    templates,
    onClearAll
}: TemplateToolsProps) {
    return (
        <div className="absolute top-16 right-4 z-30 bg-slate-800/95 backdrop-blur-sm border border-slate-600 rounded-lg shadow-2xl p-3 min-w-[220px]">
            <div className="text-xs font-bold text-amber-500 mb-2 uppercase tracking-wider">AoE Templates</div>

            {/* Template Type Buttons */}
            <div className="grid grid-cols-2 gap-2 mb-3">
                {TEMPLATE_TYPES.map((template) => {
                    const Icon = template.icon;
                    const isActive = activeTemplate === template.id;
                    return (
                        <button
                            key={template.id}
                            onClick={() => onTemplateChange(isActive ? null : template.id)}
                            className={`p-3 rounded transition-all text-left ${isActive
                                ? 'bg-amber-600 text-white shadow-lg'
                                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                }`}
                            title={template.description}
                        >
                            <div className="flex items-center gap-2 mb-1">
                                <Icon size={16} />
                                <span className="text-xs font-bold">{template.label}</span>
                            </div>
                            <div className="text-[10px] text-slate-400">{template.description}</div>
                        </button>
                    );
                })}
            </div>

            {/* Color Picker */}
            <div className="mb-3">
                <label className="text-xs text-slate-400 mb-1 block">Color</label>
                <div className="grid grid-cols-3 gap-1 mb-2">
                    {COLORS.map((c) => (
                        <button
                            key={c.value}
                            onClick={() => onColorChange(c.value)}
                            className={`h-8 rounded border-2 transition-all ${templateColor === c.value ? 'border-amber-500 scale-110' : 'border-slate-600'
                                }`}
                            style={{ backgroundColor: c.value }}
                            title={c.name}
                        />
                    ))}
                </div>
                <input
                    type="color"
                    value={templateColor}
                    onChange={(e) => onColorChange(e.target.value)}
                    className="w-full h-8 rounded border border-slate-600 bg-slate-700"
                />
            </div>

            {/* Size (in feet) */}
            <div className="mb-3">
                <label className="text-xs text-slate-400 mb-1 block">
                    Size: {templateSize} ft
                </label>
                <input
                    type="range"
                    min="5"
                    max="60"
                    step="5"
                    value={templateSize}
                    onChange={(e) => onSizeChange(Number(e.target.value))}
                    className="w-full"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                    <span>5 ft</span>
                    <span>60 ft</span>
                </div>
            </div>

            {/* Opacity */}
            <div className="mb-3">
                <label className="text-xs text-slate-400 mb-1 block">
                    Opacity: {Math.round(opacity * 100)}%
                </label>
                <input
                    type="range"
                    min="0.1"
                    max="0.8"
                    step="0.1"
                    value={opacity}
                    onChange={(e) => onOpacityChange(Number(e.target.value))}
                    className="w-full"
                />
            </div>

            {/* Active Templates Count */}
            {templates.length > 0 && (
                <div className="border-t border-slate-600 pt-3 mt-3">
                    <div className="text-xs text-slate-400 mb-2">
                        Active Templates: {templates.length}
                    </div>
                    <button
                        onClick={onClearAll}
                        className="w-full bg-red-800 hover:bg-red-700 text-white py-2 px-3 rounded text-xs font-bold transition-colors"
                    >
                        Clear All Templates
                    </button>
                </div>
            )}

            {/* Instructions */}
            <div className="border-t border-slate-600 pt-3 mt-3 text-[10px] text-slate-500">
                <p className="mb-1">• Select template type</p>
                <p className="mb-1">• Click on map to place</p>
                <p className="mb-1">• Drag to rotate/resize</p>
                <p>• Right-click to remove</p>
            </div>
        </div>
    );
}
