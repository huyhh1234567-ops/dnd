
import React, { useState, useEffect } from 'react';
import { Token, Item, Ability, Spell, SpellData } from '../types';
import * as RPG from '../utils/rpgSystem';
import { getMaxPreparedSpells, getSpellSlotsForLevel, isSpellcaster } from '../utils/spellProgression';
import { getClassFeaturesForLevel } from '../data/classFeatures';
import { getRacialTraits } from '../data/racialTraits';
import { hasUnselectedChoices } from '../data/classFeatures';
import { getSubracesForRace, getSubraceById } from '../data/subraces';
import { getProficienciesForCharacter } from '../data/proficiencies';
import { Save, Plus, Trash2, Backpack, Sparkles, BookOpen, ChevronUp, User, Award, Star, Moon, Sun, Share2, Link } from 'lucide-react';

import { ItemRow } from './ItemRow';
import { SpellPickerModal } from './SpellPickerModal';
import { Dice3D } from './Dice3D';
import { BaroqueOverviewTab } from './CharacterSheet/BaroqueOverviewTab';

interface CharacterSheetProps {
    token: Token | null;
    assetUrl?: string;
    onClose: () => void;
    onUpdate: (token: Token) => void;
}

const STAT_KEYS: Ability[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

export const CharacterSheet: React.FC<CharacterSheetProps> = ({ token, assetUrl, onClose, onUpdate }) => {
    if (!token) return null;
    const [data, setData] = useState<Token>(token);
    const [activeTab, setActiveTab] = useState<'main' | 'spells' | 'inventory' | 'features' | 'bio'>('main');
    const [isSpellPickerOpen, setIsSpellPickerOpen] = useState(false);


    // Level-Up Modal State
    const [showLevelUpModal, setShowLevelUpModal] = useState(false);
    const [pendingLevelUp, setPendingLevelUp] = useState<{ nextLevel: number, hpAverage: number, hitDieFace: number, conMod: number } | null>(null);
    const [isRollingHP, setIsRollingHP] = useState(false);
    const [hpRollResult, setHpRollResult] = useState<{ roll: number, total: number } | null>(null);
    const [shareLink, setShareLink] = useState<string | null>(null);
    const [shareCopied, setShareCopied] = useState(false);
    const [tunnelLoading, setTunnelLoading] = useState(false);
    const [publicLink, setPublicLink] = useState<string | null>(null);

    // ASI Modal State
    const [showASIModal, setShowASIModal] = useState(false);
    const [asiChoice, setAsiChoice] = useState<{ stat1: Ability | null, stat2: Ability | null }>({ stat1: null, stat2: null });

    const handleSave = () => {
        // Check for unselected choice features
        if (data.classFeatures && hasUnselectedChoices(data.classFeatures)) {
            alert('Please select all feature choices before saving!');
            return;
        }
        onUpdate(data);
        onClose();
    };

    // --- HELPERS ---


    // MANUAL LEVEL UP - Opens HP Choice Modal
    const performLevelUp = () => {
        if (!data.level || data.level >= 20) return;

        const nextLevel = data.level + 1;
        const conMod = RPG.getMod(data.stats.con);
        const hpAverage = Math.max(1, Math.floor((data.hitDice?.face || 8) / 2) + 1 + conMod);

        // Store pending level-up info and show modal
        setPendingLevelUp({
            nextLevel,
            hpAverage,
            hitDieFace: data.hitDice?.face || 8,
            conMod
        });
        setShowLevelUpModal(true);
    };

    // Apply Level Up with chosen HP
    const applyLevelUp = (hpGain: number) => {
        if (!pendingLevelUp) return;
        const { nextLevel } = pendingLevelUp;

        let updated: Token = {
            ...data,
            level: nextLevel,
            proficiencyBonus: RPG.calculateProficiency(nextLevel),
            hp: {
                ...data.hp,
                max: data.hp.max + hpGain,
                current: data.hp.current + hpGain
            },
            hitDice: {
                total: nextLevel,
                current: Math.min((data.hitDice?.current || 0) + 1, nextLevel),
                face: data.hitDice?.face || 8
            }
        };

        // Spell Slots for casters
        if (updated.class && isSpellcaster(updated.class)) {
            updated.spellSlots = getSpellSlotsForLevel(updated.class, nextLevel);
            if (!updated.spellcastingAbility) {
                const spellAbilityMap: Record<string, Ability> = {
                    'wizard': 'int', 'sorcerer': 'cha', 'bard': 'cha',
                    'cleric': 'wis', 'druid': 'wis', 'paladin': 'cha',
                    'ranger': 'wis', 'warlock': 'cha'
                };
                updated.spellcastingAbility = spellAbilityMap[updated.class.toLowerCase()] || 'int';
            }
        }

        // Class Features
        if (updated.class) {
            const newFeatures = getClassFeaturesForLevel(updated.class, nextLevel);
            const existingChoices = new Map<string, string>();
            updated.classFeatures?.forEach(f => {
                if (f.selected) existingChoices.set(f.id, f.selected);
            });
            updated.classFeatures = newFeatures.map(f => ({
                ...f,
                selected: existingChoices.get(f.id) || f.selected
            }));
        }

        setData(updated);
        setShowLevelUpModal(false);
        setPendingLevelUp(null);

        // ASI at levels 4, 8, 12, 16, 19
        const asiLevels = [4, 8, 12, 16, 19];
        if (asiLevels.includes(nextLevel)) {
            setTimeout(() => {
                setAsiChoice({ stat1: null, stat2: null });
                setShowASIModal(true);
            }, 300);
        }
    };

    // Sound effect for dice rolling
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

    // Roll HP dice for level up with 3D animation and sound
    const rollHPDice = () => {
        if (!pendingLevelUp || isRollingHP) return;

        // Start rolling animation
        setIsRollingHP(true);
        setHpRollResult(null);

        // Play dice rolling sounds
        const delays = [0, 100, 200, 350, 550];
        delays.forEach(d => setTimeout(playClickSound, d));

        // After rolling animation, show result
        setTimeout(() => {
            const roll = Math.floor(Math.random() * pendingLevelUp.hitDieFace) + 1;
            const total = Math.max(1, roll + pendingLevelUp.conMod);
            setHpRollResult({ roll, total });

            // After showing result, apply and close
            setTimeout(() => {
                setIsRollingHP(false);
                setHpRollResult(null);
                applyLevelUp(total);
            }, 1500);
        }, 1000);
    };

    // Apply ASI (+2 to one stat or +1 to two stats)
    const applyASI = (mode: 'single' | 'double') => {
        if (mode === 'single' && asiChoice.stat1) {
            const currentVal = data.stats[asiChoice.stat1];
            if (currentVal < 20) {
                setData({
                    ...data,
                    stats: {
                        ...data.stats,
                        [asiChoice.stat1]: Math.min(20, currentVal + 2)
                    }
                });
            }
        } else if (mode === 'double' && asiChoice.stat1 && asiChoice.stat2) {
            const val1 = data.stats[asiChoice.stat1];
            const val2 = data.stats[asiChoice.stat2];
            setData({
                ...data,
                stats: {
                    ...data.stats,
                    [asiChoice.stat1]: Math.min(20, val1 + 1),
                    [asiChoice.stat2]: Math.min(20, val2 + 1)
                }
            });
        }
        setShowASIModal(false);
    };

    const handleGainXP = (amount: number) => {
        const newXP = (data.xp?.current || 0) + amount;
        const newLevel = RPG.getLevelFromXP(newXP);
        const oldLevel = data.level;

        // Update XP first
        const updatedData = {
            ...data,
            xp: { current: newXP, max: RPG.XP_TABLE[newLevel] || 355000 }
        };

        // If leveling up, show modal instead of auto-applying
        if (newLevel > (oldLevel || 1)) {
            const conMod = RPG.getMod(data.stats.con);
            const hpAverage = Math.max(1, Math.floor((data.hitDice?.face || 8) / 2) + 1 + conMod);

            // Update XP immediately
            setData(updatedData);

            // Show level-up modal for HP choice
            setPendingLevelUp({
                nextLevel: newLevel,
                hpAverage,
                hitDieFace: data.hitDice?.face || 8,
                conMod
            });
            setShowLevelUpModal(true);
        } else {
            // No level up, just update XP
            setData(updatedData);
        }
    };

    // --- REST FUNCTIONS ---
    const performShortRest = () => {
        if (!data.hitDice || data.hitDice.current <= 0) return;

        // Roll hit dice to recover HP (using 1 die for simplicity)
        const conMod = RPG.getMod(data.stats.con);
        const hitDieRoll = Math.floor(Math.random() * data.hitDice.face) + 1 + conMod;
        const hpRecovered = Math.max(1, hitDieRoll);

        // Warlock special: regain spell slots on short rest
        let newSpellSlots = data.spellSlots;
        if (data.class?.toLowerCase() === 'warlock' && data.spellSlots) {
            newSpellSlots = {};
            for (const level in data.spellSlots) {
                newSpellSlots[level] = {
                    ...data.spellSlots[level],
                    current: data.spellSlots[level].max
                };
            }
        }

        setData({
            ...data,
            hp: {
                ...data.hp,
                current: Math.min(data.hp.max, data.hp.current + hpRecovered)
            },
            hitDice: {
                ...data.hitDice,
                current: data.hitDice.current - 1
            },
            spellSlots: newSpellSlots
        });

        alert(`Nghỉ ngơi ngắn hoàn tất! Hồi phục ${hpRecovered} HP.`);
    };

    const performLongRest = () => {
        // Full HP recovery
        const fullHp = data.hp.max;

        // Regain all spell slots
        let newSpellSlots: Record<number, { current: number; max: number }> = {};
        if (data.spellSlots) {
            for (const level in data.spellSlots) {
                const levelNum = parseInt(level);
                newSpellSlots[levelNum] = {
                    ...data.spellSlots[levelNum],
                    current: data.spellSlots[levelNum].max
                };
            }
        }

        // Regain half hit dice (minimum 1)
        const hitDiceToRecover = Math.max(1, Math.floor((data.hitDice?.total || 1) / 2));
        const newHitDiceCurrent = Math.min(data.hitDice?.total || 1, (data.hitDice?.current || 0) + hitDiceToRecover);

        // Clear conditions (except exhaustion - decrement by 1)
        const newConditions = data.conditions?.filter(c => c === 'exhausted') || [];

        setData({
            ...data,
            hp: { ...data.hp, current: fullHp },
            spellSlots: newSpellSlots,
            hitDice: { total: data.hitDice?.total || 1, current: newHitDiceCurrent, face: data.hitDice?.face || 8 },
            conditions: newConditions
        });

        alert('Nghỉ dài hoàn tất! HP đầy, Spell slots và Hit Dice được hồi phục.');
    };

    // --- SPELLBOOK LOGIC ---
    const handleSpellSelect = (spellData: SpellData) => {
        // Check for duplicates
        const isDuplicate = data.spells?.some(s => s.name.toLowerCase() === spellData.name.toLowerCase());
        if (isDuplicate) {
            alert(`${spellData.name} is already in your spellbook!`);
            return;
        }

        // Convert SpellData to Spell
        const newSpell: Spell = {
            id: crypto.randomUUID(),
            name: spellData.name,
            level: spellData.level,
            school: spellData.school,
            castingTime: spellData.castingTime,
            range: spellData.range,
            components: spellData.components,
            duration: spellData.duration,
            description: spellData.description,
            damage: spellData.damage,
            damageType: spellData.damageType,
            saveAttr: spellData.saveAttr,
            attackType: spellData.attackType,
            scaling: spellData.scaling,
            prepared: true
        };
        setData({ ...data, spells: [...(data.spells || []), newSpell] });
    };

    const updateSpell = (id: string, updates: Partial<Spell>) => {
        setData({ ...data, spells: data.spells?.map(s => s.id === id ? { ...s, ...updates } : s) || [] });
    };

    // --- FEATURE LOGIC ---
    const updateFeatureChoice = (featureId: string, choice: string) => {
        if (!data.classFeatures) return;
        setData({
            ...data,
            classFeatures: data.classFeatures.map(f =>
                f.id === featureId ? { ...f, selected: choice } : f
            )
        });
    };

    // Auto-grant racial traits when race changes
    useEffect(() => {
        if (data.race && (!data.racialTraits || data.racialTraits.length === 0)) {
            const traits = getRacialTraits(data.race);
            if (traits.length > 0) {
                setData({ ...data, racialTraits: traits });
            }
        }
    }, [data.race]);

    // Auto-grant subrace traits when subrace changes
    useEffect(() => {
        if (data.subrace) {
            const subrace = getSubraceById(data.subrace);
            if (subrace) {
                // Merge base race traits + subrace traits
                const baseTraits = getRacialTraits(data.race || '');
                const allTraits = [...baseTraits, ...subrace.traits];
                setData({ ...data, racialTraits: allTraits });
            }
        }
    }, [data.subrace]);

    // Auto-grant proficiencies when class, race, or subrace changes
    useEffect(() => {
        if (data.class && data.race) {
            const autoProficiencies = getProficienciesForCharacter(
                data.class,
                data.race,
                data.subrace
            );
            // Only auto-fill if proficiencies are empty or undefined
            if (!data.proficiencies ||
                (data.proficiencies.armor.length === 0 &&
                    data.proficiencies.weapons.length === 0 &&
                    data.proficiencies.tools.length === 0 &&
                    data.proficiencies.languages.length === 0)) {
                setData({ ...data, proficiencies: autoProficiencies });
            }
        }
    }, [data.class, data.race, data.subrace]);

    const toggleSlot = (level: number, idx: number) => {
        if (!data.spellSlots) return; // Safety check
        const slots = data.spellSlots[level];
        if (!slots) return;
        const newCurrent = idx < slots.current ? idx : idx + 1;
        setData({
            ...data,
            spellSlots: {
                ...data.spellSlots,
                [level]: { ...slots, current: Math.max(0, Math.min(slots.max, newCurrent)) }
            }
        });
    };

    // --- INVENTORY LOGIC ---
    const addItem = () => setData({
        ...data, inventory: [...data.inventory, {
            id: crypto.randomUUID(),
            name: 'New Item',
            qty: 1,
            type: 'gear',
            isEquipped: false,
            description: ''
        }]
    });

    const handleItemUpdate = (updatedItem: Item) => {
        setData({ ...data, inventory: data.inventory.map(i => i.id === updatedItem.id ? updatedItem : i) });
    };

    const handleItemDelete = (id: string) => {
        setData({ ...data, inventory: data.inventory.filter(i => i.id !== id) });
    };

    const handleItemEquip = (id: string) => {
        const item = data.inventory.find(i => i.id === id);
        if (item) {
            handleItemUpdate({ ...item, isEquipped: !item.isEquipped });
        }
    };

    // --- DERIVED MATH ---

    const spellDC = 8 + RPG.getMod(data.stats[data.spellcastingAbility || 'int'] || 10) + data.proficiencyBonus;
    const spellAtk = RPG.getMod(data.stats[data.spellcastingAbility || 'int'] || 10) + data.proficiencyBonus;

    // Calculate max prepared spells
    const maxPreparedSpells = getMaxPreparedSpells(data.level || 1, data.spellcastingAbility || 'int', data.stats);
    const preparedCount = data.spells?.filter(s => s.prepared && s.level > 0).length || 0; // Cantrips don't count

    // --- XP VISUALIZATION ---
    const currentLevel = data.level;
    const xpCurrent = data.xp?.current || 0;
    const xpPrevLevel = RPG.XP_TABLE[(currentLevel || 1) - 1] || 0;
    const xpNextLevel = RPG.XP_TABLE[currentLevel || 1] || 355000;
    const xpProgress = xpCurrent - xpPrevLevel;
    const xpNeeded = xpNextLevel - xpPrevLevel;
    const percentComplete = Math.min(100, Math.max(0, (xpProgress / xpNeeded) * 100));

    // --- STYLES ---
    const bgClass = "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100";
    const inputClass = "bg-slate-950/50 border border-slate-700/50 rounded-lg px-3 py-2 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none w-full transition-all";
    const labelClass = "text-[11px] uppercase font-bold text-slate-400 tracking-wider mb-1 block";
    const tabClass = (tab: string) => `px-6 py-3 text-sm font-semibold uppercase tracking-wide border-b-2 transition-all ${activeTab === tab
        ? 'border-amber-500 text-amber-400 bg-gradient-to-b from-slate-800/50 to-transparent shadow-lg'
        : 'border-transparent text-slate-500 hover:text-slate-300 hover:border-slate-600'
        }`;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-0 sm:p-4">
            <div className={`w-full max-w-6xl h-full sm:h-[90vh] flex flex-col sm:rounded-2xl overflow-hidden shadow-2xl border-0 sm:border border-slate-700/50 ${bgClass}`}>

                {/* HEADER */}
                <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-3 sm:p-6 border-b border-slate-800/50 flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-6 shadow-xl">
                    <div className="flex gap-3 sm:gap-4 items-center w-full sm:w-auto">
                        <div className="w-14 h-14 sm:w-20 sm:h-20 shrink-0 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 border-2 border-amber-500/30 overflow-hidden shadow-xl relative">
                            {assetUrl ? (
                                <img src={assetUrl} alt={data.name} className="w-full h-full object-contain" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-slate-400 font-bold text-3xl">
                                    {data.name.charAt(0)}
                                </div>
                            )}
                        </div>
                        <div>
                            <input
                                value={data.name}
                                onChange={e => setData({ ...data, name: e.target.value })}
                                className="text-2xl sm:text-4xl font-bold bg-transparent border-none outline-none placeholder-slate-600 text-white w-full"
                                placeholder="Character Name"
                            />
                            <div className="flex gap-2 text-sm text-slate-400 font-medium mt-1">
                                <input value={data.race} onChange={e => setData({ ...data, race: e.target.value, subrace: '' })} className="bg-transparent w-28 outline-none border-b border-dashed border-slate-700 focus:border-amber-500 transition-colors" placeholder="Race" />
                                <span>•</span>
                                <input value={data.class} onChange={e => setData({ ...data, class: e.target.value })} className="bg-transparent w-28 outline-none border-b border-dashed border-slate-700 focus:border-amber-500 transition-colors" placeholder="Class" />
                                <span>•</span>
                                <span className="text-amber-400 font-bold">Cấp {data.level}</span>
                            </div>
                            {data.race && getSubracesForRace(data.race).length > 0 && (
                                <div className="mt-2 flex items-center gap-2">
                                    <span className="text-[10px] text-slate-500 uppercase font-bold">Phân Loài:</span>
                                    <select
                                        value={data.subrace || ''}
                                        onChange={e => setData({ ...data, subrace: e.target.value })}
                                        className="bg-slate-800/50 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300 outline-none focus:border-amber-500"
                                    >
                                        <option value="">-- Chọn Subrace --</option>
                                        {getSubracesForRace(data.race).map(sr => (
                                            <option key={sr.id} value={sr.id}>{sr.name}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* XP BAR */}
                    <div className="flex-1 max-w-md">
                        <div className="flex justify-between text-[11px] font-bold uppercase text-slate-400 mb-2 font-['Inter']">
                            <span>Điểm Kinh Nghiệm</span>
                            {percentComplete >= 100 && (data.level || 1) < 20 && (
                                <button onClick={performLevelUp} className="text-amber-400 animate-pulse flex items-center gap-1 hover:text-amber-300 font-bold transition-colors">
                                    <ChevronUp size={12} /> Lên Cấp
                                </button>
                            )}
                            <span>{data.xp?.current || 0} / {xpNextLevel}</span>
                        </div>
                        <div className="h-3 bg-slate-950/50 rounded-full overflow-hidden relative border border-slate-800/50 shadow-inner">
                            <div
                                className="h-full bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 transition-all duration-500 shadow-lg"
                                style={{ width: `${percentComplete}%` }}
                            />
                        </div>
                        <div className="flex justify-end mt-2 gap-2">
                            <button onClick={() => handleGainXP(100)} className="text-[10px] px-3 py-1 bg-slate-800/80 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/80 transition-all font-['Inter']">+100 XP</button>
                            <button onClick={() => handleGainXP(500)} className="text-[10px] px-3 py-1 bg-slate-800/80 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/80 transition-all font-['Inter']">+500 XP</button>
                            <span className="text-slate-600 mx-1">|</span>
                            <button
                                onClick={performShortRest}
                                disabled={!data.hitDice || data.hitDice.current <= 0}
                                className="text-[10px] px-3 py-1 bg-indigo-900/50 rounded-lg text-indigo-300 hover:text-white hover:bg-indigo-800/80 transition-all font-['Inter'] flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"
                                title="Nghỉ ngơi ngắn: Dùng Hit Dice để hồi HP"
                            >
                                <Moon size={10} /> Nghỉ Ngắn
                            </button>
                            <button
                                onClick={performLongRest}
                                className="text-[10px] px-3 py-1 bg-amber-900/50 rounded-lg text-amber-300 hover:text-white hover:bg-amber-800/80 transition-all font-['Inter'] flex items-center gap-1"
                                title="Nghỉ dài: Hồi full HP, Spell Slots, Hit Dice"
                            >
                                <Sun size={10} /> Nghỉ Dài
                            </button>
                        </div>
                    </div>

                    <div className="flex gap-2 items-center flex-wrap">
                        {/* LAN Share */}
                        <button
                            onClick={async () => {
                                try {
                                    const api = (window as any).electronAPI;
                                    if (!api?.getSheetServerInfo) { alert('Chỉ hoạt động trong Electron'); return; }
                                    const info = await api.getSheetServerInfo();
                                    const url = `${info.baseUrl}/sheet/${token.id}`;
                                    setShareLink(url);
                                    navigator.clipboard.writeText(url);
                                    setShareCopied(true);
                                    setTimeout(() => setShareCopied(false), 2000);
                                } catch (e) { console.error(e); }
                            }}
                            className="px-3 py-2 rounded-lg border border-emerald-600/50 bg-emerald-900/30 hover:bg-emerald-800/50 text-xs font-semibold transition-all flex items-center gap-1.5 text-emerald-300"
                            title="Copy link LAN (cùng mạng)"
                        >
                            {shareCopied && !publicLink ? <><Link size={12} /> Đã Copy!</> : <><Share2 size={12} /> LAN</>}
                        </button>

                        {/* Public Internet Share */}
                        <button
                            onClick={async () => {
                                try {
                                    const api = (window as any).electronAPI;
                                    if (!api?.startSheetTunnel) { alert('Chỉ hoạt động trong Electron'); return; }
                                    setTunnelLoading(true);
                                    const result = await api.startSheetTunnel();
                                    setTunnelLoading(false);
                                    if (result.url) {
                                        const url = `${result.url}/sheet/${token.id}`;
                                        setPublicLink(url);
                                        navigator.clipboard.writeText(url);
                                        setShareCopied(true);
                                        setTimeout(() => setShareCopied(false), 2000);
                                    } else {
                                        alert('Không thể tạo tunnel: ' + (result.error || 'Unknown error'));
                                    }
                                } catch (e) { setTunnelLoading(false); console.error(e); }
                            }}
                            disabled={tunnelLoading}
                            className="px-3 py-2 rounded-lg border border-blue-600/50 bg-blue-900/30 hover:bg-blue-800/50 text-xs font-semibold transition-all flex items-center gap-1.5 text-blue-300 disabled:opacity-50"
                            title="Tạo link công khai (khác mạng)"
                        >
                            {tunnelLoading ? '⏳ Đang tạo...' : shareCopied && publicLink ? <><Link size={12} /> Đã Copy!</> : '🌐 Công Khai'}
                        </button>

                        {/* Show links */}
                        {(shareLink || publicLink) && (
                            <div className="text-[10px] text-slate-500 max-w-[200px] leading-tight">
                                {shareLink && <div className="truncate" title={shareLink}>🏠 {shareLink}</div>}
                                {publicLink && <div className="truncate text-blue-400" title={publicLink}>🌐 {publicLink}</div>}
                            </div>
                        )}

                        <div className="flex-1" />
                        <button onClick={onClose} className="px-5 py-2.5 rounded-lg border border-slate-600 hover:bg-slate-800/80 text-sm font-semibold transition-all">Đóng</button>
                        <button onClick={handleSave} className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-white text-sm font-bold flex items-center gap-2 shadow-lg shadow-amber-900/30 transition-all">
                            <Save size={16} /> Lưu
                        </button>
                    </div>
                </div>

                {/* NAVIGATION */}
                <div className="flex border-b border-slate-800/50 bg-slate-900/30 shadow-lg overflow-x-auto">
                    <button onClick={() => setActiveTab('main')} className={tabClass('main')}><User size={14} className="inline mr-1 sm:mr-2" /><span className="hidden sm:inline">Tổng Quan</span><span className="sm:hidden">Stats</span></button>
                    <button onClick={() => setActiveTab('spells')} className={tabClass('spells')}><Sparkles size={14} className="inline mr-1 sm:mr-2" /><span className="hidden sm:inline">Phép Thuật</span><span className="sm:hidden">Spells</span></button>
                    <button onClick={() => setActiveTab('inventory')} className={tabClass('inventory')}><Backpack size={14} className="inline mr-1 sm:mr-2" /><span className="hidden sm:inline">Hành Trang</span><span className="sm:hidden">Items</span></button>
                    <button onClick={() => setActiveTab('features')} className={tabClass('features')}><Award size={14} className="inline mr-1 sm:mr-2" /><span className="hidden sm:inline">Đặc Tính</span><span className="sm:hidden">Feats</span></button>
                    <button onClick={() => setActiveTab('bio')} className={tabClass('bio')}><BookOpen size={14} className="inline mr-1 sm:mr-2" /><span className="hidden sm:inline">Tiểu Sử</span><span className="sm:hidden">Bio</span></button>
                </div>

                {/* CONTENT */}
                <div className="flex-1 overflow-y-auto p-3 sm:p-6 bg-gradient-to-b from-slate-900/50 to-slate-900/80">

                    {/* === MAIN TAB - BAROQUE STYLE === */}
                    {activeTab === 'main' && (
                        <BaroqueOverviewTab
                            data={data}
                            onUpdate={(updates) => setData({ ...data, ...updates })}
                        />
                    )}

                    {/* ... (Rest of Tabs kept same) ... */}
                    {activeTab === 'spells' && (
                        <div className="space-y-6">
                            {/* SPELL STATS HEADER */}
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4 bg-slate-950 p-3 sm:p-4 rounded-lg border border-slate-800">
                                <div>
                                    <label className={labelClass}>Spell Ability</label>
                                    <select
                                        value={data.spellcastingAbility}
                                        onChange={e => setData({ ...data, spellcastingAbility: e.target.value as Ability })}
                                        className={inputClass}
                                    >
                                        {STAT_KEYS.map(k => <option key={k} value={k}>{k.toUpperCase()}</option>)}
                                    </select>
                                </div>
                                <div className="text-center">
                                    <label className={labelClass}>Save DC</label>
                                    <div className="text-2xl font-bold text-white">{spellDC}</div>
                                </div>
                                <div className="text-center">
                                    <label className={labelClass}>Attack Mod</label>
                                    <div className="text-2xl font-bold text-white">+{spellAtk}</div>
                                </div>
                                <div className="text-center">
                                    <label className={labelClass}>Prepared</label>
                                    <div className={`text-2xl font-bold ${preparedCount > maxPreparedSpells ? 'text-red-500' : 'text-indigo-400'}`}>
                                        {preparedCount} / {maxPreparedSpells}
                                    </div>
                                </div>
                                <div className="flex items-center justify-end">
                                    <button
                                        onClick={() => setIsSpellPickerOpen(true)}
                                        className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded flex items-center gap-1"
                                    >
                                        <Plus size={14} /> Browse Spells
                                    </button>
                                </div>
                            </div>

                            {/* SPELL SLOTS TRACKER */}
                            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex gap-6 overflow-x-auto">
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(level => {
                                    const slots = (data.spellSlots && data.spellSlots[level]) || { current: 0, max: 0 };
                                    return (
                                        <div key={level} className="flex flex-col items-center gap-1 min-w-[50px]">
                                            <span className="text-[10px] font-bold text-slate-500 uppercase">Lvl {level}</span>
                                            <div className="flex flex-col gap-1">
                                                {Array.from({ length: slots.max }).map((_, i) => (
                                                    <div
                                                        key={i}
                                                        onClick={() => toggleSlot(level, i)}
                                                        className={`w-3 h-3 rounded-full border cursor-pointer transition-colors ${i < slots.current ? 'bg-indigo-500 border-indigo-400' : 'bg-slate-900 border-slate-700'}`}
                                                    />
                                                ))}
                                                {slots.max === 0 && <span className="text-[9px] text-slate-700">-</span>}
                                            </div>
                                            <input
                                                type="number"
                                                value={slots.max}
                                                onChange={e => setData({ ...data, spellSlots: { ...(data.spellSlots || {}), [level]: { ...slots, max: parseInt(e.target.value) || 0, current: parseInt(e.target.value) || 0 } } })}
                                                className="w-8 text-center bg-transparent border-b border-slate-700 text-[10px] text-slate-400 focus:border-indigo-500 outline-none mt-1"
                                            />
                                        </div>
                                    )
                                })}
                            </div>

                            {/* SPELL LIST */}
                            <div className="space-y-4">
                                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(level => {
                                    const spells = data.spells?.filter(s => s.level === level) || [];
                                    if (spells.length === 0) return null;
                                    return (
                                        <div key={level}>
                                            <h3 className="text-sm font-bold text-indigo-400 border-b border-indigo-900/50 pb-1 mb-2">
                                                {level === 0 ? 'Cantrips' : `Level ${level}`}
                                            </h3>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                {spells.map(spell => (
                                                    <div key={spell.id} className="bg-slate-900 p-3 rounded border border-slate-800 hover:border-indigo-500/50 group transition-colors">
                                                        <div className="flex justify-between items-start mb-2">
                                                            <div className="flex items-center gap-2 flex-1">
                                                                {spell.level > 0 && (
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={spell.prepared}
                                                                        onChange={e => updateSpell(spell.id, { prepared: e.target.checked })}
                                                                        className="w-3 h-3 rounded border-slate-600 bg-slate-950 checked:bg-indigo-500 checked:border-indigo-500 cursor-pointer"
                                                                        title={spell.prepared ? "Prepared" : "Not prepared"}
                                                                    />
                                                                )}
                                                                <input
                                                                    value={spell.name}
                                                                    onChange={e => updateSpell(spell.id, { name: e.target.value })}
                                                                    className="font-bold text-slate-200 bg-transparent outline-none flex-1"
                                                                />
                                                            </div>
                                                            <button onClick={() => setData({ ...data, spells: data.spells?.filter(s => s.id !== spell.id) || [] })} className="text-slate-600 hover:text-red-500 opacity-0 group-hover:opacity-100">
                                                                <Trash2 size={12} />
                                                            </button>
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 mb-2">
                                                            <input value={spell.castingTime} onChange={e => updateSpell(spell.id, { castingTime: e.target.value })} className="bg-transparent border-b border-slate-800 focus:border-indigo-500 outline-none" placeholder="Time" />
                                                            <input value={spell.range} onChange={e => updateSpell(spell.id, { range: e.target.value })} className="bg-transparent border-b border-slate-800 focus:border-indigo-500 outline-none" placeholder="Range" />
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <input value={spell.damage || ''} onChange={e => updateSpell(spell.id, { damage: e.target.value })} className="bg-slate-950 px-2 py-1 rounded text-xs text-center w-16 outline-none text-red-300" placeholder="dmg" />
                                                            <select value={spell.damageType || ''} onChange={e => updateSpell(spell.id, { damageType: e.target.value })} className="bg-slate-950 text-[10px] rounded outline-none text-slate-400 capitalize">
                                                                <option value="">-</option>
                                                                <option value="acid">Acid</option>
                                                                <option value="bludgeoning">Bludgeoning</option>
                                                                <option value="cold">Cold</option>
                                                                <option value="fire">Fire</option>
                                                                <option value="force">Force</option>
                                                                <option value="lightning">Lightning</option>
                                                                <option value="necrotic">Necrotic</option>
                                                                <option value="piercing">Piercing</option>
                                                                <option value="poison">Poison</option>
                                                                <option value="psychic">Psychic</option>
                                                                <option value="radiant">Radiant</option>
                                                                <option value="slashing">Slashing</option>
                                                                <option value="thunder">Thunder</option>
                                                                <option value="heal">Heal</option>
                                                                <option value="buff">Buff</option>
                                                                <option value="utility">Utility</option>
                                                            </select>
                                                        </div>
                                                        {spell.description && (
                                                            <p className="text-[10px] text-slate-500 mt-2 leading-relaxed line-clamp-2 hover:line-clamp-none cursor-pointer transition-all" title={spell.description}>
                                                                {spell.description}
                                                            </p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                    {activeTab === 'inventory' && (
                        <div className="space-y-4">
                            <div className="flex justify-end">
                                <button onClick={addItem} className="px-3 py-1 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold rounded flex items-center gap-1">
                                    <Plus size={14} /> Add Item
                                </button>
                            </div>
                            <div className="space-y-1">
                                {data.inventory.map(item => (
                                    <ItemRow
                                        key={item.id}
                                        item={item}
                                        onUpdate={handleItemUpdate}
                                        onDelete={handleItemDelete}
                                        onEquip={handleItemEquip}
                                    />
                                ))}
                                {data.inventory.length === 0 && <div className="text-center text-slate-600 text-xs italic">Empty Inventory</div>}
                            </div>
                        </div>
                    )}

                    {activeTab === 'features' && (
                        <div className="space-y-6">
                            {/* CLASS FEATURES */}
                            <div>
                                <div className="flex items-center gap-2 mb-4">
                                    <h2 className="text-xl font-bold text-amber-500 flex items-center gap-2">
                                        <Award size={20} /> Class Features
                                    </h2>
                                    <span className="text-xs text-slate-500">({data.class} Level {data.level})</span>
                                </div>

                                {data.classFeatures && data.classFeatures.length > 0 ? (
                                    <div className="space-y-3">
                                        {data.classFeatures.map(feature => (
                                            <div
                                                key={feature.id}
                                                className={`bg-slate-900 p-4 rounded-lg border ${feature.category === 'choice' && !feature.selected
                                                    ? 'border-amber-500 shadow-lg shadow-amber-900/20'
                                                    : 'border-slate-800'
                                                    } hover:border-indigo-500/50 transition-colors`}
                                            >
                                                <div className="flex justify-between items-start mb-2">
                                                    <div className="flex-1">
                                                        <h3 className="font-bold text-indigo-400 text-lg">{feature.name}</h3>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <span className="text-xs text-slate-500">Level {feature.level}</span>
                                                            <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                                                                {feature.category}
                                                            </span>
                                                            {feature.category === 'choice' && !feature.selected && (
                                                                <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-amber-600 text-white font-bold animate-pulse">
                                                                    ⚠ CHOICE REQUIRED
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <p className="text-sm text-slate-300 leading-relaxed mb-3">
                                                    {feature.description}
                                                </p>

                                                {/* Choice features */}
                                                {feature.category === 'choice' && feature.options && (
                                                    <div className="mt-3 bg-slate-950 p-3 rounded border border-slate-700">
                                                        <label className="text-xs font-bold text-amber-500 uppercase block mb-2">Choose Your Option:</label>
                                                        <select
                                                            value={feature.selected || ''}
                                                            onChange={e => updateFeatureChoice(feature.id, e.target.value)}
                                                            className={`w-full bg-slate-900 border ${!feature.selected ? 'border-amber-500' : 'border-slate-700'
                                                                } rounded px-3 py-2 text-sm outline-none focus:border-indigo-500`}
                                                        >
                                                            <option value="" disabled>-- Select One --</option>
                                                            {feature.options.map(opt => (
                                                                <option key={opt} value={opt}>{opt}</option>
                                                            ))}
                                                        </select>
                                                        {feature.selected && (
                                                            <div className="mt-2 text-xs text-green-400 flex items-center gap-1">
                                                                <Star size={12} className="fill-green-400" /> Selected: {feature.selected}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center text-slate-600 italic py-8">
                                        No class features yet. Level up to gain features!
                                    </div>
                                )}
                            </div>

                            {/* RACIAL TRAITS */}
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-xl font-bold text-emerald-500 flex items-center gap-2">
                                        <Star size={20} /> Đặc Tính Chủng Tộc
                                    </h2>
                                    {data.race && data.subrace && (
                                        <span className="text-xs text-slate-500 bg-slate-800 px-3 py-1 rounded-full">
                                            {getSubraceById(data.subrace)?.name || data.subrace}
                                        </span>
                                    )}
                                </div>

                                {data.racialTraits && data.racialTraits.length > 0 ? (
                                    <div className="grid grid-cols-2 gap-3">
                                        {data.racialTraits.map(trait => (
                                            <div
                                                key={trait.id}
                                                className="bg-slate-900 p-3 rounded-lg border border-slate-800 hover:border-emerald-500/50 transition-colors"
                                            >
                                                <div className="flex justify-between items-start mb-2">
                                                    <h4 className="font-bold text-emerald-400">{trait.name}</h4>
                                                    <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-500">
                                                        {trait.category}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-400 leading-relaxed">
                                                    {trait.description}
                                                </p>
                                                {trait.toolProficiencies && trait.toolProficiencies.length > 0 && (
                                                    <div className="mt-2 pt-2 border-t border-slate-800">
                                                        <div className="text-[10px] text-amber-500 font-bold uppercase mb-1">🔧 Tool Proficiencies:</div>
                                                        <ul className="text-[10px] text-slate-400 list-disc list-inside">
                                                            {trait.toolProficiencies.map((tool, idx) => (
                                                                <li key={idx}>{tool}</li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center text-slate-600 italic py-6">
                                        Chọn chủng tộc để xem đặc tính
                                    </div>
                                )}
                            </div>

                            {/* NOTES */}
                            <div>
                                <h3 className="text-sm font-bold text-slate-500 mb-2">Additional Notes & Custom Features</h3>
                                <textarea
                                    value={data.features || ''}
                                    onChange={e => setData({ ...data, features: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded p-3 text-sm outline-none focus:border-amber-500"
                                    rows={4}
                                    placeholder="Custom features, feats, DM-granted abilities..."
                                />
                            </div>
                        </div>
                    )}

                    {activeTab === 'bio' && (
                        <div className="grid grid-cols-2 gap-6 h-full">
                            {/* LEFT COLUMN */}
                            <div className="flex flex-col gap-4">
                                {/* Background & Alignment */}
                                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                                    <h3 className="text-sm font-bold text-amber-500 mb-3 uppercase">Thông Tin Cơ Bản</h3>
                                    <div className="space-y-3">
                                        <div>
                                            <label className={labelClass}>Xuất Thân (Background)</label>
                                            <input value={data.background || ''} onChange={e => setData({ ...data, background: e.target.value })} className={inputClass} placeholder="Soldier, Noble, Folk Hero..." />
                                        </div>
                                        <div>
                                            <label className={labelClass}>Thiên Hướng (Alignment)</label>
                                            <select value={data.alignment || 'True Neutral'} onChange={e => setData({ ...data, alignment: e.target.value as any })} className={inputClass}>
                                                <option value="Lawful Good">Lawful Good (Trật tự Thiện)</option>
                                                <option value="Neutral Good">Neutral Good (Trung lập Thiện)</option>
                                                <option value="Chaotic Good">Chaotic Good (Hỗn loạn Thiện)</option>
                                                <option value="Lawful Neutral">Lawful Neutral (Trật tự Trung lập)</option>
                                                <option value="True Neutral">True Neutral (Trung lập)</option>
                                                <option value="Chaotic Neutral">Chaotic Neutral (Hỗn loạn Trung lập)</option>
                                                <option value="Lawful Evil">Lawful Evil (Trật tự Ác)</option>
                                                <option value="Neutral Evil">Neutral Evil (Trung lập Ác)</option>
                                                <option value="Chaotic Evil">Chaotic Evil (Hỗn loạn Ác)</option>
                                                <option value="Unaligned">Unaligned (Không thiên hướng)</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Currency */}
                                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                                    <h3 className="text-sm font-bold text-amber-500 mb-3 uppercase flex items-center gap-2">
                                        💰 Tiền Tệ
                                    </h3>
                                    <div className="grid grid-cols-5 gap-2">
                                        <div>
                                            <label className="text-[10px] text-purple-400 font-bold uppercase block mb-1">PP</label>
                                            <input
                                                type="number"
                                                value={data.currency?.pp || 0}
                                                onChange={e => setData({ ...data, currency: { cp: data.currency?.cp || 0, sp: data.currency?.sp || 0, ep: data.currency?.ep || 0, gp: data.currency?.gp || 0, pp: parseInt(e.target.value) || 0 } })}
                                                className="w-full bg-slate-950 border border-purple-700/50 rounded px-2 py-1.5 text-sm text-center font-mono outline-none focus:border-purple-500"
                                            />
                                            <span className="text-[8px] text-slate-500 block text-center mt-0.5">Platinum</span>
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-yellow-400 font-bold uppercase block mb-1">GP</label>
                                            <input
                                                type="number"
                                                value={data.currency?.gp || 0}
                                                onChange={e => setData({ ...data, currency: { cp: data.currency?.cp || 0, sp: data.currency?.sp || 0, ep: data.currency?.ep || 0, gp: parseInt(e.target.value) || 0, pp: data.currency?.pp || 0 } })}
                                                className="w-full bg-slate-950 border border-yellow-700/50 rounded px-2 py-1.5 text-sm text-center font-mono outline-none focus:border-yellow-500"
                                            />
                                            <span className="text-[8px] text-slate-500 block text-center mt-0.5">Gold</span>
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-green-400 font-bold uppercase block mb-1">EP</label>
                                            <input
                                                type="number"
                                                value={data.currency?.ep || 0}
                                                onChange={e => setData({ ...data, currency: { cp: data.currency?.cp || 0, sp: data.currency?.sp || 0, ep: parseInt(e.target.value) || 0, gp: data.currency?.gp || 0, pp: data.currency?.pp || 0 } })}
                                                className="w-full bg-slate-950 border border-green-700/50 rounded px-2 py-1.5 text-sm text-center font-mono outline-none focus:border-green-500"
                                            />
                                            <span className="text-[8px] text-slate-500 block text-center mt-0.5">Electrum</span>
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-slate-300 font-bold uppercase block mb-1">SP</label>
                                            <input
                                                type="number"
                                                value={data.currency?.sp || 0}
                                                onChange={e => setData({ ...data, currency: { cp: data.currency?.cp || 0, sp: parseInt(e.target.value) || 0, ep: data.currency?.ep || 0, gp: data.currency?.gp || 0, pp: data.currency?.pp || 0 } })}
                                                className="w-full bg-slate-950 border border-slate-600/50 rounded px-2 py-1.5 text-sm text-center font-mono outline-none focus:border-slate-400"
                                            />
                                            <span className="text-[8px] text-slate-500 block text-center mt-0.5">Silver</span>
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-orange-600 font-bold uppercase block mb-1">CP</label>
                                            <input
                                                type="number"
                                                value={data.currency?.cp || 0}
                                                onChange={e => setData({ ...data, currency: { cp: parseInt(e.target.value) || 0, sp: data.currency?.sp || 0, ep: data.currency?.ep || 0, gp: data.currency?.gp || 0, pp: data.currency?.pp || 0 } })}
                                                className="w-full bg-slate-950 border border-orange-800/50 rounded px-2 py-1.5 text-sm text-center font-mono outline-none focus:border-orange-600"
                                            />
                                            <span className="text-[8px] text-slate-500 block text-center mt-0.5">Copper</span>
                                        </div>
                                    </div>
                                    <div className="mt-3 pt-3 border-t border-slate-800">
                                        <div className="text-[10px] text-slate-500 text-center">
                                            1 PP = 10 GP | 1 GP = 10 SP | 1 SP = 10 CP
                                        </div>
                                    </div>
                                </div>

                                {/* Proficiencies */}
                                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800 flex-1">
                                    <h3 className="text-sm font-bold text-amber-500 mb-3 uppercase">Thành Thạo (Proficiencies)</h3>
                                    <div className="space-y-3">
                                        <div>
                                            <label className={labelClass}>Giáp (Armor)</label>
                                            <textarea
                                                value={data.proficiencies?.armor?.join(', ') || ''}
                                                onChange={e => setData({ ...data, proficiencies: { armor: e.target.value.split(',').map(s => s.trim()).filter(Boolean), weapons: data.proficiencies?.weapons || [], tools: data.proficiencies?.tools || [], languages: data.proficiencies?.languages || [] } })}
                                                className={`${inputClass} resize-none`}
                                                rows={2}
                                                placeholder="Light Armor, Medium Armor, Shields..."
                                            />
                                        </div>
                                        <div>
                                            <label className={labelClass}>Vũ Khí (Weapons)</label>
                                            <textarea
                                                value={data.proficiencies?.weapons?.join(', ') || ''}
                                                onChange={e => setData({ ...data, proficiencies: { armor: data.proficiencies?.armor || [], weapons: e.target.value.split(',').map(s => s.trim()).filter(Boolean), tools: data.proficiencies?.tools || [], languages: data.proficiencies?.languages || [] } })}
                                                className={`${inputClass} resize-none`}
                                                rows={2}
                                                placeholder="Simple Weapons, Longsword, Rapier..."
                                            />
                                        </div>
                                        <div>
                                            <label className={labelClass}>Công Cụ (Tools)</label>
                                            <textarea
                                                value={data.proficiencies?.tools?.join(', ') || ''}
                                                onChange={e => setData({ ...data, proficiencies: { armor: data.proficiencies?.armor || [], weapons: data.proficiencies?.weapons || [], tools: e.target.value.split(',').map(s => s.trim()).filter(Boolean), languages: data.proficiencies?.languages || [] } })}
                                                className={`${inputClass} resize-none`}
                                                rows={2}
                                                placeholder="Thieves' Tools, Smith's Tools..."
                                            />
                                        </div>
                                        <div>
                                            <label className={labelClass}>Ngôn Ngữ (Languages)</label>
                                            <textarea
                                                value={data.proficiencies?.languages?.join(', ') || ''}
                                                onChange={e => setData({ ...data, proficiencies: { armor: data.proficiencies?.armor || [], weapons: data.proficiencies?.weapons || [], tools: data.proficiencies?.tools || [], languages: e.target.value.split(',').map(s => s.trim()).filter(Boolean) } })}
                                                className={`${inputClass} resize-none`}
                                                rows={2}
                                                placeholder="Common, Elvish, Draconic..."
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* RIGHT COLUMN */}
                            <div className="flex flex-col gap-4">
                                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                                    <label className={labelClass}>Tính Cách (Personality)</label>
                                    <textarea value={(data as any).bio || ''} onChange={e => setData({ ...data, bio: e.target.value } as any)} className={`${inputClass} resize-none`} rows={4} placeholder="Mô tả tính cách, sở thích..." />
                                </div>
                                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                                    <label className={labelClass}>Lý Tưởng (Ideals)</label>
                                    <textarea className={`${inputClass} resize-none`} rows={3} placeholder="Niềm tin, lý tưởng..." />
                                </div>
                                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                                    <label className={labelClass}>Điểm Yếu (Flaws)</label>
                                    <textarea className={`${inputClass} resize-none`} rows={3} placeholder="Nỗi sợ, yếu điểm..." />
                                </div>
                                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800 flex-1">
                                    <label className={labelClass}>Ngoại Hình (Appearance)</label>
                                    <textarea className={`${inputClass} resize-none h-full`} placeholder="Màu tóc, mắt, chiều cao..." />
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>

            {/* SPELL PICKER MODAL */}
            <SpellPickerModal
                isOpen={isSpellPickerOpen}
                onClose={() => setIsSpellPickerOpen(false)}
                onSelect={handleSpellSelect}
                playerClass={data.class || ''}
                characterLevel={data.level || 1}
            />

            {/* LEVEL-UP HP CHOICE MODAL */}
            {showLevelUpModal && pendingLevelUp && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm">
                    <div className="bg-slate-900 border border-amber-500/50 rounded-xl shadow-2xl p-6 max-w-md w-full animate-in zoom-in-95">
                        <div className="text-center mb-6">
                            <div className="text-4xl mb-2">🎉</div>
                            <h2 className="text-2xl font-bold text-amber-400">Lên Cấp {pendingLevelUp.nextLevel}!</h2>
                            <p className="text-sm text-slate-400 mt-1">Chọn cách tăng HP</p>
                        </div>

                        {/* 3D Dice Rolling Animation */}
                        {(isRollingHP || hpRollResult) && (
                            <div className="flex flex-col items-center py-6">
                                <Dice3D
                                    value={hpRollResult?.roll || 0}
                                    isRolling={isRollingHP && !hpRollResult}
                                    onComplete={() => { }}
                                    size={100}
                                    color={hpRollResult ? '#22c55e' : '#fbbf24'}
                                />
                                {hpRollResult && (
                                    <div className="mt-4 text-center animate-in fade-in zoom-in-90">
                                        <p className="text-sm text-slate-400">
                                            1d{pendingLevelUp.hitDieFace} ({hpRollResult.roll}) + {pendingLevelUp.conMod} CON
                                        </p>
                                        <div className="mt-2 text-3xl font-bold text-green-400">
                                            +{hpRollResult.total} HP
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Choice Buttons - Only show when not rolling */}
                        {!isRollingHP && !hpRollResult && (
                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <button
                                    onClick={rollHPDice}
                                    className="bg-gradient-to-br from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white p-4 rounded-lg flex flex-col items-center gap-2 transition-all border border-red-400/30"
                                >
                                    <span className="text-3xl">🎲</span>
                                    <span className="font-bold">Roll Dice</span>
                                    <span className="text-xs text-red-200">1d{pendingLevelUp.hitDieFace} + {pendingLevelUp.conMod >= 0 ? '+' : ''}{pendingLevelUp.conMod} CON</span>
                                </button>
                                <button
                                    onClick={() => applyLevelUp(pendingLevelUp.hpAverage)}
                                    className="bg-gradient-to-br from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 text-white p-4 rounded-lg flex flex-col items-center gap-2 transition-all border border-blue-400/30"
                                >
                                    <span className="text-3xl">📊</span>
                                    <span className="font-bold">Lấy Trung Bình</span>
                                    <span className="text-xs text-blue-200">+{pendingLevelUp.hpAverage} HP</span>
                                </button>
                            </div>
                        )}

                        <button
                            onClick={() => { setShowLevelUpModal(false); setPendingLevelUp(null); }}
                            className="w-full py-2 text-slate-500 hover:text-slate-300 text-sm"
                        >
                            Hủy
                        </button>
                    </div>
                </div>
            )}

            {/* ASI (Ability Score Improvement) MODAL */}
            {showASIModal && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm">
                    <div className="bg-slate-900 border border-purple-500/50 rounded-xl shadow-2xl p-6 max-w-lg w-full animate-in zoom-in-95">
                        <div className="text-center mb-6">
                            <div className="text-4xl mb-2">⬆️</div>
                            <h2 className="text-2xl font-bold text-purple-400">Ability Score Improvement</h2>
                            <p className="text-sm text-slate-400 mt-1">Chọn cách tăng chỉ số</p>
                        </div>

                        {/* Option 1: +2 to one stat */}
                        <div className="bg-slate-800 p-4 rounded-lg mb-4 border border-slate-700">
                            <h3 className="text-sm font-bold text-amber-400 mb-3">Tùy chọn 1: +2 vào một chỉ số</h3>
                            <div className="flex gap-2 flex-wrap mb-3">
                                {STAT_KEYS.map(key => (
                                    <button
                                        key={key}
                                        onClick={() => setAsiChoice({ stat1: key, stat2: null })}
                                        disabled={data.stats[key] >= 20}
                                        className={`px-3 py-2 rounded text-sm font-bold uppercase transition-all ${asiChoice.stat1 === key && !asiChoice.stat2
                                            ? 'bg-amber-500 text-white'
                                            : data.stats[key] >= 20
                                                ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                                                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                            }`}
                                    >
                                        {key} ({data.stats[key]})
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={() => applyASI('single')}
                                disabled={!asiChoice.stat1 || asiChoice.stat2 !== null}
                                className="w-full py-2 bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-bold rounded transition-all"
                            >
                                Áp dụng +2 {asiChoice.stat1 && !asiChoice.stat2 ? `vào ${asiChoice.stat1.toUpperCase()}` : ''}
                            </button>
                        </div>

                        {/* Option 2: +1 to two stats */}
                        <div className="bg-slate-800 p-4 rounded-lg mb-4 border border-slate-700">
                            <h3 className="text-sm font-bold text-green-400 mb-3">Tùy chọn 2: +1 vào hai chỉ số</h3>
                            <div className="flex gap-2 flex-wrap mb-3">
                                {STAT_KEYS.map(key => (
                                    <button
                                        key={key}
                                        onClick={() => {
                                            if (asiChoice.stat1 === key) {
                                                setAsiChoice({ stat1: asiChoice.stat2, stat2: null });
                                            } else if (asiChoice.stat2 === key) {
                                                setAsiChoice({ ...asiChoice, stat2: null });
                                            } else if (!asiChoice.stat1) {
                                                setAsiChoice({ stat1: key, stat2: null });
                                            } else if (!asiChoice.stat2) {
                                                setAsiChoice({ ...asiChoice, stat2: key });
                                            }
                                        }}
                                        disabled={data.stats[key] >= 20}
                                        className={`px-3 py-2 rounded text-sm font-bold uppercase transition-all ${asiChoice.stat1 === key || asiChoice.stat2 === key
                                            ? 'bg-green-500 text-white'
                                            : data.stats[key] >= 20
                                                ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                                                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                            }`}
                                    >
                                        {key} ({data.stats[key]})
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={() => applyASI('double')}
                                disabled={!asiChoice.stat1 || !asiChoice.stat2}
                                className="w-full py-2 bg-green-600 hover:bg-green-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-bold rounded transition-all"
                            >
                                Áp dụng +1/+1 {asiChoice.stat1 && asiChoice.stat2 ? `vào ${asiChoice.stat1.toUpperCase()} & ${asiChoice.stat2.toUpperCase()}` : ''}
                            </button>
                        </div>

                        <button
                            onClick={() => setShowASIModal(false)}
                            className="w-full py-2 text-slate-500 hover:text-slate-300 text-sm"
                        >
                            Bỏ qua (không khuyến khích)
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
