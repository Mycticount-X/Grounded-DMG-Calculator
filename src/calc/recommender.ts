import type {
  CalcSettings,
  Enemy,
  Weapon,
  WeaponCategory,
} from '../data/types';
import { calculateMatchup, type MatchupResult } from './damageFormula';
import { getAvailableUpgradePaths } from './upgradeResolver';

export interface WeaponEvaluation {
  weapon: Weapon;
  best: MatchupResult;
  allPaths: MatchupResult[];
}

export type SortMetric = 'dps' | 'ttk' | 'damagePerHit' | 'stamina';

export interface TopWeaponsOptions {
  /** Include non-swing / TBI weapons whose attackTime is null (default: false). */
  includeNonAttackTime?: boolean;
  /** Include unique ('u') tier items like turrets/traps (default: false). */
  includeUniqueTier?: boolean;
  /** Optional weapon category filter. */
  categories?: readonly WeaponCategory[];
  /** Metric used to sort recommendations (default: 'dps'). */
  sortBy?: SortMetric;
  /** Maximum results to return (default: 25). */
  limit?: number;
}

function compareMatchups(
  a: MatchupResult,
  b: MatchupResult,
  sortBy: SortMetric,
): number {
  switch (sortBy) {
    case 'dps': {
      const aVal = a.dps ?? a.weightedDamagePerHit;
      const bVal = b.dps ?? b.weightedDamagePerHit;
      return bVal - aVal;
    }
    case 'ttk': {
      const aVal = a.ttkSeconds ?? Number.POSITIVE_INFINITY;
      const bVal = b.ttkSeconds ?? Number.POSITIVE_INFINITY;
      return aVal - bVal;
    }
    case 'damagePerHit':
      return b.weightedDamagePerHit - a.weightedDamagePerHit;
    case 'stamina': {
      const aVal =
        a.staminaToKill > 0 ? a.staminaToKill : Number.POSITIVE_INFINITY;
      const bVal =
        b.staminaToKill > 0 ? b.staminaToKill : Number.POSITIVE_INFINITY;
      return aVal - bVal;
    }
  }
}

/**
 * Evaluates every valid upgrade path for a weapon against an enemy
 * and returns both all path results and the optimal path.
 */
export function evaluateWeaponForEnemy(
  weapon: Weapon,
  enemy: Enemy,
  settings: CalcSettings,
): WeaponEvaluation {
  const paths = getAvailableUpgradePaths(weapon);
  const allPaths = paths.map((path) =>
    calculateMatchup(weapon, enemy, path, settings),
  );

  const sorted = [...allPaths].sort((a, b) => compareMatchups(a, b, 'dps'));
  return {
    weapon,
    best: sorted[0],
    allPaths,
  };
}

/**
 * Ranks weapons against a target enemy using each weapon's best upgrade path,
 * respecting the tier limiter and optional filters.
 */
export function getTopWeaponsForEnemy(
  enemy: Enemy,
  weapons: readonly Weapon[],
  settings: CalcSettings,
  options: TopWeaponsOptions = {},
): WeaponEvaluation[] {
  const {
    includeNonAttackTime = false,
    includeUniqueTier = false,
    categories,
    sortBy = 'dps',
    limit = 25,
  } = options;

  const filtered = weapons.filter((weapon) => {
    if (weapon.tier === 'u') {
      if (!includeUniqueTier) return false;
    } else if (weapon.tier > settings.tierLimiter) {
      return false;
    }

    if (!includeNonAttackTime && weapon.attackTime === null) {
      return false;
    }

    if (
      categories &&
      categories.length > 0 &&
      !categories.includes(weapon.category)
    ) {
      return false;
    }

    return true;
  });

  const evaluations = filtered.map((weapon) =>
    evaluateWeaponForEnemy(weapon, enemy, settings),
  );

  evaluations.sort((a, b) => compareMatchups(a.best, b.best, sortBy));

  return limit > 0 ? evaluations.slice(0, limit) : evaluations;
}
