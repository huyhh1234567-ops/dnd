import { Subrace } from '../types';

/**
 * D&D 5e Subraces (Phân Loài)
 * Vietnamese descriptions with D&D 5e mechanics
 */

// ========== ELF SUBRACES ==========

export const HIGH_ELF: Subrace = {
    id: 'high-elf',
    name: 'High Elf (Tinh Linh Cao Quý)',
    parentRace: 'Elf',
    description: 'Tinh linh cao quý với trí tuệ sắc bén và khả năng ma thuật bẩm sinh.',
    traits: [
        {
            id: 'high-elf-int',
            name: 'Gia Tăng Chỉ Số (INT)',
            raceName: 'High Elf',
            description: 'Chỉ số Intelligence của bạn tăng thêm 1.',
            category: 'passive'
        },
        {
            id: 'high-elf-cantrip',
            name: 'Cantrip Phù Thủy',
            raceName: 'High Elf',
            description: 'Bạn biết một Cantrip tự chọn từ danh sách phép thuật Wizard. Intelligence là chỉ số phép của bạn.',
            category: 'passive'
        },
        {
            id: 'high-elf-weapon',
            name: 'Huấn Luyện Vũ Khí Elf',
            raceName: 'High Elf',
            description: 'Bạn thành thạo: Longsword (Kiếm dài), Shortsword (Kiếm ngắn), Shortbow (Cung ngắn), Longbow (Cung dài).',
            category: 'passive'
        },
        {
            id: 'high-elf-language',
            name: 'Ngôn Ngữ Bổ Sung',
            raceName: 'High Elf',
            description: 'Bạn có thể nói, đọc và viết thêm một ngôn ngữ tùy chọn.',
            category: 'passive'
        }
    ]
};

export const WOOD_ELF: Subrace = {
    id: 'wood-elf',
    name: 'Wood Elf (Tinh Linh Rừng)',
    parentRace: 'Elf',
    description: 'Tinh linh sống trong rừng sâu, nhanh nhẹn và tinh ý với thiên nhiên.',
    traits: [
        {
            id: 'wood-elf-wis',
            name: 'Gia Tăng Chỉ Số (WIS)',
            raceName: 'Wood Elf',
            description: 'Chỉ số Wisdom của bạn tăng thêm 1.',
            category: 'passive'
        },
        {
            id: 'wood-elf-weapon',
            name: 'Huấn Luyện Vũ Khí Elf',
            raceName: 'Wood Elf',
            description: 'Bạn thành thạo: Longsword, Shortsword, Shortbow, Longbow.',
            category: 'passive'
        },
        {
            id: 'wood-elf-fleet',
            name: 'Chân Nhẹ Như Gió',
            raceName: 'Wood Elf',
            description: 'Tốc độ di chuyển của bạn tăng lên 35 feet (thay vì 30).',
            category: 'passive'
        },
        {
            id: 'wood-elf-mask',
            name: 'Mặt Nạ Hoang Dã',
            raceName: 'Wood Elf',
            description: 'Bạn có thể Hide (ẩn mình) ngay cả khi chỉ bị che khuất bởi lá cây, mưa, tuyết rơi, sương mù hoặc hiện tượng thiên nhiên khác.',
            category: 'passive'
        }
    ]
};

