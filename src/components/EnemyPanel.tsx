import { Bug, Heart, Search, Shield, Skull } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Enemy, ResistanceProfile } from '../data';
import { TierBadge } from './badges';

interface EnemyPanelProps {
  enemies: readonly Enemy[];
  selectedEnemy: Enemy;
  onSelectEnemy: (enemyId: string) => void;
}

const RESISTANCE_LABELS: readonly (keyof ResistanceProfile)[] = [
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
];

function getResistanceStyle(val: number): string {
  if (val === 0) {
    return 'border-zinc-300 bg-zinc-100 text-zinc-500 dark:border-zinc-700/70 dark:bg-zinc-900/80 dark:text-zinc-500';
  }
  if (val > 1) {
    return 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300';
  }
  if (val < 1) {
    return 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/35 dark:bg-rose-500/10 dark:text-rose-300';
  }
  return 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400';
}

function formatMultiplier(val: number): string {
  return `${Number(val.toFixed(2))}x`;
}

export function EnemyPanel({
  enemies,
  selectedEnemy,
  onSelectEnemy,
}: EnemyPanelProps) {
  const [query, setQuery] = useState('');

  const filteredEnemies = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? enemies.filter((e) => e.name.toLowerCase().includes(q))
      : [...enemies];
    // Bosses (tier 4) first, then descending tier, then alphabetical
    return list.sort((a, b) => {
      if (a.tier !== b.tier) return b.tier - a.tier;
      return a.name.localeCompare(b.name);
    });
  }, [enemies, query]);

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-lg">
      {/* Header & Search */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {selectedEnemy.isBoss ? (
            <Skull className="h-4 w-4 text-rose-500 dark:text-rose-400" />
          ) : (
            <Bug className="h-4 w-4 text-amber-500 dark:text-amber-400" />
          )}
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Target Enemy / Boss
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          <TierBadge tier={selectedEnemy.tier} />
          {selectedEnemy.isBoss && (
            <span className="rounded border border-rose-300 bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300">
              Boss (Phased)
            </span>
          )}
          {selectedEnemy.tags.includes('Ant') && (
            <span className="rounded border border-amber-300 bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300">
              Ant
            </span>
          )}
        </div>
      </div>

      {/* Search + Select */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search boss or enemy (e.g. Broodmother, Wolf...)"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>
        <select
          value={selectedEnemy.id}
          onChange={(e) => onSelectEnemy(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
        >
          {filteredEnemies.map((enemy) => (
            <option key={enemy.id} value={enemy.id}>
              {enemy.isBoss ? '★ [BOSS] ' : `[T${enemy.tier}] `}
              {enemy.name} — {enemy.health} HP
            </option>
          ))}
        </select>
      </div>

      {/* Core Stats */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950/70">
          <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
            <Heart className="h-3 w-3 text-rose-500 dark:text-rose-400" />
            <span>Health</span>
          </div>
          <div className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
            {selectedEnemy.health.toLocaleString()}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950/70">
          <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
            <Shield className="h-3 w-3 text-sky-500 dark:text-sky-400" />
            <span>Flat Defense</span>
          </div>
          <div className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
            {selectedEnemy.defense}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950/70">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {selectedEnemy.isBoss ? 'Avg All Resist' : 'All Resist'}
          </div>
          <div className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
            {Number(selectedEnemy.allResist.toFixed(3))}x
          </div>
        </div>
      </div>

      {/* Resistance Matrix */}
      <div>
        <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <span>
            {selectedEnemy.isBoss
              ? 'Average Resistances (Phase details on the right)'
              : 'Weaknesses & Resistances'}
          </span>
          <span className="text-[10px]">
            <span className="text-emerald-600 dark:text-emerald-300">
              ● Weak (&gt;1x)
            </span>{' '}
            <span className="ml-1.5 text-rose-600 dark:text-rose-300">
              ● Resist (&lt;1x)
            </span>
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-2 xl:grid-cols-3">
          {RESISTANCE_LABELS.map((key) => {
            const val = selectedEnemy.resistances[key];
            return (
              <div
                key={key}
                className={`flex items-center justify-between rounded-md border px-2 py-1 text-[11px] ${getResistanceStyle(val)}`}
              >
                <span className="truncate font-medium">{key}</span>
                <span className="font-mono font-semibold">
                  {val === 0 ? 'Immune' : formatMultiplier(val)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
