/**
 * Combat Resolver Utility
 * 
 * Handles all D&D 5e combat resolution logic:
 * - Range validation
 * - Movement budget validation
 * - Attack roll vs AC
 * - Saving throws
 * - Damage calculation with resistance/vulnerability
 * - Condition application
 */

import { Token, Ability, DamageModifiers, CombatSession } from '../types';
import { CombatAction, parseRange, getEdgeDistance, getMod, RollResult } from './rpgSystem';

// ========== INTERFACES ==========

export interface CombatValidation {
    valid: boolean;
    reason?: string;
    distance?: number;
    maxRange?: number;
}

export interface MovementValidation {
    valid: boolean;
    reason?: string;
    movementUsed: number;
    movementRemaining: number;
    totalSpeed: number;
}

export interface SavingThrowResult {
    roll: number;
    modifier: number;
    total: number;
    dc: number;
    passed: boolean;
    ability: Ability;
}

export interface DamageCalculation {
    baseDamage: number;
    damageType: string;
    modifier: 'normal' | 'resistance' | 'vulnerability' | 'immunity';
    finalDamage: number;
    isCrit: boolean;
}

export type HitResult = 'hit' | 'miss' | 'crit' | 'crit-fail';

// ========== VALIDATION FUNCTIONS ==========

/**
 * Validate if target is within range for an action
 */
export const validateActionRange = (
    attacker: Token,
    target: Token,
    action: CombatAction
): CombatValidation => {
    const maxRange = parseRange(action.range);

    // Self-targeting actions always valid
    if (action.range.toLowerCase().includes('self')) {
        return { valid: true, distance: 0, maxRange: 0 };
    }

    const distance = getEdgeDistance(
        { x: attacker.x, y: attacker.y, size: attacker.size },
        { x: target.x, y: target.y, size: target.size }
    );

    const inRange = distance <= maxRange;

    return {
        valid: inRange,
        reason: inRange ? undefined : `Ngoài tầm! (${distance}ft > ${maxRange}ft)`,
        distance,
        maxRange
    };
};

/**
 * Validate if token has enough movement budget remaining
 */
export const validateMovementBudget = (
    token: Token,
    movementUsed: number,
    additionalMovementNeeded: number = 0
): MovementValidation => {
    const totalSpeed = token.speed;
    const movementRemaining = totalSpeed - movementUsed;
    const valid = movementRemaining >= additionalMovementNeeded;

    return {
        valid,
        reason: valid ? undefined : `Không đủ di chuyển! (Còn ${movementRemaining}ft, cần ${additionalMovementNeeded}ft)`,
        movementUsed,
        movementRemaining,
        totalSpeed
    };
};

/**
 * Check if attacker can still take actions in this turn (hasn't exceeded movement)
 */
export const canTakeAction = (
    token: Token,
    movementUsed: number
): boolean => {
    // In D&D 5e, you can always take actions regardless of movement
    // But per user request: if movement exceeds speed, cannot act
    return movementUsed <= token.speed;
};

// ========== COMBAT RESOLUTION ==========

/**
 * Determine hit result from attack roll vs AC
 */
export const checkHitOrMiss = (
    attackRoll: { total: number; isCrit: boolean; isCritFail: boolean },
    targetAC: number
): HitResult => {
    // Natural 1 always misses
    if (attackRoll.isCritFail) return 'crit-fail';

    // Natural 20 always hits (critical)
    if (attackRoll.isCrit) return 'crit';

    // Compare total to AC
    return attackRoll.total >= targetAC ? 'hit' : 'miss';
};

/**
 * Roll a saving throw for the target
 */
export const rollSavingThrow = (
    target: Token,
    ability: Ability,
    dc: number
): SavingThrowResult => {
    const abilityScore = target.stats[ability] || 10;
    const abilityMod = getMod(abilityScore);

    // Check if proficient in this save
    const isProficient = target.savingThrows?.[ability] ?? false;
    const profBonus = isProficient ? target.proficiencyBonus : 0;

    const modifier = abilityMod + profBonus;

    // Roll d20
    const roll = Math.floor(Math.random() * 20) + 1;
    const total = roll + modifier;
    const passed = total >= dc;

    return {
        roll,
        modifier,
        total,
        dc,
        passed,
        ability
    };
};

