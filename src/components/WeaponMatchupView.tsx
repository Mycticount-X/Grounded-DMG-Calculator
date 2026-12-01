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
    <section className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Swords className="h-4 w-4 text-amber-400" />
          <h2 className="text-sm font-semibold text-white">
            Weapon Matchup Analyzer
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          <TierBadge tier={selectedWeapon.tier} />
          <span className="rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-[11px] font-medium text-slate-300">
            {selectedWeapon.category}
          </span>
          {selectedWeapon.mightyOnly && (
            <span className="rounded border border-sky-500/40 bg-sky-500/15 px-2 py-0.5 text-[11px] font-medium text-sky-300">
              Mighty Only
            </span>
          )}
        </div>
      </div>

      {/* Weapon Selector + Upgrade Path Selector */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={weaponQuery}
              onChange={(e) => setWeaponQuery(e.target.value)}
              placeholder="Cari senjata (mis. Mother Demon, Scythe, Mint...)"
              className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>
          <select
            value={selectedWeapon.id}
            onChange={(e) => onSelectWeapon(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-medium text-white focus:border-amber-500 focus:outline-none"
          >
            {filteredWeapons.map((w) => (
              <option key={w.id} value={w.id}>
                [T{w.tier}] {w.name} ({w.category})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Jalur Upgrade</span>
            <span>
              Best:{' '}
              <strong className="text-emerald-300">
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
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span>{path}</span>
                  {isBest && !isSelected && (
                    <span className="text-[10px] text-emerald-400">★</span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
            <span>Effective Type:</span>
            {activeResult.effectiveDamageTypes.map((t) => (
              <DamageTypeBadge key={t} type={t} />
            ))}
          </div>
        </div>
      </div>

      {/* Min Damage Floor Warning */}
      {activeResult.isAnyPhaseMinDamage && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <strong>Minimum Damage Floor (25%) Aktif</strong>{' '}
            {activeResult.isAllPhasesMinDamage
              ? 'di seluruh pertarungan'
              : 'di fase akhir boss'}
            . Defense &amp; resistance musuh terlalu tebal sehingga serangan
            memakai batas minimal (25% Modified Base DMG). Jalur{' '}
            <strong>Mighty</strong> sering unggul pada kondisi ini.
          </div>
        </div>
      )}

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Damage / Hit (Avg)</span>
            <Flame className="h-3.5 w-3.5 text-orange-400" />
          </div>
          <div className="mt-1 text-2xl font-bold text-white">
            {formatNum(activeResult.weightedDamagePerHit, 2)}
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Combo:{' '}
            {activeResult.comboHitDamages
              .map((d) => formatNum(d, 1))
              .join(' / ')}
          </div>
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
          <div className="flex items-center justify-between text-[11px] text-amber-200/80">
            <span>Hits to Kill</span>
            <Swords className="h-3.5 w-3.5 text-amber-400" />
          </div>
          <div className="mt-1 text-2xl font-bold text-amber-300">
            {Number.isFinite(activeResult.hitsToKillCeil)
              ? `${activeResult.hitsToKillCeil} hits`
              : '—'}
          </div>
          <div className="mt-1 text-[11px] text-amber-200/70">
            Exact: {formatNum(activeResult.hitsToKillExact, 2)} hits
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>DPS &amp; TTK</span>
            <Timer className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <div className="mt-1 text-2xl font-bold text-emerald-300">
            {activeResult.dps !== null
              ? `${formatNum(activeResult.dps, 2)}/s`
              : 'N/A'}
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            TTK:{' '}
            {activeResult.ttkSeconds !== null
              ? `${formatNum(activeResult.ttkSeconds, 1)}s`
              : '—'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Stamina &amp; Stun</span>
            <Zap className="h-3.5 w-3.5 text-cyan-400" />
          </div>
          <div className="mt-1 text-2xl font-bold text-white">
            {formatNum(activeResult.staminaToKill, 0)}{' '}
            <span className="text-xs font-normal text-slate-400">stam</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Stun:{' '}
            {activeResult.hitsToStun !== null
              ? `${activeResult.hitsToStun} hits (${selectedWeapon.stun}/hit)`
              : 'No stun'}
          </div>
        </div>
      </div>

      {/* 5-Path Upgrade Comparator */}
      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Perbandingan Jalur Upgrade ({selectedWeapon.name} Lv{' '}
          {settings.weaponLevel})
        </h3>
        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[11px] uppercase text-slate-400">
              <tr>
                <th className="px-3 py-2">Upgrade Path</th>
                <th className="px-3 py-2">Res Multi</th>
                <th className="px-3 py-2">Dmg / Hit</th>
                <th className="px-3 py-2">DPS</th>
                <th className="px-3 py-2">Hits TK</th>
                <th className="px-3 py-2">TTK (s)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-slate-900/40">
              {evaluation.allPaths.map((res) => {
                const isBest = res.upgradePath === evaluation.best.upgradePath;
                const isSelected = res.upgradePath === activeResult.upgradePath;
                return (
                  <tr
                    key={res.upgradePath}
                    onClick={() => onSelectPath(res.upgradePath)}
                    className={`cursor-pointer transition-colors hover:bg-slate-800/60 ${
                      isSelected ? 'bg-amber-500/10' : ''
                    }`}
                  >
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <UpgradePathBadge path={res.upgradePath} />
                        {isBest && (
                          <span className="text-[10px] font-bold text-emerald-400">
                            BEST
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-300">
                      {formatNum(res.weightedResMulti, 4)}x
                    </td>
                    <td className="px-3 py-2 font-mono font-semibold text-white">
                      {formatNum(res.weightedDamagePerHit, 2)}
                    </td>
                    <td className="px-3 py-2 font-mono font-semibold text-emerald-300">
                      {formatNum(res.dps, 2)}
                    </td>
                    <td className="px-3 py-2 font-mono text-amber-300">
                      {res.hitsToKillCeil}
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-300">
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
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Layers className="h-3.5 w-3.5 text-rose-400" />
            <span>Breakdown Per Fase Boss ({enemy.name})</span>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-[11px] uppercase text-slate-400">
                <tr>
                  <th className="px-3 py-2">Fase</th>
                  <th className="px-3 py-2">HP Fase</th>
                  <th className="px-3 py-2">All Resist</th>
                  <th className="px-3 py-2">Res Multi</th>
                  <th className="px-3 py-2">Dmg / Hit</th>
                  <th className="px-3 py-2">Hits</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-900/40">
                {activeResult.phaseBreakdowns.map((p) => (
                  <tr key={p.phase}>
                    <td className="px-3 py-2 font-semibold text-white">
                      Fase {p.phase}{' '}
                      <span className="text-[11px] font-normal text-slate-400">
                        ({Math.round(p.percent * 100)}%)
                      </span>
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-300">
                      {formatNum(p.hpPool, 0)}
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-300">
                      {formatNum(p.allResist, 3)}x
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-300">
                      {formatNum(p.resMulti, 4)}x
                    </td>
                    <td className="px-3 py-2 font-mono font-semibold text-white">
                      {formatNum(p.finalDamage, 2)}
                    </td>
                    <td className="px-3 py-2 font-mono font-semibold text-amber-300">
                      {p.hitsCeil}{' '}
                      <span className="text-[10px] font-normal text-slate-400">
                        ({formatNum(p.hitsExact, 1)})
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      {p.isMinDamage ? (
                        <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                          25% Min Floor
                        </span>
                      ) : (
                        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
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
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-800 pt-3">
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            Buff Aktif:
          </span>
          {activeResult.activeBuffs.map((buff) => (
            <span
              key={buff}
              className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-200"
            >
              {buff}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
