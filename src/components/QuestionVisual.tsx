import type { BankQuestion } from '../types/crispr';

export function QuestionVisual({
  visualType,
  sequence,
}: {
  visualType: BankQuestion['visualType'];
  sequence?: string;
}) {
  if (!visualType) return null;

  return (
    <div className="rounded-xl border border-slate-700/80 bg-[#07152b] p-4 flex items-center justify-center">
      {visualType === 'base-pair' && (
        <svg viewBox="0 0 360 110" className="w-full max-w-md h-24">
          <text x="26" y="40" fill="#7dd3fc" fontSize="11" fontWeight="600">Dizi</text>
          <text x="26" y="84" fill="#94a3b8" fontSize="11" fontWeight="600">Karşı</text>
          {(sequence || 'ATGC').replace(/\s+/g, '').split('').map((b, i) => (
            <g key={i}>
              <rect x={80 + i * 64} y={20} width="46" height="30" rx="7" fill="#0284c7" />
              <text x={103 + i * 64} y="40" textAnchor="middle" fill="#fff" fontSize="15" fontFamily="monospace" fontWeight="700">{b}</text>
              <line x1={103 + i * 64} y1={50} x2={103 + i * 64} y2={64} stroke="#475569" strokeWidth="2" />
              <rect x={80 + i * 64} y={64} width="46" height="30" rx="7" fill="#1e293b" stroke="#38bdf8" strokeDasharray="3 3" />
              <text x={103 + i * 64} y="84" textAnchor="middle" fill="#7dd3fc" fontSize="15" fontFamily="monospace" fontWeight="700">?</text>
            </g>
          ))}
        </svg>
      )}

      {visualType === 'pam-site' && (
        <svg viewBox="0 0 420 100" className="w-full max-w-lg h-24">
          <rect x="20" y="34" width="260" height="38" rx="9" fill="#e11d48" fillOpacity="0.85" />
          <text x="150" y="58" textAnchor="middle" fill="#fff" fontSize="13" fontFamily="monospace" fontWeight="700">
            GCTACGTAGGCTA
          </text>
          <rect x="292" y="34" width="108" height="38" rx="9" fill="#d97706" />
          <text x="346" y="58" textAnchor="middle" fill="#fff" fontSize="14" fontFamily="monospace" fontWeight="700">
            CGG
          </text>
          <text x="346" y="88" textAnchor="middle" fill="#fcd34d" fontSize="11">?</text>
        </svg>
      )}

      {visualType === 'double-helix' && (
        <svg viewBox="0 0 380 100" className="w-full max-w-md h-24">
          <path d="M20 30 Q75 6, 130 30 T240 30 T350 30" stroke="#38bdf8" strokeWidth="3.5" fill="none" />
          <path d="M20 70 Q75 94, 130 70 T240 70 T350 70" stroke="#a78bfa" strokeWidth="3.5" fill="none" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
            const x = 40 + i * 38;
            const red = i >= 3 && i <= 5;
            return <line key={i} x1={x} y1="26" x2={x} y2="74" stroke={red ? '#f43f5e' : '#334155'} strokeWidth={red ? 6 : 3} strokeLinecap="round" />;
          })}
          <text x="190" y="96" textAnchor="middle" fill="#fda4af" fontSize="11" fontWeight="600">Kırmızı işaretli kesit</text>
        </svg>
      )}

      {visualType === 'chromosome-zoom' && (
        <svg viewBox="0 0 420 96" className="w-full max-w-lg h-24">
          <circle cx="52" cy="48" r="28" fill="#0ea5e9" fillOpacity="0.25" stroke="#38bdf8" strokeWidth="2" />
          <text x="52" y="52" textAnchor="middle" fill="#e0f2fe" fontSize="11">Hücre</text>
          <text x="102" y="52" textAnchor="middle" fill="#94a3b8">→</text>
          <circle cx="152" cy="48" r="24" fill="#7c3aed" fillOpacity="0.35" stroke="#a78bfa" strokeWidth="2" />
          <text x="152" y="52" textAnchor="middle" fill="#ede9fe" fontSize="10.5">Çekirdek</text>
          <text x="202" y="52" textAnchor="middle" fill="#94a3b8">→</text>
          <path d="M236 28 L264 68 M264 28 L236 68" stroke="#c4b5fd" strokeWidth="8" strokeLinecap="round" />
          <text x="302" y="52" textAnchor="middle" fill="#94a3b8">→</text>
          <path d="M328 36 Q348 64, 368 36 T402 58" stroke="#22d3ee" strokeWidth="3.5" fill="none" />
          <path d="M328 58 Q348 28, 368 58 T402 36" stroke="#a78bfa" strokeWidth="3.5" fill="none" />
        </svg>
      )}

      {visualType === 'mutation-point' && (
        <svg viewBox="0 0 380 90" className="w-full max-w-md h-24">
          <text x="190" y="34" textAnchor="middle" fill="#bae6fd" fontSize="15" fontFamily="monospace" fontWeight="700">
            ATGGC<tspan fill="#34d399">C</tspan>T
          </text>
          <text x="190" y="54" textAnchor="middle" fill="#94a3b8" fontSize="12">↓</text>
          <text x="190" y="76" textAnchor="middle" fill="#bae6fd" fontSize="15" fontFamily="monospace" fontWeight="700">
            ATGGC<tspan fill="#fb7185">G</tspan>T
          </text>
        </svg>
      )}

      {visualType === 'cas9-cut' && (
        <svg viewBox="0 0 380 96" className="w-full max-w-md h-24">
          <line x1="30" y1="36" x2="174" y2="36" stroke="#38bdf8" strokeWidth="6" />
          <line x1="206" y1="36" x2="350" y2="36" stroke="#38bdf8" strokeWidth="6" />
          <line x1="30" y1="62" x2="174" y2="62" stroke="#818cf8" strokeWidth="6" />
          <line x1="206" y1="62" x2="350" y2="62" stroke="#818cf8" strokeWidth="6" />
          <line x1="190" y1="14" x2="190" y2="84" stroke="#f43f5e" strokeWidth="2.5" strokeDasharray="4 4" />
          <text x="190" y="92" textAnchor="middle" fill="#fda4af" fontSize="10.5" fontWeight="600">Kesim sonrası?</text>
        </svg>
      )}

      {visualType === 'repair-compare' && (
        <svg viewBox="0 0 400 100" className="w-full max-w-md h-24">
          <text x="24" y="34" fill="#fcd34d" fontSize="11.5" fontWeight="700">Üst (Hızlı / İndel):</text>
          <line x1="160" y1="30" x2="255" y2="30" stroke="#38bdf8" strokeWidth="5" />
          <rect x="257" y="22" width="18" height="16" rx="3" fill="#f59e0b" />
          <line x1="277" y1="30" x2="372" y2="30" stroke="#38bdf8" strokeWidth="5" />

          <text x="24" y="74" fill="#6ee7b7" fontSize="11.5" fontWeight="700">Alt (Şablonlu):</text>
          <line x1="160" y1="64" x2="372" y2="64" stroke="#38bdf8" strokeWidth="5" />
          <rect x="218" y="76" width="96" height="10" rx="5" fill="#10b981" />
        </svg>
      )}

      {visualType === 'grna-target' && (
        <svg viewBox="0 0 380 86" className="w-full max-w-md h-20">
          <rect x="64" y="22" width="252" height="38" rx="10" fill="#0d9488" />
          <text x="190" y="46" textAnchor="middle" fill="#f0fdfa" fontSize="16" fontFamily="monospace" fontWeight="700">
            5&apos; - G C A <tspan fill="#fde047">U</tspan> T A C G - 3&apos;
          </text>
          <text x="190" y="76" textAnchor="middle" fill="#99f6e4" fontSize="11">Rehber RNA üzerindeki özel baz</text>
        </svg>
      )}

      {visualType === 'off-target' && (
        <svg viewBox="0 0 400 100" className="w-full max-w-md h-24">
          <rect x="26" y="18" width="150" height="30" rx="8" fill="#059669" />
          <text x="101" y="37" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="600">Hedef Bölge ✓</text>
          <rect x="218" y="18" width="156" height="30" rx="8" fill="#e11d48" />
          <text x="296" y="37" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="600">Benzer Başka Bölge !</text>
          <text x="200" y="78" textAnchor="middle" fill="#fda4af" fontSize="12" fontWeight="600">
            Yanlışlıkla ikinci bölgeye bağlanma (Off-target)
          </text>
        </svg>
      )}

      {visualType === 'dna-backbone' && (
        <svg viewBox="0 0 380 96" className="w-full max-w-md h-24">
          <text x="106" y="30" textAnchor="middle" fill="#7dd3fc" fontSize="13" fontWeight="700">A == T</text>
          <text x="106" y="54" textAnchor="middle" fill="#94a3b8" fontSize="11">2 hidrojen bağı</text>
          <text x="274" y="30" textAnchor="middle" fill="#c4b5fd" fontSize="13" fontWeight="700">G === C</text>
          <text x="274" y="54" textAnchor="middle" fill="#94a3b8" fontSize="11">3 hidrojen bağı</text>
          <text x="190" y="84" textAnchor="middle" fill="#cbd5e1" fontSize="11">Hangisinin ayrılması daha çok enerji ister?</text>
        </svg>
      )}
    </div>
  );
}