/**
 * Calculate final damage considering resistance/vulnerability/immunity
 */
export const calculateDamage = (
    baseDamage: number,
    damageType: string,
    targetModifiers?: DamageModifiers,
    isCrit: boolean = false
): DamageCalculation => {
    // Double damage for crits (applied to base before modifiers)
    let damage = isCrit ? baseDamage * 2 : baseDamage;
    let modifier: 'normal' | 'resistance' | 'vulnerability' | 'immunity' = 'normal';

    if (targetModifiers) {
        const lowerType = damageType.toLowerCase();

        // Check immunity first (takes priority)
        if (targetModifiers.immunities?.some(t => t.toLowerCase() === lowerType)) {
            modifier = 'immunity';
            damage = 0;
        }
        // Check resistance
        else if (targetModifiers.resistances?.some(t => t.toLowerCase() === lowerType)) {
            modifier = 'resistance';
            damage = Math.floor(damage / 2);
        }
        // Check vulnerability
        else if (targetModifiers.vulnerabilities?.some(t => t.toLowerCase() === lowerType)) {
            modifier = 'vulnerability';
            damage = damage * 2;
        }
    }

    return {
        baseDamage: isCrit ? baseDamage * 2 : baseDamage,
        damageType,
        modifier,
        finalDamage: Math.max(0, damage),
        isCrit
    };
};

/**
 * Calculate half damage (for successful saves on spells like Fireball)
 */
export const calculateHalfDamage = (damage: number): number => {
    return Math.floor(damage / 2);
};

// ========== CONDITION HANDLING ==========

/**
 * Apply conditions to a token
 * Returns a new token with updated conditions
 */
export const applyConditions = (
    token: Token,
    conditionsToAdd: string[]
): Token => {
    const currentConditions = token.conditions || [];

    // Filter out duplicates
    const newConditions = conditionsToAdd.filter(c =>
        !currentConditions.includes(c)
    );

    return {
        ...token,
        conditions: [...currentConditions, ...newConditions]
    };
};

/**
 * Remove conditions from a token
 */
export const removeConditions = (
    token: Token,
    conditionsToRemove: string[]
): Token => {
    return {
        ...token,
        conditions: (token.conditions || []).filter(c =>
            !conditionsToRemove.includes(c)
        )
    };
};

/**
 * Check if token has a specific condition
 */
export const hasCondition = (token: Token, conditionId: string): boolean => {
    return (token.conditions || []).includes(conditionId);
};

// ========== COMBAT SESSION HELPERS ==========

/**
 * Determine the action type for combat session
 */
export const getActionType = (action: CombatAction): 'attack' | 'save' | 'heal' | 'utility' => {
    // If has save DC and save ability, it's a save-based action
    if (action.saveDC && action.saveAbility) {
        return 'save';
    }

    // Check attack method
    if (action.attackMethod === 'heal') return 'heal';
    if (action.attackMethod === 'utility') return 'utility';
    if (action.attackMethod === 'save') return 'save';

    // If has damage, it's an attack
    if (action.damageDice && action.damageDice !== '' && action.damageDice !== '0') {
        return 'attack';
    }

    return 'utility';
};

/**
 * Create initial combat session for an action
 */
