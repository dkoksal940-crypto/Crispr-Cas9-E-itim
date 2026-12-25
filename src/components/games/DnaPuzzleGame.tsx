import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Eraser,
  Eye,
  EyeOff,
  RotateCcw,
  Shuffle,
  X,
} from 'lucide-react';
import zoomDnaImg from '../../assets/images/zoom_dna_1798023277608.jpg';
import zoomChromosomeImg from '../../assets/images/zoom_chromosome_1798023278710.jpg';
import zoomCellImg from '../../assets/images/zoom_cell_1798023279093.jpg';
import zoomNucleusImg from '../../assets/images/zoom_nucleus_1798023278035.jpg';
import zoomTissueImg from '../../assets/images/zoom_tissue_1798023277997.jpg';
import zoomMouseImg from '../../assets/images/zoom_mouse_1798023277077.jpg';
import { playClickSound, playCorrectSound, playWrongSound } from '../../utils/audio';

const PUZZLE_W = 600;
const PUZZLE_H = 360;
const SEEN_STORAGE_KEY = 'crispr_puzzle_seen_v1';

interface DifficultyTier {
  levelName: string;
  badgeColor: string;
  rows: number;
  cols: number;
  defaultGhost: boolean;
  ghostOpacity: number;
  bonusPoints: number;
}

const DIFFICULTY_TIERS: DifficultyTier[] = [
  {
    levelName: 'Kolay',
    badgeColor: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200',
    rows: 2,
    cols: 3,
    defaultGhost: true,
    ghostOpacity: 0.24,
    bonusPoints: 60,
  },
  {
    levelName: 'Orta',
    badgeColor: 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200',
    rows: 3,
    cols: 3,
    defaultGhost: true,
    ghostOpacity: 0.18,
    bonusPoints: 90,
  },
  {
    levelName: 'Zor',
    badgeColor: 'border-amber-400/50 bg-amber-500/15 text-amber-200',
    rows: 3,
    cols: 4,
    defaultGhost: true,
    ghostOpacity: 0.12,
    bonusPoints: 120,
  },
  {
    levelName: 'Uzman',
    badgeColor: 'border-rose-400/50 bg-rose-500/15 text-rose-200',
    rows: 3,
    cols: 5,
    defaultGhost: false,
    ghostOpacity: 0.1,
    bonusPoints: 160,
  },
];

type ArtworkId =
  | 'dna-helix'
  | 'chromosome-dna'
  | 'cell-archive'
  | 'nucleus-pores'
  | 'tissue-microscopy'
  | 'mouse-model'
  | 'cas9-scissors'
  | 'rna-trio'
  | 'hdr-repair'
  | 'base-code';

interface PuzzleTheme {
  id: ArtworkId;
  title: string;
  subtitle: string;
}

const PUZZLE_POOL: PuzzleTheme[] = [
  {
    id: 'dna-helix',
    title: 'DNA Çift Sarmalı',
    subtitle: 'Bilgisayar modelinde A–T ve G–C baz çiftleriyle parlayan çift sarmalı birleştir (In Silico).',
  },
  {
    id: 'chromosome-dna',
    title: 'Kromozom ve Histonlar',
    subtitle: 'Laboratuvar kültüründen izole edilen hücredeki DNA paketlenmesini tamamla (In Vitro).',
  },
  {
    id: 'cell-archive',
    title: 'Hücre ve Organeller',
    subtitle: 'Petri kabında yetiştirilen hücre kültürünün sitoplazma ve çekirdek bütününü oluştur (In Vitro).',
  },
  {
    id: 'nucleus-pores',
    title: 'Çekirdek ve Por Geçitleri',
    subtitle: 'Kontrollü kültür hücresindeki genetik arşivi koruyan çekirdek zarını bir araya getir (In Vitro).',
  },
  {
    id: 'tissue-microscopy',
    title: 'Floresan Doku Ağı',
    subtitle: 'Canlıdan alınarak mikroskop altında dış ortamda incelenen doku hücrelerini birleştir (Ex Vivo).',
  },
  {
    id: 'mouse-model',
    title: 'Laboratuvar Faresi Modeli',
    subtitle: 'Bütün halindeki canlı organizma üzerinde gözlenen kurgusal gen araştırmasını tamamla (In Vivo).',
  },
  {
    id: 'cas9-scissors',
    title: 'Cas9 Moleküler Makas',
    subtitle: 'Deney tüpünde PAM (NGG) yanında DNA kesen Cas9–gRNA kompleksini birleştir (In Vitro).',
  },
  {
    id: 'rna-trio',
    title: 'mRNA, tRNA ve gRNA Üçlüsü',
    subtitle: 'Bilgisayar ortamında modellenen üç temel RNA molekülünün şemasını tamamla (In Silico).',
  },
  {
    id: 'hdr-repair',
    title: 'HDR ve NHEJ Onarım Yolu',
    subtitle: 'Laboratuvar ortamında kesilen DNA’yı tamir eden iki mekanizmanın şemasını birleştir (In Vitro).',
  },
  {
    id: 'base-code',
    title: 'A–T ve G–C Baz Şifresi',
    subtitle: 'Bilgisayar ekranında hidrojen bağlarıyla eşlenen DNA dizisini tamamla (In Silico).',
  },
];

