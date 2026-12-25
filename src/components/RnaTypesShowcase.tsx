import { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Subtitles } from 'lucide-react';
import { playClickSound } from '../utils/audio';

type RnaKind = 'mrna' | 'trna' | 'grna';

interface RnaMeta {
  id: RnaKind;
  short: string;
  fullName: string;
  tagline: string;
  role: string;
  where: string;
  analogyTitle: string;
  analogy: string;
  keywords: string[];
  accentClass: string;
  badgeColor: string;
  subtitles: Array<{ start: number; end: number; stage: string; text: string }>;
}

const LOOP_DURATION_SEC = 10;

const RNA_DATA: Record<RnaKind, RnaMeta> = {
  mrna: {
    id: 'mrna',
    short: 'mRNA',
    fullName: 'Mesajcı RNA (Messenger RNA)',
    tagline: 'DNA’daki şifreyi çekirdekten ribozoma taşıyan mesaj şeridi',
    role: 'Protein sentezi için DNA’daki bilgiyi 3’lü kodonlar hâlinde kopyalar ve ribozoma ulaştırır.',
    where: 'Çekirdekte üretilir → Çekirdek porundan geçer → Sitoplazmadaki ribozomda okunur.',
    analogyTitle: 'Benzetme: Tarifin Fotokopisi',
    analogy: 'DNA’dan kopyalanan tek sayfalık tarif.',
    keywords: ['Mesajcı', 'DNA → Ribozom', '3’lü Kodon (AUG)', 'Tek Zincir', 'Urasil (U)', 'Protein Şifresi'],
    accentClass: 'border-cyan-400 bg-cyan-500/15 text-cyan-200',
    badgeColor: '#22d3ee',
    subtitles: [
      {
        start: 0,
        end: 0.34,
        stage: '1/3 · Transkripsiyon (Yazılım)',
        text: 'Çekirdekteki DNA hafifçe açılır; RNA polimeraz enzimi şifreyi mRNA şeridine kopyalar.',
      },
      {
        start: 0.34,
        end: 0.67,
        stage: '2/3 · Çekirdek Porundan Geçiş',
        text: 'Oluşan tek zincirli mRNA, çekirdek porundan geçerek sitoplazmadaki ribozoma ilerler.',
      },
      {
        start: 0.67,
        end: 1.01,
        stage: '3/3 · Kodonların Okunması',
        text: 'Ribozom mRNA üzerindeki 3’lü kodonları (AUG, GCU, UAG) sırayla okuyarak protein emri verir.',
      },
    ],
  },
  trna: {
    id: 'trna',
    short: 'tRNA',
    fullName: 'Taşıyıcı RNA (Transfer RNA)',
    tagline: 'Yonca yapraklı şekliyle doğru amino asidi ribozoma getiren kurye',
    role: 'Her tRNA belirli bir amino asidi taşır; antikodon ucu ile mRNA’daki kodonla eşleşerek amino asidi protein zincirine ekler.',
    where: 'Sitoplazmada serbest dolaşır ve ribozomun içinde mRNA ile eşleşir.',
    analogyTitle: 'Benzetme: Malzeme Kuryesi',
    analogy: 'Doğru amino asidi ribozoma taşır.',
    keywords: ['Taşıyıcı', 'Yonca Yaprağı', 'Antikodon (UAC)', 'Amino Asit', 'Kodon Eşleşmesi', 'Protein Uzaması'],
    accentClass: 'border-violet-400 bg-violet-500/15 text-violet-200',
    badgeColor: '#a78bfa',
    subtitles: [
      {
        start: 0,
        end: 0.34,
        stage: '1/3 · Amino Asit Taşınması',
        text: 'Yonca yapraklı tRNA, üst ucunda kendi özel amino asidini (ör. Met) taşıyarak ribozoma yaklaşır.',
      },
      {
        start: 0.34,
        end: 0.68,
        stage: '2/3 · Kodon–Antikodon Eşleşmesi',
        text: 'tRNA’nın antikodonu (UAC), mRNA üzerindeki AUG kodonuyla hidrojen bağlarıyla anahtar–kilit gibi kenetlenir.',
      },
      {
        start: 0.68,
        end: 1.01,
        stage: '3/3 · Protein Zincirinin Uzaması',
        text: 'Amino asit büyüyen protein zincirine eklenir; boşalan tRNA yeniden dolmak üzere ribozomdan ayrılır.',
      },
    ],
  },
  grna: {
    id: 'grna',
    short: 'gRNA',
    fullName: 'Rehber RNA (Guide RNA — CRISPR)',
    tagline: 'Cas9 moleküler makasını hedef DNA adresine götüren navigasyon',
    role: 'Doğal protein sentezinden farklı olarak CRISPR-Cas9’da kullanılır. Bir ucu Cas9’u tutar, diğer ucu hedef DNA’yı bulur.',
    where: 'Laboratuvarda tasarlanıp hücre çekirdeğindeki Cas9 ile hedef DNA’ya yönlendirilir.',
    analogyTitle: 'Benzetme: GPS Navigasyon',
    analogy: 'Cas9 makasını hedef gene götürür.',
    keywords: ['Rehber (CRISPR)', 'Hedefleme', 'Cas9 Eşliği', '20 Bazlık Uç', 'İskele (Scaffold)', 'PAM (CGG)'],
    accentClass: 'border-emerald-400 bg-emerald-500/15 text-emerald-200',
    badgeColor: '#34d399',
    subtitles: [
      {
        start: 0,
        end: 0.34,
        stage: '1/3 · Cas9 ile Birleşme',
        text: 'gRNA’nın halkalı iskele (scaffold) bölgesi, mor renkli Cas9 proteiniyle birleşerek rehberli kompleks oluşturur.',
      },
      {
        start: 0.34,
        end: 0.68,
        stage: '2/3 · Hedef DNA & PAM Kontrolü',
        text: 'Kompleks DNA üzerinde kayar; amber PAM (CGG) yanında yönlendirici uç hedef diziyi bulup kilitlenir.',
      },
      {
        start: 0.68,
        end: 1.01,
        stage: '3/3 · Tamamlayıcı Kilit & Onay',
        text: 'gRNA bazları (U–A, C–G) hedef DNA’ya tam oturduğunda Cas9 makası doğru noktayı kesmek için aktive olur.',
      },
    ],
  },
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}
function seg(p: number, s: number, e: number): number {
  if (p <= s) return 0;
  if (p >= e) return 1;
  return (p - s) / (e - s);
}
function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function RnaTypesShowcase({ soundEnabled }: { soundEnabled: boolean }) {
  const [active, setActive] = useState<RnaKind>('mrna');
  const [playing, setPlaying] = useState(true);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [progress, setProgress] = useState(0); // 0..1 looping
  const lastTsRef = useRef<number | null>(null);

  const meta = RNA_DATA[active];

  useEffect(() => {
    if (!playing) {
      lastTsRef.current = null;
      return;
    }
    let rafId = 0;
    const tick = (ts: number) => {
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min((ts - lastTsRef.current) / 1000, 0.05);
      lastTsRef.current = ts;
      setProgress((prev) => (prev + dt / LOOP_DURATION_SEC) % 1);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing]);

  const selectTab = (kind: RnaKind) => {
    playClickSound(soundEnabled);
    setActive(kind);
    setProgress(0);
    setPlaying(true);
  };

  const activeSubtitle =
    meta.subtitles.find((s) => progress >= s.start && progress < s.end) ??
    meta.subtitles[meta.subtitles.length - 1];

  const renderSvg = () => {
    // ======================== mRNA ANIMATION ========================
    if (active === 'mrna') {
      const mrnaTravel = ease(seg(progress, 0.25, 0.72));
      const riboX = lerp(495, 650, ease(seg(progress, 0.68, 0.96)));
      const copyWidth = lerp(24, 175, ease(seg(progress, 0.05, 0.35)));
      const codonHighlightIdx = progress < 0.74 ? 0 : progress < 0.86 ? 1 : 2;

      return (
        <svg viewBox="0 0 800 330" className="w-full h-full block" role="img" aria-label="mRNA transkripsiyon ve ribozomda okunma animasyonu">
          <defs>
            <radialGradient id="rnaBgM" cx="50%" cy="46%" r="65%">
              <stop offset="0%" stopColor="#102a4e" />
              <stop offset="100%" stopColor="#050e1d" />
            </radialGradient>
            <radialGradient id="nucBgM" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0.78" />
            </radialGradient>
          </defs>
          <rect width="800" height="330" fill="url(#rnaBgM)" />

          {/* Nucleus compartment left */}
          <rect x="28" y="34" width="320" height="214" rx="28" fill="url(#nucBgM)" stroke="#a78bfa" strokeWidth="3" strokeDasharray="18 10" />
          <text x="188" y="60" textAnchor="middle" fill="#ddd6fe" fontSize="13" fontWeight="700">
            Çekirdek (DNA Burada Güvende)
          </text>
          {/* Nuclear pore opening */}
          <rect x="336" y="122" width="24" height="42" rx="6" fill="#091933" stroke="#7dd3fc" strokeWidth="2" />
          <text x="348" y="114" textAnchor="middle" fill="#bae6fd" fontSize="10" fontWeight="600">
            Por
          </text>

          {/* DNA slightly open bubble inside nucleus */}
          <path d="M 60 124 Q 188 92, 312 124" stroke="#38bdf8" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M 60 162 Q 188 194, 312 162" stroke="#818cf8" strokeWidth="5" fill="none" strokeLinecap="round" />
          {['T', 'A', 'C', 'C', 'G', 'A', 'A', 'T', 'C'].map((b, i) => (
            <text key={i} x={86 + i * 26} y="176" textAnchor="middle" fill="#c7d2fe" fontSize="10.5" fontFamily="monospace" fontWeight="700">
              {b}
            </text>
          ))}

          {/* RNA polymerase bubble */}
          <ellipse
            cx={lerp(100, 260, ease(seg(progress, 0.04, 0.34)))}
            cy="142"
            rx="34"
            ry="24"
            fill="#0ea5e9"
            fillOpacity="0.42"
            stroke="#7dd3fc"
            strokeWidth="2"
          />

          {/* mRNA ribbon copying out of nucleus */}
          <g>
            <line
              x1={74}
              y1={143}
              x2={74 + copyWidth}
              y2={143}
              stroke="#22d3ee"
              strokeWidth="6"
              strokeLinecap="round"
              opacity={progress < 0.48 ? 1 : 1 - seg(progress, 0.48, 0.56)}
            />
          </g>

          {/* Traveling / Cytoplasmic mRNA strand with 3 codons */}
          <g transform={`translate(${lerp(-180, 0, mrnaTravel)}, 0)`} opacity={seg(progress, 0.22, 0.32)}>
            <line x1="406" y1="143" x2="736" y2="143" stroke="#22d3ee" strokeWidth="6" strokeLinecap="round" />
            {[
              { code: 'AUG', label: 'Başlat', x: 486 },
              { code: 'GCU', label: 'Ala', x: 576 },
              { code: 'UAG', label: 'Dur', x: 666 },
            ].map((c, idx) => {
              const hot = idx === codonHighlightIdx && progress >= 0.66;
              return (
                <g key={c.code}>
                  <rect
                    x={c.x - 36}
                    y="124"
                    width="72"
                    height="38"
                    rx="10"
                    fill={hot ? '#0891b2' : '#0f2c4a'}
                    stroke={hot ? '#67e8f9' : '#22d3ee'}
                    strokeWidth={hot ? 2.6 : 1.5}
                  />
                  <text x={c.x} y="148" textAnchor="middle" fill="#fff" fontSize="14" fontFamily="monospace" fontWeight="800">
                    {c.code}
                  </text>
                  <text x={c.x} y="178" textAnchor="middle" fill={hot ? '#67e8f9' : '#94a3b8'} fontSize="10.5" fontWeight="600">
                    {c.label}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Cytoplasm label */}
          <text x="576" y="60" textAnchor="middle" fill="#7dd3fc" fontSize="13" fontWeight="700">
            Sitoplazma &amp; Ribozom (Okuma)
          </text>

          {/* Ribosome reading codons */}
          <g transform={`translate(${riboX}, 143)`} opacity={seg(progress, 0.56, 0.68)}>
            <ellipse cx="0" cy="-24" rx="56" ry="30" fill="#1e293b" fillOpacity="0.82" stroke="#38bdf8" strokeWidth="2.2" />
            <ellipse cx="0" cy="30" rx="48" ry="20" fill="#0f172a" fillOpacity="0.85" stroke="#0ea5e9" strokeWidth="2" />
            <text x="0" y="-26" textAnchor="middle" fill="#e0f2fe" fontSize="11.5" fontWeight="700">
              Ribozom
            </text>
          </g>

          {/* Emerging tiny protein bead chain */}
          {progress >= 0.72 && (
            <g className="animate-fade-in-up">
              {[0, 1, 2].map((bi) => {
                const show = progress >= 0.72 + bi * 0.08;
                if (!show) return null;
                return (
                  <circle
                    key={bi}
                    cx={riboX - 28 + bi * 18}
                    cy={92 - bi * 8}
                    r="8"
                    fill={['#38bdf8', '#a78bfa', '#34d399'][bi]}
                    stroke="#fff"
                    strokeWidth="1.5"
                  />
                );
              })}
            </g>
          )}
        </svg>
      );
    }

    // ======================== tRNA ANIMATION ========================
    if (active === 'trna') {
      const dockT = ease(seg(progress, 0.1, 0.42));
      const leaveT = ease(seg(progress, 0.74, 0.96));
      const trnaY = progress < 0.72 ? lerp(42, 122, dockT) : lerp(122, 46, leaveT);
      const trnaX = progress < 0.72 ? 400 : lerp(400, 560, leaveT);
      const aaReleased = progress >= 0.66;

      return (
        <svg viewBox="0 0 800 330" className="w-full h-full block" role="img" aria-label="tRNA yonca yaprağı amino asit taşıma ve antikodon eşleşmesi animasyonu">
          <defs>
            <radialGradient id="rnaBgT" cx="50%" cy="46%" r="65%">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#070d1f" />
            </radialGradient>
          </defs>
          <rect width="800" height="330" fill="url(#rnaBgT)" />

          {/* Ribosome translucent dome backdrop */}
          <ellipse cx="400" cy="176" rx="220" ry="96" fill="#0f172a" fillOpacity="0.62" stroke="#818cf8" strokeOpacity="0.45" strokeWidth="2.5" strokeDasharray="8 5" />
          <text x="196" y="96" fill="#c4b5fd" fontSize="12" fontWeight="700">
            Ribozom İçi
          </text>

          {/* Growing protein peptide chain top-left */}
          <g transform="translate(260, 74)">
            <text x="0" y="-18" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="700">
              Protein Zinciri
            </text>
            <line x1="-26" y1="0" x2={aaReleased ? 92 : 42} y2="0" stroke="#94a3b8" strokeWidth="3" />
            {[
              { lbl: 'Val', col: '#38bdf8', x: -24 },
              { lbl: 'Ala', col: '#f59e0b', x: 24 },
              { lbl: 'Met', col: '#34d399', x: 74, extra: true },
            ].map((b) => {
              if (b.extra && !aaReleased) return null;
              return (
                <g key={b.lbl} transform={`translate(${b.x}, 0)`}>
                  <circle r="15" fill={b.col} stroke="#fff" strokeWidth="1.8" />
                  <text y="4" textAnchor="middle" fill="#061021" fontSize="9.5" fontWeight="800">
                    {b.lbl}
                  </text>
                </g>
              );
            })}
          </g>

          {/* mRNA ribbon at bottom of ribosome */}
          <line x1="170" y1="216" x2="630" y2="216" stroke="#22d3ee" strokeWidth="6" strokeLinecap="round" />
          {[
            { code: 'GCU', x: 290 },
            { code: 'AUG', x: 400, match: true },
            { code: 'CGA', x: 510 },
          ].map((c) => (
            <g key={c.code}>
              <rect
                x={c.x - 44}
                y="198"
                width="88"
                height="36"
                rx="10"
                fill={c.match ? '#0e7490' : '#0f2942'}
                stroke={c.match ? '#67e8f9' : '#38bdf8'}
                strokeWidth={c.match ? 2.6 : 1.5}
              />
              <text x={c.x} y="221" textAnchor="middle" fill="#fff" fontSize="14.5" fontFamily="monospace" fontWeight="800">
                {c.code}
              </text>
            </g>
          ))}
          <text x="646" y="220" fill="#7dd3fc" fontSize="11.5" fontWeight="700">
            mRNA
          </text>

          {/* Hydrogen bond lines when tRNA docks */}
          {progress >= 0.36 && progress < 0.75 && (
            <g className="svg-pulse">
              {[-22, 0, 22].map((ox) => (
                <line key={ox} x1={400 + ox} y1="178" x2={400 + ox} y2="198" stroke="#fde047" strokeWidth="2.5" strokeDasharray="3 3" />
              ))}
            </g>
          )}

          {/* Cloverleaf tRNA body moving down, docking, leaving */}
          <g transform={`translate(${trnaX}, ${trnaY})`}>
            {/* Amino acid attached on top (disappears when added to chain) */}
            {!aaReleased && (
              <g transform="translate(0, -42)">
                <line x1="0" y1="15" x2="0" y2="28" stroke="#cbd5e1" strokeWidth="3" />
                <circle r="16" fill="#34d399" stroke="#d1fae5" strokeWidth="2" />
                <text y="4" textAnchor="middle" fill="#062c22" fontSize="10" fontWeight="800">
                  Met
                </text>
              </g>
            )}

            {/* Iconic cloverleaf loops */}
            <path
              d="M -6 -16 C -10 0, -42 -18, -42 8 C -42 30, -12 20, -14 38 L -28 50 L 28 50 L 14 38 C 12 20, 42 30, 42 8 C 42 -18, 10 0, 6 -16 Z"
              fill="#6d28d9"
              fillOpacity="0.88"
              stroke="#c4b5fd"
              strokeWidth="2.6"
            />
            <text y="12" textAnchor="middle" fill="#f5f3ff" fontSize="12" fontWeight="800">
              tRNA
            </text>
            {/* Anticodon block */}
            <rect x="-34" y="38" width="68" height="24" rx="7" fill="#4c1d95" stroke="#fde047" strokeWidth="2" />
            <text y="54" textAnchor="middle" fill="#fef08a" fontSize="12.5" fontFamily="monospace" fontWeight="800">
              UAC
            </text>
          </g>
        </svg>
      );
    }

    // ======================== gRNA ANIMATION ========================
    const dockG = ease(seg(progress, 0.25, 0.62));
    const casY = lerp(66, 128, dockG);
    const bubble = ease(seg(progress, 0.56, 0.72));
    const locked = progress >= 0.66;

    return (
      <svg viewBox="0 0 800 330" className="w-full h-full block" role="img" aria-label="gRNA Cas9 ile hedef DNA'ya bağlanma animasyonu">
        <defs>
          <radialGradient id="rnaBgG" cx="50%" cy="46%" r="65%">
            <stop offset="0%" stopColor="#0f2f3f" />
            <stop offset="100%" stopColor="#040d18" />
          </radialGradient>
        </defs>
        <rect width="800" height="330" fill="url(#rnaBgG)" />

        {/* Target DNA double strand with unwinding bubble */}
        <path
          d={`M 90 198 L 260 198 Q 400 ${198 - bubble * 30} 540 198 L 710 198`}
          stroke="#38bdf8"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M 90 236 L 260 236 Q 400 ${236 + bubble * 20} 540 236 L 710 236`}
          stroke="#818cf8"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />

        {/* Target DNA bases */}
        {['A', 'T', 'G', 'C', 'T', 'A'].map((b, i) => {
          const x = 285 + i * 38;
          const arch = Math.sin(((i + 0.5) / 6) * Math.PI) * bubble * 20;
          return (
            <g key={i}>
              <rect x={x - 13} y={184 - arch} width="26" height="24" rx="6" fill={i === 2 ? '#e11d48' : '#0284c7'} />
              <text x={x} y={201 - arch} textAnchor="middle" fill="#fff" fontSize="11.5" fontFamily="monospace" fontWeight="700">
                {b}
              </text>
            </g>
          );
        })}

        {/* PAM marker */}
        <g transform="translate(534, 180)">
          <rect width="74" height="34" rx="8" fill="#d97706" stroke={locked ? '#fef08a' : '#fbbf24'} strokeWidth="2.2" />
          <text x="37" y="15" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="700">
            PAM
          </text>
          <text x="37" y="28" textAnchor="middle" fill="#fef3c7" fontSize="11" fontFamily="monospace" fontWeight="800">
            CGG {locked ? '✓' : ''}
          </text>
        </g>

        {/* Cas9 + engineered gRNA (spacer + scaffold hairpin) */}
        <g transform={`translate(0, ${casY})`}>
          {/* Translucent Cas9 housing */}
          <ellipse cx="420" cy="0" rx="170" ry="52" fill="#7c3aed" fillOpacity="0.32" stroke="#a78bfa" strokeWidth="2.4" />
          <text x="518" y="-22" textAnchor="middle" fill="#ddd6fe" fontSize="12" fontWeight="700">
            Cas9 Makası
          </text>

          {/* Scaffold hairpin loop held inside Cas9 */}
          <path
            d="M 480 28 C 522 28, 526 -24, 492 -24 C 464 -24, 468 6, 480 12"
            stroke="#34d399"
            strokeWidth="5.5"
            fill="none"
            strokeLinecap="round"
          />
          <text x="506" y="42" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="700">
            İskele (Scaffold)
          </text>

          {/* 20-nt Spacer targeting tail */}
          <line x1="272" y1="28" x2="480" y2="28" stroke="#2dd4bf" strokeWidth="5.5" strokeLinecap="round" />
          {['U', 'A', 'C', 'G', 'A', 'U'].map((rb, i) => {
            const x = 285 + i * 38;
            return (
              <g key={i}>
                {locked && (
                  <line x1={x} y1="36" x2={x} y2="54" stroke="#5eead4" strokeWidth="2" strokeDasharray="2 2" className="svg-pulse" />
                )}
                <rect x={x - 12} y="14" width="24" height="24" rx="6" fill="#0f766e" stroke="#5eead4" strokeWidth="1.6" />
                <text x={x} y="30" textAnchor="middle" fill="#f0fdfa" fontSize="11.5" fontFamily="monospace" fontWeight="700">
                  {rb}
                </text>
              </g>
            );
          })}
          <text x="372" y="-12" textAnchor="middle" fill="#5eead4" fontSize="11.5" fontWeight="700">
            gRNA Yönlendirici Uç (U–A · C–G)
          </text>
        </g>
      </svg>
    );
  };

  return (
    <section
      aria-label="mRNA, tRNA ve gRNA animasyonlu karşılaştırma"
      className="rounded-2xl border border-slate-800 bg-[#081529] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-cyan-300">
            Özel Animasyonlu Rehber
          </p>
          <h3 className="text-base sm:text-lg font-bold text-white">
            RNA Türlerini Tanı: mRNA, tRNA ve gRNA
          </h3>
        </div>

        {/* 3 RNA type tabs */}
        <div role="tablist" aria-label="RNA türü seç" className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-[#0b1b33] p-1 self-start sm:self-auto">
          {(['mrna', 'trna', 'grna'] as RnaKind[]).map((id) => {
            const isSel = active === id;
            const item = RNA_DATA[id];
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isSel}
                onClick={() => selectTab(id)}
                className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors min-h-[38px] ${
                  isSel
                    ? 'bg-cyan-400 text-[#061021]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.short}
              </button>
            );
          })}
        </div>
      </div>

      {/* Animation frame with synchronized subtitle overlay */}
      <div className="rounded-xl border border-slate-800 bg-[#050d1c] overflow-hidden">
        <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden">
          {renderSvg()}

          {showSubtitles && (
            <div
              aria-live="polite"
              className="pointer-events-none absolute inset-x-3 bottom-2.5 sm:inset-x-6 sm:bottom-3.5 flex justify-center"
            >
              <div
                key={`${active}-${activeSubtitle.stage}`}
                className="max-w-xl rounded-xl border border-slate-300/20 bg-[#040c1a]/86 px-3.5 py-2 text-center backdrop-blur-md shadow-lg animate-fade-in-up"
              >
                <div className="text-[10px] font-semibold uppercase tracking-wide text-cyan-300">
                  {meta.short} · {activeSubtitle.stage}
                </div>
                <p className="mt-0.5 text-xs sm:text-sm font-medium leading-snug text-white">
                  {activeSubtitle.text}
                </p>
              </div>
            </div>
          )}

          {/* Hairline progress */}
          <div className="absolute inset-x-0 bottom-0 h-1 bg-slate-800/70">
            <div
              className="h-full transition-[width] duration-75"
              style={{
                width: `${Math.round(progress * 100)}%`,
                backgroundColor: meta.badgeColor,
              }}
            />
          </div>
        </div>

        {/* Playback toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#0b1b33] px-3 py-2.5 sm:px-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-3 py-1.5 text-xs font-semibold text-[#061021] hover:bg-cyan-300 min-h-[36px]"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{playing ? 'Durdur' : 'Oynat'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setProgress(0);
                setPlaying(true);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0e213d] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/60 min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Tekrar</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowSubtitles((v) => !v)}
            aria-pressed={showSubtitles}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium min-h-[36px] ${
              showSubtitles
                ? 'border-cyan-400/70 bg-cyan-500/20 text-cyan-200'
                : 'border-slate-700 bg-[#0e213d] text-slate-300 hover:text-white'
            }`}
          >
            <Subtitles className="w-3.5 h-3.5" />
            <span>{showSubtitles ? 'Altyazı Açık' : 'Altyazı Kapalı'}</span>
          </button>
        </div>
      </div>

      {/* Selected RNA compact keyword summary */}
      <div className={`rounded-xl border p-3.5 sm:p-4 space-y-2.5 ${meta.accentClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-white">{meta.fullName}</div>
          <span className="text-xs font-medium text-slate-200">{meta.analogyTitle}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {meta.keywords.map((kw) => (
            <span
              key={kw}
              className="rounded-lg border border-white/15 bg-[#061021]/60 px-2.5 py-1 text-xs font-semibold text-white"
            >
              {kw}
            </span>
          ))}
        </div>
      </div>

      {/* Quick 3-card keyword comparison */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-800">
        {(['mrna', 'trna', 'grna'] as RnaKind[]).map((id) => {
          const item = RNA_DATA[id];
          const isCurr = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => selectTab(id)}
              className={`rounded-xl border p-3 text-left transition-colors space-y-1.5 ${
                isCurr
                  ? 'border-cyan-400 bg-cyan-500/10'
                  : 'border-slate-800 bg-[#0b1b33] hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">{item.short}</span>
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.badgeColor }} />
              </div>
              <div className="text-[11px] font-medium text-slate-300 leading-snug">
                {item.keywords.slice(0, 3).join(' · ')}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
