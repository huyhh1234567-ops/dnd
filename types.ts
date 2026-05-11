// ========== CORE ENTITY TYPES ==========

export interface Asset {
    id: string;
    name: string;
    type: 'image' | 'audio' | 'video';
    category: 'token' | 'map' | 'object' | 'item-icon' | 'music' | 'ambience' | 'sfx' | 'vfx';
    url: string;
}

export type AssetType = 'image' | 'audio' | 'video';

export type GridType = 'square' | 'hex';

export interface GridConfig {
    size: number;
    opacity: number;
    color: string;
    showCoordinates: boolean;
    gridType: GridType;
}

export type WeatherType = 'none' | 'rain' | 'snow' | 'fog' | 'sunny' | 'storm' | 'wind' | 'ash' | 'leaves';

// ========== AUDIO SYSTEM ==========

export interface PlayingTrack {
    id: string;                    // Unique track instance ID
    assetId: string;               // Reference to Asset
    volume: number;                // 0-1
    playing: boolean;              // Play state
    loop: boolean;                 // Auto-loop
}

export interface AudioChannel {
    id: 'music' | 'ambience' | 'sfx';
    tracks: PlayingTrack[];        // Array of simultaneous tracks
}

// ========== DRAWING & MEASUREMENT ==========

export type DrawingTool = 'select' | 'freehand' | 'rectangle' | 'circle' | 'line' | 'polygon' | 'text' | 'erase';

export interface Drawing {
    id: string;
    type: 'freehand' | 'rectangle' | 'circle' | 'text' | 'line' | 'polygon';
    points: { x: number; y: number }[];
    color: string;
    strokeWidth: number;
    fill?: string;
    fillOpacity?: number;
    text?: string;
    fontSize?: number;
    visible: boolean;
    locked?: boolean;
}

// ========== AOE TEMPLATES ==========

export type TemplateType = 'cone' | 'sphere' | 'line' | 'cube';

export interface Template {
    id: string;
    type: TemplateType;
    x: number;
    y: number;
    size: number; // in feet or grid units
    rotation?: number; // degrees, for cone/line
    color: string;
    opacity: number;
}

// ========== JOURNAL SYSTEM ==========

export interface JournalEntry {
    id: string;
    title: string; // Changed from 'name' to 'title' for consistency
    type?: 'note' | 'npc' | 'location' | 'quest' | 'handout';
    content: string; // Markdown or HTML
    folderId?: string;
    visible?: boolean; // GM-only or shared
    images?: string[];
    createdAt?: number;
    updatedAt?: number;
}

export interface JournalFolder {
    id: string;
    name: string;
    parentId?: string;
    collapsed?: boolean;
}

// ========== COMPENDIUM ==========

export interface CompendiumEntry {
    id: string;
    category: 'monsters' | 'items' | 'spells'; // Changed from 'type' to 'category'
    name: string;
    data: any; // Token | Item | SpellData
    source?: string; // e.g., "SRD", "Custom"
}

// ========== ROLL TABLES ==========

export interface RollTable {
    id: string;
    name: string;
    description?: string;
    formula: string; // e.g., "1d100"
    entries: RollTableEntry[];
}

export interface RollTableEntry {
    id: string;
    range: string; // "1-20"
    text: string; // Changed from 'result'
    weight?: number;
}

// ========== PLAYLISTS ==========

export interface Playlist {
    id: string;
    name: string;
    tracks: string[]; // Asset IDs
    shuffle: boolean;
    loop: boolean;
    currentTrackIndex: number;
    playing: boolean;
}

export interface AmbientSound {
    id: string;
    name?: string;
    assetId: string;
    x: number;
    y: number;
    radius: number; // grid units
    volume: number;
    playing?: boolean;
}

// ========== LIGHTING & WALLS ==========

export interface LightSource {
    id: string;
    name?: string;
    tokenId?: string; // Attached to token, or standalone
    x: number; // For standalone lights
    y: number;
    radius: number; // in feet
    color?: string;
    intensity: number; // 0-1
    animated?: boolean;
}

export type WallType = 'normal' | 'door' | 'window' | 'invisible';

