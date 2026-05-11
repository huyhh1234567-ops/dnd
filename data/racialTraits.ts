import { RacialTrait } from '../types';

/**
 * D&D 5e Racial Traits Database (Vietnamese Localized)
 * Simplified Categories: 'passive' | 'active' only.
 */

// ========== HUMAN ==========
export const HUMAN_TRAITS: RacialTrait[] = [
    {
        id: 'human-asi',
        name: 'Gia Tăng Chỉ Số (Ability Score Increase)',
        raceName: 'Human',
        description: 'Tất cả 6 chỉ số cơ bản của bạn được cộng thêm 1 điểm.',
        category: 'passive'
    },
    {
        id: 'human-language',
        name: 'Ngôn Ngữ Mở Rộng',
        raceName: 'Human',
        description: 'Bạn có thể nói, đọc và viết thêm một ngôn ngữ tùy chọn.',
        category: 'passive'
    },
];

// ========== ELF ==========
export const ELF_TRAITS: RacialTrait[] = [
    {
        id: 'elf-asi-dex',
        name: 'Gia Tăng Chỉ Số (DEX)',
        raceName: 'Elf',
        description: 'Chỉ số Dexterity (Khéo léo) của bạn tăng thêm 2.',
        category: 'passive'
    },
    {
        id: 'elf-darkvision',
        name: 'Tầm Nhìn Bóng Tối (Darkvision)',
        raceName: 'Elf',
        description: 'Quen với rừng rậm và bầu trời đêm, bạn nhìn trong bóng tối (Dark) rõ như ánh sáng mờ (Dim), và nhìn trong ánh sáng mờ rõ như ban ngày. Tầm xa 60 feet. Bạn chỉ nhìn thấy màu xám trong bóng tối.',
        category: 'passive'
    },
    {
        id: 'elf-keen-senses',
        name: 'Giác Quan Nhạy Bén',
        raceName: 'Elf',
        description: 'Bạn mặc định có kỹ năng Perception (Nhận thức).',
        category: 'passive'
    },
    {
        id: 'elf-fey-ancestry',
        name: 'Huyết Mạch Tiên (Fey Ancestry)',
        raceName: 'Elf',
        description: 'Bạn có Lợi thế (Advantage) khi chống lại bùa Mê hoặc (Charmed), và phép thuật không thể ru ngủ bạn.',
        category: 'passive'
    },
    {
        id: 'elf-trance',
        name: 'Thiền Định (Trance)',
        raceName: 'Elf',
        description: 'Elf không cần ngủ. Thay vào đó, họ thiền định sâu trong 4 giờ mỗi ngày. Lợi ích hồi phục tương đương với con người ngủ 8 giờ.',
        category: 'passive'
    },
];

// ========== DWARF ==========
export const DWARF_TRAITS: RacialTrait[] = [
    {
        id: 'dwarf-asi-con',
        name: 'Gia Tăng Chỉ Số (CON)',
        raceName: 'Dwarf',
        description: 'Chỉ số Constitution (Thể chất) của bạn tăng thêm 2.',
        category: 'passive'
    },
    {
        id: 'dwarf-darkvision',
        name: 'Tầm Nhìn Bóng Tối (Darkvision)',
        raceName: 'Dwarf',
        description: 'Quen với cuộc sống dưới lòng đất, bạn nhìn trong bóng tối rõ như ánh sáng mờ, và ánh sáng mờ rõ như ban ngày. Tầm xa 60 feet.',
        category: 'passive'
    },
    {
        id: 'dwarf-dwarven-resilience',
        name: 'Sức Bền Người Lùn',
        raceName: 'Dwarf',
        description: 'Bạn có Lợi thế (Advantage) khi saving throw chống Độc, và có Kháng (Resistance) với sát thương Độc.',
        category: 'passive'
    },
    {
        id: 'dwarf-combat-training',
        name: 'Huấn Luyện Chiến Đấu',
        raceName: 'Dwarf',
        description: 'Bạn thành thạo sử dụng: Rìu chiến (Battleaxe), Rìu tay (Handaxe), Búa nhẹ (Light hammer), và Búa chiến (Warhammer).',
        category: 'passive'
    },
    {
        id: 'dwarf-tool-proficiency',
        name: 'Thành Thạo Dụng Cụ',
        raceName: 'Dwarf',
        description: 'Bạn thành thạo một loại dụng cụ thợ thủ công tùy chọn: Smith\'s tools (Dụng cụ rèn), Brewer\'s supplies (Dụng cụ pha rượu), hoặc Mason\'s tools (Dụng cụ thợ nề).',
        category: 'passive',
        toolProficiencies: ['Smith\'s tools / Brewer\'s supplies / Mason\'s tools (chọn 1)']
    },
    {
        id: 'dwarf-stonecunning',
        name: 'Thông Thạo Đá (Stonecunning)',
        raceName: 'Dwarf',
        description: 'Khi kiểm tra Lịch sử (History) liên quan đến nguồn gốc của các công trình đá, bạn được tính là thành thạo và được cộng gấp đôi chỉ số Proficiency.',
        category: 'passive'
    },
];