export const DROW: Subrace = {
    id: 'drow',
    name: 'Drow / Dark Elf (Tinh Linh Bóng Tối)',
    parentRace: 'Elf',
    description: 'Tinh linh sống dưới lòng đất, nổi tiếng với ma thuật tối và tầm nhìn vượt trội trong bóng tối.',
    traits: [
        {
            id: 'drow-cha',
            name: 'Gia Tăng Chỉ Số (CHA)',
            raceName: 'Drow',
            description: 'Chỉ số Charisma của bạn tăng thêm 1.',
            category: 'passive'
        },
        {
            id: 'drow-darkvision',
            name: 'Tầm Nhìn Bóng Tối Cao Cấp',
            raceName: 'Drow',
            description: 'Quen với Underdark (Địa Ngục Ngầm), tầm nhìn Darkvision của bạn tăng lên 120 feet.',
            category: 'passive'
        },
        {
            id: 'drow-sensitivity',
            name: 'Nhạy Cảm Ánh Sáng',
            raceName: 'Drow',
            description: 'Bạn có Bất lợi (Disadvantage) với attack rolls và Perception checks dựa vào thị giác khi bạn, mục tiêu hoặc vật thể quan sát ở dưới ánh sáng mặt trời trực tiếp.',
            category: 'passive'
        },
        {
            id: 'drow-magic',
            name: 'Ma Thuật Drow',
            raceName: 'Drow',
            description: 'Bạn biết Cantrip Dancing Lights. Level 3: Faerie Fire (1 lần/ngày). Level 5: Darkness (1 lần/ngày). Chỉ số phép là Charisma.',
            category: 'active'
        },
        {
            id: 'drow-weapon',
            name: 'Huấn Luyện Vũ Khí Drow',
            raceName: 'Drow',
            description: 'Bạn thành thạo: Rapier (Kiếm thích), Shortsword, Hand Crossbow (Nỏ tay).',
            category: 'passive'
        }
    ]
};

// ========== DWARF SUBRACES ==========

export const MOUNTAIN_DWARF: Subrace = {
    id: 'mountain-dwarf',
    name: 'Mountain Dwarf (Người Lùn Núi)',
    parentRace: 'Dwarf',
    description: 'Người lùn sống ở vùng núi cao, mạnh mẽ và am hiểu rèn vũ khí giáp.',
    traits: [
        {
            id: 'mountain-dwarf-str',
            name: 'Gia Tăng Chỉ Số (STR)',
            raceName: 'Mountain Dwarf',
            description: 'Chỉ số Strength của bạn tăng thêm 2.',
            category: 'passive'
        },
        {
            id: 'mountain-dwarf-armor',
            name: 'Huấn Luyện Giáp Người Lùn',
            raceName: 'Mountain Dwarf',
            description: 'Bạn thành thạo: Light Armor (Giáp nhẹ) và Medium Armor (Giáp trung bình).',
            category: 'passive'
        }
    ]
};

export const HILL_DWARF: Subrace = {
    id: 'hill-dwarf',
    name: 'Hill Dwarf (Người Lùn Đồi)',
    parentRace: 'Dwarf',
    description: 'Người lùn sống ở vùng đồi núi thấp, có sức khỏe dồi dào và giác quan nhạy bén.',
    traits: [
        {
            id: 'hill-dwarf-wis',
            name: 'Gia Tăng Chỉ Số (WIS)',
            raceName: 'Hill Dwarf',
            description: 'Chỉ số Wisdom của bạn tăng thêm 1.',
            category: 'passive'
        },
        {
            id: 'hill-dwarf-toughness',
            name: 'Sức Bền Người Lùn',
            raceName: 'Hill Dwarf',
            description: 'HP tối đa của bạn tăng thêm 1, và tăng thêm 1 mỗi khi lên cấp.',
            category: 'passive'
        }
    ]
};

// ========== HALFLING SUBRACES ==========

export const LIGHTFOOT_HALFLING: Subrace = {
    id: 'lightfoot-halfling',
    name: 'Lightfoot Halfling (Halfling Nhẹ Chân)',
    parentRace: 'Halfling',
    description: 'Halfling thân thiện và dễ hòa nhập, giỏi ẩn mình sau người khác.',
    traits: [
        {
            id: 'lightfoot-cha',
            name: 'Gia Tăng Chỉ Số (CHA)',
            raceName: 'Lightfoot Halfling',
            description: 'Chỉ số Charisma của bạn tăng thêm 1.',
            category: 'passive'
        },
        {
            id: 'lightfoot-stealth',
            name: 'Ẩn Mình Tự Nhiên',
            raceName: 'Lightfoot Halfling',
            description: 'Bạn có thể Hide (ẩn mình) ngay cả khi chỉ bị che khuất bởi một sinh vật có kích thước lớn hơn bạn ít nhất 1 bậc.',
            category: 'passive'
        }
    ]
};

