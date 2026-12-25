import type { TopicItem } from '../types/crispr';

interface ConceptMiniAnimProps {
  term: string;
  compact?: boolean;
}

/**
 * Renders a crisp, offline-ready, GIF-style looping SVG animation
 * tailored specifically to each CRISPR-Cas9 key concept term.
 */
export function ConceptMiniAnim({ term, compact = false }: ConceptMiniAnimProps) {
  const key = term.toLocaleLowerCase('tr-TR');
  const boxClass = compact
    ? 'w-11 h-9 rounded-lg border border-slate-700/70 bg-[#07152b] shrink-0 overflow-hidden'
    : 'w-full h-16 rounded-lg border border-slate-700/60 bg-[#07152b] overflow-hidden';

  const renderGraphic = () => {
    if (key.includes('nükleotid')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <g className="svg-bob">
            <circle cx="28" cy="26" r="8" fill="#f59e0b" />
            <text x="28" y="29" textAnchor="middle" fill="#1c1208" fontSize="8" fontWeight="700">P</text>
            <line x1="36" y1="26" x2="48" y2="26" stroke="#94a3b8" strokeWidth="2" />
            <polygon points="60,15 72,23 67,37 53,37 48,23" fill="#0284c7" />
            <text x="60" y="30" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="700">Ş</text>
            <line x1="72" y1="26" x2="82" y2="26" stroke="#94a3b8" strokeWidth="2" />
            <rect x="82" y="18" width="18" height="16" rx="4" fill="#a78bfa" />
            <text x="91" y="29" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="700">B</text>
          </g>
        </svg>
      );
    }

    if (key.includes('çift sarmal')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <path d="M10 14 Q35 2, 60 26 T110 38" stroke="#38bdf8" strokeWidth="2.8" fill="none" className="svg-pulse" />
          <path d="M10 38 Q35 50, 60 26 T110 14" stroke="#a78bfa" strokeWidth="2.8" fill="none" className="svg-pulse" />
          {[22, 38, 82, 98].map((x, i) => (
            <line
              key={x}
              x1={x}
              y1="14"
              x2={x}
              y2="38"
              stroke={i % 2 === 0 ? '#22d3ee' : '#c4b5fd'}
              strokeWidth="2.2"
              className="svg-bob"
              style={{ animationDelay: `${i * 0.18}s` }}
            />
          ))}
        </svg>
      );
    }

    if (key.includes('baz eşleş') || key.includes('tamamlayıcılık')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <g className="svg-repair-up">
            <rect x="20" y="10" width="24" height="14" rx="4" fill="#0284c7" />
            <text x="32" y="20" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">A</text>
            <rect x="76" y="10" width="24" height="14" rx="4" fill="#7c3aed" />
            <text x="88" y="20" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">G</text>
          </g>
          <line x1="32" y1="24" x2="32" y2="30" stroke="#5eead4" strokeWidth="2" className="svg-dash-flow" />
          <line x1="88" y1="24" x2="88" y2="30" stroke="#5eead4" strokeWidth="2" className="svg-dash-flow" />
          <rect x="20" y="30" width="24" height="14" rx="4" fill="#14b8a6" />
          <text x="32" y="40" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">T/U</text>
          <rect x="76" y="30" width="24" height="14" rx="4" fill="#0ea5e9" />
          <text x="88" y="40" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">C</text>
        </svg>
      );
    }

    if (key.includes('urasil')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <line x1="16" y1="26" x2="104" y2="26" stroke="#2dd4bf" strokeWidth="3" />
          <g className="svg-snip">
            <rect x="44" y="12" width="32" height="28" rx="8" fill="#f59e0b" stroke="#fde68a" strokeWidth="2" />
            <text x="60" y="31" textAnchor="middle" fill="#1c1208" fontSize="14" fontFamily="monospace" fontWeight="800">U</text>
          </g>
        </svg>
      );
    }

    if (key.includes('riboz')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <g className="svg-bob">
            <polygon points="60,8 82,22 74,44 46,44 38,22" fill="#0d9488" stroke="#5eead4" strokeWidth="2" />
            <text x="60" y="31" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">Riboz</text>
          </g>
        </svg>
      );
    }

    if (key.includes('tek zincir') || key.includes('sgrna')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <path d="M12 28 Q32 8, 52 28 T92 28 Q104 16, 112 24" stroke="#2dd4bf" strokeWidth="4" fill="none" strokeLinecap="round" className="svg-dash-flow" />
          <circle cx="32" cy="18" r="3.5" fill="#f59e0b" className="svg-bob" />
          <circle cx="72" cy="36" r="3.5" fill="#38bdf8" className="svg-bob" style={{ animationDelay: '0.3s' }} />
        </svg>
      );
    }

    if (key.includes('gen bölge') || key.includes('alel')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <line x1="12" y1="26" x2="108" y2="26" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
          <rect x="34" y="16" width="52" height="20" rx="6" fill={key.includes('alel') ? '#8b5cf6' : '#e11d48'} className="svg-pulse" />
          <text x="60" y="29" textAnchor="middle" fill="#fff" fontSize="8.5" fontWeight="700">
            {key.includes('alel') ? 'A / a' : 'GEN'}
          </text>
        </svg>
      );
    }

    if (key.includes('protein kodla')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <rect x="14" y="18" width="28" height="16" rx="4" fill="#0284c7" />
          <line x1="44" y1="26" x2="62" y2="26" stroke="#38bdf8" strokeWidth="2.5" className="svg-dash-flow" />
          {[74, 88, 102].map((cx, i) => (
            <circle key={cx} cx={cx} cy="26" r="7" fill={i === 1 ? '#22d3ee' : '#a78bfa'} className="svg-bob" style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
        </svg>
      );
    }

    if (key.includes('histon')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <circle cx="48" cy="26" r="12" fill="#2563eb" />
          <circle cx="72" cy="26" r="12" fill="#2563eb" />
          <path d="M18 26 C36 6, 84 46, 102 26" stroke="#22d3ee" strokeWidth="3.5" fill="none" className="svg-pulse" />
        </svg>
      );
    }

    if (key.includes('kromatin')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <path
            d="M16 32 C26 8, 42 44, 56 16 C68 4, 72 44, 88 22 C96 12, 102 36, 108 26"
            stroke="#c4b5fd"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            className="svg-dash-flow"
          />
        </svg>
      );
    }

    if (key.includes('çekirdek')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <circle cx="60" cy="26" r="20" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="2.5" className="svg-pulse" />
          <path d="M52 17 L68 35 M68 17 L52 35" stroke="#22d3ee" strokeWidth="4" strokeLinecap="round" className="svg-bob" />
        </svg>
      );
    }

    if (key.includes('nokta mutasyon')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          {['A', 'T', 'G', 'C'].map((b, i) => (
            <g key={i} className={i === 2 ? 'svg-snip' : ''}>
              <rect x={16 + i * 24} y="15" width="18" height="22" rx="4" fill={i === 2 ? '#e11d48' : '#0284c7'} />
              <text x={25 + i * 24} y="30" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">{b}</text>
            </g>
          ))}
        </svg>
      );
    }

    if (key.includes('delesyon') || key.includes('indel')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <rect x="16" y="18" width="24" height="16" rx="4" fill="#0284c7" />
          <rect x="48" y="18" width="24" height="16" rx="4" fill="#f59e0b" stroke="#fde68a" strokeDasharray="3 2" className="svg-bob" />
          <rect x="80" y="18" width="24" height="16" rx="4" fill="#0284c7" />
        </svg>
      );
    }

    if (key.includes('kalıtsal') || key.includes('somatik') || key.includes('mozaiklik')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          {[32, 60, 88].map((x, i) => (
            <circle
              key={x}
              cx={x}
              cy="26"
              r="9"
              fill={i === 1 ? '#10b981' : '#334155'}
              stroke={i === 1 ? '#6ee7b7' : '#64748b'}
              strokeWidth="2"
              className="svg-pulse"
              style={{ animationDelay: `${i * 0.25}s` }}
            />
          ))}
        </svg>
      );
    }

    if (key.includes('palindromik') || key.includes('spacer') || key.includes('ara parça')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <polygon points="18,26 28,16 38,26 28,36" fill="#22d3ee" className="svg-pulse" />
          <rect x="43" y="17" width="26" height="18" rx="4" fill="#7c3aed" className="svg-bob" />
          <polygon points="74,26 84,16 94,26 84,36" fill="#22d3ee" className="svg-pulse" />
          <rect x="98" y="17" width="12" height="18" rx="3" fill="#e11d48" />
        </svg>
      );
    }

    if (key.includes('bağışıklık') || key.includes('öz-koruma')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <path d="M60 8 L82 16 L78 34 L60 44 L42 34 L38 16 Z" fill="#0d9488" fillOpacity="0.35" stroke="#2dd4bf" strokeWidth="2.5" className="svg-pulse" />
          <path d="M52 26 L58 32 L70 20" stroke="#99f6e4" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </svg>
      );
    }

    if (key.includes('endonükleaz') || key.includes('kırığı') || key.includes('hnh') || key.includes('ruvc')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <line x1="14" y1="21" x2="54" y2="21" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          <line x1="66" y1="21" x2="106" y2="21" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          <line x1="14" y1="33" x2="54" y2="33" stroke="#818cf8" strokeWidth="4" strokeLinecap="round" />
          <line x1="66" y1="33" x2="106" y2="33" stroke="#818cf8" strokeWidth="4" strokeLinecap="round" />
          <line x1="60" y1="8" x2="60" y2="44" stroke="#f43f5e" strokeWidth="2.5" className="svg-dash-flow" />
        </svg>
      );
    }

    if (key.includes('ngg') || key.includes('kilit')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <rect x="24" y="14" width="72" height="24" rx="7" fill="#d97706" stroke="#fde68a" strokeWidth="2" className="svg-snip" />
          <text x="60" y="30" textAnchor="middle" fill="#fff" fontSize="13" fontFamily="monospace" fontWeight="800">NGG</text>
        </svg>
      );
    }

    if (key.includes('hedef dışı') || key.includes('off-target')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <rect x="18" y="18" width="32" height="16" rx="4" fill="#059669" />
          <rect x="70" y="18" width="32" height="16" rx="4" fill="#e11d48" className="svg-snip" />
          <path d="M50 26 L70 26" stroke="#fb7185" strokeWidth="2.2" className="svg-dash-flow" />
        </svg>
      );
    }

    if (key.includes('kompleks') || key.includes('r-halkası')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <ellipse cx="60" cy="26" rx="34" ry="18" fill="#6d28d9" fillOpacity="0.65" stroke="#c4b5fd" strokeWidth="2" className="svg-pulse" />
          <rect x="34" y="21" width="52" height="10" rx="5" fill="#14b8a6" className="svg-slide-x" />
        </svg>
      );
    }

    if (key.includes('nhej')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <line x1="16" y1="26" x2="48" y2="26" stroke="#38bdf8" strokeWidth="5" />
          <rect x="50" y="18" width="20" height="16" rx="4" fill="#f59e0b" className="svg-pulse" />
          <line x1="72" y1="26" x2="104" y2="26" stroke="#38bdf8" strokeWidth="5" />
        </svg>
      );
    }

    if (key.includes('hdr') || key.includes('onarım')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <line x1="16" y1="20" x2="104" y2="20" stroke="#38bdf8" strokeWidth="5" />
          <rect x="36" y="29" width="48" height="10" rx="5" fill="#10b981" className="svg-repair-up" />
        </svg>
      );
    }

    if (key.includes('biyoetik')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <line x1="60" y1="12" x2="60" y2="42" stroke="#cbd5e1" strokeWidth="2.5" />
          <g className="svg-bob">
            <line x1="30" y1="18" x2="90" y2="18" stroke="#f59e0b" strokeWidth="2.5" />
            <circle cx="30" cy="27" r="7" fill="#10b981" />
            <circle cx="90" cy="27" r="7" fill="#f43f5e" />
          </g>
        </svg>
      );
    }

    if (key.includes('gen susturma')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <rect x="34" y="14" width="52" height="24" rx="12" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
          <circle cx="48" cy="26" r="8" fill="#f43f5e" className="svg-slide-x" />
        </svg>
      );
    }

    if (key.includes('klinik') || key.includes('model')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <polyline
            points="12,30 34,30 44,14 54,40 66,22 76,30 108,30"
            stroke="#34d399"
            strokeWidth="2.8"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="svg-dash-flow"
          />
        </svg>
      );
    }

    if (key.includes('in vitro')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <ellipse cx="60" cy="31" rx="28" ry="12" fill="#0891b2" fillOpacity="0.35" stroke="#22d3ee" strokeWidth="2" />
          <circle cx="50" cy="30" r="4" fill="#34d399" className="svg-bob" />
          <circle cx="63" cy="33" r="3.5" fill="#67e8f9" className="svg-bob" style={{ animationDelay: '0.25s' }} />
          <circle cx="72" cy="29" r="3" fill="#a78bfa" className="svg-bob" style={{ animationDelay: '0.45s' }} />
          <line x1="60" y1="6" x2="60" y2="20" stroke="#7dd3fc" strokeWidth="2.5" strokeLinecap="round" className="svg-dash-flow" />
        </svg>
      );
    }

    if (key.includes('in silico')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <rect x="30" y="10" width="60" height="28" rx="5" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="2" />
          <polyline points="38,28 48,20 58,25 70,16 82,22" stroke="#22d3ee" strokeWidth="2.2" fill="none" className="svg-dash-flow" />
          <line x1="48" y1="42" x2="72" y2="42" stroke="#c4b5fd" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    }

    if (key.includes('in vivo')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <ellipse cx="60" cy="26" rx="28" ry="15" fill="#065f46" fillOpacity="0.45" stroke="#34d399" strokeWidth="2" className="svg-pulse" />
          <polyline points="36,26 48,26 53,16 59,36 65,21 70,26 84,26" stroke="#6ee7b7" strokeWidth="2.2" fill="none" className="svg-dash-flow" />
        </svg>
      );
    }

    if (key.includes('ex vivo')) {
      return (
        <svg viewBox="0 0 120 52" className="w-full h-full">
          <circle cx="32" cy="26" r="11" fill="#334155" stroke="#94a3b8" strokeWidth="1.8" />
          <line x1="44" y1="26" x2="66" y2="26" stroke="#fbbf24" strokeWidth="2.2" className="svg-dash-flow" />
          <path d="M 74 22 C 78 13, 94 13, 98 24 C 100 34, 88 38, 78 35 C 72 32, 72 26, 74 22 Z" fill="#f59e0b" fillOpacity="0.82" stroke="#fde68a" strokeWidth="1.8" className="svg-bob" />
        </svg>
      );
    }

    // Default fallback animation
    return (
      <svg viewBox="0 0 120 52" className="w-full h-full">
        <circle cx="42" cy="26" r="8" fill="#38bdf8" className="svg-bob" />
        <circle cx="60" cy="26" r="10" fill="#a78bfa" className="svg-pulse" />
        <circle cx="78" cy="26" r="8" fill="#2dd4bf" className="svg-bob" style={{ animationDelay: '0.35s' }} />
      </svg>
    );
  };

  return (
    <div className={boxClass} aria-hidden="true">
      {renderGraphic()}
    </div>
  );
}

/**
 * Tiny animated icon badge shown next to each topic in the TopicExplorer sidebar.
 */
export function TopicBadgeAnim({ type }: { type: TopicItem['diagramType'] }) {
  const termMap: Record<TopicItem['diagramType'], string> = {
    dna: 'çift sarmal',
    rna: 'urasil',
    gene: 'gen bölge',
    chromosome: 'çekirdek',
    mutation: 'nokta mutasyon',
    crispr: 'palindromik',
    cas9: 'endonükleaz',
    grna: 'tek zincir',
    pam: 'ngg',
    workflow: 'kompleks',
    repair: 'hdr',
    applications: 'klinik',
    'pros-cons': 'biyoetik',
    'research-models': 'in vitro',
  };
  return <ConceptMiniAnim term={termMap[type]} compact />;
}
