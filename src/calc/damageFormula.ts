import { BOSS_PHASES_BY_ENEMY_ID } from '../data/bossPhases';
import { DIFFICULTY_MULTIPLIERS, MIN_DAMAGE_RATIO } from '../data/modifiers';
import type {
  BossPhase,
  CalcSettings,
  DamageType,
  Enemy,
  ResistanceProfile,
  UpgradePath,
  Weapon,
} from '../data/types';
import { resolveWeaponBuffs } from './buffResolver';
import {
  getWeaponLevelMultiplier,
  resolveWeaponDamageTypes,
} from './upgradeResolver';

const RESISTANCE_KEYS = new Set<string>([
  'General',
  'Smashing',
  'Chopping',
  'Stabbing',
  'Slashing',
  'Spicy',
  'Salty',
  'Fresh',
  'Sour',
  'Explosive',
  'Poison',
  'Gas',
  'Bleed',
]);

export interface HitDamageCalculation {
  modifiedBaseDamage: number;
  resMulti: number;
  fullDamage: number;
  minDamage: number;
  finalDamage: number;
  isMinDamage: boolean;
}

export interface PhaseDamageBreakdown {
  phase: number;
  totalPhases: number;
  percent: number;
  hpPool: number;
  allResist: number;
  resMulti: number;
  fullDamage: number;
  minDamage: number;
  finalDamage: number;
  isMinDamage: boolean;
  hitsExact: number;
  hitsCeil: number;
}

export interface MatchupResult {
  weapon: Weapon;
  enemy: Enemy;
  upgradePath: UpgradePath;
  effectiveDamageTypes: DamageType[];
  weaponLevelMulti: number;
  difficultyMulti: number;
  modifiedBaseDamage: number;
  /** Weighted average damage per hit across all phases (matches Excel Phase DMG / Damage/Hit). */
  weightedDamagePerHit: number;
  /** Weighted resistance multiplier across phases (matches Excel Res Multi). */
  weightedResMulti: number;
  /** Damage per individual hit in the weapon's combo (evaluated against enemy base/avg profile). */
  comboHitDamages: number[];
  effectiveAttackTime: number | null;
  dps: number | null;
  /** Time to kill in seconds using weighted DPS (matches Excel TTK). */
  ttkSeconds: number | null;
  /** True phase-by-phase sum of hits needed to deplete enemy HP. */
  hitsToKillExact: number;
  /** Integer hits needed across phases (ceil per phase). */
  hitsToKillCeil: number;
  /** Stamina needed using true phase-by-phase hits. */
  staminaToKill: number;
  /** Stamina needed using Excel's weighted formula. */
  excelStaminaToKill: number;
  chargeDamagePerHit: number | null;
  chargeDps: number | null;
  hitsToStun: number | null;
  isAnyPhaseMinDamage: boolean;
  isAllPhasesMinDamage: boolean;
  phaseBreakdowns: PhaseDamageBreakdown[];
  activeBuffs: string[];
}

export function calcResistanceMultiplier(
  damageTypes: readonly DamageType[],
  allResist: number,
  resistances: ResistanceProfile,
  bonusResMulti = 1,
): number {
  if (damageTypes.includes('TrueDamage')) {
    return 1;
  }

  let multi = allResist * bonusResMulti;
  for (const type of damageTypes) {
    if (RESISTANCE_KEYS.has(type)) {
      multi *= resistances[type as keyof ResistanceProfile];
    }
  }
  return multi;
}

export function calcModifiedBaseDamage(
  baseDamage: number,
  critChance: number,
  critMulti: number,
  weaponLevelMulti: number,
  difficultyMulti: number,
  attackDamageMulti: number,
): number {
  const critAdjusted =
    baseDamage * (1 - critChance) + baseDamage * critChance * critMulti;
  return critAdjusted * weaponLevelMulti * difficultyMulti * attackDamageMulti;
}

