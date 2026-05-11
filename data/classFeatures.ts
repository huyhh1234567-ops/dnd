import { ClassFeature } from '../types';

/**
 * D&D 5e Class Features Database (Vietnamese Localized)
 * Simplified Categories: 'passive' | 'active' only.
 */

// ============================================================================
// 1. BARBARIAN
// ============================================================================
export const BARBARIAN_FEATURES: ClassFeature[] = [
    {
        id: 'barb-rage', name: 'Cơn Thịnh Nộ (Rage)', className: 'Barbarian', level: 1,
        description: 'Bonus Action: Hóa điên trong 1 phút. Lợi thế STR check/save, +2 damage cận chiến (tăng theo cấp), Kháng sát thương vật lý.',
        category: 'active'
    },
    {
        id: 'barb-unarmored', name: 'Phòng Thủ Không Giáp', className: 'Barbarian', level: 1,
        description: 'Khi không mặc giáp: AC = 10 + DEX mod + CON mod. Vẫn dùng được khiên.',
        category: 'passive'
    },
    {
        id: 'barb-reckless', name: 'Tấn Công Liều Lĩnh', className: 'Barbarian', level: 2,
        description: 'Tùy chọn: Đánh đổi phòng thủ lấy tấn công. Bạn có Lợi thế khi đánh cận chiến, nhưng địch cũng có Lợi thế khi đánh bạn.',
        category: 'active'
    },
    {
        id: 'barb-danger', name: 'Cảm Quan Nguy Hiểm', className: 'Barbarian', level: 2,
        description: 'Lợi thế DEX save chống lại bẫy và phép thuật mà bạn nhìn thấy.',
        category: 'passive'
    },
    {
        id: 'barb-path', name: 'Đường Lối Nguyên Thủy', className: 'Barbarian', level: 3,
        description: 'Chọn con đường của bạn (Berserker, Totem Warrior...). Nhận các năng lực đặc trưng của đường lối đó.',
        category: 'passive'
    },
    {
        id: 'barb-extra-attack', name: 'Tấn Công Thêm', className: 'Barbarian', level: 5,
        description: 'Bạn có thể tấn công 2 lần mỗi khi dùng hành động Attack.',
        category: 'passive'
    },
    {
        id: 'barb-fast', name: 'Di Chuyển Nhanh', className: 'Barbarian', level: 5,
        description: 'Tốc độ tăng thêm 10 feet (nếu không mặc giáp nặng).',
        category: 'passive'
    },
];

// ============================================================================
// 2. BARD
// ============================================================================
export const BARD_FEATURES: ClassFeature[] = [
    {
        id: 'bard-spellcasting', name: 'Phép Thuật (Charisma)', className: 'Bard', level: 1,
        description: 'Bạn có thể thi triển phép thuật Bard. Sử dụng Charisma để tính DC và Attack roll.',
        category: 'passive'
    },
    {
        id: 'bard-inspiration', name: 'Cảm Hứng Bardic', className: 'Bard', level: 1,
        description: 'Bonus Action: Trao một xúc xắc d6 (tăng theo cấp) cho đồng minh. Họ cộng nó vào Attack/Check/Save. Hồi sau Long Rest.',
        category: 'active'
    },
    {
        id: 'bard-jack', name: 'Nghề Nào Cũng Biết', className: 'Bard', level: 2,
        description: 'Cộng một nửa Proficiency Bonus (làm tròn xuống) vào bất kỳ kỹ năng nào bạn chưa thành thạo.',
        category: 'passive'
    },
    {
        id: 'bard-song', name: 'Bài Ca Hồi Sức', className: 'Bard', level: 2,
        description: 'Khi nghỉ ngơi (Short Rest), đồng minh nghe bạn hát được hồi thêm 1d6 máu.',
        category: 'passive'
    },
    {
        id: 'bard-college', name: 'Học Viện Bard', className: 'Bard', level: 3,
        description: 'Chọn học viện: Lore (Học thức), Valor (Dũng cảm), Glamour (Quyến rũ)...',
        category: 'passive'
    },
    {
        id: 'bard-expertise', name: 'Chuyên Môn (Expertise)', className: 'Bard', level: 3,
        description: 'Chọn 2 kỹ năng thành thạo. Gấp đôi chỉ số Proficiency cho chúng.',
        category: 'passive'
    },
    {
        id: 'bard-font', name: 'Suối Nguồn Cảm Hứng', className: 'Bard', level: 5,
        description: 'Bardic Inspiration hồi lại sau Short Rest (thay vì Long Rest).',
        category: 'passive'
    },
];