// ========== HALFLING ==========
export const HALFLING_TRAITS: RacialTrait[] = [
    {
        id: 'halfling-asi-dex',
        name: 'Gia Tăng Chỉ Số (DEX)',
        raceName: 'Halfling',
        description: 'Chỉ số Dexterity (Khéo léo) của bạn tăng thêm 2.',
        category: 'passive'
    },
    {
        id: 'halfling-lucky',
        name: 'May Mắn (Lucky)',
        raceName: 'Halfling',
        description: 'Khi bạn gieo ra số 1 (khi tấn công, check kỹ năng, hoặc saving throw), bạn được quyền gieo lại một lần nữa và phải dùng kết quả mới.',
        category: 'passive'
    },
    {
        id: 'halfling-brave',
        name: 'Dũng Cảm (Brave)',
        raceName: 'Halfling',
        description: 'Bạn có Lợi thế (Advantage) khi saving throw chống lại sự Sợ hãi (Frightened).',
        category: 'passive'
    },
    {
        id: 'halfling-nimble',
        name: 'Nhanh Nhẹn (Nimbleness)',
        raceName: 'Halfling',
        description: 'Bạn có thể di chuyển xuyên qua ô của bất kỳ sinh vật nào có kích thước lớn hơn bạn (Medium trở lên).',
        category: 'passive'
    },
];

// ========== DRAGONBORN ==========
export const DRAGONBORN_TRAITS: RacialTrait[] = [
    {
        id: 'dragonborn-asi',
        name: 'Gia Tăng Chỉ Số (STR/CHA)',
        raceName: 'Dragonborn',
        description: 'Chỉ số Strength tăng 2, Charisma tăng 1.',
        category: 'passive'
    },
    {
        id: 'dragonborn-breath-weapon',
        name: 'Hơi Thở Rồng (Breath Weapon)',
        raceName: 'Dragonborn',
        description: 'Dùng Action để phun năng lượng hủy diệt (Lửa, Băng, Sét...). Phạm vi hình nón 15ft hoặc đường thẳng 30ft tùy tộc rồng. Sát thương 2d6 (tăng theo cấp). Hồi lại sau Short Rest.',
        category: 'active'
    },
    {
        id: 'dragonborn-resistance',
        name: 'Kháng Sát Thương',
        raceName: 'Dragonborn',
        description: 'Bạn có Kháng (Resistance) với loại sát thương tương ứng với tổ tiên rồng của bạn (VD: Rồng đỏ kháng Lửa).',
        category: 'passive'
    },
];

// ========== GNOME ==========
export const GNOME_TRAITS: RacialTrait[] = [
    {
        id: 'gnome-asi-int',
        name: 'Gia Tăng Chỉ Số (INT)',
        raceName: 'Gnome',
        description: 'Chỉ số Intelligence (Trí tuệ) của bạn tăng thêm 2.',
        category: 'passive'
    },
    {
        id: 'gnome-darkvision',
        name: 'Tầm Nhìn Bóng Tối (Darkvision)',
        raceName: 'Gnome',
        description: 'Bạn nhìn trong bóng tối rõ như ánh sáng mờ trong phạm vi 60 feet.',
        category: 'passive'
    },
    {
        id: 'gnome-cunning',
        name: 'Sự Tinh Ranh (Gnome Cunning)',
        raceName: 'Gnome',
        description: 'Bạn có Lợi thế (Advantage) với tất cả các saving throw về Intelligence, Wisdom, và Charisma để chống lại ma thuật.',
        category: 'passive'
    },
];

