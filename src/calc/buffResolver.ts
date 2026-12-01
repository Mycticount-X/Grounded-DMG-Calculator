import { BASE_CRIT_MULTIPLIER, BUFF_VALUES } from '../data/modifiers';
import type { CalcSettings, Enemy, Weapon } from '../data/types';

export interface ResolvedBuffs {
  critChance: number;
  critMulti: number;
  attackDamageMulti: number;
  attackSpeedMulti: number;
  bonusResMulti: number;
  candyTrinketElement: CalcSettings['buffs']['candyTrinket'];
  candyTrinketDamage: number;
  flatProcDamage: number;
  activeBuffs: string[];
}

/**
 * Resolves all active armor, mutation, trinket, and consumable buffs
 * that apply to the specific weapon + enemy combination.
 */
export function resolveWeaponBuffs(
  weapon: Weapon,
  enemy: Enemy,
  settings: CalcSettings,
): ResolvedBuffs {
  const { buffs } = settings;
  const activeBuffs: string[] = [];

  let critChance = weapon.innateCritChance;
  let critMulti = BASE_CRIT_MULTIPLIER + weapon.innateCritDamageBonus;
  let attackDamageMulti = 1;
  let attackSpeedMulti = 1;
  let bonusResMulti = 1;

  if (weapon.innateCritChance > 0) {
    activeBuffs.push(
      `Weapon Crit (+${(weapon.innateCritChance * 100).toFixed(0)}%)`,
    );
  }
  if (weapon.innateCritDamageBonus > 0) {
    activeBuffs.push(
      `Weapon Crit DMG (+${(weapon.innateCritDamageBonus * 100).toFixed(0)}%)`,
    );
  }

  // Consumables
  if (buffs.critMeal) {
    critChance += BUFF_VALUES.critMealChance;
    activeBuffs.push('Larvagna / Spider Slider (+5% Crit)');
  }
  if (buffs.liquidRage) {
    attackDamageMulti *= BUFF_VALUES.liquidRageAttackMulti;
    activeBuffs.push('Liquid Rage (+10% DMG)');
  }

  // Armor & Shield
  if (buffs.eyepatch) {
    attackDamageMulti *= BUFF_VALUES.eyepatchAttackMulti;
    activeBuffs.push('Eyepatch (+10% DMG)');
  }
  if (buffs.marksmansCap && weapon.category === 'Bow') {
    attackDamageMulti *= BUFF_VALUES.marksmansCapBowAttackMulti;
    activeBuffs.push("Marksman's Cap (+20% Bow DMG)");
  }
  if (buffs.wizardHatSleek && weapon.category === 'Staff') {
    attackDamageMulti *= BUFF_VALUES.wizardHatStaffAttackMulti;
    activeBuffs.push('Wizard Hat Sleek (+25% Staff DMG)');
  }
  if (buffs.fireAntShield && weapon.worksWithShield) {
    attackDamageMulti *= BUFF_VALUES.fireAntShieldAttackMulti;
    activeBuffs.push('Fire Ant Shield (+15% 1H DMG)');
  }
  if (buffs.antlionSet && weapon.category === 'Bow') {
    attackSpeedMulti *= BUFF_VALUES.antlionBowSpeedMulti;
    activeBuffs.push('Antlion Set (+35% Bow Speed)');
  }
  if (buffs.koiSet) {
    bonusResMulti *= BUFF_VALUES.koiSetResMulti;
    activeBuffs.push('Koi Set (+20% Enemy Res Reduction)');
  }
  if (buffs.fireAntPieceRank > 0) {
    bonusResMulti *=
      BUFF_VALUES.fireAntCorrosionResMulti[buffs.fireAntPieceRank];
    activeBuffs.push(
      `Fire Ant Corrosion R${buffs.fireAntPieceRank} (+15% Res Reduction)`,
    );
  }

  // Trinkets
  if (buffs.entomologistBadge) {
    attackDamageMulti *= BUFF_VALUES.entomologistAttackMulti;
    activeBuffs.push('Entomologist Badge (+15% DMG)');
  }
  if (buffs.thorsPendant) {
    critChance += BUFF_VALUES.thorsPendantCritChance;
    critMulti += BUFF_VALUES.thorsPendantCritDamage;
    activeBuffs.push("Thor's Pendant (+1% Crit, +10% Crit DMG)");
  }

  const candyTrinketElement = buffs.candyTrinket;
  const candyTrinketDamage =
    candyTrinketElement !== 'None' ? BUFF_VALUES.candyTrinketFlatDamage : 0;
  if (candyTrinketDamage > 0) {
    activeBuffs.push(`${candyTrinketElement} Trinket (+15 Flat DMG)`);
  }

  // Mutations
  if (buffs.coupDeGrassRank > 0) {
    const bonus = BUFF_VALUES.coupDeGrassCritChance[buffs.coupDeGrassRank];
    critChance += bonus;
    activeBuffs.push(
      `Coup de Grass R${buffs.coupDeGrassRank} (+${(bonus * 100).toFixed(0)}% Crit)`,
    );
  }
  if (buffs.trapperPeeprRank > 0) {
    const bonus = BUFF_VALUES.trapperPeeprCritDamage[buffs.trapperPeeprRank];
    critMulti += bonus;
    activeBuffs.push(
      `Trapper PEEP.R R${buffs.trapperPeeprRank} (+${(bonus * 100).toFixed(0)}% Crit DMG)`,
    );
  }
  if (buffs.barbarianRank > 0 && weapon.category === 'Club') {
    const multi = BUFF_VALUES.barbarianClubAttackMulti[buffs.barbarianRank];
    attackDamageMulti *= multi;
    activeBuffs.push(
      `Barbarian R${buffs.barbarianRank} (+${Math.round((multi - 1) * 100)}% Club DMG)`,
    );
  }
  if (buffs.chopperRank > 0 && weapon.category === 'Axe') {
    const multi = BUFF_VALUES.chopperResMulti[buffs.chopperRank];
    bonusResMulti *= multi;
    activeBuffs.push(
      `Chopper R${buffs.chopperRank} (+${Math.round((multi - 1) * 100)}% Axe Res Reduction)`,
    );
  }
  if (buffs.apexPredator && weapon.id === 'scythe-of-blossoms') {
    attackSpeedMulti *= BUFF_VALUES.apexPredatorScytheSpeedMulti;
    activeBuffs.push('Apex Predator (+25% Scythe Speed)');
  }
  if (buffs.antNihilatorRank > 0 && enemy.tags.includes('Ant')) {
    const multi = BUFF_VALUES.antNihilatorAttackMulti[buffs.antNihilatorRank];
    attackDamageMulti *= multi;
    activeBuffs.push(
      `Ant-nihilator R${buffs.antNihilatorRank} (+${Math.round((multi - 1) * 100)}% vs Ant)`,
    );
  }

  return {
    critChance: Math.min(1, critChance),
    critMulti,
    attackDamageMulti,
    attackSpeedMulti,
    bonusResMulti,
    candyTrinketElement,
    candyTrinketDamage,
    flatProcDamage: weapon.flatProcDamage,
    activeBuffs,
  };
}
