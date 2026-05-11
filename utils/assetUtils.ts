/**
 * Asset Utilities - Convention-based Token Auto-Loader
 * Mirrors VFX system for automatic token image mapping
 */

// Auto-load token images from multiple folders separately (Vite glob doesn't handle braces well)
const tokensFolder = import.meta.glob('../assets/tokens/*.{png,jpg,webp,jpeg,gif,svg,PNG,JPG,JPEG}', {
    eager: true, query: '?url', import: 'default'
}) as Record<string, string>;

const monsterFolder = import.meta.glob('../assets/Monster/*.{png,jpg,webp,jpeg,gif,svg,PNG,JPG,JPEG}', {
    eager: true, query: '?url', import: 'default'
}) as Record<string, string>;

const monstersFolder = import.meta.glob('../assets/monsters/*.{png,jpg,webp,jpeg,gif,svg,PNG,JPG,JPEG}', {
    eager: true, query: '?url', import: 'default'
}) as Record<string, string>;

// Merge all token modules
const tokenModules = { ...tokensFolder, ...monsterFolder, ...monstersFolder };

// Build Token map: filename (without extension) -> URL
const buildTokenMap = (): Record<string, string> => {
    const map: Record<string, string> = {};
    for (const path in tokenModules) {
        // Extract filename without extension (case-insensitive)
        const filename = path.split('/').pop()?.replace(/\.(png|jpg|webp|jpeg|gif|svg)$/i, '') || '';
        if (filename) {
            map[filename.toLowerCase()] = tokenModules[path];
        }
    }
    return map;
};

const AUTO_TOKEN_MAP = buildTokenMap();
console.log('[Token Auto-Loader] Loaded token images:', Object.keys(AUTO_TOKEN_MAP));

/**
 * Normalize monster/character name to snake_case filename
 * Same logic as VFX system
 */
export const normalizeToFilename = (name: string): string => {
    return name
        .toLowerCase()
        .replace(/\s*\(.*?\)\s*/g, '')      // Remove parenthetical content like "(Yêu Tinh)"
        .replace(/['']/g, '')                // Remove apostrophes
        .replace(/[^a-z0-9\s]/g, '')         // Remove special characters
        .trim()
        .replace(/\s+/g, '_');               // Replace spaces with underscores
};

/**
 * Get token image URL for a monster/character
 * @param name Monster or character name (e.g., "Goblin (Yêu Tinh)" or "Ancient Red Dragon")
 * @param fallback Optional fallback URL if not found
 * @returns URL to token image or fallback
 */
export const getMonsterTokenUrl = (name: string, fallback: string = '/tokens/default.png'): string => {
    const normalized = normalizeToFilename(name);
    const url = AUTO_TOKEN_MAP[normalized];

    if (url) {
        console.log(`[Token Mapper] Matched "${name}" -> "${normalized}" -> ${url}`);
        return url;
    }

    console.warn(`[Token Mapper] No match for "${name}" (normalized: "${normalized}"). Using fallback.`);
    return fallback;
};

/**
 * Get available token filenames (for debugging or UI autocomplete)
 */
export const getAvailableTokens = (): string[] => {
    return Object.keys(AUTO_TOKEN_MAP);
};

// ========== MONSTER VARIANT LOADER ==========

/**
 * Load all monster variant images from subfolder
 * Example: assets/Monster/goblin/goblin_01.jpg, goblin_02.jpg
 */
const monsterVariantFolders = import.meta.glob('../assets/Monster/**/*.{png,jpg,webp,jpeg,gif,svg,PNG,JPG,JPEG}', {
    eager: true, query: '?url', import: 'default'
}) as Record<string, string>;

/**
 * Get all variant images for a specific monster ID
 * @param monsterId Monster ID from bestiary (e.g., "goblin", "ancient-red-dragon")
 * @returns Array of variant images with name and URL
 */
export const getMonsterVariants = (monsterId: string): Array<{ name: string; url: string }> => {
    const variants: Array<{ name: string; url: string }> = [];
    // Normalize monster ID for comparison (hyphens and underscores treated the same)
    const normalizedId = monsterId.toLowerCase().replace(/[-_]/g, '');

    // Search for files in Monster/<id>/ subfolder
    for (const path in monsterVariantFolders) {
        // Match pattern: ../assets/Monster/<id>/<filename>.ext
        const match = path.match(/Monster\/([^/]+)\/([^/]+)\.(png|jpg|webp|jpeg|gif|svg)$/i);
        if (match) {
            const [, folderId, filename] = match;
            // Normalize folder ID the same way (remove hyphens and underscores)
            const normalizedFolderId = folderId.toLowerCase().replace(/[-_]/g, '');

            if (normalizedFolderId === normalizedId) {
                variants.push({
                    name: filename,
                    url: monsterVariantFolders[path]
                });
            }
        }
    }

    console.log(`[Monster Variants] Found ${variants.length} variants for "${monsterId}" (normalized: "${normalizedId}")`);
    return variants;
};

