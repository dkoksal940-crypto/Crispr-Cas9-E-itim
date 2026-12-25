import { useEffect, useRef, useState } from 'react';
import { Palette, Check, ChevronDown } from 'lucide-react';
import type { ThemeId } from '../types/crispr';

export interface ThemeOption {
  id: ThemeId;
  label: string;
  desc: string;
  swatch: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'vision',
    label: 'Apple Vision',
    desc: 'Buzlu uzamsal cam',
    swatch: 'linear-gradient(135deg, #38bdf8, #a855f7)',
  },
  {
    id: 'lab-light',
    label: 'Açık Tema',
    desc: 'Ferah beyaz görünüm',
    swatch: 'linear-gradient(135deg, #f8fbff, #0284c7)',
  },
  {
    id: 'genomic-navy',
    label: 'Genomik Lacivert',
    desc: 'Klasik derin bilim',
    swatch: 'linear-gradient(135deg, #061021, #22d3ee)',
  },
  {
    id: 'amber-warm',
    label: 'Amber Editoryal',
    desc: 'Sıcak altın-koyu',
    swatch: 'linear-gradient(135deg, #1b140f, #f59e0b)',
  },
];

interface ThemeSwitcherProps {
  theme: ThemeId;
  onChange: (next: ThemeId) => void;
}

export function ThemeSwitcher({ theme, onChange }: ThemeSwitcherProps) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const current = THEME_OPTIONS.find((t) => t.id === theme) || THEME_OPTIONS[0];

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0d1f3a] px-2.5 sm:px-3 py-2 text-xs font-medium text-slate-100 hover:border-cyan-400/60 transition-colors min-h-[40px] whitespace-nowrap"
        aria-expanded={open}
        aria-label={`Tema değiştir (Şu an: ${current.label})`}
        title={`Tema: ${current.label}`}
      >
        <Palette className="w-4 h-4 text-cyan-300 shrink-0" />
        <span
          className="h-3 w-3 rounded-full border border-white/40 shrink-0"
          style={{ background: current.swatch }}
          aria-hidden="true"
        />
        <span className="hidden sm:inline font-semibold">Tema Seç</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-700/90 bg-[#0b1b33] p-2 shadow-2xl z-50 space-y-1 animate-fade-in-up"
        >
          <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400">
            Görünüm Teması
          </div>
          {THEME_OPTIONS.map((opt) => {
            const active = opt.id === theme;
            return (
              <button
                key={opt.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  onChange(opt.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                  active
                    ? 'bg-cyan-500/20 text-white'
                    : 'hover:bg-slate-800/60 text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="h-5 w-5 rounded-full border border-white/30 shrink-0"
                    style={{ background: opt.swatch }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{opt.label}</div>
                    <div className="text-[10px] text-slate-400 truncate">{opt.desc}</div>
                  </div>
                </div>
                {active && <Check className="w-4 h-4 text-cyan-300 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
