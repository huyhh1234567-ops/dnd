
import { Token } from '../types';
import { Shield, Flame, Snowflake, Zap, Droplet, Skull, Eye, Wind, X } from 'lucide-react';

interface StatusEffectsTrackerProps {
    token: Token;
    onAddEffect: (condition: string) => void;
    onRemoveEffect: (condition: string) => void;
}

const STATUS_EFFECTS = [
    { id: 'blinded', icon: Eye, color: '#64748b', name: 'Blinded' },
    { id: 'burning', icon: Flame, color: '#ef4444', name: 'Burning' },
    { id: 'frozen', icon: Snowflake, color: '#3b82f6', name: 'Frozen' },
    { id: 'poisoned', icon: Droplet, color: '#10b981', name: 'Poisoned' },
    { id: 'shocked', icon: Zap, color: '#eab308', name: 'Shocked' },
    { id: 'stunned', icon: Skull, color: '#8b5cf6', name: 'Stunned' },
    { id: 'invisible', icon: Wind, color: '#06b6d4', name: 'Invisible' },
    { id: 'shield', icon: Shield, color: '#f59e0b', name: 'Shield' },
];

export function StatusEffectsTracker({ token, onAddEffect, onRemoveEffect }: StatusEffectsTrackerProps) {
    const activeConditions = token.conditions || [];

    return (
        <div className="bg-slate-800 rounded-lg border border-slate-600 p-3">
            <div className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">
                Status Effects
            </div>

            {/* Active Effects */}
            {activeConditions.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                    {activeConditions.map((conditionId) => {
                        const effect = STATUS_EFFECTS.find(e => e.id === conditionId);
                        if (!effect) return null;

                        const Icon = effect.icon;
                        return (
                            <div
                                key={conditionId}
                                className="flex items-center gap-1 px-2 py-1 rounded text-xs font-bold border-2"
                                style={{
                                    backgroundColor: `${effect.color}22`,
                                    borderColor: effect.color,
                                    color: effect.color
                                }}
                            >
                                <Icon size={12} />
                                {effect.name}
                                <button
                                    onClick={() => onRemoveEffect(conditionId)}
                                    className="ml-1 hover:bg-black/20 rounded"
                                >
                                    <X size={10} />
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Available Effects to Add */}
            <div className="grid grid-cols-4 gap-1">
                {STATUS_EFFECTS.map((effect) => {
                    const Icon = effect.icon;
                    const isActive = activeConditions.includes(effect.id);

                    return (
                        <button
                            key={effect.id}
                            onClick={() => isActive ? onRemoveEffect(effect.id) : onAddEffect(effect.id)}
                            className={`p-2 rounded border transition-all ${isActive
                                ? 'border-2 scale-105'
                                : 'border border-slate-600 hover:border-slate-500 opacity-50 hover:opacity-100'
                                }`}
                            style={isActive ? {
                                backgroundColor: `${effect.color}22`,
                                borderColor: effect.color
                            } : {}}
                            title={effect.name}
                        >
                            <Icon
                                size={16}
                                style={{ color: effect.color }}
                                className="mx-auto"
                            />
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
