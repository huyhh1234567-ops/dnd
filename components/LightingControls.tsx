
import { Sun, Moon, Lightbulb, Plus, Trash2 } from 'lucide-react';
import { LightSource } from '../types';

interface LightingControlsProps {
    globalIllumination: number;
    onGlobalIlluminationChange: (value: number) => void;
    lightSources: LightSource[];
    onAddLightSource: () => void;
    onRemoveLightSource: (id: string) => void;
    showWallTools: boolean;
    onToggleWallTools: () => void;
}

export function LightingControls({
    globalIllumination,
    onGlobalIlluminationChange,
    lightSources,
    onAddLightSource,
    onRemoveLightSource,
    showWallTools,
    onToggleWallTools
}: LightingControlsProps) {
    return (
        <div className="bg-slate-900 border border-slate-600 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Lightbulb size={20} className="text-amber-500" />
                    <h3 className="font-bold text-lg">Lighting</h3>
                </div>
                <button
                    onClick={onToggleWallTools}
                    className={`px-3 py-1 rounded text-xs ${showWallTools
                        ? 'bg-amber-600 text-white'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                        }`}
                >
                    Wall Tools
                </button>
            </div>

            {/* Global Illumination */}
            <div className="mb-4">
                <label className="flex items-center justify-between text-sm font-bold text-slate-300 mb-2">
                    <span className="flex items-center gap-2">
                        {globalIllumination > 0.5 ? <Moon size={16} /> : <Sun size={16} />}
                        Darkness Level
                    </span>
                    <span className="text-amber-500">{Math.round(globalIllumination * 100)}%</span>
                </label>
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={globalIllumination}
                    onChange={(e) => onGlobalIlluminationChange(Number(e.target.value))}
                    className="w-full"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                    <span>Bright</span>
                    <span>Dark</span>
                </div>
            </div>

            {/* Light Sources */}
            <div className="border-t border-slate-700 pt-3">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-slate-300">
                        Light Sources ({lightSources.length})
                    </span>
                    <button
                        onClick={onAddLightSource}
                        className="p-1 bg-amber-600 hover:bg-amber-500 rounded"
                        title="Add Light Source"
                    >
                        <Plus size={14} />
                    </button>
                </div>

                <div className="space-y-2 max-h-40 overflow-y-auto">
                    {lightSources.map((light) => (
                        <div
                            key={light.id}
                            className="flex items-center justify-between p-2 bg-slate-800 rounded border border-slate-600"
                        >
                            <div className="text-xs">
                                <div className="font-bold">{light.name || 'Light Source'}</div>
                                <div className="text-slate-500">
                                    {light.radius}ft • {Math.round(light.intensity * 100)}%
                                </div>
                            </div>
                            <button
                                onClick={() => onRemoveLightSource(light.id)}
                                className="p-1 hover:bg-red-600 rounded"
                            >
                                <Trash2 size={12} className="text-red-400" />
                            </button>
                        </div>
                    ))}
                    {lightSources.length === 0 && (
                        <div className="text-xs text-slate-500 text-center py-4">
                            No light sources placed
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
