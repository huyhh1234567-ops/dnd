import { InventoryItem } from '../types';

/**
 * D&D 5e Starting Equipment Packages (Full 12 Classes)
 * Vietnamese Localized Names & Descriptions
 */

interface EquipmentPackage {
    id: string;
    name: string;
    description: string;
    items: InventoryItem[];
}

// Helper to create item
const createItem = (
    name: string,
    type: 'weapon' | 'armor' | 'gear' | 'consumable',
    qty: number = 1,
    description: string = ''
): InventoryItem => ({
    id: `${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    name,
    type,
    qty,
    isEquipped: false,
    description
});

export const STARTING_EQUIPMENT: Record<string, EquipmentPackage[]> = {
    // ========== BARBARIAN ==========
    'barbarian': [
        {
            id: 'barb-melee',
            name: 'Chiến Binh Cận Chiến (Greataxe)',
            description: 'Rìu chiến hạng nặng, Rìu tay và Lao.',
            items: [
                createItem('Greataxe', 'weapon', 1, 'Greataxe (1d12 slashing, heavy, two-handed)'),
                createItem('Handaxe', 'weapon', 2, 'Handaxe (1d6 slashing, light, thrown 20/60)'),
                createItem('Javelin', 'weapon', 4, 'Javelin (1d6 piercing, thrown 30/120)'),
                createItem('Explorer\'s Pack', 'gear', 1, 'Ba lô, túi ngủ, đồ ăn 10 ngày, đuốc, dây thừng.')
            ]
        },
        {
            id: 'barb-versatile',
            name: 'Đa Năng (Battleaxe)',
            description: 'Rìu chiến 1 tay (linh hoạt), Khiên và Lao.',
            items: [
                createItem('Battleaxe', 'weapon', 1, 'Battleaxe (1d8 slashing, versatile 1d10)'),
                createItem('Shield', 'armor', 1, '+2 AC'),
                createItem('Javelin', 'weapon', 4, 'Javelin (1d6 piercing, thrown 30/120)'),
                createItem('Explorer\'s Pack', 'gear', 1)
            ]
        }
    ],

    // ========== BARD ==========
    'bard': [
        {
            id: 'bard-rapier',
            name: 'Nghệ Sĩ Kiếm Thuật (Rapier)',
            description: 'Kiếm lá lúa, Đàn Lute và Giáp da.',
            items: [
                createItem('Rapier', 'weapon', 1, 'Rapier (1d8 piercing, finesse)'),
                createItem('Lute', 'gear', 1, 'Nhạc cụ: Đàn Lute'),
                createItem('Leather Armor', 'armor', 1, 'AC 11 + DEX'),
                createItem('Dagger', 'weapon', 1, 'Dagger (1d4 piercing, finesse, thrown 20/60)'),
                createItem('Entertainer\'s Pack', 'gear', 1, 'Ba lô, túi ngủ, nến, quần áo biểu diễn, đồ ăn.')
            ]
        },
        {
            id: 'bard-longsword',
            name: 'Chiến Ca (Longsword)',
            description: 'Kiếm dài, Đàn Lute và Giáp da.',
            items: [
                createItem('Longsword', 'weapon', 1, 'Longsword (1d8 slashing, versatile 1d10)'),
                createItem('Lute', 'gear', 1, 'Nhạc cụ: Đàn Lute'),
                createItem('Leather Armor', 'armor', 1, 'AC 11 + DEX'),
                createItem('Dagger', 'weapon', 1),
                createItem('Entertainer\'s Pack', 'gear', 1)
            ]
        }
    ],

    // ========== CLERIC ==========
    'cleric': [
        {
            id: 'cleric-mace',
            name: 'Giáo Sĩ Cổ Điển (Mace)',
            description: 'Chùy, Giáp vảy, Khiên và Thánh giá.',
            items: [
                createItem('Mace', 'weapon', 1, 'Mace (1d6 bludgeoning)'),
                createItem('Scale Mail', 'armor', 1, 'AC 14 + DEX (max 2). Disadvantage Stealth.'),
                createItem('Shield', 'armor', 1, '+2 AC'),
                createItem('Holy Symbol', 'gear', 1, 'Biểu tượng thánh'),
                createItem('Light Crossbow', 'weapon', 1, 'Light Crossbow (1d8 piercing, range 80/320)'),
                createItem('Crossbow Bolts', 'consumable', 20),
                createItem('Priest\'s Pack', 'gear', 1, 'Ba lô, chăn, nến, hộp quyên góp, hương trầm, lễ phục.')
            ]
        },
        {
            id: 'cleric-warhammer',
            name: 'Chiến Binh Thần Thánh (Warhammer)',
            description: 'Búa chiến, Giáp xích (Nặng), Khiên và Thánh giá. (Cần STR 13)',
            items: [
                createItem('Warhammer', 'weapon', 1, 'Warhammer (1d8 bludgeoning, versatile 1d10)'),
                createItem('Chain Mail', 'armor', 1, 'AC 16. Cần STR 13. Disadvantage Stealth.'),
                createItem('Shield', 'armor', 1, '+2 AC'),
                createItem('Holy Symbol', 'gear', 1),
                createItem('Javelin', 'weapon', 5),
                createItem('Priest\'s Pack', 'gear', 1)
            ]
        }
    ],

    // ========== DRUID ==========
    'druid': [
        {
            id: 'druid-wood',
            name: 'Người Giữ Rừng (Wooden Shield)',
            description: 'Gươm cong, Khiên gỗ, Giáp da và Gậy phép.',
            items: [
                createItem('Scimitar', 'weapon', 1, 'Scimitar (1d6 slashing, finesse, light)'),
                createItem('Wooden Shield', 'armor', 1, '+2 AC'),
                createItem('Leather Armor', 'armor', 1, 'AC 11 + DEX'),
                createItem('Druidic Focus (Staff)', 'gear', 1, 'Gậy phép Druid'),
                createItem('Explorer\'s Pack', 'gear', 1)
            ]
        },
        {
            id: 'druid-simple',
            name: 'Ẩn Sĩ Tự Nhiên',
            description: 'Không dùng vũ khí kim loại. Gậy gỗ và Giáp da.',
            items: [
                createItem('Quarterstaff', 'weapon', 1, 'Quarterstaff (1d6 bludgeoning, versatile 1d8)'),
                createItem('Leather Armor', 'armor', 1, 'AC 11 + DEX'),
                createItem('Druidic Focus (Totem)', 'gear', 1, 'Bùa chú Druid'),
                createItem('Explorer\'s Pack', 'gear', 1)
            ]
        }
    ],

    // ========== FIGHTER ==========
    'fighter': [
        {
            id: 'fighter-sword-board',
            name: 'Kiếm & Khiên (Tank)',
            description: 'Kiếm dài, Khiên, Giáp xích (Nặng).',
            items: [
                createItem('Longsword', 'weapon', 1, 'Longsword (1d8 slashing, versatile 1d10)'),
                createItem('Shield', 'armor', 1, '+2 AC'),
                createItem('Chain Mail', 'armor', 1, 'AC 16. Cần STR 13.'),
                createItem('Light Crossbow', 'weapon', 1),
                createItem('Crossbow Bolts', 'consumable', 20),
                createItem('Dungeoneer\'s Pack', 'gear', 1)
            ]
        },
        {
            id: 'fighter-greatsword',
            name: 'Đại Kiếm Sĩ (Damage)',
            description: 'Đại kiếm 2 tay và Giáp xích (Nặng).',
            items: [
                createItem('Greatsword', 'weapon', 1, 'Greatsword (2d6 slashing, heavy, two-handed)'),
                createItem('Chain Mail', 'armor', 1, 'AC 16'),
                createItem('Handaxe', 'weapon', 2),
                createItem('Dungeoneer\'s Pack', 'gear', 1)
            ]
        },
        {
            id: 'fighter-archer',
            name: 'Xạ Thủ (Archer)',
            description: 'Cung dài, Giáp da và Kiếm ngắn.',
            items: [
                createItem('Longbow', 'weapon', 1, 'Longbow (1d8 piercing, heavy, two-handed, range 150/600)'),
                createItem('Arrows', 'consumable', 20),
                createItem('Leather Armor', 'armor', 1, 'AC 11 + DEX'),
                createItem('Shortsword', 'weapon', 2),
                createItem('Explorer\'s Pack', 'gear', 1)
            ]
        }
    ],

    // ========== MONK ==========
    'monk': [
        {
            id: 'monk-spear',
            name: 'Võ Tăng Thương Thuật',
            description: 'Thương ngắn và Bộ đồ nghề mạo hiểm.',
            items: [
                createItem('Spear', 'weapon', 1, 'Spear (1d6 piercing, thrown 20/60, versatile 1d8)'),
                createItem('Dart', 'weapon', 10, 'Dart (1d4 piercing, finesse, thrown 20/60)'),
                createItem('Dungeoneer\'s Pack', 'gear', 1)
            ]
        },
        {
            id: 'monk-sword',
            name: 'Võ Tăng Kiếm Thuật',
            description: 'Kiếm ngắn và Bộ đồ nghề thám hiểm.',
            items: [
                createItem('Shortsword', 'weapon', 1, 'Shortsword (1d6 piercing, finesse, light)'),
                createItem('Dart', 'weapon', 10),
                createItem('Explorer\'s Pack', 'gear', 1)
            ]
        }
    ],

    // ========== PALADIN ==========
    'paladin': [
        {
            id: 'paladin-heavy',
            name: 'Hiệp Sĩ Giáp Nặng',
            description: 'Kiếm dài, Khiên, Giáp xích và Thánh giá.',
            items: [
                createItem('Longsword', 'weapon', 1, 'Longsword (1d8 slashing, versatile 1d10)'),
                createItem('Shield', 'armor', 1, '+2 AC'),
                createItem('Chain Mail', 'armor', 1, 'AC 16. Cần STR 13.'),
                createItem('Holy Symbol', 'gear', 1),
                createItem('Javelin', 'weapon', 5),
                createItem('Priest\'s Pack', 'gear', 1)
            ]
        },
        {
            id: 'paladin-halberd',
            name: 'Hộ Vệ Cầm Kích',
            description: 'Vũ khí cán dài, Giáp xích và Thánh giá.',
            items: [
                createItem('Halberd', 'weapon', 1, 'Halberd (1d10 slashing, heavy, reach, two-handed)'),
                createItem('Chain Mail', 'armor', 1, 'AC 16'),
                createItem('Holy Symbol', 'gear', 1),
                createItem('Simple Weapon', 'weapon', 1),
                createItem('Explorer\'s Pack', 'gear', 1)
            ]
        }
    ],

    // ========== RANGER ==========
    'ranger': [
        {
            id: 'ranger-archer',
            name: 'Thợ Săn Cung (Scale Mail)',
            description: 'Cung dài, Giáp vảy và Song kiếm.',
            items: [
                createItem('Longbow', 'weapon', 1, 'Longbow (1d8 piercing, range 150/600)'),
                createItem('Arrows', 'consumable', 20),
                createItem('Scale Mail', 'armor', 1, 'AC 14 + DEX (max 2)'),
                createItem('Shortsword', 'weapon', 2, 'Shortsword (1d6 piercing, finesse, light)'),
                createItem('Explorer\'s Pack', 'gear', 1)
            ]
        },
        {
            id: 'ranger-leather',
            name: 'Thợ Săn Nhanh Nhẹn (Leather)',
            description: 'Cung dài, Giáp da (nhẹ) và Song kiếm.',
            items: [
                createItem('Longbow', 'weapon', 1),
                createItem('Arrows', 'consumable', 20),
                createItem('Leather Armor', 'armor', 1, 'AC 11 + DEX'),
                createItem('Shortsword', 'weapon', 2),
                createItem('Dungeoneer\'s Pack', 'gear', 1)
            ]
        }
    ],

    // ========== ROGUE ==========
    'rogue': [
        {
            id: 'rogue-rapier',
            name: 'Sát Thủ (Rapier)',
            description: 'Kiếm lá lúa, Cung ngắn và Đồ nghề trộm.',
            items: [
                createItem('Rapier', 'weapon', 1, 'Rapier (1d8 piercing, finesse)'),
                createItem('Shortbow', 'weapon', 1, 'Shortbow (1d6 piercing, range 80/320)'),
                createItem('Arrows', 'consumable', 20),
                createItem('Leather Armor', 'armor', 1, 'AC 11 + DEX'),
                createItem('Thieves\' Tools', 'gear', 1, 'Dụng cụ mở khóa'),
                createItem('Dagger', 'weapon', 2),
                createItem('Burglar\'s Pack', 'gear', 1, 'Ba lô, bi sắt, dây cước, chuông, nến, xà beng, búa...')
            ]
        },
        {
            id: 'rogue-dual',
            name: 'Song Kiếm (Dual Wield)',
            description: 'Hai kiếm ngắn và Đồ nghề trộm.',
            items: [
                createItem('Shortsword', 'weapon', 2, 'Shortsword (1d6 piercing, finesse, light)'),
                createItem('Leather Armor', 'armor', 1, 'AC 11 + DEX'),
                createItem('Thieves\' Tools', 'gear', 1),
                createItem('Dagger', 'weapon', 2),
                createItem('Dungeoneer\'s Pack', 'gear', 1)
            ]
        }
    ],

    // ========== SORCERER ==========
    'sorcerer': [
        {
            id: 'sorc-crossbow',
            name: 'Pháp Sư Chiến (Crossbow)',
            description: 'Nỏ nhẹ, Túi linh kiện phép và Dao găm.',
            items: [
                createItem('Light Crossbow', 'weapon', 1),
                createItem('Crossbow Bolts', 'consumable', 20),
                createItem('Component Pouch', 'gear', 1, 'Túi chứa nguyên liệu phép'),
                createItem('Dagger', 'weapon', 2),
                createItem('Dungeoneer\'s Pack', 'gear', 1)
            ]
        },
        {
            id: 'sorc-focus',
            name: 'Pháp Sư Thuần (Focus)',
            description: 'Đũa phép (Focus) và Dao găm.',
            items: [
                createItem('Arcane Focus (Wand)', 'gear', 1, 'Đũa phép'),
                createItem('Dagger', 'weapon', 2),
                createItem('Explorer\'s Pack', 'gear', 1)
            ]
        }
    ],

    // ========== WARLOCK ==========
    'warlock': [
        {
            id: 'warlock-crossbow',
            name: 'Tà Thuật Sư (Crossbow)',
            description: 'Nỏ nhẹ, Túi linh kiện, Giáp da và Vũ khí đơn giản.',
            items: [
                createItem('Light Crossbow', 'weapon', 1),
                createItem('Crossbow Bolts', 'consumable', 20),
                createItem('Component Pouch', 'gear', 1),
                createItem('Leather Armor', 'armor', 1, 'AC 11 + DEX'),
                createItem('Simple Weapon (Mace)', 'weapon', 1),
                createItem('Scholar\'s Pack', 'gear', 1)
            ]
        },
        {
            id: 'warlock-focus',
            name: 'Tà Thuật Sư (Focus)',
            description: 'Quả cầu phép (Focus), Giáp da và Vũ khí đơn giản.',
            items: [
                createItem('Arcane Focus (Orb)', 'gear', 1, 'Quả cầu phép'),
                createItem('Leather Armor', 'armor', 1, 'AC 11 + DEX'),
                createItem('Simple Weapon (Dagger)', 'weapon', 2),
                createItem('Dungeoneer\'s Pack', 'gear', 1)
            ]
        }
    ],

    // ========== WIZARD ==========
    'wizard': [
        {
            id: 'wizard-staff',
            name: 'Phù Thủy (Quarterstaff)',
            description: 'Gậy gỗ, Sách phép và Túi linh kiện.',
            items: [
                createItem('Quarterstaff', 'weapon', 1, 'Quarterstaff (1d6 bludgeoning, versatile 1d8)'),
                createItem('Spellbook', 'gear', 1, 'Sách chứa phép thuật'),
                createItem('Component Pouch', 'gear', 1),
                createItem('Scholar\'s Pack', 'gear', 1),
                createItem('Dagger', 'weapon', 1)
            ]
        },
        {
            id: 'wizard-focus',
            name: 'Phù Thủy (Focus)',
            description: 'Đũa phép, Sách phép và Dao găm.',
            items: [
                createItem('Dagger', 'weapon', 1),
                createItem('Spellbook', 'gear', 1),
                createItem('Arcane Focus (Wand)', 'gear', 1),
                createItem('Explorer\'s Pack', 'gear', 1)
            ]
        }
    ]
};

/**
 * Get starting equipment packages for a class
 */
export const getStartingEquipmentForClass = (className: string): EquipmentPackage[] => {
    return STARTING_EQUIPMENT[className.toLowerCase()] || [];
};

/**
 * Get a specific equipment package by ID
 */
export const getEquipmentPackageById = (packageId: string): EquipmentPackage | undefined => {
    for (const packages of Object.values(STARTING_EQUIPMENT)) {
        const found = packages.find(pkg => pkg.id === packageId);
        if (found) return found;
    }
    return undefined;
};