export function calcSingleHitDamage(
  baseDamage: number,
  defense: number,
  allResist: number,
  resistances: ResistanceProfile,
  damageTypes: readonly DamageType[],
  params: {
    critChance: number;
    critMulti: number;
    weaponLevelMulti: number;
    difficultyMulti: number;
    attackDamageMulti: number;
    bonusResMulti?: number;
    flatProcDamage?: number;
    candyTrinketElement?: CalcSettings['buffs']['candyTrinket'];
    candyTrinketDamage?: number;
  },
): HitDamageCalculation {
  const modifiedBaseDamage = calcModifiedBaseDamage(
    baseDamage,
    params.critChance,
    params.critMulti,
    params.weaponLevelMulti,
    params.difficultyMulti,
    params.attackDamageMulti,
  );

  const isTrueDamage = damageTypes.includes('TrueDamage');
  const resMulti = calcResistanceMultiplier(
    damageTypes,
    allResist,
    resistances,
    params.bonusResMulti ?? 1,
  );

  let extraFlat = params.flatProcDamage ?? 0;
  if (
    params.candyTrinketDamage &&
    params.candyTrinketElement &&
    params.candyTrinketElement !== 'None'
  ) {
    const trinketBase = calcModifiedBaseDamage(
      params.candyTrinketDamage,
      params.critChance,
      params.critMulti,
      1,
      params.difficultyMulti,
      params.attackDamageMulti,
    );
    const trinketRes =
      allResist *
      (params.bonusResMulti ?? 1) *
      resistances[params.candyTrinketElement];
    extraFlat += trinketBase * trinketRes;
  }

  if (isTrueDamage) {
    return {
      modifiedBaseDamage,
      resMulti: 1,
      fullDamage: modifiedBaseDamage + extraFlat,
      minDamage: modifiedBaseDamage,
      finalDamage: modifiedBaseDamage + extraFlat,
      isMinDamage: false,
    };
  }

  const fullDamage = (modifiedBaseDamage - defense) * resMulti;
  const minDamage = modifiedBaseDamage * MIN_DAMAGE_RATIO;
  const isMinDamage = minDamage > fullDamage;
  const finalDamage = Math.max(fullDamage, minDamage) + extraFlat;

  return {
    modifiedBaseDamage,
    resMulti,
    fullDamage: fullDamage + extraFlat,
    minDamage: minDamage + extraFlat,
    finalDamage,
    isMinDamage,
  };
}

/**
 * Computes full damage, DPS, TTK, hits-to-kill, and phase breakdowns
 * for a weapon (with chosen upgrade path) against an enemy.
 */
