import { InventoryItem } from '../types';

export const ITEM_DB: InventoryItem[] = [
    {
        id: 'potion-healing',
        name: 'Potion of Healing',
        type: 'consumable',
        qty: 1,
        isEquipped: false,
        description: 'You regain 2d4 + 2 hit points when you drink this potion.',
        stats: { heal: '2d4+2' }
    },
    {
        id: 'potion-greater-healing',
        name: 'Potion of Greater Healing',
        type: 'consumable',
        qty: 1,
        isEquipped: false,
        description: 'You regain 4d4 + 4 hit points when you drink this potion.',
        stats: { heal: '4d4+4' }
    },
    {
        id: 'longsword',
        name: 'Longsword',
        type: 'weapon',
        qty: 1,
        isEquipped: false,
        description: 'Versatile (1d10). Damage: 1d8 slashing.',
        stats: { damage: '1d8', damageType: 'slashing' }
    },
    {
        id: 'shortsword',
        name: 'Shortsword',
        type: 'weapon',
        qty: 1,
        isEquipped: false,
        description: 'Finesse, light. Damage: 1d6 piercing.',
        stats: { damage: '1d6', damageType: 'piercing' }
    },
    {
        id: 'dagger',
        name: 'Dagger',
        type: 'weapon',
        qty: 1,
        isEquipped: false,
        description: 'Finesse, light, thrown (20/60). Damage: 1d4 piercing.',
        stats: { damage: '1d4', damageType: 'piercing' }
    },
    {
        id: 'greataxe',
        name: 'Greataxe',
        type: 'weapon',
        qty: 1,
        isEquipped: false,
        description: 'Heavy, two-handed. Damage: 1d12 slashing.',
        stats: { damage: '1d12', damageType: 'slashing' }
    },
    {
        id: 'plate-armor',
        name: 'Plate Armor',
        type: 'armor',
        qty: 1,
        isEquipped: false,
        description: 'Heavy armor. AC 18. Str 15 required. Stealth Disadvantage.',
        stats: { ac: 18 }
    },
    {
        id: 'leather-armor',
        name: 'Leather Armor',
        type: 'armor',
        qty: 1,
        isEquipped: false,
        description: 'Light armor. AC 11 + Dex modifier.',
        stats: { ac: 11 }
    },
    {
        id: 'shield',
        name: 'Shield',
        type: 'armor',
        qty: 1,
        isEquipped: false,
        description: '+2 to AC.',
        stats: { ac: 2 }
    },
    {
        id: 'torch',
        name: 'Torch',
        type: 'gear',
        qty: 1,
        isEquipped: false,
        description: 'Burns for 1 hour, providing bright light in a 20-foot radius and dim light for an additional 20 feet.',
    },
    {
        id: 'rope-hempen',
        name: 'Rope, Hempen (50 feet)',
        type: 'gear',
        qty: 1,
        isEquipped: false,
        description: 'Has 2 hit points and can be burst with a DC 17 Strength check.',
    }
];
