
import React, { useState } from 'react';
import { RACES, CLASSES, BACKGROUNDS } from '../data/dndContent';
import { generateCharacter, CharacterSelections, STANDARD_ARRAY } from '../utils/characterGenerator';
import { Token, Ability } from '../types';
import * as RPG from '../utils/rpgSystem';
import { ChevronRight, ChevronLeft, Shield, Sword, BookOpen, User, Check, Dice5, Zap, Package, Image } from 'lucide-react';
import { getStartingEquipmentForClass } from '../data/startingEquipment';
import { getRacialTraits } from '../data/racialTraits';
import { getPlayerCharacterVariants } from '../utils/assetUtils';

interface CharacterCreatorModalProps {
    assetId?: string; // Optional - will use selected token variant instead
    dropX?: number; // Optional - center of screen if not provided
    dropY?: number; // Optional - center of screen if not provided
    onClose: () => void;
    onSave: (token: Token) => void;
}

const STAT_LABELS: Record<Ability, string> = { str: 'Sức Mạnh (STR)', dex: 'Khéo Léo (DEX)', con: 'Thể Chất (CON)', int: 'Trí Tuệ (INT)', wis: 'Khôn Ngoan (WIS)', cha: 'Uy Tín (CHA)' };

const CLASS_STAT_PRIORITY: Record<string, Ability[]> = {
    'barbarian': ['str', 'con', 'dex', 'wis', 'cha', 'int'],
    'bard': ['cha', 'dex', 'con', 'wis', 'int', 'str'],
    'cleric': ['wis', 'con', 'str', 'dex', 'int', 'cha'],
    'druid': ['wis', 'con', 'dex', 'int', 'str', 'cha'],
    'fighter': ['str', 'con', 'dex', 'wis', 'int', 'cha'],
    'monk': ['dex', 'wis', 'con', 'str', 'int', 'cha'],
    'paladin': ['str', 'cha', 'con', 'wis', 'dex', 'int'],
    'ranger': ['dex', 'wis', 'con', 'str', 'int', 'cha'],
    'rogue': ['dex', 'int', 'con', 'wis', 'cha', 'str'],
    'sorcerer': ['cha', 'con', 'dex', 'wis', 'int', 'str'],
    'warlock': ['cha', 'con', 'dex', 'wis', 'int', 'str'],
    'wizard': ['int', 'con', 'dex', 'wis', 'cha', 'str']
};

