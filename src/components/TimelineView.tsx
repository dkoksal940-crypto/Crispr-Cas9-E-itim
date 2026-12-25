import { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ArrowRight,
  Award,
} from 'lucide-react';
import { playClickSound, playCorrectSound } from '../utils/audio';

interface Milestone {
  year: string;
  title: string;
  subtitle: string;
  who: string;
  summary: string;
  funFact: string;
  accent: string;
  badgeText: string;
}

const MILESTONES: Milestone[] = [
  {
    year: '1987',
    title: 'İlk Tekrarlı Dizilerin Gözlenmesi',
    subtitle: 'Beklenmedik bir DNA deseni',
    who: 'Yoshizumi Ishino ve ekibi (Osaka Üniversitesi)',
    summary:
      'Araştırmacılar laboratuvar kültüründe yetiştirilen E. coli bakterisinin DNA’sını incelerken (In Vitro) birbirini düzenli aralıklarla takip eden kısa tekrar dizilerini ilk kez fark etti. O yıllarda bu dizilerin ne işe yaradığı henüz bilinmiyordu.',
    funFact: 'Bilimde bazen “ne işe yarıyor?” diye merak edilen küçük bir gözlem, yıllar sonra devrim yaratabilir.',
    accent: '#38bdf8',
    badgeText: 'İlk Gözlem (In Vitro)',
  },
  {
    year: '2002',
    title: '“CRISPR” Adının Verilmesi',
    subtitle: 'Ortak bir bilimsel isim doğuyor',
    who: 'Ruud Jansen ve araştırma ekibi',
    summary:
      'Farklı bakteri ve arkelerin DNA dizileri bilgisayar algoritmalarıyla karşılaştırıldığında (In Silico) aynı tekrarlı yapıya rastlandı; bu bölgelere CRISPR adı verildi ve yakınındaki Cas genleri tanımlandı.',
    funFact: 'CRISPR kısaltması ilk kez 2002 yılında bir bilimsel makalede standart terim olarak kullanıldı.',
    accent: '#22d3ee',
    badgeText: 'Dijital Analiz (In Silico)',
  },
  {
    year: '2005',
    title: 'Virüs İzlerinin Keşfi',
    subtitle: 'Bakteri DNA’sında şaşırtıcı eşleşme',
    who: 'Francisco Mojica ve bağımsız araştırma grupları',
    summary:
      'Tekrar dizilerinin arasındaki “ara parçaların” bilgisayar veri tabanlarında taranmasıyla (In Silico) bakteriye daha önce saldıran virüslerin DNA parçalarıyla eşleştiği anlaşıldı. Bu bulgu CRISPR’ın bir savunma hafızası olabileceğini gösterdi.',
    funFact: 'Araştırmacılar ilk olarak doğadaki bu dizileri dijital bir “fotoğraf albümü” gibi karşılaştırarak gerçeğe ulaştı.',
    accent: '#818cf8',
    badgeText: 'Veri Eşleme (In Silico)',
  },
  {
    year: '2007',
    title: 'Doğal Bağışıklığın Kanıtlanması',
    subtitle: 'Yoğurt bakterilerinde deneysel doğrulama',
    who: 'Rodolphe Barrangou, Philippe Horvath ve ekibi',
    summary:
      'Yoğurt yapımında kullanılan Streptococcus thermophilus bakterileri üzerinde kontrollü deney tüpü ve kültür çalışmaları yapılarak (In Vitro) CRISPR sisteminin gerçekten virüslere karşı kalıtsal bağışıklık sağladığı kanıtlandı.',
    funFact: 'CRISPR’ın ilk büyük deneysel kanıtı gıda bilimi laboratuvarlarında elde edildi!',
    accent: '#a78bfa',
    badgeText: 'Kültür Kanıtı (In Vitro)',
  },
  {
    year: '2012',
    title: 'Programlanabilir Cas9 – gRNA Atılımı',
    subtitle: 'Gen düzenlemede dönüm noktası',
    who: 'Jennifer Doudna ve Emmanuelle Charpentier',
    summary:
      'Cas9 proteininin deney tüpü koşullarında tek parça rehber RNA (sgRNA) ile programlanarak (In Vitro) istenen hemen her DNA dizisini kesebileceği gösterildi. Böylece doğal bakteri savunması güçlü bir biyoteknoloji aracına dönüştü.',
    funFact: 'Rehber RNA dizisini değiştirmek, aynı makası bambaşka bir sayfaya yönlendirmek gibidir.',
    accent: '#f43f5e',
    badgeText: 'Deney Tüpü (In Vitro)',
  },
  {
    year: '2013',
    title: 'Memeli Hücrelerinde Gen Düzenleme',
    subtitle: 'İnsan ve fare hücre kültürlerinde uygulama',
    who: 'Feng Zhang, George Church ve çeşitli araştırma ekipleri',
    summary:
      'CRISPR-Cas9 sisteminin petri kabındaki fare ve insan hücre kültürlerinde (In Vitro) de çalışabildiği gösterildi. Bu gelişme tıp araştırmalarının hızla büyümesinin önünü açtı.',
    funFact: 'Artık araştırmacılar tek bir genin görevini birkaç hafta içinde inceleyebilir hâle geldi.',
    accent: '#2dd4bf',
    badgeText: 'Hücre Kültürü (In Vitro)',
  },
  {
    year: '2020',
    title: 'Nobel Kimya Ödülü',
    subtitle: 'Genom düzenleme yöntemine uluslararası onur',
    who: 'Emmanuelle Charpentier ve Jennifer Doudna',
    summary:
      'Deney tüpü çalışmalarından (In Vitro) canlı organizma modellerine (In Vivo) uzanan “genom düzenleme yöntemi” nedeniyle 2020 Nobel Kimya Ödülü iki bilim insanına verildi.',
    funFact: 'Bu ödül, Nobel Kimya Ödülü tarihinde ilk kez iki kadın bilim insanının paylaştığı ödül oldu.',
    accent: '#f59e0b',
    badgeText: 'Nobel Ödülü',
  },
  {
    year: '2023+',
    title: 'İlk Onaylı Tedaviler ve Gelecek',
    subtitle: 'Laboratuvardan kliniğe uzanan yolculuk',
    who: 'Uluslararası klinik araştırma ekipleri',
    summary:
      'Orak hücre hastalığı için hastadan alınan kan hücrelerinin dış ortamda düzenlenip geri verildiği tedaviler (Ex Vivo) ve doğrudan canlı vücudunda uygulanan çalışmalar (In Vivo) çeşitli ülkelerde onaylar aldı.',
    funFact: 'Gelecekteki çalışmalar hem teknik güvenliği artırmaya hem de biyoetik kuralları güçlendirmeye odaklanıyor.',
    accent: '#10b981',
    badgeText: 'Klinik (Ex Vivo / In Vivo)',
  },
];

