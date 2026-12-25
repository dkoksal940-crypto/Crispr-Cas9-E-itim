import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, ChevronRight, BookOpen } from 'lucide-react';
import { TOPICS } from '../data/topics';
import type { TopicCategory, TopicItem } from '../types/crispr';
import { TopicDiagram } from './TopicDiagram';
import { ConceptMiniAnim, TopicBadgeAnim } from './ConceptMiniAnim';
import { RnaTypesShowcase } from './RnaTypesShowcase';
import { ResearchModelsShowcase } from './ResearchModelsShowcase';
import { playClickSound, playCorrectSound, playWrongSound } from '../utils/audio';

interface TopicExplorerProps {
  group: 'temel' | 'mekanizma';
  completedTopicIds: string[];
  soundEnabled: boolean;
  onTopicCheckAnswer: (topic: TopicItem, isCorrect: boolean) => void;
  onTopicComplete: (topicId: string) => void;
  onNavigateNextSection: () => void;
}

export function TopicExplorer({
  group,
  completedTopicIds,
  soundEnabled,
  onTopicCheckAnswer,
  onTopicComplete,
  onNavigateNextSection,
}: TopicExplorerProps) {
  const [filterMode, setFilterMode] = useState<'group' | 'all'>('all');
  const filteredTopics =
    filterMode === 'all' ? TOPICS : TOPICS.filter((t) => t.group === group);

  const [activeId, setActiveId] = useState<string>(
    TOPICS.find((t) => t.group === group)?.id || TOPICS[0].id
  );
  const [answers, setAnswers] = useState<Record<string, number>>({});

  // Sync active topic when switching between what-is and how-it-works
  useEffect(() => {
    const first = TOPICS.find((t) => t.group === group);
    if (first) {
      setActiveId(first.id);
    }
  }, [group]);

  const activeTopic =
    TOPICS.find((t) => t.id === activeId) || filteredTopics[0] || TOPICS[0];

  const handleSelectTopic = (id: string) => {
    playClickSound(soundEnabled);
    setActiveId(id);
  };

  const handleAnswer = (qId: string, optIdx: number, correctIdx: number) => {
    if (answers[qId] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
    const ok = optIdx === correctIdx;
    if (ok) playCorrectSound(soundEnabled);
    else playWrongSound(soundEnabled);

    onTopicCheckAnswer(activeTopic, ok);

    // Check if all check questions for active topic are now answered
    const allAnswered = activeTopic.checkQuestions.every((q) =>
      q.id === qId ? true : answers[q.id] !== undefined
    );
    if (allAnswered) {
      onTopicComplete(activeTopic.id);
    }
  };

  const completedInView = filteredTopics.filter((t) =>
    completedTopicIds.includes(t.id)
  ).length;

  const isCurrentTopicDone = completedTopicIds.includes(activeTopic.id);

  const nextTopicIdx = filteredTopics.findIndex((t) => t.id === activeTopic.id) + 1;
  const nextTopic = nextTopicIdx < filteredTopics.length ? filteredTopics[nextTopicIdx] : null;

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:py-8 space-y-6 animate-fade-in-up">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <p className="text-xs sm:text-sm font-medium text-cyan-300">
            CRISPR-Cas9 · Birleştirilmiş Konu Rehberi
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {filterMode === 'all'
              ? 'CRISPR-Cas9 Nedir & Nasıl Çalışır?'
              : group === 'temel'
              ? 'CRISPR-Cas9 Nedir?'
              : 'CRISPR-Cas9 Nasıl Çalışır?'}
          </h1>
          <p className="text-sm text-slate-400 tabular-nums">
            Tamamlanan konular: {completedInView} / {filteredTopics.length}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0b1b33] p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              filterMode === 'all'
                ? 'bg-cyan-400 text-[#061021] font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Tümü ({TOPICS.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setFilterMode('group');
              const first = TOPICS.find((t) => t.group === group);
              if (first) setActiveId(first.id);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              filterMode === 'group'
                ? 'bg-cyan-400 text-[#061021] font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {group === 'temel' ? 'Nedir? (8)' : 'Nasıl Çalışır? (6)'}
          </button>
        </div>
      </div>

      {/* Main split layout: topic list + rich lesson pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar topic selector grouped into Nedir? and Nasıl Çalışır? */}
        <nav
          aria-label="Konu listesi"
          className="lg:col-span-4 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0"
        >
          {filteredTopics.map((topic, idx) => {
            const active = topic.id === activeTopic.id;
            const done = completedTopicIds.includes(topic.id);
            const showGroupHeader =
              filterMode === 'all' &&
              (idx === 0 || filteredTopics[idx - 1].group !== topic.group);
            return (
              <div key={topic.id} className="contents lg:block lg:space-y-1.5">
                {showGroupHeader && (
                  <div className="hidden lg:block px-1 pt-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300/90">
                    {topic.group === 'temel'
                      ? '1. Temel Kavramlar (Nedir?)'
                      : '2. Çalışma Mekanizması (Nasıl Çalışır?)'}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => handleSelectTopic(topic.id)}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors shrink-0 lg:shrink lg:w-full min-w-[210px] lg:min-w-0 min-h-[54px] ${
                    active
                      ? 'border-cyan-400 bg-[#10294a] text-white'
                      : 'border-slate-800 bg-[#0b1b33] text-slate-300 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <TopicBadgeAnim type={topic.diagramType} />
                    <div className="min-w-0">
                      <div className="text-xs text-slate-400 tabular-nums">
                        {String(topic.order).padStart(2, '0')}. Konu
                      </div>
                      <div className="text-sm font-semibold truncate">{topic.title}</div>
                    </div>
                  </div>
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                </button>
              </div>
            );
          })}
        </nav>

        {/* Active Topic Detail */}
        <article className="lg:col-span-8 rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 sm:p-7 space-y-6">
          <header className="space-y-2 border-b border-slate-800 pb-4">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
              <span>{String(activeTopic.order).padStart(2, '0')}. Konu</span>
              {isCurrentTopicDone && (
                <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Tamamlandı
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">{activeTopic.title}</h2>
            <p className="text-sm sm:text-base text-cyan-200">{activeTopic.subtitle}</p>
          </header>

          {/* Scientific SVG diagram */}
          <TopicDiagram type={activeTopic.diagramType} />

          {/* Dedicated animated breakdown for mRNA, tRNA and gRNA inside RNA Nedir */}
          {activeTopic.id === 'rna-nedir' && (
            <RnaTypesShowcase soundEnabled={soundEnabled} />
          )}

          {/* Dedicated animated breakdown for In Vitro, In Silico, In Vivo and Ex Vivo */}
          {activeTopic.id === 'arastirma-ortamlari' && (
            <ResearchModelsShowcase soundEnabled={soundEnabled} />
          )}

          {/* Summary & concise bullets */}
          <div className="space-y-3">
            <p className="text-sm sm:text-base text-slate-100 leading-relaxed font-medium">
              {activeTopic.summary}
            </p>
            <ul className="space-y-2 text-sm text-slate-300 leading-relaxed list-disc pl-5">
              {activeTopic.details.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>

          {/* Daily-life Analogy */}
          <div className="rounded-xl border border-violet-500/35 bg-violet-500/10 p-4 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-violet-200">
              <BookOpen className="w-4 h-4" />
              <span>{activeTopic.analogyTitle}</span>
            </div>
            <p className="text-sm text-slate-100 leading-relaxed">{activeTopic.analogyText}</p>
          </div>

          {/* Key Terms with animated GIF-style mini visuals above each concept */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">Kilit Kavramlar</h3>
            <div className={`grid grid-cols-1 gap-3 ${activeTopic.keyTerms.length === 4 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
              {activeTopic.keyTerms.map((item) => (
                <div
                  key={item.term}
                  className="rounded-xl border border-slate-800 bg-[#081529] p-3.5 space-y-2.5 flex flex-col"
                >
                  <ConceptMiniAnim term={item.term} />
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-cyan-300">{item.term}</div>
                    <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Learning Check Mini Quiz (2-3 questions per topic) */}
          <div className="space-y-4 pt-4 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">Öğrenme Kontrolü</h3>
              <span className="text-xs text-slate-400">Her doğru cevap +10 puan</span>
            </div>

            {activeTopic.checkQuestions.map((q, qIdx) => {
              const selected = answers[q.id];
              const isAnswered = selected !== undefined;
              const isCorrect = selected === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-800 bg-[#081529] p-4 space-y-3"
                >
                  <p className="text-sm font-medium text-white leading-relaxed">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, idx) => {
                      let cls =
                        'border-slate-700 bg-[#0c1d36] text-slate-200 hover:border-cyan-400/60';
                      if (isAnswered) {
                        if (idx === q.correctIndex) {
                          cls = 'border-emerald-400 bg-emerald-500/15 text-emerald-100';
                        } else if (idx === selected) {
                          cls = 'border-rose-400 bg-rose-500/15 text-rose-100';
                        } else {
                          cls = 'border-slate-800 bg-[#071224] text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleAnswer(q.id, idx, q.correctIndex)}
                          disabled={isAnswered}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-xs sm:text-sm transition-colors min-h-[44px] ${cls}`}
                        >
                          <span>{opt}</span>
                          {isAnswered && idx === q.correctIndex && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                          )}
                          {isAnswered && idx === selected && idx !== q.correctIndex && (
                            <XCircle className="w-4 h-4 text-rose-300 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && (
                    <p className="text-xs text-slate-300 leading-relaxed pt-1">
                      <strong className={isCorrect ? 'text-emerald-300' : 'text-amber-300'}>
                        {isCorrect ? 'Doğru! ' : 'Açıklama: '}
                      </strong>
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Topic footer action */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                onTopicComplete(activeTopic.id);
              }}
              className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs sm:text-sm font-medium text-emerald-200 hover:bg-emerald-500/20 transition-colors min-h-[44px]"
            >
              {isCurrentTopicDone ? 'Konu Tamamlandı ✓' : 'Konuyu Tamamlandı İşaretle'}
            </button>

            {nextTopic ? (
              <button
                type="button"
                onClick={() => {
                  onTopicComplete(activeTopic.id);
                  handleSelectTopic(nextTopic.id);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#061021] hover:bg-cyan-300 transition-colors min-h-[44px]"
              >
                <span>Sonraki: {nextTopic.title}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onTopicComplete(activeTopic.id);
                  onNavigateNextSection();
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#061021] hover:bg-cyan-300 transition-colors min-h-[44px]"
              >
                <span>
                  {group === 'temel' ? 'Animasyonlu Anlatıma Geç' : 'Oyunlara Geç'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </article>
      </div>
    </main>
  );
}

export type { TopicCategory };
