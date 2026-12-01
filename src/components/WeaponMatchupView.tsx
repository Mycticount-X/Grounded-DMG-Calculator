import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  Layers,
  Search,
  Swords,
  Timer,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { evaluateWeaponForEnemy, getAvailableUpgradePaths } from '../calc';
import type { CalcSettings, Enemy, UpgradePath, Weapon } from '../data';
import {
  DamageTypeBadge,
  TierBadge,
  UpgradePathBadge,
  formatNum,
} from './badges';

interface WeaponMatchupViewProps {
  weapons: readonly Weapon[];
  selectedWeapon: Weapon;
  selectedPath: UpgradePath;
  enemy: Enemy;
  settings: CalcSettings;
  onSelectWeapon: (weaponId: string) => void;
  onSelectPath: (path: UpgradePath) => void;
}

export function WeaponMatchupView({
  weapons,
  selectedWeapon,
  selectedPath,
  enemy,
  settings,
  onSelectWeapon,
  onSelectPath,
}: WeaponMatchupViewProps) {
  const [weaponQuery, setWeaponQuery] = useState('');

  const filteredWeapons = useMemo(() => {
    const q = weaponQuery.trim().toLowerCase();
    return weapons
      .filter((w) => (q ? w.name.toLowerCase().includes(q) : true))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [weapons, weaponQuery]);

  const evaluation = useMemo(
    () => evaluateWeaponForEnemy(selectedWeapon, enemy, settings),
    [selectedWeapon, enemy, settings],
  );

  const availablePaths = useMemo(
    () => getAvailableUpgradePaths(selectedWeapon),
    [selectedWeapon],
  );

  const activeResult =
    evaluation.allPaths.find((r) => r.upgradePath === selectedPath) ??
    evaluation.best;

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-lg">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Swords className="h-4 w-4 text-amber-500 dark:text-amber-400" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Weapon Matchup Analyzer
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          <TierBadge tier={selectedWeapon.tier} />
          <span className="rounded border border-slate-300 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
            {selectedWeapon.category}
          </span>
          {selectedWeapon.mightyOnly && (
            <span className="rounded border border-sky-300 bg-sky-100 px-2 py-0.5 text-[11px] font-medium text-sky-800 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-300">
              Mighty Only
            </span>
          )}
        </div>
      </div>

      {/* Weapon Selector + Upgrade Path Selector */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={weaponQuery}
              onChange={(e) => setWeaponQuery(e.target.value)}
              placeholder="Search weapon (e.g. Mother Demon, Scythe, Mint...)"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
          <select
            value={selectedWeapon.id}
            onChange={(e) => onSelectWeapon(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            {filteredWeapons.map((w) => (
              <option key={w.id} value={w.id}>
                [T{w.tier}] {w.name} ({w.category})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950/70">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Upgrade Path</span>
            <span>
              Best:{' '}
              <strong className="text-emerald-600 dark:text-emerald-300">
                {evaluation.best.upgradePath}
              </strong>
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {availablePaths.map((path) => {
              const isSelected = activeResult.upgradePath === path;
              const isBest = evaluation.best.upgradePath === path;
              return (
                <button
                  key={path}
                  type="button"
                  onClick={() => onSelectPath(path)}
                  className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'border-amber-500 bg-amber-500 text-slate-950'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <span>{path}</span>
                  {isBest && !isSelected && (
                    <span className="text-[10px] text-emerald-500 dark:text-emerald-400">
                      ★
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <span>Effective Type:</span>
            {activeResult.effectiveDamageTypes.map((t) => (
              <DamageTypeBadge key={t} type={t} />
            ))}
          </div>
        </div>
      </div>

      {/* Min Damage Floor Warning */}
      {activeResult.isAnyPhaseMinDamage && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-400/60 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <strong>Minimum Damage Floor (25%) Active</strong>{' '}
            {activeResult.isAllPhasesMinDamage
              ? 'for the entire fight'
              : 'in later boss phases'}
            . Enemy defense and resistance are too high, so hits use the 25%
            Modified Base DMG floor. The <strong>Mighty</strong> path often
            performs best here.
          </div>
        </div>
      )}

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/80">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Damage / Hit (Avg)</span>
            <Flame className="h-3.5 w-3.5 text-orange-500 dark:text-orange-400" />
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {formatNum(activeResult.weightedDamagePerHit, 2)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Combo:{' '}
            {activeResult.comboHitDamages
              .map((d) => formatNum(d, 1))
              .join(' / ')}
          </div>
        </div>

        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 dark:border-amber-500/30 dark:bg-amber-500/10">
          <div className="flex items-center justify-between text-[11px] text-amber-800/80 dark:text-amber-200/80">
            <span>Hits to Kill</span>
            <Swords className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-1 text-2xl font-bold text-amber-700 dark:text-amber-300">
            {Number.isFinite(activeResult.hitsToKillCeil)
              ? `${activeResult.hitsToKillCeil} hits`
              : '—'}
          </div>
          <div className="mt-1 text-[11px] text-amber-800/70 dark:text-amber-200/70">
            Exact: {formatNum(activeResult.hitsToKillExact, 2)} hits
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/80">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>DPS &amp; TTK</span>
            <Timer className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-300">
            {activeResult.dps !== null
              ? `${formatNum(activeResult.dps, 2)}/s`
              : 'N/A'}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            TTK:{' '}
            {activeResult.ttkSeconds !== null
              ? `${formatNum(activeResult.ttkSeconds, 1)}s`
              : '—'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/80">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Stamina &amp; Stun</span>
            <Zap className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {formatNum(activeResult.staminaToKill, 0)}{' '}
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
              stam
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Stun:{' '}
            {activeResult.hitsToStun !== null
              ? `${activeResult.hitsToStun} hits (${selectedWeapon.stun}/hit)`
              : 'No stun'}
          </div>
        </div>
      </div>

      {/* 5-Path Upgrade Comparator */}
      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Upgrade Path Comparison ({selectedWeapon.name} Lv{' '}
          {settings.weaponLevel})
        </h3>
        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-[11px] uppercase text-slate-500 dark:bg-slate-950 dark:text-slate-400">
              <tr>
                <th className="px-3 py-2">Upgrade Path</th>
                <th className="px-3 py-2">Res Multi</th>
                <th className="px-3 py-2">Dmg / Hit</th>
                <th className="px-3 py-2">DPS</th>
                <th className="px-3 py-2">Hits TK</th>
                <th className="px-3 py-2">TTK (s)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800/80 dark:bg-slate-900/40">
              {evaluation.allPaths.map((res) => {
                const isBest = res.upgradePath === evaluation.best.upgradePath;
                const isSelected = res.upgradePath === activeResult.upgradePath;
                return (
                  <tr
                    key={res.upgradePath}
                    onClick={() => onSelectPath(res.upgradePath)}
                    className={`cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                      isSelected ? 'bg-amber-50 dark:bg-amber-500/10' : ''
                    }`}
                  >
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <UpgradePathBadge path={res.upgradePath} />
                        {isBest && (
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            BEST
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-600 dark:text-slate-300">
                      {formatNum(res.weightedResMulti, 4)}x
                    </td>
                    <td className="px-3 py-2 font-mono font-semibold text-slate-900 dark:text-white">
                      {formatNum(res.weightedDamagePerHit, 2)}
                    </td>
                    <td className="px-3 py-2 font-mono font-semibold text-emerald-600 dark:text-emerald-300">
                      {formatNum(res.dps, 2)}
                    </td>
                    <td className="px-3 py-2 font-mono text-amber-600 dark:text-amber-300">
                      {res.hitsToKillCeil}
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-600 dark:text-slate-300">
                      {formatNum(res.ttkSeconds, 2)}s
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Boss Phase-by-Phase Breakdown */}
      {activeResult.phaseBreakdowns.length > 1 && (
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Layers className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
            <span>Boss Phase Breakdown ({enemy.name})</span>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-[11px] uppercase text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2">Phase</th>
                  <th className="px-3 py-2">Phase HP</th>
                  <th className="px-3 py-2">All Resist</th>
                  <th className="px-3 py-2">Res Multi</th>
                  <th className="px-3 py-2">Dmg / Hit</th>
                  <th className="px-3 py-2">Hits</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800/80 dark:bg-slate-900/40">
                {activeResult.phaseBreakdowns.map((p) => (
                  <tr key={p.phase}>
                    <td className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
                      Phase {p.phase}{' '}
                      <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                        ({Math.round(p.percent * 100)}%)
                      </span>
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-600 dark:text-slate-300">
                      {formatNum(p.hpPool, 0)}
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-600 dark:text-slate-300">
                      {formatNum(p.allResist, 3)}x
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-600 dark:text-slate-300">
                      {formatNum(p.resMulti, 4)}x
                    </td>
                    <td className="px-3 py-2 font-mono font-semibold text-slate-900 dark:text-white">
                      {formatNum(p.finalDamage, 2)}
                    </td>
                    <td className="px-3 py-2 font-mono font-semibold text-amber-600 dark:text-amber-300">
                      {p.hitsCeil}{' '}
                      <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400">
                        ({formatNum(p.hitsExact, 1)})
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      {p.isMinDamage ? (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                          25% Min Floor
                        </span>
                      ) : (
                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                          Normal Scaling
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Active Buffs Applied */}
      {activeResult.activeBuffs.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-200 pt-3 dark:border-slate-800">
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Active Buffs:
          </span>
          {activeResult.activeBuffs.map((buff) => (
            <span
              key={buff}
              className="rounded-md border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200"
            >
              {buff}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