export const CharacterCreatorModal: React.FC<CharacterCreatorModalProps> = ({
    assetId = '', // Default empty - will be set from token selection
    dropX = 10, // Default near origin (grid coordinates, not pixels)
    dropY = 10,
    onClose,
    onSave
}) => {
    const [step, setStep] = useState(0);
    const [selections, setSelections] = useState<CharacterSelections>({
        raceId: '',
        classId: '',
        backgroundId: '',
        name: '',
        assignedStats: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 }
    });
    const [selectedEquipmentPackageId, setSelectedEquipmentPackageId] = useState<string>('');
    const [selectedTokenUrl, setSelectedTokenUrl] = useState<string>(assetId || ''); // Fallback to empty

    const handleNext = () => {
        // Auto-skip token selection step if no variants available
        if (step === 1) { // After class selection
            const variants = getPlayerCharacterVariants(selections.raceId, selections.classId);
            if (variants.length === 0) {
                setStep(prev => prev + 2); // Skip token selection step
                return;
            }
        }
        setStep(prev => prev + 1);
    };

    const handleBack = () => setStep(prev => prev - 1);

    const handleCreate = () => {
        try {
            const tokenData = {
                id: crypto.randomUUID(),
                assetId: selectedTokenUrl || '/tokens/default.png', // Fallback to default
                x: dropX || 400,
                y: dropY || 300
            };
            const newToken = generateCharacter(selections, tokenData);

            // Add starting equipment to inventory
            if (selectedEquipmentPackageId) {
                const packages = getStartingEquipmentForClass(selections.classId);
                const selectedPackage = packages.find(pkg => pkg.id === selectedEquipmentPackageId);
                if (selectedPackage) {
                    newToken.inventory = [...(newToken.inventory || []), ...selectedPackage.items];
                }
            }

            onSave(newToken);
        } catch (e) {
            console.error("Failed to generate character:", e);
            alert("Error generating character. Check console.");
        }
    };

    const isStepValid = () => {
        if (step === 0) return !!selections.raceId;
        if (step === 1) return !!selections.classId;
        if (step === 2) return !!selectedTokenUrl; // Token selection (always valid since defaults to assetId)
        if (step === 3) return (Object.values(selections.assignedStats) as number[]).every(v => v > 0);
        if (step === 4) return !!selections.backgroundId && !!selections.name.trim();
        if (step === 5) return !!selectedEquipmentPackageId; // Equipment selection
        return true;
    };

    const handleAutoDistribute = () => {
        if (!selections.classId) return;
        const priorities = CLASS_STAT_PRIORITY[selections.classId];
        if (!priorities) return;

        const newStats = { ...selections.assignedStats };
        priorities.forEach((stat, index) => {
            newStats[stat] = STANDARD_ARRAY[index];
        });

        setSelections({ ...selections, assignedStats: newStats });
    };

    // --- STEP COMPONENTS ---

    // 1. RACE SELECTION
    const renderRaceStep = () => (
        <div className="grid grid-cols-3 gap-4 h-full overflow-y-auto custom-scrollbar p-1">
            {RACES.map(race => (
                <div
                    key={race.id}
                    onClick={() => setSelections({ ...selections, raceId: race.id })}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all hover:scale-[1.02] flex flex-col gap-2 ${selections.raceId === race.id ? 'border-[#d4af37] bg-[#d4af37]/10' : 'border-slate-700 bg-slate-800 hover:border-slate-500'}`}
                >
                    <div className="font-cinzel font-bold text-lg text-white">{race.name}</div>
                    <div className="text-xs text-slate-400">{race.size === 'Small' ? 'Nhỏ' : race.size === 'Medium' ? 'Vừa' : race.size} • Tốc độ: {race.speed} ft</div>
                    <div className="flex flex-wrap gap-1 mt-2">
                        {race.abilityBonuses && Object.entries(race.abilityBonuses).map(([stat, val]) => (
                            <span key={stat} className="text-[10px] bg-slate-950 px-2 py-0.5 rounded text-emerald-400 font-bold uppercase">
                                {stat} +{String(val)}
                            </span>
                        ))}
                    </div>
                    <ul className="text-xs text-slate-300 mt-2 space-y-1">
                        {getRacialTraits(race.id).slice(0, 3).map(trait => (
                            <li key={trait.id} className="relative group cursor-help">
                                <div className="flex items-start gap-1">
                                    <span className="text-slate-500">•</span>
                                    <span>{trait.name}</span>
                                </div>
                                {/* Tooltip */}
                                <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 w-64 bg-slate-950 border border-amber-600 rounded p-2 text-[10px] leading-relaxed shadow-xl">
                                    <div className="font-bold text-amber-400 mb-1">{trait.name}</div>
                                    <div className="text-slate-300">{trait.description}</div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );

    // 2. CLASS SELECTION
    const renderClassStep = () => (
        <div className="grid grid-cols-3 gap-4 h-full overflow-y-auto custom-scrollbar p-1">
            {CLASSES.map(cls => {
                const primary = (cls as any).primaryAbility || (cls.savingThrows && cls.savingThrows.length > 0 ? [cls.savingThrows[0]] : ['?']);

                // Vietnamese class descriptions
                const classDescVN: Record<string, string> = {
                    'barbarian': 'Chiến binh dũng mãnh từ vùng hoang dã, có thể vào trạng thái Cuồng Nộ (Rage) trong chiến đấu.',
                    'bard': 'Phù thủy truyền cảm hứng với sức mạnh từ âm nhạc tạo hóa.',
                    'cleric': 'Vị tư tế sử dụng ma thuật thần thánh để phục vụ thần linh.',
                    'druid': 'Thầy tu của Đức Tin Cổ Xưa, sử dụng sức mạnh tự nhiên và biến hình động vật.',
                    'fighter': 'Bậc thầy chiến đấu, thành thạo với mọi loại vũ khí và áo giáp.',
                    'monk': 'Võ sư khai thác sức mạnh cơ thể để đạt sự hoàn hảo về thể chất và tinh thần.',
                    'paladin': 'Chiến binh thánh thiện ràng buộc bởi lời thề thiêng liêng.',
                    'ranger': 'Chiến binh sử dụng kỹ năng chiến đấu và ma thuật tự nhiên để chống kẻ thù ở biên giới.',
                    'rogue': 'Kẻ gian sử dụng tàng hình và mưu mẹo để vượt qua chướng ngại và kẻ địch.',
                    'sorcerer': 'Phù thủy có ma thuật bẩm sinh từ huyết mạch hoặc quà tặng.',
                    'warlock': 'Người sử dụng ma thuật từ giao ước với một thực thể ngoài vị diện.',
                    'wizard': 'Học giả ma thuật có thể điều khiển cấu trúc của thực tại.'
                };

                return (
                    <div
                        key={cls.id}
                        onClick={() => setSelections({ ...selections, classId: cls.id })}
                        className={`p-4 border-2 rounded-lg cursor-pointer transition-all hover:scale-[1.02] flex flex-col gap-2 relative group ${selections.classId === cls.id ? 'border-[#d4af37] bg-[#d4af37]/10' : 'border-slate-700 bg-slate-800 hover:border-slate-500'}`}
                    >
                        <div className="font-cinzel font-bold text-lg text-white">{cls.name}</div>
                        <div className="text-xs text-slate-400 font-bold flex gap-3">
                            <span>Xúc Xắc Máu: d{cls.hitDie}</span>
                            <span>Chính: {Array.isArray(primary) ? primary.join(', ').toUpperCase() : primary}</span>
                        </div>
                        <div className="text-xs text-slate-400 italic mt-1 line-clamp-2">{classDescVN[cls.id] || cls.description}</div>
                        <div className="mt-auto pt-2">
                            <span className="text-[10px] uppercase font-bold text-slate-500">Saving Throws</span>
                            <div className="flex gap-1">
                                {(cls.savingThrows || []).map(s => <span key={s} className="text-[10px] bg-slate-900 px-1.5 rounded text-amber-500 font-bold uppercase">{s}</span>)}
                            </div>
                        </div>

                        {/* Tooltip for Proficiencies */}
                        <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 w-72 max-h-64 overflow-y-auto bg-slate-950 border border-amber-600 rounded p-3 text-xs leading-relaxed shadow-xl">
                            <div className="font-bold text-amber-400 mb-2">Thành Thạo (Proficiencies):</div>
                            <ul className="space-y-1 text-slate-300">
                                {cls.proficiencies.map((prof, idx) => {
                                    // Vietnamese translation map
                                    const profVN: Record<string, string> = {
                                        'Light Armor': 'Áo Giáp Nhẹ',
                                        'Medium Armor': 'Áo Giáp Trung Bình',
                                        'Heavy Armor': 'Áo Giáp Nặng',
                                        'All Armor': 'Mọi Loại Áo Giáp',
                                        'Light/Medium Armor': 'Áo Giáp Nhẹ/Trung Bình',
                                        'Light/Medium Armor (Non-metal)': 'Áo Giáp Nhẹ/TB (Không Kim Loại)',
                                        'Shields': 'Khiên',
                                        'Shields (Non-metal)': 'Khiên (Không Kim Loại)',
                                        'Simple Weapons': 'Vũ Khí Đơn Giản',
                                        'Martial Weapons': 'Vũ Khí Chiến Đấu',
                                        'Simple/Martial Weapons': 'Vũ Khí Đơn Giản & Chiến Đấu',
                                        'Hand Crossbows': 'Nỏ Tay',
                                        'Longswords': 'Kiếm Dài',
                                        'Rapiers': 'Kiếm Rapier',
                                        'Shortswords': 'Kiếm Ngắn',
                                        'Musical Instruments': 'Nhạc Cụ',
                                        'Daggers': 'Dao Găm',
                                        'Darts': 'Phi Tiêu',
                                        'Slings': 'Ná Cao Su',
                                        'Quarterstaffs': 'Gậy Dài',
                                        'Light Crossbows': 'Nỏ Nhẹ',
                                        'Clubs': 'Gậy Đánh',
                                        'Javelins': 'Giáo Ném',
                                        'Maces': 'Chùy',
                                        'Scimitars': 'Kiếm Cong',
                                        'Sickles': 'Liềm',
                                        'Spears': 'Giáo'
                                    };
                                    const translated = profVN[prof] || prof;
                                    return (
                                        <li key={idx} className="flex items-start gap-1">
                                            <span className="text-emerald-500">•</span>
                                            <span>{translated}</span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    </div>
                );
            })}
        </div>
    );

    // 3. STATS ASSIGNMENT
    const renderStatsStep = () => {
        const race = RACES.find(r => r.id === selections.raceId);
        const usedValues = Object.values(selections.assignedStats);

        return (
            <div className="flex flex-col h-full">
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-slate-400 uppercase">Standard Array</h3>
                    {selections.classId && (
                        <button
                            onClick={handleAutoDistribute}
                            className="text-xs bg-amber-900/40 hover:bg-amber-800 text-amber-300 border border-amber-700/50 px-3 py-1 rounded flex items-center gap-1 transition-colors animate-pulse hover:animate-none"
                        >
                            <Zap size={12} /> Auto-Assign
                        </button>
                    )}
                </div>

                <div className="bg-slate-800 p-4 rounded mb-6 border border-slate-700">
                    <div className="flex gap-2">
                        {STANDARD_ARRAY.map(val => {
                            const isUsed = usedValues.includes(val);
                            return (
                                <div key={val} className={`px-3 py-1 rounded font-bold text-sm ${isUsed ? 'bg-slate-900 text-slate-600 line-through' : 'bg-emerald-900 text-emerald-100 border border-emerald-700'}`}>
                                    {val}
                                </div>
                            )
                        })}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 overflow-y-auto custom-scrollbar">
                    {(Object.keys(STAT_LABELS) as Ability[]).map(stat => {
                        const raceBonus = (race?.abilityBonuses && race.abilityBonuses[stat]) || 0;
                        const baseVal = selections.assignedStats[stat];
                        const total = baseVal + raceBonus;
                        const mod = RPG.getMod(total);

                        return (
                            <div key={stat} className="flex items-center gap-4 bg-slate-900 p-3 rounded border border-slate-800">
                                <div className="w-24 font-bold text-slate-300 uppercase tracking-wider text-xs">{STAT_LABELS[stat]}</div>

                                <select
                                    value={baseVal || ''}
                                    onChange={(e) => setSelections({
                                        ...selections,
                                        assignedStats: { ...selections.assignedStats, [stat]: parseInt(e.target.value) }
                                    })}
                                    className="bg-slate-950 border border-slate-700 text-white rounded px-2 py-1 w-20 text-center outline-none focus:border-[#d4af37]"
                                >
                                    <option value="" disabled>-</option>
                                    {STANDARD_ARRAY.map(val => (
                                        <option
                                            key={val}
                                            value={val}
                                            disabled={usedValues.includes(val) && baseVal !== val}
                                        >
                                            {val}
                                        </option>
                                    ))}
                                </select>

                                <div className="text-xs text-slate-500 font-mono">
                                    Base {baseVal || 0} {raceBonus > 0 && <span className="text-emerald-400 font-bold"> + {raceBonus}</span>}
                                </div>

                                <div className="ml-auto flex flex-col items-end">
                                    <div className="text-2xl font-bold text-white">{total}</div>
                                    <div className="text-[10px] font-bold text-[#d4af37] bg-[#d4af37]/10 px-1 rounded">
                                        {mod >= 0 ? `+${mod}` : mod}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    // 4. IDENTITY
    const renderIdentityStep = () => (
        <div className="flex flex-col h-full gap-6">
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Tên Nhân Vật</label>
                <input
                    value={selections.name}
                    onChange={(e) => setSelections({ ...selections, name: e.target.value })}
                    placeholder="Nhập tên nhân vật..."
                    className="w-full bg-slate-900 border-b-2 border-slate-700 text-2xl font-cinzel text-white px-2 py-2 outline-none focus:border-[#d4af37] placeholder-slate-700"
                    autoFocus
                />
            </div>

            <div className="flex-1 overflow-hidden flex flex-col">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Chọn Xuất Thân</label>
                <div className="grid grid-cols-2 gap-3 overflow-y-auto custom-scrollbar pr-2">
                    {BACKGROUNDS.map(bg => {
                        const skills = (bg as any).skillBonuses || (bg as any).skillProficiencies || [];

                        // Vietnamese background descriptions & features
                        const bgDataVN: Record<string, { desc: string, feature: string }> = {
                            'acolyte': {
                                desc: 'Bạn đã dành cuộc đời phục vụ trong đền thờ của một vị thần hoặc thần thánh.',
                                feature: 'Nơi Ẩn Náu của Người Trung Thành - Bạn có thể tìm nơi ở và hỗ trợ từ các tín đồ.'
                            },
                            'criminal': {
                                desc: 'Bạn là tội phạm kỳ cựu với lịch sử vi phạm pháp luật.',
                                feature: 'Liên Lạc Tội Phạm - Bạn có mạng lưới liên hệ trong thế giới ngầm.'
                            },
                            'folk-hero': {
                                desc: 'Bạn xuất thân thấp kém nhưng định mệnh dành cho điều vĩ đại hơn.',
                                feature: 'Lòng Hiếu Khách Dân Dã - Dân thường giúp đỡ bạn vì danh tiếng anh hùng.'
                            },
                            'noble': {
                                desc: 'Bạn hiểu về của cải, quyền lực và đặc quyền. Bạn mang tước hiệu quý tộc.',
                                feature: 'Địa Vị Đặc Quyền - Mọi người cư xử tôn trọng với bạn vì xuất thân quý tộc.'
                            },
                            'sage': {
                                desc: 'Bạn đã dành năm tháng học hỏi tri thức của vũ trụ từ sách vở và chuyên gia.',
                                feature: 'Nghiên Cứu Viên - Bạn biết cách tìm kiếm thông tin và tri thức.'
                            },
                            'soldier': {
                                desc: 'Chiến tranh đã là cuộc sống của bạn từ khi bạn nhớ.',
                                feature: 'Cấp Bậc Quân Đội - Bạn có ảnh hưởng với binh lính và cựu chiến binh.'
                            }
                        };

                        return (
                            <div
                                key={bg.id}
                                onClick={() => setSelections({ ...selections, backgroundId: bg.id })}
                                className={`p-3 border rounded cursor-pointer transition-all relative group ${selections.backgroundId === bg.id ? 'border-[#d4af37] bg-[#d4af37]/10' : 'border-slate-700 bg-slate-800 hover:border-slate-500'}`}
                            >
                                <div className="font-bold text-sm text-slate-200">{bg.name}</div>
                                <div className="text-[10px] text-slate-400 mt-1">
                                    Kỹ Năng: {skills.map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(', ')}
                                </div>

                                {/* Tooltip */}
                                <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 w-64 max-h-48 overflow-y-auto bg-slate-950 border border-amber-600 rounded p-3 text-[10px] leading-relaxed shadow-xl">
                                    <div className="text-slate-300 mb-2">{bgDataVN[bg.id]?.desc || bg.description}</div>
                                    <div className="border-t border-slate-700 pt-2 mt-2">
                                        <div className="font-bold text-amber-400 mb-1">Đặc Điểm:</div>
                                        <div className="text-emerald-400">{bgDataVN[bg.id]?.feature || bg.feature}</div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {selections.backgroundId && (
                <div className="bg-slate-800 p-4 rounded border border-slate-700 text-sm text-slate-400 italic">
                    {(() => {
                        const bgDataVN: Record<string, string> = {
                            'acolyte': 'Nơi Ẩn Náu của Người Trung Thành',
                            'criminal': 'Liên Lạc Tội Phạm',
                            'folk-hero': 'Lòng Hiếu Khách Dân Dã',
                            'noble': 'Địa Vị Đặc Quyền',
                            'sage': 'Nghiên Cứu Viên',
                            'soldier': 'Cấp Bậc Quân Đội'
                        };
                        return `Đặc điểm: ${bgDataVN[selections.backgroundId] || BACKGROUNDS.find(b => b.id === selections.backgroundId)?.feature}`;
                    })()}
                </div>
            )}
        </div>
    );

    // 5. EQUIPMENT SELECTION
    const renderEquipmentStep = () => {
        const equipmentPackages = getStartingEquipmentForClass(selections.classId);

        return (
            <div className="flex flex-col h-full gap-4">
                <div>
                    <h3 className="text-sm font-bold text-slate-400 uppercase mb-2">Trang Bị Ban Đầu</h3>
                    <p className="text-xs text-slate-500">Chọn trang bị khởi đầu dựa trên lớp nhân vật</p>
                </div>

                <div className="grid grid-cols-1 gap-4 overflow-y-auto custom-scrollbar pr-2">
                    {equipmentPackages.map(pkg => (
                        <div
                            key={pkg.id}
                            onClick={() => setSelectedEquipmentPackageId(pkg.id)}
                            className={`p-4 border-2 rounded-lg cursor-pointer transition-all hover:scale-[1.01] ${selectedEquipmentPackageId === pkg.id
                                ? 'border-[#d4af37] bg-[#d4af37]/10'
                                : 'border-slate-700 bg-slate-800 hover:border-slate-500'
                                }`}
                        >
                            <div className="flex items-start justify-between mb-2">
                                <div className="font-bold text-white">{pkg.name}</div>
                                {selectedEquipmentPackageId === pkg.id && (
                                    <Check size={20} className="text-[#d4af37]" />
                                )}
                            </div>
                            <div className="text-xs text-slate-400 mb-3">{pkg.description}</div>
                            <div className="space-y-1">
                                {pkg.items.map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-2 text-xs">
                                        <span className="text-slate-600">•</span>
                                        <span className="text-slate-300">
                                            {item.qty > 1 && <span className="text-slate-500 mr-1">({item.qty}x)</span>}
                                            {item.name}
                                        </span>
                                        {item.description && (
                                            <span className="text-slate-600 text-[10px] italic">- {item.description}</span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    // 6. REVIEW
    const renderReviewStep = () => {
        const race = RACES.find(r => r.id === selections.raceId);
        const cls = CLASSES.find(c => c.id === selections.classId);
        const bg = BACKGROUNDS.find(b => b.id === selections.backgroundId);

        return (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
                <div className="w-24 h-24 rounded-full bg-slate-800 border-4 border-[#d4af37] flex items-center justify-center shadow-[0_0_20px_rgba(212,175,55,0.3)]">
                    <User size={48} className="text-[#d4af37]" />
                </div>

                <div>
                    <h2 className="text-3xl font-cinzel font-bold text-white mb-2">{selections.name}</h2>
                    <div className="text-lg text-slate-400 flex items-center justify-center gap-2">
                        <span className="text-white font-bold">{race?.name}</span>
                        <span>•</span>
                        <span className="text-white font-bold">{cls?.name}</span>
                        <span>•</span>
                        <span className="text-slate-500">{bg?.name}</span>
                    </div>
                </div>

                <div className="grid grid-cols-6 gap-2 w-full max-w-md bg-slate-900 p-4 rounded-lg border border-slate-700">
                    {(Object.keys(STAT_LABELS) as Ability[]).map(stat => {
                        const raceBonus = (race?.abilityBonuses && race.abilityBonuses[stat]) || 0;
                        const total = selections.assignedStats[stat] + raceBonus;
                        return (
                            <div key={stat} className="flex flex-col items-center">
                                <div className="text-[10px] font-bold text-slate-500 uppercase">{stat}</div>
                                <div className="font-bold text-white">{total}</div>
                            </div>
                        )
                    })}
                </div>

                <button
                    onClick={handleCreate}
                    className="mt-4 px-8 py-3 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-white font-cinzel font-bold uppercase tracking-widest rounded shadow-lg transform hover:scale-105 transition-all flex items-center gap-3"
                >
                    <Sword size={20} /> Tạo Anh Hùng
                </button>
            </div >
        );
    };

    // TOKEN SELECTION
    const renderTokenSelectionStep = () => {
        const race = RACES.find(r => r.id === selections.raceId);
        const cls = CLASSES.find(c => c.id === selections.classId);
        const variants = getPlayerCharacterVariants(selections.raceId, selections.classId);

        // Auto-show message if no variants
        if (variants.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4 text-slate-400">
                    <Image size={64} className="opacity-20" />
                    <div>
                        <p className="text-lg mb-2">Không tìm thấy token cho {race?.name} {cls?.name}</p>
                        <p className="text-sm">Sẽ dùng token mặc định</p>
                        <p className="text-xs mt-2 text-slate-600">Thêm ảnh vào: assets/Player Character/{race?.name}-{cls?.id}/</p>
                    </div>
                </div>
            );
        }

        return (
            <div className="flex flex-col h-full">
                <div className="mb-4">
                    <h3 className="text-sm font-bold text-slate-400 uppercase mb-1">Chọn Token</h3>
                    <p className="text-xs text-slate-500">Chọn hình ảnh đại diện cho {race?.name} {cls?.name}</p>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                        {variants.map((variant, idx) => (
                            <div
                                key={idx}
                                onClick={() => setSelectedTokenUrl(variant.url)}
                                className={`border-2 rounded-lg cursor-pointer transition-all hover:scale-[1.02] ${selectedTokenUrl === variant.url
                                    ? 'border-[#d4af37] bg-[#d4af37]/10 ring-2 ring-[#d4af37]/30'
                                    : 'border-slate-700 bg-slate-800 hover:border-slate-500'
                                    }`}
                            >
                                <div className="aspect-square bg-slate-950 rounded-t-lg overflow-hidden p-2">
                                    <img
                                        src={variant.url}
                                        alt={variant.name}
                                        className="w-full h-full object-contain"
                                        onError={(e) => {
                                            e.currentTarget.src = '/tokens/default.png';
                                        }}
                                    />
                                </div>
                                <div className="p-2 text-center">
                                    <div className="text-xs text-slate-400 truncate" title={variant.name}>
                                        {variant.name}
                                    </div>
                                    {selectedTokenUrl === variant.url && (
                                        <div className="text-[10px] text-[#d4af37] font-bold mt-1 flex items-center justify-center gap-1">
                                            <Check size={10} /> Đã chọn
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    const STEPS = [
        { title: 'Chủng Tộc', icon: <User size={16} />, render: renderRaceStep },
        { title: 'Lớp', icon: <Shield size={16} />, render: renderClassStep },
        { title: 'Token', icon: <Image size={16} />, render: renderTokenSelectionStep },
        { title: 'Chỉ Số', icon: <Dice5 size={16} />, render: renderStatsStep },
        { title: 'Lai Lịch', icon: <BookOpen size={16} />, render: renderIdentityStep },
        { title: 'Trang Bị', icon: <Package size={16} />, render: renderEquipmentStep },
        { title: 'Xác Nhận', icon: <Check size={16} />, render: renderReviewStep },
    ];

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="w-full max-w-4xl h-[85vh] bg-[#1a1a20] rounded-lg shadow-2xl border border-[#404040] flex flex-col overflow-hidden">

                {/* HEADER */}
                <div className="bg-[#151518] p-4 border-b border-[#303030] flex justify-between items-center">
                    <h1 className="text-xl font-cinzel font-bold text-[#d4af37] tracking-wider flex items-center gap-2">
                        Tạo Nhân Vật
                    </h1>
                    <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">Đóng</button>
                </div>

                {/* PROGRESS BAR */}
                <div className="bg-[#0f0f12] px-8 py-4 flex justify-between items-center relative">
                    {/* Line */}
                    <div className="absolute top-1/2 left-10 right-10 h-0.5 bg-slate-800 -z-0"></div>

                    {STEPS.map((s, idx) => (
                        <div key={idx} className={`relative z-10 flex flex-col items-center gap-2 transition-colors ${idx <= step ? 'text-emerald-400' : 'text-slate-600'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 bg-[#1a1a20] ${idx <= step ? 'border-emerald-500 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 'border-slate-700 text-slate-700'}`}>
                                {s.icon}
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-wider">{s.title}</span>
                        </div>
                    ))}
                </div>

                {/* CONTENT */}
                <div className="flex-1 overflow-hidden p-6 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]">
                    {STEPS[step].render()}
                </div>

                {/* FOOTER */}
                <div className="bg-[#151518] p-4 border-t border-[#303030] flex justify-between">
                    <button
                        onClick={handleBack}
                        disabled={step === 0}
                        className="px-6 py-2 rounded border border-slate-600 text-slate-400 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2 font-bold uppercase text-xs"
                    >
                        <ChevronLeft size={14} /> Quay Lại
                    </button>

                    {step < STEPS.length - 1 && (
                        <button
                            onClick={handleNext}
                            disabled={!isStepValid()}
                            className="px-8 py-2 bg-[#d4af37] hover:bg-[#b5952f] disabled:bg-slate-700 disabled:text-slate-500 text-black font-bold uppercase text-xs rounded shadow-lg flex items-center gap-2 transition-all"
                        >
                            Tiếp Theo <ChevronRight size={14} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
