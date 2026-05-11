import { Token } from '../types';

/**
 * D&D 5e Bestiary - The "A" List
 * Vietnamese-localized monster templates (Aarakocra to Animated Objects)
 * Updated Description: Action Flavor Text + Technical Stats
 */

export const BESTIARY_DB: Partial<Token>[] = [
    // 1. Aarakocra
    {
        id: 'aarakocra',
        name: 'Aarakocra (Người Chim)',
        actorType: 'monster',
        size: 1, // Medium
        hp: { current: 13, max: 13, temp: 0 },
        armorClass: 12,
        speed: 20,
        flySpeed: 50,
        initiative: 2,
        habitat: 'High mountains and cliffs',
        treasure: 'Standard',
        stats: { str: 10, dex: 14, con: 10, int: 11, wis: 12, cha: 11 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: { perception: true },
        challengeRating: 0.25,
        xpValue: 50,
        sizeCategory: 'Medium',
        creatureType: 'Humanoid (Aarakocra)',
        senses: 'Passive Perception 15',
        languages: 'Auran, Aarakocra',
        description: 'Aarakocra là những chiến binh người chim cao khoảng 5 feet, với đôi cánh rộng cho phép chúng bay lượn tự do. Họ sống trên các đỉnh núi cao trong các bộ lạc nhỏ, bảo vệ lãnh thổ của mình và thường tránh xa các loài sống dưới mặt đất.',
        monsterTraits: [
            { id: 'dive-attack', name: 'Dive Attack', description: 'Nếu bay ít nhất 30ft thẳng tới mục tiêu rồi đánh trúng, cú bổ nhào gây thêm 1d6 damage.' }
        ],
        monsterActions: [
            { id: 'talon', name: 'Talon', type: 'melee', desc: 'Dùng móng vuốt chân sắc nhọn cào vào kẻ địch. +4 to hit, 5ft, 1d4+2 slashing.', toHit: 4, reach: 5, hitDamage: '1d4+2', damageType: 'slashing' },
            { id: 'javelin', name: 'Javelin', type: 'ranged', desc: 'Phóng cây lao từ trên cao xuống mục tiêu. +4 to hit, 30/120ft, 1d6+2 piercing.', toHit: 4, hitDamage: '1d6+2', damageType: 'piercing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },


    // 2. Aarakocra Aeromancer
    {
        id: 'aarakocra-aeromancer',
        name: 'Aarakocra Aeromancer (Pháp Sư Gió)',
        actorType: 'monster',
        size: 1, // Medium
        hp: { current: 66, max: 66, temp: 0 }, // 12d8 + 12
        armorClass: 16,
        speed: 20,
        flySpeed: 50,
        initiative: 3,
        habitat: 'Mountain, Planar (Elemental Plane of Air)',
        treasure: 'Implements, Individual',
        stats: { str: 10, dex: 16, con: 12, int: 13, wis: 17, cha: 12 },
        savingThrows: { str: false, dex: true, con: false, int: false, wis: true, cha: false }, // Proficient in Dex & Wis
        skills: { perception: true, arcana: true, nature: true }, // Perception +7, Arcana +3, Nature +5
        challengeRating: 4,
        xpValue: 1100,
        sizeCategory: 'Medium',
        creatureType: 'Elemental (Aarakocra)',
        senses: 'Passive Perception 17',
        languages: 'Auran, Aarakocra',
        description: 'Aeromancer là những pháp sư điều khiển gió của tộc người chim Aarakocra, thường sống ở các đỉnh núi cao hoặc Tinh Giới Khí. Họ được coi là những tinh linh (elemental) hơn là người phàm, có khả năng triệu hồi bão tố và phóng sét từ gậy phép để bảo vệ lãnh thổ.',
        monsterTraits: [
            { id: 'spellcasting', name: 'Spellcasting', description: 'Niệm phép dựa trên Wisdom (DC 13), không cần nguyên liệu.\nAt will: Elementalism, Gust of Wind, Mage Hand, Message.\n1/ngày: Lightning Bolt.' },
            { id: 'feather-fall', name: 'Feather Fall (Reaction)', description: 'Dùng 1 lần/ngày. Khi bị rơi, Aeromancer có thể niệm Feather Fall để tiếp đất an toàn.' }
        ],
        monsterActions: [
            { id: 'multiattack', name: 'Multiattack', type: 'melee', desc: 'Aeromancer thực hiện hai đòn tấn công bằng Wind Staff. Nó cũng có thể dùng Spellcasting để niệm Gust of Wind thay cho các đòn đánh.', toHit: 0, reach: 5, hitDamage: '0', damageType: 'none' },
            { id: 'wind-staff-melee', name: 'Wind Staff (Melee)', type: 'melee', desc: 'Đánh cận chiến bằng gậy phép. +5 to hit, 5ft, 1d8+3 bludgeoning + 2d10 lightning.', toHit: 5, reach: 5, hitDamage: '1d8+3', damageType: 'bludgeoning' },
            { id: 'wind-staff-ranged', name: 'Wind Staff (Ranged)', type: 'ranged', desc: 'Phóng năng lượng từ gậy phép. +5 to hit, 120ft, 1d8+3 bludgeoning + 2d10 lightning.', toHit: 5, hitDamage: '1d8+3', damageType: 'bludgeoning' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 3. Aarakocra Skirmisher
    {
        id: 'aarakocra-skirmisher',
        name: 'Aarakocra Skirmisher (Chiến Binh Gió)',
        actorType: 'monster',
        size: 1, // Medium
        hp: { current: 11, max: 11, temp: 0 }, // 2d8 + 2
        armorClass: 12,
        speed: 20,
        flySpeed: 50,
        initiative: 2,
        habitat: 'Mountains and the clouds',
        treasure: 'Standard',
        stats: { str: 10, dex: 14, con: 12, int: 11, wis: 12, cha: 11 },
        savingThrows: { str: false, dex: true, con: true, int: false, wis: true, cha: false },
        skills: { perception: true },
        challengeRating: 0.25,
        xpValue: 50,
        sizeCategory: 'Medium',
        creatureType: 'Elemental',
        alignment: 'Neutral',
        senses: 'Passive Perception 15',
        languages: 'Aarakocra, Primordial (Auran)',
        description: 'Aarakocra Skirmisher là những chiến binh không chiến thiện nghệ, chuyên tấn công từ trên cao với những đòn lao xuống chết người. Chúng thường bay lượn trên mây và tấn công kẻ thù bằng cách lao xuống với tốc độ cực nhanh.',
        monsterTraits: [],
        monsterActions: [
            {
                id: 'talons',
                name: 'Talons (Móng Vuốt)',
                type: 'melee',
                desc: 'Tấn công cận chiến: +4 to hit, tầm 5ft. Trúng: 4 (1d4+2) sát thương chém, hoặc 6 (3d4+2) sát thương chém nếu Aarakocra bay thẳng ít nhất 30ft về phía mục tiêu ngay trước khi đánh.',
                toHit: 4,
                reach: 5,
                hitDamage: '1d4+2',
                damageType: 'slashing'
            },
            {
                id: 'wind-javelin',
                name: 'Wind Javelin (Lao Gió)',
                type: 'ranged',
                desc: 'Tấn công cận chiến hoặc tầm xa: +4 to hit, tầm 5ft hoặc 30/120ft. Trúng: 5 (1d6+2) sát thương đâm cộng 2 (1d4) sát thương sấm. Trúng hoặc trượt: Lao tự động bay về tay người Aarakocra ngay sau khi tấn công tầm xa.',
                toHit: 4,
                hitDamage: '1d6+2',
                damageType: 'piercing'
            }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 4. Aboleth
    {
        id: 'aboleth',
        name: 'Aboleth (Thủy Quái Cổ Đại)',
        actorType: 'monster',
        size: 2, // Large
        hp: { current: 150, max: 150, temp: 0 }, // 20d10 + 40
        armorClass: 17, // Natural armor
        speed: 10,
        swimSpeed: 40,
        initiative: -1,
        habitat: 'Underdark (hang sâu dưới lòng đất), vùng nước ngầm',
        treasure: 'Di tích cổ đại',
        lairs: 'Aboleth thường sống trong những tàn tích ngập nước và hang động. Chúng giữ các khoảng không có không khí cho những kẻ hầu cận trên cạn và để chứa kho báu có thể bị hư hại bởi nước. Khu vực chứa hang ổ của aboleth bị bóp méo bởi nó, tạo ra các hiệu ứng sau: Nước Ô Nhiễm (1 dặm), Chiếu Ảnh Tâm Linh (trong hang), và Ảo Giác Bám Trụ (1 dặm). Nếu aboleth chết hoặc di chuyển hang ổ của nó đi nơi khác, những hiệu ứng này kết thúc ngay lập tức.',
        alignment: 'Lawful Evil',
        stats: { str: 21, dex: 9, con: 15, int: 18, wis: 15, cha: 18 },
        savingThrows: { str: false, dex: false, con: true, int: true, wis: true, cha: false },
        skills: { history: true, perception: true },
        challengeRating: 10,
        xpValue: 5900, // 7,200 in lair
        sizeCategory: 'Lớn (Large)',
        creatureType: 'Quái Dị (Aberration)',
        senses: 'Nhìn Trong Bóng Tối 120 ft., Tri Giác Thụ Động 20',
        languages: 'Ngôn Ngữ Vực Sâu (Deep Speech), thần giao cách cảm 120 ft.',
        description: 'Trong vực sâu dưới nước, những Aboleth mơ về đế chế cũ và những kỷ nguyên đã qua, khi chúng thống trị thế giới và tiếp cận bí mật của nhiều thời đại. Những sinh vật lưỡng cư bất tử này áp đảo về mặt thể chất và tinh thần đối với nạn nhân của chúng, biến đổi các sinh vật bằng một loại nhiễm trùng nhầy nhụa kỳ quái, định hình lại những sinh vật khác để phục vụ chúng bên dưới làn sóng. Aboleth sở hữu trí tuệ ghê gớm và có tâm trí ngoài hành tinh. Những sinh vật này có ký ức hoàn hảo về các thế giới tiền sử và những kỳ quan không thể hiểu được từ những kỷ nguyên sớm nhất của đa vũ trụ. Bí mật của chúng là vô giá và không thể hiểu được. Aboleth ẩn nấp ở những nơi xa xôi trong hệ thống các đế chế dưới nước, kho báu ma thuật ẩn giấu, hoặc địa điểm tồn tại yếu ớt. Trong những hang ổ này, aboleth mơ về kỷ nguyên quá khứ, thu thập đám đông những kẻ bị áp đảo về thể chất, tiêu thụ tâm trí của những nạn nhân không đáng có, và chuẩn bị cho sự trở lại quyền lực của chúng.',
        monsterTraits: [
            {
                id: 'amphibious',
                name: 'Amphibious (Lưỡng Thê)',
                description: 'Aboleth có thể thở không khí và nước.'
            },
            {
                id: 'eldritch-restoration',
                name: 'Eldritch Restoration (Phục Hồi Huyền Bí)',
                description: 'Nếu bị phá hủy, aboleth sẽ có được một cơ thể mới trong 5d10 ngày, hồi sinh với tất cả Hit Points ở Far Realm hoặc một vị trí khác do DM chọn.'
            },
            {
                id: 'legendary-resistance',
                name: 'Legendary Resistance (3/Day or 4/Day in Lair)',
                description: 'Nếu aboleth trượt một saving throw, nó có thể chọn thành công thay thế.'
            },
            {
                id: 'mucus-cloud',
                name: 'Mucus Cloud (Đám Mây Chất Nhầy)',
                description: 'Khi ở dưới nước, aboleth được bao quanh bởi chất nhầy biến đổi. Constitution Saving Throw DC 14, mỗi sinh vật trong vòng 5 foot (Emanation) xuất phát từ aboleth ở cuối lượt của aboleth. Failure: Mục tiêu không thể lấy lại Hit Points trừ khi nó ở dưới nước, và nếu mục tiêu rời khỏi nước, nó chịu 6 (1d12) Acid damage sau mỗi 10 phút trừ khi có độ ẩm được áp dụng lên da trước khi đó.'
            },
            {
                id: 'probing-telepathy',
                name: 'Probing Telepathy (Thăm Dò Tâm Linh)',
                description: 'Nếu một sinh vật mà aboleth có thể nhìn thấy giao tiếp bằng telepathy với aboleth, aboleth sẽ biết được những khao khát lớn nhất của sinh vật đó.'
            }
        ],
        monsterActions: [
            {
                id: 'multiattack',
                name: 'Multiattack (Tấn Công Nhiều Lần)',
                type: 'special',
                desc: 'Aboleth thực hiện hai đòn tấn công Tentacle và sử dụng Consume Memories hoặc Dominate Mind nếu có.'
            },
            {
                id: 'tentacle',
                name: 'Tentacle (Xúc Tu)',
                type: 'melee',
                desc: 'Melee Attack Roll: +9 to hit, reach 15 ft. Hit: 12 (2d6+5) Bludgeoning damage. Nếu mục tiêu là một sinh vật, nó phải thành công Intelligence Saving Throw DC 16 hoặc bị Charmed hoặc Grappled (escape DC 15) bởi aboleth từ một trong bốn xúc tu của nó. Failure: Mục tiêu bị Charmed bởi aboleth cho đến khi Grapple kết thúc.',
                toHit: 9,
                reach: 15,
                hitDamage: '2d6+5',
                damageType: 'bludgeoning'
            },
            {
                id: 'consume-memories',
                name: 'Consume Memories (Tiêu Thụ Ký Ức)',
                type: 'special',
                desc: 'Intelligence Saving Throw DC 16, một sinh vật trong vòng 30 feet mà aboleth có thể nhìn thấy và bị Charmed hoặc Grappled bởi aboleth. Failure: 1d6 (3d6) Psychic damage, và aboleth hồi phục Hit Points bằng lượng damage đó. Psychic damage này không thể làm giảm Hit Points của mục tiêu xuống dưới 1. Nếu mục tiêu bị giảm xuống 0 Hit Points bởi action này, mục tiêu sẽ Stable nhưng bị Poisoned trong 24 giờ (ngay cả sau khi hồi phục Hit Points), và nó không thể lấy lại những ký ức từ 24 giờ trước khi bị Poisoned theo cách này.'
            },
            {
                id: 'dominate-mind',
                name: 'Dominate Mind (Thống Trị Tâm Trí)',
                type: 'special',
                desc: 'Wisdom Saving Throw DC 16, một sinh vật mà aboleth có thể nhìn thấy trong vòng 30 feet. Failure: Mục tiêu bị Charmed và aboleth chết hoặc ở trên một mặt phẳng khác của sự tồn tại so với mục tiêu. Khi bị Charmed, mục tiêu hành động như một đồng minh của aboleth và là ở trong vòng 60 feet của nó. Ngoài ra, aboleth và mục tiêu có thể giao tiếp telepathy với nhau trong bất kỳ khoảng cách nào. Mục tiêu lặp lại save mỗi khi nó chịu damage cũng như sau mỗi 24 giờ khi nó dành cách xa aboleth ít nhất 1 dặm, kết thúc hiệu ứng trên chính nó khi thành công.'
            }
        ],
        legendaryActions: [
            {
                id: 'lash',
                name: 'Lash (Quật)',
                type: 'melee',
                desc: 'Aboleth thực hiện một đòn tấn công Tentacle.'
            },
            {
                id: 'psychic-drain',
                name: 'Psychic Drain (Rút Kiệt Tâm Linh)',
                type: 'special',
                desc: 'Nếu aboleth có ít nhất một sinh vật bị Charmed hoặc Grappled, nó sử dụng Consume Memories và hồi phục 5 (1d10) Hit Points.'
            }
        ],
        inventory: [],
        proficiencyBonus: 4
    },

    // 5. Air Elemental
    {
        id: 'air-elemental',
        name: 'Air Elemental (Tinh Linh Gió)',
        actorType: 'monster',
        size: 2, // Large
        hp: { current: 90, max: 90, temp: 0 },
        armorClass: 15,
        speed: 0, // Fly 90 (hover)
        initiative: 5,
        stats: { str: 14, dex: 20, con: 14, int: 6, wis: 10, cha: 6 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 5,
        xpValue: 1800,
        sizeCategory: 'Large',
        creatureType: 'Elemental',
        senses: 'Darkvision 60 ft.',
        languages: 'Auran',
        description: 'Air Elemental là thực thể được tạo thành hoàn toàn từ không khí và gió. Không có hình dạng cố định, chúng có thể biến thành những cơn lốc xoáy mạnh mẽ hoặc luồng gió vô hình. Mắt người thường chỉ thấy những vệt khói mờ ảo khi chúng di chuyển.',
        damageModifiers: {
            resistances: ['lightning', 'thunder', 'bludgeoning, piercing, and slashing from nonmagical attacks'],
            immunities: ['poison', 'grappled', 'paralyzed', 'petrified', 'prone', 'restrained', 'unconscious']
        },
        monsterTraits: [
            { id: 'air-form', name: 'Air Form', description: 'Cơ thể là khí, có thể đi xuyên qua khe hở nhỏ 1 inch mà không bị kẹt hay giảm tốc độ.' }
        ],
        monsterActions: [
            { id: 'multiattack', name: 'Multiattack', type: 'special', desc: 'Thực hiện 2 đòn tấn công Slam liên tiếp.' },
            { id: 'slam', name: 'Slam', type: 'melee', desc: 'Nện luồng khí nén cực mạnh vào mục tiêu. +8 to hit, 5ft, 2d8+5 bludgeoning.', toHit: 8, reach: 5, hitDamage: '2d8+5', damageType: 'bludgeoning' },
            { id: 'whirlwind', name: 'Whirlwind (Recharge 4-6)', type: 'special', desc: 'Biến hình thành cơn lốc xoáy cuốn phăng mọi thứ trong vùng. Kẻ địch bị hất văng và nhận 3d8+2 damage (Str save DC 13).' }
        ],
        inventory: [],
        proficiencyBonus: 3
    },

    // 6. Allosaurus
    {
        id: 'allosaurus',
        name: 'Allosaurus (Khủng Long Săn Mồi)',
        actorType: 'monster',
        size: 2, // Large
        hp: { current: 51, max: 51, temp: 0 },
        armorClass: 13,
        speed: 60,
        initiative: 1,
        stats: { str: 19, dex: 13, con: 17, int: 2, wis: 12, cha: 5 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: { perception: true },
        challengeRating: 2,
        xpValue: 450,
        sizeCategory: 'Large',
        creatureType: 'Beast',
        senses: 'Passive Perception 15',
        languages: '—',
        description: 'Allosaurus là loài khủng long ăn thịt hung dữ, cao khoảng 15 feet và dài 28 feet. Với hàm răng sắc nhọn và móng vuốt chân sau mạnh mẽ, chúng là kẻ săn mồi đáng sợ có thể hạ gục cả những con mồi lớn hơn mình.',
        monsterTraits: [
            { id: 'pounce', name: 'Pounce', description: 'Nếu lao đà 30ft rồi đánh Claw trúng, mục tiêu bị húc ngã (Str save DC 13). Nếu ngã, Allosaurus cắn bồi thêm 1 cái (Bonus Action).' }
        ],
        monsterActions: [
            { id: 'claw', name: 'Claw', type: 'melee', desc: 'Dùng móng vuốt chân sau xé toạc con mồi. +6 to hit, 5ft, 1d8+4 slashing.', toHit: 6, reach: 5, hitDamage: '1d8+4', damageType: 'slashing' },
            { id: 'bite', name: 'Bite', type: 'melee', desc: 'Ngoạm chặt nạn nhân bằng hàm răng sắc nhọn. +6 to hit, 5ft, 2d10+4 piercing.', toHit: 6, reach: 5, hitDamage: '2d10+4', damageType: 'piercing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 7. Animal Lord
    {
        id: 'animal-lord',
        name: 'Animal Lord (Chúa Tể Muôn Thú)',
        actorType: 'monster',
        size: 1, // Medium
        hp: { current: 150, max: 150, temp: 0 },
        armorClass: 18,
        speed: 40,
        initiative: 4,
        stats: { str: 22, dex: 18, con: 20, int: 14, wis: 18, cha: 16 },
        savingThrows: { str: true, dex: true, con: true, int: false, wis: true, cha: false },
        skills: { athletics: true, intimidation: true, nature: true, perception: true },
        challengeRating: 12,
        xpValue: 8400,
        sizeCategory: 'Medium',
        creatureType: 'Fey (Shapechanger)',
        senses: 'Darkvision 60 ft.',
        languages: 'Common, Sylvan, Speak with Animals',
        description: 'Animal Lord là những sinh vật huyền thoại có khả năng biến hình giữa dạng người và các loài thú hoang dã. Họ là những bảo hộ thần của rừng rậm và động vật, sở hữu sức mạnh phi thường và khả năng giao tiếp với mọi loài sinh vật.',
        damageModifiers: {
            immunities: ['poison', 'bludgeoning, piercing, and slashing from nonmagical attacks']
        },
        monsterTraits: [
            { id: 'legendary-resistance', name: 'Legendary Resistance (3/Day)', description: 'Sử dụng ý chí kiên cường để tự chọn thành công khi trượt Saving Throw.' },
            { id: 'shapechanger', name: 'Shapechanger', description: 'Có thể tùy ý biến hình thành các loài thú (Gấu/Sói/Đại Bàng) hoặc trở về dạng người.' }
        ],
        monsterActions: [
            { id: 'multiattack', name: 'Multiattack', type: 'special', desc: 'Thực hiện 3 đòn tấn công liên tiếp với tốc độ thần tốc.' },
            { id: 'maul', name: 'Maul (Bear Form)', type: 'melee', desc: 'Hóa thành gấu khổng lồ và tát mạnh vào kẻ thù. +10 to hit, 5ft, 2d8+6 slashing.', toHit: 10, reach: 5, hitDamage: '2d8+6', damageType: 'slashing' },
            { id: 'summon-beasts', name: 'Summon Beasts (1/Day)', type: 'special', desc: 'Gầm lên tiếng gọi hoang dã, triệu hồi bầy thú dữ từ khu rừng xung quanh tới hỗ trợ chiến đấu.' }
        ],
        inventory: [],
        proficiencyBonus: 4
    },

    // 8. Animated Flying Sword
    {
        id: 'animated-flying-sword',
        name: 'Animated Object (Kiếm Bay)',
        actorType: 'monster',
        size: 0, // Small
        hp: { current: 17, max: 17, temp: 0 },
        armorClass: 17,
        speed: 0, // Fly 50 (hover)
        initiative: 2,
        stats: { str: 12, dex: 15, con: 11, int: 1, wis: 5, cha: 1 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 0.25,
        xpValue: 50,
        sizeCategory: 'Small',
        creatureType: 'Construct',
        senses: 'Blindsight 60 ft.',
        languages: '—',
        description: 'Animated Flying Sword là thanh kiếm thường bị mê hoặc bởi ma thuật, có thể tự động bay lượn và tấn công kẻ thù. Khi không chiến đấu, chúng trông giống như một vũ khí trang trí bình thường treo trên tường.',
        damageModifiers: {
            immunities: ['poison', 'psychic'],
            resistances: ['bludgeoning, piercing, and slashing from nonmagical attacks']
        },
        monsterTraits: [
            { id: 'antimagic-susceptibility', name: 'Antimagic Susceptibility', description: 'Bị rơi xuống và vô hiệu hóa ngay lập tức nếu đi vào vùng Antimagic Field.' },
            { id: 'false-appearance', name: 'False Appearance', description: 'Trông hoàn toàn giống một thanh kiếm bình thường khi chưa kích hoạt.' }
        ],
        monsterActions: [
            { id: 'longsword', name: 'Longsword', type: 'melee', desc: 'Tự động bay lượn và chém xuống đầu mục tiêu. +3 to hit, 5ft, 1d8+1 slashing.', toHit: 3, reach: 5, hitDamage: '1d8+1', damageType: 'slashing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 9. Animated Armor
    {
        id: 'animated-armor',
        name: 'Animated Armor (Bộ Giáp Biết Đi)',
        actorType: 'monster',
        size: 1, // Medium
        hp: { current: 33, max: 33, temp: 0 },
        armorClass: 18,
        speed: 25,
        initiative: 0,
        stats: { str: 14, dex: 11, con: 13, int: 1, wis: 3, cha: 1 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 1,
        xpValue: 200,
        sizeCategory: 'Medium',
        creatureType: 'Construct',
        senses: 'Blindsight 60 ft.',
        languages: '—',
        description: 'Animated Armor là bộ giáp chiến đấu rỗng được phù phép để tự động di chuyển và chiến đấu. Không có người mặc bên trong, tuy nhiên chúng vẫn có thể sử dụng vũ khí và khiên một cách thành thạo để bảo vệ khu vực được giao.',
        damageModifiers: {
            immunities: ['poison', 'psychic', 'blinded', 'charmed', 'deafened', 'exhaustion', 'frightened', 'paralyzed', 'petrified']
        },
        monsterTraits: [
            { id: 'antimagic-susceptibility', name: 'Antimagic Susceptibility', description: 'Ngừng hoạt động và trở thành bộ giáp thường nếu đi vào vùng Antimagic Field.' },
            { id: 'false-appearance', name: 'False Appearance', description: 'Đứng bất động như một vật trang trí cho đến khi bị kích hoạt.' }
        ],
        monsterActions: [
            { id: 'multiattack', name: 'Multiattack', type: 'special', desc: 'Thực hiện 2 cú đấm Slam liên tiếp.' },
            { id: 'slam', name: 'Slam', type: 'melee', desc: 'Dùng găng tay sắt đấm mạnh vào đối phương. +4 to hit, 5ft, 1d6+2 bludgeoning.', toHit: 4, reach: 5, hitDamage: '1d6+2', damageType: 'bludgeoning' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 10. Animated Broom
    {
        id: 'animated-broom',
        name: 'Animated Broom (Cây Chổi Biết Bay)',
        actorType: 'monster',
        size: 0, // Small
        hp: { current: 17, max: 17, temp: 0 },
        armorClass: 15,
        speed: 0, // Fly 50 (hover)
        initiative: 2,
        stats: { str: 10, dex: 17, con: 10, int: 1, wis: 5, cha: 1 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 0.25,
        xpValue: 50,
        sizeCategory: 'Small',
        creatureType: 'Construct',
        senses: 'Blindsight 30 ft.',
        languages: '—',
        description: 'Animated Broom là cây chổi quét nhà bình thường được kích hoạt bởi ma thuật. Dù nhỏ bé, chúng có thể bay nhanh và tấn công bằng cách quật cán chổi. Thường được sử dụng làm người giúp việc hoặc lính gác trong các pháo đài phù thủy.',
        damageModifiers: {
            immunities: ['poison', 'psychic'],
            resistances: ['bludgeoning, piercing, and slashing from nonmagical attacks']
        },
        monsterTraits: [
            { id: 'antimagic-susceptibility', name: 'Antimagic Susceptibility', description: 'Bị vô hiệu hóa và rơi xuống sàn nếu đi vào vùng Antimagic Field.' },
            { id: 'false-appearance', name: 'False Appearance', description: 'Trông y hệt cây chổi quét nhà bình thường khi đứng yên.' }
        ],
        monsterActions: [
            { id: 'multiattack', name: 'Multiattack', type: 'special', desc: 'Thực hiện 2 cú đập liên tiếp bằng cán chổi.' },
            { id: 'slam', name: 'Slam', type: 'melee', desc: 'Quật cán chổi vào đầu mục tiêu. +5 to hit, 5ft, 1d4+3 bludgeoning.', toHit: 5, reach: 5, hitDamage: '1d4+3', damageType: 'bludgeoning' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 11. Animated Rug of Smothering
    {
        id: 'rug-of-smothering',
        name: 'Rug of Smothering (Thảm Bay Siết Cổ)',
        actorType: 'monster',
        size: 2, // Large
        hp: { current: 33, max: 33, temp: 0 },
        armorClass: 12,
        speed: 10,
        initiative: 2,
        stats: { str: 17, dex: 14, con: 10, int: 1, wis: 3, cha: 1 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 2,
        xpValue: 450,
        sizeCategory: 'Large',
        creatureType: 'Construct',
        senses: 'Blindsight 60 ft.',
        languages: '—',
        damageModifiers: {
            immunities: ['poison', 'psychic'],
            resistances: ['bludgeoning, piercing, and slashing from nonmagical attacks']
        },
        monsterTraits: [
            { id: 'antimagic-susceptibility', name: 'Antimagic Susceptibility', description: 'Bị vô hiệu hóa trong vùng Antimagic Field.' },
            { id: 'damage-transfer', name: 'Damage Transfer', description: 'Khi đang Grapple một kẻ địch, Thảm chỉ nhận một nửa sát thương (trừ psychic), nửa còn lại chuyển sang nạn nhân bị kẹp bên trong.' },
            { id: 'false-appearance', name: 'False Appearance', description: 'Trông y hệt một tấm thảm trải sàn bình thường khi đứng yên.' }
        ],
        monsterActions: [
            { id: 'smother', name: 'Smother', type: 'melee', desc: 'Cuộn chặt lấy nạn nhân. +5 to hit, 5ft. Hit: Grappled (DC 13). Kẻ địch bị Restrained, Blinded và rủi ro ngạt thở. Đầu mỗi lượt, nạn nhân chịu 2d6+3 bludgeoning damage.', toHit: 5, reach: 5, hitDamage: '2d6+3', damageType: 'bludgeoning' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 12. Ankheg
    {
        id: 'ankheg',
        name: 'Ankheg (Bọ Ngựa Đất)',
        actorType: 'monster',
        size: 2, // Large
        hp: { current: 39, max: 39, temp: 0 },
        armorClass: 14, // Natural Armor (11 khi bị Prone)
        speed: 30, // Burrow 10
        initiative: 0,
        stats: { str: 17, dex: 11, con: 13, int: 1, wis: 13, cha: 6 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 2,
        xpValue: 450,
        sizeCategory: 'Large',
        creatureType: 'Monstrosity',
        senses: 'Darkvision 60 ft., Tremorsense 60 ft.',
        languages: '—',
        monsterTraits: [],
        monsterActions: [
            { id: 'bite', name: 'Bite', type: 'melee', desc: 'Cắn mạnh bằng hàm răng axit. +5 to hit, 5ft, 2d6+3 slashing + 1d6 acid. Nếu mục tiêu là Large hoặc nhỏ hơn, nó bị Grappled (DC 13).', toHit: 5, reach: 5, hitDamage: '2d6+3', damageType: 'slashing' },
            { id: 'acid-spray', name: 'Acid Spray (Recharge 6)', type: 'special', desc: 'Phun axit theo đường thẳng 30ft, rộng 5ft. Dex save DC 13. 3d6 acid damage (hoặc một nửa nếu save thành công).' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 13. Ankylosaurus
    {
        id: 'ankylosaurus',
        name: 'Ankylosaurus (Khủng Long Giáp Sắt)',
        actorType: 'monster',
        size: 3, // Huge
        hp: { current: 68, max: 68, temp: 0 },
        armorClass: 15,
        speed: 30,
        initiative: 0,
        stats: { str: 19, dex: 11, con: 15, int: 2, wis: 12, cha: 5 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 3,
        xpValue: 700,
        sizeCategory: 'Huge',
        creatureType: 'Beast',
        senses: 'Passive Perception 11',
        languages: '—',
        monsterTraits: [],
        monsterActions: [
            { id: 'tail', name: 'Tail', type: 'melee', desc: 'Quật đuôi búa tạ vào kẻ thù. +7 to hit, 10ft, 4d6+4 bludgeoning. Mục tiêu phải Str save DC 14 hoặc bị Prone.', toHit: 7, reach: 10, hitDamage: '4d6+4', damageType: 'bludgeoning' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 14. Archelon
    {
        id: 'archelon',
        name: 'Archelon (Rùa Cổ Đại)',
        actorType: 'monster',
        size: 3, // Huge
        hp: { current: 60, max: 60, temp: 0 },
        armorClass: 16, // Natural Armor
        speed: 10, // Swim 40
        initiative: 0,
        stats: { str: 18, dex: 10, con: 15, int: 2, wis: 12, cha: 5 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: { perception: true },
        challengeRating: 3,
        xpValue: 700,
        sizeCategory: 'Huge',
        creatureType: 'Beast',
        senses: 'Darkvision 60 ft.',
        languages: '—',
        monsterTraits: [
            { id: 'hold-breath', name: 'Hold Breath', description: 'Có thể nín thở dưới nước 1 giờ.' }
        ],
        monsterActions: [
            { id: 'bite', name: 'Bite', type: 'melee', desc: 'Cắn mạnh. +6 to hit, 5ft, 3d8+4 piercing.', toHit: 6, reach: 5, hitDamage: '3d8+4', damageType: 'piercing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 15. Ape
    {
        id: 'ape',
        name: 'Ape (Vượn Lớn)',
        actorType: 'monster',
        size: 1, // Medium
        hp: { current: 19, max: 19, temp: 0 },
        armorClass: 12,
        speed: 30, // Climb 30
        initiative: 2,
        stats: { str: 16, dex: 14, con: 14, int: 6, wis: 12, cha: 7 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: { athletics: true, perception: true },
        challengeRating: 0.5,
        xpValue: 100,
        sizeCategory: 'Medium',
        creatureType: 'Beast',
        senses: 'Passive Perception 13',
        languages: '—',
        monsterTraits: [],
        monsterActions: [
            { id: 'multiattack', name: 'Multiattack', type: 'special', desc: 'Thực hiện 2 đòn tấn công bằng nắm đấm.' },
            { id: 'fist', name: 'Fist', type: 'melee', desc: 'Đấm mạnh. +5 to hit, 5ft, 1d6+3 bludgeoning.', toHit: 5, reach: 5, hitDamage: '1d6+3', damageType: 'bludgeoning' },
            { id: 'rock', name: 'Rock', type: 'ranged', desc: 'Ném đá. +5 to hit, 25/50ft, 1d6+3 bludgeoning.', toHit: 5, hitDamage: '1d6+3', damageType: 'bludgeoning' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 16. Arcanaloth
    {
        id: 'arcanaloth',
        name: 'Arcanaloth (Quỷ Cáo)',
        actorType: 'monster',
        size: 1, // Medium
        hp: { current: 104, max: 104, temp: 0 },
        armorClass: 17,
        speed: 30, // Fly 30 (hover)
        initiative: 1,
        stats: { str: 17, dex: 12, con: 14, int: 20, wis: 16, cha: 17 },
        savingThrows: { str: false, dex: true, con: false, int: true, wis: true, cha: true },
        skills: { arcana: true, deception: true, insight: true, perception: true },
        challengeRating: 12,
        xpValue: 8400,
        sizeCategory: 'Medium',
        creatureType: 'Fiend (Yugoloth)',
        senses: 'Truesight 120 ft.',
        languages: 'All, Telepathy 120 ft.',
        damageModifiers: {
            resistances: ['cold', 'fire', 'lightning', 'bludgeoning, piercing, and slashing from nonmagical attacks'],
            immunities: ['acid', 'poison']
        },
        monsterTraits: [
            { id: 'magic-resistance', name: 'Magic Resistance', description: 'Lợi thế Saving throw chống phép thuật.' }
        ],
        monsterActions: [
            { id: 'claws', name: 'Claws', type: 'melee', desc: 'Cào cấu bằng móng vuốt nhiễm độc. +7 to hit, 5ft, 2d4+3 slashing + 2d4 poison.', toHit: 7, reach: 5, hitDamage: '2d4+3', damageType: 'slashing' },
            { id: 'spells', name: 'Spellcasting', type: 'special', desc: 'Pháp sư cấp 16 (Int based, DC 17). At will: Detect Magic, Shield, Mage Armor, Magic Missile, Teleport (action). 1/day: Finger of Death, Chain Lightning.' }
        ],
        inventory: [],
        proficiencyBonus: 4
    },

    // 17. Arch-hag
    {
        id: 'arch-hag',
        name: 'Arch-hag (Mụ Phù Thủy Tối Cao)',
        actorType: 'monster',
        size: 1,
        hp: { current: 150, max: 150, temp: 0 },
        armorClass: 17, // Natural
        speed: 30,
        initiative: 2,
        stats: { str: 18, dex: 15, con: 18, int: 18, wis: 16, cha: 18 },
        savingThrows: { str: false, dex: false, con: true, int: true, wis: true, cha: true },
        skills: { arcana: true, deception: true, insight: true, perception: true, stealth: true },
        challengeRating: 10,
        xpValue: 5900,
        sizeCategory: 'Medium',
        creatureType: 'Fey',
        senses: 'Darkvision 120 ft.',
        languages: 'Abyssal, Common, Infernal, Primordial, Sylvan',
        monsterTraits: [
            { id: 'magic-resistance', name: 'Magic Resistance', description: 'Lợi thế Saving throw chống phép thuật.' }
        ],
        monsterActions: [
            { id: 'claws', name: 'Claws', type: 'melee', desc: 'Móng vuốt sắc nhọn đen đúa. +8 to hit, 5ft, 2d8+4 slashing.', toHit: 8, reach: 5, hitDamage: '2d8+4', damageType: 'slashing' },
            { id: 'death-glare', name: 'Death Glare', type: 'special', desc: 'Trừng mắt nhìn kẻ thù. Wis save DC 16. Thất bại: Giảm HP xuống 0 ngay lập tức (nếu đang < 30 HP) hoặc chịu 4d10 psychic damage.' }
        ],
        inventory: [],
        proficiencyBonus: 4
    },

    // 18. Assassin
    {
        id: 'assassin',
        name: 'Assassin (Sát Thủ)',
        actorType: 'monster',
        size: 1,
        hp: { current: 78, max: 78, temp: 0 },
        armorClass: 15, // Studded Leather
        speed: 30,
        initiative: 3,
        stats: { str: 11, dex: 16, con: 14, int: 13, wis: 11, cha: 10 },
        savingThrows: { str: false, dex: true, con: false, int: true, wis: false, cha: false },
        skills: { acrobatics: true, deception: true, perception: true, stealth: true },
        challengeRating: 8,
        xpValue: 3900,
        sizeCategory: 'Medium',
        creatureType: 'Humanoid',
        senses: 'Passive Perception 13',
        languages: 'Thieves\' Cant plus any two languages',
        damageModifiers: {
            resistances: ['poison']
        },
        monsterTraits: [
            { id: 'assassinate', name: 'Assassinate', description: 'Lợi thế tấn công kẻ chưa đi lượt nào (turn 1). Tự động CRIT nếu đánh trúng kẻ bị Surprised.' },
            { id: 'sneak-attack', name: 'Sneak Attack', description: 'Gây thêm 4d6 damage mỗi lượt (nếu có lợi thế hoặc có đồng minh).' },
            { id: 'evasion', name: 'Evasion', description: 'Dex save thành công nhận 0 damage, thất bại nhận một nửa (đối với phép vùng rộng).' }
        ],
        monsterActions: [
            { id: 'multiattack', name: 'Multiattack', type: 'special', desc: 'Thực hiện 2 đòn tấn công bằng Shortsword.' },
            { id: 'shortsword', name: 'Shortsword', type: 'melee', desc: 'Đâm nhanh vào điểm yếu. +6 to hit, 5ft, 1d6+3 piercing + 7d6 poison (Con save DC 15 half).', toHit: 6, reach: 5, hitDamage: '1d6+3', damageType: 'piercing' },
            { id: 'light-crossbow', name: 'Light Crossbow', type: 'ranged', desc: 'Bắn nỏ tẩm độc. +6 to hit, 80/320ft, 1d8+3 piercing + 7d6 poison (Con save DC 15 half).', toHit: 6, hitDamage: '1d8+3', damageType: 'piercing' }
        ],
        inventory: [],
        proficiencyBonus: 3
    },

    // 19. Awakened Shrub
    {
        id: 'awakened-shrub',
        name: 'Awakened Shrub (Bụi Cây Biết Đi)',
        actorType: 'monster',
        size: 0, // Small
        hp: { current: 10, max: 10, temp: 0 },
        armorClass: 9,
        speed: 20,
        initiative: -1,
        stats: { str: 3, dex: 8, con: 11, int: 10, wis: 10, cha: 6 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 0,
        xpValue: 10,
        sizeCategory: 'Small',
        creatureType: 'Plant',
        senses: 'Passive Perception 10',
        languages: 'One language known by its creator',
        damageModifiers: {
            resistances: ['piercing'],
            vulnerabilities: ['fire']
        },
        monsterTraits: [
            { id: 'false-appearance', name: 'False Appearance', description: 'Trông y hệt một bụi cây bình thường khi đứng yên.' }
        ],
        monsterActions: [
            { id: 'rake', name: 'Rake', type: 'melee', desc: 'Cào bằng cành lá. +1 to hit, 5ft, 1d4-1 slashing.', toHit: 1, reach: 5, hitDamage: '1d4-1', damageType: 'slashing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 20. Awakened Tree
    {
        id: 'awakened-tree',
        name: 'Awakened Tree (Cây Cổ Thụ Biết Đi)',
        actorType: 'monster',
        size: 3, // Huge
        hp: { current: 59, max: 59, temp: 0 },
        armorClass: 13, // Natural
        speed: 20,
        initiative: -2,
        stats: { str: 19, dex: 6, con: 15, int: 10, wis: 10, cha: 7 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 2,
        xpValue: 450,
        sizeCategory: 'Huge',
        creatureType: 'Plant',
        senses: 'Passive Perception 10',
        languages: 'One language known by its creator',
        damageModifiers: {
            resistances: ['bludgeoning, piercing'],
            vulnerabilities: ['fire']
        },
        monsterTraits: [
            { id: 'false-appearance', name: 'False Appearance', description: 'Trông y hệt một cái cây bình thường khi đứng yên.' }
        ],
        monsterActions: [
            { id: 'slam', name: 'Slam', type: 'melee', desc: 'Quật cành cây lớn vào mục tiêu. +6 to hit, 10ft, 3d6+4 bludgeoning.', toHit: 6, reach: 10, hitDamage: '3d6+4', damageType: 'bludgeoning' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 21. Axe Beak
    {
        id: 'axe-beak',
        name: 'Axe Beak (Đà Điểu Mỏ Rìu)',
        actorType: 'monster',
        size: 2, // Large
        hp: { current: 19, max: 19, temp: 0 },
        armorClass: 11,
        speed: 50,
        initiative: 1,
        stats: { str: 14, dex: 12, con: 12, int: 2, wis: 10, cha: 5 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 0.25,
        xpValue: 50,
        sizeCategory: 'Large',
        creatureType: 'Beast',
        senses: 'Passive Perception 10',
        languages: '—',
        monsterTraits: [],
        monsterActions: [
            { id: 'beak', name: 'Beak', type: 'melee', desc: 'Bổ cái mỏ sắc bén như rìu xuống. +4 to hit, 5ft, 1d8+2 slashing.', toHit: 4, reach: 5, hitDamage: '1d8+2', damageType: 'slashing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 22. Giant Axe Beak
    {
        id: 'giant-axe-beak',
        name: 'Giant Axe Beak (Đà Điểu Chúa)',
        actorType: 'monster',
        size: 2, // Large
        hp: { current: 45, max: 45, temp: 0 },
        armorClass: 13,
        speed: 50,
        initiative: 2,
        stats: { str: 18, dex: 14, con: 15, int: 3, wis: 12, cha: 6 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: { perception: true },
        challengeRating: 2,
        xpValue: 450,
        sizeCategory: 'Large',
        creatureType: 'Beast',
        senses: 'Passive Perception 13',
        languages: '—',
        monsterTraits: [],
        monsterActions: [
            { id: 'multiattack', name: 'Multiattack', type: 'special', desc: 'Thực hiện 2 đòn tấn công bằng Beak.' },
            { id: 'beak', name: 'Beak', type: 'melee', desc: 'Bổ mạnh. +6 to hit, 5ft, 2d8+4 slashing.', toHit: 6, reach: 5, hitDamage: '2d8+4', damageType: 'slashing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 23. Azer
    {
        id: 'azer',
        name: 'Azer (Người Lùn Lửa)',
        actorType: 'monster',
        size: 1, // Medium
        hp: { current: 39, max: 39, temp: 0 },
        armorClass: 17, // Natural + Shield
        speed: 30,
        initiative: 1,
        stats: { str: 17, dex: 12, con: 15, int: 12, wis: 13, cha: 10 },
        savingThrows: { str: false, dex: false, con: true, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 2,
        xpValue: 450,
        sizeCategory: 'Medium',
        creatureType: 'Elemental',
        senses: 'Passive Perception 11',
        languages: 'Ignan',
        damageModifiers: {
            immunities: ['fire', 'poison']
        },
        monsterTraits: [
            { id: 'heated-body', name: 'Heated Body', description: 'Cơ thể rực lửa. Ai chạm vào hoặc đánh cận chiến trúng Azer sẽ bị 1d10 fire damage.' },
            { id: 'heated-weapons', name: 'Heated Weapons', description: 'Vũ khí kim loại Azer cầm gây thêm sát thương lửa (đã tính vào action).' }
        ],
        monsterActions: [
            { id: 'warhammer', name: 'Warhammer', type: 'melee', desc: 'Vung búa chiến nóng chảy. +5 to hit, 5ft, 1d8+3 bludgeoning + 1d6 fire.', toHit: 5, reach: 5, hitDamage: '1d8+3', damageType: 'bludgeoning' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 24. Azer Pyromancer
    {
        id: 'azer-pyromancer',
        name: 'Azer Pyromancer (Lửa Thần Azer)',
        actorType: 'monster',
        size: 1,
        hp: { current: 75, max: 75, temp: 0 },
        armorClass: 15, // Natural
        speed: 30,
        initiative: 2,
        stats: { str: 14, dex: 15, con: 16, int: 14, wis: 12, cha: 16 },
        savingThrows: { str: false, dex: false, con: true, int: false, wis: false, cha: false },
        skills: { arcana: true },
        challengeRating: 4,
        xpValue: 1100,
        sizeCategory: 'Medium',
        creatureType: 'Elemental',
        senses: 'Darkvision 60 ft.',
        languages: 'Ignan, Common',
        damageModifiers: {
            immunities: ['fire', 'poison']
        },
        monsterTraits: [
            { id: 'heated-body', name: 'Heated Body', description: 'Ai đánh cận chiến trúng sẽ bị 1d10 fire damage.' }
        ],
        monsterActions: [
            { id: 'flame-blast', name: 'Flame Blast', type: 'ranged', desc: 'Bắn tia lửa nén. +5 to hit, 60ft, 2d10+3 fire damage.', toHit: 5, hitDamage: '2d10+3', damageType: 'fire' },
            { id: 'fireball', name: 'Fireball (Recharge 5-6)', type: 'special', desc: 'Ném cầu lửa nổ tung. 20ft radius. Dex save DC 14. 8d6 fire damage.' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 25. Azer Sentinel (Lính Canh Lửa - Variant)
    // Note: Stat block này thường là Azer nhưng được trang bị khiên xịn hơn hoặc HP cao hơn để canh gác.
    {
        id: 'azer-sentinel',
        name: 'Azer Sentinel (Lính Canh Lửa)',
        actorType: 'monster',
        size: 1, // Medium
        hp: { current: 52, max: 52, temp: 0 },
        armorClass: 18, // Plate armor
        speed: 30,
        initiative: 1,
        stats: { str: 18, dex: 12, con: 16, int: 12, wis: 13, cha: 10 },
        savingThrows: { str: false, dex: false, con: true, int: false, wis: false, cha: false },
        skills: { perception: true },
        challengeRating: 3,
        xpValue: 700,
        sizeCategory: 'Medium',
        creatureType: 'Elemental',
        senses: 'Passive Perception 13',
        languages: 'Ignan',
        damageModifiers: {
            immunities: ['fire', 'poison']
        },
        monsterTraits: [
            { id: 'heated-body', name: 'Heated Body', description: 'Cơ thể rực lửa. Ai chạm vào hoặc đánh cận chiến trúng Azer sẽ bị 1d10 fire damage.' },
            { id: 'vigilant', name: 'Vigilant', description: 'Không thể bị Surprised khi đang canh gác.' }
        ],
        monsterActions: [
            { id: 'war-pick', name: 'War Pick', type: 'melee', desc: 'Bổ rìu chiến vào kẻ thù. +6 to hit, 5ft, 1d8+4 piercing + 1d6 fire.', toHit: 6, reach: 5, hitDamage: '1d8+4', damageType: 'piercing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 26. Baboon
    {
        id: 'baboon',
        name: 'Baboon (Khỉ Đầu Chó)',
        actorType: 'monster',
        size: 0, // Small
        hp: { current: 3, max: 3, temp: 0 },
        armorClass: 12,
        speed: 30, // Climb 30
        initiative: 2,
        stats: { str: 8, dex: 14, con: 11, int: 4, wis: 12, cha: 6 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 0,
        xpValue: 10,
        sizeCategory: 'Small',
        creatureType: 'Beast',
        senses: 'Passive Perception 11',
        languages: '—',
        monsterTraits: [
            { id: 'pack-tactics', name: 'Pack Tactics', description: 'Lợi thế tấn công nếu có đồng minh ở cạnh mục tiêu.' }
        ],
        monsterActions: [
            { id: 'bite', name: 'Bite', type: 'melee', desc: 'Cắn nhanh. +1 to hit, 5ft, 1d4-1 piercing.', toHit: 1, reach: 5, hitDamage: '1d4-1', damageType: 'piercing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 27. Badger
    {
        id: 'badger',
        name: 'Badger (Lửng Mật)',
        actorType: 'monster',
        size: 0, // Tiny
        hp: { current: 3, max: 3, temp: 0 },
        armorClass: 10,
        speed: 20, // Burrow 5
        initiative: 0,
        stats: { str: 4, dex: 11, con: 12, int: 2, wis: 12, cha: 5 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 0,
        xpValue: 10,
        sizeCategory: 'Tiny',
        creatureType: 'Beast',
        senses: 'Darkvision 30 ft., Keen Smell',
        languages: '—',
        monsterTraits: [
            { id: 'keen-smell', name: 'Keen Smell', description: 'Lợi thế Perception (khứu giác).' }
        ],
        monsterActions: [
            { id: 'bite', name: 'Bite', type: 'melee', desc: 'Cắn vào chân. +2 to hit, 5ft, 1 piercing.', toHit: 2, reach: 5, hitDamage: '1', damageType: 'piercing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 28. Balor
    {
        id: 'balor',
        name: 'Balor (Chúa Quỷ Balor)',
        actorType: 'monster',
        size: 3, // Huge
        hp: { current: 262, max: 262, temp: 0 },
        armorClass: 19, // Natural
        speed: 40, // Fly 80
        initiative: 2,
        stats: { str: 26, dex: 15, con: 22, int: 20, wis: 16, cha: 22 },
        savingThrows: { str: true, dex: false, con: true, int: false, wis: true, cha: true },
        skills: {},
        challengeRating: 19,
        xpValue: 22000,
        sizeCategory: 'Huge',
        creatureType: 'Fiend (Demon)',
        senses: 'Truesight 120 ft.',
        languages: 'Abyssal, Telepathy 120 ft.',
        damageModifiers: {
            resistances: ['cold', 'lightning', 'bludgeoning, piercing, and slashing from nonmagical attacks'],
            immunities: ['fire', 'poison']
        },
        monsterTraits: [
            { id: 'death-throes', name: 'Death Throes', description: 'Khi chết, nổ tung gây 20d6 fire damage (Dex save DC 20) cho tất cả sinh vật trong 30ft.' },
            { id: 'fire-aura', name: 'Fire Aura', description: 'Đầu lượt, sinh vật đứng cạnh 5ft chịu 3d6 fire damage. Đánh cận chiến trúng Balor cũng chịu 3d6 fire.' },
            { id: 'magic-resistance', name: 'Magic Resistance', description: 'Lợi thế Saving throw chống phép thuật.' }
        ],
        monsterActions: [
            { id: 'multiattack', name: 'Multiattack', type: 'special', desc: 'Tấn công 2 lần: 1 Longsword + 1 Whip.' },
            { id: 'longsword', name: 'Longsword', type: 'melee', desc: 'Chém kiếm sấm sét. +14 to hit, 10ft, 3d8+8 slashing + 3d8 lightning. Critical hit x3 damage.', toHit: 14, reach: 10, hitDamage: '3d8+8', damageType: 'slashing' },
            { id: 'whip', name: 'Whip', type: 'melee', desc: 'Quất roi lửa. +14 to hit, 30ft, 1d6+8 slashing + 1d6 fire. Mục tiêu bị kéo về phía Balor 25ft.', toHit: 14, reach: 30, hitDamage: '1d6+8', damageType: 'slashing' },
            { id: 'teleport', name: 'Teleport', type: 'special', desc: 'Dịch chuyển tức thời tối đa 120ft (kèm đồ đạc).' }
        ],
        inventory: [],
        proficiencyBonus: 6
    },

    // 29. Bandits (Category Header - Đại diện cho nhóm cướp)
    // Tôi sẽ tạo một "Bandit Gang" swarm để đại diện cho category này nếu cần,
    // nhưng tốt nhất là để riêng từng con bên dưới. Ở đây tôi dùng stat cho một nhóm cướp nhỏ (Bandit Squad).
    {
        id: 'bandit-squad',
        name: 'Bandit Squad (Nhóm Cướp Cạn)',
        actorType: 'monster',
        size: 2, // Large Swarm
        hp: { current: 44, max: 44, temp: 0 }, // 4 con bandit gộp lại
        armorClass: 12,
        speed: 30,
        initiative: 1,
        stats: { str: 11, dex: 12, con: 12, int: 10, wis: 10, cha: 10 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 0.5,
        xpValue: 100,
        sizeCategory: 'Large',
        creatureType: 'Humanoid (Swarm)',
        senses: 'Passive Perception 10',
        languages: 'Common',
        monsterTraits: [
            { id: 'swarm', name: 'Swarm Tactics', description: 'Được lợi thế khi tấn công nếu còn trên nửa máu. Kháng sát thương vật lý.' }
        ],
        monsterActions: [
            { id: 'mob-attack', name: 'Mob Attack', type: 'melee', desc: 'Cả nhóm cùng lao vào chém. +3 to hit, 5ft, 2d6+2 slashing (hoặc 1d6+1 nếu còn ít máu).', toHit: 3, reach: 5, hitDamage: '2d6+2', damageType: 'slashing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 30. Bandit (Tướng cướp thường)
    {
        id: 'bandit',
        name: 'Bandit (Tướng Cướp)',
        actorType: 'monster',
        size: 1, // Medium
        hp: { current: 11, max: 11, temp: 0 },
        armorClass: 12, // Leather Armor
        speed: 30,
        initiative: 1,
        stats: { str: 11, dex: 12, con: 12, int: 10, wis: 10, cha: 10 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 0.125,
        xpValue: 25,
        sizeCategory: 'Medium',
        creatureType: 'Humanoid',
        senses: 'Passive Perception 10',
        languages: 'Any one language (usually Common)',
        monsterTraits: [],
        monsterActions: [
            { id: 'scimitar', name: 'Scimitar', type: 'melee', desc: 'Chém dao quắm. +3 to hit, 5ft, 1d6+1 slashing.', toHit: 3, reach: 5, hitDamage: '1d6+1', damageType: 'slashing' },
            { id: 'light-crossbow', name: 'Light Crossbow', type: 'ranged', desc: 'Bắn nỏ. +3 to hit, 80/320ft, 1d8+1 piercing.', toHit: 3, hitDamage: '1d8+1', damageType: 'piercing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 31. Bandit Captain
    {
        id: 'bandit-captain',
        name: 'Bandit Captain (Thủ Lĩnh Cướp)',
        actorType: 'monster',
        size: 1,
        hp: { current: 65, max: 65, temp: 0 },
        armorClass: 15, // Studded Leather
        speed: 30,
        initiative: 3,
        stats: { str: 15, dex: 16, con: 14, int: 14, wis: 11, cha: 14 },
        savingThrows: { str: true, dex: true, con: false, int: false, wis: true, cha: false },
        skills: { athletics: true, deception: true },
        challengeRating: 2,
        xpValue: 450,
        sizeCategory: 'Medium',
        creatureType: 'Humanoid',
        senses: 'Passive Perception 10',
        languages: 'Any two languages',
        monsterTraits: [
            { id: 'parry', name: 'Parry', description: 'Reaction: Cộng 2 AC khi bị đánh cận chiến (phải đang cầm vũ khí).' }
        ],
        monsterActions: [
            { id: 'multiattack', name: 'Multiattack', type: 'special', desc: 'Tấn công 3 lần: 2 Scimitar + 1 Dagger; hoặc 2 lần bằng Ranged Weapon.' },
            { id: 'scimitar', name: 'Scimitar', type: 'melee', desc: 'Chém song đao. +5 to hit, 5ft, 1d6+3 slashing.', toHit: 5, reach: 5, hitDamage: '1d6+3', damageType: 'slashing' },
            { id: 'dagger', name: 'Dagger', type: 'melee', desc: 'Đâm dao găm tay trái. +5 to hit, 5ft, 1d4+3 piercing.', toHit: 5, reach: 5, hitDamage: '1d4+3', damageType: 'piercing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 32. Bandit Deceiver (Cướp Lừa Đảo - MM 2024 New)
    {
        id: 'bandit-deceiver',
        name: 'Bandit Deceiver (Kẻ Lừa Đảo)',
        actorType: 'monster',
        size: 1,
        hp: { current: 27, max: 27, temp: 0 },
        armorClass: 12,
        speed: 30,
        initiative: 2,
        stats: { str: 10, dex: 15, con: 10, int: 14, wis: 12, cha: 16 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: true }, // Cha save
        skills: { deception: true, persuasion: true, sleight_of_hand: true }, // +5/+5/+4
        challengeRating: 0.5, // Giả định CR thấp
        xpValue: 100,
        sizeCategory: 'Medium',
        creatureType: 'Humanoid',
        senses: 'Passive Perception 11',
        languages: 'Common, Thieves\' Cant',
        monsterTraits: [
            { id: 'cunning-action', name: 'Cunning Action', description: 'Có thể Dash, Disengage, hoặc Hide bằng Bonus Action.' },
            { id: 'master-of-disguise', name: 'Master of Disguise', description: 'Lợi thế khi check Deception để cải trang.' }
        ],
        monsterActions: [
            { id: 'dagger', name: 'Poisoned Dagger', type: 'melee', desc: 'Đâm dao tẩm độc. +4 to hit, 5ft, 1d4+2 piercing + 1d4 poison.', toHit: 4, reach: 5, hitDamage: '1d4+2', damageType: 'piercing' },
            { id: 'distract', name: 'Distract', type: 'special', desc: 'Đánh lạc hướng mục tiêu (Action). Mục tiêu bị Disadvantage ở đòn đánh tiếp theo.' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 33. Bandit Crime Lord (Trùm Tội Phạm - MM 2024 New)
    // Đây là phiên bản cao cấp hơn Captain, thường CR 4-5
    {
        id: 'bandit-crime-lord',
        name: 'Bandit Crime Lord (Bố Già)',
        actorType: 'monster',
        size: 1,
        hp: { current: 97, max: 97, temp: 0 },
        armorClass: 16, // Breastplate
        speed: 30,
        initiative: 2,
        stats: { str: 16, dex: 14, con: 16, int: 14, wis: 12, cha: 16 },
        savingThrows: { str: false, dex: true, con: false, int: true, wis: false, cha: true },
        skills: { deception: true, insight: true, intimidation: true, persuasion: true },
        challengeRating: 4,
        xpValue: 1100,
        sizeCategory: 'Medium',
        creatureType: 'Humanoid',
        senses: 'Passive Perception 11',
        languages: 'Common, Thieves\' Cant + 2 others',
        monsterTraits: [
            { id: 'legendary-actions', name: 'Tactical Command', description: 'Có thể ra lệnh cho đồng minh tấn công bằng Reaction.' },
            { id: 'sneak-attack', name: 'Sneak Attack', description: 'Gây thêm 3d6 damage mỗi lượt nếu có lợi thế.' }
        ],
        monsterActions: [
            { id: 'multiattack', name: 'Multiattack', type: 'special', desc: 'Tấn công 2 lần bằng Rapier.' },
            { id: 'rapier', name: 'Rapier', type: 'melee', desc: 'Đâm kiếm liễu. +5 to hit, 5ft, 1d8+3 piercing.', toHit: 5, reach: 5, hitDamage: '1d8+3', damageType: 'piercing' },
            { id: 'hand-crossbow', name: 'Hand Crossbow', type: 'ranged', desc: 'Bắn nỏ tay. +4 to hit, 30/120ft, 1d6+2 piercing.', toHit: 4, hitDamage: '1d6+2', damageType: 'piercing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 34. Banshee
    {
        id: 'banshee',
        name: 'Banshee (Nữ Thần Báo Tử)',
        actorType: 'monster',
        size: 1, // Medium
        hp: { current: 58, max: 58, temp: 0 },
        armorClass: 12,
        speed: 0, // Fly 40 (hover)
        initiative: 2,
        stats: { str: 1, dex: 14, con: 10, int: 12, wis: 11, cha: 17 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: true, cha: true },
        skills: { perception: true },
        challengeRating: 4,
        xpValue: 1100,
        sizeCategory: 'Medium',
        creatureType: 'Undead',
        senses: 'Darkvision 60 ft.',
        languages: 'Common, Elvish',
        damageModifiers: {
            resistances: ['acid', 'fire', 'lightning', 'thunder', 'bludgeoning, piercing, and slashing from nonmagical attacks'],
            immunities: ['cold', 'necrotic', 'poison']
        },
        monsterTraits: [
            { id: 'incorporeal-movement', name: 'Incorporeal Movement', description: 'Đi xuyên tường/vật thể. Nhận 1d10 force damage nếu kết thúc lượt bên trong vật thể.' },
            { id: 'detect-life', name: 'Detect Life', description: 'Cảm nhận sinh vật sống trong 5 dặm.' }
        ],
        monsterActions: [
            { id: 'corrupting-touch', name: 'Corrupting Touch', type: 'melee', desc: 'Chạm tay hoại tử. +4 to hit, 5ft, 3d6+3 necrotic damage.', toHit: 4, reach: 5, hitDamage: '3d6+3', damageType: 'necrotic' },
            { id: 'horrifying-visage', name: 'Horrifying Visage', type: 'special', desc: 'Hiện nguyên hình đáng sợ (60ft). Wis save DC 13. Thất bại: Frightened 1 phút. Nếu save trượt >= 5 điểm, mục tiêu già đi 1d4x10 tuổi.' },
            { id: 'wail', name: 'Wail (1/Day)', type: 'special', desc: 'Tiếng thét tử thần (chỉ dùng ban đêm). 30ft, Con save DC 13. Thất bại: Giảm HP xuống 0 ngay lập tức. Thành công: 3d6 psychic damage.' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 35. Barbed Devil
    {
        id: 'barbed-devil',
        name: 'Barbed Devil (Quỷ Gai - Hamatula)',
        actorType: 'monster',
        size: 1, // Medium
        hp: { current: 110, max: 110, temp: 0 },
        armorClass: 15, // Natural
        speed: 30,
        initiative: 3,
        stats: { str: 16, dex: 17, con: 18, int: 12, wis: 14, cha: 14 },
        savingThrows: { str: true, dex: false, con: true, int: false, wis: true, cha: true },
        skills: { deception: true, insight: true, perception: true },
        challengeRating: 5,
        xpValue: 1800,
        sizeCategory: 'Medium',
        creatureType: 'Fiend (Devil)',
        senses: 'Darkvision 120 ft., Passive Perception 18',
        languages: 'Infernal, Telepathy 120 ft.',
        damageModifiers: {
            resistances: ['cold', 'bludgeoning, piercing, and slashing from nonmagical attacks that aren\'t silvered'],
            immunities: ['fire', 'poison']
        },
        monsterTraits: [
            { id: 'barbed-hide', name: 'Barbed Hide', description: 'Đầu mỗi lượt, gây 1d10 piercing cho kẻ địch đang Grapple nó.' },
            { id: 'devil-sight', name: 'Devil\'s Sight', description: 'Nhìn xuyên bóng tối ma thuật.' },
            { id: 'magic-resistance', name: 'Magic Resistance', description: 'Lợi thế Saving throw chống phép thuật.' }
        ],
        monsterActions: [
            { id: 'multiattack', name: 'Multiattack', type: 'special', desc: 'Tấn công 3 lần: 1 Tail + 2 Claws.' },
            { id: 'claw', name: 'Claw', type: 'melee', desc: 'Cào cấu. +6 to hit, 5ft, 1d6+3 piercing.', toHit: 6, reach: 5, hitDamage: '1d6+3', damageType: 'piercing' },
            { id: 'tail', name: 'Tail', type: 'melee', desc: 'Quất đuôi gai. +6 to hit, 5ft, 2d6+3 piercing.', toHit: 6, reach: 5, hitDamage: '2d6+3', damageType: 'piercing' },
            { id: 'hurl-flame', name: 'Hurl Flame', type: 'ranged', desc: 'Ném lửa. +5 to hit, 150ft, 3d6 fire damage.', toHit: 5, hitDamage: '3d6', damageType: 'fire' }
        ],
        inventory: [],
        proficiencyBonus: 3
    },

    // 36. Barlgura
    {
        id: 'barlgura',
        name: 'Barlgura (Quỷ Khỉ Đột)',
        actorType: 'monster',
        size: 2, // Large
        hp: { current: 68, max: 68, temp: 0 },
        armorClass: 15, // Natural
        speed: 40, // Climb 40
        initiative: 2,
        stats: { str: 18, dex: 15, con: 16, int: 7, wis: 14, cha: 9 },
        savingThrows: { str: false, dex: true, con: true, int: false, wis: false, cha: false },
        skills: { perception: true, stealth: true },
        challengeRating: 5,
        xpValue: 1800,
        sizeCategory: 'Large',
        creatureType: 'Fiend (Demon)',
        senses: 'Blindsight 30 ft., Darkvision 120 ft.',
        languages: 'Abyssal, Telepathy 120 ft.',
        damageModifiers: {
            resistances: ['cold', 'fire', 'lightning'],
            immunities: ['poison']
        },
        monsterTraits: [
            { id: 'reckless', name: 'Reckless', description: 'Đầu lượt có thể chọn đánh Advantage, nhưng bị địch đánh Advantage lại đến lượt sau.' },
            { id: 'running-leap', name: 'Running Leap', description: 'Nhảy xa 40ft, nhảy cao 20ft nếu chạy đà 10ft.' }
        ],
        monsterActions: [
            { id: 'multiattack', name: 'Multiattack', type: 'special', desc: 'Tấn công 3 lần: 1 Bite + 2 Fists.' },
            { id: 'bite', name: 'Bite', type: 'melee', desc: 'Cắn xé. +7 to hit, 5ft, 2d6+4 piercing.', toHit: 7, reach: 5, hitDamage: '2d6+4', damageType: 'piercing' },
            { id: 'fist', name: 'Fist', type: 'melee', desc: 'Đấm mạnh. +7 to hit, 5ft, 1d10+4 bludgeoning.', toHit: 7, reach: 5, hitDamage: '1d10+4', damageType: 'bludgeoning' },
            { id: 'spells', name: 'Innate Spellcasting', type: 'special', desc: 'At will: Disguise Self, Invisibility (self). 1/day: Entangle, Phantasmal Force. 2/day: Dispel Magic.' }
        ],
        inventory: [],
        proficiencyBonus: 3
    },

    // 37. Basilisk
    {
        id: 'basilisk',
        name: 'Basilisk (Tử Xà 8 Chân)',
        actorType: 'monster',
        size: 1, // Medium
        hp: { current: 52, max: 52, temp: 0 },
        armorClass: 15, // Natural
        speed: 20,
        initiative: -1,
        stats: { str: 16, dex: 8, con: 15, int: 2, wis: 8, cha: 7 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 3,
        xpValue: 700,
        sizeCategory: 'Medium',
        creatureType: 'Monstrosity',
        senses: 'Darkvision 60 ft.',
        languages: '—',
        monsterTraits: [
            { id: 'petrifying-gaze', name: 'Petrifying Gaze', description: 'Ai nhìn vào mắt Basilisk (trong 30ft) phải Con save DC 12. Thất bại: Bị hóa đá dần (Restrained). Thất bại lần 2: Petrified vĩnh viễn.' }
        ],
        monsterActions: [
            { id: 'bite', name: 'Bite', type: 'melee', desc: 'Cắn kèm độc. +5 to hit, 5ft, 2d6+3 piercing + 2d6 poison.', toHit: 5, reach: 5, hitDamage: '2d6+3', damageType: 'piercing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 38. Bat
    {
        id: 'bat',
        name: 'Bat (Dơi)',
        actorType: 'monster',
        size: 0, // Tiny
        hp: { current: 1, max: 1, temp: 0 },
        armorClass: 12,
        speed: 5, // Fly 30
        initiative: 2,
        stats: { str: 2, dex: 15, con: 8, int: 2, wis: 12, cha: 4 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: {},
        challengeRating: 0,
        xpValue: 10,
        sizeCategory: 'Tiny',
        creatureType: 'Beast',
        senses: 'Blindsight 60 ft.',
        languages: '—',
        monsterTraits: [
            { id: 'echolocation', name: 'Echolocation', description: 'Mất Blindsight nếu bị điếc (Deafened).' },
            { id: 'keen-hearing', name: 'Keen Hearing', description: 'Lợi thế Perception (thính giác).' }
        ],
        monsterActions: [
            { id: 'bite', name: 'Bite', type: 'melee', desc: 'Cắn nhẹ. +0 to hit, 5ft, 1 piercing.', toHit: 0, reach: 5, hitDamage: '1', damageType: 'piercing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 39. Bearded Devil
    {
        id: 'bearded-devil',
        name: 'Bearded Devil (Quỷ Râu - Barbazu)',
        actorType: 'monster',
        size: 1, // Medium
        hp: { current: 52, max: 52, temp: 0 },
        armorClass: 13, // Natural
        speed: 30,
        initiative: 2,
        stats: { str: 16, dex: 15, con: 15, int: 9, wis: 11, cha: 11 },
        savingThrows: { str: true, dex: false, con: true, int: false, wis: true, cha: false },
        skills: {},
        challengeRating: 3,
        xpValue: 700,
        sizeCategory: 'Medium',
        creatureType: 'Fiend (Devil)',
        senses: 'Darkvision 120 ft.',
        languages: 'Infernal, Telepathy 120 ft.',
        damageModifiers: {
            resistances: ['cold', 'bludgeoning, piercing, and slashing from nonmagical attacks that aren\'t silvered'],
            immunities: ['fire', 'poison']
        },
        monsterTraits: [
            { id: 'devil-sight', name: 'Devil\'s Sight', description: 'Nhìn xuyên bóng tối ma thuật.' },
            { id: 'magic-resistance', name: 'Magic Resistance', description: 'Lợi thế Saving throw chống phép thuật.' },
            { id: 'steadfast', name: 'Steadfast', description: 'Không thể bị Frightened nếu nhìn thấy đồng minh.' }
        ],
        monsterActions: [
            { id: 'multiattack', name: 'Multiattack', type: 'special', desc: 'Tấn công 2 lần: 1 Beard + 1 Glaive.' },
            { id: 'beard', name: 'Beard', type: 'melee', desc: 'Húc bộ râu gai độc vào mặt. +5 to hit, 5ft, 1d8+2 piercing. Con save DC 12 hoặc bị Poisoned (không hồi máu được).', toHit: 5, reach: 5, hitDamage: '1d8+2', damageType: 'piercing' },
            { id: 'glaive', name: 'Glaive', type: 'melee', desc: 'Chém đại đao. +5 to hit, 10ft, 1d10+3 slashing. Nếu trúng 2 lần liên tiếp, gây vết thương chảy máu (mất máu mỗi lượt).', toHit: 5, reach: 10, hitDamage: '1d10+3', damageType: 'slashing' }
        ],
        inventory: [],
        proficiencyBonus: 2
    },

    // 40. Behir
    {
        id: 'behir',
        name: 'Behir (Rồng Đất Sấm Sét)',
        actorType: 'monster',
        size: 3, // Huge
        hp: { current: 168, max: 168, temp: 0 },
        armorClass: 17, // Natural
        speed: 50, // Climb 40
        initiative: 3,
        stats: { str: 23, dex: 16, con: 18, int: 7, wis: 14, cha: 12 },
        savingThrows: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
        skills: { perception: true, stealth: true },
        challengeRating: 11,
        xpValue: 7200,
        sizeCategory: 'Huge',
        creatureType: 'Monstrosity',
        senses: 'Darkvision 90 ft.',
        languages: 'Draconic',
        damageModifiers: {
            immunities: ['lightning']
        },
        monsterTraits: [],
        monsterActions: [
            { id: 'multiattack', name: 'Multiattack', type: 'special', desc: 'Tấn công 2 lần: 1 Bite + 1 Constrict.' },
            { id: 'bite', name: 'Bite', type: 'melee', desc: 'Cắn mạnh. +10 to hit, 10ft, 3d10+6 piercing.', toHit: 10, reach: 10, hitDamage: '3d10+6', damageType: 'piercing' },
            { id: 'constrict', name: 'Constrict', type: 'melee', desc: 'Siết chặt. +10 to hit, 5ft, 2d10+6 bludgeoning + Grappled (DC 16). Kẻ địch bị Restrained.', toHit: 10, reach: 5, hitDamage: '2d10+6', damageType: 'bludgeoning' },
            { id: 'lightning-breath', name: 'Lightning Breath (Recharge 5-6)', type: 'special', desc: 'Khạc tia sét (đường thẳng 20ft). Dex save DC 16. 12d10 lightning damage (nửa nếu save thành công).' },
            { id: 'swallow', name: 'Swallow', type: 'special', desc: 'Nuốt chửng kẻ địch Medium/Small đang bị Grappled. Kẻ bị nuốt chịu 6d6 acid mỗi lượt.' }
        ],
        inventory: [],
        proficiencyBonus: 4
    },


]