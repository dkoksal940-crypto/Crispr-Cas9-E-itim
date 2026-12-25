import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eraser,
  Link2,
  RotateCcw,
  Sparkles,
  Timer,
  XCircle,
} from 'lucide-react';
import { playClickSound, playCorrectSound, playWrongSound } from '../../utils/audio';

interface ConceptPair {
  id: string;
  term: string;
  shortHint: string;
  def: string;
}

const CONCEPT_POOL: ConceptPair[] = [
  { id: 'cas9', term: 'Cas9', shortHint: 'Enzim', def: 'DNA kesen moleküler makas' },
  { id: 'pam', term: 'PAM (NGG)', shortHint: 'İşaret dizisi', def: 'Cas9 durak ve onay işareti' },
  { id: 'grna', term: 'gRNA', shortHint: 'Rehber RNA', def: 'Hedef DNA’ya götüren rehber RNA' },
  { id: 'mrna', term: 'mRNA', shortHint: 'Mesajcı RNA', def: 'DNA şifresini ribozoma taşıyan mesajcı' },
  { id: 'trna', term: 'tRNA', shortHint: 'Taşıyıcı RNA', def: 'Ribozoma amino asit taşıyan adaptör' },
  { id: 'hdr', term: 'HDR', shortHint: 'Onarım yolu', def: 'Sağlam şablonla hatasız onarım' },
  { id: 'nhej', term: 'NHEJ', shortHint: 'Onarım yolu', def: 'Şablonsuz hızlı uç birleştirme' },
  { id: 'dna', term: 'DNA', shortHint: 'Molekül', def: 'Çift sarmallı kalıtım molekülü' },
  { id: 'mutasyon', term: 'Mutasyon', shortHint: 'Değişim', def: 'DNA dizisindeki kalıcı değişim' },
  { id: 'indel', term: 'İndel', shortHint: 'Kesim izi', def: 'Küçük baz ekleme veya silme izi' },
  { id: 'offtarget', term: 'Hedef Dışı', shortHint: 'Risk', def: 'İstenmeyen bölgede yapılan kesim' },
  { id: 'kromozom', term: 'Kromozom', shortHint: 'Yapı', def: 'Histonlara sarılı paketlenmiş DNA' },
  {
    id: 'invitro',
    term: 'In Vitro',
    shortHint: 'Cam İçinde',
    def: 'Deney tüpü veya petri kabında yapılan çalışma (Cam İçinde)',
  },
  {
    id: 'insilico',
    term: 'In Silico',
    shortHint: 'Bilgisayar Ortamı',
    def: 'Bilgisayar simülasyonu ve algoritmalarla yapılan analiz (Bilgisayar Ortamında)',
  },
  {
    id: 'invivo',
    term: 'In Vivo',
    shortHint: 'Canlı İçinde',
    def: 'Bütün halindeki canlı organizma üzerinde yapılan deney (Canlı İçinde)',
  },
  {
    id: 'exvivo',
    term: 'Ex Vivo',
    shortHint: 'Canlı Dışında',
    def: 'Canlıdan alınan doku veya organın dış ortamda incelenmesi (Canlı Dışında)',
  },
];

const ROUND_SIZE = 8;