export interface Wall {
    id: string;
    x1: number; // Changed from start/end to x1/y1/x2/y2
    y1: number;
    x2: number;
    y2: number;
    type: WallType;
    doorState?: 'open' | 'closed';
    blocksLight?: boolean;
    blocksVision?: boolean;
}


// ========== CHARACTER & STATS ==========

export type Ability = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

export interface Stats {
    str: number;
    dex: number;
    con: number;
    int: number;
    wis: number;
    cha: number;
}

export interface HP {
    current: number;
    max: number;
    temp?: number;
}

export interface XP {
    current: number;
    max: number;
}

export interface HitDice {
    total: number;
    current: number;
    face: number; // e.g., 8 for d8
}

export interface DeathSaves {
    successes: number;
    failures: number;
}

export interface SavingThrows {
    str: boolean;
    dex: boolean;
    con: boolean;
    int: boolean;
    wis: boolean;
    cha: boolean;
}

export interface Skills {
    [key: string]: boolean;
}

// ========== INVENTORY & ITEMS ==========

export type ItemType = 'weapon' | 'armor' | 'gear' | 'consumable' | 'loot';

export interface Item {
    id: string;
    name: string;
    qty: number;
    type: ItemType;
    description: string;
    isEquipped: boolean;
    imageSrc?: string;
    stats?: {
        [key: string]: any;
    };
}

export interface InventoryItem extends Item { }

// ========== SPELLS ==========

export interface Spell {
    id: string;
    name: string;
    level: number;
    school: string;
    castingTime: string;
    range: string;
    components: string;
    duration: string;
    description: string;
    damage?: string;
    damageType?: string;
    saveAttr?: Ability;
    attackType?: 'melee' | 'ranged' | 'save' | 'heal' | 'utility';
    scaling?: boolean;
    prepared?: boolean;
    vfxAssetId?: string; // Video effect to play when casting
}

export interface SpellData {
    id: string;
    name: string;
    level: number;
    school: string;
    castingTime: string;
    range: string;
    components: string;
    duration: string;
    description: string;
    classes: string[];
    damage?: string;
    damageType?: string;
    saveAttr?: Ability;
    attackType?: 'melee' | 'ranged' | 'save' | 'heal' | 'utility';
    scaling?: boolean;

    // Combat automation fields
    appliesConditions?: string[];  // Conditions to apply on hit/failed save
    halfDamageOnSave?: boolean;    // Deal half damage on successful save (e.g., Fireball)
    concentration?: boolean;       // Requires concentration

    // TARGETING PATTERN
    targetShape?: 'single' | 'multi' | 'adjacent' | 'cone' | 'sphere' | 'line' | 'self' | 'cube' | 'cylinder' | 'square';
    maxTargets?: number;              // Acid Splash: 2
    targetsMustBeAdjacent?: boolean;  // Acid Splash: true, targets within 5ft of each other
    aoeSize?: number;                 // Burning Hands: 15 (ft cone), Fireball: 20 (ft sphere)

    // SAVE PATTERN
    savePerTarget?: boolean;          // true = each target rolls separately

    // EFFECT PATTERN
    effectOnFail?: 'full-damage' | 'half-damage' | 'condition' | 'both';
    effectOnSave?: 'half-damage' | 'none';

    // ANIMATION
    animationType?: 'projectile' | 'explosion' | 'beam' | 'aura' | 'touch' | 'self-buff' | 'cone-blast' | 'debuff' | 'buff' | 'summon' | 'area';
    animationColor?: string;          // '#ff6b35' for fire, '#4ecdc4' for cold
}

export interface SpellSlots {
    [level: number]: {
        current: number;
        max: number;
    };
}

// Spell VFX Mapping - Global mapping from spell name to VFX asset
export interface SpellVFXMapping {
    spellName: string;     // Spell name (case-insensitive match)
    vfxAssetId: string;    // ID of VFX asset (.webm)
}

// ========== FEATURES & TRAITS ==========