// ========== PLAYER CHARACTER VARIANT LOADER ==========

/**
 * Load all player character variant images from subfolder
 * Example: assets/Player Character/Human-bard/token_01.png, token_02.png
 */
const playerCharacterFolders = import.meta.glob('../assets/Player Character/**/*.{png,jpg,webp,jpeg,gif,svg,PNG,JPG,JPEG}', {
    eager: true, query: '?url', import: 'default'
}) as Record<string, string>;

/**
 * Get all token variants for a race-class combination
 * @param race Race ID (e.g., "human", "elf", "dwarf")
 * @param classId Class ID (e.g., "bard", "wizard", "fighter")
 * @returns Array of variant images with name and URL
 */
export const getPlayerCharacterVariants = (race: string, classId: string): Array<{ name: string; url: string }> => {
    const variants: Array<{ name: string; url: string }> = [];

    // Build folder name: "Race-Class" (e.g., "Human-bard")
    // Capitalize first letter of race, lowercase class
    const raceCap = race.charAt(0).toUpperCase() + race.slice(1).toLowerCase();
    const folderName = `${raceCap}-${classId.toLowerCase()}`;
    const normalizedFolder = folderName.toLowerCase().replace(/[-_]/g, '');

    for (const path in playerCharacterFolders) {
        // Match: ../assets/Player Character/<folder>/<filename>.ext
        const match = path.match(/Player Character\/([^/]+)\/([^/]+)\.(png|jpg|webp|jpeg|gif|svg)$/i);
        if (match) {
            const [, folder, filename] = match;
            const normalizedPathFolder = folder.toLowerCase().replace(/[-_]/g, '');

            if (normalizedPathFolder === normalizedFolder) {
                variants.push({
                    name: filename,
                    url: playerCharacterFolders[path]
                });
            }
        }
    }

    console.log(`[PC Variants] Found ${variants.length} variants for "${race}-${classId}" (folder: "${folderName}")`);
    return variants;
};

/**
 * Load assets by category (for map backgrounds, etc.)
 */
export const loadAssetsByCategory = async (category: 'maps' | 'tokens' | 'vfx'): Promise<Array<{ name: string; url: string }>> => {
    const assets: Array<{ name: string; url: string }> = [];

    if (category === 'maps') {
        // Load all map backgrounds
        const mapModules = import.meta.glob('../assets/maps/*.{png,jpg,webp,jpeg}', {
            eager: true, query: '?url', import: 'default'
        }) as Record<string, string>;

        for (const path in mapModules) {
            const filename = path.split('/').pop()?.replace(/\.(png|jpg|webp|jpeg)$/i, '') || '';
            if (filename) {
                assets.push({
                    name: filename,
                    url: mapModules[path]
                });
            }
        }
    }

    return assets;
};

// ========== AUDIO AUTO-LOADER ==========

/**
 * Auto-load audio files from assets folders
 */
const musicFolder = import.meta.glob('../assets/Music/*.{mp3,wav,ogg,MP3,WAV,OGG}', {
    eager: true, query: '?url', import: 'default'
}) as Record<string, string>;

const ambienceFolder = import.meta.glob('../assets/Ambience/*.{mp3,wav,ogg,MP3,WAV,OGG}', {
    eager: true, query: '?url', import: 'default'
}) as Record<string, string>;

const sfxFolder = import.meta.glob('../assets/SFX/*.{mp3,wav,ogg,MP3,WAV,OGG}', {
    eager: true, query: '?url', import: 'default'
}) as Record<string, string>;

/**
 * Build audio list from glob imports
 */
const buildAudioList = (modules: Record<string, string>, category: string): Array<{ name: string; url: string; category: string }> => {
    const list: Array<{ name: string; url: string; category: string }> = [];
    for (const path in modules) {
        const filename = path.split('/').pop()?.replace(/\.(mp3|wav|ogg)$/i, '') || '';
        if (filename) {
            list.push({
                name: filename,
                url: modules[path],
                category
            });
        }
    }
    return list;
};

export const MUSIC_LIBRARY = buildAudioList(musicFolder, 'music');
export const AMBIENCE_LIBRARY = buildAudioList(ambienceFolder, 'ambience');
export const SFX_LIBRARY = buildAudioList(sfxFolder, 'sfx');

console.log('[Audio Auto-Loader] Loaded Music:', MUSIC_LIBRARY.length);
console.log('[Audio Auto-Loader] Loaded Ambience:', AMBIENCE_LIBRARY.length);
console.log('[Audio Auto-Loader] Loaded SFX:', SFX_LIBRARY.length);

/**
 * Get audio library by channel type
 */
export const getAudioLibrary = (channelId: string): Array<{ name: string; url: string; category: string }> => {
    switch (channelId) {
        case 'music': return MUSIC_LIBRARY;
        case 'ambience': return AMBIENCE_LIBRARY;
        case 'sfx': return SFX_LIBRARY;
        default: return [];
    }
};