export const STOUT_HALFLING: Subrace = {
    id: 'stout-halfling',
    name: 'Stout Halfling (Halfling Mạnh Mẽ)',
    parentRace: 'Halfling',
    description: 'Halfling khỏe mạnh với dòng máu Dwarf, kháng độc tốt hơn.',
    traits: [
        {
            id: 'stout-con',
            name: 'Gia Tăng Chỉ Số (CON)',
            raceName: 'Stout Halfling',
            description: 'Chỉ số Constitution của bạn tăng thêm 1.',
            category: 'passive'
        },
        {
            id: 'stout-resilience',
            name: 'Sức Bền Stout',
            raceName: 'Stout Halfling',
            description: 'Bạn có Lợi thế (Advantage) với saving throws chống Độc, và Kháng (Resistance) sát thương Độc.',
            category: 'passive'
        }
    ]
};

// ========== GNOME SUBRACES ==========

export const FOREST_GNOME: Subrace = {
    id: 'forest-gnome',
    name: 'Forest Gnome (Gnome Rừng)',
    parentRace: 'Gnome',
    description: 'Gnome sống trong rừng sâu, có khả năng giao tiếp với động vật nhỏ và ảo thuật tự nhiên.',
    traits: [
        {
            id: 'forest-gnome-dex',
            name: 'Gia Tăng Chỉ Số (DEX)',
            raceName: 'Forest Gnome',
            description: 'Chỉ số Dexterity của bạn tăng thêm 1.',
            category: 'passive'
        },
        {
            id: 'forest-gnome-illusion',
            name: 'Ảo Thuật Tự Nhiên',
            raceName: 'Forest Gnome',
            description: 'Bạn biết Cantrip Minor Illusion. Intelligence là chỉ số phép của bạn.',
            category: 'passive'
        },
        {
            id: 'forest-gnome-speak',
            name: 'Giao Tiếp Với Thú Nhỏ',
            raceName: 'Forest Gnome',
            description: 'Bạn có thể truyền đạt ý tưởng đơn giản với các thú nhỏ (Small beasts) thông qua âm thanh và cử chỉ.',
            category: 'passive'
        }
    ]
};

export const ROCK_GNOME: Subrace = {
    id: 'rock-gnome',
    name: 'Rock Gnome (Gnome Đá)',
    parentRace: 'Gnome',
    description: 'Gnome sống trong hang động, là những thợ thủ công và phát minh gia tài ba.',
    traits: [
        {
            id: 'rock-gnome-con',
            name: 'Gia Tăng Chỉ Số (CON)',
            raceName: 'Rock Gnome',
            description: 'Chỉ số Constitution của bạn tăng thêm 1.',
            category: 'passive'
        },
        {
            id: 'rock-gnome-knowledge',
            name: 'Kiến Thức Thợ Thủ Công',
            raceName: 'Rock Gnome',
            description: 'Khi kiểm tra Intelligence (History) liên quan đến vật phẩm ma thuật, alchemy hoặc thiết bị công nghệ, bạn được cộng gấp đôi Proficiency bonus.',
            category: 'passive',
            toolProficiencies: ['Artisan\'s Tools (Dụng cụ thợ thủ công - tự chọn 1 loại)']
        },
        {
            id: 'rock-gnome-tinker',
            name: 'Thợ Chế Tạo',
            raceName: 'Rock Gnome',
            description: 'Bạn thành thạo Tinker\'s Tools. Dùng chúng, bạn có thể dành 1 giờ và 10 gp nguyên liệu để chế tạo thiết bị Tiny cơ khí (AC 5, HP 1). Thiết bị ngừng hoạt động sau 24 giờ trừ khi bạn dành 1 giờ sửa chữa. Bạn có thể có tối đa 3 thiết bị cùng lúc.',
            category: 'passive',
            toolProficiencies: ['Tinker\'s Tools (Dụng cụ chế tạo)']
        }
    ]
};

// ========== DRAGONBORN COLOR VARIANTS ==========

