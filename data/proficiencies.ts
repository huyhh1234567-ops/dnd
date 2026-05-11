import { CharacterProficiencies } from '../types';

/**
 * D&D 5e Class Proficiencies Database
 * Auto-granted when class is selected
 */

// Available choices for proficiency selection
export const PROFICIENCY_CHOICE_OPTIONS = {
    languages: [
        'Abyssal', 'Celestial', 'Deep Speech', 'Draconic', 'Dwarvish',
        'Elvish', 'Giant', 'Gnomish', 'Goblin', 'Halfling', 'Infernal',
        'Orc', 'Primordial', 'Sylvan', 'Undercommon'
    ],
    musicalInstruments: [
        'Bagpipes', 'Drum', 'Dulcimer', 'Flute', 'Horn', 'Lute',
        'Lyre', 'Pan Flute', 'Shawm', 'Viol'
    ],
    artisanTools: [
        "Alchemist's Supplies", "Brewer's Supplies", "Calligrapher's Supplies",
        "Carpenter's Tools", "Cartographer's Tools", "Cobbler's Tools",
        "Cook's Utensils", "Glassblower's Tools", "Jeweler's Tools",
        "Leatherworker's Tools", "Mason's Tools", "Painter's Supplies",
        "Potter's Tools", "Smith's Tools", "Tinker's Tools", "Weaver's Tools", "Woodcarver's Tools"
    ],
    dwarfTools: ['Smith Tools', 'Brewer Supplies', 'Mason Tools']
};

// Check if a proficiency string is a choice (contains "choose")
export const isChoiceItem = (item: string): boolean => {
    return item.toLowerCase().includes('choose');
};

// Get choice options for a specific proficiency item
export const getChoiceOptionsForItem = (item: string): string[] => {
    const lower = item.toLowerCase();
    if (lower.includes('language')) return PROFICIENCY_CHOICE_OPTIONS.languages;
    if (lower.includes('musical') || lower.includes('instrument')) return PROFICIENCY_CHOICE_OPTIONS.musicalInstruments;
    if (lower.includes('artisan') || lower.includes('tools')) return PROFICIENCY_CHOICE_OPTIONS.artisanTools;
    if (lower.includes('smith') || lower.includes('brewer') || lower.includes('mason')) return PROFICIENCY_CHOICE_OPTIONS.dwarfTools;
    return [];
};

export const CLASS_PROFICIENCIES: Record<string, CharacterProficiencies> = {
    'barbarian': {
        armor: ['Light Armor', 'Medium Armor', 'Shields'],
        weapons: ['Simple Weapons', 'Martial Weapons'],
        tools: [],
        languages: []
    },
    'bard': {
        armor: ['Light Armor'],
        weapons: ['Simple Weapons', 'Hand Crossbows', 'Longswords', 'Rapiers', 'Shortswords'],
        tools: ['3 Musical Instruments (choose)'],
        languages: []
    },
    'cleric': {
        armor: ['Light Armor', 'Medium Armor', 'Shields'],
        weapons: ['Simple Weapons'],
        tools: [],
        languages: []
    },
    'druid': {
        armor: ['Light Armor (non-metal)', 'Medium Armor (non-metal)', 'Shields (non-metal)'],
        weapons: ['Clubs', 'Daggers', 'Darts', 'Javelins', 'Maces', 'Quarterstaffs', 'Scimitars', 'Sickles', 'Slings', 'Spears'],
        tools: ['Herbalism Kit'],
        languages: ['Druidic']
    },
    'fighter': {
        armor: ['All Armor', 'Shields'],
        weapons: ['Simple Weapons', 'Martial Weapons'],
        tools: [],
        languages: []
    },
    'monk': {
        armor: [],
        weapons: ['Simple Weapons', 'Shortswords'],
        tools: ['1 Artisan Tools or Musical Instrument (choose)'],
        languages: []
    },
    'paladin': {
        armor: ['All Armor', 'Shields'],
        weapons: ['Simple Weapons', 'Martial Weapons'],
        tools: [],
        languages: []
    },
    'ranger': {
        armor: ['Light Armor', 'Medium Armor', 'Shields'],
        weapons: ['Simple Weapons', 'Martial Weapons'],
        tools: [],
        languages: []
    },
    'rogue': {
        armor: ['Light Armor'],
        weapons: ['Simple Weapons', 'Hand Crossbows', 'Longswords', 'Rapiers', 'Shortswords'],
        tools: ['Thieves Tools'],
        languages: []
    },
    'sorcerer': {
        armor: [],
        weapons: ['Daggers', 'Darts', 'Slings', 'Quarterstaffs', 'Light Crossbows'],
        tools: [],
        languages: []
    },
    'warlock': {
        armor: ['Light Armor'],
        weapons: ['Simple Weapons'],
        tools: [],
        languages: []
    },
    'wizard': {
        armor: [],
        weapons: ['Daggers', 'Darts', 'Slings', 'Quarterstaffs', 'Light Crossbows'],
        tools: [],
        languages: []
    }
};

