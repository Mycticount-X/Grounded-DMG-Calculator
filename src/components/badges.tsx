import type { DamageType, UpgradePath, WeaponTier } from '../data';

const PATH_STYLES: Record<UpgradePath, string> = {
  Mighty:
    'border-slate-300 bg-slate-200 text-slate-800 dark:border-slate-500/50 dark:bg-slate-700/80 dark:text-slate-100',
  Spicy:
    'border-orange-300 bg-orange-100 text-orange-800 dark:border-orange-500/40 dark:bg-orange-500/20 dark:text-orange-300',
  Salty:
    'border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-400/40 dark:bg-amber-400/20 dark:text-amber-200',
  Fresh:
    'border-cyan-300 bg-cyan-100 text-cyan-800 dark:border-cyan-500/40 dark:bg-cyan-500/20 dark:text-cyan-300',
  Sour: 'border-lime-300 bg-lime-100 text-lime-800 dark:border-lime-500/40 dark:bg-lime-500/20 dark:text-lime-300',
};

const DAMAGE_TYPE_STYLES: Partial<Record<DamageType, string>> = {
  Spicy:
    'border-orange-300 bg-orange-100 text-orange-800 dark:border-orange-500/40 dark:bg-orange-500/20 dark:text-orange-300',
  Salty:
    'border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-400/40 dark:bg-amber-400/20 dark:text-amber-200',
  Fresh:
    'border-cyan-300 bg-cyan-100 text-cyan-800 dark:border-cyan-500/40 dark:bg-cyan-500/20 dark:text-cyan-300',
  Sour: 'border-lime-300 bg-lime-100 text-lime-800 dark:border-lime-500/40 dark:bg-lime-500/20 dark:text-lime-300',
  TrueDamage:
    'border-fuchsia-300 bg-fuchsia-100 text-fuchsia-800 dark:border-fuchsia-500/40 dark:bg-fuchsia-500/20 dark:text-fuchsia-300',
  Explosive:
    'border-rose-300 bg-rose-100 text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/20 dark:text-rose-300',
};

export function UpgradePathBadge({ path }: { path: UpgradePath }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${PATH_STYLES[path]}`}
    >
      {path}
    </span>
  );
}

export function DamageTypeBadge({ type }: { type: DamageType }) {
  const style =
    DAMAGE_TYPE_STYLES[type] ??
    'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';
  return (
    <span
      className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-medium ${style}`}
    >
      {type}
    </span>
  );
}

export function TierBadge({ tier }: { tier: WeaponTier | 4 }) {
  const label = tier === 'u' ? 'U' : `T${tier}`;
  const style =
    tier === 4
      ? 'border-rose-300 bg-rose-100 text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/20 dark:text-rose-300'
      : tier === 3
        ? 'border-purple-300 bg-purple-100 text-purple-800 dark:border-purple-500/40 dark:bg-purple-500/20 dark:text-purple-300'
        : tier === 2
          ? 'border-sky-300 bg-sky-100 text-sky-800 dark:border-sky-500/40 dark:bg-sky-500/20 dark:text-sky-300'
          : 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';
  return (
    <span
      className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-semibold ${style}`}
    >
      {label}
    </span>
  );
}

export function formatNum(value: number | null, decimals = 1): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return value.toFixed(decimals);
}
