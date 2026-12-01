import { Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getTopWeaponsForEnemy, type SortMetric } from '../calc';
import type {
  CalcSettings,
  Enemy,
  UpgradePath,
  Weapon,
  WeaponCategory,
} from '../data';
import {
  DamageTypeBadge,
  TierBadge,
  UpgradePathBadge,
  formatNum,
} from './badges';

interface TopWeaponsTableProps {
  enemy: Enemy;
  weapons: readonly Weapon[];
  settings: CalcSettings;
  selectedWeaponId: string;
  onSelectMatchup: (weaponId: string, bestPath: UpgradePath) => void;
}

const CATEGORY_FILTERS: readonly (WeaponCategory | 'All')[] = [
  'All',
  'Club',
  'Sword',
  'Dagger',
  'Spear',
  'Axe',
  'Hammer',
  'Bow',
  'Staff',
  'Unarmed',
];

export function TopWeaponsTable({
  enemy,
  weapons,
  settings,
  selectedWeaponId,
  onSelectMatchup,
}: TopWeaponsTableProps) {
  const [categoryFilter, setCategoryFilter] = useState<WeaponCategory | 'All'>(
    'All',
  );
  const [sortBy, setSortBy] = useState<SortMetric>('dps');
  const [limit, setLimit] = useState<number>(25);

  const rankings = useMemo(() => {
    return getTopWeaponsForEnemy(enemy, weapons, settings, {
      categories: categoryFilter === 'All' ? undefined : [categoryFilter],
      sortBy,
      limit,
    });
  }, [enemy, weapons, settings, categoryFilter, sortBy, limit]);

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-amber-500 dark:text-amber-400" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Top Recommended Weapons vs {enemy.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Automatically picks the best upgrade path for each weapon. Click
              any row to inspect details.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as WeaponCategory | 'All')
            }
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {CATEGORY_FILTERS.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Weapon Types' : cat}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortMetric)}
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="dps">Sort: Highest DPS</option>
            <option value="ttk">Sort: Fastest TTK</option>
            <option value="damagePerHit">Sort: Damage / Hit</option>
            <option value="stamina">Sort: Lowest Stamina</option>
          </select>

          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value={10}>Top 10</option>
            <option value={25}>Top 25</option>
            <option value={0}>All</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 text-[11px] uppercase text-slate-500 dark:bg-slate-950 dark:text-slate-400">
            <tr>
              <th className="w-10 px-3 py-2.5">#</th>
              <th className="px-3 py-2.5">Weapon</th>
              <th className="px-3 py-2.5">Best Upgrade</th>
              <th className="px-3 py-2.5">Damage Types</th>
              <th className="px-3 py-2.5 text-right">Dmg / Hit</th>
              <th className="px-3 py-2.5 text-right">DPS</th>
              <th className="px-3 py-2.5 text-right">Hits TK</th>
              <th className="px-3 py-2.5 text-right">TTK</th>
              <th className="px-3 py-2.5 text-right">Stamina TK</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
            {rankings.map((entry, idx) => {
              const { weapon, best } = entry;
              const isSelected = weapon.id === selectedWeaponId;
              return (
                <tr
                  key={weapon.id}
                  onClick={() => onSelectMatchup(weapon.id, best.upgradePath)}
                  className={`cursor-pointer transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/70 ${
                    isSelected
                      ? 'bg-amber-50 dark:bg-amber-500/15'
                      : 'bg-white dark:bg-slate-900/30'
                  }`}
                >
                  <td className="px-3 py-2 font-mono text-slate-500 dark:text-slate-400">
                    {idx + 1}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <TierBadge tier={weapon.tier} />
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {weapon.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {weapon.category}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <UpgradePathBadge path={best.upgradePath} />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-1">
                      {best.effectiveDamageTypes.map((type) => (
                        <DamageTypeBadge key={type} type={type} />
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-slate-700 dark:text-slate-200">
                    {formatNum(best.weightedDamagePerHit, 2)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-bold text-emerald-600 dark:text-emerald-300">
                    {formatNum(best.dps, 2)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-semibold text-amber-600 dark:text-amber-300">
                    {best.hitsToKillCeil}
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-slate-600 dark:text-slate-300">
                    {best.ttkSeconds !== null
                      ? `${formatNum(best.ttkSeconds, 1)}s`
                      : '—'}
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-slate-500 dark:text-slate-400">
                    {formatNum(best.staminaToKill, 0)}
                  </td>
                </tr>
              );
            })}
            {rankings.length === 0 && (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-6 text-center text-xs text-slate-500 dark:text-slate-400"
                >
                  No weapons match the current Tier / Category filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
