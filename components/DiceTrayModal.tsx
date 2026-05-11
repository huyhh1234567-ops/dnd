
import React, { useEffect } from 'react';
import { CombatSession, Ability } from '../types';
import { Dice3D } from './Dice3D';
import { X, Minimize2, Maximize2, Shield, Sword, Skull, Dices, Heart, AlertTriangle, Sparkles } from 'lucide-react';

interface DiceTrayModalProps {
    session: CombatSession;
    attackerName: string;
    targetName: string;
    onClose: () => void;
    onMinimize: () => void;
    onRollAttack: () => void;
    onRollDamage: () => void;
    onApplyDamage: () => void;
}

// Helper to display ability names
const abilityNames: Record<Ability, string> = {
    str: 'STR', dex: 'DEX', con: 'CON', int: 'INT', wis: 'WIS', cha: 'CHA'
};

export const DiceTrayModal: React.FC<DiceTrayModalProps> = ({
    session, attackerName, targetName,
    onClose, onMinimize, onRollAttack, onRollDamage, onApplyDamage
}) => {

    // --- SOUND EFFECTS ---
    useEffect(() => {
        if (session.phase === 'rolling-attack' || session.phase === 'rolling-damage' || session.phase === 'rolling-save') {
            const delays = [0, 100, 200, 350, 550];
            delays.forEach(d => setTimeout(playClickSound, d));
        }
    }, [session.phase]);

    const playClickSound = () => {
        try {
            const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(300 + Math.random() * 200, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.05);
            gain.gain.setValueAtTime(0.2, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.05);
        } catch (e) { /* ignore audio errors */ }
    };

    // --- CANCELLED SESSION ---
    if (session.phase === 'cancelled') {
        return (
            <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm pointer-events-none">
                <div className="bg-slate-950 rounded-xl shadow-2xl w-[28rem] overflow-hidden pointer-events-auto flex flex-col animate-in zoom-in-95 duration-300 border border-red-700 ring-1 ring-red-500/30">
                    <div className="bg-red-900/30 p-6 text-center">
                        <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
                        <h2 className="text-lg font-bold text-red-300 uppercase tracking-wider mb-2">Hành động bị hủy</h2>
                        <p className="text-sm text-red-200/70">{session.cancelReason || 'Unknown reason'}</p>
                        {session.rangeCheck && (
                            <p className="text-xs text-slate-400 mt-2">
                                Khoảng cách: {session.rangeCheck.distance}ft / Tầm với: {session.rangeCheck.maxRange}ft
                            </p>
                        )}
                    </div>
                    <div className="p-4 bg-slate-900">
                        <button onClick={onClose} className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold uppercase rounded">
                            Đóng
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // --- RENDER MINIMIZED ---
    if (session.minimized) {
        return (
            <div className="fixed bottom-6 right-6 z-[200] flex items-center gap-3 bg-slate-900 border border-slate-600 p-3 rounded-lg shadow-2xl animate-in slide-in-from-bottom-4 ring-1 ring-white/10">
                <div className="bg-slate-800 p-2 rounded-md">
                    <Dices size={20} className="text-amber-500" />
                </div>
                <div className="flex flex-col min-w-[120px]">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{attackerName} vs {targetName}</span>
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                        {session.actionType === 'save' && session.savingThrow ? (
                            <>Save: {session.savingThrow.targetTotal} <span className={session.savingThrow.passed ? 'text-green-400' : 'text-red-400'}>({session.savingThrow.passed ? 'PASS' : 'FAIL'})</span></>
                        ) : session.attackRoll ? (
                            <>Roll: {session.attackRoll.total} <span className={session.hitResult === 'hit' || session.hitResult === 'crit' ? 'text-green-400' : 'text-red-400'}>({session.hitResult === 'hit' ? 'HIT' : session.hitResult === 'crit' ? 'CRIT' : 'MISS'})</span></>
                        ) : session.damageRoll ? (
                            <>Dmg: <span className="text-red-400">{session.damageRoll.finalDamage}</span></>
                        ) : null}
                    </div>
                </div>
                <div className="flex gap-1 border-l border-slate-700 pl-2">
                    <button onClick={onMinimize} className="p-1.5 hover:bg-slate-700 rounded text-slate-300 transition-colors"><Maximize2 size={16} /></button>
                    <button onClick={onClose} className="p-1.5 hover:bg-slate-700 rounded text-slate-300 transition-colors"><X size={16} /></button>
                </div>
            </div>
        );
    }

    // --- DERIVED STATE ---
    const isRolling = session.phase === 'rolling-attack' || session.phase === 'rolling-damage' || session.phase === 'rolling-save';
    const isAttackPhase = session.phase.includes('attack') || session.phase === 'init-attack';
    const isSavePhase = session.phase.includes('save');
    const isDamagePhase = session.phase.includes('damage');

    // Result Calculation
    const attackTotal = session.attackRoll?.total || 0;
    const isHit = session.hitResult === 'hit' || session.hitResult === 'crit';
    const isCrit = session.attackRoll?.isCrit || session.hitResult === 'crit';
    const savePassed = session.savingThrow?.passed ?? false;

    // Dice Value to Show
    let diceValue = 0;
    if (isAttackPhase && session.attackRoll) diceValue = session.attackRoll.base;
    else if (isSavePhase && session.savingThrow) diceValue = session.savingThrow.targetRoll;
    else if (isDamagePhase && session.damageRoll) diceValue = session.damageRoll.total;

    // Determine should show damage button
    const shouldShowDamageButton = () => {
        if (session.actionType === 'attack' && isHit) return true;
        if (session.actionType === 'save' && session.phase === 'result-save') {
            // Show if target failed save, or if half damage on save
            if (!savePassed) return true;
            if (session.halfDamageOnSave) return true;
        }
        return false;
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm pointer-events-none">
            {/* WINDOW */}
            <div className="bg-slate-950 rounded-xl shadow-2xl w-[28rem] overflow-hidden pointer-events-auto flex flex-col animate-in zoom-in-95 duration-300 border border-slate-700 ring-1 ring-white/10">

                {/* HEADER */}
                <div className="bg-slate-900 p-3 flex justify-between items-center border-b border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center border border-slate-700">
                            {session.actionType === 'save' ? (
                                <Sparkles size={16} className="text-purple-400" />
                            ) : session.actionType === 'heal' ? (
                                <Heart size={16} className="text-green-400" />
                            ) : (
                                <Sword size={16} className="text-amber-500" />
                            )}
                        </div>
                        <div>
                            <div className="text-sm font-bold text-slate-200 uppercase tracking-wider leading-none mb-1">{session.actionName}</div>
                            <div className="text-[10px] text-slate-500 font-mono uppercase">{attackerName} ➔ {targetName}</div>
                        </div>
                    </div>
                    <div className="flex gap-1">
                        <button onClick={onMinimize} className="p-1.5 hover:bg-slate-800 rounded text-slate-400 transition-colors"><Minimize2 size={16} /></button>
                        <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded text-slate-400 transition-colors"><X size={16} /></button>
                    </div>
                </div>

                {/* STAGE (THE TRAY) */}
                <div className="h-64 relative overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900 z-0 opacity-100" />
                    <div className="absolute inset-0 z-0 opacity-20"
                        style={{
                            backgroundImage: 'radial-gradient(circle, #334155 1px, transparent 1px)',
                            backgroundSize: '20px 20px'
                        }}
                    />

                    {/* Dice Component - Only show during rolling/result, not init */}
                    {(isRolling || session.phase.includes('result')) && (
                        <div className="z-10 relative">
                            <Dice3D
                                value={diceValue}
                                isRolling={isRolling}
                                onComplete={() => { }}
                                color={isCrit ? '#ef4444' : isSavePhase ? '#a855f7' : isAttackPhase ? '#fbbf24' : '#ef4444'}
                                size={120}
                            />
                        </div>
                    )}

                    {/* Waiting for Roll indicator - show during init phases */}
                    {session.phase === 'init-attack' && (
                        <div className="z-10 relative text-center">
                            <div className="text-5xl mb-2">🎯</div>
                            <p className="text-amber-400 font-bold animate-pulse">Sẵn sàng roll!</p>
                        </div>
                    )}

                    {/* Result Overlay - Attack */}
                    {!isRolling && session.phase === 'result-attack' && (
                        <div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none animate-in fade-in slide-in-from-bottom-2 duration-500">
                            <div className={`inline-block px-4 py-1 rounded-full text-xs font-black uppercase tracking-[0.2em] shadow-lg border ${isHit ? 'bg-green-900/80 border-green-500 text-green-300' : 'bg-red-900/80 border-red-500 text-red-300'}`}>
                                {isCrit ? 'Critical Hit' : session.hitResult === 'crit-fail' ? 'Critical Fail' : isHit ? 'Target Hit' : 'Missed'}
                            </div>
                        </div>
                    )}

                    {/* Result Overlay - Save */}
                    {!isRolling && session.phase === 'result-save' && session.savingThrow && (
                        <div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none animate-in fade-in slide-in-from-bottom-2 duration-500">
                            <div className={`inline-block px-4 py-1 rounded-full text-xs font-black uppercase tracking-[0.2em] shadow-lg border ${savePassed ? 'bg-green-900/80 border-green-500 text-green-300' : 'bg-red-900/80 border-red-500 text-red-300'}`}>
                                {savePassed ? 'Save Passed' : 'Save Failed'}
                            </div>
                            {session.conditionsToApply && session.conditionsToApply.length > 0 && !savePassed && (
                                <div className="mt-2 text-xs text-purple-300">
                                    Sẽ áp dụng: {session.conditionsToApply.join(', ')}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* FOOTER (CONTROLS) */}
                <div className="bg-slate-900 p-4 border-t border-slate-800 space-y-4">

                    {/* Calculation Display */}
                    <div className="flex justify-between items-center text-xs font-mono text-slate-400 bg-slate-950/50 p-3 rounded border border-slate-800/50">
                        {isAttackPhase && session.attackRoll ? (
                            <>
                                <span className="flex items-center gap-2">
                                    <span className="text-slate-500">Roll</span>
                                    <span className="text-white font-bold text-lg">{session.attackRoll.base}</span>
                                    <span>+ {session.attackRoll.mod} =</span>
                                    <span className={`text-lg font-bold ${isHit ? 'text-green-400' : 'text-red-400'}`}>{attackTotal}</span>
                                </span>
                                <span className="flex items-center gap-1.5 text-slate-500 border-l border-slate-700 pl-3">
                                    Target AC <Shield size={12} /> <span className="text-white font-bold">{session.targetAC}</span>
                                </span>
                            </>
                        ) : isSavePhase && session.savingThrow ? (
                            <>
                                <span className="flex items-center gap-2">
                                    <span className="text-purple-400 font-bold">{abilityNames[session.savingThrow.ability]}</span>
                                    <span className="text-white font-bold text-lg">{session.savingThrow.targetRoll}</span>
                                    <span>+ {session.savingThrow.targetMod} =</span>
                                    <span className={`text-lg font-bold ${savePassed ? 'text-green-400' : 'text-red-400'}`}>{session.savingThrow.targetTotal}</span>
                                </span>
                                <span className="flex items-center gap-1.5 text-slate-500 border-l border-slate-700 pl-3">
                                    DC <span className="text-white font-bold">{session.savingThrow.dc}</span>
                                </span>
                            </>
                        ) : isDamagePhase && session.damageRoll ? (
                            <>
                                <span className="flex items-center gap-2">
                                    <span className="text-slate-500">Damage</span>
                                    <span className="text-white font-bold text-lg">{session.damageRoll.total}</span>
                                    {session.damageRoll.modifier !== 'normal' && (
                                        <span className={`text-xs px-2 py-0.5 rounded ${session.damageRoll.modifier === 'resistance' ? 'bg-blue-900 text-blue-300' :
                                            session.damageRoll.modifier === 'vulnerability' ? 'bg-red-900 text-red-300' :
                                                'bg-slate-700 text-slate-300'
                                            }`}>
                                            {session.damageRoll.modifier === 'resistance' ? '÷2 Kháng' :
                                                session.damageRoll.modifier === 'vulnerability' ? 'x2 Yếu' :
                                                    'Miễn nhiễm'}
                                        </span>
                                    )}
                                    <span>= <span className="text-red-400 font-bold">{session.damageRoll.finalDamage}</span></span>
                                </span>
                                <span className="text-[10px] text-slate-500 uppercase">{session.damageRoll.type}</span>
                            </>
                        ) : (
                            <span className="text-slate-500">Đang chờ...</span>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-1 gap-2">
                        {session.phase === 'init-attack' && session.actionType === 'attack' && (
                            <>
                                {/* Pre-roll info showing what's needed to hit */}
                                <div className="bg-slate-800/80 border border-amber-600/30 rounded-lg p-3 mb-2 text-center animate-in fade-in duration-300">
                                    <div className="flex items-center justify-center gap-4 text-sm">
                                        <div className="flex items-center gap-2">
                                            <Shield size={16} className="text-blue-400" />
                                            <span className="text-slate-400">AC Mục tiêu:</span>
                                            <span className="text-white font-bold text-lg">{session.targetAC}</span>
                                        </div>
                                        <div className="text-slate-600">|</div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-slate-400">Bonus:</span>
                                            <span className="text-amber-400 font-bold">+{session.attackRoll?.mod || 0}</span>
                                        </div>
                                    </div>
                                    <div className="mt-2 text-xs text-amber-300/80 italic">
                                        Cần roll ≥ <span className="font-bold text-amber-400">{Math.max(1, (session.targetAC || 10) - (session.attackRoll?.mod || 0))}</span> trên d20 để trúng
                                    </div>
                                </div>
                                <button onClick={onRollAttack} className="w-full py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold uppercase tracking-wider rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98] ring-2 ring-amber-400/30">
                                    <Dices size={18} className="animate-bounce" /> 🎲 Roll To Hit
                                </button>
                            </>
                        )}

                        {session.phase === 'result-attack' && shouldShowDamageButton() && (
                            <button onClick={onRollDamage} className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold uppercase tracking-wider rounded shadow-lg flex items-center justify-center gap-2 animate-in zoom-in duration-300 transition-all active:scale-[0.98]">
                                <Skull size={18} /> Roll Damage
                            </button>
                        )}

                        {session.phase === 'result-save' && shouldShowDamageButton() && (
                            <button onClick={onRollDamage} className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold uppercase tracking-wider rounded shadow-lg flex items-center justify-center gap-2 animate-in zoom-in duration-300 transition-all active:scale-[0.98]">
                                <Skull size={18} /> Roll Damage {savePassed && session.halfDamageOnSave ? '(Half)' : ''}
                            </button>
                        )}

                        {session.phase === 'result-attack' && !isHit && (
                            <button onClick={onClose} className="w-full py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-bold uppercase tracking-wider rounded transition-all">
                                Attack Missed (Close)
                            </button>
                        )}

                        {session.phase === 'result-save' && savePassed && !session.halfDamageOnSave && (
                            <button onClick={onClose} className="w-full py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-bold uppercase tracking-wider rounded transition-all">
                                Save Passed (Close)
                            </button>
                        )}

                        {session.phase === 'result-damage' && (
                            <button onClick={onApplyDamage} className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase tracking-wider rounded shadow-lg flex items-center justify-center gap-2 animate-in zoom-in duration-300 transition-all active:scale-[0.98]">
                                Apply {session.damageRoll?.finalDamage} Damage
                                {session.conditionsToApply && session.conditionsToApply.length > 0 && ` + ${session.conditionsToApply.length} Condition(s)`}
                            </button>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};
