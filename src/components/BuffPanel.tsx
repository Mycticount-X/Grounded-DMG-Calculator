import { RotateCcw } from 'lucide-react';
import {
  DEFAULT_BUFF_SETTINGS,
  type BuffSettings,
  type CandyTrinketType,
} from '../data';

interface BuffPanelProps {
  buffs: BuffSettings;
  onChange: (next: BuffSettings) => void;
}

function ToggleChip({
  label,
  hint,
  checked,
  onToggle,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onToggle: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onToggle(!checked)}
      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
        checked
          ? 'border-amber-500/60 bg-amber-500/15 text-amber-950 dark:text-amber-100'
          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300 dark:hover:border-slate-700'
      }`}
    >
      <div>
        <div className="font-medium">{label}</div>
        {hint && (
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {hint}
          </div>
        )}
      </div>
      <span
        className={`ml-2 h-2.5 w-2.5 shrink-0 rounded-full ${
          checked
            ? 'bg-amber-500 shadow-[0_0_8px_#f59e0b] dark:bg-amber-400'
            : 'bg-slate-300 dark:bg-slate-700'
        }`}
      />
    </button>
  );
}

function RankSelector<T extends 0 | 1 | 2 | 3>({
  label,
  hint,
  value,
  maxRank,
  onChange,
}: {
  label: string;
  hint: string;
  value: T;
  maxRank: 2 | 3;
  onChange: (next: T) => void;
}) {
  const ranks = maxRank === 2 ? ([0, 1, 2] as const) : ([0, 1, 2, 3] as const);

  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/70">
      <div>
        <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
          {label}
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400">
          {hint}
        </div>
      </div>
      <div className="inline-flex rounded-md border border-slate-200 bg-slate-200/70 p-0.5 dark:border-slate-800 dark:bg-slate-900">
        {ranks.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => onChange(r as T)}
            className={`rounded px-2 py-0.5 text-[11px] font-semibold transition-colors ${
              value === r
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {r === 0 ? 'Off' : `R${r}`}
          </button>
        ))}
      </div>
    </div>
  );
}

export function BuffPanel({ buffs, onChange }: BuffPanelProps) {
  const update = <K extends keyof BuffSettings>(
    key: K,
    val: BuffSettings[K],
  ) => {
    onChange({ ...buffs, [key]: val });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-lg">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Loadout, Armor, Trinkets &amp; Mutations
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Buffs automatically apply only to eligible weapons and enemies.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange({ ...DEFAULT_BUFF_SETTINGS })}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-slate-400 hover:text-slate-950 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {/* Column 1: Consumables & Trinkets */}
        <div className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Consumables &amp; Trinkets
          </div>
          <ToggleChip
            label="Liquid Rage"
            hint="+10% Attack Damage"
            checked={buffs.liquidRage}
            onToggle={(v) => update('liquidRage', v)}
          />
          <ToggleChip
            label="Larvagna / Spider Slider"
            hint="+5% Crit Chance"
            checked={buffs.critMeal}
            onToggle={(v) => update('critMeal', v)}
          />
          <ToggleChip
            label="Entomologist Badge"
            hint="+15% Attack Damage"
            checked={buffs.entomologistBadge}
            onToggle={(v) => update('entomologistBadge', v)}
          />
          <ToggleChip
            label="Thor's Pendant"
            hint="+1% Crit Chance, +10% Crit DMG"
            checked={buffs.thorsPendant}
            onToggle={(v) => update('thorsPendant', v)}
          />
          <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/70">
            <div>
              <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                Candy Trinket
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                +15 Flat Elemental DMG
              </div>
            </div>
            <select
              value={buffs.candyTrinket}
              onChange={(e) =>
                update('candyTrinket', e.target.value as CandyTrinketType)
              }
              className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="None">None</option>
              <option value="Spicy">Spicy (Hot Cha)</option>
              <option value="Salty">Salty (Salt Crystal)</option>
              <option value="Fresh">Fresh (Ice Cap)</option>
              <option value="Sour">Sour (Wormhole)</option>
            </select>
          </div>
        </div>

        {/* Column 2: Armor & Shield */}
        <div className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Armor &amp; Shield
          </div>
          <ToggleChip
            label="Fire Ant Shield"
            hint="+15% DMG (1H weapons only)"
            checked={buffs.fireAntShield}
            onToggle={(v) => update('fireAntShield', v)}
          />
          <ToggleChip
            label="Eyepatch"
            hint="+10% Attack Damage"
            checked={buffs.eyepatch}
            onToggle={(v) => update('eyepatch', v)}
          />
          <ToggleChip
            label="Marksman's Cap"
            hint="+20% Bow Damage"
            checked={buffs.marksmansCap}
            onToggle={(v) => update('marksmansCap', v)}
          />
          <ToggleChip
            label="Wizard Hat (Sleek)"
            hint="+25% Staff Damage"
            checked={buffs.wizardHatSleek}
            onToggle={(v) => update('wizardHatSleek', v)}
          />
          <ToggleChip
            label="Koi Set"
            hint="+20% Enemy Res Reduction"
            checked={buffs.koiSet}
            onToggle={(v) => update('koiSet', v)}
          />
          <ToggleChip
            label="Antlion Set"
            hint="+35% Bow Reload Speed"
            checked={buffs.antlionSet}
            onToggle={(v) => update('antlionSet', v)}
          />
          <RankSelector
            label="Fire Ant Piece"
            hint="Corrosion (+15% Res Red.)"
            value={buffs.fireAntPieceRank}
            maxRank={3}
            onChange={(v) => update('fireAntPieceRank', v)}
          />
        </div>

        {/* Column 3: Mutations */}
        <div className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Mutations
          </div>
          <RankSelector
            label="Coup de Grass"
            hint="+10% / +25% Crit Chance"
            value={buffs.coupDeGrassRank}
            maxRank={2}
            onChange={(v) => update('coupDeGrassRank', v)}
          />
          <RankSelector
            label="Trapper PEEP.R"
            hint="+20% / +40% / +60% Crit DMG"
            value={buffs.trapperPeeprRank}
            maxRank={3}
            onChange={(v) => update('trapperPeeprRank', v)}
          />
          <RankSelector
            label="Barbarian"
            hint="Club DMG +15% / +20% / +25%"
            value={buffs.barbarianRank}
            maxRank={3}
            onChange={(v) => update('barbarianRank', v)}
          />
          <RankSelector
            label="Chopper"
            hint="Axe Res Reduction +10/15/20%"
            value={buffs.chopperRank}
            maxRank={3}
            onChange={(v) => update('chopperRank', v)}
          />
          <RankSelector
            label="Ant-nihilator"
            hint="+5/15/25% DMG vs Ant"
            value={buffs.antNihilatorRank}
            maxRank={3}
            onChange={(v) => update('antNihilatorRank', v)}
          />
          <ToggleChip
            label="Apex Predator"
            hint="+25% Scythe Attack Speed"
            checked={buffs.apexPredator}
            onToggle={(v) => update('apexPredator', v)}
          />
        </div>
      </div>
    </div>
  );
}
