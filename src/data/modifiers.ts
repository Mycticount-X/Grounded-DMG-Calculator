import type {
  BuffSettings,
  CalcSettings,
  DifficultyMode,
  UpgradePath,
} from './types';

export const DIFFICULTY_MULTIPLIERS: Record<DifficultyMode, number> = {
  Mild: 1.25,
  Normal: 1.0,
  Whoa: 0.75,
};

/**
 * Damage bonus added to 1.0 for each weapon level (0..9).
 * Normal/Candy: +5% per level up to +45% at level 9.
 * Mighty: +5% per level (1..5), then +10% per level (6..9) up to +65% at level 9.
 */
export const LEVEL_BONUS_NORMAL_CANDY: readonly number[] = [
  0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45,
];

export const LEVEL_BONUS_MIGHTY: readonly number[] = [
  0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.35, 0.45, 0.55, 0.65,
];

export const MIN_DAMAGE_RATIO = 0.25;
export const DOT_MIN_DAMAGE = 2;
export const BASE_CRIT_MULTIPLIER = 1.7;

export const UPGRADE_PATHS: readonly UpgradePath[] = [
  'Mighty',
  'Spicy',
  'Salty',
  'Fresh',
  'Sour',
];

export const DEFAULT_BUFF_SETTINGS: BuffSettings = {
  critMeal: false,
  liquidRage: false,
  antlionSet: false,
  koiSet: false,
  fireAntSet: false,
  fireAntPieceRank: 0,
  blackAntPieceRank: 0,
  mothPieceRank: 0,
  mantisPieceRank: 0,
  broodmotherMask: false,
  marksmansCap: false,
  wizardHatSleek: false,
  eyepatch: false,
  fireAntShield: false,
  candyTrinket: 'None',
  entomologistBadge: false,
  thorsPendant: false,
  rottenBerryCharm: false,
  coupDeGrassRank: 0,
  trapperPeeprRank: 0,
  assassinRank: 0,
  chopperRank: 0,
  barbarianRank: 0,
  whittleWizardRank: 0,
  sharpshooterBurn: false,
  apexPredator: false,
  antNihilatorRank: 0,
  lilFistRank: 0,
  powerDroplet: false,
  truffleTussle: false,
};

export const DEFAULT_CALC_SETTINGS: CalcSettings = {
  difficulty: 'Normal',
  weaponLevel: 9,
  tierLimiter: 3,
  buffs: { ...DEFAULT_BUFF_SETTINGS },
};

/** Multipliers for ranked mutations/armor used by the calculation engine. */
export const BUFF_VALUES = {
  critMealChance: 0.05,
  liquidRageAttackMulti: 1.1,
  eyepatchAttackMulti: 1.1,
  entomologistAttackMulti: 1.15,
  marksmansCapBowAttackMulti: 1.2,
  wizardHatStaffAttackMulti: 1.25,
  fireAntShieldAttackMulti: 1.15,
  thorsPendantCritChance: 0.01,
  thorsPendantCritDamage: 0.1,
  coupDeGrassCritChance: [0, 0.1, 0.25] as const,
  trapperPeeprCritDamage: [0, 0.2, 0.4, 0.6] as const,
  barbarianClubAttackMulti: [1, 1.15, 1.2, 1.25] as const,
  antNihilatorAttackMulti: [1, 1.05, 1.15, 1.25] as const,
  chopperResMulti: [1, 1.1, 1.15, 1.2] as const,
  koiSetResMulti: 1.2,
  fireAntCorrosionResMulti: [1, 1.15, 1.15, 1.15] as const,
  antlionBowSpeedMulti: 1.35,
  apexPredatorScytheSpeedMulti: 1.25,
  candyTrinketFlatDamage: 15,
  mantisBleedChance: 0.5,
  mantisBleedDamage: 20,
  mothBleedChance: 0.3,
  mothBleedDuration: 5,
  truffleTussleDamage: 75,
} as const;