// ============================================================================
// 3. CLERIC
// ============================================================================
export const CLERIC_FEATURES: ClassFeature[] = [
    {
        id: 'cleric-spellcasting', name: 'Phép Thuật (Wisdom)', className: 'Cleric', level: 1,
        description: 'Bạn có thể thi triển phép Cleric. Cần chuẩn bị phép mỗi ngày.',
        category: 'passive'
    },
    {
        id: 'cleric-domain', name: 'Lãnh Địa Thần Thánh', className: 'Cleric', level: 1,
        description: 'Chọn Lãnh địa (Life, Light, War, Tempest...). Nhận phép đặc trưng luôn được chuẩn bị.',
        category: 'passive'
    },
    {
        id: 'cleric-channel', name: 'Kênh Dẫn Thánh Lực', className: 'Cleric', level: 2,
        description: 'Dùng năng lượng thần thánh để tạo hiệu ứng: Xua Đuổi Undead hoặc hiệu ứng riêng của Lãnh địa. 1 lần/nghỉ.',
        category: 'active'
    },
    {
        id: 'cleric-destroy', name: 'Tiêu Diệt Undead', className: 'Cleric', level: 5,
        description: 'Khi dùng Xua Đuổi Undead, quái CR thấp sẽ bị thiêu rụi ngay lập tức thay vì bỏ chạy.',
        category: 'passive'
    },
    {
        id: 'cleric-intervention', name: 'Can Thiệp Thần Thánh', className: 'Cleric', level: 10,
        description: 'Cầu xin chúa tể giúp đỡ (Action). Gieo d100, nếu thấp hơn Level của bạn -> Chúa tể can thiệp.',
        category: 'active'
    },
];

// ============================================================================
// 4. DRUID
// ============================================================================
export const DRUID_FEATURES: ClassFeature[] = [
    {
        id: 'druid-language', name: 'Ngôn Ngữ Druidic', className: 'Druid', level: 1,
        description: 'Bạn biết ngôn ngữ bí mật của Druid. Chỉ Druid mới hiểu được các ký hiệu này.',
        category: 'passive'
    },
    {
        id: 'druid-spellcasting', name: 'Phép Thuật (Wisdom)', className: 'Druid', level: 1,
        description: 'Bạn có thể thi triển phép Druid. Cần chuẩn bị phép mỗi ngày.',
        category: 'passive'
    },
    {
        id: 'druid-wild-shape', name: 'Hoang Thú Hình (Wild Shape)', className: 'Druid', level: 2,
        description: 'Action: Biến hình thành thú (Beast) mà bạn từng thấy. Giữ chỉ số INT/WIS/CHA, thay đổi STR/DEX/CON theo thú. 2 lần/nghỉ.',
        category: 'active'
    },
    {
        id: 'druid-circle', name: 'Hội Druid', className: 'Druid', level: 2,
        description: 'Chọn hội: Circle of the Land (Đất đai), Moon (Mặt trăng - Chuyên biến hình)...',
        category: 'passive'
    },
];

// ============================================================================
// 5. FIGHTER
// ============================================================================
export const FIGHTER_FEATURES: ClassFeature[] = [
    {
        id: 'fighter-style', name: 'Phong Cách Chiến Đấu', className: 'Fighter', level: 1,
        description: 'Chọn 1: Archery (+2 cung), Defense (+1 AC), Dueling (+2 dmg 1 tay), Great Weapon (cầm 2 tay), Protection (bảo vệ), Two-Weapon (cầm 2 kiếm).',
        category: 'passive'
    },
    {
        id: 'fighter-second-wind', name: 'Hồi Sức (Second Wind)', className: 'Fighter', level: 1,
        description: 'Bonus Action: Tự hồi lại 1d10 + Fighter Level máu. 1 lần/Short Rest.',
        category: 'active'
    },
    {
        id: 'fighter-surge', name: 'Bùng Nổ Hành Động', className: 'Fighter', level: 2,
        description: 'Được thực hiện thêm 1 Action nữa trong lượt này (tổng cộng 2 Action). 1 lần/Short Rest.',
        category: 'active'
    },
    {
        id: 'fighter-archetype', name: 'Lối Đánh Võ Thuật', className: 'Fighter', level: 3,
        description: 'Chọn: Champion (Chí mạng 19-20), Battle Master (Chiến thuật), Eldritch Knight (Phép thuật)...',
        category: 'passive'
    },
    {
        id: 'fighter-extra-attack', name: 'Tấn Công Thêm', className: 'Fighter', level: 5,
        description: 'Bạn tấn công 2 lần mỗi lượt (Tăng lên 3 lần ở Lv11, 4 lần ở Lv20).',
        category: 'passive'
    },
    {
        id: 'fighter-indomitable', name: 'Bất Khuất', className: 'Fighter', level: 9,
        description: 'Gieo lại một Saving Throw bị trượt. Phải dùng kết quả mới. 1 lần/Long Rest.',
        category: 'active'
    },
];