export const DRAGONBORN_COLORS: Subrace[] = [
    {
        id: 'dragonborn-black',
        name: 'Black Dragon (Rồng Đen) - Acid',
        parentRace: 'Dragonborn',
        description: 'Hậu duệ của rồng đen, phun hơi thở axít.',
        traits: [
            {
                id: 'dragonborn-black-breath',
                name: 'Hơi Thở Axít',
                raceName: 'Black Dragonborn',
                description: 'Loại sát thương: Acid (Axít). Hình dạng: Đường thẳng 30ft × 5ft.',
                category: 'active'
            },
            {
                id: 'dragonborn-black-resistance',
                name: 'Kháng Axít',
                raceName: 'Black Dragonborn',
                description: 'Kháng sát thương Acid.',
                category: 'passive'
            }
        ]
    },
    {
        id: 'dragonborn-blue',
        name: 'Blue Dragon (Rồng Xanh Dương) - Lightning',
        parentRace: 'Dragonborn',
        description: 'Hậu duệ của rồng xanh dương, phun tia sét.',
        traits: [
            {
                id: 'dragonborn-blue-breath',
                name: 'Hơi Thở Sét',
                raceName: 'Blue Dragonborn',
                description: 'Loại sát thương: Lightning (Sét). Hình dạng: Đường thẳng 30ft × 5ft.',
                category: 'active'
            },
            {
                id: 'dragonborn-blue-resistance',
                name: 'Kháng Sét',
                raceName: 'Blue Dragonborn',
                description: 'Kháng sát thương Lightning.',
                category: 'passive'
            }
        ]
    },
    {
        id: 'dragonborn-brass',
        name: 'Brass Dragon (Rồng Đồng Thau) - Fire',
        parentRace: 'Dragonborn',
        description: 'Hậu duệ của rồng đồng thau, phun lửa hình đường.',
        traits: [
            {
                id: 'dragonborn-brass-breath',
                name: 'Hơi Thở Lửa',
                raceName: 'Brass Dragonborn',
                description: 'Loại sát thương: Fire (Lửa). Hình dạng: Đường thẳng 30ft × 5ft.',
                category: 'active'
            },
            {
                id: 'dragonborn-brass-resistance',
                name: 'Kháng Lửa',
                raceName: 'Brass Dragonborn',
                description: 'Kháng sát thương Fire.',
                category: 'passive'
            }
        ]
    },
    {
        id: 'dragonborn-bronze',
        name: 'Bronze Dragon (Rồng Đồng) - Lightning',
        parentRace: 'Dragonborn',
        description: 'Hậu duệ của rồng đồng, phun tia sét.',
        traits: [
            {
                id: 'dragonborn-bronze-breath',
                name: 'Hơi Thở Sét',
                raceName: 'Bronze Dragonborn',
                description: 'Loại sát thương: Lightning. Hình dạng: Đường thẳng 30ft × 5ft.',
                category: 'active'
            },
            {
                id: 'dragonborn-bronze-resistance',
                name: 'Kháng Sét',
                raceName: 'Bronze Dragonborn',
                description: 'Kháng sát thương Lightning.',
                category: 'passive'
            }
        ]
    },
    {
        id: 'dragonborn-copper',
        name: 'Copper Dragon (Rồng Đồng Đỏ) - Acid',
        parentRace: 'Dragonborn',
        description: 'Hậu duệ của rồng đồng đỏ, phun axít hình đường.',
        traits: [
            {
                id: 'dragonborn-copper-breath',
                name: 'Hơi Thở Axít',
                raceName: 'Copper Dragonborn',
                description: 'Loại sát thương: Acid. Hình dạng: Đường thẳng 30ft × 5ft.',
                category: 'active'
            },
            {
                id: 'dragonborn-copper-resistance',
                name: 'Kháng Axít',
                raceName: 'Copper Dragonborn',
                description: 'Kháng sát thương Acid.',
                category: 'passive'
            }
        ]
    },
    {
        id: 'dragonborn-gold',
        name: 'Gold Dragon (Rồng Vàng) - Fire',
        parentRace: 'Dragonborn',
        description: 'Hậu duệ của rồng vàng cao quý, phun lửa hình nón.',
        traits: [
            {
                id: 'dragonborn-gold-breath',
                name: 'Hơi Thở Lửa',
                raceName: 'Gold Dragonborn',
                description: 'Loại sát thương: Fire. Hình dạng: Hình nón 15ft.',
                category: 'active'
            },
            {
                id: 'dragonborn-gold-resistance',
                name: 'Kháng Lửa',
                raceName: 'Gold Dragonborn',
                description: 'Kháng sát thương Fire.',
                category: 'passive'
            }
        ]
    },
    {
        id: 'dragonborn-green',
        name: 'Green Dragon (Rồng Xanh Lá) - Poison',
        parentRace: 'Dragonborn',
        description: 'Hậu duệ của rồng xanh lá, phun khí độc.',
        traits: [
            {
                id: 'dragonborn-green-breath',
                name: 'Hơi Thở Độc',
                raceName: 'Green Dragonborn',
                description: 'Loại sát thương: Poison (Độc). Hình dạng: Hình nón 15ft.',
                category: 'active'
            },
            {
                id: 'dragonborn-green-resistance',
                name: 'Kháng Độc',
                raceName: 'Green Dragonborn',
                description: 'Kháng sát thương Poison.',
                category: 'passive'
            }
        ]
    },
    {
        id: 'dragonborn-red',
        name: 'Red Dragon (Rồng Đỏ) - Fire',
        parentRace: 'Dragonborn',
        description: 'Hậu duệ của rồng đỏ hung bạo, phun lửa hình nón.',
        traits: [
            {
                id: 'dragonborn-red-breath',
                name: 'Hơi Thở Lửa',
                raceName: 'Red Dragonborn',
                description: 'Loại sát thương: Fire. Hình dạng: Hình nón 15ft.',
                category: 'active'
            },
            {
                id: 'dragonborn-red-resistance',
                name: 'Kháng Lửa',
                raceName: 'Red Dragonborn',
                description: 'Kháng sát thương Fire.',
                category: 'passive'
            }
        ]
    },
    {
        id: 'dragonborn-silver',
        name: 'Silver Dragon (Rồng Bạc) - Cold',
        parentRace: 'Dragonborn',
        description: 'Hậu duệ của rồng bạc, phun hơi lạnh.',
        traits: [
            {
                id: 'dragonborn-silver-breath',
                name: 'Hơi Thở Lạnh',
                raceName: 'Silver Dragonborn',
                description: 'Loại sát thương: Cold (Lạnh). Hình dạng: Hình nón 15ft.',
                category: 'active'
            },
            {
                id: 'dragonborn-silver-resistance',
                name: 'Kháng Lạnh',
                raceName: 'Silver Dragonborn',
                description: 'Kháng sát thương Cold.',
                category: 'passive'
            }
        ]
    },
    {
        id: 'dragonborn-white',
        name: 'White Dragon (Rồng Trắng) - Cold',
        parentRace: 'Dragonborn',
        description: 'Hậu duệ của rồng trắng, phun hơi lạnh hình nón.',
        traits: [
            {
                id: 'dragonborn-white-breath',
                name: 'Hơi Thở Lạnh',
                raceName: 'White Dragonborn',
                description: 'Loại sát thương: Cold. Hình dạng: Hình nón 15ft.',
                category: 'active'
            },
            {
                id: 'dragonborn-white-resistance',
                name: 'Kháng Lạnh',
                raceName: 'White Dragonborn',
                description: 'Kháng sát thương Cold.',
                category: 'passive'
            }
        ]
    }
];

// ========== DATABASE EXPORT ==========

export const SUBRACES_DB: Record<string, Subrace[]> = {
    'elf': [HIGH_ELF, WOOD_ELF, DROW],
    'dwarf': [MOUNTAIN_DWARF, HILL_DWARF],
    'halfling': [LIGHTFOOT_HALFLING, STOUT_HALFLING],
    'gnome': [FOREST_GNOME, ROCK_GNOME],
    'dragonborn': DRAGONBORN_COLORS,
    // Races without subraces
    'human': [],
    'half-elf': [],
    'half-orc': [],
    'tiefling': []
};

/**
 * Get available subraces for a given race
 */
export const getSubracesForRace = (raceName: string): Subrace[] => {
    return SUBRACES_DB[raceName.toLowerCase()] || [];
};

/**
 * Get a specific subrace by ID
 */
export const getSubraceById = (subraceId: string): Subrace | undefined => {
    for (const subraces of Object.values(SUBRACES_DB)) {
        const found = subraces.find(sr => sr.id === subraceId);
        if (found) return found;
    }
    return undefined;
};
