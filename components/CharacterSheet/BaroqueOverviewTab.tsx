import React, { useState } from 'react';
import { Token, Ability } from '../../types';
import * as RPG from '../../utils/rpgSystem';
import { OrnatePanel } from './OrnatePanel';
import { Heart, Shield, Zap, Footprints, Skull, Plus, X, Swords, Eye, Minus } from 'lucide-react';
import { CONDITIONS, CONDITIONS_MAP } from '../../data/conditions';
import './baroque.css';

interface BaroqueOverviewTabProps {
    data: Token;
    onUpdate: (updates: Partial<Token>) => void;
}

const STAT_KEYS: Ability[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

const STAT_LABELS_VN: Record<Ability, string> = {
    str: 'Sức Mạnh',
    dex: 'Khéo Léo',
    con: 'Thể Chất',
    int: 'Trí Tuệ',
    wis: 'Khôn Ngoan',
    cha: 'Uy Tín'
};

const STAT_LABELS_EN: Record<Ability, string> = {
    str: 'STR',
    dex: 'DEX',
    con: 'CON',
    int: 'INT',
    wis: 'WIS',
    cha: 'CHA'
};




export const BaroqueOverviewTab: React.FC<BaroqueOverviewTabProps> = ({ data, onUpdate }) => {
    const combatActions = RPG.getCombatActions(data);
    const [hpDelta, setHpDelta] = useState<string>('');

    // HP calculation helpers
    const hpPercent = Math.max(0, Math.min(100, (data.hp.current / data.hp.max) * 100));
    const hpColor = hpPercent > 60 ? '#22c55e' : hpPercent > 30 ? '#eab308' : '#ef4444';
    const hpGlowColor = hpPercent > 60 ? 'rgba(34,197,94,0.4)' : hpPercent > 30 ? 'rgba(234,179,8,0.4)' : 'rgba(239,68,68,0.6)';

    // Quick HP adjustment
    const adjustHP = (amount: number) => {
        const newHP = Math.max(0, Math.min(data.hp.max + (data.hp.temp || 0), data.hp.current + amount));
        onUpdate({ hp: { ...data.hp, current: newHP } });
    };

    const applyHPDelta = (isHeal: boolean) => {
        const val = parseInt(hpDelta);
        if (isNaN(val) || val <= 0) return;
        adjustHP(isHeal ? val : -val);
        setHpDelta('');
    };

    return (
        <div className="baroque-sheet">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-5">
                {/* ═══════════════════════════════════════════ */}
                {/* LEFT COLUMN - Ability Scores (3 cols)      */}
                {/* ═══════════════════════════════════════════ */}
                <div className="sm:col-span-3 flex sm:flex-col flex-wrap gap-2 justify-center sm:justify-start">
                    {STAT_KEYS.map(key => {
                        const score = data.stats[key];
                        const modifier = RPG.getMod(score);
                        const isProficient = data.savingThrows?.[key] || false;

                        return (
                            <div
                                key={key}
                                className="stat-block-item"
                                title={`${STAT_LABELS_VN[key]} (${STAT_LABELS_EN[key]})`}
                            >
                                {/* Stat hexagon shape */}
                                <div className="stat-hex">
                                    <div className="stat-hex-inner">
                                        <div className="stat-modifier">
                                            {modifier >= 0 ? `+${modifier}` : modifier}
                                        </div>
                                        <div className="stat-score">{score}</div>
                                    </div>
                                </div>

                                {/* Label and save */}
                                <div className="stat-info">
                                    <div className="stat-name-en">{STAT_LABELS_EN[key]}</div>
                                    <div className="stat-name-vn">{STAT_LABELS_VN[key]}</div>
                                    <div
                                        className={`stat-save ${isProficient ? 'proficient' : ''}`}
                                        onClick={() => onUpdate({
                                            savingThrows: { ...data.savingThrows, [key]: !isProficient }
                                        })}
                                        title={isProficient ? 'Thành thạo Saving Throw' : 'Click để bật Saving Throw'}
                                    >
                                        <span className={`save-dot ${isProficient ? 'active' : ''}`} />
                                        <span className="save-text">
                                            Save {isProficient
                                                ? `+${modifier + data.proficiencyBonus}`
                                                : `${modifier >= 0 ? '+' : ''}${modifier}`
                                            }
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {/* Proficiency Bonus */}
                    <div className="prof-bonus-box">
                        <div className="prof-bonus-value">+{data.proficiencyBonus}</div>
                        <div className="prof-bonus-label">Thưởng Thành Thạo</div>
                    </div>

                    {/* Passive Perception */}
                    <div className="prof-bonus-box" style={{ borderColor: 'var(--gold-dark)', background: 'rgba(26,26,46,0.8)' }}>
                        <div className="prof-bonus-value" style={{ color: '#93c5fd', fontSize: '1.25rem' }}>
                            <Eye size={14} className="inline mr-1 opacity-60" />
                            {10 + RPG.getMod(data.stats.wis) + (data.skills?.perception ? data.proficiencyBonus : 0)}
                        </div>
                        <div className="prof-bonus-label">Nhận Thức Thụ Động</div>
                    </div>
                </div>

                {/* ═══════════════════════════════════════════ */}
                {/* RIGHT COLUMN - HP, Combat, Skills (9 cols) */}
                {/* ═══════════════════════════════════════════ */}
                <div className="sm:col-span-9 space-y-4 sm:space-y-5">

                    {/* ━━━━━━━━━━ HP SECTION - PROMINENT ━━━━━━━━━━ */}
                    <div className="hp-section">
                        <div className="hp-section-inner">
                            {/* HP Header */}
                            <div className="hp-header">
                                <Heart size={22} className="text-red-400" />
                                <span className="hp-title">HIT POINTS</span>
                                <Heart size={22} className="text-red-400" />
                            </div>

                            {/* HP Bar */}
                            <div className="hp-bar-container">
                                <div
                                    className="hp-bar-fill"
                                    style={{
                                        width: `${hpPercent}%`,
                                        background: `linear-gradient(90deg, ${hpColor}dd, ${hpColor})`,
                                        boxShadow: `0 0 20px ${hpGlowColor}, inset 0 1px 0 rgba(255,255,255,0.3)`
                                    }}
                                />
                                <div className="hp-bar-text">
                                    {data.hp.current} / {data.hp.max}
                                    {(data.hp.temp || 0) > 0 && (
                                        <span className="hp-temp">+{data.hp.temp} temp</span>
                                    )}
                                </div>
                            </div>

                            {/* HP Input Controls */}
                            <div className="hp-controls">
                                <div className="hp-edit-group">
                                    <label className="hp-edit-label">HP Hiện Tại</label>
                                    <input
                                        type="number"
                                        value={data.hp.current}
                                        onChange={e => onUpdate({
                                            hp: { ...data.hp, current: Math.max(0, Math.min(data.hp.max + (data.hp.temp || 0), parseInt(e.target.value) || 0)) }
                                        })}
                                        className="hp-input current"
                                    />
                                </div>
                                <div className="hp-divider">/</div>
                                <div className="hp-edit-group">
                                    <label className="hp-edit-label">HP Tối Đa</label>
                                    <input
                                        type="number"
                                        value={data.hp.max}
                                        onChange={e => onUpdate({
                                            hp: { ...data.hp, max: Math.max(1, parseInt(e.target.value) || 1) }
                                        })}
                                        className="hp-input max"
                                    />
                                </div>
                                <div className="hp-edit-group">
                                    <label className="hp-edit-label">Temp HP</label>
                                    <input
                                        type="number"
                                        value={data.hp.temp || 0}
                                        onChange={e => onUpdate({
                                            hp: { ...data.hp, temp: Math.max(0, parseInt(e.target.value) || 0) }
                                        })}
                                        className="hp-input temp"
                                    />
                                </div>
                            </div>

                            {/* Quick HP Adjustment */}
                            <div className="hp-quick-actions">
                                <button onClick={() => adjustHP(-1)} className="hp-btn damage" title="−1 HP">
                                    <Minus size={14} />
                                </button>
                                <button onClick={() => adjustHP(-5)} className="hp-btn damage" title="−5 HP">−5</button>
                                <input
                                    type="number"
                                    value={hpDelta}
                                    onChange={e => setHpDelta(e.target.value)}
                                    placeholder="Số"
                                    className="hp-delta-input"
                                    onKeyDown={e => {
                                        if (e.key === 'Enter') applyHPDelta(false);
                                    }}
                                />
                                <button
                                    onClick={() => applyHPDelta(false)}
                                    className="hp-btn damage"
                                    disabled={!hpDelta}
                                    title="Gây Sát Thương"
                                >
                                    💥 Damage
                                </button>
                                <button
                                    onClick={() => applyHPDelta(true)}
                                    className="hp-btn heal"
                                    disabled={!hpDelta}
                                    title="Hồi Máu"
                                >
                                    💚 Heal
                                </button>
                                <button onClick={() => adjustHP(5)} className="hp-btn heal" title="+5 HP">+5</button>
                                <button onClick={() => adjustHP(1)} className="hp-btn heal" title="+1 HP">
                                    <Plus size={14} />
                                </button>
                            </div>

                            {/* Hit Dice */}
                            {data.hitDice && (
                                <div className="hit-dice-row">
                                    <span className="hit-dice-label">Hit Dice:</span>
                                    <span className="hit-dice-value">
                                        {data.hitDice.current}d{data.hitDice.face}
                                    </span>
                                    <span className="hit-dice-total">
                                        / {data.hitDice.total}d{data.hitDice.face}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* ━━━━━━━━━━ COMBAT STATS ROW ━━━━━━━━━━ */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {/* AC */}
                        <div className="combat-stat-card">
                            <div className="combat-card-icon">
                                <Shield size={28} />
                            </div>
                            <input
                                type="number"
                                value={data.armorClass}
                                onChange={e => onUpdate({ armorClass: parseInt(e.target.value) || 10 })}
                                className="combat-card-value-input"
                            />
                            <div className="combat-card-label">Lớp Giáp (AC)</div>
                        </div>

                        {/* Initiative */}
                        <div className="combat-stat-card">
                            <div className="combat-card-icon" style={{ color: '#facc15' }}>
                                <Zap size={28} />
                            </div>
                            <div className="combat-card-value">
                                {RPG.getMod(data.stats.dex) >= 0 ? '+' : ''}{RPG.getMod(data.stats.dex)}
                            </div>
                            <div className="combat-card-label">Sáng Kiến (Init)</div>
                        </div>

                        {/* Speed */}
                        <div className="combat-stat-card">
                            <div className="combat-card-icon" style={{ color: '#60a5fa' }}>
                                <Footprints size={28} />
                            </div>
                            <input
                                type="number"
                                value={data.speed || 30}
                                onChange={e => onUpdate({ speed: parseInt(e.target.value) || 30 })}
                                className="combat-card-value-input"
                            />
                            <div className="combat-card-label">Tốc Độ (ft)</div>
                        </div>

                        {/* Death Saves */}
                        <div className="combat-stat-card">
                            <div className="combat-card-icon" style={{ color: '#94a3b8' }}>
                                <Skull size={24} />
                            </div>
                            <div className="death-saves-compact">
                                <div className="death-save-row">
                                    <span className="death-save-label success">✓</span>
                                    <div className="death-save-dots">
                                        {[1, 2, 3].map(i => (
                                            <div
                                                key={i}
                                                className={`death-save-circle success ${(data.deathSaves?.successes || 0) >= i ? 'filled' : ''}`}
                                                onClick={() => onUpdate({
                                                    deathSaves: {
                                                        successes: (data.deathSaves?.successes || 0) >= i ? i - 1 : i,
                                                        failures: data.deathSaves?.failures || 0
                                                    }
                                                })}
                                            />
                                        ))}
                                    </div>
                                </div>
                                <div className="death-save-row">
                                    <span className="death-save-label failure">✗</span>
                                    <div className="death-save-dots">
                                        {[1, 2, 3].map(i => (
                                            <div
                                                key={i}
                                                className={`death-save-circle failure ${(data.deathSaves?.failures || 0) >= i ? 'filled' : ''}`}
                                                onClick={() => onUpdate({
                                                    deathSaves: {
                                                        successes: data.deathSaves?.successes || 0,
                                                        failures: (data.deathSaves?.failures || 0) >= i ? i - 1 : i
                                                    }
                                                })}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="combat-card-label">Cứu Tử</div>
                        </div>
                    </div>

                    {/* ━━━━━━━━━━ CONDITIONS ━━━━━━━━━━ */}
                    <OrnatePanel title="TRẠNG THÁI (CONDITIONS)">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex-1" />
                            <div className="relative group">
                                <button className="text-xs px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-colors flex items-center gap-1 border border-slate-700">
                                    <Plus size={12} /> Thêm
                                </button>
                                {/* Dropdown */}
                                <div className="absolute right-0 top-full mt-1 w-64 bg-slate-900 border border-gold-dark rounded-lg shadow-xl z-50 hidden group-hover:block max-h-64 overflow-y-auto panel-scrollable">
                                    {CONDITIONS.filter(c => !data.conditions.includes(c.id)).map(cond => (
                                        <button
                                            key={cond.id}
                                            onClick={() => onUpdate({ conditions: [...data.conditions, cond.id] })}
                                            className="w-full px-3 py-2 text-left text-xs hover:bg-slate-800 flex items-center gap-2 border-b border-slate-800 last:border-0"
                                        >
                                            <span className="text-lg">{cond.icon}</span>
                                            <div>
                                                <div className="font-bold text-slate-200">{cond.name}</div>
                                                <div className="text-[10px] text-slate-500">{cond.nameEn}</div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {data.conditions.length === 0 ? (
                                <div className="text-xs text-slate-600 italic">Không có trạng thái bất lợi</div>
                            ) : (
                                data.conditions.map(condId => {
                                    const cond = CONDITIONS_MAP[condId];
                                    if (!cond) return null;
                                    return (
                                        <div
                                            key={condId}
                                            className={`relative group px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${cond.color} text-white cursor-help`}
                                        >
                                            <span>{cond.icon}</span>
                                            <span>{cond.name}</span>
                                            <button
                                                onClick={() => onUpdate({ conditions: data.conditions.filter(c => c !== condId) })}
                                                className="ml-1 hover:bg-white/20 rounded-full p-0.5 transition-colors"
                                            >
                                                <X size={10} />
                                            </button>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </OrnatePanel>

                    {/* ━━━━━━━━━━ BOTTOM: SKILLS + ACTIONS ━━━━━━━━━━ */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                        {/* Skills */}
                        <OrnatePanel title="KỸ NĂNG (SKILLS)" scrollable>
                            <div className="space-y-0.5">
                                {Object.entries(data.skills || {}).map(([key, val]) => {
                                    // Determine ability modifier for this skill
                                    const skillAbilityMap: Record<string, Ability> = {
                                        acrobatics: 'dex', animalHandling: 'wis', arcana: 'int',
                                        athletics: 'str', deception: 'cha', history: 'int',
                                        insight: 'wis', intimidation: 'cha', investigation: 'int',
                                        medicine: 'wis', nature: 'int', perception: 'wis',
                                        performance: 'cha', persuasion: 'cha', religion: 'int',
                                        sleightOfHand: 'dex', stealth: 'dex', survival: 'wis'
                                    };
                                    const ability = skillAbilityMap[key] || 'str';
                                    const mod = RPG.getMod(data.stats[ability]);
                                    const totalMod = val ? mod + data.proficiencyBonus : mod;

                                    return (
                                        <div
                                            key={key}
                                            className="skill-row"
                                            onClick={() => onUpdate({ skills: { ...data.skills, [key]: !val } })}
                                        >
                                            <div className={`skill-prof-dot ${val ? 'active' : ''}`} />
                                            <span className={`skill-name ${val ? 'proficient' : ''}`}>
                                                {key.replace(/([A-Z])/g, ' $1').trim()}
                                            </span>
                                            <span className="skill-ability">({ability.toUpperCase()})</span>
                                            <span className={`skill-mod ${val ? 'proficient' : ''}`}>
                                                {totalMod >= 0 ? '+' : ''}{totalMod}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </OrnatePanel>

                        {/* Available Actions */}
                        <OrnatePanel title="HÀNH ĐỘNG (ACTIONS)" scrollable>
                            <div className="space-y-2">
                                {combatActions.length === 0 ? (
                                    <div className="text-xs text-slate-600 italic text-center py-4">
                                        Trang bị vũ khí để xem hành động
                                    </div>
                                ) : (
                                    combatActions.map((action, idx) => (
                                        <div key={idx} className="action-card">
                                            <div className="action-header">
                                                <Swords size={14} className="text-amber-500" />
                                                <span className="action-name">{action.name}</span>
                                            </div>
                                            <div className="action-meta">
                                                {action.type} • {action.range}
                                            </div>
                                            <div className="action-stats">
                                                <span className="action-hit">
                                                    {RPG.formatBonus(action.toHitBonus)} Hit
                                                </span>
                                                <span className="action-damage">
                                                    {action.damageDice}{RPG.formatBonus(action.damageBonus)} {action.damageType.substring(0, 3)}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </OrnatePanel>
                    </div>
                </div>
            </div>
        </div>
    );
};
