export type DamageType =
  | 'General'
  | 'Smashing'
  | 'Chopping'
  | 'Stabbing'
  | 'Slashing'
  | 'Spicy'
  | 'Salty'
  | 'Fresh'
  | 'Sour'
  | 'Explosive'
  | 'Poison'
  | 'Gas'
  | 'Bleed'
  | 'TrueDamage'
  | 'Digging'
  | 'Repair'
  | 'Ranged';

export type CandyUpgradePath = 'Spicy' | 'Salty' | 'Fresh' | 'Sour';
export type UpgradePath = 'Mighty' | CandyUpgradePath;

export type DifficultyMode = 'Mild' | 'Normal' | 'Whoa';

export type WeaponCategory =
  | 'Sword'
  | 'Dagger'
  | 'Spear'
  | 'Axe'
  | 'Hammer'
  | 'Club'
  | 'Bow'
  | 'Staff'
  | 'Unarmed'
  | 'Shovel'
  | 'Bomb'
  | 'Trap'
  | 'Turret'
  | 'Repair'
  | 'None';

export type WeaponTier = 0 | 1 | 2 | 3 | 'u';

export interface Weapon {
  id: string;
  name: string;
  codeName: string;
  tier: WeaponTier;
  /** Primary damage type; never replaced by candy upgrades. */
  dmgType1: DamageType | null;
  /** Secondary damage type; replaced when applying a candy upgrade. */
  dmgType2: DamageType | null;
  category: WeaponCategory;
  isRotten: boolean;
  isBossWeapon: boolean;
  /** Individual hit damages in a standard combo (e.g. [53, 105, 158]). */
  comboDamages: number[];
  /** Average damage across the combo (BaseDamage). */
  avgDamage: number;
  /** Average seconds per hit in the full combo (null if TBI / throwable / non-swing). */
  attackTime: number | null;
  stun: number;
  chargeDamage: number;
  chargeStun: number;
  /** Full charge animation time in seconds (Real Ch Time 1.1). */
  chargeTime: number;
  stamina: number;
  range: number;
  durability: number | null;
  statusEffect: string | null;
  selfBuff: string | null;
  /** If true, weapon can only be upgraded along the Mighty path. */
  mightyOnly: boolean;
  /** Whether a 1H shield (e.g. Fire Ant Shield) can be equipped with this weapon. */
  worksWithShield: boolean;
  /** Extra innate crit chance (e.g. Stinger Spear = 0.01). */
  innateCritChance: number;
  /** Extra innate crit damage multiplier bonus (e.g. Scythe of Blossoms = 1.0 -> 2.7 total). */
  innateCritDamageBonus: number;
  /** Base flat proc damage listed in spreadsheet (e.g. Pinch Whacker = 0.75). */
  flatProcDamage: number;
}

export interface ThrownWeapon {
  id: string;
  name: string;
  codeName: string;
  tier: WeaponTier;
  dmgType1: DamageType | null;
  dmgType2: DamageType | null;
  avgDamage: number;
  stun: number;
  stamina: number;
  range: number;
  statusEffect: string | null;
}

export type EnemyTag = 'Ant' | 'Phased';

export interface ResistanceProfile {
  General: number;
  Smashing: number;
  Chopping: number;
  Stabbing: number;
  Slashing: number;
  Spicy: number;
  Salty: number;
  Fresh: number;
  Sour: number;
  Explosive: number;
  Poison: number;
  Gas: number;
  Bleed: number;
}

export interface Enemy {
  id: string;
  name: string;
  tier: 0 | 1 | 2 | 3 | 4;
  health: number;
  defense: number;
  allResist: number;
  resistances: ResistanceProfile;
  tags: EnemyTag[];
  isBoss: boolean;
}

export interface BossPhase {
  enemyId: string;
  enemyName: string;
  phase: number;
  totalPhases: number;
  /** Fraction of boss max HP spent in this phase (e.g. 0.2 = 20%). */
  percent: number;
  health: number;
  defense: number;
  allResist: number;
  resistances: ResistanceProfile;
}

export interface StatusEffect {
  source: string;
  name: string;
  effectType: string;
  value: number;
  duration: number | 'Instant' | 'Infinite';
  interval: number | null;
  tags: string | null;
  procEffect: string | null;
  order: string;
}

export type CandyTrinketType = 'None' | CandyUpgradePath;

export interface BuffSettings {
  // Consumables
  critMeal: boolean; // Larvagna / Spider Slider (+5% crit chance)
  liquidRage: boolean; // +10% attack damage

  // Armor sets & pieces
  antlionSet: boolean; // Bow reload / attack speed
  koiSet: boolean; // Dazzling Riposte (+20% damage taken / res reduction)
  fireAntSet: boolean; // Acid splash proc
  fireAntPieceRank: 0 | 1 | 2 | 3; // Corrosion debuff
  blackAntPieceRank: 0 | 1 | 2 | 3;
  mothPieceRank: 0 | 1 | 2 | 3; // Bow/Staff bleed
  mantisPieceRank: 0 | 1 | 2 | 3; // Bleed on crit
  broodmotherMask: boolean;
  marksmansCap: boolean; // +20% bow damage
  wizardHatSleek: boolean; // +25% staff damage
  eyepatch: boolean; // +10% attack damage
  fireAntShield: boolean; // +15% damage for 1H weapons

  // Trinkets
  candyTrinket: CandyTrinketType; // +15 flat elemental damage
  entomologistBadge: boolean; // +15% attack damage
  thorsPendant: boolean; // +1% crit chance, +10% crit dmg
  rottenBerryCharm: boolean;

  // Mutations
  coupDeGrassRank: 0 | 1 | 2; // +10% / +25% crit chance
  trapperPeeprRank: 0 | 1 | 2 | 3; // +20% / +40% / +60% crit dmg
  assassinRank: 0 | 1 | 2 | 3; // Dagger/Scythe bleed
  chopperRank: 0 | 1 | 2 | 3; // Axe resistance reduction
  barbarianRank: 0 | 1 | 2 | 3; // Club damage bonus
  whittleWizardRank: 0 | 1 | 2 | 3; // Staff bonuses
  sharpshooterBurn: boolean; // Bow crit/stamina bonus
  apexPredator: boolean; // Club of Mother Demon venom / Scythe speed
  antNihilatorRank: 0 | 1 | 2 | 3; // Bonus vs Ant enemies

  // Fist buffs
  lilFistRank: 0 | 1 | 2 | 3;
  powerDroplet: boolean;
  truffleTussle: boolean;
}

export interface CalcSettings {
  difficulty: DifficultyMode;
  /** Weapon upgrade level 0..9 */
  weaponLevel: number;
  /** Maximum weapon tier to include in recommendations (0..3) */
  tierLimiter: 0 | 1 | 2 | 3;
  buffs: BuffSettings;
}