export function calculateMatchup(
  weapon: Weapon,
  enemy: Enemy,
  upgradePath: UpgradePath,
  settings: CalcSettings,
  customPhases?: readonly BossPhase[],
): MatchupResult {
  const effectivePath: UpgradePath = weapon.mightyOnly ? 'Mighty' : upgradePath;
  const effectiveDamageTypes = resolveWeaponDamageTypes(weapon, effectivePath);
  const weaponLevelMulti = getWeaponLevelMultiplier(
    effectivePath,
    settings.weaponLevel,
    weapon,
  );
  const difficultyMulti = DIFFICULTY_MULTIPLIERS[settings.difficulty];
  const buffs = resolveWeaponBuffs(weapon, enemy, settings);

  const phases: readonly BossPhase[] = customPhases ??
    BOSS_PHASES_BY_ENEMY_ID[enemy.id] ?? [
      {
        enemyId: enemy.id,
        enemyName: enemy.name,
        phase: 1,
        totalPhases: 1,
        percent: 1,
        health: enemy.health,
        defense: enemy.defense,
        allResist: enemy.allResist,
        resistances: enemy.resistances,
      },
    ];

  const hitParams = {
    critChance: buffs.critChance,
    critMulti: buffs.critMulti,
    weaponLevelMulti,
    difficultyMulti,
    attackDamageMulti: buffs.attackDamageMulti,
    bonusResMulti: buffs.bonusResMulti,
    flatProcDamage: buffs.flatProcDamage,
    candyTrinketElement: buffs.candyTrinketElement,
    candyTrinketDamage: buffs.candyTrinketDamage,
  };

  let weightedDamagePerHit = 0;
  let weightedResMulti = 0;
  let hitsToKillExact = 0;
  let hitsToKillCeil = 0;
  let modifiedBaseDamage = 0;

  const phaseBreakdowns: PhaseDamageBreakdown[] = phases.map((phase) => {
    const hit = calcSingleHitDamage(
      weapon.avgDamage,
      phase.defense,
      phase.allResist,
      phase.resistances,
      effectiveDamageTypes,
      hitParams,
    );

    modifiedBaseDamage = hit.modifiedBaseDamage;
    weightedDamagePerHit += phase.percent * hit.finalDamage;
    weightedResMulti += phase.percent * hit.resMulti;

    const hpPool = enemy.health * phase.percent;
    const hitsExact = hit.finalDamage > 0 ? hpPool / hit.finalDamage : Infinity;
    const hitsCeil = Number.isFinite(hitsExact)
      ? Math.ceil(hitsExact)
      : Infinity;

    hitsToKillExact += hitsExact;
    hitsToKillCeil += hitsCeil;

    return {
      phase: phase.phase,
      totalPhases: phase.totalPhases,
      percent: phase.percent,
      hpPool,
      allResist: phase.allResist,
      resMulti: hit.resMulti,
      fullDamage: hit.fullDamage,
      minDamage: hit.minDamage,
      finalDamage: hit.finalDamage,
      isMinDamage: hit.isMinDamage,
      hitsExact,
      hitsCeil,
    };
  });

  // Evaluate individual combo hits (e.g. hit 1, hit 2, hit 3) against Phase 1 / enemy base stats
  const firstPhase = phases[0];
  const comboHitDamages = weapon.comboDamages.map((dmg) => {
    return calcSingleHitDamage(
      dmg,
      firstPhase.defense,
      firstPhase.allResist,
      firstPhase.resistances,
      effectiveDamageTypes,
      hitParams,
    ).finalDamage;
  });

  const effectiveAttackTime =
    weapon.attackTime !== null
      ? weapon.attackTime / buffs.attackSpeedMulti
      : null;

  const dps =
    effectiveAttackTime !== null && effectiveAttackTime > 0
      ? weightedDamagePerHit / effectiveAttackTime
      : null;

  const ttkSeconds = dps !== null && dps > 0 ? enemy.health / dps : null;

  const staminaToKill =
    weapon.stamina > 0 && Number.isFinite(hitsToKillExact)
      ? hitsToKillExact * weapon.stamina
      : 0;

  const excelStaminaToKill =
    weapon.stamina > 0 && weightedDamagePerHit > 0
      ? (enemy.health / weightedDamagePerHit) * weapon.stamina
      : 0;

  let chargeDamagePerHit: number | null = null;
  let chargeDps: number | null = null;
  if (weapon.chargeDamage > 0) {
    let weightedCharge = 0;
    for (const phase of phases) {
      const chargeHit = calcSingleHitDamage(
        weapon.chargeDamage,
        phase.defense,
        phase.allResist,
        phase.resistances,
        effectiveDamageTypes,
        hitParams,
      );
      weightedCharge += phase.percent * chargeHit.finalDamage;
    }
    chargeDamagePerHit = weightedCharge;
    if (weapon.chargeTime > 0) {
      chargeDps = weightedCharge / (weapon.chargeTime / buffs.attackSpeedMulti);
    }
  }

  const hitsToStun = weapon.stun > 0 ? Math.ceil(100 / weapon.stun) : null;

  return {
    weapon,
    enemy,
    upgradePath: effectivePath,
    effectiveDamageTypes,
    weaponLevelMulti,
    difficultyMulti,
    modifiedBaseDamage,
    weightedDamagePerHit,
    weightedResMulti,
    comboHitDamages,
    effectiveAttackTime,
    dps,
    ttkSeconds,
    hitsToKillExact,
    hitsToKillCeil,
    staminaToKill,
    excelStaminaToKill,
    chargeDamagePerHit,
    chargeDps,
    hitsToStun,
    isAnyPhaseMinDamage: phaseBreakdowns.some((p) => p.isMinDamage),
    isAllPhasesMinDamage: phaseBreakdowns.every((p) => p.isMinDamage),
    phaseBreakdowns,
    activeBuffs: buffs.activeBuffs,
  };
}