interface TimelineViewProps {
  soundEnabled: boolean;
  alreadyVisited: boolean;
  onComplete: () => void;
  onGoToEthics: () => void;
}

export function TimelineView({
  soundEnabled,
  alreadyVisited,
  onComplete,
  onGoToEthics,
}: TimelineViewProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [seenIds, setSeenIds] = useState<number[]>([0]);

  const active = MILESTONES[activeIdx];

  useEffect(() => {
    setSeenIds((prev) => (prev.includes(activeIdx) ? prev : [...prev, activeIdx]));
  }, [activeIdx]);

  useEffect(() => {
    if (seenIds.length === MILESTONES.length && !alreadyVisited) {
      playCorrectSound(soundEnabled);
      onComplete();
    }
  }, [seenIds.length, alreadyVisited, onComplete, soundEnabled]);

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => {
      if (activeIdx < MILESTONES.length - 1) {
        setActiveIdx((i) => i + 1);
      } else {
        setPlaying(false);
      }
    }, 4500);
    return () => window.clearTimeout(t);
  }, [playing, activeIdx]);

  const jump = (idx: number) => {
    playClickSound(soundEnabled);
    setActiveIdx(Math.max(0, Math.min(MILESTONES.length - 1, idx)));
  };

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:py-8 space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <p className="text-xs sm:text-sm font-medium text-amber-300">
            1987’den Günümüze Keşif Hikâyesi
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            CRISPR Tarihçe Zaman Çizelgesi
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 tabular-nums">
            İncelenen dönem: {seenIds.length} / {MILESTONES.length}
            {alreadyVisited && ' · Tamamlandı ✓'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playClickSound(soundEnabled);
            if (activeIdx === MILESTONES.length - 1 && !playing) {
              setActiveIdx(0);
              setPlaying(true);
            } else {
              setPlaying((p) => !p);
            }
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-[#061021] hover:bg-cyan-300 transition-colors min-h-[44px]"
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          <span>{playing ? 'Turu Durdur' : 'Zaman Çizelgesini Oynat'}</span>
        </button>
      </div>

      {/* Horizontal animated timeline rail */}
      <div className="relative overflow-x-auto pb-2">
        <div className="min-w-[680px] flex items-center justify-between gap-2 relative px-2 py-3">
          <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-slate-800 rounded-full" />
          <div
            className="absolute left-6 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-cyan-400 via-violet-400 to-amber-400 rounded-full transition-all duration-500"
            style={{
              width: `calc(${(activeIdx / (MILESTONES.length - 1)) * 100}% - 12px)`,
            }}
          />

          {MILESTONES.map((m, idx) => {
            const isCurr = idx === activeIdx;
            const visited = seenIds.includes(idx);
            return (
              <button
                key={m.year}
                type="button"
                onClick={() => jump(idx)}
                className="relative z-10 flex flex-col items-center gap-2 group"
              >
                <span
                  className={`h-11 w-11 sm:h-12 sm:w-12 rounded-full border-2 flex items-center justify-center font-mono text-[11px] sm:text-xs font-bold tabular-nums transition-all duration-300 ${
                    isCurr
                      ? 'scale-110 bg-cyan-400 border-white text-[#061021] shadow-lg'
                      : visited
                      ? 'bg-[#10294a] border-cyan-400 text-cyan-200'
                      : 'bg-[#0b1b33] border-slate-700 text-slate-400 group-hover:border-slate-500'
                  }`}
                >
                  {m.year}
                </span>
                <span
                  className={`text-[10px] sm:text-[11px] max-w-[78px] text-center leading-tight ${
                    isCurr ? 'text-white font-semibold' : 'text-slate-400'
                  }`}
                >
                  {m.badgeText}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Milestone Showcase */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Animated visual emblem */}
          <div className="lg:col-span-5 bg-[#07152b] p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-4 border-b lg:border-b-0 lg:border-r border-slate-800">
            <svg viewBox="0 0 240 160" className="w-56 h-36" role="img" aria-label={active.year}>
              <circle
                cx="120"
                cy="80"
                r="58"
                fill={active.accent}
                fillOpacity="0.14"
                stroke={active.accent}
                strokeWidth="2.5"
                className="svg-pulse"
              />
              <circle
                cx="120"
                cy="80"
                r="46"
                fill="none"
                stroke={active.accent}
                strokeOpacity="0.45"
                strokeWidth="1.5"
                strokeDasharray="6 6"
                className="svg-dash-flow"
              />
              <text
                x="120"
                y="88"
                textAnchor="middle"
                fill="#fff"
                fontSize={active.year.length > 4 ? '26' : '30'}
                fontFamily="monospace"
                fontWeight="700"
              >
                {active.year}
              </text>
              <circle cx="62" cy="40" r="6" fill={active.accent} className="svg-bob" />
              <circle cx="182" cy="118" r="5" fill="#22d3ee" className="svg-bob" style={{ animationDelay: '0.5s' }} />
            </svg>
            <div className="text-xs font-semibold tracking-wide" style={{ color: active.accent }}>
              {active.badgeText}
            </div>
            <div className="text-xs text-slate-300 max-w-xs">{active.who}</div>
          </div>

          {/* Detail text */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-2xl sm:text-3xl font-bold text-white">{active.title}</h2>
                <p className="text-sm sm:text-base text-cyan-200">{active.subtitle}</p>
              </div>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {active.summary}
              </p>
              <div className="rounded-xl border border-slate-800 bg-[#081529] p-4 space-y-1">
                <div className="text-xs font-semibold text-amber-300">İlginç Bilgi</div>
                <p className="text-sm text-slate-300 leading-relaxed">{active.funFact}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => jump(activeIdx - 1)}
                  disabled={activeIdx === 0}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0e213d] px-3 py-2 text-xs sm:text-sm text-slate-100 hover:border-cyan-400/60 disabled:opacity-40 min-h-[42px]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Önceki</span>
                </button>
                <button
                  type="button"
                  onClick={() => jump(activeIdx + 1)}
                  disabled={activeIdx === MILESTONES.length - 1}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0e213d] px-3 py-2 text-xs sm:text-sm text-slate-100 hover:border-cyan-400/60 disabled:opacity-40 min-h-[42px]"
                >
                  <span>Sonraki</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {seenIds.length === MILESTONES.length && (
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Tüm tarihçe incelendi!</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA linking naturally to Ethics Game */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0b1b33] p-5">
        <div className="flex items-center gap-3">
          <Award className="w-6 h-6 text-amber-300 shrink-0" />
          <p className="text-sm text-slate-200">
            CRISPR’ın nasıl keşfedildiğini gördün. Şimdi bu teknolojinin etik boyutlarını örnek vakalarda değerlendir!
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToEthics}
          className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-[#061021] hover:bg-cyan-300 whitespace-nowrap"
        >
          <span>Etik Karar Oyununa Geç</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </main>
  );
}