export interface ClassFeature {
    id: string;
    name: string;
    className: string;
    level: number; // Level when feature is granted
    description: string;
    category: 'passive' | 'active' | 'choice';
    options?: string[]; // For choice features (e.g., Fighting Style)
    selected?: string; // Player's selected choice
}

export interface RacialTrait {
    id: string;
    name: string;
    raceName: string;
    description: string;
    category: 'passive' | 'active';
    toolProficiencies?: string[]; // Tool proficiencies granted by this trait
}

export interface Subrace {
    id: string;
    name: string;
    parentRace: string;
    description: string;
    traits: RacialTrait[];
}

export interface Currency {
    cp: number; // Copper pieces
    sp: number; // Silver pieces
    ep: number; // Electrum pieces
    gp: number; // Gold pieces
    pp: number; // Platinum pieces
}

export type Alignment = 'Lawful Good' | 'Neutral Good' | 'Chaotic Good' |
    'Lawful Neutral' | 'True Neutral' | 'Neutral' | 'Chaotic Neutral' |
    'Lawful Evil' | 'Neutral Evil' | 'Chaotic Evil' | 'Unaligned';

export interface CharacterProficiencies {
    armor: string[];      // e.g., ['Light Armor', 'Medium Armor']
    weapons: string[];    // e.g., ['Simple Weapons', 'Martial Weapons']
    tools: string[];      // e.g., ['Thieves\' Tools', 'Smith\'s Tools']
    languages: string[];  // e.g., ['Common', 'Elvish', 'Draconic']
}

// ========== MONSTER SPECIFIC ==========

export interface MonsterTrait {
    id: string;
    name: string;
    description: string;
}

export interface MonsterAction {
    id: string;
    name: string;
    type: 'melee' | 'ranged' | 'special';
    desc: string;
    toHit?: number;
    reach?: number;
    hitDamage?: string;
    damageType?: string;
}

// ========== TOKEN (Main Entity) ==========

export interface Token {
    id: string;
    assetId: string;
    x: number;
    y: number;
    size: number;
    name: string;
    actorType: 'player' | 'monster' | 'interactive';
    onBoard: boolean;

    // Core Stats
    stats: Stats;
    hp: HP;
    armorClass: number;
    initiative: number;
    speed: number;
    proficiencyBonus: number;

    // Skills & Saves
    savingThrows: SavingThrows;
    skills: Skills;

    // Inventory & Equipment
    inventory: InventoryItem[];
    conditions: string[];
    notes: string;

    // Lighting
    lightRadius?: number; // in feet, for tokens that emit light

    // Player-specific fields
    level?: number;
    xp?: XP;
    class?: string;
    race?: string;
    subrace?: string; // Selected subrace (e.g., "High Elf", "Mountain Dwarf")
    background?: string; // Character background (e.g., "Soldier", "Noble")
    alignment?: Alignment;

    // Currency (D&D 5e)
    currency?: Currency;

    // Proficiencies
    proficiencies?: CharacterProficiencies;

    spells?: Spell[];
    spellSlots?: SpellSlots;
    spellcastingAbility?: Ability;
    hitDice?: HitDice;
    deathSaves?: DeathSaves;
    traits?: string; // Deprecated - use racialTraits instead
    features?: string; // Deprecated - use classFeatures instead

    // Structured Features & Traits
    classFeatures?: ClassFeature[];
    racialTraits?: RacialTrait[];


    // Monster-specific fields
    creatureType?: string;
    challengeRating?: number;
    xpValue?: number;
    sizeCategory?: string;
    naturalArmor?: number;
    senses?: string;
    languages?: string;
    description?: string; // Monster description/lore
    nickname?: string; // Monster nickname/title
    habitat?: string; // Natural habitat
    treasure?: string; // Treasure information
    lairs?: string; // Lair information
    dmNotes?: string; // DM custom notes
    flySpeed?: number; // Flying speed in feet
    swimSpeed?: number; // Swimming speed in feet
    climbSpeed?: number; // Climbing speed in feet
    burrowSpeed?: number; // Burrowing speed in feet
    monsterTraits?: MonsterTrait[];
    monsterActions?: MonsterAction[];
    bonusActions?: MonsterAction[]; // Bonus actions
    legendaryActions?: MonsterAction[]; // Legendary actions

