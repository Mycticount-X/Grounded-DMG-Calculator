import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CALC_SETTINGS,
  ENEMY_BY_ID,
  WEAPONS,
  WEAPON_BY_ID,
} from '../../data';
import {
  calculateMatchup,
  calcResistanceMultiplier,
  calcSingleHitDamage,
  evaluateWeaponForEnemy,
  getTopWeaponsForEnemy,
  resolveWeaponDamageTypes,
} from '../index';

describe('Grounded Damage Formula & Upgrade Rules', () => {
  it('matches the Ladybug Fresh + Stabbing resistance example from the spreadsheet', () => {
    const ladybug = ENEMY_BY_ID['ladybug'];
    const resMulti = calcResistanceMultiplier(
      ['Fresh', 'Stabbing'],
      ladybug.allResist,
      ladybug.resistances,
    );
    expect(resMulti).toBeCloseTo(0.5625, 6);
  });

  it('enforces the 25% minimum damage threshold example from the spreadsheet', () => {
    // Example: 50 base damage, 30 enemy defense, 0.5 resistance
    const result = calcSingleHitDamage(
      50,
      30,
      1,
      {
        General: 0.5,
        Smashing: 1,
        Chopping: 1,
        Stabbing: 1,
        Slashing: 1,
        Spicy: 1,
        Salty: 1,
        Fresh: 1,
        Sour: 1,
        Explosive: 1,
        Poison: 1,
        Gas: 1,
        Bleed: 1,
      },
      ['General'],
      {
        critChance: 0,
        critMulti: 1.7,
        weaponLevelMulti: 1,
        difficultyMulti: 1,
        attackDamageMulti: 1,
      },
    );
    expect(result.fullDamage).toBeCloseTo(10, 6);
    expect(result.minDamage).toBeCloseTo(12.5, 6);
    expect(result.finalDamage).toBeCloseTo(12.5, 6);
    expect(result.isMinDamage).toBe(true);
  });

  it('replaces DMG Type 2 with candy and preserves DMG Type 1', () => {
    const club = WEAPON_BY_ID['red-ant-club'];
    expect(resolveWeaponDamageTypes(club, 'Mighty')).toEqual(['General']);
    expect(resolveWeaponDamageTypes(club, 'Sour')).toEqual(['Sour']);

    const scythe = WEAPON_BY_ID['scythe-of-blossoms'];
    expect(resolveWeaponDamageTypes(scythe, 'Mighty')).toEqual([
      'Chopping',
      'Slashing',
    ]);
    expect(resolveWeaponDamageTypes(scythe, 'Sour')).toEqual([
      'Chopping',
      'Sour',
    ]);

    const mintMace = WEAPON_BY_ID['mint-mace'];
    expect(resolveWeaponDamageTypes(mintMace, 'Sour')).toEqual(['Fresh']);
  });
});

