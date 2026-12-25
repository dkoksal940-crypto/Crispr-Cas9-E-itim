import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { TopicItem } from '../types/crispr';

export function TopicDiagram({ type }: { type: TopicItem['diagramType'] }) {
  const [paused, setPaused] = useState(false);

  const anim = (cls: string) => (paused ? '' : cls);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-slate-800 bg-[#07152b] p-3 sm:p-4 space-y-2">
      {/* Slim non-overlapping control bar above diagram */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-slate-400">
          Etkileşimli Şema
        </span>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-[#0d1f3a] px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-cyan-400/60 hover:text-white transition-colors"
          aria-label={paused ? 'Animasyonu oynat' : 'Animasyonu duraklat'}
        >
          {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
          <span>{paused ? 'Oynat' : 'Durdur'}</span>
        </button>
      </div>

      <div className="w-full overflow-hidden rounded-lg bg-[#051022]/70">
        {type === 'dna' && (
          <svg
            viewBox="0 0 440 168"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto max-h-48 block overflow-hidden"
            role="img"
            aria-label="Animasyonlu DNA çift sarmal"
          >
            <path d="M24 48 Q88 18, 152 48 T280 48 T408 48" stroke="#38bdf8" strokeWidth="4" fill="none" strokeLinecap="round" className={anim('svg-pulse')} />
            <path d="M24 114 Q88 144, 152 114 T280 114 T408 114" stroke="#a78bfa" strokeWidth="4" fill="none" strokeLinecap="round" className={anim('svg-pulse')} />
            {[
              ['A', 'T'],
              ['T', 'A'],
              ['G', 'C'],
              ['C', 'G'],
              ['A', 'T'],
              ['G', 'C'],
              ['T', 'A'],
              ['C', 'G'],
            ].map(([t, b], i) => {
              const x = 52 + i * 48;
              const delay = `${i * 0.18}s`;
              return (
                <g key={i} className={anim('svg-bob')} style={{ animationDelay: delay }}>
                  <line x1={x} y1="46" x2={x} y2="116" stroke="#64748b" strokeWidth="2.5" className={anim('svg-dash-flow')} />
                  <circle cx={x} cy="46" r="11" fill="#0284c7" />
                  <circle cx={x} cy="116" r="11" fill="#6d28d9" />
                  <text x={x} y="50" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">{t}</text>
                  <text x={x} y="120" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">{b}</text>
                </g>
              );
            })}
            <text x="220" y="154" textAnchor="middle" fill="#94a3b8" fontSize="11">
              A–T (2 hidrojen bağı) · G–C (3 hidrojen bağı)
            </text>
          </svg>
        )}

        {type === 'rna' && (
          <svg
            viewBox="0 0 440 168"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto max-h-48 block overflow-hidden"
            role="img"
            aria-label="Animasyonlu tek zincirli RNA ve Urasil yapısı"
          >
            <defs>
              <linearGradient id="rnaGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#14b8a6" />
                <stop offset="50%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#a78bfa" />
              </linearGradient>
            </defs>
            <text x="220" y="20" textAnchor="middle" fill="#5eead4" fontSize="11.5" fontWeight="700">
              Tek Zincirli RNA (Riboz Şeker + Urasil)
            </text>
            {/* Single undulating RNA backbone */}
            <path
              d="M34 94 Q90 66, 146 94 T258 94 T370 94 T408 90"
              stroke="url(#rnaGrad)"
              strokeWidth="4.5"
              fill="none"
              strokeLinecap="round"
              className={anim('svg-pulse')}
            />
            {[
              { base: 'A', y: 84, col: '#0284c7' },
              { base: 'U', y: 80, col: '#f59e0b', special: true },
              { base: 'G', y: 94, col: '#7c3aed' },
              { base: 'C', y: 102, col: '#0d9488' },
              { base: 'U', y: 92, col: '#f59e0b', special: true },
              { base: 'A', y: 82, col: '#0284c7' },
              { base: 'C', y: 90, col: '#0d9488' },
            ].map((item, i) => {
              const x = 58 + i * 54;
              return (
                <g key={i} className={anim('svg-bob')} style={{ animationDelay: `${i * 0.2}s` }}>
                  <line x1={x} y1={item.y} x2={x} y2={item.y - 22} stroke="#94a3b8" strokeWidth="2" />
                  <rect
                    x={x - 12}
                    y={item.y - 42}
                    width="24"
                    height="22"
                    rx="6"
                    fill={item.col}
                    stroke={item.special ? '#fde68a' : 'none'}
                    strokeWidth={item.special ? '2' : '0'}
                  />
                  <text x={x} y={item.y - 27} textAnchor="middle" fill="#fff" fontSize="11" fontFamily="monospace" fontWeight="700">
                    {item.base}
                  </text>
                </g>
              );
            })}
            {/* Role badges at bottom */}
            {[
              { x: 96, t: 'mRNA · Mesajcı' },
              { x: 220, t: 'tRNA · Taşıyıcı' },
              { x: 344, t: 'gRNA · Rehber' },
            ].map((r, i) => (
              <g key={r.t} className={anim('svg-pulse')} style={{ animationDelay: `${i * 0.35}s` }}>
                <rect x={r.x - 52} y="128" width="104" height="24" rx="6" fill="#0f2544" stroke="#2dd4bf" strokeOpacity="0.45" />
                <text x={r.x} y="144" textAnchor="middle" fill="#99f6e4" fontSize="10" fontWeight="600">{r.t}</text>
              </g>
            ))}
          </svg>
        )}

        {type === 'gene' && (
          <svg
            viewBox="0 0 440 168"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto max-h-48 block overflow-hidden"
            role="img"
            aria-label="Animasyonlu gen bölgesi"
          >
            <line x1="24" y1="78" x2="416" y2="78" stroke="#334155" strokeWidth="10" strokeLinecap="round" />
            <rect x="200" y="38" width="38" height="80" rx="8" fill="#22d3ee" fillOpacity="0.16" className={anim('svg-scan')} />
            <rect x="44" y="56" width="88" height="44" rx="10" fill="#0284c7" className={anim('svg-bob')} style={{ animationDelay: '0s' }} />
            <text x="88" y="82" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="600">Gen A</text>
            <rect x="166" y="54" width="108" height="48" rx="10" fill="#e11d48" className={anim('svg-snip')} />
            <text x="220" y="82" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">Hedef Gen B</text>
            <rect x="308" y="56" width="88" height="44" rx="10" fill="#7c3aed" className={anim('svg-bob')} style={{ animationDelay: '0.4s' }} />
            <text x="352" y="82" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="600">Gen C</text>
            <text x="220" y="142" textAnchor="middle" fill="#cbd5e1" fontSize="11">
              Tek bir DNA molekülü üzerinde binlerce anlamlı gen yer alır
            </text>
          </svg>
        )}

        {type === 'chromosome' && (
          <svg
            viewBox="0 0 440 168"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto max-h-48 block overflow-hidden"
            role="img"
            aria-label="Animasyonlu kromozom ve DNA paketlenmesi"
          >
            {/* 1. Chromosome */}
            <g transform="translate(86, 72)">
              <g className={anim('svg-bob')}>
                <path d="M-18 -36 C-8 -12, -8 12, -18 36" stroke="#a78bfa" strokeWidth="13" strokeLinecap="round" fill="none" />
                <path d="M18 -36 C8 -12, 8 12, 18 36" stroke="#c4b5fd" strokeWidth="13" strokeLinecap="round" fill="none" />
                <circle r="7" fill="#22d3ee" stroke="#ecfeff" strokeWidth="1.5" className={anim('svg-pulse')} />
              </g>
              <text y="68" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600">Kromozom</text>
            </g>

            <line x1="126" y1="72" x2="170" y2="72" stroke="#38bdf8" strokeWidth="2.5" className={anim('svg-dash-flow')} />

            {/* 2. Histone + DNA */}
            <g transform="translate(220, 72)">
              <g className={anim('svg-bob')} style={{ animationDelay: '0.35s' }}>
                <circle cx="-16" cy="-12" r="13" fill="#1d4ed8" stroke="#60a5fa" strokeWidth="1.5" />
                <circle cx="16" cy="12" r="13" fill="#1d4ed8" stroke="#60a5fa" strokeWidth="1.5" />
                <path d="M-32 -12 C -26 -30, -4 -28, 0 -4 C 4 20, 26 28, 32 12" stroke="#22d3ee" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                <path d="M-30 -2 C -14 -24, 14 24, 30 2" stroke="#a78bfa" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              </g>
              <text y="68" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600">Histon + DNA</text>
            </g>

            <line x1="268" y1="72" x2="310" y2="72" stroke="#a78bfa" strokeWidth="2.5" className={anim('svg-dash-flow')} />

            {/* 3. DNA Double Helix */}
            <g transform="translate(356, 72)">
              <g className={anim('svg-bob')} style={{ animationDelay: '0.7s' }}>
                {[-22, -10, 2, 14, 26].map((rx, idx) => (
                  <line
                    key={idx}
                    x1={rx}
                    y1={idx % 2 === 0 ? -12 : -7}
                    x2={rx}
                    y2={idx % 2 === 0 ? 12 : 7}
                    stroke="#64748b"
                    strokeWidth="2"
                  />
                ))}
                <path d="M-30 -16 Q-12 20, 6 -16 T34 12" stroke="#38bdf8" strokeWidth="4" fill="none" strokeLinecap="round" />
                <path d="M-30 12 Q-12 -20, 6 12 T34 -16" stroke="#a78bfa" strokeWidth="4" fill="none" strokeLinecap="round" />
              </g>
              <text y="68" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600">DNA Sarmalı</text>
            </g>
          </svg>
        )}

        {type === 'mutation' && (
          <svg
            viewBox="0 0 440 168"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto max-h-48 block overflow-hidden"
            role="img"
            aria-label="Animasyonlu nokta mutasyonu"
          >
            <text x="108" y="42" textAnchor="end" fill="#6ee7b7" fontSize="12" fontWeight="600">Normal</text>
            {['A', 'T', 'G', 'G', 'C', 'T'].map((b, i) => (
              <g key={`n-${i}`}>
                <rect x={124 + i * 44} y={24} width="32" height="28" rx="6" fill="#0284c7" />
                <text x={140 + i * 44} y="43" textAnchor="middle" fill="#fff" fontSize="13" fontFamily="monospace" fontWeight="700">{b}</text>
              </g>
            ))}
            <line x1="316" y1="54" x2="316" y2="86" stroke="#fb7185" strokeWidth="2.5" className={anim('svg-dash-flow')} />
            <text x="108" y="106" textAnchor="end" fill="#fda4af" fontSize="12" fontWeight="600">Mutasyon</text>
            {['A', 'T', 'G', 'G', 'A', 'T'].map((b, i) => (
              <g key={`m-${i}`} className={i === 4 ? anim('svg-snip') : ''}>
                <rect
                  x={124 + i * 44}
                  y={88}
                  width="32"
                  height="28"
                  rx="6"
                  fill={i === 4 ? '#e11d48' : '#0284c7'}
                  stroke={i === 4 ? '#fda4af' : 'none'}
                  strokeWidth={i === 4 ? 2 : 0}
                />
                <text x={140 + i * 44} y="107" textAnchor="middle" fill="#fff" fontSize="13" fontFamily="monospace" fontWeight="700">{b}</text>
              </g>
            ))}
            <text x="220" y="148" textAnchor="middle" fill="#fda4af" fontSize="11">
              5. bazda C → A nokta mutasyonu
            </text>
          </svg>
        )}

        {type === 'crispr' && (
          <svg
            viewBox="0 0 440 168"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto max-h-48 block overflow-hidden"
            role="img"
            aria-label="Animasyonlu CRISPR tekrar ve ara parça arşivi"
          >
            <text x="220" y="28" textAnchor="middle" fill="#7dd3fc" fontSize="11.5" fontWeight="600">
              Tekrarlı Diziler (Elmas) + Virüs Hafıza Parçaları (Spacer)
            </text>
            <line x1="28" y1="84" x2="412" y2="84" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
            {[0, 1, 2, 3].map((i) => (
              <g key={i} className={anim('svg-bob')} style={{ animationDelay: `${i * 0.25}s` }}>
                <polygon points={`${48 + i * 96},68 ${74 + i * 96},84 ${48 + i * 96},100`} fill="#22d3ee" />
                {i < 3 && (
                  <rect
                    x={84 + i * 96}
                    y="70"
                    width="50"
                    height="28"
                    rx="6"
                    fill={i === 0 ? '#7c3aed' : i === 1 ? '#e11d48' : '#0284c7'}
                    className={anim('svg-pulse')}
                  />
                )}
              </g>
            ))}
            <text x="220" y="142" textAnchor="middle" fill="#cbd5e1" fontSize="11">
              Bakterilerin doğal bağışıklık hafızası
            </text>
          </svg>
        )}

        {type === 'cas9' && (
          <svg
            viewBox="0 0 440 168"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto max-h-48 block overflow-hidden"
            role="img"
            aria-label="Animasyonlu Cas9 proteini"
          >
            <text x="220" y="22" textAnchor="middle" fill="#ddd6fe" fontSize="11.5" fontWeight="600">
              Cas9 Çift Zincir Kesici Enzim (Moleküler Makas)
            </text>
            <line x1="28" y1="90" x2="412" y2="90" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
            <g className={anim('svg-slide-x')}>
              <ellipse cx="220" cy="90" rx="86" ry="48" fill="#6d28d9" fillOpacity="0.85" stroke="#c4b5fd" strokeWidth="2.5" />
              <rect x="160" y="72" width="120" height="20" rx="6" fill="#0d9488" />
              <text x="220" y="86" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">gRNA</text>
              <circle cx="190" cy="114" r="14" fill="#f59e0b" fillOpacity="0.28" className={anim('svg-pulse')} />
              <circle cx="250" cy="114" r="14" fill="#f59e0b" fillOpacity="0.28" className={anim('svg-pulse')} />
              <text x="190" y="118" textAnchor="middle" fill="#fde68a" fontSize="10.5" fontWeight="700">HNH</text>
              <text x="250" y="118" textAnchor="middle" fill="#fde68a" fontSize="10.5" fontWeight="700">RuvC</text>
            </g>
          </svg>
        )}

        {type === 'grna' && (
          <svg
            viewBox="0 0 440 168"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto max-h-48 block overflow-hidden"
            role="img"
            aria-label="Animasyonlu rehber RNA eşleşmesi"
          >
            <text x="108" y="48" textAnchor="end" fill="#fda4af" fontSize="11" fontWeight="600">Hedef DNA</text>
            {['A', 'T', 'G', 'C', 'G', 'A'].map((b, i) => (
              <g key={`d-${i}`}>
                <rect x={124 + i * 44} y={30} width="32" height="28" rx="6" fill="#e11d48" />
                <text x={140 + i * 44} y="49" textAnchor="middle" fill="#fff" fontSize="12" fontFamily="monospace" fontWeight="700">{b}</text>
                <line x1={140 + i * 44} y1={60} x2={140 + i * 44} y2={88} stroke="#5eead4" strokeWidth="2" className={anim('svg-dash-flow')} />
              </g>
            ))}
            <text x="108" y="110" textAnchor="end" fill="#5eead4" fontSize="11" fontWeight="600">Rehber RNA</text>
            <g className={anim('svg-repair-up')}>
              {['U', 'A', 'C', 'G', 'C', 'U'].map((b, i) => (
                <g key={`r-${i}`}>
                  <rect x={124 + i * 44} y={92} width="32" height="28" rx="6" fill="#0d9488" />
                  <text x={140 + i * 44} y="111" textAnchor="middle" fill="#fff" fontSize="12" fontFamily="monospace" fontWeight="700">{b}</text>
                </g>
              ))}
            </g>
            <text x="220" y="150" textAnchor="middle" fill="#94a3b8" fontSize="11">
              RNA’da Timin yerine Urasil (U) bulunur
            </text>
          </svg>
        )}

        {type === 'pam' && (
          <svg
            viewBox="0 0 440 168"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto max-h-48 block overflow-hidden"
            role="img"
            aria-label="Animasyonlu PAM dizisi NGG"
          >
            <rect x="42" y="54" width="224" height="44" rx="10" fill="#e11d48" fillOpacity="0.85" />
            <text x="154" y="81" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">Hedef DNA (20 baz)</text>
            <g className={anim('svg-snip')}>
              <rect x="280" y="54" width="114" height="44" rx="10" fill="#d97706" stroke="#fde68a" strokeWidth="2" />
              <text x="337" y="81" textAnchor="middle" fill="#fff" fontSize="15" fontFamily="monospace" fontWeight="700">NGG</text>
            </g>
            <text x="337" y="128" textAnchor="middle" fill="#fcd34d" fontSize="11" fontWeight="600">PAM Onay Bölgesi</text>
            <text x="154" y="128" textAnchor="middle" fill="#cbd5e1" fontSize="11">N = A, T, G veya C olabilir</text>
          </svg>
        )}

        {type === 'workflow' && (
          <svg
            viewBox="0 0 440 168"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto max-h-48 block overflow-hidden"
            role="img"
            aria-label="Animasyonlu CRISPR çalışma adımları"
          >
            {[
              { x: 58, label: '1. Kompleks', color: '#7c3aed' },
              { x: 166, label: '2. PAM Ara', color: '#d97706' },
              { x: 274, label: '3. Kesim', color: '#e11d48' },
              { x: 382, label: '4. Onarım', color: '#059669' },
            ].map((step, i) => (
              <g key={step.label} className={anim('svg-bob')} style={{ animationDelay: `${i * 0.25}s` }}>
                <rect x={step.x - 40} y="56" width="80" height="48" rx="10" fill={step.color} />
                <text x={step.x} y="84" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
                  {step.label}
                </text>
                {i < 3 && (
                  <g>
                    <line x1={step.x + 42} y1="80" x2={step.x + 60} y2="80" stroke="#38bdf8" strokeWidth="2.5" className={anim('svg-dash-flow')} />
                    <polygon points={`${step.x + 58},75 ${step.x + 66},80 ${step.x + 58},85`} fill="#38bdf8" />
                  </g>
                )}
              </g>
            ))}
            <text x="220" y="140" textAnchor="middle" fill="#cbd5e1" fontSize="11.5">
              Bul → Doğrula → Kes → Hücre Onarsın
            </text>
          </svg>
        )}

        {type === 'repair' && (
          <svg
            viewBox="0 0 440 168"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto max-h-48 block overflow-hidden"
            role="img"
            aria-label="Animasyonlu NHEJ ve HDR onarım karşılaştırması"
          >
            <rect x="20" y="22" width="188" height="122" rx="12" fill="#0f2544" stroke="#f59e0b" strokeWidth="1.5" />
            <text x="114" y="48" textAnchor="middle" fill="#fcd34d" fontSize="13" fontWeight="700">NHEJ (Hızlı)</text>
            <line x1="42" y1="84" x2="102" y2="84" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
            <rect x="104" y="74" width="20" height="20" rx="4" fill="#f59e0b" className={anim('svg-pulse')} />
            <line x1="126" y1="84" x2="186" y2="84" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
            <text x="114" y="124" textAnchor="middle" fill="#cbd5e1" fontSize="10.5">Şablonsuz · İndel oluşabilir</text>

            <rect x="232" y="22" width="188" height="122" rx="12" fill="#0f2544" stroke="#10b981" strokeWidth="1.5" />
            <text x="326" y="48" textAnchor="middle" fill="#6ee7b7" fontSize="13" fontWeight="700">HDR (Şablonlu)</text>
            <line x1="254" y1="76" x2="398" y2="76" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
            <rect x="286" y="92" width="80" height="12" rx="6" fill="#10b981" className={anim('svg-repair-up')} />
            <text x="326" y="124" textAnchor="middle" fill="#cbd5e1" fontSize="10.5">Şablon DNA · Daha hassas</text>
          </svg>
        )}

        {type === 'applications' && (
          <svg
            viewBox="0 0 440 168"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto max-h-48 block overflow-hidden"
            role="img"
            aria-label="Animasyonlu CRISPR kullanım alanları"
          >
            {[
              { x: 82, title: 'Tıp Araştırma', sub: 'Kalıtsal hastalıklar', c: '#0284c7' },
              { x: 220, title: 'Tarım', sub: 'Dayanıklı bitkiler', c: '#059669' },
              { x: 358, title: 'Temel Bilim', sub: 'Gen işlev analizi', c: '#7c3aed' },
            ].map((item, i) => (
              <g key={item.title} className={anim('svg-bob')} style={{ animationDelay: `${i * 0.35}s` }}>
                <rect x={item.x - 56} y="34" width="112" height="96" rx="14" fill="#0f2544" stroke={item.c} strokeWidth="2" />
                <circle cx={item.x} cy="64" r="14" fill={item.c} fillOpacity="0.28" className={anim('svg-pulse')} />
                <circle cx={item.x} cy="64" r="6" fill={item.c} />
                <text x={item.x} y="96" textAnchor="middle" fill="#fff" fontSize="11.5" fontWeight="700">{item.title}</text>
                <text x={item.x} y="114" textAnchor="middle" fill="#94a3b8" fontSize="9.5">{item.sub}</text>
              </g>
            ))}
          </svg>
        )}

        {type === 'pros-cons' && (
          <svg
            viewBox="0 0 440 168"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto max-h-48 block overflow-hidden"
            role="img"
            aria-label="Animasyonlu avantajlar ve riskler"
          >
            <g className={anim('svg-pulse')}>
              <rect x="20" y="22" width="188" height="122" rx="12" fill="#0f2544" stroke="#10b981" strokeWidth="1.5" />
              <text x="114" y="48" textAnchor="middle" fill="#6ee7b7" fontSize="12.5" fontWeight="700">Avantajlar</text>
              <text x="36" y="76" fill="#e2e8f0" fontSize="10.5">+ Hızlı ve esnek tasarım</text>
              <text x="36" y="99" fill="#e2e8f0" fontSize="10.5">+ Daha düşük maliyet</text>
              <text x="36" y="122" fill="#e2e8f0" fontSize="10.5">+ Geniş araştırma alanı</text>
            </g>
            <g className={anim('svg-pulse')} style={{ animationDelay: '0.8s' }}>
              <rect x="232" y="22" width="188" height="122" rx="12" fill="#0f2544" stroke="#f43f5e" strokeWidth="1.5" />
              <text x="326" y="48" textAnchor="middle" fill="#fda4af" fontSize="12.5" fontWeight="700">Riskler &amp; Etik</text>
              <text x="248" y="76" fill="#e2e8f0" fontSize="10.5">- Hedef dışı kesimler</text>
              <text x="248" y="99" fill="#e2e8f0" fontSize="10.5">- Mozaiklik ve verim farkı</text>
              <text x="248" y="122" fill="#e2e8f0" fontSize="10.5">- Kalıtsal etik sorular</text>
            </g>
          </svg>
        )}

        {type === 'research-models' && (
          <svg
            viewBox="0 0 440 168"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto max-h-48 block overflow-hidden"
            role="img"
            aria-label="In Silico, In Vitro, Ex Vivo ve In Vivo karşılaştırma şeması"
          >
            <text x="220" y="22" textAnchor="middle" fill="#7dd3fc" fontSize="11.5" fontWeight="700">
              Bilimsel Araştırma Ortamları (Dijital → Laboratuvar → Canlı)
            </text>
            {[
              { x: 60, title: 'In Silico', sub: 'Bilgisayar / AI', c: '#8b5cf6', glyph: 'monitor' },
              { x: 166, title: 'In Vitro', sub: 'Cam / Petri Kabı', c: '#06b6d4', glyph: 'petri' },
              { x: 274, title: 'Ex Vivo', sub: 'Alınan Doku', c: '#f59e0b', glyph: 'tissue' },
              { x: 380, title: 'In Vivo', sub: 'Canlı Organizma', c: '#10b981', glyph: 'vivo' },
            ].map((m, i) => (
              <g key={m.title} className={anim('svg-bob')} style={{ animationDelay: `${i * 0.25}s` }}>
                <rect x={m.x - 42} y="38" width="84" height="92" rx="12" fill="#0f2544" stroke={m.c} strokeWidth="2" />
                {m.glyph === 'monitor' && (
                  <g transform={`translate(${m.x}, 68)`}>
                    <rect x="-15" y="-11" width="30" height="20" rx="3" fill="#1e1b4b" stroke="#c4b5fd" strokeWidth="1.8" />
                    <line x1="-8" y1="13" x2="8" y2="13" stroke="#c4b5fd" strokeWidth="2" />
                  </g>
                )}
                {m.glyph === 'petri' && (
                  <g transform={`translate(${m.x}, 68)`}>
                    <ellipse cx="0" cy="3" rx="16" ry="8" fill="#0891b2" fillOpacity="0.45" stroke="#67e8f9" strokeWidth="1.8" />
                    <circle cx="-5" cy="2" r="2.5" fill="#67e8f9" />
                    <circle cx="5" cy="4" r="2.5" fill="#34d399" />
                  </g>
                )}
                {m.glyph === 'tissue' && (
                  <g transform={`translate(${m.x}, 68)`}>
                    <path d="M -12 -2 C -8 -12, 10 -12, 13 -1 C 15 9, 4 13, -5 10 C -13 8, -15 2, -12 -2 Z" fill="#f59e0b" fillOpacity="0.7" stroke="#fde68a" strokeWidth="1.6" />
                  </g>
                )}
                {m.glyph === 'vivo' && (
                  <g transform={`translate(${m.x}, 68)`}>
                    <circle cx="0" cy="1" r="12" fill="#059669" fillOpacity="0.35" stroke="#6ee7b7" strokeWidth="1.8" className={anim('svg-pulse')} />
                    <polyline points="-10,1 -4,1 -1,-5 3,6 6,1 10,1" stroke="#6ee7b7" strokeWidth="1.8" fill="none" />
                  </g>
                )}
                <text x={m.x} y="102" textAnchor="middle" fill="#fff" fontSize="11.5" fontWeight="700">
                  {m.title}
                </text>
                <text x={m.x} y="118" textAnchor="middle" fill="#94a3b8" fontSize="9">
                  {m.sub}
                </text>
                {i < 3 && (
                  <line x1={m.x + 44} y1="84" x2={m.x + 62} y2="84" stroke="#38bdf8" strokeWidth="2.2" className={anim('svg-dash-flow')} />
                )}
              </g>
            ))}
            <text x="220" y="152" textAnchor="middle" fill="#cbd5e1" fontSize="10.5">
              Aşağıdaki etkileşimli sekmeden her bir ortamın animasyonunu inceleyebilirsin
            </text>
          </svg>
        )}
      </div>
    </div>
  );
}