export const createCombatSession = (
    attacker: Token,
    target: Token,
    action: CombatAction,
    rangeValidation: CombatValidation
): CombatSession => {
    const actionType = getActionType(action);

    // Base session
    const session: CombatSession = {
        id: crypto.randomUUID(),
        sourceId: attacker.id,
        targetId: target.id,
        actionName: action.name,
        actionType,
        // Store action animation properties
        action: {
            animationType: action.animationType,
            animationColor: action.animationColor,
            aoeSize: action.aoeSize
        },
        rangeCheck: rangeValidation.valid ? {
            distance: rangeValidation.distance!,
            maxRange: rangeValidation.maxRange!,
            inRange: true
        } : {
            distance: rangeValidation.distance!,
            maxRange: rangeValidation.maxRange!,
            inRange: false
        },
        phase: rangeValidation.valid ? 'init-attack' : 'cancelled',
        cancelReason: rangeValidation.reason,
        minimized: false,
        conditionsToApply: action.appliesConditions,
        halfDamageOnSave: action.halfDamageOnSave
    };

    // Add target AC for attack-based actions
    if (actionType === 'attack') {
        session.targetAC = target.armorClass;
    }

    return session;
};

/**
 * Process attack roll result and update session
 */
export const processAttackRoll = (
    session: CombatSession,
    attackRoll: RollResult,
    toHitBonus: number
): CombatSession => {
    const hitResult = checkHitOrMiss(
        { total: attackRoll.total, isCrit: attackRoll.isCrit, isCritFail: attackRoll.isCritFail },
        session.targetAC!
    );

    return {
        ...session,
        attackRoll: {
            total: attackRoll.total,
            // Extract the actual d20 roll from details like "1d20(15) + 5" -> 15
            base: parseInt(attackRoll.details.match(/\((\d+)\)/)?.[1] || attackRoll.details.match(/\d+/)?.[0] || '0'),
            mod: toHitBonus,
            isCrit: attackRoll.isCrit,
            isCritFail: attackRoll.isCritFail
        },
        hitResult,
        phase: 'result-attack'
    };
};

/**
 * Process saving throw result and update session
 */
export const processSavingThrow = (
    session: CombatSession,
    saveResult: SavingThrowResult
): CombatSession => {
    return {
        ...session,
        savingThrow: {
            ability: saveResult.ability,
            dc: saveResult.dc,
            targetRoll: saveResult.roll,
            targetMod: saveResult.modifier,
            targetTotal: saveResult.total,
            passed: saveResult.passed
        },
        phase: 'result-save'
    };
};

/**
 * Process damage roll and update session
 */
export const processDamageRoll = (
    session: CombatSession,
    damageRoll: RollResult,
    damageType: string,
    targetModifiers?: DamageModifiers
): CombatSession => {
    const isCrit = session.hitResult === 'crit' || session.attackRoll?.isCrit;

    // For save-based spells where target passed, apply half damage if applicable
    let baseDamage = damageRoll.total;
    if (session.actionType === 'save' && session.savingThrow?.passed && session.halfDamageOnSave) {
        baseDamage = calculateHalfDamage(baseDamage);
    }

    const damageCalc = calculateDamage(baseDamage, damageType, targetModifiers, isCrit ?? false);

    return {
        ...session,
        damageRoll: {
            total: damageRoll.total,
            formula: '', // Will be filled by caller
            type: damageType,
            modifier: damageCalc.modifier,
            finalDamage: damageCalc.finalDamage
        },
        phase: 'result-damage'
    };
};

/**
 * Check if damage should be applied based on session state
 */
export const shouldApplyDamage = (session: CombatSession): boolean => {
    // Attack-based: only apply if hit or crit
    if (session.actionType === 'attack') {
        return session.hitResult === 'hit' || session.hitResult === 'crit';
    }

    // Save-based: apply damage unless target is immune or has full immunity via save
    if (session.actionType === 'save') {
        // If passed save and no half damage, no damage
        if (session.savingThrow?.passed && !session.halfDamageOnSave) {
            return false;
        }
        return true;
    }

    return false;
};

/**
 * Check if conditions should be applied based on session state
 */
export const shouldApplyConditions = (session: CombatSession): boolean => {
    if (!session.conditionsToApply || session.conditionsToApply.length === 0) {
        return false;
    }

    // Attack-based: apply on hit
    if (session.actionType === 'attack') {
        return session.hitResult === 'hit' || session.hitResult === 'crit';
    }

    // Save-based: apply on failed save
    if (session.actionType === 'save') {
        return !session.savingThrow?.passed;
    }

    return false;
};
