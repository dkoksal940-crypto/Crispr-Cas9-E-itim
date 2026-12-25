import { Home, Volume2, VolumeX, Award, History } from 'lucide-react';
import type { AppView, ThemeId } from '../types/crispr';
import { ThemeSwitcher } from './ThemeSwitcher';

const VIEW_TITLES: Record<AppView, string> = {
  entry: 'Giriş',
  menu: 'Ana Menü',
  'what-is': 'CRISPR-Cas9',
  animation: 'Animasyonlu Anlatım',
  'how-it-works': 'CRISPR-Cas9',
  'mouse-story': 'Gen Düzenleme Hikâyesi',
  timeline: 'CRISPR Tarihçe Zaman Çizelgesi',
  ethics: 'Örnek Vaka ve Etik Karar Oyunu',
  quiz: 'Bilgini Test Et',
  games: "CRISPR-Cas9'u Oyunla Öğren",
  progress: 'Başarılarım ve İlerlemem',
};

interface AppHeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  totalScore: number;
  completionPercent: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  theme: ThemeId;
  onChangeTheme: (next: ThemeId) => void;
}

export function AppHeader({
  currentView,
  onNavigate,
  totalScore,
  completionPercent,
  soundEnabled,
  onToggleSound,
  theme,
  onChangeTheme,
}: AppHeaderProps) {
  return (
    <header className="theme-header sticky top-0 z-30 border-b">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate(currentView === 'menu' ? 'entry' : 'menu')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0d1f3a] px-3 py-2 text-xs sm:text-sm font-medium text-slate-100 hover:border-cyan-400/60 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Home className="w-4 h-4 text-cyan-300" />
            <span>{currentView === 'menu' ? 'Giriş' : 'Ana Menü'}</span>
          </button>

          <div className="min-w-0 hidden sm:block">
            <div className="text-sm font-semibold text-white truncate">
              {VIEW_TITLES[currentView]}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-cyan-200 hover:text-white transition-colors tabular-nums whitespace-nowrap shrink-0 px-1.5 sm:px-2 py-1.5"
            title="Başarılarım ve İlerlemem"
          >
            <Award className="w-4 h-4 text-amber-300" />
            <span className="hidden sm:inline">{totalScore} Puan</span>
          </button>

          <ThemeSwitcher theme={theme} onChange={onChangeTheme} />

          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex items-center justify-center rounded-lg border border-slate-700/80 bg-[#0d1f3a] p-2 text-slate-200 hover:border-cyan-400/60 hover:text-white transition-colors min-w-[40px] min-h-[40px]"
            aria-label={soundEnabled ? 'Sesleri kapat' : 'Sesleri aç'}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-cyan-300" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('timeline')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
              currentView === 'timeline'
                ? 'border-cyan-300 bg-cyan-400 text-[#061021]'
                : 'border-sky-500/45 bg-sky-500/15 text-sky-200 hover:border-sky-300 hover:bg-sky-500/25'
            }`}
            title="CRISPR-Cas9 Zaman Çizelgesi"
          >
            <History className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">Zaman Çizelgesi</span>
          </button>
        </div>
      </div>

      {/* Slim overall progress bar */}
      <div className="h-1 w-full bg-slate-900">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 transition-transform duration-300 origin-left"
          style={{ transform: `scaleX(${Math.max(0.02, completionPercent / 100)})` }}
          aria-label={`Genel ilerleme yüzde ${completionPercent}`}
        />
      </div>
    </header>
  );
}