const NEUTRAL_LINK_COLORS = [
  '#38bdf8',
  '#818cf8',
  '#2dd4bf',
  '#c084fc',
  '#60a5fa',
  '#a78bfa',
  '#22d3ee',
  '#f472b6',
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface RoundData {
  terms: ConceptPair[];
  defs: ConceptPair[];
}

function buildRound(): RoundData {
  const envIds = new Set(['invitro', 'insilico', 'invivo', 'exvivo']);
  const envPairs = shuffle(CONCEPT_POOL.filter((item) => envIds.has(item.id)));
  const corePairs = shuffle(CONCEPT_POOL.filter((item) => !envIds.has(item.id)));
  const guaranteedEnvCount = 2 + Math.floor(Math.random() * 2); // 2 veya 3 araştırma ortamı kavramı her turda yer alır
  const chosen = shuffle([
    ...envPairs.slice(0, guaranteedEnvCount),
    ...corePairs.slice(0, ROUND_SIZE - guaranteedEnvCount),
  ]);
  return {
    terms: chosen,
    defs: shuffle(chosen),
  };
}

interface ConnectorLine {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  dashed?: boolean;
}

interface MemoryMatchGameProps {
  soundEnabled: boolean;
  onBack: () => void;
  onFinish: (score: number) => void;
}

export function MemoryMatchGame({ soundEnabled, onBack, onFinish }: MemoryMatchGameProps) {
  const [round, setRound] = useState<RoundData>(() => buildRound());
  // Maps termId -> defId (user's chosen pairings before final check)
  const [pairings, setPairings] = useState<Record<string, string>>({});
  // Terms locked as confirmed correct after checking
  const [lockedCorrectIds, setLockedCorrectIds] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [checkAttempts, setCheckAttempts] = useState(0);
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [selectedDefId, setSelectedDefId] = useState<string | null>(null);
  const [hoveredTermId, setHoveredTermId] = useState<string | null>(null);
  const [hoveredDefId, setHoveredDefId] = useState<string | null>(null);
  const [draggingTermId, setDraggingTermId] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [finished, setFinished] = useState(false);
  const [allMatched, setAllMatched] = useState(false);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'ok' | 'err'; text: string } | null>(null);
  const [lines, setLines] = useState<ConnectorLine[]>([]);
  const [boardSize, setBoardSize] = useState({ width: 0, height: 0 });

  const boardRef = useRef<HTMLDivElement | null>(null);
  const termDotRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const defDotRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  useEffect(() => {
    if (finished || allMatched) return;
    const id = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished, allMatched]);

  const pairedCount = Object.keys(pairings).length;

  // Reverse lookup: defId -> termId
  const defToTerm: Record<string, string> = {};
  Object.entries(pairings).forEach(([tId, dId]) => {
    defToTerm[dId] = tId;
  });

  const recomputeLines = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const bRect = board.getBoundingClientRect();
    setBoardSize({ width: bRect.width, height: bRect.height });

    const getCoords = (termId: string, defId: string) => {
      const tEl = termDotRefs.current[termId];
      const dEl = defDotRefs.current[defId];
      if (!tEl || !dEl) return null;
      const tRect = tEl.getBoundingClientRect();
      const dRect = dEl.getBoundingClientRect();
      return {
        x1: tRect.left + tRect.width / 2 - bRect.left,
        y1: tRect.top + tRect.height / 2 - bRect.top,
        x2: dRect.left + dRect.width / 2 - bRect.left,
        y2: dRect.top + dRect.height / 2 - bRect.top,
      };
    };

    const nextLines: ConnectorLine[] = [];

    round.terms.forEach((term, idx) => {
      const defId = pairings[term.id];
      if (!defId) return;
      const c = getCoords(term.id, defId);
      if (!c) return;

      if (lockedCorrectIds.includes(term.id)) {
        nextLines.push({
          id: `ok-${term.id}`,
          ...c,
          color: '#10b981',
        });
      } else if (checked) {
        const ok = term.id === defId;
        nextLines.push({
          id: `chk-${term.id}`,
          ...c,
          color: ok ? '#10b981' : '#fb7185',
          dashed: !ok,
        });
      } else {
        nextLines.push({
          id: `pair-${term.id}`,
          ...c,
          color: NEUTRAL_LINK_COLORS[idx % NEUTRAL_LINK_COLORS.length],
        });
      }
    });

    if (selectedTermId && hoveredDefId && !lockedCorrectIds.includes(selectedTermId)) {
      const c = getCoords(selectedTermId, hoveredDefId);
      if (c) {
        nextLines.push({
          id: 'hover-def-preview',
          ...c,
          color: '#38bdf8',
          dashed: true,
        });
      }
    } else if (selectedDefId && hoveredTermId && !lockedCorrectIds.includes(hoveredTermId)) {
      const c = getCoords(hoveredTermId, selectedDefId);
      if (c) {
        nextLines.push({
          id: 'hover-term-preview',
          ...c,
          color: '#a78bfa',
          dashed: true,
        });
      }
    }

    setLines(nextLines);
  }, [pairings, lockedCorrectIds, checked, round.terms, selectedTermId, selectedDefId, hoveredTermId, hoveredDefId]);

  useLayoutEffect(() => {
    recomputeLines();
    const board = boardRef.current;
    if (!board || typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', recomputeLines);
      return () => window.removeEventListener('resize', recomputeLines);
    }
    const ro = new ResizeObserver(() => recomputeLines());
    ro.observe(board);
    window.addEventListener('resize', recomputeLines);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', recomputeLines);
    };
  }, [recomputeLines, round, finished]);

  const connectPair = (termId: string, defId: string) => {
    if (finished || allMatched) return;
    if (lockedCorrectIds.includes(termId)) return;
    const lockedDefOwner = defToTerm[defId];
    if (lockedDefOwner && lockedCorrectIds.includes(lockedDefOwner)) return;

    playClickSound(soundEnabled);
    setPairings((prev) => {
      const next = { ...prev };
      // If another unlocked term was connected to this def, disconnect it first
      Object.entries(next).forEach(([tId, dId]) => {
        if (dId === defId && tId !== termId) {
          delete next[tId];
        }
      });
      next[termId] = defId;
      return next;
    });
    if (checked) {
      setChecked(false);
      setFeedback(null);
    }
    setSelectedTermId(null);
    setSelectedDefId(null);
    setHoveredTermId(null);
    setHoveredDefId(null);
  };

  const removePairByTerm = (termId: string) => {
    if (finished || allMatched || lockedCorrectIds.includes(termId)) return;
    playClickSound(soundEnabled);
    setPairings((prev) => {
      const next = { ...prev };
      delete next[termId];
      return next;
    });
    if (checked) {
      setChecked(false);
      setFeedback(null);
    }
  };

  const handleTermClick = (termId: string) => {
    if (finished || allMatched || lockedCorrectIds.includes(termId)) return;

    if (selectedDefId) {
      connectPair(termId, selectedDefId);
      return;
    }

    // If user clicks an already-paired concept (and nothing else is selected), unpair it so they can change easily
    if (pairings[termId] && selectedTermId !== termId) {
      removePairByTerm(termId);
      setSelectedTermId(termId);
      return;
    }

    playClickSound(soundEnabled);
    setSelectedTermId((prev) => (prev === termId ? null : termId));
  };

  const handleDefClick = (defId: string) => {
    if (finished || allMatched) return;
    const owner = defToTerm[defId];
    if (owner && lockedCorrectIds.includes(owner)) return;

    if (selectedTermId) {
      connectPair(selectedTermId, defId);
      return;
    }

    if (owner && selectedDefId !== defId) {
      removePairByTerm(owner);
      setSelectedDefId(defId);
      return;
    }

    playClickSound(soundEnabled);
    setSelectedDefId((prev) => (prev === defId ? null : defId));
  };

  const handleCheckAll = () => {
    if (allMatched || finished) return;
    if (pairedCount < ROUND_SIZE) {
      playWrongSound(soundEnabled);
      setFeedback({
        kind: 'info',
        text: `Kontrol etmek için önce tüm kavramları eşleştir (${pairedCount} / ${ROUND_SIZE} tamamlandı).`,
      });
      return;
    }

    const attempts = checkAttempts + 1;
    setCheckAttempts(attempts);
    setChecked(true);
    setSelectedTermId(null);
    setSelectedDefId(null);

    const correctIds = round.terms
      .filter((t) => pairings[t.id] === t.id)
      .map((t) => t.id);
    const wrongCount = ROUND_SIZE - correctIds.length;

    if (wrongCount === 0) {
      playCorrectSound(soundEnabled);
      const earned = Math.max(50, 140 - (attempts - 1) * 20);
      setScore(earned);
      setLockedCorrectIds(correctIds);
      setAllMatched(true);
      setFeedback({
        kind: 'ok',
        text: `Tebrikler! ${ROUND_SIZE} kavramın tamamı doğru eşleşti (${earned} puan).`,
      });
    } else {
      playWrongSound(soundEnabled);
      setFeedback({
        kind: 'err',
        text: `${correctIds.length} doğru, ${wrongCount} yanlış eşleşme var. Yanlışları düzeltip tekrar kontrol edebilirsin.`,
      });
    }
  };

  const handleFixWrongs = () => {
    playClickSound(soundEnabled);
    const correctIds = round.terms
      .filter((t) => pairings[t.id] === t.id)
      .map((t) => t.id);
    setLockedCorrectIds(correctIds);
    setPairings((prev) => {
      const next: Record<string, string> = {};
      correctIds.forEach((id) => {
        next[id] = prev[id];
      });
      return next;
    });
    setChecked(false);
    setSelectedTermId(null);
    setSelectedDefId(null);
    setFeedback({
      kind: 'info',
      text: `${correctIds.length} doğru eşleşme kilitlendi. Kalan ${ROUND_SIZE - correctIds.length} kavramı yeniden eşleştir!`,
    });
  };

  const handleClearUnlocked = () => {
    if (allMatched || finished) return;
    playClickSound(soundEnabled);
    setPairings((prev) => {
      const next: Record<string, string> = {};
      lockedCorrectIds.forEach((id) => {
        if (prev[id]) next[id] = prev[id];
      });
      return next;
    });
    setChecked(false);
    setSelectedTermId(null);
    setSelectedDefId(null);
    setFeedback({ kind: 'info', text: 'Eşleştirmeler temizlendi. Baştan eşleştirebilirsin.' });
  };

  const handleFinish = () => {
    playClickSound(soundEnabled);
    setFinished(true);
    onFinish(score);
  };

  const handleRestart = () => {
    playClickSound(soundEnabled);
    setRound(buildRound());
    setPairings({});
    setLockedCorrectIds([]);
    setChecked(false);
    setCheckAttempts(0);
    setSelectedTermId(null);
    setSelectedDefId(null);
    setHoveredTermId(null);
    setHoveredDefId(null);
    setDraggingTermId(null);
    setSeconds(0);
    setFinished(false);
    setAllMatched(false);
    setScore(0);
    setFeedback(null);
  };

  const getTermIndex = (id: string) => round.terms.findIndex((t) => t.id === id) + 1;
  const wrongCountAfterCheck = checked
    ? round.terms.filter((t) => pairings[t.id] !== t.id).length
    : 0;

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0b1b33] px-3 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:border-cyan-400/60 min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Geri · Oyunlara Dön</span>
        </button>

        <div className="flex items-center gap-4 text-xs sm:text-sm text-slate-300 tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Link2 className="w-4 h-4 text-cyan-300" />
            {pairedCount} / {ROUND_SIZE} Bağlandı
          </span>
          {checked && (
            <span className={wrongCountAfterCheck > 0 ? 'text-rose-300 font-semibold' : 'text-emerald-300 font-semibold'}>
              {wrongCountAfterCheck > 0 ? `${wrongCountAfterCheck} Yanlış` : 'Tümü Doğru!'}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Timer className="w-4 h-4 text-amber-300" />
            {seconds} sn
          </span>
        </div>
      </div>

      {!finished ? (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-medium text-indigo-300">
                Oyun 6 · Bilgisayar Ortamında Kavram Eşleştirme (In Silico)
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">Kavram–Tanım Eşleştirme</h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Dijital eşleştirme tahtasında (In Silico) tüm{' '}
                <span className="text-cyan-300 font-semibold">8 kavramı</span> sağdaki{' '}
                <span className="text-violet-300 font-semibold">tanımlarla</span> bağla (tıkla
                veya sürükle), hepsi bitince en alttaki <strong>Kontrol Et</strong> düğmesine bas.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0e213d] px-3 py-2 text-xs text-slate-200 hover:border-cyan-400/60"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Yeni Set / Karıştır</span>
            </button>
          </div>

          <div className="min-h-[38px] flex items-center justify-between gap-3 rounded-xl border border-slate-700/80 bg-[#081529] px-3.5 py-2 text-xs sm:text-sm">
            {feedback ? (
              <span
                className={`inline-flex items-center gap-2 font-medium ${
                  feedback.kind === 'ok'
                    ? 'text-emerald-300'
                    : feedback.kind === 'err'
                    ? 'text-rose-300'
                    : 'text-cyan-200'
                }`}
              >
                {feedback.kind === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : feedback.kind === 'err' ? (
                  <XCircle className="w-4 h-4 shrink-0" />
                ) : null}
                <span>{feedback.text}</span>
              </span>
            ) : selectedTermId ? (
              <span className="text-cyan-300 font-medium">
                Seçili kavram:{' '}
                <strong className="underline">
                  {round.terms.find((t) => t.id === selectedTermId)?.term}
                </strong>{' '}
                — şimdi sağ sütundan tanımını seç.
              </span>
            ) : selectedDefId ? (
              <span className="text-violet-300 font-medium">
                Tanım seçildi — şimdi sol sütundan uygun kavramı seç.
              </span>
            ) : (
              <span className="text-slate-400">
                Bağlantıların doğru/yanlış olduğu sen <strong>Kontrol Et</strong> diyene kadar gizli
                kalır. Bağlı bir karta tıklayarak bağlantıyı değiştirebilirsin.
              </span>
            )}
            <span className="text-[11px] font-semibold text-slate-400 tabular-nums shrink-0">
              %{Math.round((pairedCount / ROUND_SIZE) * 100)}
            </span>
          </div>

          <div
            ref={boardRef}
            className="relative grid grid-cols-1 sm:grid-cols-[minmax(0,0.92fr)_64px_minmax(0,1.28fr)] lg:grid-cols-[minmax(0,0.88fr)_96px_minmax(0,1.32fr)] gap-y-4 sm:gap-y-0 items-stretch"
          >
            {/* Curved connector SVG across middle gutter */}
            <svg
              width={boardSize.width}
              height={boardSize.height}
              className="pointer-events-none hidden sm:block absolute inset-0 z-10 overflow-visible"
              aria-hidden="true"
            >
              {lines.map((line) => {
                const dx = Math.max(36, Math.abs(line.x2 - line.x1) * 0.52);
                const d = `M ${line.x1} ${line.y1} C ${line.x1 + dx} ${line.y1}, ${line.x2 - dx} ${line.y2}, ${line.x2} ${line.y2}`;
                return (
                  <g key={line.id}>
                    <path
                      d={d}
                      fill="none"
                      stroke={line.color}
                      strokeWidth={line.dashed ? 2.5 : 4}
                      strokeOpacity={line.dashed ? 0.9 : 0.28}
                      strokeDasharray={line.dashed ? '6 6' : undefined}
                    />
                    {!line.dashed && (
                      <path
                        d={d}
                        fill="none"
                        stroke={line.color}
                        strokeWidth={2.5}
                        strokeLinecap="round"
                      />
                    )}
                    <circle cx={line.x1} cy={line.y1} r={4} fill={line.color} />
                    <circle cx={line.x2} cy={line.y2} r={4} fill={line.color} />
                  </g>
                );
              })}
            </svg>

            {/* Left Column: Concepts */}
            <div className="space-y-2.5 z-20">
              <div className="flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-2">
                <Sparkles className="w-4 h-4 text-cyan-300 shrink-0" />
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-cyan-300">
                  Kavramlar
                </span>
                <span className="ml-auto text-[11px] font-semibold text-cyan-200 tabular-nums">
                  {ROUND_SIZE} Terim
                </span>
              </div>

              <div className="space-y-2.5">
                {round.terms.map((item, idx) => {
                  const chosenDefId = pairings[item.id];
                  const isPaired = Boolean(chosenDefId);
                  const isLockedOk = lockedCorrectIds.includes(item.id);
                  const isCheckedOk = checked && chosenDefId === item.id;
                  const isCheckedWrong = checked && isPaired && chosenDefId !== item.id;
                  const isSelected = selectedTermId === item.id;
                  const isDragging = draggingTermId === item.id;
                  const neutralColor = NEUTRAL_LINK_COLORS[idx % NEUTRAL_LINK_COLORS.length];

                  return (
                    <button
                      key={item.id}
                      type="button"
                      draggable={!isLockedOk && !allMatched}
                      onDragStart={(e) => {
                        setDraggingTermId(item.id);
                        setSelectedTermId(item.id);
                        setSelectedDefId(null);
                        e.dataTransfer.setData('text/plain', item.id);
                      }}
                      onDragEnd={() => {
                        setDraggingTermId(null);
                        setHoveredDefId(null);
                      }}
                      onMouseEnter={() => setHoveredTermId(item.id)}
                      onMouseLeave={() => setHoveredTermId(null)}
                      onClick={() => handleTermClick(item.id)}
                      disabled={isLockedOk || allMatched}
                      className={`relative w-full min-h-[58px] rounded-xl border-2 px-3.5 py-2.5 text-left flex items-center gap-3 transition-all duration-150 ${
                        isLockedOk || isCheckedOk
                          ? 'border-emerald-400/90 bg-emerald-500/15 text-emerald-100'
                          : isCheckedWrong
                          ? 'border-rose-400 bg-rose-500/20 text-rose-100'
                          : isSelected || isDragging
                          ? 'border-cyan-400 bg-cyan-500/20 text-white shadow-lg shadow-cyan-500/15 translate-x-0.5'
                          : isPaired
                          ? 'border-sky-400/65 bg-sky-500/10 text-white hover:border-sky-300'
                          : 'border-slate-700 bg-[#081529] text-slate-100 hover:border-cyan-400/70 hover:bg-[#0e213d]'
                      } ${isLockedOk || allMatched ? 'cursor-default' : ''}`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 tabular-nums ${
                          isLockedOk || isCheckedOk
                            ? 'bg-emerald-500 text-[#04140d]'
                            : isCheckedWrong
                            ? 'bg-rose-500 text-white'
                            : isSelected
                            ? 'bg-cyan-400 text-[#061021]'
                            : isPaired
                            ? 'text-[#061021]'
                            : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                        }`}
                        style={
                          isPaired && !isLockedOk && !isCheckedOk && !isCheckedWrong && !isSelected
                            ? { backgroundColor: neutralColor }
                            : undefined
                        }
                      >
                        {isLockedOk || isCheckedOk ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : isCheckedWrong ? (
                          <XCircle className="w-4 h-4" />
                        ) : (
                          idx + 1
                        )}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="text-sm sm:text-base font-extrabold leading-tight truncate">
                          {item.term}
                        </div>
                        <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                          {item.shortHint}
                        </div>
                      </div>

                      <span
                        ref={(el) => {
                          termDotRefs.current[item.id] = el;
                        }}
                        style={
                          isLockedOk || isCheckedOk
                            ? { backgroundColor: '#10b981', borderColor: '#6ee7b7' }
                            : isCheckedWrong
                            ? { backgroundColor: '#fb7185', borderColor: '#fecdd3' }
                            : isPaired
                            ? { backgroundColor: neutralColor, borderColor: '#ffffff' }
                            : undefined
                        }
                        className={`hidden sm:block absolute -right-[9px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 transition-transform ${
                          isSelected
                            ? 'bg-cyan-400 border-white scale-125'
                            : isPaired || isLockedOk || isCheckedOk || isCheckedWrong
                            ? 'scale-110'
                            : 'bg-[#0b1b33] border-cyan-400/60'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="hidden sm:block" aria-hidden="true" />

            {/* Right Column: Definitions */}
            <div className="space-y-2.5 z-20">
              <div className="flex items-center gap-2 rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-2">
                <BookOpen className="w-4 h-4 text-violet-300 shrink-0" />
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-violet-300">
                  Tanımlar
                </span>
                <span className="ml-auto text-[11px] font-semibold text-violet-200">
                  Karışık Sıra
                </span>
              </div>

              <div className="space-y-2.5">
                {round.defs.map((item) => {
                  const ownerTermId = defToTerm[item.id];
                  const isPaired = Boolean(ownerTermId);
                  const isLockedOk = isPaired && lockedCorrectIds.includes(ownerTermId);
                  const isCheckedOk = checked && ownerTermId === item.id;
                  const isCheckedWrong = checked && isPaired && ownerTermId !== item.id;
                  const isSelected = selectedDefId === item.id;
                  const isDropTarget =
                    !isLockedOk &&
                    !allMatched &&
                    (Boolean(selectedTermId) || Boolean(draggingTermId)) &&
                    hoveredDefId === item.id;
                  const ownerIdx = ownerTermId ? getTermIndex(ownerTermId) : 0;
                  const ownerTerm = ownerTermId
                    ? round.terms.find((t) => t.id === ownerTermId)
                    : undefined;
                  const neutralColor =
                    ownerIdx > 0
                      ? NEUTRAL_LINK_COLORS[(ownerIdx - 1) % NEUTRAL_LINK_COLORS.length]
                      : undefined;

                  return (
                    <button
                      key={`def-${item.id}`}
                      type="button"
                      onDragOver={(e) => {
                        if (isLockedOk || allMatched) return;
                        e.preventDefault();
                        if (hoveredDefId !== item.id) {
                          setHoveredDefId(item.id);
                        }
                      }}
                      onDragLeave={() => {
                        if (hoveredDefId === item.id) {
                          setHoveredDefId(null);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const droppedTermId = e.dataTransfer.getData('text/plain') || draggingTermId;
                        setDraggingTermId(null);
                        setHoveredDefId(null);
                        if (droppedTermId) {
                          connectPair(droppedTermId, item.id);
                        }
                      }}
                      onMouseEnter={() => setHoveredDefId(item.id)}
                      onMouseLeave={() => setHoveredDefId(null)}
                      onClick={() => handleDefClick(item.id)}
                      disabled={isLockedOk || allMatched}
                      className={`relative w-full min-h-[58px] rounded-xl border-2 px-3.5 py-2.5 text-left flex items-center justify-between gap-3 transition-all duration-150 ${
                        isLockedOk || isCheckedOk
                          ? 'border-emerald-400/90 bg-emerald-500/15 text-emerald-100'
                          : isCheckedWrong
                          ? 'border-rose-400 bg-rose-500/20 text-rose-100'
                          : isDropTarget
                          ? 'border-cyan-400 bg-cyan-500/20 text-white shadow-lg shadow-cyan-500/15 -translate-x-0.5'
                          : isSelected
                          ? 'border-violet-400 bg-violet-500/20 text-white shadow-lg shadow-violet-500/15 -translate-x-0.5'
                          : isPaired
                          ? 'border-sky-400/65 bg-sky-500/10 text-white hover:border-sky-300'
                          : 'border-slate-700 bg-[#081529] text-slate-100 hover:border-violet-400/70 hover:bg-[#0e213d]'
                      } ${isLockedOk || allMatched ? 'cursor-default' : ''}`}
                    >
                      <span
                        ref={(el) => {
                          defDotRefs.current[item.id] = el;
                        }}
                        style={
                          isLockedOk || isCheckedOk
                            ? { backgroundColor: '#10b981', borderColor: '#6ee7b7' }
                            : isCheckedWrong
                            ? { backgroundColor: '#fb7185', borderColor: '#fecdd3' }
                            : isPaired && neutralColor
                            ? { backgroundColor: neutralColor, borderColor: '#ffffff' }
                            : undefined
                        }
                        className={`hidden sm:block absolute -left-[9px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 transition-transform ${
                          isDropTarget
                            ? 'bg-cyan-400 border-white scale-125'
                            : isSelected
                            ? 'bg-violet-400 border-white scale-125'
                            : isPaired || isLockedOk || isCheckedOk || isCheckedWrong
                            ? 'scale-110'
                            : 'bg-[#0b1b33] border-violet-400/60'
                        }`}
                      />

                      <span className="text-xs sm:text-sm font-medium leading-snug flex-1">
                        {item.def}
                      </span>

                      {isLockedOk || isCheckedOk ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/25 border border-emerald-400/60 px-2 py-1 text-[11px] font-bold text-emerald-200 shrink-0 tabular-nums">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{ownerIdx}</span>
                          <span>·</span>
                          <span>{ownerTerm?.term}</span>
                        </span>
                      ) : isCheckedWrong ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/25 border border-rose-400/70 px-2 py-1 text-[11px] font-bold text-rose-200 shrink-0 tabular-nums">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{ownerIdx}</span>
                          <span>·</span>
                          <span>{ownerTerm?.term}</span>
                        </span>
                      ) : isDropTarget ? (
                        <span className="rounded-md bg-cyan-400 px-2 py-0.5 text-[10px] font-bold text-[#061021] shrink-0">
                          Bağla
                        </span>
                      ) : isPaired && ownerTerm ? (
                        <span
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold text-[#061021] shrink-0 tabular-nums"
                          style={{ backgroundColor: neutralColor }}
                        >
                          <span>{ownerIdx}</span>
                          <span>·</span>
                          <span>{ownerTerm.term}</span>
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action bar: check ALL at the end */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 border-t border-slate-800">
            {allMatched ? (
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-sm font-bold text-[#041b12] hover:bg-emerald-300"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Sonucu Gör ({score} Puan)</span>
              </button>
            ) : checked && wrongCountAfterCheck > 0 ? (
              <>
                <button
                  type="button"
                  onClick={handleFixWrongs}
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 text-sm font-bold text-[#061021] hover:bg-cyan-300"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Yanlışları Düzelt</span>
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0e213d] px-4 py-3 text-sm font-medium text-slate-200 hover:border-cyan-400/60"
                >
                  <span>Yeni Set</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleCheckAll}
                  className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold transition-colors ${
                    pairedCount === ROUND_SIZE
                      ? 'bg-cyan-400 text-[#061021] hover:bg-cyan-300'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  <ClipboardCheck className="w-4 h-4" />
                  <span>Kontrol Et ({pairedCount}/{ROUND_SIZE})</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearUnlocked}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0e213d] px-4 py-3 text-sm font-medium text-slate-200 hover:border-slate-500"
                >
                  <Eraser className="w-4 h-4" />
                  <span>Temizle</span>
                </button>
              </>
            )}
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-8 text-center space-y-5">
          <div className="inline-flex items-center gap-2 text-emerald-300 text-sm font-semibold">
            <CheckCircle2 className="w-5 h-5" />
            <span>Tüm Kavramlar Doğru Eşleşti!</span>
          </div>
          <h2 className="text-3xl font-bold text-white tabular-nums">{score} Puan!</h2>
          <p className="text-sm text-slate-300 tabular-nums">
            {seconds} saniyede ve {checkAttempts} kontrolde {ROUND_SIZE} kavramı tanımlarıyla doğru
            eşleştirdin.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0e213d] px-5 py-3 text-sm font-medium text-slate-100 hover:border-cyan-400/60"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Yeni Kavramlarla Tekrar Oyna</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="rounded-lg bg-cyan-400 px-5 py-3 text-sm font-semibold text-[#061021] hover:bg-cyan-300"
            >
              Oyun Menüsü
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
