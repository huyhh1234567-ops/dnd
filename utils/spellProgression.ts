import { SpellSlots, Ability } from '../types';

/**
 * D&D 5e Spell Slot Progression Tables
 * Defines how many spell slots characters get at each level
 */

// Full Casters: Wizard, Sorcerer, Bard, Cleric, Druid
export const FULL_CASTER_SLOTS: Record<number, SpellSlots> = {
    1: { 1: { current: 2, max: 2 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    2: { 1: { current: 3, max: 3 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    3: { 1: { current: 4, max: 4 }, 2: { current: 2, max: 2 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    4: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    5: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 2, max: 2 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    6: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    7: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 1, max: 1 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    8: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 2, max: 2 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    9: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 3, max: 3 }, 5: { current: 1, max: 1 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    10: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 3, max: 3 }, 5: { current: 2, max: 2 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    11: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 3, max: 3 }, 5: { current: 2, max: 2 }, 6: { current: 1, max: 1 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    12: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 3, max: 3 }, 5: { current: 2, max: 2 }, 6: { current: 1, max: 1 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    13: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 3, max: 3 }, 5: { current: 2, max: 2 }, 6: { current: 1, max: 1 }, 7: { current: 1, max: 1 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    14: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 3, max: 3 }, 5: { current: 2, max: 2 }, 6: { current: 1, max: 1 }, 7: { current: 1, max: 1 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    15: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 3, max: 3 }, 5: { current: 2, max: 2 }, 6: { current: 1, max: 1 }, 7: { current: 1, max: 1 }, 8: { current: 1, max: 1 }, 9: { current: 0, max: 0 } },
    16: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 3, max: 3 }, 5: { current: 2, max: 2 }, 6: { current: 1, max: 1 }, 7: { current: 1, max: 1 }, 8: { current: 1, max: 1 }, 9: { current: 0, max: 0 } },
    17: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 3, max: 3 }, 5: { current: 2, max: 2 }, 6: { current: 1, max: 1 }, 7: { current: 1, max: 1 }, 8: { current: 1, max: 1 }, 9: { current: 1, max: 1 } },
    18: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 3, max: 3 }, 5: { current: 3, max: 3 }, 6: { current: 1, max: 1 }, 7: { current: 1, max: 1 }, 8: { current: 1, max: 1 }, 9: { current: 1, max: 1 } },
    19: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 3, max: 3 }, 5: { current: 3, max: 3 }, 6: { current: 2, max: 2 }, 7: { current: 1, max: 1 }, 8: { current: 1, max: 1 }, 9: { current: 1, max: 1 } },
    20: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 3, max: 3 }, 5: { current: 3, max: 3 }, 6: { current: 2, max: 2 }, 7: { current: 2, max: 2 }, 8: { current: 1, max: 1 }, 9: { current: 1, max: 1 } },
};

// Half Casters: Paladin, Ranger (start at level 2)
export const HALF_CASTER_SLOTS: Record<number, SpellSlots> = {
    1: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    2: { 1: { current: 2, max: 2 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    3: { 1: { current: 3, max: 3 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    4: { 1: { current: 3, max: 3 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    5: { 1: { current: 4, max: 4 }, 2: { current: 2, max: 2 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    6: { 1: { current: 4, max: 4 }, 2: { current: 2, max: 2 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    7: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    8: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    9: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 2, max: 2 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    10: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 2, max: 2 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    11: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    12: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    13: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 1, max: 1 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    14: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 1, max: 1 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    15: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 2, max: 2 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    16: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 2, max: 2 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    17: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 3, max: 3 }, 5: { current: 1, max: 1 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    18: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 3, max: 3 }, 5: { current: 1, max: 1 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    19: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 3, max: 3 }, 5: { current: 2, max: 2 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    20: { 1: { current: 4, max: 4 }, 2: { current: 3, max: 3 }, 3: { current: 3, max: 3 }, 4: { current: 3, max: 3 }, 5: { current: 2, max: 2 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
};

// Warlock (Pact Magic - different system)
export const WARLOCK_SLOTS: Record<number, SpellSlots> = {
    1: { 1: { current: 1, max: 1 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    2: { 1: { current: 0, max: 0 }, 2: { current: 2, max: 2 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    3: { 1: { current: 0, max: 0 }, 2: { current: 2, max: 2 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    4: { 1: { current: 0, max: 0 }, 2: { current: 2, max: 2 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    5: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 2, max: 2 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    6: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 2, max: 2 }, 4: { current: 0, max: 0 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    7: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 2, max: 2 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    8: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 2, max: 2 }, 5: { current: 0, max: 0 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    9: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 2, max: 2 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    10: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 2, max: 2 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    11: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 3, max: 3 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    12: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 3, max: 3 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    13: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 3, max: 3 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    14: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 3, max: 3 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    15: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 3, max: 3 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    16: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 3, max: 3 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    17: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 4, max: 4 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    18: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 4, max: 4 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    19: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 4, max: 4 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
    20: { 1: { current: 0, max: 0 }, 2: { current: 0, max: 0 }, 3: { current: 0, max: 0 }, 4: { current: 0, max: 0 }, 5: { current: 4, max: 4 }, 6: { current: 0, max: 0 }, 7: { current: 0, max: 0 }, 8: { current: 0, max: 0 }, 9: { current: 0, max: 0 } },
};

/**
 * Get spell slots for a character based on their class and level
 */
export const getSpellSlotsForLevel = (className: string, level: number): SpellSlots => {
    const lowerClass = className.toLowerCase();
    const clampedLevel = Math.max(1, Math.min(20, level));

    // Full casters
    if (['wizard', 'sorcerer', 'bard', 'cleric', 'druid'].includes(lowerClass)) {
        return FULL_CASTER_SLOTS[clampedLevel];
    }

    // Half casters
    if (['paladin', 'ranger'].includes(lowerClass)) {
        return HALF_CASTER_SLOTS[clampedLevel];
    }

    // Warlock (Pact Magic)
    if (lowerClass === 'warlock') {
        return WARLOCK_SLOTS[clampedLevel];
    }

    // Non-casters return empty slots
    return {
        1: { current: 0, max: 0 },
        2: { current: 0, max: 0 },
        3: { current: 0, max: 0 },
        4: { current: 0, max: 0 },
        5: { current: 0, max: 0 },
        6: { current: 0, max: 0 },
        7: { current: 0, max: 0 },
        8: { current: 0, max: 0 },
        9: { current: 0, max: 0 },
    };
};

/**
 * Calculate maximum number of prepared spells
 * Formula: Spellcasting Modifier + Character Level
 */
export const getMaxPreparedSpells = (level: number, spellcastingAbility: Ability, stats: Record<Ability, number>): number => {
    const abilityScore = stats[spellcastingAbility] || 10;
    const modifier = Math.floor((abilityScore - 10) / 2);
    return Math.max(1, modifier + level); // Tối thiểu 1 spell
};

/**
 * Check if a class can cast spells
 */
export const isSpellcaster = (className: string): boolean => {
    const lowerClass = className.toLowerCase();
    return ['wizard', 'sorcerer', 'bard', 'cleric', 'druid', 'paladin', 'ranger', 'warlock'].includes(lowerClass);
};
