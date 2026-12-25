import { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Subtitles } from 'lucide-react';
import { playClickSound } from '../utils/audio';

type ModelKind = 'in-vitro' | 'in-silico' | 'in-vivo' | 'ex-vivo';

interface ModelMeta {
  id: ModelKind;
  short: string;
  latinSubtitle: string;
  fullName: string;
  definition: string;
  examples: string;
  crisprRole: string;
  keywords: string[];
  accentClass: string;
  badgeColor: string;
  subtitles: Array<{ start: number; end: number; stage: string; text: string }>;
}

const LOOP_DURATION_SEC = 10;

const MODEL_DATA: Record<ModelKind, ModelMeta> = {
  'in-vitro': {
    id: 'in-vitro',
    short: 'In Vitro',
    latinSubtitle: 'Cam İçinde',
    fullName: 'In Vitro (Cam İçinde)',
    definition:
      'Canlı bir organizmanın kendi doğal ortamı dışında, kontrollü laboratuvar koşullarında (deney tüpü, petri kabı vb.) yapılan çalışmaları ifade eder.',
    examples: 'Hücre kültürleri, bakteri testleri veya tüp bebek (in vitro fertilizasyon) bu kapsama girer.',
    crisprRole:
      'Tasarlanan rehber RNA ve Cas9 kompleksinin hedef DNA’yı petri kabındaki hücrelerde gerçekten kesip kesmediği ilk olarak burada ölçülür.',
    keywords: ['Petri Kabı & Tüp', 'Hücre Kültürü', 'Bakteri Testleri', 'Tüp Bebek (IVF)', 'Kontrollü Ortam'],
    accentClass: 'border-cyan-400 bg-cyan-500/15 text-cyan-200',
    badgeColor: '#22d3ee',
    subtitles: [
      {
        start: 0,
        end: 0.34,
        stage: '1/3 · Kontrollü Laboratuvar Ortamı',
        text: 'Hücreler doğal organizma dışında, 37 °C sıcaklık ve besin çözeltisi içeren petri kabı veya deney tüpünde yaşatılır.',
      },
      {
        start: 0.34,
        end: 0.68,
        stage: '2/3 · Pipet ile Uygulama',
        text: 'Mikropipet yardımıyla CRISPR-Cas9 çözeltisi veya test maddesi doğrudan kültür ortamındaki hücrelere damlatılır.',
      },
      {
        start: 0.68,
        end: 1.01,
        stage: '3/3 · Kesim ve Çoğalma Gözlemi',
        text: 'Hücre kültürleri ve bakteri kolonileri mikroskop altında izlenerek düzenleme verimliliği ölçülür.',
      },
    ],
  },
  'in-silico': {
    id: 'in-silico',
    short: 'In Silico',
    latinSubtitle: 'Bilgisayar Ortamında',
    fullName: 'In Silico (Silikon / Bilgisayar Ortamında)',
    definition:
      'Deneylerin tamamen bilgisayar simülasyonları, algoritmalar ve yapay zeka modelleri kullanılarak dijital ortamda gerçekleştirilmesidir.',
    examples:
      'İlaç moleküllerinin hedef proteinlerle nasıl etkileşime gireceğini önceden tahmin etmek için sıkça kullanılır.',
    crisprRole:
      'Laboratuvara geçmeden önce milyarlarca bazlık genom taranır; en isabetli gRNA seçilir ve hedef dışı (off-target) riskler hesaplanır.',
    keywords: ['Bilgisayar Simülasyonu', 'Yapay Zeka & Algoritma', 'İlaç–Protein Etkileşimi', 'gRNA Tasarımı', 'Sıfır Islak Deney'],
    accentClass: 'border-violet-400 bg-violet-500/15 text-violet-200',
    badgeColor: '#a78bfa',
    subtitles: [
      {
        start: 0,
        end: 0.34,
        stage: '1/3 · Dijital Genom Taraması',
        text: 'Algoritmalar genom verisini saniyeler içinde tarayarak PAM (NGG) bölgelerini ve aday hedef dizileri listeler.',
      },
      {
        start: 0.34,
        end: 0.68,
        stage: '2/3 · Moleküler Etkileşim Simülasyonu',
        text: 'Yapay zeka modelleri, ilaç moleküllerinin veya gRNA–Cas9’un hedef protein ve DNA’ya bağlanma uyumunu hesaplar.',
      },
      {
        start: 0.68,
        end: 1.01,
        stage: '3/3 · Tahmin Skoru ve Seçim',
        text: 'En yüksek isabet ve en düşük hedef dışı risk skoruna sahip aday belirlenerek ıslak laboratuvara aktarılır.',
      },
    ],
  },
  'in-vivo': {
    id: 'in-vivo',
    short: 'In Vivo',
    latinSubtitle: 'Canlı İçinde',
    fullName: 'In Vivo (Canlı İçinde)',
    definition:
      'Deneylerin doğrudan bütün halindeki canlı bir organizma (deney hayvanları, bitkiler veya klinik araştırmalarda insanlar) üzerinde yapılmasıdır.',
    examples:
      'In vitro aşamasını geçen bir ilacın veya gen terapisinin canlı vücudundaki gerçek etkisini görmek için uygulanır.',
    crisprRole:
      'Düzenleme aracının canlı bağışıklık sistemi, kan dolaşımı ve organlar içindeki gerçek biyolojik tepkisi ile güvenliği test edilir.',
    keywords: ['Bütün Canlı Organizma', 'Deney Hayvanları', 'Bitkiler & İnsan Klinik', 'Gerçek Vücut Etkisi', 'Güvenlik Testi'],
    accentClass: 'border-emerald-400 bg-emerald-500/15 text-emerald-200',
    badgeColor: '#34d399',
    subtitles: [
      {
        start: 0,
        end: 0.34,
        stage: '1/3 · Canlı Organizma İçinde Uygulama',
        text: 'In vitro testini başarıyla geçen molekül veya CRISPR taşıyıcısı doğrudan bütün hâldeki canlı organizmaya verilir.',
      },
      {
        start: 0.34,
        end: 0.68,
        stage: '2/3 · Dolaşım ve Hedef Dokuya Ulaşım',
        text: 'Taşıyıcı sistem vücut içi engelleri aşarak hedef organa ulaşır; bağışıklık ve metabolik yanıtlar gözlenir.',
      },
      {
        start: 0.68,
        end: 1.01,
        stage: '3/3 · Fizyolojik Etki ve İyileşme',
        text: 'Canlı vücudundaki gerçek etki, organ işlevi ve yan etki profili bütüncül olarak değerlendirilir.',
      },
    ],
  },
  'ex-vivo': {
    id: 'ex-vivo',
    short: 'Ex Vivo',
    latinSubtitle: 'Canlı Dışında',
    fullName: 'Ex Vivo (Canlı Dışında)',
    definition:
      'Canlı bir organizmadan alınan doku veya organın, doğal yapısını ve işlevini koruyacak şekilde dış ortamda incelenmesidir.',
    examples: 'Örneğin; ameliyatla alınan bir dokunun laboratuvarda canlılığını koruyarak test edilmesi ex vivo bir çalışmadır.',
    crisprRole:
      'Hastadan alınan kök veya bağışıklık hücreleri dış ortamda CRISPR ile güvenle düzenlenir, kontrol edilir ve gerekirse geri verilebilir.',
    keywords: ['Alınan Doku / Organ', 'Doğal Yapı Korunur', 'Ameliyat Dokusu Testi', 'Dış Ortam Perfüzyonu', 'Kontrollü Düzenleme'],
    accentClass: 'border-amber-400 bg-amber-500/15 text-amber-200',
    badgeColor: '#fbbf24',
    subtitles: [
      {
        start: 0,
        end: 0.34,
        stage: '1/3 · Canlıdan Doku / Organ Alınması',
        text: 'Organizmadan (örneğin ameliyat veya biyopsi ile) alınan doku parçası, hücre mimarisi bozulmadan aktarılır.',
      },
      {
        start: 0.34,
        end: 0.68,
        stage: '2/3 · İşlev Koruyan Dış Ortam',
        text: 'Doku özel oksijenli ve besinli ortamda tutulur; böylece doğal yapısını ve canlı işlevini dışarıda sürdürür.',
      },
      {
        start: 0.68,
        end: 1.01,
        stage: '3/3 · Doğal Doku Üzerinde Hassas Test',
        text: 'Gen düzenleme veya ilaç tepkisi gerçek doku katmanları üzerinde yüksek doğrulukla gözlemlenir.',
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

export function ResearchModelsShowcase({ soundEnabled }: { soundEnabled: boolean }) {
  const [active, setActive] = useState<ModelKind>('in-vitro');
  const [playing, setPlaying] = useState(true);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [progress, setProgress] = useState(0);
  const lastTsRef = useRef<number | null>(null);

  const meta = MODEL_DATA[active];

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

  const selectTab = (kind: ModelKind) => {
    playClickSound(soundEnabled);
    setActive(kind);
    setProgress(0);
    setPlaying(true);
  };

  const activeSubtitle =
    meta.subtitles.find((s) => progress >= s.start && progress < s.end) ??
    meta.subtitles[meta.subtitles.length - 1];

  const renderSvg = () => {
    // ======================== IN VITRO ========================
    if (active === 'in-vitro') {
      const pipX = lerp(290, 420, ease(seg(progress, 0.15, 0.48)));
      const dropY = lerp(112, 188, ease(seg(progress, 0.36, 0.62)));
      const dropVisible = progress >= 0.34 && progress < 0.65;
      const cellGlow = ease(seg(progress, 0.58, 0.92));

      return (
        <svg viewBox="0 0 800 330" className="w-full h-full block" role="img" aria-label="In Vitro petri kabı ve deney tüpü animasyonu">
          <defs>
            <radialGradient id="vitroBg" cx="50%" cy="46%" r="65%">
              <stop offset="0%" stopColor="#0e2c4a" />
              <stop offset="100%" stopColor="#040d1a" />
            </radialGradient>
            <linearGradient id="tubeLiquid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.88" />
            </linearGradient>
          </defs>
          <rect width="800" height="330" fill="url(#vitroBg)" />

          {/* Incubator environment badge */}
          <rect x="44" y="34" width="210" height="64" rx="12" fill="#0b1f3a" stroke="#22d3ee" strokeOpacity="0.5" strokeWidth="1.8" />
          <text x="60" y="57" fill="#67e8f9" fontSize="11" fontWeight="700">KONTROLLÜ LABORATUVAR</text>
          <text x="60" y="76" fill="#cbd5e1" fontSize="11">37 °C · Steril · pH 7.4</text>

          {/* Test tube rack left */}
          <g transform="translate(110, 128)">
            <rect x="0" y="0" width="38" height="120" rx="19" fill="#0b1d36" stroke="#7dd3fc" strokeWidth="2.4" />
            <rect x="5" y="50" width="28" height="64" rx="14" fill="url(#tubeLiquid)" />
            <circle cx="15" cy="78" r="3" fill="#e0f2fe" className="svg-bob" />
            <circle cx="24" cy="96" r="2.5" fill="#bae6fd" className="svg-bob" style={{ animationDelay: '0.4s' }} />
            <text x="19" y="142" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontWeight="600">Deney Tüpü</text>
          </g>

          <g transform="translate(172, 144)">
            <rect x="0" y="0" width="36" height="104" rx="18" fill="#0b1d36" stroke="#a78bfa" strokeWidth="2.4" />
            <rect x="5" y="42" width="26" height="56" rx="13" fill="#8b5cf6" fillOpacity="0.72" />
            <text x="18" y="126" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontWeight="600">Çözelti</text>
          </g>

          {/* Central Petri Dish */}
          <g transform="translate(430, 198)">
            <ellipse cx="0" cy="14" rx="136" ry="44" fill="#091d36" stroke="#38bdf8" strokeWidth="2.8" />
            <ellipse cx="0" cy="4" rx="136" ry="44" fill="#0c2a4d" fillOpacity="0.88" stroke="#7dd3fc" strokeWidth="2.2" />
            <ellipse cx="0" cy="6" rx="116" ry="34" fill="#0891b2" fillOpacity={0.2 + cellGlow * 0.16} />

            {/* Cultured cells / bacterial colonies inside petri */}
            {[
              { x: -64, y: 2, r: 12 },
              { x: -20, y: 12, r: 14 },
              { x: 24, y: -4, r: 13 },
              { x: 64, y: 10, r: 11 },
              { x: -8, y: -14, r: 10 },
            ].map((c, idx) => (
              <g key={idx} transform={`translate(${c.x}, ${c.y})`} className="svg-bob" style={{ animationDelay: `${idx * 0.25}s` }}>
                <ellipse
                  rx={c.r}
                  ry={c.r * 0.68}
                  fill={cellGlow > 0.35 ? '#10b981' : '#38bdf8'}
                  fillOpacity="0.75"
                  stroke="#e0f2fe"
                  strokeWidth="1.5"
                />
                <circle r="3.2" fill="#fff" fillOpacity="0.85" />
              </g>
            ))}

            <text x="0" y="76" textAnchor="middle" fill="#67e8f9" fontSize="12" fontWeight="700">
              Petri Kabı · Hücre Kültürü / Bakteri Testi
            </text>
          </g>

          {/* Moving Micropipette */}
          <g transform={`translate(${pipX}, 40)`}>
            <polygon points="-8,0 8,0 5,52 -5,52" fill="#334155" stroke="#94a3b8" strokeWidth="1.6" />
            <polygon points="-4,52 4,52 1.5,78 -1.5,78" fill="#67e8f9" />
            <rect x="-12" y="-12" width="24" height="14" rx="4" fill="#0ea5e9" />
            <text x="20" y="22" fill="#e2e8f0" fontSize="10.5" fontWeight="600">Mikropipet</text>
          </g>

          {/* Falling CRISPR droplet */}
          {dropVisible && (
            <circle cx="420" cy={dropY} r="6.5" fill="#22d3ee" stroke="#ecfeff" strokeWidth="1.5" />
          )}

          {/* Microscope / Observation callout right */}
          <g transform="translate(620, 62)">
            <rect width="144" height="132" rx="14" fill="#0b1f3a" stroke={cellGlow > 0.4 ? '#34d399' : '#334155'} strokeWidth="2" />
            <text x="72" y="24" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700">GÖZLEM PANELİ</text>
            <circle cx="72" cy="68" r="24" fill="#051326" stroke="#22d3ee" strokeWidth="2" />
            <path d="M 56 68 Q 72 52 88 68 Q 72 84 56 68 Z" fill={cellGlow > 0.4 ? '#34d399' : '#38bdf8'} fillOpacity="0.65" />
            <text x="72" y="114" textAnchor="middle" fill={cellGlow > 0.4 ? '#6ee7b7' : '#94a3b8'} fontSize="10.5" fontWeight="700">
              {cellGlow > 0.4 ? 'Kültür Tepkisi: +%88' : 'Örnek Hazırlanıyor...'}
            </text>
          </g>
        </svg>
      );
    }

    // ======================== IN SILICO ========================
    if (active === 'in-silico') {
      const scanX = lerp(96, 374, ease(seg(progress, 0.05, 0.48)));
      const scorePct = Math.round(lerp(42, 97, ease(seg(progress, 0.35, 0.85))));
      const dockShift = lerp(24, 0, ease(seg(progress, 0.38, 0.72)));

      return (
        <svg viewBox="0 0 800 330" className="w-full h-full block" role="img" aria-label="In Silico bilgisayar simülasyonu ve yapay zeka modelleme animasyonu">
          <defs>
            <radialGradient id="silicoBg" cx="50%" cy="46%" r="65%">
              <stop offset="0%" stopColor="#23194f" />
              <stop offset="100%" stopColor="#050a1a" />
            </radialGradient>
          </defs>
          <rect width="800" height="330" fill="url(#silicoBg)" />

          {/* Subtle digital matrix grid */}
          {[140, 260, 380, 500, 620].map((gx) => (
            <line key={gx} x1={gx} y1="20" x2={gx} y2="270" stroke="#4c1d95" strokeOpacity="0.22" strokeWidth="1" />
          ))}

          {/* Main Workstation Monitor Frame */}
          <rect x="64" y="34" width="440" height="224" rx="16" fill="#09132b" stroke="#8b5cf6" strokeWidth="2.5" />
          <rect x="80" y="50" width="408" height="26" rx="6" fill="#171f42" />
          <circle cx="96" cy="63" r="4.5" fill="#fb7185" />
          <circle cx="110" cy="63" r="4.5" fill="#fbbf24" />
          <circle cx="124" cy="63" r="4.5" fill="#34d399" />
          <text x="284" y="67" textAnchor="middle" fill="#c4b5fd" fontSize="10.5" fontFamily="monospace" fontWeight="700">
            AI-GENOM-SIM v4.2 · MOLEKÜLER MODELLEME
          </text>

          {/* Simulated DNA + Drug/Protein docking */}
          <line x1="96" y1="130" x2="472" y2="130" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          {['A', 'T', 'G', 'C', 'A', 'T', 'C', 'G', 'G'].map((b, i) => (
            <g key={i}>
              <rect x={102 + i * 40} y="114" width="28" height="24" rx="5" fill={i >= 6 ? '#d97706' : '#0284c7'} />
              <text x={116 + i * 40} y="130" textAnchor="middle" fill="#fff" fontSize="10.5" fontFamily="monospace" fontWeight="700">{b}</text>
            </g>
          ))}

          {/* Scanning cursor bar */}
          <rect x={scanX} y="98" width="44" height="58" rx="8" fill="#22d3ee" fillOpacity="0.16" stroke="#22d3ee" strokeWidth="1.6" />

          {/* Simulated Ligand/gRNA docking */}
          <g transform={`translate(0, ${dockShift})`}>
            <ellipse cx="284" cy="196" rx="92" ry="28" fill="#7c3aed" fillOpacity="0.45" stroke="#c4b5fd" strokeWidth="2" />
            <text x="284" y="200" textAnchor="middle" fill="#f5f3ff" fontSize="11" fontWeight="700">
              Hedef Protein / Cas9 Uyumu
            </text>
          </g>
          <text x="284" y="244" textAnchor="middle" fill="#94a3b8" fontSize="10">
            Algoritma dijital ortamda bağlanma enerjisini ve PAM uyumunu test ediyor
          </text>

          {/* Right Panel: AI Prediction & Neural Nodes */}
          <rect x="524" y="34" width="212" height="224" rx="16" fill="#09132b" stroke="#22d3ee" strokeOpacity="0.55" strokeWidth="2" />
          <text x="630" y="60" textAnchor="middle" fill="#67e8f9" fontSize="11" fontWeight="700">YAPAY ZEKA TAHMİNİ</text>

          {/* Neural net mini graph */}
          {[
            [560, 92, 620, 108],
            [560, 126, 620, 108],
            [560, 126, 620, 144],
            [620, 108, 690, 124],
            [620, 144, 690, 124],
          ].map(([x1, y1, x2, y2], idx) => (
            <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#818cf8" strokeWidth="1.8" className="svg-dash-flow" />
          ))}
          {[
            [560, 92],
            [560, 126],
            [620, 108],
            [620, 144],
            [690, 124],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="7" fill="#a78bfa" stroke="#ede9fe" strokeWidth="1.5" className="svg-pulse" />
          ))}

          {/* Predicted metrics */}
          <text x="544" y="180" fill="#cbd5e1" fontSize="10.5">Hedef İsabet Skoru</text>
          <text x="716" y="180" textAnchor="end" fill="#34d399" fontSize="12" fontWeight="800">%{scorePct}</text>
          <rect x="544" y="188" width="172" height="8" rx="4" fill="#1e293b" />
          <rect x="544" y="188" width={(172 * scorePct) / 100} height="8" rx="4" fill="#34d399" />

          <text x="544" y="218" fill="#cbd5e1" fontSize="10.5">Hedef Dışı Risk</text>
          <text x="716" y="218" textAnchor="end" fill="#22d3ee" fontSize="11.5" fontWeight="700">Çok Düşük</text>
          <text x="630" y="244" textAnchor="middle" fill="#a5b4fc" fontSize="9.5">
            Islak deney öncesi sanal doğrulama
          </text>
        </svg>
      );
    }

    // ======================== IN VIVO ========================
    if (active === 'in-vivo') {
      const particleT = ease(seg(progress, 0.12, 0.62));
      const pX = lerp(118, 430, particleT);
      const pY = lerp(128, 168, particleT);
      const organActive = progress >= 0.56;

      return (
        <svg viewBox="0 0 800 330" className="w-full h-full block" role="img" aria-label="In Vivo canlı organizma içinde deney animasyonu">
          <defs>
            <radialGradient id="vivoBg" cx="50%" cy="46%" r="65%">
              <stop offset="0%" stopColor="#0e332c" />
              <stop offset="100%" stopColor="#040d14" />
            </radialGradient>
          </defs>
          <rect width="800" height="330" fill="url(#vivoBg)" />

          {/* Living Organism (Stylized Laboratory Mouse Silhouette) */}
          <g transform="translate(360, 165)">
            <ellipse cx="0" cy="6" rx="145" ry="74" fill="#1e293b" stroke="#34d399" strokeWidth="2.5" />
            {/* Mouse ears & head */}
            <circle cx="-116" cy="-48" r="26" fill="#334155" stroke="#6ee7b7" strokeWidth="2" />
            <circle cx="-90" cy="-58" r="22" fill="#1e293b" stroke="#6ee7b7" strokeWidth="2" />
            <circle cx="-126" cy="-8" r="5" fill="#f8fafc" />
            {/* Tail */}
            <path d="M 142 22 C 185 10, 206 46, 232 34" stroke="#94a3b8" strokeWidth="5" fill="none" strokeLinecap="round" />

            {/* Circulatory path */}
            <path d="M -80 8 Q -10 -24 68 4" stroke="#fb7185" strokeWidth="3.5" strokeDasharray="6 4" fill="none" className="svg-dash-flow" />

            {/* Target organ inside living body */}
            <g transform="translate(70, 4)">
              <ellipse rx="36" ry="24" fill={organActive ? '#059669' : '#be123c'} fillOpacity="0.72" stroke={organActive ? '#6ee7b7' : '#fda4af'} strokeWidth="2.4" className="svg-pulse" />
              <text y="4" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="700">Hedef Organ</text>
            </g>
            <text x="-20" y="98" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="700">
              Bütün Halindeki Canlı Organizma (Örn. Deney Faresi)
            </text>
          </g>

          {/* Delivery syringe / nanoparticle vector left */}
          <g transform="translate(74, 84)">
            <rect x="0" y="24" width="52" height="20" rx="5" fill="#0f2942" stroke="#38bdf8" strokeWidth="2" />
            <line x1="52" y1="34" x2="74" y2="34" stroke="#cbd5e1" strokeWidth="3" />
            <text x="26" y="14" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontWeight="700">İlaç / CRISPR</text>
          </g>

          {/* Traveling nanoparticle in bloodstream */}
          {progress >= 0.1 && (
            <g transform={`translate(${pX}, ${pY})`}>
              <circle r="10" fill="#22d3ee" fillOpacity="0.35" stroke="#67e8f9" strokeWidth="2" />
              <circle r="4" fill="#fff" />
            </g>
          )}

          {/* Right Live Physiological Monitor */}
          <g transform="translate(594, 48)">
            <rect width="166" height="156" rx="14" fill="#081a24" stroke="#34d399" strokeOpacity="0.65" strokeWidth="2" />
            <text x="83" y="24" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="700">CANLI TAKİP</text>
            <polyline
              points="18,74 44,74 56,50 68,94 82,62 94,74 148,74"
              stroke="#34d399"
              strokeWidth="2.6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="svg-dash-flow"
            />
            <text x="83" y="116" textAnchor="middle" fill="#e2e8f0" fontSize="10.5" fontWeight="600">
              {organActive ? 'Vücut İçi Yanıt: Dengeli ✓' : 'Taşıyıcı Dolaşımda...'}
            </text>
            <text x="83" y="138" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
              Hayvan · Bitki · Klinik İnsan
            </text>
          </g>
        </svg>
      );
    }

    // ======================== EX VIVO ========================
    const extractT = ease(seg(progress, 0.14, 0.50));
    const tissueX = lerp(176, 444, extractT);
    const tissueY = lerp(150, 146, extractT);
    const tested = progress >= 0.56;

    return (
      <svg viewBox="0 0 800 330" className="w-full h-full block" role="img" aria-label="Ex Vivo canlıdan alınan dokunun dış ortamda incelenmesi animasyonu">
        <defs>
          <radialGradient id="exvivoBg" cx="50%" cy="46%" r="65%">
            <stop offset="0%" stopColor="#2e2112" />
            <stop offset="100%" stopColor="#070d18" />
          </radialGradient>
        </defs>
        <rect width="800" height="330" fill="url(#exvivoBg)" />

        {/* Step 1: Donor Organism Left */}
        <g transform="translate(154, 150)">
          <rect x="-86" y="-86" width="172" height="172" rx="20" fill="#181624" stroke="#94a3b8" strokeOpacity="0.5" strokeWidth="2" />
          <circle cx="0" cy="-10" r="46" fill="#334155" fillOpacity="0.55" stroke="#cbd5e1" strokeWidth="2" />
          <text x="0" y="-64" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700">CANLI ORGANİZMA</text>
          <text x="0" y="64" textAnchor="middle" fill="#fbbf24" fontSize="10.5" fontWeight="600">Doku / Organ Alımı</text>
        </g>

        {/* Transfer Arrow */}
        <line x1="250" y1="146" x2="342" y2="146" stroke="#fbbf24" strokeWidth="3" className="svg-dash-flow" />
        <polygon points="340,140 352,146 340,152" fill="#fbbf24" />
        <text x="298" y="132" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700">Ameliyat / Biyopsi</text>

        {/* Step 2: Outside Perfusion / Preservation Chamber */}
        <g transform="translate(466, 150)">
          <rect x="-104" y="-92" width="218" height="184" rx="22" fill="#0d1e33" stroke="#fbbf24" strokeWidth="2.5" />
          <text x="5" y="-66" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700">DIŞ ORTAM KORUMA KABI</text>
          <ellipse cx="5" cy="14" rx="78" ry="38" fill="#0ea5e9" fillOpacity="0.16" stroke="#38bdf8" strokeWidth="1.8" />
          <text x="5" y="72" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="600">
            Doğal yapı ve işlev korunur
          </text>
        </g>

        {/* Moving Tissue Sample preserving intact structure */}
        <g transform={`translate(${tissueX}, ${tissueY})`}>
          <path
            d="M -26 -8 C -20 -26, 20 -26, 28 -4 C 34 16, 14 26, -8 22 C -26 18, -32 6, -26 -8 Z"
            fill={tested ? '#f59e0b' : '#e11d48'}
            fillOpacity="0.86"
            stroke="#fef3c7"
            strokeWidth="2.2"
          />
          <circle cx="-6" cy="-2" r="4.5" fill="#fff" fillOpacity="0.7" />
          <circle cx="10" cy="4" r="4.5" fill="#fff" fillOpacity="0.7" />
          <text y="36" textAnchor="middle" fill="#fef3c7" fontSize="9.5" fontWeight="700">Doku Parçası</text>
        </g>

        {/* Right Panel: Test / Functional Readout */}
        <g transform="translate(612, 58)">
          <rect width="150" height="184" rx="16" fill="#0d1e33" stroke={tested ? '#34d399' : '#64748b'} strokeWidth="2" />
          <text x="75" y="26" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700">EX VİVO ANALİZ</text>
          <circle cx="75" cy="76" r="24" fill="#061426" stroke={tested ? '#34d399' : '#fbbf24'} strokeWidth="2.2" />
          <text x="75" y="80" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800">
            {tested ? 'AKTİF' : 'HAZIR'}
          </text>
          <text x="75" y="126" textAnchor="middle" fill="#e2e8f0" fontSize="10.5">
            {tested ? 'Doğal İşlev: %94 ✓' : 'Oksijen & Besin Akışı'}
          </text>
          <text x="75" y="150" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
            Gerçek doku mimarisi
          </text>
        </g>
      </svg>
    );
  };

  return (
    <section
      aria-label="In Vitro, In Silico, In Vivo ve Ex Vivo animasyonlu karşılaştırma"
      className="rounded-2xl border border-slate-800 bg-[#081529] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-cyan-300">
            Etkileşimli Laboratuvar Rehberi
          </p>
          <h3 className="text-base sm:text-lg font-bold text-white">
            Araştırma Ortamları: In Vitro, In Silico, In Vivo ve Ex Vivo
          </h3>
        </div>

        {/* 4 Model tabs */}
        <div role="tablist" aria-label="Araştırma ortamı seç" className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#0b1b33] p-1 self-start sm:self-auto">
          {(['in-vitro', 'in-silico', 'in-vivo', 'ex-vivo'] as ModelKind[]).map((id) => {
            const isSel = active === id;
            const item = MODEL_DATA[id];
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isSel}
                onClick={() => selectTab(id)}
                className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-bold transition-colors min-h-[38px] ${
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
                  {meta.short} ({meta.latinSubtitle}) · {activeSubtitle.stage}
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

      {/* Selected Model Detail Card */}
      <div className={`rounded-xl border p-3.5 sm:p-4 space-y-2.5 ${meta.accentClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-white">{meta.fullName}</div>
          <span className="text-xs font-medium text-slate-200">{meta.latinSubtitle}</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">{meta.definition}</p>
        <p className="text-xs text-slate-200 leading-relaxed">
          <strong>Örnekler: </strong>
          {meta.examples}
        </p>
        <p className="text-xs text-slate-200 leading-relaxed">
          <strong>CRISPR-Cas9 Bağlantısı: </strong>
          {meta.crisprRole}
        </p>
        <div className="flex flex-wrap gap-1.5 pt-1">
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

      {/* Quick 4-card comparison */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-slate-800">
        {(['in-vitro', 'in-silico', 'in-vivo', 'ex-vivo'] as ModelKind[]).map((id) => {
          const item = MODEL_DATA[id];
          const isCurr = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => selectTab(id)}
              className={`rounded-xl border p-3 text-left transition-colors space-y-1 ${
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
                {item.latinSubtitle}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