// ============================================================================
// 6. MONK
// ============================================================================
export const MONK_FEATURES: ClassFeature[] = [
    {
        id: 'monk-unarmored', name: 'Phòng Thủ Không Giáp', className: 'Monk', level: 1,
        description: 'AC = 10 + DEX + WIS khi không mặc giáp/khiên.',
        category: 'passive'
    },
    {
        id: 'monk-arts', name: 'Võ Thuật (Martial Arts)', className: 'Monk', level: 1,
        description: 'Dùng DEX thay STR cho đòn tay/vũ khí Monk. Đòn tay gây d4 damage. Bonus Action để đấm thêm 1 cái.',
        category: 'passive'
    },
    {
        id: 'monk-ki', name: 'Khí (Ki)', className: 'Monk', level: 2,
        description: 'Bạn có điểm Ki để dùng kỹ năng: Flurry of Blows (Đấm liên hoàn), Patient Defense (Né), Step of the Wind (Chạy nhanh).',
        category: 'active'
    },
    {
        id: 'monk-movement', name: 'Di Chuyển Tốc Độ', className: 'Monk', level: 2,
        description: 'Tốc độ tăng thêm 10 ft khi không mặc giáp.',
        category: 'passive'
    },
    {
        id: 'monk-deflect', name: 'Đỡ Đạn (Deflect Missiles)', className: 'Monk', level: 3,
        description: 'Reaction: Giảm sát thương từ tên bắn. Nếu giảm về 0, bắt lấy và ném lại (tốn 1 Ki).',
        category: 'active'
    },
    {
        id: 'monk-stun', name: 'Đấm Choáng (Stunning Strike)', className: 'Monk', level: 5,
        description: 'Khi đánh trúng cận chiến, tốn 1 Ki để làm choáng kẻ địch (CON save).',
        category: 'active'
    },
    {
        id: 'monk-extra-attack', name: 'Tấn Công Thêm', className: 'Monk', level: 5,
        description: 'Tấn công 2 lần mỗi lượt.',
        category: 'passive'
    },
];

// ============================================================================
// 7. PALADIN
// ============================================================================
export const PALADIN_FEATURES: ClassFeature[] = [
    {
        id: 'paladin-sense', name: 'Giác Quan Thần Thánh', className: 'Paladin', level: 1,
        description: 'Action: Phát hiện vị trí của Celestial, Fiend, Undead trong 60ft.',
        category: 'active'
    },
    {
        id: 'paladin-lay-hands', name: 'Chạm Tay Chữa Lành', className: 'Paladin', level: 1,
        description: 'Có một bể máu (5 x Level) để hồi cho đồng minh khi chạm vào. Tốn 5 điểm để chữa bệnh/độc.',
        category: 'active'
    },
    {
        id: 'paladin-style', name: 'Phong Cách Chiến Đấu', className: 'Paladin', level: 2,
        description: 'Chọn 1: Defense, Dueling, Great Weapon, Protection.',
        category: 'passive'
    },
    {
        id: 'paladin-spell', name: 'Phép Thuật (Charisma)', className: 'Paladin', level: 2,
        description: 'Dùng phép Paladin. Chuẩn bị phép mỗi ngày.',
        category: 'passive'
    },
    {
        id: 'paladin-smite', name: 'Trừng Phạt (Divine Smite)', className: 'Paladin', level: 2,
        description: 'Khi đánh trúng cận chiến, tiêu hao 1 Spell Slot để gây thêm 2d8 sát thương Radiant (thêm 1d8 mỗi cấp slot cao hơn).',
        category: 'active'
    },
    {
        id: 'paladin-oath', name: 'Lời Thề Thiêng Liêng', className: 'Paladin', level: 3,
        description: 'Chọn Oath: Devotion, Ancients, Vengeance... Nhận Channel Divinity riêng.',
        category: 'passive'
    },
    {
        id: 'paladin-aura', name: 'Hào Quang Bảo Hộ', className: 'Paladin', level: 6,
        description: 'Bạn và đồng minh trong 10ft được cộng Charisma Mod vào mọi Saving Throw.',
        category: 'passive'
    },
];