// ========== HALF-ELF ==========
export const HALF_ELF_TRAITS: RacialTrait[] = [
    {
        id: 'half-elf-asi',
        name: 'Gia Tăng Chỉ Số (CHA+)',
        raceName: 'Half-Elf',
        description: 'Chỉ số Charisma tăng 2. Hai chỉ số khác tùy chọn tăng 1.',
        category: 'passive' // Simplified from choice
    },
    {
        id: 'half-elf-darkvision',
        name: 'Tầm Nhìn Bóng Tối (Darkvision)',
        raceName: 'Half-Elf',
        description: 'Nhờ dòng máu Elf, bạn nhìn trong bóng tối rõ như ánh sáng mờ trong phạm vi 60 feet.',
        category: 'passive'
    },
    {
        id: 'half-elf-fey-ancestry',
        name: 'Huyết Mạch Tiên (Fey Ancestry)',
        raceName: 'Half-Elf',
        description: 'Lợi thế chống Mê hoặc, miễn nhiễm với phép ru ngủ.',
        category: 'passive'
    },
    {
        id: 'half-elf-versatility',
        name: 'Kỹ Năng Linh Hoạt',
        raceName: 'Half-Elf',
        description: 'Bạn thành thạo thêm 2 kỹ năng tùy chọn.',
        category: 'passive' // Simplified from choice
    },
];

// ========== HALF-ORC ==========
export const HALF_ORC_TRAITS: RacialTrait[] = [
    {
        id: 'half-orc-asi',
        name: 'Gia Tăng Chỉ Số (STR/CON)',
        raceName: 'Half-Orc',
        description: 'Chỉ số Strength tăng 2, Constitution tăng 1.',
        category: 'passive'
    },
    {
        id: 'half-orc-darkvision',
        name: 'Tầm Nhìn Bóng Tối (Darkvision)',
        raceName: 'Half-Orc',
        description: 'Nhờ dòng máu Orc, bạn nhìn trong bóng tối rõ như ánh sáng mờ trong phạm vi 60 feet.',
        category: 'passive'
    },
    {
        id: 'half-orc-menacing',
        name: 'Sự Đe Dọa (Menacing)',
        raceName: 'Half-Orc',
        description: 'Bạn mặc định có kỹ năng Intimidation (Đe dọa).',
        category: 'passive'
    },
    {
        id: 'half-orc-relentless',
        name: 'Sức Bền Bất Khuất',
        raceName: 'Half-Orc',
        description: 'Khi bạn bị giảm về 0 HP (nhưng không chết ngay lập tức), bạn có thể gượng lại còn 1 HP. Dùng 1 lần mỗi Long Rest.',
        category: 'active'
    },
    {
        id: 'half-orc-savage-attacks',
        name: 'Đòn Đánh Tàn Bạo',
        raceName: 'Half-Orc',
        description: 'Khi bạn chí mạng (Critical hit) bằng vũ khí cận chiến, bạn được gieo thêm 1 viên xúc xắc sát thương nữa.',
        category: 'passive'
    },
];

// ========== TIEFLING ==========
export const TIEFLING_TRAITS: RacialTrait[] = [
    {
        id: 'tiefling-asi',
        name: 'Gia Tăng Chỉ Số (CHA/INT)',
        raceName: 'Tiefling',
        description: 'Chỉ số Charisma tăng 2, Intelligence tăng 1.',
        category: 'passive'
    },
    {
        id: 'tiefling-darkvision',
        name: 'Tầm Nhìn Bóng Tối (Darkvision)',
        raceName: 'Tiefling',
        description: 'Nhờ di sản địa ngục, bạn nhìn trong bóng tối rõ như ánh sáng mờ trong phạm vi 60 feet.',
        category: 'passive'
    },
    {
        id: 'tiefling-hellish-resistance',
        name: 'Kháng Lửa Địa Ngục',
        raceName: 'Tiefling',
        description: 'Bạn có Kháng (Resistance) với sát thương Lửa (Fire damage).',
        category: 'passive'
    },
    {
        id: 'tiefling-infernal-legacy',
        name: 'Di Sản Địa Ngục',
        raceName: 'Tiefling',
        description: 'Bạn biết Cantrip Thaumaturgy. Level 3 dùng được Hellish Rebuke (1 lần/ngày). Level 5 dùng được Darkness (1 lần/ngày). Chỉ số phép là Charisma.',
        category: 'active'
    },
];

// ========== DATABASE EXPORT ==========

export const RACIAL_TRAITS_DB: Record<string, RacialTrait[]> = {
    'human': HUMAN_TRAITS,
    'elf': ELF_TRAITS,
    'dwarf': DWARF_TRAITS,
    'halfling': HALFLING_TRAITS,
    'dragonborn': DRAGONBORN_TRAITS,
    'gnome': GNOME_TRAITS,
    'half-elf': HALF_ELF_TRAITS,
    'half-orc': HALF_ORC_TRAITS,
    'tiefling': TIEFLING_TRAITS,
};

export const getRacialTraits = (raceName: string): RacialTrait[] => {
    return RACIAL_TRAITS_DB[raceName.toLowerCase()] || [];
};