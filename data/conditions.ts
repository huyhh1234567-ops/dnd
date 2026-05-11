/**
 * D&D 5e Conditions Database (Vietnamese Localized)
 * 
 * Đây là 15 trạng thái (conditions) chính thức trong D&D 5e.
 * Mỗi trạng thái có thể ảnh hưởng đến khả năng của sinh vật theo nhiều cách khác nhau.
 */

export interface Condition {
    id: string;
    name: string;           // Tên tiếng Việt
    nameEn: string;         // Tên tiếng Anh gốc
    icon: string;           // Emoji icon để hiển thị nhanh
    color: string;          // Màu sắc cho UI (Tailwind class)
    effects: string[];      // Danh sách các hiệu ứng
    description: string;    // Mô tả tổng quan
    endsOn?: string;        // Điều kiện kết thúc (nếu có)
}

export const CONDITIONS: Condition[] = [
    // ========== CÁC TRẠNG THÁI PHỔ BIẾN ==========
    {
        id: 'blinded',
        name: 'Mù',
        nameEn: 'Blinded',
        icon: '👁️‍🗨️',
        color: 'bg-gray-600',
        effects: [
            'Không thể nhìn thấy, tự động thất bại mọi check cần thị lực.',
            'Attack roll của bạn có Bất lợi (Disadvantage).',
            'Attack roll nhắm vào bạn có Lợi thế (Advantage).'
        ],
        description: 'Sinh vật không thể nhìn thấy bất cứ thứ gì.'
    },
    {
        id: 'charmed',
        name: 'Bị Mê Hoặc',
        nameEn: 'Charmed',
        icon: '💕',
        color: 'bg-pink-500',
        effects: [
            'Không thể tấn công hoặc nhắm mục tiêu phép có hại vào kẻ mê hoặc mình.',
            'Kẻ mê hoặc có Lợi thế khi giao tiếp xã hội (Charisma check) với bạn.'
        ],
        description: 'Sinh vật bị một thực thể khác mê hoặc, không thể gây hại cho thực thể đó.',
        endsOn: 'Tùy theo phép thuật hoặc hiệu ứng.'
    },
    {
        id: 'deafened',
        name: 'Điếc',
        nameEn: 'Deafened',
        icon: '🔇',
        color: 'bg-gray-500',
        effects: [
            'Không thể nghe thấy, tự động thất bại mọi check cần thính giác.'
        ],
        description: 'Sinh vật không thể nghe bất cứ âm thanh nào.'
    },
    {
        id: 'frightened',
        name: 'Hoảng Sợ',
        nameEn: 'Frightened',
        icon: '😱',
        color: 'bg-purple-600',
        effects: [
            'Có Bất lợi cho Attack roll và Ability check khi nhìn thấy nguồn gây sợ.',
            'Không thể tự nguyện tiến lại gần nguồn gây sợ.'
        ],
        description: 'Sinh vật bị sợ hãi bởi một thực thể hoặc hiệu ứng nào đó.',
        endsOn: 'Nguồn gây sợ không còn trong tầm nhìn hoặc theo thời gian phép.'
    },
    {
        id: 'grappled',
        name: 'Bị Kẹp',
        nameEn: 'Grappled',
        icon: '🤼',
        color: 'bg-orange-500',
        effects: [
            'Tốc độ trở thành 0, không thể nhận bonus speed.',
            'Kết thúc nếu kẻ kẹp bị Incapacitated hoặc bị đẩy ra khỏi tầm với.'
        ],
        description: 'Sinh vật bị một sinh vật khác giữ chặt và không thể di chuyển.',
        endsOn: 'Kẻ kẹp thả ra, bị Incapacitated, hoặc bạn thoát được (Athletics/Acrobatics contested).'
    },
    {
        id: 'incapacitated',
        name: 'Bất Lực',
        nameEn: 'Incapacitated',
        icon: '💫',
        color: 'bg-yellow-600',
        effects: [
            'Không thể thực hiện Action hoặc Reaction.'
        ],
        description: 'Sinh vật không thể hành động hoặc phản ứng.'
    },
    {
        id: 'invisible',
        name: 'Tàng Hình',
        nameEn: 'Invisible',
        icon: '👻',
        color: 'bg-cyan-400',
        effects: [
            'Không thể bị nhìn thấy nếu không có phép thuật hoặc giác quan đặc biệt.',
            'Được coi là Heavily Obscured (che khuất hoàn toàn) cho mục đích ẩn nấp.',
            'Attack roll của bạn có Lợi thế.',
            'Attack roll nhắm vào bạn có Bất lợi.'
        ],
        description: 'Sinh vật không thể bị nhìn thấy bằng mắt thường.'
    },
    {
        id: 'paralyzed',
        name: 'Tê Liệt',
        nameEn: 'Paralyzed',
        icon: '⚡',
        color: 'bg-yellow-500',
        effects: [
            'Bị Incapacitated (không thể Action/Reaction).',
            'Không thể di chuyển hoặc nói.',
            'Tự động thất bại STR và DEX Saving Throw.',
            'Attack roll nhắm vào bạn có Lợi thế.',
            'Đòn đánh từ trong vòng 5 feet trúng bạn là Critical Hit.'
        ],
        description: 'Sinh vật hoàn toàn bất động, không thể hành động hay nói.'
    },
    {
        id: 'petrified',
        name: 'Hóa Đá',
        nameEn: 'Petrified',
        icon: '🪨',
        color: 'bg-stone-500',
        effects: [
            'Bạn (cùng mọi vật dụng) biến thành chất liệu vô cơ (thường là đá).',
            'Cân nặng x10.',
            'Ngừng già đi.',
            'Bị Incapacitated, không thể di chuyển/nói, không nhận thức môi trường.',
            'Attack roll nhắm vào bạn có Lợi thế.',
            'Tự động thất bại STR và DEX Saving Throw.',
            'Kháng tất cả sát thương.',
            'Miễn dịch với độc và bệnh (nhưng độc/bệnh cũ chỉ bị tạm ngưng, không hết).'
        ],
        description: 'Sinh vật bị biến thành đá hoặc vật liệu rắn, hoàn toàn bất động.'
    },
    {
        id: 'poisoned',
        name: 'Trúng Độc',
        nameEn: 'Poisoned',
        icon: '🤢',
        color: 'bg-green-600',
        effects: [
            'Có Bất lợi cho Attack roll và Ability check.'
        ],
        description: 'Sinh vật bị nhiễm độc, hoạt động kém hiệu quả.'
    },
    {
        id: 'prone',
        name: 'Nằm Ngã',
        nameEn: 'Prone',
        icon: '🧎',
        color: 'bg-amber-600',
        effects: [
            'Chỉ có thể bò (mỗi 1 feet di chuyển tốn thêm 1 feet).',
            'Đứng dậy tốn nửa tốc độ.',
            'Có Bất lợi cho Attack roll.',
            'Attack roll từ trong 5 feet nhắm vào bạn có Lợi thế.',
            'Attack roll từ ngoài 5 feet nhắm vào bạn có Bất lợi.'
        ],
        description: 'Sinh vật đang nằm trên mặt đất.'
    },
    {
        id: 'restrained',
        name: 'Bị Trói',
        nameEn: 'Restrained',
        icon: '⛓️',
        color: 'bg-slate-600',
        effects: [
            'Tốc độ trở thành 0, không thể nhận bonus speed.',
            'Attack roll của bạn có Bất lợi.',
            'Attack roll nhắm vào bạn có Lợi thế.',
            'Có Bất lợi cho DEX Saving Throw.'
        ],
        description: 'Sinh vật bị giữ chặt bởi dây, mạng nhện, hoặc hiệu ứng khác.'
    },
    {
        id: 'stunned',
        name: 'Choáng',
        nameEn: 'Stunned',
        icon: '💥',
        color: 'bg-red-500',
        effects: [
            'Bị Incapacitated (không thể Action/Reaction).',
            'Không thể di chuyển, chỉ có thể nói ấp úng.',
            'Tự động thất bại STR và DEX Saving Throw.',
            'Attack roll nhắm vào bạn có Lợi thế.'
        ],
        description: 'Sinh vật bị choáng váng, mất phương hướng.'
    },
    {
        id: 'unconscious',
        name: 'Bất Tỉnh',
        nameEn: 'Unconscious',
        icon: '💤',
        color: 'bg-indigo-600',
        effects: [
            'Bị Incapacitated (không thể Action/Reaction).',
            'Không thể di chuyển hoặc nói.',
            'Không nhận thức được môi trường xung quanh.',
            'Đánh rơi mọi vật đang cầm và ngã xuống đất (Prone).',
            'Tự động thất bại STR và DEX Saving Throw.',
            'Attack roll nhắm vào bạn có Lợi thế.',
            'Đòn đánh từ trong vòng 5 feet trúng bạn là Critical Hit.'
        ],
        description: 'Sinh vật hoàn toàn mất ý thức, có thể do ngủ, bị đánh gục, hoặc hết HP.'
    },
    {
        id: 'exhaustion',
        name: 'Kiệt Sức',
        nameEn: 'Exhaustion',
        icon: '😫',
        color: 'bg-rose-700',
        effects: [
            'Cấp 1: Bất lợi cho Ability check.',
            'Cấp 2: Tốc độ giảm một nửa.',
            'Cấp 3: Bất lợi cho Attack roll và Saving Throw.',
            'Cấp 4: HP tối đa giảm một nửa.',
            'Cấp 5: Tốc độ giảm về 0.',
            'Cấp 6: Chết.'
        ],
        description: 'Trạng thái đặc biệt có 6 cấp độ, mỗi cấp cộng dồn hiệu ứng. Long Rest giảm 1 cấp (nếu có ăn uống).'
    }
];

// ========== HELPER FUNCTIONS ==========

/**
 * Tìm condition theo ID
 */
export const getConditionById = (id: string): Condition | undefined => {
    return CONDITIONS.find(c => c.id === id);
};

/**
 * Tìm condition theo tên tiếng Anh (không phân biệt hoa thường)
 */
export const getConditionByName = (name: string): Condition | undefined => {
    return CONDITIONS.find(c =>
        c.name.toLowerCase() === name.toLowerCase() ||
        c.nameEn.toLowerCase() === name.toLowerCase()
    );
};

/**
 * Lấy danh sách tên conditions cho dropdown/select
 */
export const getConditionOptions = (): { value: string; label: string; icon: string }[] => {
    return CONDITIONS.map(c => ({
        value: c.id,
        label: `${c.icon} ${c.name} (${c.nameEn})`,
        icon: c.icon
    }));
};

/**
 * Lấy danh sách các condition IDs
 */
export const CONDITION_IDS = CONDITIONS.map(c => c.id);

/**
 * Quick lookup map cho performance
 */
export const CONDITIONS_MAP: Record<string, Condition> = Object.fromEntries(
    CONDITIONS.map(c => [c.id, c])
);