// ============================================================================
// 8. RANGER
// ============================================================================
export const RANGER_FEATURES: ClassFeature[] = [
    {
        id: 'ranger-enemy', name: 'Kẻ Thù Truyền Kiếp', className: 'Ranger', level: 1,
        description: 'Chọn loại quái vật sở trường (VD: Undead, Orc...). Lợi thế theo dõi và biết ngôn ngữ của chúng.',
        category: 'passive'
    },
    {
        id: 'ranger-explorer', name: 'Nhà Thám Hiểm Tự Nhiên', className: 'Ranger', level: 1,
        description: 'Chọn môi trường sở trường (Rừng, Núi...). Không bị lạc, di chuyển nhanh, luôn cảnh giác.',
        category: 'passive'
    },
    {
        id: 'ranger-style', name: 'Phong Cách Chiến Đấu', className: 'Ranger', level: 2,
        description: 'Chọn 1: Archery, Defense, Dueling, Two-Weapon.',
        category: 'passive'
    },
    {
        id: 'ranger-spell', name: 'Phép Thuật (Wisdom)', className: 'Ranger', level: 2,
        description: 'Dùng phép Ranger.',
        category: 'passive'
    },
    {
        id: 'ranger-archetype', name: 'Hình Mẫu Ranger', className: 'Ranger', level: 3,
        description: 'Chọn: Hunter (Thợ săn), Beast Master (Chúa tể muông thú), Gloom Stalker...',
        category: 'passive'
    },
    {
        id: 'ranger-extra-attack', name: 'Tấn Công Thêm', className: 'Ranger', level: 5,
        description: 'Tấn công 2 lần mỗi lượt.',
        category: 'passive'
    },
];

// ============================================================================
// 9. ROGUE
// ============================================================================
export const ROGUE_FEATURES: ClassFeature[] = [
    {
        id: 'rogue-sneak', name: 'Đòn Đánh Lén (Sneak Attack)', className: 'Rogue', level: 1,
        description: 'Gây thêm sát thương (1d6, tăng theo cấp) khi bạn có Lợi thế đánh hoặc có đồng minh đứng cạnh mục tiêu.',
        category: 'passive'
    },
    {
        id: 'rogue-expertise', name: 'Chuyên Môn (Expertise)', className: 'Rogue', level: 1,
        description: 'Gấp đôi Proficiency cho 2 kỹ năng sở trường.',
        category: 'passive'
    },
    {
        id: 'rogue-cant', name: 'Tiếng Lóng (Thieves\' Cant)', className: 'Rogue', level: 1,
        description: 'Hiểu mật mã ngầm của giới tội phạm.',
        category: 'passive'
    },
    {
        id: 'rogue-cunning', name: 'Hành Động Khôn Khéo', className: 'Rogue', level: 2,
        description: 'Bonus Action: Dash (Chạy), Disengage (Rút lui), hoặc Hide (Ẩn nấp).',
        category: 'active'
    },
    {
        id: 'rogue-archetype', name: 'Khuôn Mẫu Rogue', className: 'Rogue', level: 3,
        description: 'Chọn: Thief (Đạo chích), Assassin (Sát thủ), Arcane Trickster (Phép thuật)...',
        category: 'passive'
    },
    {
        id: 'rogue-uncanny', name: 'Phản Xạ Né Tránh', className: 'Rogue', level: 5,
        description: 'Reaction: Giảm một nửa sát thương khi bị đánh trúng bởi kẻ địch bạn nhìn thấy.',
        category: 'active'
    },
    {
        id: 'rogue-evasion', name: 'Né Đòn (Evasion)', className: 'Rogue', level: 7,
        description: 'Khi DEX save để chịu nửa damage (như Fireball), bạn không chịu damage nào nếu save thành công, và nửa damage nếu trượt.',
        category: 'passive'
    },
];