interface EdgeTabs {
  vTabs: number[][];
  hTabs: number[][];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function loadSeenPuzzleIds(): ArtworkId[] {
  try {
    const raw = window.localStorage.getItem(SEEN_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = new Set(PUZZLE_POOL.map((p) => p.id));
    return parsed.filter((id): id is ArtworkId => valid.has(id));
  } catch {
    return [];
  }
}

function saveSeenPuzzleIds(ids: ArtworkId[]): void {
  try {
    window.localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Selects a fresh batch of 4 distinct puzzles prioritizing artworks
 * the player hasn't solved yet (avoiding immediate repeats across runs).
 */
function pickFreshRun(avoidIds: ArtworkId[] = []): PuzzleTheme[] {
  const count = DIFFICULTY_TIERS.length;
  const seen = loadSeenPuzzleIds();
  const avoidSet = new Set(avoidIds);

  // 1) Completely unseen puzzles first
  let unseen = shuffle(PUZZLE_POOL.filter((p) => !seen.includes(p.id) && !avoidSet.has(p.id)));
  const chosen: PuzzleTheme[] = [];

  for (const p of unseen) {
    if (chosen.length >= count) break;
    chosen.push(p);
  }

  // 2) If fewer than 4 unseen remain, reset seen cycle and pick different ones from last run
  if (chosen.length < count) {
    const chosenIds = new Set(chosen.map((p) => p.id));
    const fallback = shuffle(
      PUZZLE_POOL.filter((p) => !chosenIds.has(p.id) && !avoidSet.has(p.id))
    );
    for (const p of fallback) {
      if (chosen.length >= count) break;
      chosen.push(p);
    }
  }

  // 3) Absolute safety fallback
  if (chosen.length < count) {
    const chosenIds = new Set(chosen.map((p) => p.id));
    for (const p of shuffle(PUZZLE_POOL)) {
      if (chosen.length >= count) break;
      if (!chosenIds.has(p.id)) chosen.push(p);
    }
  }

  return chosen;
}

function generateEdgeTabs(rows: number, cols: number): EdgeTabs {
  const vTabs: number[][] = Array.from({ length: rows }, () =>
    Array.from({ length: Math.max(0, cols - 1) }, () => (Math.random() > 0.5 ? 1 : -1))
  );
  const hTabs: number[][] = Array.from({ length: Math.max(0, rows - 1) }, () =>
    Array.from({ length: cols }, () => (Math.random() > 0.5 ? 1 : -1))
  );
  return { vTabs, hTabs };
}

function edgeSegmentPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  tabDir: number
): string {
  if (tabDir === 0) {
    return `L ${x2.toFixed(2)},${y2.toFixed(2)}`;
  }

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const nx = uy * tabDir;
  const ny = -ux * tabDir;

  const tabHeight = Math.min(len * 0.22, 22);
  const neckHalf = len * 0.1;
  const bulbHalf = len * 0.16;

  const pt = (along: number, out: number) =>
    `${(x1 + ux * along + nx * out).toFixed(2)},${(y1 + uy * along + ny * out).toFixed(2)}`;

  const s1 = len * 0.5 - neckHalf;
  const s2 = len * 0.5 + neckHalf;

  return [
    `L ${pt(s1, 0)}`,
    `C ${pt(s1 + neckHalf * 0.35, tabHeight * 0.28)} ${pt(len * 0.5 - bulbHalf, tabHeight * 0.55)} ${pt(len * 0.5 - bulbHalf * 0.78, tabHeight * 0.88)}`,
    `C ${pt(len * 0.5 - bulbHalf * 0.45, tabHeight * 1.18)} ${pt(len * 0.5 + bulbHalf * 0.45, tabHeight * 1.18)} ${pt(len * 0.5 + bulbHalf * 0.78, tabHeight * 0.88)}`,
    `C ${pt(len * 0.5 + bulbHalf, tabHeight * 0.55)} ${pt(s2 - neckHalf * 0.35, tabHeight * 0.28)} ${pt(s2, 0)}`,
    `L ${x2.toFixed(2)},${y2.toFixed(2)}`,
  ].join(' ');
}

function buildPiecePath(r: number, c: number, rows: number, cols: number, tabs: EdgeTabs): string {
  const pw = PUZZLE_W / cols;
  const ph = PUZZLE_H / rows;
  const x0 = c * pw;
  const y0 = r * ph;
  const x1 = x0 + pw;
  const y1 = y0 + ph;

  const topTab = r === 0 ? 0 : -tabs.hTabs[r - 1][c];
  const rightTab = c === cols - 1 ? 0 : tabs.vTabs[r][c];
  const bottomTab = r === rows - 1 ? 0 : tabs.hTabs[r][c];
  const leftTab = c === 0 ? 0 : -tabs.vTabs[r][c - 1];

  return [
    `M ${x0.toFixed(2)},${y0.toFixed(2)}`,
    edgeSegmentPath(x0, y0, x1, y0, topTab),
    edgeSegmentPath(x1, y0, x1, y1, rightTab),
    edgeSegmentPath(x1, y1, x0, y1, bottomTab),
    edgeSegmentPath(x0, y1, x0, y0, leftTab),
    'Z',
  ].join(' ');
}

const PHOTO_MAP: Partial<Record<ArtworkId, string>> = {
  'dna-helix': zoomDnaImg,
  'chromosome-dna': zoomChromosomeImg,
  'cell-archive': zoomCellImg,
  'nucleus-pores': zoomNucleusImg,
  'tissue-microscopy': zoomTissueImg,
  'mouse-model': zoomMouseImg,
};

function PuzzleArtwork({ id }: { id: ArtworkId }) {
  const photo = PHOTO_MAP[id];
  if (photo) {
    return (
      <g>
        <image
          href={photo}
          x="0"
          y="0"
          width={PUZZLE_W}
          height={PUZZLE_H}
          preserveAspectRatio="xMidYMid slice"
        />
        <rect
          x="0"
          y="0"
          width={PUZZLE_W}
          height={PUZZLE_H}
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="3"
        />
        {id === 'dna-helix' && (
          <g>
            <rect x="18" y="16" width="158" height="32" rx="10" fill="rgba(4,12,26,0.78)" stroke="rgba(56,189,248,0.65)" strokeWidth="1.5" />
            <text x="97" y="37" textAnchor="middle" fill="#a5f3fc" fontSize="13" fontWeight="800" letterSpacing="1">
              DNA ÇİFT SARMAL
            </text>
            {[
              { x: 162, y: 120, l: 'A', r: 'T', c1: '#0284c7', c2: '#6d28d9' },
              { x: 248, y: 184, l: 'G', r: 'C', c1: '#059669', c2: '#d97706' },
              { x: 356, y: 212, l: 'T', r: 'A', c1: '#6d28d9', c2: '#0284c7' },
              { x: 452, y: 146, l: 'C', r: 'G', c1: '#d97706', c2: '#059669' },
            ].map((pair) => (
              <g key={`${pair.x}-${pair.y}`}>
                <line x1={pair.x - 24} y1={pair.y} x2={pair.x + 24} y2={pair.y} stroke="#e2e8f0" strokeWidth="3" strokeDasharray="4 3" />
                <circle cx={pair.x - 26} cy={pair.y} r="15" fill={pair.c1} stroke="#ffffff" strokeWidth="2" />
                <text x={pair.x - 26} y={pair.y + 5} textAnchor="middle" fill="#ffffff" fontSize="14" fontFamily="monospace" fontWeight="900">{pair.l}</text>
                <circle cx={pair.x + 26} cy={pair.y} r="15" fill={pair.c2} stroke="#ffffff" strokeWidth="2" />
                <text x={pair.x + 26} y={pair.y + 5} textAnchor="middle" fill="#ffffff" fontSize="14" fontFamily="monospace" fontWeight="900">{pair.r}</text>
              </g>
            ))}
            <rect x="430" y="314" width="152" height="30" rx="10" fill="rgba(4,12,26,0.78)" stroke="rgba(167,139,250,0.65)" strokeWidth="1.5" />
            <text x="506" y="334" textAnchor="middle" fill="#ddd6fe" fontSize="12" fontWeight="700">
              5&apos; → A–T · G–C → 3&apos;
            </text>
          </g>
        )}
        {id === 'nucleus-pores' && (
          <g>
            <rect x="18" y="16" width="176" height="32" rx="10" fill="rgba(4,12,26,0.78)" stroke="rgba(167,139,250,0.7)" strokeWidth="1.5" />
            <text x="106" y="37" textAnchor="middle" fill="#e9d5ff" fontSize="12.5" fontWeight="800">
              ÇEKİRDEK &amp; PORLAR
            </text>
          </g>
        )}
        {id === 'tissue-microscopy' && (
          <g>
            <rect x="18" y="16" width="176" height="32" rx="10" fill="rgba(4,12,26,0.78)" stroke="rgba(34,211,238,0.7)" strokeWidth="1.5" />
            <text x="106" y="37" textAnchor="middle" fill="#a5f3fc" fontSize="12.5" fontWeight="800">
              FLORESAN DOKU AĞI
            </text>
          </g>
        )}
        {id === 'mouse-model' && (
          <g>
            <rect x="18" y="16" width="214" height="32" rx="10" fill="rgba(4,12,26,0.78)" stroke="rgba(244,114,182,0.7)" strokeWidth="1.5" />
            <text x="125" y="37" textAnchor="middle" fill="#fbcfe8" fontSize="12.5" fontWeight="800">
              LABORATUVAR FARESİ MODELİ
            </text>
          </g>
        )}
      </g>
    );
  }

  if (id === 'cas9-scissors') {
    return (
      <g>
        <defs>
          <radialGradient id="pzCasBg" cx="50%" cy="45%" r="70%">
            <stop offset="0%" stopColor="#3b0764" />
            <stop offset="55%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#050b18" />
          </radialGradient>
        </defs>
        <rect width={PUZZLE_W} height={PUZZLE_H} fill="url(#pzCasBg)" />
        <circle cx="95" cy="70" r="90" fill="#a855f7" fillOpacity="0.16" />
        <circle cx="515" cy="295" r="110" fill="#22d3ee" fillOpacity="0.14" />
        <rect x="20" y="18" width="228" height="34" rx="10" fill="rgba(6,16,33,0.72)" stroke="#c084fc" strokeWidth="1.5" />
        <text x="134" y="40" textAnchor="middle" fill="#f3e8ff" fontSize="14" fontWeight="800">CAS9 MOLEKÜLER MAKAS</text>
        {/* DNA strand running horizontally */}
        <line x1="20" y1="196" x2="275" y2="196" stroke="#38bdf8" strokeWidth="12" strokeLinecap="round" />
        <line x1="325" y1="196" x2="580" y2="196" stroke="#38bdf8" strokeWidth="12" strokeLinecap="round" />
        <line x1="20" y1="238" x2="275" y2="238" stroke="#818cf8" strokeWidth="12" strokeLinecap="round" />
        <line x1="325" y1="238" x2="580" y2="238" stroke="#818cf8" strokeWidth="12" strokeLinecap="round" />
        {/* Cas9 body */}
        <ellipse cx="300" cy="186" rx="154" ry="96" fill="#6d28d9" fillOpacity="0.6" stroke="#d8b4fe" strokeWidth="4" />
        {/* gRNA ribbon */}
        <rect x="172" y="164" width="256" height="32" rx="12" fill="#0d9488" stroke="#5eead4" strokeWidth="2.5" />
        <text x="300" y="185" textAnchor="middle" fill="#ffffff" fontSize="15" fontWeight="800" letterSpacing="2">REHBER RNA (gRNA)</text>
        {/* Scissors */}
        <g transform="translate(300, 128)">
          <line x1="-8" y1="-34" x2="6" y2="112" stroke="#f8fafc" strokeWidth="8" strokeLinecap="round" />
          <line x1="8" y1="-34" x2="-6" y2="112" stroke="#cbd5e1" strokeWidth="8" strokeLinecap="round" />
          <circle cx="-10" cy="-42" r="14" fill="none" stroke="#22d3ee" strokeWidth="6" />
          <circle cx="10" cy="-42" r="14" fill="none" stroke="#fbbf24" strokeWidth="6" />
          <circle cx="0" cy="36" r="8" fill="#fbbf24" />
        </g>
        {/* PAM badge */}
        <rect x="444" y="196" width="110" height="54" rx="12" fill="#d97706" stroke="#fef08a" strokeWidth="3" />
        <text x="499" y="219" textAnchor="middle" fill="#fef3c7" fontSize="11" fontWeight="700">PAM</text>
        <text x="499" y="241" textAnchor="middle" fill="#ffffff" fontSize="20" fontFamily="monospace" fontWeight="900">NGG</text>
        {/* Labels */}
        <rect x="190" y="294" width="90" height="34" rx="10" fill="#f59e0b" fillOpacity="0.28" stroke="#fcd34d" strokeWidth="2" />
        <text x="235" y="316" textAnchor="middle" fill="#fef3c7" fontSize="14" fontWeight="800">HNH</text>
        <rect x="320" y="294" width="90" height="34" rx="10" fill="#f59e0b" fillOpacity="0.28" stroke="#fcd34d" strokeWidth="2" />
        <text x="365" y="316" textAnchor="middle" fill="#fef3c7" fontSize="14" fontWeight="800">RuvC</text>
      </g>
    );
  }

  if (id === 'rna-trio') {
    return (
      <g>
        <defs>
          <linearGradient id="pzRnaBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#042f2e" />
            <stop offset="50%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#311042" />
          </linearGradient>
        </defs>
        <rect width={PUZZLE_W} height={PUZZLE_H} fill="url(#pzRnaBg)" />
        <text x="300" y="42" textAnchor="middle" fill="#99f6e4" fontSize="20" fontWeight="900" letterSpacing="1">
          RNA TÜRLERİ: mRNA · tRNA · gRNA
        </text>
        {/* Card 1: mRNA */}
        <rect x="28" y="72" width="166" height="252" rx="18" fill="#06283d" stroke="#22d3ee" strokeWidth="3" />
        <text x="111" y="108" textAnchor="middle" fill="#67e8f9" fontSize="22" fontWeight="900">mRNA</text>
        <text x="111" y="130" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">Mesajcı Şerit</text>
        <path d="M48 210 Q80 165 112 210 T174 210" stroke="#22d3ee" strokeWidth="9" fill="none" strokeLinecap="round" />
        {['A', 'U', 'G', 'C'].map((b, i) => (
          <g key={b + i}>
            <circle cx={58 + i * 35} cy={258} r="14" fill="#0284c7" stroke="#bae6fd" strokeWidth="2" />
            <text x={58 + i * 35} y="263" textAnchor="middle" fill="#fff" fontSize="13" fontFamily="monospace" fontWeight="800">{b}</text>
          </g>
        ))}
        <text x="111" y="302" textAnchor="middle" fill="#7dd3fc" fontSize="11.5" fontWeight="700">DNA → Ribozom</text>

        {/* Card 2: tRNA */}
        <rect x="217" y="72" width="166" height="252" rx="18" fill="#231243" stroke="#a78bfa" strokeWidth="3" />
        <text x="300" y="108" textAnchor="middle" fill="#ddd6fe" fontSize="22" fontWeight="900">tRNA</text>
        <text x="300" y="130" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">Taşıyıcı Yonca</text>
        <circle cx="300" cy="176" r="18" fill="#f59e0b" stroke="#fef08a" strokeWidth="2.5" />
        <text x="300" y="181" textAnchor="middle" fill="#1c1208" fontSize="11" fontWeight="900">AA</text>
        <circle cx="268" cy="224" r="22" fill="none" stroke="#c4b5fd" strokeWidth="7" />
        <circle cx="332" cy="224" r="22" fill="none" stroke="#c4b5fd" strokeWidth="7" />
        <circle cx="300" cy="260" r="22" fill="none" stroke="#c4b5fd" strokeWidth="7" />
        <text x="300" y="304" textAnchor="middle" fill="#e9d5ff" fontSize="11.5" fontWeight="700">Antikodon: UAC</text>

        {/* Card 3: gRNA */}
        <rect x="406" y="72" width="166" height="252" rx="18" fill="#052e23" stroke="#34d399" strokeWidth="3" />
        <text x="489" y="108" textAnchor="middle" fill="#6ee7b7" fontSize="22" fontWeight="900">gRNA</text>
        <text x="489" y="130" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">CRISPR Rehberi</text>
        <circle cx="489" cy="186" r="26" fill="none" stroke="#34d399" strokeWidth="8" />
        <line x1="489" y1="212" x2="489" y2="262" stroke="#2dd4bf" strokeWidth="10" strokeLinecap="round" />
        <rect x="444" y="256" width="90" height="24" rx="8" fill="#e11d48" />
        <text x="489" y="272" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800">Hedef DNA</text>
        <text x="489" y="304" textAnchor="middle" fill="#a7f3d0" fontSize="11.5" fontWeight="700">Cas9 Navigasyonu</text>
      </g>
    );
  }

  if (id === 'hdr-repair') {
    return (
      <g>
        <defs>
          <linearGradient id="pzRepBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1c1917" />
            <stop offset="50%" stopColor="#082f49" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>
        </defs>
        <rect width={PUZZLE_W} height={PUZZLE_H} fill="url(#pzRepBg)" />
        <text x="300" y="42" textAnchor="middle" fill="#f8fafc" fontSize="20" fontWeight="900">
          ÇİFT ZİNCİR KIRIK ONARIM YOLLARI
        </text>
        {/* Top half: NHEJ */}
        <rect x="30" y="68" width="540" height="122" rx="18" fill="rgba(120,53,15,0.45)" stroke="#fbbf24" strokeWidth="3" />
        <text x="58" y="102" fill="#fde68a" fontSize="20" fontWeight="900">NHEJ · Hızlı Uç Birleştirme</text>
        <line x1="60" y1="146" x2="265" y2="146" stroke="#38bdf8" strokeWidth="14" strokeLinecap="round" />
        <rect x="275" y="128" width="52" height="36" rx="8" fill="#f59e0b" stroke="#fef08a" strokeWidth="3" />
        <text x="301" y="151" textAnchor="middle" fill="#1c1208" fontSize="12" fontWeight="900">İNDEL</text>
        <line x1="337" y1="146" x2="540" y2="146" stroke="#38bdf8" strokeWidth="14" strokeLinecap="round" />
        <text x="540" y="102" textAnchor="end" fill="#fed7aa" fontSize="13" fontWeight="700">Şablonsuz · Gen Susturma</text>

        {/* Bottom half: HDR */}
        <rect x="30" y="210" width="540" height="124" rx="18" fill="rgba(6,78,59,0.55)" stroke="#34d399" strokeWidth="3" />
        <text x="58" y="244" fill="#6ee7b7" fontSize="20" fontWeight="900">HDR · Şablonlu Hassas Onarım</text>
        <line x1="60" y1="286" x2="540" y2="286" stroke="#38bdf8" strokeWidth="14" strokeLinecap="round" />
        <rect x="210" y="299" width="180" height="22" rx="10" fill="#10b981" stroke="#d1fae5" strokeWidth="2.5" />
        <text x="300" y="314" textAnchor="middle" fill="#041b12" fontSize="12" fontWeight="900">SAĞLAM DNA ŞABLONU</text>
        <text x="540" y="244" textAnchor="end" fill="#a7f3d0" fontSize="13" fontWeight="700">Hatasız Düzeltme</text>
      </g>
    );
  }

  // 'base-code'
  return (
    <g>
      <defs>
        <linearGradient id="pzBaseBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#082f49" />
          <stop offset="50%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#111827" />
        </linearGradient>
      </defs>
      <rect width={PUZZLE_W} height={PUZZLE_H} fill="url(#pzBaseBg)" />
      <text x="300" y="42" textAnchor="middle" fill="#a5f3fc" fontSize="21" fontWeight="900" letterSpacing="1">
        WATSON–CRICK BAZ EŞLEŞME ŞİFRESİ
      </text>
      {/* Backbones */}
      <line x1="28" y1="110" x2="572" y2="110" stroke="#38bdf8" strokeWidth="16" strokeLinecap="round" />
      <line x1="28" y1="262" x2="572" y2="262" stroke="#a78bfa" strokeWidth="16" strokeLinecap="round" />
      {[
        { t: 'A', b: 'T', ct: '#0284c7', cb: '#6d28d9', bonds: 2 },
        { t: 'T', b: 'A', ct: '#6d28d9', cb: '#0284c7', bonds: 2 },
        { t: 'G', b: 'C', ct: '#059669', cb: '#d97706', bonds: 3 },
        { t: 'C', b: 'G', ct: '#d97706', cb: '#059669', bonds: 3 },
        { t: 'A', b: 'T', ct: '#0284c7', cb: '#6d28d9', bonds: 2 },
        { t: 'G', b: 'C', ct: '#059669', cb: '#d97706', bonds: 3 },
      ].map((p, i) => {
        const cx = 80 + i * 88;
        return (
          <g key={i}>
            {Array.from({ length: p.bonds }).map((_, bi) => {
              const offset = p.bonds === 2 ? (bi === 0 ? -7 : 7) : (bi - 1) * 10;
              return (
                <line
                  key={bi}
                  x1={cx + offset}
                  y1="138"
                  x2={cx + offset}
                  y2="234"
                  stroke="#f8fafc"
                  strokeWidth="3.5"
                  strokeDasharray="6 6"
                />
              );
            })}
            <circle cx={cx} cy="110" r="30" fill={p.ct} stroke="#ffffff" strokeWidth="3.5" />
            <text x={cx} y="120" textAnchor="middle" fill="#ffffff" fontSize="28" fontFamily="monospace" fontWeight="900">{p.t}</text>
            <circle cx={cx} cy="262" r="30" fill={p.cb} stroke="#ffffff" strokeWidth="3.5" />
            <text x={cx} y="272" textAnchor="middle" fill="#ffffff" fontSize="28" fontFamily="monospace" fontWeight="900">{p.b}</text>
            <text x={cx} y="324" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">{p.bonds} bağ</text>
          </g>
        );
      })}
    </g>
  );
}

interface PieceSvgProps {
  pieceIdx: number;
  rows: number;
  cols: number;
  tabs: EdgeTabs;
  artworkId: ArtworkId;
  uid: string;
  strokeColor?: string;
  strokeWidth?: number;
  className?: string;
}

function JigsawPieceThumb({
  pieceIdx,
  rows,
  cols,
  tabs,
  artworkId,
  uid,
  strokeColor = 'rgba(255,255,255,0.75)',
  strokeWidth = 2.4,
  className = 'w-full h-full block',
}: PieceSvgProps) {
  const r = Math.floor(pieceIdx / cols);
  const c = pieceIdx % cols;
  const pw = PUZZLE_W / cols;
  const ph = PUZZLE_H / rows;
  const pad = 28;
  const vx = c * pw - pad;
  const vy = r * ph - pad;
  const vw = pw + pad * 2;
  const vh = ph + pad * 2;
  const pathD = buildPiecePath(r, c, rows, cols, tabs);

  return (
    <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} className={className} aria-hidden="true">
      <defs>
        <clipPath id={uid}>
          <path d={pathD} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid})`}>
        <PuzzleArtwork id={artworkId} />
      </g>
      <path d={pathD} fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth={strokeWidth + 1.5} strokeLinejoin="round" />
      <path d={pathD} fill="none" stroke={strokeColor} strokeWidth={strokeWidth} strokeLinejoin="round" />
    </svg>
  );
}

interface DnaPuzzleGameProps {
  soundEnabled: boolean;
  onBack: () => void;
  onFinish: (score: number) => void;
}

interface StageState {
  tabs: EdgeTabs;
  trayOrder: number[];
}

function createStageState(tier: DifficultyTier): StageState {
  const total = tier.rows * tier.cols;
  return {
    tabs: generateEdgeTabs(tier.rows, tier.cols),
    trayOrder: shuffle(Array.from({ length: total }, (_, i) => i)),
  };
}

export function DnaPuzzleGame({ soundEnabled, onBack, onFinish }: DnaPuzzleGameProps) {
  const [runPuzzles, setRunPuzzles] = useState<PuzzleTheme[]>(() => pickFreshRun());
  const [stageIdx, setStageIdx] = useState(0);

  const tier = DIFFICULTY_TIERS[stageIdx];
  const theme = runPuzzles[stageIdx];
  const totalPieces = tier.rows * tier.cols;

  const [stageState, setStageState] = useState<StageState>(() => createStageState(DIFFICULTY_TIERS[0]));
  const [boardSlots, setBoardSlots] = useState<(number | null)[]>(() =>
    Array.from({ length: DIFFICULTY_TIERS[0].rows * DIFFICULTY_TIERS[0].cols }, () => null)
  );
  const [selectedPiece, setSelectedPiece] = useState<number | null>(null);
  const [draggingPiece, setDraggingPiece] = useState<number | null>(null);
  const [hoverSlot, setHoverSlot] = useState<number | null>(null);
  const [showGhost, setShowGhost] = useState(DIFFICULTY_TIERS[0].defaultGhost);
  const [checked, setChecked] = useState(false);
  const [roundSolved, setRoundSolved] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<string>(
    'Parçaları kutudan sürükle veya tıklayıp seç, ardından yapboz tahtasındaki doğru yuvaya yerleştir.'
  );

  const piecePaths = useMemo(
    () =>
      Array.from({ length: totalPieces }, (_, i) =>
        buildPiecePath(Math.floor(i / tier.cols), i % tier.cols, tier.rows, tier.cols, stageState.tabs)
      ),
    [totalPieces, tier.cols, tier.rows, stageState.tabs]
  );

  const placedSet = new Set(boardSlots.filter((p): p is number => p !== null));
  const loosePieces = stageState.trayOrder.filter((p) => !placedSet.has(p));

  const placePieceAtSlot = (pieceIdx: number, targetSlot: number) => {
    if (roundSolved) return;
    playClickSound(soundEnabled);
    setBoardSlots((prev) => {
      const next = [...prev];
      const existingAtTarget = next[targetSlot];
      const previousSlotOfPiece = next.indexOf(pieceIdx);

      if (previousSlotOfPiece !== -1) {
        next[previousSlotOfPiece] = existingAtTarget;
        next[targetSlot] = pieceIdx;
      } else {
        next[targetSlot] = pieceIdx;
      }
      return next;
    });
    setSelectedPiece(null);
    setDraggingPiece(null);
    setHoverSlot(null);
    if (checked) setChecked(false);
  };

  const handleSlotClick = (slotIdx: number) => {
    if (roundSolved) return;
    if (selectedPiece !== null) {
      if (boardSlots[slotIdx] === selectedPiece) {
        playClickSound(soundEnabled);
        setBoardSlots((prev) => {
          const next = [...prev];
          next[slotIdx] = null;
          return next;
        });
        setSelectedPiece(null);
      } else {
        placePieceAtSlot(selectedPiece, slotIdx);
      }
    } else if (boardSlots[slotIdx] !== null) {
      playClickSound(soundEnabled);
      setSelectedPiece(boardSlots[slotIdx]);
    }
  };

  const handleReturnSelectedToTray = () => {
    if (roundSolved || selectedPiece === null) return;
    playClickSound(soundEnabled);
    setBoardSlots((prev) => prev.map((p) => (p === selectedPiece ? null : p)));
    setSelectedPiece(null);
    if (checked) setChecked(false);
  };

  const handleShuffleTray = () => {
    playClickSound(soundEnabled);
    setStageState((prev) => ({ ...prev, trayOrder: shuffle(prev.trayOrder) }));
  };

  const markThemeSeen = (id: ArtworkId) => {
    const prev = loadSeenPuzzleIds();
    if (!prev.includes(id)) {
      saveSeenPuzzleIds([...prev, id]);
    } else if (prev.length >= PUZZLE_POOL.length) {
      saveSeenPuzzleIds([id]);
    }
  };

  const handleCheck = () => {
    if (roundSolved) return;
    setChecked(true);
    setSelectedPiece(null);

    const emptyCount = boardSlots.filter((p) => p === null).length;
    if (emptyCount > 0) {
      playWrongSound(soundEnabled);
      setFeedback(`Önce tüm boş yuvaları doldur (${emptyCount} parça eksik).`);
      return;
    }

    const wrongCount = boardSlots.filter((p, idx) => p !== idx).length;
    if (wrongCount === 0) {
      playCorrectSound(soundEnabled);
      markThemeSeen(theme.id);
      setRoundSolved(true);
      setScore((s) => s + tier.bonusPoints);
      const nextHint =
        stageIdx < DIFFICULTY_TIERS.length - 1
          ? ` Sıradaki yapboz daha zor (${DIFFICULTY_TIERS[stageIdx + 1].rows * DIFFICULTY_TIERS[stageIdx + 1].cols} parça)!`
          : '';
      setFeedback(`Harika! ${totalPieces} parça kusursuz birleşti (+${tier.bonusPoints} puan).${nextHint}`);
    } else {
      playWrongSound(soundEnabled);
      setFeedback(
        `${wrongCount} parça yanlış yuvada (kırmızı çerçeve). İki parçaya sırayla tıklayıp yer değiştirebilirsin.`
      );
    }
  };

  const handleClear = () => {
    if (roundSolved) return;
    playClickSound(soundEnabled);
    setBoardSlots(Array.from({ length: totalPieces }, () => null));
    setSelectedPiece(null);
    setChecked(false);
    setFeedback('Tahta boşaltıldı. Tüm parçaları kutudan yeniden yerleştirebilirsin.');
  };

  const handleNext = () => {
    playClickSound(soundEnabled);
    if (stageIdx < DIFFICULTY_TIERS.length - 1) {
      const nextIdx = stageIdx + 1;
      const nextTier = DIFFICULTY_TIERS[nextIdx];
      setStageIdx(nextIdx);
      setStageState(createStageState(nextTier));
      setBoardSlots(Array.from({ length: nextTier.rows * nextTier.cols }, () => null));
      setSelectedPiece(null);
      setShowGhost(nextTier.defaultGhost);
      setChecked(false);
      setRoundSolved(false);
      setFeedback(
        `Zorluk arttı: ${nextTier.levelName} seviye (${nextTier.rows * nextTier.cols} parça). Başarılar!`
      );
    } else {
      setFinished(true);
      onFinish(score);
    }
  };

  const handleNewDifferentRun = () => {
    playClickSound(soundEnabled);
    const lastIds = runPuzzles.map((p) => p.id);
    const nextRun = pickFreshRun(lastIds);
    const firstTier = DIFFICULTY_TIERS[0];
    setRunPuzzles(nextRun);
    setStageIdx(0);
    setStageState(createStageState(firstTier));
    setBoardSlots(Array.from({ length: firstTier.rows * firstTier.cols }, () => null));
    setSelectedPiece(null);
    setShowGhost(firstTier.defaultGhost);
    setChecked(false);
    setRoundSolved(false);
    setScore(0);
    setFinished(false);
    setFeedback('Yepyeni ve farklı yapboz seti hazır! Kolaydan uzmana doğru ilerle.');
  };

  const pw = PUZZLE_W / tier.cols;
  const ph = PUZZLE_H / tier.rows;

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0b1b33] px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-100 hover:border-cyan-400/60 min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4 text-cyan-300" />
          <span>Geri · Oyunlara Dön</span>
        </button>

        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-300 tabular-nums">
          <span className={`rounded-md border px-2.5 py-1 text-xs font-bold ${tier.badgeColor}`}>
            {tier.levelName} · {totalPieces} Parça
          </span>
          <span>
            Yapboz {stageIdx + 1} / {DIFFICULTY_TIERS.length}
          </span>
          <span className="font-semibold text-cyan-300">Puan: {score}</span>
        </div>
      </div>

      {!finished ? (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-medium text-teal-300">
                Oyun 7 · Bilgisayar Ortamında Bilim Yapbozu (In Silico)
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">{theme.title}</h2>
              <p className="text-xs sm:text-sm text-slate-300">{theme.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setShowGhost((g) => !g);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                showGhost
                  ? 'border-cyan-400/70 bg-cyan-500/15 text-cyan-200'
                  : 'border-slate-700 bg-[#0e213d] text-slate-300 hover:text-white'
              }`}
            >
              {showGhost ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{showGhost ? 'İpucu Resmi Açık' : 'İpucu Resmi Kapalı'}</span>
            </button>
          </div>

          <div
            className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-medium ${
              roundSolved
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                : checked
                ? 'border-rose-500/45 bg-rose-500/10 text-rose-200'
                : 'border-slate-700/80 bg-[#081529] text-slate-200'
            }`}
          >
            {feedback}
          </div>

          {/* Difficulty ladder indicator */}
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {DIFFICULTY_TIERS.map((dt, idx) => (
              <div
                key={dt.levelName}
                className={`rounded-lg border px-2 py-1.5 text-center text-[11px] font-semibold truncate ${
                  idx < stageIdx || (idx === stageIdx && roundSolved)
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                    : idx === stageIdx
                    ? 'border-cyan-400 bg-cyan-400 text-[#061021]'
                    : 'border-slate-800 bg-[#081529] text-slate-500'
                }`}
              >
                {idx < stageIdx || (idx === stageIdx && roundSolved) ? '✓ ' : ''}
                {dt.levelName} ({dt.rows * dt.cols})
              </div>
            ))}
          </div>

          {/* Real Cardboard Jigsaw Board Frame */}
          <div className="mx-auto max-w-[680px] rounded-2xl border-2 border-slate-700/90 bg-[#050d1b] p-3 sm:p-4 shadow-inner shadow-black/60">
            <div className="relative w-full aspect-[600/360] rounded-lg overflow-hidden bg-[#071429]">
              <svg
                viewBox={`0 0 ${PUZZLE_W} ${PUZZLE_H}`}
                className="w-full h-full block select-none"
                role="img"
                aria-label={`${theme.title} yapboz tahtası`}
              >
                <defs>
                  {piecePaths.map((d, i) => (
                    <clipPath key={`bclip-${theme.id}-${stageIdx}-${i}`} id={`bclip-${theme.id}-${stageIdx}-${i}`}>
                      <path d={d} />
                    </clipPath>
                  ))}
                </defs>

                {showGhost && !roundSolved && (
                  <g opacity={tier.ghostOpacity}>
                    <PuzzleArtwork id={theme.id} />
                  </g>
                )}

                {roundSolved ? (
                  <g className="animate-fade-in-up">
                    <PuzzleArtwork id={theme.id} />
                    <rect
                      x="2"
                      y="2"
                      width={PUZZLE_W - 4}
                      height={PUZZLE_H - 4}
                      fill="none"
                      stroke="#34d399"
                      strokeWidth="5"
                      rx="6"
                    />
                  </g>
                ) : (
                  <>
                    {piecePaths.map((d, slotIdx) => {
                      const isHover = hoverSlot === slotIdx;
                      return (
                        <path
                          key={`slot-outline-${slotIdx}`}
                          d={d}
                          fill={isHover ? 'rgba(34,211,238,0.22)' : 'rgba(15,35,66,0.28)'}
                          stroke={isHover ? '#22d3ee' : 'rgba(148,163,184,0.38)'}
                          strokeWidth={isHover ? 2.5 : 1.5}
                          strokeDasharray={boardSlots[slotIdx] === null ? '6 5' : undefined}
                        />
                      );
                    })}

                    {boardSlots.map((pieceIdx, slotIdx) => {
                      if (pieceIdx === null) return null;
                      const sr = Math.floor(slotIdx / tier.cols);
                      const sc = slotIdx % tier.cols;
                      const pr = Math.floor(pieceIdx / tier.cols);
                      const pc = pieceIdx % tier.cols;
                      const dx = (sc - pc) * pw;
                      const dy = (sr - pr) * ph;
                      const isSelected = selectedPiece === pieceIdx;
                      const isCorrect = checked && pieceIdx === slotIdx;
                      const isWrong = checked && pieceIdx !== slotIdx;
                      const stroke = isSelected
                        ? '#fde047'
                        : isCorrect
                        ? '#34d399'
                        : isWrong
                        ? '#fb7185'
                        : 'rgba(255,255,255,0.75)';

                      return (
                        <g key={`placed-${slotIdx}-${pieceIdx}`} transform={`translate(${dx}, ${dy})`}>
                          <g clipPath={`url(#bclip-${theme.id}-${stageIdx}-${pieceIdx})`}>
                            <PuzzleArtwork id={theme.id} />
                          </g>
                          <path
                            d={piecePaths[pieceIdx]}
                            fill="none"
                            stroke="rgba(0,0,0,0.5)"
                            strokeWidth={isSelected || isWrong ? 4.5 : 3}
                            strokeLinejoin="round"
                          />
                          <path
                            d={piecePaths[pieceIdx]}
                            fill="none"
                            stroke={stroke}
                            strokeWidth={isSelected || isWrong || isCorrect ? 3.2 : 1.8}
                            strokeLinejoin="round"
                          />
                          {isWrong && (
                            <g transform={`translate(${pc * pw + pw / 2}, ${pr * ph + ph / 2})`}>
                              <circle r="14" fill="#e11d48" stroke="#fecdd3" strokeWidth="2.5" />
                              <path d="M -5,-5 L 5,5 M 5,-5 L -5,5" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
                            </g>
                          )}
                          {isCorrect && (
                            <g transform={`translate(${pc * pw + pw / 2}, ${pr * ph + ph / 2})`}>
                              <circle r="12" fill="rgba(16,185,129,0.92)" stroke="#d1fae5" strokeWidth="2" />
                              <path d="M -4,0 L -1,4 L 5,-4" fill="none" stroke="#041b12" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                            </g>
                          )}
                        </g>
                      );
                    })}
                  </>
                )}
              </svg>

              {!roundSolved && (
                <div
                  className="absolute inset-0 grid"
                  style={{
                    gridTemplateColumns: `repeat(${tier.cols}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${tier.rows}, minmax(0, 1fr))`,
                  }}
                >
                  {boardSlots.map((pieceIdx, slotIdx) => (
                    <button
                      key={`hit-${slotIdx}`}
                      type="button"
                      draggable={pieceIdx !== null}
                      onDragStart={(e) => {
                        if (pieceIdx === null) return;
                        setDraggingPiece(pieceIdx);
                        setSelectedPiece(pieceIdx);
                        e.dataTransfer.setData('text/plain', String(pieceIdx));
                      }}
                      onDragEnd={() => {
                        setDraggingPiece(null);
                        setHoverSlot(null);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (hoverSlot !== slotIdx) setHoverSlot(slotIdx);
                      }}
                      onDragLeave={() => {
                        if (hoverSlot === slotIdx) setHoverSlot(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const raw = e.dataTransfer.getData('text/plain');
                        const incoming = raw !== '' ? Number(raw) : draggingPiece;
                        if (incoming !== null && !Number.isNaN(incoming)) {
                          placePieceAtSlot(incoming, slotIdx);
                        }
                      }}
                      onClick={() => handleSlotClick(slotIdx)}
                      aria-label={`${slotIdx + 1}. yapboz yuvası`}
                      className="w-full h-full bg-transparent cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {!roundSolved && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                <span>
                  Parça Kutusu · Kalan: <strong className="text-cyan-300">{loosePieces.length}</strong> /{' '}
                  {totalPieces}
                </span>
                <div className="flex items-center gap-2">
                  {selectedPiece !== null && placedSet.has(selectedPiece) && (
                    <button
                      type="button"
                      onClick={handleReturnSelectedToTray}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/50 bg-rose-500/15 px-2.5 py-1 text-xs text-rose-200 hover:bg-rose-500/25"
                    >
                      <X className="w-3 h-3" />
                      <span>Kutuya Geri Al</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleShuffleTray}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0e213d] px-2.5 py-1 text-xs text-slate-200 hover:border-cyan-400/60"
                  >
                    <Shuffle className="w-3 h-3" />
                    <span>Parçaları Karıştır</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 min-h-[116px] rounded-xl border border-slate-800 bg-[#081529] p-3">
                {loosePieces.length === 0 ? (
                  <span className="text-xs sm:text-sm text-emerald-300 font-medium">
                    Tüm parçalar tahtaya yerleştirildi! <strong>Kontrol Et</strong> düğmesine bas.
                  </span>
                ) : (
                  loosePieces.map((pieceIdx) => {
                    const isSelected = selectedPiece === pieceIdx;
                    const thumbSize =
                      totalPieces >= 15
                        ? 'w-[78px] sm:w-[92px]'
                        : totalPieces >= 12
                        ? 'w-[86px] sm:w-[104px]'
                        : 'w-[102px] sm:w-[122px]';
                    return (
                      <button
                        key={`tray-${theme.id}-${stageIdx}-${pieceIdx}`}
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          setDraggingPiece(pieceIdx);
                          setSelectedPiece(pieceIdx);
                          e.dataTransfer.setData('text/plain', String(pieceIdx));
                        }}
                        onDragEnd={() => {
                          setDraggingPiece(null);
                          setHoverSlot(null);
                        }}
                        onClick={() => {
                          playClickSound(soundEnabled);
                          setSelectedPiece(isSelected ? null : pieceIdx);
                        }}
                        aria-label={`Yapboz parçası ${pieceIdx + 1}`}
                        className={`relative ${thumbSize} aspect-[1/0.8] rounded-lg transition-all focus:outline-none ${
                          isSelected
                            ? 'scale-110 -translate-y-1.5 drop-shadow-[0_10px_18px_rgba(253,224,71,0.45)] z-10'
                            : 'hover:scale-105 hover:-translate-y-0.5 drop-shadow-[0_6px_12px_rgba(0,0,0,0.55)]'
                        }`}
                      >
                        <JigsawPieceThumb
                          pieceIdx={pieceIdx}
                          rows={tier.rows}
                          cols={tier.cols}
                          tabs={stageState.tabs}
                          artworkId={theme.id}
                          uid={`tclip-${theme.id}-${stageIdx}-${pieceIdx}`}
                          strokeColor={isSelected ? '#fde047' : 'rgba(255,255,255,0.82)'}
                          strokeWidth={isSelected ? 4 : 2.5}
                        />
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {!roundSolved ? (
              <>
                <button
                  type="button"
                  onClick={handleCheck}
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 text-sm font-bold text-[#061021] hover:bg-cyan-300"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  <span>Kontrol Et</span>
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0e213d] px-4 py-3 text-sm font-medium text-slate-200 hover:border-slate-500"
                >
                  <Eraser className="w-4 h-4" />
                  <span>Tahtayı Boşalt</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-sm font-bold text-[#041b12] hover:bg-emerald-300"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {stageIdx < DIFFICULTY_TIERS.length - 1
                    ? `Sonraki (${DIFFICULTY_TIERS[stageIdx + 1].levelName} · ${DIFFICULTY_TIERS[stageIdx + 1].rows * DIFFICULTY_TIERS[stageIdx + 1].cols} Parça)`
                    : 'Turu Tamamla'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-8 text-center space-y-5">
          <div className="text-xs font-medium text-emerald-300">
            Kolaydan Uzmana Tüm Yapbozlar Tamamlandı!
          </div>
          <h2 className="text-3xl font-bold text-white tabular-nums">{score} Puan!</h2>
          <p className="text-sm text-slate-300 max-w-md mx-auto">
            6, 9, 12 ve 15 parçalı dört farklı bilim yapbozunu başarıyla birleştirdin. Yeniden
            oynadığında karşına <strong>farklı görseller</strong> çıkacak!
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleNewDifferentRun}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-400 px-5 py-3 text-sm font-bold text-[#041b18] hover:bg-teal-300"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Farklı Yapbozlarla Devam Et</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="rounded-lg border border-slate-700 bg-[#0e213d] px-5 py-3 text-sm font-semibold text-slate-100 hover:border-cyan-400/60"
            >
              Oyun Menüsü
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
