
import React, { useState } from 'react';
import { Token, Ability, MonsterAction } from '../types';
import * as RPG from '../utils/rpgSystem';
import { X } from 'lucide-react';

interface MonsterSheetProps {
    token: Token;
    assetUrl?: string;
    onClose: () => void;
    onUpdate: (token: Token) => void;
    onActionClick?: (action: MonsterAction) => void;
}

const ABILITIES: Ability[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

export const MonsterSheet: React.FC<MonsterSheetProps> = ({ token, assetUrl, onClose, onUpdate }) => {
    const [data, setData] = useState<Token>(token);

    const save = () => {
        onUpdate(data);
        onClose();
    };

    // Styles
    const paperBg = "bg-[#fdf1dc]";
    const redText = "text-[#58180D]";
    const redBorder = "border-[#58180D]";
    const labelStyle = "text-xs font-bold text-[#58180D] uppercase tracking-wide";
    const inputStyle = "bg-white/50 border border-[#58180D]/30 rounded px-2 py-1 outline-none focus:border-[#58180D] transition-colors text-sm";
    const sectionDivider = "h-0.5 w-full bg-gradient-to-r from-transparent via-[#58180D] to-transparent my-3 opacity-60";

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4">
            <div className={`w-full max-w-4xl h-full sm:max-h-[90vh] flex flex-col sm:rounded-sm shadow-2xl overflow-hidden ${paperBg} text-black relative`}>

                {/* Close Button */}
                <button onClick={save} className="absolute top-2 right-2 p-1 hover:bg-black/10 rounded-full z-10">
                    <X size={24} className={redText} />
                </button>

                <div className="flex-1 overflow-y-auto p-3 sm:p-6 custom-scrollbar">

                    {/* HEADER */}
                    <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 mb-4">
                        <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 bg-white border-2 border-[#58180D] shadow-inner p-1 mx-auto sm:mx-0">
                            {assetUrl ? <img src={assetUrl} className="w-full h-full object-contain" alt={data.name} /> : <div className="w-full h-full bg-slate-200" />}
                        </div>
                        <div className="flex-1">
                            <div className="flex items-baseline gap-2 mb-1">
                                <input
                                    value={data.name}
                                    onChange={e => setData({ ...data, name: e.target.value })}
                                    className={`text-2xl font-bold uppercase tracking-wider bg-transparent border-b border-dashed border-slate-400 flex-1 outline-none ${redText}`}
                                    placeholder="MONSTER NAME"
                                />
                                {data.nickname && <span className="text-sm italic text-gray-600">({data.nickname})</span>}
                            </div>
                            <input
                                value={data.nickname || ''}
                                onChange={e => setData({ ...data, nickname: e.target.value })}
                                className="text-sm italic text-gray-700 bg-transparent border-b border-dashed border-gray-300 w-full outline-none mb-2"
                                placeholder="Biệt danh / Nickname"
                            />
                            <div className="italic text-sm flex gap-1">
                                <select
                                    value={data.sizeCategory}
                                    onChange={e => setData({ ...data, sizeCategory: e.target.value as any })}
                                    className="bg-transparent outline-none"
                                >
                                    <option>Tiny</option><option>Small</option><option>Medium</option><option>Large</option><option>Huge</option><option>Gargantuan</option>
                                </select>
                                <input value={data.creatureType} onChange={e => setData({ ...data, creatureType: e.target.value })} className="bg-transparent w-24 outline-none" placeholder="type" />,
                                <input value={data.alignment || ''} onChange={e => setData({ ...data, alignment: e.target.value as any })} className="bg-transparent w-32 outline-none" placeholder="alignment" />
                            </div>
                        </div>
                    </div>

                    <div className={sectionDivider}></div>

                    {/* BASIC INFO GRID */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                        <div>
                            <label className={labelStyle}>Habitat</label>
                            <input
                                value={data.habitat || ''}
                                onChange={e => setData({ ...data, habitat: e.target.value })}
                                className={inputStyle + " w-full"}
                                placeholder="None"
                            />
                        </div>
                        <div>
                            <label className={labelStyle}>Treasure</label>
                            <input
                                value={data.treasure || ''}
                                onChange={e => setData({ ...data, treasure: e.target.value })}
                                className={inputStyle + " w-full"}
                                placeholder="None"
                            />
                        </div>
                        <div className="col-span-2">
                            <label className={labelStyle}>Lairs</label>
                            <textarea
                                value={data.lairs || ''}
                                onChange={e => setData({ ...data, lairs: e.target.value })}
                                className={inputStyle + " w-full resize-none"}
                                rows={2}
                                placeholder="None"
                            />
                        </div>
                    </div>

                    {/* DESCRIPTION */}
                    <div className="mb-3">
                        <label className={labelStyle}>Description</label>
                        <textarea
                            value={data.description || ''}
                            onChange={e => setData({ ...data, description: e.target.value })}
                            className={inputStyle + " w-full resize-none"}
                            rows={3}
                            placeholder="Mô tả về ngoại hình, đặc điểm..."
                        />
                    </div>

                    {/* DM NOTES */}
                    <div className="mb-3">
                        <label className={labelStyle}>DM Notes (Custom)</label>
                        <textarea
                            value={data.dmNotes || ''}
                            onChange={e => setData({ ...data, dmNotes: e.target.value })}
                            className={inputStyle + " w-full resize-none bg-yellow-50/80"}
                            rows={2}
                            placeholder="Ghi chú riêng của DM cho monster này..."
                        />
                    </div>

                    <div className={sectionDivider}></div>

                    {/* STATS ROW */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3 text-sm">
                        <div>
                            <label className={labelStyle}>Languages</label>
                            <input value={data.languages || ''} onChange={e => setData({ ...data, languages: e.target.value })} className={inputStyle + " w-full"} placeholder="None" />
                        </div>
                        <div>
                            <label className={labelStyle}>AC - HP</label>
                            <div className="flex items-center gap-2">
                                <input type="number" value={data.armorClass} onChange={e => setData({ ...data, armorClass: parseInt(e.target.value) })} className={inputStyle + " w-14 text-center"} />
                                <span>-</span>
                                <input type="number" value={data.hp.max} onChange={e => setData({ ...data, hp: { ...data.hp, max: parseInt(e.target.value), current: parseInt(e.target.value) } })} className={inputStyle + " w-16 text-center"} />
                            </div>
                        </div>
                        <div>
                            <label className={labelStyle}>CR (XP)</label>
                            <div className="flex items-center gap-2">
                                <input type="number" value={data.challengeRating} onChange={e => setData({ ...data, challengeRating: parseFloat(e.target.value) })} className={inputStyle + " w-14 text-center"} />
                                <span className="text-xs text-gray-600">({data.xpValue || 0} XP)</span>
                            </div>
                        </div>
                    </div>

                    {/* SPEED */}
                    <div className="mb-3">
                        <label className={labelStyle}>Speed</label>
                        <div className="flex flex-wrap gap-2 items-center text-sm">
                            <div className="flex items-center gap-1">
                                <span className="text-xs text-gray-600">Base:</span>
                                <input type="number" value={data.speed} onChange={e => setData({ ...data, speed: parseInt(e.target.value) })} className={inputStyle + " w-14 text-center"} />
                                <span className="text-xs">ft</span>
                            </div>
                            {['fly', 'swim', 'climb', 'burrow'].map(type => (
                                <div key={type} className="flex items-center gap-1">
                                    <span className="text-xs text-gray-600 capitalize">{type}:</span>
                                    <input
                                        type="number"
                                        value={(data as any)[`${type}Speed`] || ''}
                                        onChange={e => setData({ ...data, [`${type}Speed`]: e.target.value ? parseInt(e.target.value) : undefined })}
                                        className={inputStyle + " w-14 text-center"}
                                        placeholder="—"
                                    />
                                    {(data as any)[`${type}Speed`] && <span className="text-xs">ft</span>}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={sectionDivider}></div>

                    {/* ABILITY SCORES */}
                    <div className="flex flex-wrap justify-between px-1 sm:px-2 py-2 text-[#58180D] gap-2 mb-3">
                        {ABILITIES.map(abil => {
                            const mod = RPG.getMod(data.stats[abil]);
                            return (
                                <div key={abil} className="flex flex-col items-center min-w-0">
                                    <span className="font-bold uppercase text-xs mb-1">{abil}</span>
                                    <div className="flex flex-col items-center gap-0.5">
                                        <input
                                            type="number"
                                            value={data.stats[abil]}
                                            onChange={e => setData({ ...data, stats: { ...data.stats, [abil]: parseInt(e.target.value) } })}
                                            className="w-10 text-lg font-bold bg-transparent text-center outline-none border-b border-[#58180D]/30 focus:border-[#58180D]"
                                        />
                                        <span className="text-xs text-gray-600">({mod >= 0 ? `+${mod}` : mod})</span>
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                    {/* SKILLS */}
                    <div className="mb-3">
                        <label className={labelStyle}>Skills</label>
                        <div className="text-sm text-gray-700">
                            {Object.keys(data.skills || {}).filter(s => data.skills[s]).join(', ') || 'None'}
                        </div>
                    </div>

                    <div className={sectionDivider}></div>

                    {/* TRAITS */}
                    <div className="mb-4">
                        <h3 className={`text-lg font-bold uppercase ${redText} mb-2`}>Traits</h3>
                        {(data.monsterTraits || []).length === 0 ? (
                            <div className="text-sm text-gray-500 italic">None</div>
                        ) : (
                            <div className="space-y-2">
                                {(data.monsterTraits || []).map((trait, idx) => (
                                    <div key={idx} className="text-sm">
                                        <span className="font-bold italic text-[#58180D]">{trait.name}.</span> {trait.description}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ACTIONS */}
                    <ActionSection
                        title="Actions"
                        actions={data.monsterActions || []}
                        onChange={(actions) => setData({ ...data, monsterActions: actions })}
                        inputStyle={inputStyle}
                    />

                    {/* BONUS ACTIONS */}
                    <ActionSection
                        title="Bonus Actions"
                        actions={data.bonusActions || []}
                        onChange={(actions) => setData({ ...data, bonusActions: actions })}
                        inputStyle={inputStyle}
                    />

                    {/* LEGENDARY ACTIONS */}
                    <ActionSection
                        title="Legendary Actions"
                        actions={data.legendaryActions || []}
                        onChange={(actions) => setData({ ...data, legendaryActions: actions })}
                        inputStyle={inputStyle}
                    />

                </div>
            </div>
        </div>
    );
};

// Helper component for action sections
const ActionSection: React.FC<{
    title: string;
    actions: MonsterAction[];
    onChange: (actions: MonsterAction[]) => void;
    inputStyle: string;
}> = ({ title, actions, onChange, inputStyle }) => {
    const redText = "text-[#58180D]";

    return (
        <div className="mb-4">
            <h3 className={`text-lg font-bold uppercase ${redText} mb-2 border-b-2 border-[#58180D] pb-1`}>{title}</h3>
            {actions.length === 0 ? (
                <div className="text-sm text-gray-500 italic mb-2">None</div>
            ) : (
                <div className="space-y-3 mb-2">
                    {actions.map((action, idx) => (
                        <div key={action.id} className="text-sm group relative pl-2 hover:bg-[#58180D]/5 rounded p-2 transition-colors border-l-2 border-transparent hover:border-[#58180D]/30">
                            <div className="flex items-baseline gap-2 mb-1">
                                <input
                                    value={action.name}
                                    onChange={e => {
                                        const newActions = [...actions];
                                        newActions[idx].name = e.target.value;
                                        onChange(newActions);
                                    }}
                                    className={`font-bold italic ${redText} bg-transparent outline-none flex-1 border-b border-dashed border-transparent hover:border-gray-300`}
                                    placeholder="Action Name"
                                />
                                <span className="text-xs text-gray-500 uppercase font-bold">[{action.type}]</span>
                            </div>
                            <textarea
                                value={action.desc}
                                onChange={e => {
                                    const newActions = [...actions];
                                    newActions[idx].desc = e.target.value;
                                    onChange(newActions);
                                }}
                                className={inputStyle + " w-full resize-none text-gray-900"}
                                rows={2}
                                placeholder="Action description..."
                            />
                            <button
                                onClick={() => onChange(actions.filter(a => a.id !== action.id))}
                                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-opacity"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
            <button
                onClick={() => onChange([...actions, { id: crypto.randomUUID(), name: 'New Action', type: 'special', desc: '' }])}
                className="w-full py-1.5 border border-dashed border-[#58180D] text-[#58180D] font-bold text-xs uppercase hover:bg-[#58180D] hover:text-[#fdf1dc] transition-colors rounded"
            >
                + Add {title}
            </button>
        </div>
    );
};