// ============================================================================
// 10. SORCERER
// ============================================================================
export const SORCERER_FEATURES: ClassFeature[] = [
    {
        id: 'sorc-spell', name: 'Phép Thuật (Charisma)', className: 'Sorcerer', level: 1,
        description: 'Dùng phép bẩm sinh. Số lượng phép biết là cố định.',
        category: 'passive'
    },
    {
        id: 'sorc-origin', name: 'Nguồn Gốc Pháp Thuật', className: 'Sorcerer', level: 1,
        description: 'Chọn: Draconic (Huyết long), Wild Magic (Hoang dại), Divine Soul...',
        category: 'passive'
    },
    {
        id: 'sorc-font', name: 'Suối Nguồn Ma Thuật', className: 'Sorcerer', level: 2,
        description: 'Nhận Sorcery Point. Dùng để hồi Spell Slot hoặc cường hóa phép.',
        category: 'active'
    },
    {
        id: 'sorc-meta', name: 'Siêu Ma Thuật (Metamagic)', className: 'Sorcerer', level: 3,
        description: 'Chọn 2 hiệu ứng: Quickened (Cast nhanh), Subtle (Cast thầm), Twinned (Nhân đôi)...',
        category: 'active'
    },
];

// ============================================================================
// 11. WARLOCK
// ============================================================================
export const WARLOCK_FEATURES: ClassFeature[] = [
    {
        id: 'warlock-patron', name: 'Bảo Hộ Tiên Nhân', className: 'Warlock', level: 1,
        description: 'Chọn kẻ bảo hộ: Fiend (Quỷ), Archfey (Tiên), Great Old One (Cổ thần), Hexblade...',
        category: 'passive'
    },
    {
        id: 'warlock-magic', name: 'Phép Thuật Giao Kèo', className: 'Warlock', level: 1,
        description: 'Phép Warlock luôn được cast ở cấp cao nhất. Spell slot hồi lại sau Short Rest.',
        category: 'passive'
    },
    {
        id: 'warlock-invocations', name: 'Lời Khẩn Cầu Hắc Ám', className: 'Warlock', level: 2,
        description: 'Chọn 2 năng lực đặc biệt (VD: Nhìn trong đêm phép thuật, Bắn Eldritch Blast đẩy lùi...).',
        category: 'passive'
    },
    {
        id: 'warlock-boon', name: 'Ân Huệ Giao Kèo', className: 'Warlock', level: 3,
        description: 'Chọn quà: Pact of the Chain (Thú cưng), Blade (Vũ khí), Tome (Sách phép).',
        category: 'passive'
    },
];

// ============================================================================
// 12. WIZARD
// ============================================================================
export const WIZARD_FEATURES: ClassFeature[] = [
    {
        id: 'wizard-spell', name: 'Phép Thuật (Intelligence)', className: 'Wizard', level: 1,
        description: 'Dùng phép Wizard thông qua Sách Phép (Spellbook). Có thể học thêm phép từ cuộn giấy.',
        category: 'passive'
    },
    {
        id: 'wizard-recovery', name: 'Hồi Phục Ma Thuật', className: 'Wizard', level: 1,
        description: 'Khi Short Rest, hồi lại một lượng Spell Slot có tổng cấp bằng 1/2 Wizard Level.',
        category: 'active'
    },
    {
        id: 'wizard-tradition', name: 'Trường Phái Ma Thuật', className: 'Wizard', level: 2,
        description: 'Chọn chuyên tu: Evocation (Hủy diệt), Abjuration (Bảo hộ), Necromancy (Chiêu hồn)...',
        category: 'passive'
    },
    {
        id: 'wizard-mastery', name: 'Bậc Thầy Phép Thuật', className: 'Wizard', level: 18,
        description: 'Chọn 1 phép cấp 1 và 1 phép cấp 2. Cast chúng thoải mái không tốn slot.',
        category: 'passive'
    },
];

// ============================================================================
// DATABASE EXPORT
// ============================================================================

export const CLASS_FEATURES_DB: Record<string, ClassFeature[]> = {
    'barbarian': BARBARIAN_FEATURES,
    'bard': BARD_FEATURES,
    'cleric': CLERIC_FEATURES,
    'druid': DRUID_FEATURES,
    'fighter': FIGHTER_FEATURES,
    'monk': MONK_FEATURES,
    'paladin': PALADIN_FEATURES,
    'ranger': RANGER_FEATURES,
    'rogue': ROGUE_FEATURES,
    'sorcerer': SORCERER_FEATURES,
    'warlock': WARLOCK_FEATURES,
    'wizard': WIZARD_FEATURES,
};

export const getClassFeaturesForLevel = (className: string, level: number): ClassFeature[] => {
    const features = CLASS_FEATURES_DB[className.toLowerCase()] || [];
    return features.filter(f => f.level <= level);
};

/**
 * Check if any class features have unselected choices
 */
export const hasUnselectedChoices = (features: ClassFeature[]): boolean => {
    return features.some(f => f.category === 'choice' && !f.selected);
};