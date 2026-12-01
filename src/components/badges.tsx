import type { DamageType, UpgradePath, WeaponTier } from '../data';

const PATH_STYLES: Record<UpgradePath, string> = {
  Mighty: 'bg-slate-700/80 text-slate-100 border-slate-500/50',
  Spicy: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
  Salty: 'bg-amber-400/20 text-amber-200 border-amber-400/40',
  Fresh: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
  Sour: 'bg-lime-500/20 text-lime-300 border-lime-500/40',
};

const DAMAGE_TYPE_STYLES: Partial<Record<DamageType, string>> = {
  Spicy: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
  Salty: 'bg-amber-400/20 text-amber-200 border-amber-400/40',
  Fresh: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
  Sour: 'bg-lime-500/20 text-lime-300 border-lime-500/40',
  TrueDamage: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40',
  Explosive: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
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
    DAMAGE_TYPE_STYLES[type] ?? 'bg-slate-800 text-slate-300 border-slate-700';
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
      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
      : tier === 3
        ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
        : tier === 2
          ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
          : 'bg-slate-800 text-slate-300 border-slate-700';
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
