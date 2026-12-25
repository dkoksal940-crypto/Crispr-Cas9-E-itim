import { useEffect, useState } from 'react';
import { ArrowRight, Play, Eye, Scissors, Volume2, VolumeX } from 'lucide-react';
import { DnaHero3D } from './DnaHero3D';
import { ThemeSwitcher } from './ThemeSwitcher';
import type { ThemeId } from '../types/crispr';

interface EntryScreenProps {
  onEnterMenu: () => void;
  onStartAnimation: () => void;
  totalScore: number;
  completionPercent: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  theme: ThemeId;
  onChangeTheme: (next: ThemeId) => void;
}

export function EntryScreen({
  onEnterMenu,
  onStartAnimation,
  totalScore,
  completionPercent,
  soundEnabled,
  onToggleSound,
  theme,
  onChangeTheme,
}: EntryScreenProps) {
  const [highlightTarget, setHighlightTarget] = useState(true);
  const [showCas9, setShowCas9] = useState(true);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'BUTTON' || tag === 'A') return;
        e.preventDefault();
        onEnterMenu();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onEnterMenu]);

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden flex flex-col"
      style={{
        backgroundColor: 'var(--app-bg)',
        backgroundImage: 'var(--app-bg-gradient)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Top minimal bar */}
      <header className="relative z-20 flex items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
        <div className="flex items-center gap-3 min-w-0">
          <svg
            width="30"
            height="30"
            viewBox="0 0 36 36"
            fill="none"
            className="shrink-0"
            aria-hidden="true"
          >
            <path
              d="M11 4C11 11 25 13 25 18C25 23 11 25 11 32"
              stroke="#22d3ee"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M25 4C25 11 11 13 11 18C11 23 25 25 25 32"
              stroke="#a78bfa"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <line x1="13" y1="8" x2="23" y2="8" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" />
            <line x1="13.5" y1="18" x2="22.5" y2="18" stroke="#f43f5e" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="13" y1="28" x2="23" y2="28" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="text-base sm:text-lg font-semibold tracking-tight text-white whitespace-nowrap">
            CRISPR-Cas9
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeSwitcher theme={theme} onChange={onChangeTheme} />
          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-[#0d1f3a]/90 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/60 hover:text-white transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            aria-label={soundEnabled ? 'Sesleri kapat' : 'Sesleri aç'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-300" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Ses Açık' : 'Ses Kapalı'}</span>
          </button>
        </div>
      </header>

      {/* Main split hero (stacked gracefully on portrait / mobile screens) */}
      <main className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 px-5 pb-8 pt-2 sm:px-8 lg:px-12 max-w-[1400px] w-full mx-auto">
        {/* Left copy zone */}
        <section className="lg:col-span-6 order-2 lg:order-1 flex flex-col items-start text-left space-y-6 animate-fade-in-up">
          <div className="text-xs sm:text-sm text-cyan-300 tracking-wide font-medium">
            Lise Düzeyi · Etkileşimli · Çevrimdışı Eğitim Platformu
          </div>

          <h1
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.08]"
            style={{ textWrap: 'balance' }}
          >
            DNA’nın dilini keşfet,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-400">
              CRISPR-Cas9
            </span>{' '}
            ile öğren.
          </h1>

          <p className="max-w-xl text-base sm:text-lg text-slate-300 leading-relaxed">
            Fare modeli üzerinden 7 aşamalı animasyonlu anlatım, 14 etkileşimli konu kartı,
            5+ eğitici oyun ve 60 soruluk bilgi havuzuyla gen düzenlemenin bilimsel temellerini
            adım adım keşfet.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={onEnterMenu}
              className="inline-flex items-center justify-center gap-2.5 rounded-lg bg-cyan-400 px-6 py-3.5 text-sm sm:text-base font-semibold text-[#061021] hover:bg-cyan-300 transition-colors shadow-lg shadow-cyan-500/20 whitespace-nowrap w-full sm:w-auto min-h-[48px]"
            >
              <span>Ana Menüye Geç</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onStartAnimation}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-600/80 bg-[#0d1e38]/90 px-5 py-3.5 text-sm sm:text-base font-medium text-slate-100 hover:border-violet-400/70 hover:bg-[#13294b] transition-colors whitespace-nowrap w-full sm:w-auto min-h-[48px]"
            >
              <Play className="w-4 h-4 text-violet-300" />
              <span>Animasyonu İzle</span>
            </button>
          </div>

          {/* Unboxed clean metadata summary */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-3 border-t border-slate-800/80 w-full max-w-lg text-xs sm:text-sm text-slate-400 tabular-nums">
            <span>7 Bölüm</span>
            <span aria-hidden="true">·</span>
            <span>5+ Eğitici Oyun</span>
            <span aria-hidden="true">·</span>
            <span>60 Soru</span>
            <span aria-hidden="true">·</span>
            <span>
              {totalScore > 0 ? `Mevcut Puan: ${totalScore} (%${completionPercent})` : 'İnternetsiz Çalışır'}
            </span>
          </div>
        </section>

        {/* Right 3D interactive DNA stage */}
        <section className="lg:col-span-6 order-1 lg:order-2 flex flex-col items-center justify-center w-full">
          <div className="relative w-full h-[300px] sm:h-[400px] lg:h-[560px]">
            <DnaHero3D highlightTarget={highlightTarget} showCas9={showCas9} />

            {/* Minimal bottom-center 3D toggle controls (no side occlusion, no backdrop-filter over WebGL) */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-lg border border-slate-700/80 bg-[#0a172d]/95 p-1">
              <button
                type="button"
                onClick={() => setHighlightTarget((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  highlightTarget
                    ? 'bg-rose-500/20 text-rose-200 border border-rose-500/40'
                    : 'text-slate-300 hover:text-white border border-transparent'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Hedef Gen</span>
              </button>
              <button
                type="button"
                onClick={() => setShowCas9((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  showCas9
                    ? 'bg-violet-500/20 text-violet-200 border border-violet-500/40'
                    : 'text-slate-300 hover:text-white border border-transparent'
                }`}
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>Cas9 Kompleksi</span>
              </button>
            </div>
          </div>

          {/* Color legend (unboxed clean text) */}
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
              Hedef Gen
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              PAM (NGG)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-teal-400" />
              Rehber RNA
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
              Cas9
            </span>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-slate-800/70 px-5 py-3.5 sm:px-8 lg:px-12 text-center text-xs text-slate-400">
        <span>
          Uygulamanın ilerlemesine büyük katkı sağlayan{' '}
          <strong className="font-semibold text-slate-200">Dr. Öğr. Üyesi Ali Mertcan KÖSE’ye</strong>{' '}
          yaptığı bu katkılar için teşekkür ederiz. Detaylar için:{' '}
          <a
            href="https://w3.sdu.edu.tr/personel/14658/dr-ogr-uyesi-ali-mertcan-kose"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-300 underline underline-offset-2 hover:text-cyan-200 break-all"
          >
            https://w3.sdu.edu.tr/personel/14658/dr-ogr-uyesi-ali-mertcan-kose
          </a>
        </span>
      </footer>
    </div>
  );
}