    // Interactive Object fields
    noticeTitle?: string;
    noticeContent?: string;
    noticePages?: string[];  // Multi-page messages
    interactiveIcon?: 'magnifier' | 'chest' | 'sign' | 'scroll' | 'portal' | 'default';  // Icon type for interactive marker
    markerOpacity?: number;  // 0-1 opacity for hiding the marker after setup
    hasReward?: boolean;
    isRewardClaimed?: boolean;
    rewards?: InventoryItem[];
    linkedSceneId?: string;  // Scene to switch to when clicked

    // Combat modifiers (resistance, vulnerability, immunity)
    damageModifiers?: DamageModifiers;
}

// ========== SCENE MANAGEMENT ==========

export interface ScenePackage {
    id: string;
    name: string;
    timestamp: number;
    mapAssetId: string | null;
    gridConfig: GridConfig;
    weather: { type: WeatherType, intensity: number };
    entities: Token[];
    drawings?: Drawing[];
    templates?: Template[];
    walls?: Wall[];
    lightSources?: LightSource[];
}

// ========== COMBAT SYSTEM ==========

export interface DamageModifiers {
    resistances?: string[];      // e.g., ['fire', 'cold'] - takes half damage
    vulnerabilities?: string[];  // takes double damage
    immunities?: string[];       // takes no damage
}

export interface CombatSession {
    id: string;
    sourceId: string;
    targetId: string;
    actionName: string;

    // Action metadata
    actionType: 'attack' | 'save' | 'heal' | 'utility';

    // Store original action for animation properties
    action?: {
        animationType?: string;
        animationColor?: string;
        aoeSize?: number;
    };

    // Attack roll (for attack-based actions)
    attackRoll?: {
        total: number;
        base: number;
        mod: number;
        isCrit: boolean;
        isCritFail: boolean;
    };
    targetAC?: number;
    hitResult?: 'hit' | 'miss' | 'crit' | 'crit-fail';

    // Saving throw (for save-based actions)
    savingThrow?: {
        ability: Ability;
        dc: number;
        targetRoll: number;
        targetMod: number;
        targetTotal: number;
        passed: boolean;
    };

    // Range validation
    rangeCheck?: {
        distance: number;
        maxRange: number;
        inRange: boolean;
    };

    // Damage
    damageRoll?: {
        total: number;
        formula: string;
        type: string;
        modifier?: 'normal' | 'resistance' | 'vulnerability' | 'immunity';
        finalDamage: number;
    };
    halfDamageOnSave?: boolean;

    // Conditions to apply on hit/failed save
    conditionsToApply?: string[];
    conditionsApplied?: boolean;

    // Phases
    phase: 'validating' | 'init-attack' | 'rolling-attack' | 'result-attack' |
    'rolling-save' | 'result-save' |
    'rolling-damage' | 'result-damage' |
    'applying-effects' | 'complete' | 'cancelled';
    cancelReason?: string;

    minimized: boolean;
}

// ========== ELECTRON API ==========
export interface ElectronAPI {
    sendStateUpdate: (data: any) => void;
    onStateUpdate: (callback: (event: any, data: any) => void) => void;
    openPlayerWindow: () => void;
    closePlayerWindow: () => void;
    getMode: () => 'dm' | 'player';
    browseMapFolder: (relativePath: string) => Promise<{ folders: string[], files: { name: string, path: string }[] }>;
    readMapFile: (filePath: string) => Promise<Uint8Array | null>;
    getSheetServerInfo: () => Promise<{ ip: string, port: number, baseUrl: string, publicUrl: string | null, tunnelActive: boolean }>;
    startSheetTunnel: () => Promise<{ url: string | null, error: string | null }>;
    stopSheetTunnel: () => Promise<{ ok: boolean }>;
    getPlayerViewInfo: () => Promise<{ ip: string, port: number, localUrl: string, publicUrl: string | null, tunnelActive: boolean }>;
}

declare global {
    interface Window {
        electronAPI?: ElectronAPI;
    }
}
