import {
  LEVEL_BONUS_MIGHTY,
  LEVEL_BONUS_NORMAL_CANDY,
  UPGRADE_PATHS,
} from '../data/modifiers';
import type { DamageType, UpgradePath, Weapon } from '../data/types';

/**
 * Returns the upgrade paths allowed for a given weapon.
 * Weapons flagged as `mightyOnly` (elemental weapons, staves, bows+arrows, unarmed)
 * can only be upgraded along the Mighty path.
 */
export function getAvailableUpgradePaths(
  weapon: Weapon,
): readonly UpgradePath[] {
  if (weapon.mightyOnly) {
    return ['Mighty'];
  }
  return UPGRADE_PATHS;
}

/**
 * Resolves effective damage types after applying an upgrade path.
 * - `dmgType1` is primary and never replaced.
 * - `dmgType2` is secondary and is replaced by the candy type when a candy upgrade is chosen.
 * - If `dmgType2` is null and a candy upgrade is chosen (e.g. Antlion Greatsword + Sour),
 *   the candy type becomes the second damage type.
 */
export function resolveWeaponDamageTypes(
  weapon: Weapon,
  upgradePath: UpgradePath,
): DamageType[] {
  const effectivePath: UpgradePath = weapon.mightyOnly ? 'Mighty' : upgradePath;
  const types: DamageType[] = [];

  if (weapon.dmgType1) {
    types.push(weapon.dmgType1);
  }

  if (effectivePath === 'Mighty') {
    if (weapon.dmgType2) {
      types.push(weapon.dmgType2);
    }
  } else {
    types.push(effectivePath);
  }

  return types;
}

/**
 * Returns the WeaponLevelMulti (`1 + bonus`) for an upgrade path and level (0..9).
 * Unarmed Fist cannot be upgraded, so it always uses 1.0.
 */
export function getWeaponLevelMultiplier(
  upgradePath: UpgradePath,
  level: number,
  weapon?: Weapon,
): number {
  if (weapon?.category === 'Unarmed') {
    return 1;
  }
  const clamped = Math.max(0, Math.min(9, Math.round(level)));
  const bonusTable =
    upgradePath === 'Mighty' ? LEVEL_BONUS_MIGHTY : LEVEL_BONUS_NORMAL_CANDY;
  return 1 + bonusTable[clamped];
}
