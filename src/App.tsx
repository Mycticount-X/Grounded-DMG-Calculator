import { Crosshair, Moon, Sun } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { evaluateWeaponForEnemy, getAvailableUpgradePaths } from './calc';
import {
  BuffPanel,
  EnemyPanel,
  GlobalSettingsBar,
  TopWeaponsTable,
  WeaponMatchupView,
} from './components';
import {
  DEFAULT_CALC_SETTINGS,
  ENEMIES,
  ENEMY_BY_ID,
  WEAPONS,
  WEAPON_BY_ID,
  type CalcSettings,
  type UpgradePath,
} from './data';

type ThemeMode = 'dark' | 'light';

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('grounded-cychael-theme');
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage access issues
  }
  return 'dark';
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [settings, setSettings] = useState<CalcSettings>(DEFAULT_CALC_SETTINGS);
  const [showBuffPanel, setShowBuffPanel] = useState(false);

  const [selectedEnemyId, setSelectedEnemyId] = useState('director-schmector');
  const [selectedWeaponId, setSelectedWeaponId] = useState(
    'club-of-the-mother-demon',
  );
  const [selectedPath, setSelectedPath] = useState<UpgradePath>('Sour');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('grounded-cychael-theme', theme);
    } catch {
      // Ignore storage access issues
    }
  }, [theme]);

  const selectedEnemy = ENEMY_BY_ID[selectedEnemyId] ?? ENEMIES[0];
  const selectedWeapon = WEAPON_BY_ID[selectedWeaponId] ?? WEAPONS[0];

  const validWeapons = useMemo(
    () => WEAPONS.filter((w) => w.avgDamage > 0),
    [],
  );

  const handleSelectEnemy = (enemyId: string) => {
    setSelectedEnemyId(enemyId);
    const nextEnemy = ENEMY_BY_ID[enemyId];
    if (nextEnemy) {
      const evalRes = evaluateWeaponForEnemy(
        selectedWeapon,
        nextEnemy,
        settings,
      );
      setSelectedPath(evalRes.best.upgradePath);
    }
  };

  const handleSelectWeapon = (weaponId: string) => {
    setSelectedWeaponId(weaponId);
    const nextWeapon = WEAPON_BY_ID[weaponId];
    if (nextWeapon) {
      const available = getAvailableUpgradePaths(nextWeapon);
      if (!available.includes(selectedPath)) {
        setSelectedPath(available[0]);
      } else {
        const evalRes = evaluateWeaponForEnemy(
          nextWeapon,
          selectedEnemy,
          settings,
        );
        setSelectedPath(evalRes.best.upgradePath);
      }
    }
  };

  const handleSelectMatchup = (weaponId: string, bestPath: UpgradePath) => {
    setSelectedWeaponId(weaponId);
    setSelectedPath(bestPath);
  };

  const isDark = theme === 'dark';

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 p-4 sm:p-6">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/15 text-amber-600 shadow-inner dark:text-amber-400">
              <Crosshair className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Grounded Cychael
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Using Grounded 1.2 Data
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
              {ENEMIES.length} Enemies &amp; Bosses • {validWeapons.length}{' '}
              Weapons
            </div>
            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              aria-label={
                isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {isDark ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-slate-700" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Global Settings */}
        <GlobalSettingsBar
          settings={settings}
          onChange={setSettings}
          showBuffPanel={showBuffPanel}
          onToggleBuffPanel={() => setShowBuffPanel((prev) => !prev)}
        />

        {/* Collapsible Buffs Panel */}
        {showBuffPanel && (
          <BuffPanel
            buffs={settings.buffs}
            onChange={(buffs) => setSettings({ ...settings, buffs })}
          />
        )}

        {/* Main 2-Column Workspace: Enemy Info + Weapon Matchup */}
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5 xl:col-span-4">
            <EnemyPanel
              enemies={ENEMIES}
              selectedEnemy={selectedEnemy}
              onSelectEnemy={handleSelectEnemy}
            />
          </div>
          <div className="lg:col-span-7 xl:col-span-8">
            <WeaponMatchupView
              weapons={validWeapons}
              selectedWeapon={selectedWeapon}
              selectedPath={selectedPath}
              enemy={selectedEnemy}
              settings={settings}
              onSelectWeapon={handleSelectWeapon}
              onSelectPath={setSelectedPath}
            />
          </div>
        </div>

        {/* Top Weapons Ranking */}
        <TopWeaponsTable
          enemy={selectedEnemy}
          weapons={validWeapons}
          settings={settings}
          selectedWeaponId={selectedWeapon.id}
          onSelectMatchup={handleSelectMatchup}
        />
      </div>
    </div>
  );
}

export default App;