/**
 * D&D 5e Racial Proficiencies
 * Auto-granted based on race
 */
export const RACE_PROFICIENCIES: Record<string, Partial<CharacterProficiencies>> = {
    'human': {
        languages: ['Common', '1 Extra Language (choose)']
    },
    'elf': {
        weapons: ['Longsword', 'Shortsword', 'Shortbow', 'Longbow'],
        languages: ['Common', 'Elvish']
    },
    'dwarf': {
        weapons: ['Battleaxe', 'Handaxe', 'Light Hammer', 'Warhammer'],
        tools: ['Smith Tools / Brewer Supplies / Mason Tools (choose 1)'],
        languages: ['Common', 'Dwarvish']
    },
    'halfling': {
        languages: ['Common', 'Halfling']
    },
    'dragonborn': {
        languages: ['Common', 'Draconic']
    },
    'gnome': {
        languages: ['Common', 'Gnomish']
    },
    'half-elf': {
        languages: ['Common', 'Elvish', '1 Extra Language (choose)']
    },
    'half-orc': {
        languages: ['Common', 'Orc']
    },
    'tiefling': {
        languages: ['Common', 'Infernal']
    }
};

/**
 * Subrace modifications to proficiencies
 */
export const SUBRACE_PROFICIENCIES: Record<string, Partial<CharacterProficiencies>> = {
    'high-elf': {
        weapons: ['Longsword', 'Shortsword', 'Shortbow', 'Longbow'],
        languages: ['Common', 'Elvish', '1 Extra Language (choose)']
    },
    'wood-elf': {
        weapons: ['Longsword', 'Shortsword', 'Shortbow', 'Longbow']
    },
    'drow': {
        weapons: ['Rapiers', 'Shortswords', 'Hand Crossbows']
    },
    'mountain-dwarf': {
        armor: ['Light Armor', 'Medium Armor']
    },
    'rock-gnome': {
        tools: ['Tinker Tools', '1 Artisan Tools (choose)']
    }
};

/**
 * Merge proficiencies from multiple sources
 */
export const mergeProficiencies = (
    ...sources: Partial<CharacterProficiencies>[]
): CharacterProficiencies => {
    const merged: CharacterProficiencies = {
        armor: [],
        weapons: [],
        tools: [],
        languages: []
    };

    for (const source of sources) {
        if (source.armor) merged.armor.push(...source.armor);
        if (source.weapons) merged.weapons.push(...source.weapons);
        if (source.tools) merged.tools.push(...source.tools);
        if (source.languages) merged.languages.push(...source.languages);
    }

    // Remove duplicates
    merged.armor = [...new Set(merged.armor)];
    merged.weapons = [...new Set(merged.weapons)];
    merged.tools = [...new Set(merged.tools)];
    merged.languages = [...new Set(merged.languages)];

    return merged;
};

/**
 * Get proficiencies for a character
 */
export const getProficienciesForCharacter = (
    className: string,
    raceName: string,
    subraceName?: string
): CharacterProficiencies => {
    const classProficiencies = CLASS_PROFICIENCIES[className.toLowerCase()] || { armor: [], weapons: [], tools: [], languages: [] };
    const raceProficiencies = RACE_PROFICIENCIES[raceName.toLowerCase()] || {};
    const subraceProficiencies = subraceName ? SUBRACE_PROFICIENCIES[subraceName.toLowerCase()] || {} : {};

    return mergeProficiencies(classProficiencies, raceProficiencies, subraceProficiencies);
};
