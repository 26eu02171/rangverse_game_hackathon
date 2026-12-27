import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CHAPTER_ORDER,
  RAINBOW_MAP,
  isChapterUnlocked,
} from '../game/config';
import { STORYBOOK_CHAPTERS } from '../game/storybook';
import type {
  ActivityId,
  DiscoveryId,
  QuizRecord,
  StorybookChapterId,
} from '../game/types';
import { RainbowSwatch } from './Artwork';

interface StorybookModalProps {
  initialChapterId: StorybookChapterId;
  completedActivities: ActivityId[];
  completedChapters: StorybookChapterId[];
  quizRecords?: Partial<Record<DiscoveryId, QuizRecord>>;
  onAnswerQuiz?: (id: DiscoveryId, selectedIndex: number, correct: boolean) => void;
  /** When true, finishing the chapter advances the player directly (next level unlock or grand finale). */
  autoAdvanceMode?: boolean;
  onFinishChapter: (chapterId: StorybookChapterId) => void;
  onClose: () => void;
}

export function StorybookModal({
  initialChapterId,
  completedActivities,
  completedChapters,
  quizRecords = {},
  onAnswerQuiz,
  autoAdvanceMode = false,
  onFinishChapter,
  onClose,
}: StorybookModalProps) {
  const [chapterId, setChapterId] = useState<StorybookChapterId>(initialChapterId);
  const [pageIndex, setPageIndex] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setChapterId(initialChapterId);
    setPageIndex(0);
    setImgError(false);
  }, [initialChapterId]);

  useEffect(() => {
    setImgError(false);
  }, [chapterId, pageIndex]);

  const chapter = STORYBOOK_CHAPTERS[chapterId];
  const colourMeta = RAINBOW_MAP[chapter.colourId];
  const totalPages = chapter.pages.length;
  const page = chapter.pages[pageIndex];
  const isFirstPage = pageIndex === 0;
  const isLastPage = pageIndex === totalPages - 1;
  const isAlreadyRead = completedChapters.includes(chapterId);

  const handleSelectChapter = (nextId: StorybookChapterId) => {
    if (!isChapterUnlocked(nextId, completedActivities)) return;
    setChapterId(nextId);
    setPageIndex(0);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && !isLastPage) {
        setPageIndex((p) => Math.min(totalPages - 1, p + 1));
      } else if (e.key === 'ArrowLeft' && !isFirstPage) {
        setPageIndex((p) => Math.max(0, p - 1));
      } else if (e.key === 'Escape' && !autoAdvanceMode) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFirstPage, isLastPage, totalPages, autoAdvanceMode, onClose]);

  const continueLabel =
    chapterId === 7
      ? isAlreadyRead
        ? 'Revisit Rainbow Celebration'
        : 'Continue to Rainbow Celebration!'
      : isAlreadyRead
        ? `Done Reading · Return to Map`
        : `Continue · Unlock Level ${chapterId + 1}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181122]/75 p-2.5 sm:p-5 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Holi Storybook Chapter ${chapter.id}: ${chapter.title}`}
    >
      <div
        className="relative w-full max-w-5xl rounded-[1.75rem] border-[4px] border-[#1e1826] shadow-[0_28px_70px_rgba(0,0,0,0.55)] overflow-hidden my-auto animate-pop-in"
        style={{
          background: `linear-gradient(180deg, #fffdf8 0%, #fff5e3 100%)`,
        }}
      >
        {/* Decorative top rainbow ribbon */}
        <div
          className="h-2.5 w-full"
          style={{
            background: `linear-gradient(90deg, ${colourMeta.hex} 0%, ${colourMeta.darkHex} 100%)`,
          }}
        />

        {/* Storybook Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b-2 border-[#d9c3a3] bg-[#fff8ec]/95 px-4 sm:px-6 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-10 h-10 rounded-xl border-2 border-[#1e1826] flex items-center justify-center text-white shrink-0"
              style={{ backgroundColor: colourMeta.hex }}
            >
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#7a5c3a]">
                {chapter.contextTag} · {colourMeta.name} Reward
              </div>
              <h2 className="font-display text-lg sm:text-2xl font-bold text-[#1e1826] leading-tight truncate">
                Chapter {chapter.id}: {chapter.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#c9b08c] bg-white/90 px-3 py-1 text-xs font-extrabold text-[#5c4328] tabular-nums">
              Page {pageIndex + 1} of {totalPages}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="storybook-btn inline-flex items-center gap-1 rounded-xl border-2 border-[#1e1826] bg-white px-3 py-1.5 text-xs font-extrabold text-[#1e1826] cursor-pointer"
              aria-label="Return to Festival Map"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">Return to Map</span>
            </button>
          </div>
        </div>

        {/* Compact Chapter Selector Shelf (revisit completed chapters, locked stay locked) */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#e5d2b5] bg-[#f8eedb] px-4 sm:px-6 py-2">
          {CHAPTER_ORDER.map((id) => {
            const ch = STORYBOOK_CHAPTERS[id];
            const cm = RAINBOW_MAP[ch.colourId];
            const unlocked = isChapterUnlocked(id, completedActivities);
            const read = completedChapters.includes(id);
            const active = id === chapterId;
            return (
              <button
                key={id}
                type="button"
                disabled={!unlocked}
                onClick={() => handleSelectChapter(id)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-extrabold transition ${
                  active
                    ? 'border-[#1e1826] text-white shadow-sm cursor-default'
                    : unlocked
                      ? 'border-[#1e1826]/30 bg-white text-[#1e1826] hover:border-[#1e1826] cursor-pointer'
                      : 'border-[#1e1826]/15 bg-[#e5dccc] text-[#7c7468] cursor-not-allowed opacity-75'
                }`}
                style={active ? { backgroundColor: cm.hex } : undefined}
                title={unlocked ? `Chapter ${id}: ${ch.title}` : `Complete Level ${id} to unlock Chapter ${id}`}
              >
                {read ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : unlocked ? (
                  <BookOpen className="w-3.5 h-3.5" />
                ) : (
                  <Lock className="w-3 h-3" />
                )}
                <span>Ch. {id}</span>
              </button>
            );
          })}
        </div>

        {/* Open Two-Page Illustrated Book Spread */}
        <div className="relative grid grid-cols-1 lg:grid-cols-2 min-h-[380px] sm:min-h-[430px]">
          {/* Subtle central book spine shadow on desktop */}
          <div
            className="hidden lg:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 z-10"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(120,86,44,0.14) 50%, transparent 100%)',
            }}
            aria-hidden="true"
          />

          {/* LEFT PAGE: Ornamental Illustrated Artwork */}
          <div className="p-4 sm:p-6 flex flex-col justify-center bg-[#fcf3e1]/65 border-b lg:border-b-0 lg:border-r border-[#e3cfa9]">
            <div
              className="relative rounded-2xl border-[3px] p-1.5 bg-white shadow-[0_10px_24px_rgba(68,46,20,0.16)]"
              style={{ borderColor: colourMeta.darkHex }}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#2a2230]">
                {!imgError ? (
                  <img
                    src={page.image}
                    alt={page.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="flex h-full w-full flex-col items-center justify-center p-6 text-center"
                    style={{
                      background: `linear-gradient(135deg, ${colourMeta.lightHex} 0%, #fffaf4 100%)`,
                    }}
                  >
                    <BookOpen className="w-10 h-10 mb-2" style={{ color: colourMeta.darkHex }} />
                    <div className="font-display text-lg font-bold text-[#1e1826]">
                      {page.heading}
                    </div>
                    {page.imageCredit && (
                      <a
                        href={page.imageCredit.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 text-xs font-extrabold underline"
                        style={{ color: colourMeta.darkHex }}
                      >
                        View photograph on {page.imageCredit.sourceName}
                      </a>
                    )}
                  </div>
                )}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, transparent 62%, rgba(28,18,12,0.42) 100%)',
                  }}
                />
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full border-2 border-[#1e1826] bg-[#fffaf4]/92 px-2.5 py-0.5 text-[11px] font-extrabold text-[#1e1826] shadow-sm">
                  <RainbowSwatch colourId={chapter.colourId} unlocked size="sm" />
                  <span>Chapter {chapter.id}</span>
                </div>
              </div>
              <p className="px-2 pt-2.5 pb-1 text-center text-xs font-bold italic text-[#5c4328]">
                {page.imageCaption}
              </p>
              {page.imageCredit && (
                <p className="px-2 pb-1 text-center text-[10.5px] font-semibold text-[#7a6144]">
                  Photo: {page.imageCredit.photographer} ·{' '}
                  <a
                    href={page.imageCredit.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-[#1e1826]"
                  >
                    {page.imageCredit.sourceName}
                  </a>{' '}
                  ({page.imageCredit.licenseLabel})
                </p>
              )}
            </div>
          </div>

          {/* RIGHT PAGE: Warm Storytelling Prose & Cultural Fact */}
          <div className="p-5 sm:p-7 flex flex-col justify-between bg-[#fffbf2]">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className="text-[11px] font-extrabold uppercase tracking-[0.14em]"
                  style={{ color: colourMeta.darkHex }}
                >
                  {chapter.subtitle}
                </span>
                <span className="sm:hidden text-[11px] font-extrabold text-[#7a5c3a] tabular-nums">
                  {pageIndex + 1}/{totalPages}
                </span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#1e1826] leading-snug">
                {page.heading}
              </h3>

              <div
                className="mt-2.5 h-1 w-16 rounded-full"
                style={{ backgroundColor: colourMeta.hex }}
              />

              <div className="mt-4 space-y-3 text-sm sm:text-[15px] leading-relaxed font-medium text-[#2d241c]">
                {page.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {/* Optional Regional Spotlights (Chapter 6) */}
              {page.spotlights && page.spotlights.length > 0 && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {page.spotlights.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-xl border-2 border-[#d9c3a3] bg-white p-3 shadow-sm"
                    >
                      <div className="text-xs font-extrabold text-[#1e1826]">
                        {item.title}
                      </div>
                      <div
                        className="text-[10.5px] font-extrabold uppercase tracking-wide mt-0.5"
                        style={{ color: colourMeta.darkHex }}
                      >
                        {item.region}
                      </div>
                      <p className="mt-1 text-xs font-medium text-[#4a3b2c] leading-snug">
                        {item.summary}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Highlighted Cultural Fact / Note */}
              <div
                className="mt-4 rounded-2xl border-2 p-3.5"
                style={{
                  backgroundColor: colourMeta.lightHex,
                  borderColor: colourMeta.hex,
                }}
              >
                <div
                  className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider"
                  style={{ color: colourMeta.darkHex }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {page.highlightLabel}
                </div>
                <p className="mt-1 text-xs sm:text-sm font-semibold text-[#1e1826] leading-snug">
                  {page.highlightText}
                </p>
              </div>

              {/* Concluding Quote Banner (Chapter 7 final page) */}
              {page.closingQuote && (
                <blockquote
                  className="mt-4 rounded-2xl border-[3px] border-[#1e1826] p-4 text-center font-display text-base sm:text-lg font-bold text-white shadow-md"
                  style={{
                    background:
                      'linear-gradient(90deg, #e53935, #fb8c00, #2e9e5b, #1e88e5, #8e24aa)',
                  }}
                >
                  “{page.closingQuote}”
                </blockquote>
              )}

              {/* Integrated Cultural Quick Check Quiz (Chapter 6 regional discoveries) */}
              {page.quiz && page.discoveryId && onAnswerQuiz && (() => {
                const quizId = page.discoveryId;
                const quiz = page.quiz;
                const record = quizRecords[quizId];
                return (
                  <div className="mt-4 rounded-2xl border-2 border-[#d9c3a3] bg-white p-3.5 shadow-sm">
                    <div className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#7a5c3a]">
                      Quick Cultural Check
                    </div>
                    <p className="mt-1 text-xs sm:text-sm font-extrabold text-[#1e1826]">
                      {quiz.question}
                    </p>
                    <div className="mt-2.5 flex flex-col gap-1.5">
                      {quiz.options.map((opt, idx) => {
                        const isSelected = record?.selectedIndex === idx;
                        const isRight = idx === quiz.correctIndex;
                        let btnStyle =
                          'border-[#d9c3a3] bg-[#fffaf4] text-[#1e1826] hover:border-[#1e1826] cursor-pointer';
                        if (record) {
                          if (isRight) {
                            btnStyle = 'border-[#1b6b3b] bg-[#d5f2df] text-[#124d29] cursor-default';
                          } else if (isSelected) {
                            btnStyle = 'border-[#a31c19] bg-[#ffdad8] text-[#7d1513] cursor-default';
                          } else {
                            btnStyle = 'border-[#e5dccb] bg-[#f7f3ec] text-[#7c7468] cursor-default';
                          }
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={Boolean(record)}
                            onClick={() => onAnswerQuiz(quizId, idx, idx === quiz.correctIndex)}
                            className={`rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold transition ${btnStyle}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {record && (
                      <p className="mt-2 text-[11.5px] font-semibold text-[#4a3b2c]">
                        {record.correct ? 'Correct! ' : 'Good try! '}
                        {quiz.explanation}
                      </p>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Bottom Page Navigation Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#d9c3a3] bg-[#fff8ec] px-4 sm:px-6 py-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isFirstPage}
              onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
              className="storybook-btn inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1e1826] bg-white px-4 py-2 text-xs sm:text-sm font-extrabold text-[#1e1826] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
          </div>

          {/* Page Indicator Dots */}
          <div className="flex items-center gap-2" aria-label="Storybook pages">
            {chapter.pages.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPageIndex(idx)}
                aria-label={`Go to page ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  idx === pageIndex ? 'w-7' : 'w-2.5 bg-[#cbb493] hover:bg-[#a68960]'
                }`}
                style={idx === pageIndex ? { backgroundColor: colourMeta.hex } : undefined}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {!isLastPage ? (
              <button
                type="button"
                onClick={() => setPageIndex((p) => Math.min(totalPages - 1, p + 1))}
                className="storybook-btn inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1e1826] px-5 py-2 text-xs sm:text-sm font-extrabold text-white cursor-pointer"
                style={{ backgroundColor: colourMeta.hex }}
              >
                <span>Next Page</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onFinishChapter(chapterId)}
                className="storybook-btn inline-flex items-center gap-1.5 rounded-xl border-[2.5px] border-[#1e1826] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white cursor-pointer"
                style={
                  chapterId === 7
                    ? {
                        background:
                          'linear-gradient(90deg, #e53935, #fb8c00, #2e9e5b, #1e88e5, #8e24aa)',
                      }
                    : { backgroundColor: colourMeta.hex }
                }
              >
                <Sparkles className="w-4 h-4" />
                <span>{continueLabel}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
