import { SlidersHorizontal, Sparkles } from 'lucide-react';
import type { BuffSettings, CalcSettings, DifficultyMode } from '../data';

interface GlobalSettingsBarProps {
  settings: CalcSettings;
  onChange: (next: CalcSettings) => void;
  showBuffPanel: boolean;
  onToggleBuffPanel: () => void;
}

const DIFFICULTIES: readonly { mode: DifficultyMode; label: string }[] = [
  { mode: 'Mild', label: 'Mild (1.25x)' },
  { mode: 'Normal', label: 'Normal (1.0x)' },
  { mode: 'Whoa', label: 'Whoa (0.75x)' },
];

function countActiveBuffs(buffs: BuffSettings): number {
  let count = 0;
  for (const [key, val] of Object.entries(buffs)) {
    if (key === 'candyTrinket') {
      if (val !== 'None') count += 1;
    } else if (typeof val === 'boolean' && val) {
      count += 1;
    } else if (typeof val === 'number' && val > 0) {
      count += 1;
    }
  }
  return count;
}

export function GlobalSettingsBar({
  settings,
  onChange,
  showBuffPanel,
  onToggleBuffPanel,
}: GlobalSettingsBarProps) {
  const activeBuffCount = countActiveBuffs(settings.buffs);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-lg">
      <div className="flex flex-wrap items-center gap-5">
        {/* Difficulty */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Difficulty
          </span>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-950">
            {DIFFICULTIES.map(({ mode, label }) => {
              const active = settings.difficulty === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChange({ ...settings, difficulty: mode })}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Weapon Level */}
        <div className="flex items-center gap-3">
          <label
            htmlFor="weapon-level-range"
            className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Weapon Lv
          </label>
          <input
            id="weapon-level-range"
            type="range"
            min={0}
            max={9}
            value={settings.weaponLevel}
            onChange={(e) =>
              onChange({ ...settings, weaponLevel: Number(e.target.value) })
            }
            className="h-1.5 w-28 cursor-pointer accent-amber-500"
          />
          <span className="inline-flex min-w-8 items-center justify-center rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
            Lv {settings.weaponLevel}
          </span>
        </div>

        {/* Tier Limiter */}
        <div className="flex items-center gap-2">
          <label
            htmlFor="tier-limiter"
            className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Max Tier
          </label>
          <select
            id="tier-limiter"
            value={settings.tierLimiter}
            onChange={(e) =>
              onChange({
                ...settings,
                tierLimiter: Number(e.target.value) as 0 | 1 | 2 | 3,
              })
            }
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value={3}>Tier 3 (All)</option>
            <option value={2}>Tier 2 &amp; below</option>
            <option value={1}>Tier 1 &amp; below</option>
            <option value={0}>Tier 0 only</option>
          </select>
        </div>
      </div>

      {/* Buffs Toggle Button */}
      <button
        type="button"
        onClick={onToggleBuffPanel}
        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
          showBuffPanel
            ? 'border-amber-500 bg-amber-500/20 text-amber-800 dark:text-amber-200'
            : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-slate-400 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800'
        }`}
      >
        <SlidersHorizontal className="h-3.5 w-3.5" />
        <span>Loadout &amp; Buffs</span>
        {activeBuffCount > 0 && (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
            <Sparkles className="h-2.5 w-2.5" />
            {activeBuffCount}
          </span>
        )}
      </button>
    </div>
  );
}