describe('Excel Reference Matchups vs Director Schmector (Lv9 Normal)', () => {
  const schmector = ENEMY_BY_ID['director-schmector'];

  it('matches Club of the Mother Demon upgrade paths exactly', () => {
    const club = WEAPON_BY_ID['club-of-the-mother-demon'];
    const evalResult = evaluateWeaponForEnemy(
      club,
      schmector,
      DEFAULT_CALC_SETTINGS,
    );

    expect(evalResult.best.upgradePath).toBe('Sour');
    expect(evalResult.best.weightedDamagePerHit).toBeCloseTo(77.276667, 4);
    expect(evalResult.best.dps).toBeCloseTo(62.479007, 4);
    expect(evalResult.best.ttkSeconds).toBeCloseTo(64.021504, 4);
    expect(evalResult.best.excelStaminaToKill).toBeCloseTo(724.668938, 3);

    const mighty = evalResult.allPaths.find((p) => p.upgradePath === 'Mighty')!;
    expect(mighty.weightedDamagePerHit).toBeCloseTo(50.154, 4);
    expect(mighty.dps).toBeCloseTo(40.550043, 4);

    const spicy = evalResult.allPaths.find((p) => p.upgradePath === 'Spicy')!;
    expect(spicy.weightedDamagePerHit).toBeCloseTo(43.202, 4);
    expect(spicy.dps).toBeCloseTo(34.929277, 4);

    const salty = evalResult.allPaths.find((p) => p.upgradePath === 'Salty')!;
    expect(salty.weightedDamagePerHit).toBeCloseTo(64.876, 4);
    expect(salty.dps).toBeCloseTo(52.452936, 4);

    const fresh = evalResult.allPaths.find((p) => p.upgradePath === 'Fresh')!;
    expect(fresh.weightedDamagePerHit).toBeCloseTo(53.348, 4);
    expect(fresh.dps).toBeCloseTo(43.132426, 4);
  });

  it('matches Top Weapons ranking against Director Schmector', () => {
    const top = getTopWeaponsForEnemy(
      schmector,
      WEAPONS,
      DEFAULT_CALC_SETTINGS,
      {
        limit: 10,
      },
    );

    expect(top[0].weapon.name).toBe('Club of the Mother Demon');
    expect(top[0].best.upgradePath).toBe('Sour');
    expect(top[0].best.dps).toBeCloseTo(62.479, 3);

    expect(top[1].weapon.name).toBe('Prod Smacker');
    expect(top[1].best.upgradePath).toBe('Sour');
    expect(top[1].best.dps).toBeCloseTo(58.4149, 3);

    expect(top[2].weapon.name).toBe('Toenail Scimitar');
    expect(top[2].best.upgradePath).toBe('Mighty');
    expect(top[2].best.dps).toBeCloseTo(52.0072, 3);

    expect(top[3].weapon.name).toBe('Mint Mace');
    expect(top[3].best.upgradePath).toBe('Mighty');
    expect(top[3].best.dps).toBeCloseTo(47.2979, 3);

    expect(top[4].weapon.name).toBe('Sour Battle-axe');
    expect(top[4].best.upgradePath).toBe('Mighty');
    expect(top[4].best.dps).toBeCloseTo(45.1815, 3);
  });

  it('matches Pinch Whacker flat proc damage and Unarmed Fist TrueDamage', () => {
    const pinch = WEAPON_BY_ID['pinch-whacker'];
    const pinchEval = evaluateWeaponForEnemy(
      pinch,
      schmector,
      DEFAULT_CALC_SETTINGS,
    );
    expect(pinchEval.best.upgradePath).toBe('Sour');
    expect(pinchEval.best.dps).toBeCloseTo(37.5, 4);

    const fist = WEAPON_BY_ID['unarmed-fist'];
    const fistRes = calculateMatchup(
      fist,
      schmector,
      'Mighty',
      DEFAULT_CALC_SETTINGS,
    );
    expect(fistRes.weightedDamagePerHit).toBeCloseTo(10, 6);
    expect(fistRes.dps).toBeCloseTo(21.111111, 4);
    expect(fistRes.hitsToKillCeil).toBe(400);
  });

  it('calculates Broodmother phase-by-phase resistance shifts', () => {
    const broodmother = ENEMY_BY_ID['broodmother'];
    const coaltana = WEAPON_BY_ID['spicy-coaltana'];
    const res = calculateMatchup(
      coaltana,
      broodmother,
      'Mighty',
      DEFAULT_CALC_SETTINGS,
    );

    expect(res.phaseBreakdowns).toHaveLength(4);
    // Phase 1 is weak to Spicy (1.25), Phase 4 resists Spicy (0.3515625)
    expect(res.phaseBreakdowns[0].finalDamage).toBeGreaterThan(
      res.phaseBreakdowns[3].finalDamage,
    );
    expect(res.phaseBreakdowns[3].isMinDamage).toBe(true);
    expect(res.hitsToKillCeil).toBeGreaterThan(0);
  });
});

describe('Buff & Tier Limiter Filtering', () => {
  it('respects tierLimiter and applies weapon-specific buffs only when eligible', () => {
    const wolfSpider = ENEMY_BY_ID['wolf-spider'];
    const settingsT2 = {
      ...DEFAULT_CALC_SETTINGS,
      tierLimiter: 2 as const,
    };

    const topT2 = getTopWeaponsForEnemy(wolfSpider, WEAPONS, settingsT2);
    expect(topT2.every((item) => item.weapon.tier !== 3)).toBe(true);

    const settingsWithBuffs = {
      ...DEFAULT_CALC_SETTINGS,
      buffs: {
        ...DEFAULT_CALC_SETTINGS.buffs,
        liquidRage: true,
        barbarianRank: 3 as const,
        fireAntShield: true,
      },
    };

    // Club of the Mother Demon is 2H (no shield), gets Barbarian + Liquid Rage
    const clubRes = calculateMatchup(
      WEAPON_BY_ID['club-of-the-mother-demon'],
      wolfSpider,
      'Spicy',
      settingsWithBuffs,
    );
    expect(clubRes.activeBuffs).toContain('Liquid Rage (+10% DMG)');
    expect(clubRes.activeBuffs).toContain('Barbarian R3 (+25% Club DMG)');
    expect(clubRes.activeBuffs).not.toContain('Fire Ant Shield (+15% 1H DMG)');

    // Pinch Whacker is 1H Club, gets Liquid Rage + Barbarian + Fire Ant Shield
    const pinchRes = calculateMatchup(
      WEAPON_BY_ID['pinch-whacker'],
      wolfSpider,
      'Spicy',
      settingsWithBuffs,
    );
    expect(pinchRes.activeBuffs).toContain('Fire Ant Shield (+15% 1H DMG)');
    expect(pinchRes.activeBuffs).toContain('Barbarian R3 (+25% Club DMG)');
  });
});
