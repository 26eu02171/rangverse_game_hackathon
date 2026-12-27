import { useState } from 'react';
import { CheckCircle2, ExternalLink, ImageOff, Sparkles, X } from 'lucide-react';
import {
  DISCOVERIES,
  DISCOVERY_ORDER,
  QUIZ_BONUS_SCORE,
} from '../game/config';
import type { DiscoveryId, QuizRecord } from '../game/types';

interface DiscoveryModalProps {
  initialId: DiscoveryId;
  discoveredCards: DiscoveryId[];
  quizRecords: Partial<Record<DiscoveryId, QuizRecord>>;
  onMarkDiscovered: (id: DiscoveryId) => void;
  onAnswerQuiz: (id: DiscoveryId, selectedIndex: number, correct: boolean) => void;
  onClose: () => void;
}

export function DiscoveryModal({
  initialId,
  discoveredCards,
  quizRecords,
  onMarkDiscovered,
  onAnswerQuiz,
  onClose,
}: DiscoveryModalProps) {
  const [activeId, setActiveId] = useState<DiscoveryId>(initialId);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const card = DISCOVERIES[activeId];
  const record = quizRecords[activeId];
  const photoFailed = Boolean(failedImages[activeId]);

  const handleSelectTab = (id: DiscoveryId) => {
    setActiveId(id);
    onMarkDiscovered(id);
  };

  const handleAnswer = (idx: number) => {
    if (record) return;
    const isCorrect = idx === card.quiz.correctIndex;
    onAnswerQuiz(activeId, idx, isCorrect);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-5 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="discovery-modal-title"
    >
      <div className="relative flex flex-col w-full max-w-3xl max-h-[92vh] rounded-3xl border-[4px] border-[#1e1826] bg-[#fffaf4] overflow-hidden storybook-shadow animate-pop-in">
        {/* Header & Close */}
        <div
          className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b-[3px] border-[#1e1826] text-white"
          style={{ backgroundColor: card.accentHex }}
        >
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] opacity-90">
              Holi Discovery Pavilion
            </div>
            <h2 id="discovery-modal-title" className="font-display text-xl sm:text-2xl font-bold leading-tight">
              {card.festivalName} — {card.location}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border-2 border-white/60 bg-black/15 p-2 text-white hover:bg-black/25 cursor-pointer"
            aria-label="Close Holi Discovery"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Discovery Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto border-b-2 border-[#1e1826]/15 bg-white px-4 py-2.5">
          {DISCOVERY_ORDER.map((id) => {
            const meta = DISCOVERIES[id];
            const active = id === activeId;
            const quizDone = Boolean(quizRecords[id]);
            const seen = discoveredCards.includes(id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectTab(id)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                  active
                    ? 'border-[#1e1826] text-white'
                    : 'border-[#1e1826]/20 bg-[#f6f3f7] text-[#1e1826] hover:bg-black/5'
                }`}
                style={active ? { backgroundColor: meta.accentHex } : undefined}
              >
                <span>{meta.festivalName}</span>
                {quizDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                {!quizDone && seen && (
                  <span className="h-2 w-2 rounded-full bg-current opacity-60" />
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* Authentic Festival Photograph + Attribution */}
          <figure className="rounded-2xl border-[3px] border-[#1e1826] bg-white overflow-hidden">
            <div className="relative aspect-[16/10] w-full bg-[#e9e5ee]">
              {photoFailed ? (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#564c64]">
                  <ImageOff className="w-10 h-10 mb-2 opacity-60" />
                  <p className="text-sm font-bold text-[#1e1826]">
                    Photo unavailable offline
                  </p>
                  <p className="mt-1 text-xs font-semibold">
                    {card.photo.caption}
                  </p>
                  <a
                    href={card.photo.fallbackSearchUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold underline text-[#125699]"
                  >
                    Browse photos on Wikimedia Commons
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : (
                <img
                  src={card.photo.imageUrl}
                  alt={card.photo.alt}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [activeId]: true }))
                  }
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <figcaption className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 text-[11px] font-semibold text-[#564c64] bg-[#faf7f2] border-t border-[#1e1826]/10">
              <span>{card.photo.caption}</span>
              <span>
                Photo: <strong>{card.photo.photographer}</strong> ·{' '}
                <a
                  href={card.photo.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:text-[#1e1826]"
                >
                  {card.photo.sourceName}
                </a>{' '}
                ·{' '}
                <a
                  href={card.photo.licenseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:text-[#1e1826]"
                >
                  {card.photo.licenseLabel}
                </a>
              </span>
            </figcaption>
          </figure>

          {/* Cultural Background & Fact */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-2xl border-2 border-[#1e1826]/15 bg-white p-4">
              <h3 className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#564c64]">
                Cultural Background
              </h3>
              <p className="mt-1.5 text-sm font-semibold leading-relaxed text-[#1e1826]">
                {card.culturalBackground}
              </p>
            </div>
            <div
              className="rounded-2xl border-2 border-[#1e1826]/15 p-4"
              style={{ backgroundColor: card.softHex }}
            >
              <h3
                className="text-xs font-extrabold uppercase tracking-[0.12em]"
                style={{ color: card.darkHex }}
              >
                Interesting Fact
              </h3>
              <p className="mt-1.5 text-sm font-semibold leading-relaxed text-[#1e1826]">
                {card.interestingFact}
              </p>
            </div>
          </div>

          {/* Explicit Fictional Gameplay Disclaimer */}
          <p className="rounded-xl border border-[#1e1826]/15 bg-[#f2eef4] px-3.5 py-2 text-xs font-semibold text-[#564c64]">
            {card.disclaimer}
          </p>

          {/* Cultural Bonus Quiz (+40 Rang Points) */}
          <div className="rounded-2xl border-[3px] border-[#1e1826] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.12em] text-[#1e1826]">
                <Sparkles className="w-4 h-4" style={{ color: card.accentHex }} />
                Bonus Quiz
              </span>
              <span className="rounded-full bg-[#fff3c4] border border-[#1e1826]/20 px-2.5 py-0.5 text-[11px] font-extrabold text-[#9c6e00]">
                +{QUIZ_BONUS_SCORE} Rang Points
              </span>
            </div>

            <p className="text-sm sm:text-base font-extrabold text-[#1e1826]">
              {card.quiz.question}
            </p>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
              {card.quiz.options.map((option, idx) => {
                const chosen = record?.selectedIndex === idx;
                const isRightOption = idx === card.quiz.correctIndex;
                let bg = '#ffffff';
                let border = '#1e1826';
                let text = '#1e1826';

                if (record) {
                  if (isRightOption) {
                    bg = '#d5f2df';
                    border = '#1b6b3b';
                    text = '#144d2b';
                  } else if (chosen) {
                    bg = '#ffe6e6';
                    border = '#a31c19';
                    text = '#7d1613';
                  } else {
                    bg = '#f4f2f6';
                    border = '#b5b0bd';
                    text = '#6d6776';
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={Boolean(record)}
                    onClick={() => handleAnswer(idx)}
                    className="storybook-btn rounded-xl border-2 px-3 py-2.5 text-xs sm:text-sm font-extrabold text-left cursor-pointer disabled:cursor-default disabled:transform-none disabled:shadow-none"
                    style={{ backgroundColor: bg, borderColor: border, color: text }}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {record && (
              <p
                className="mt-3 text-xs sm:text-sm font-bold"
                style={{ color: record.correct ? '#1b6b3b' : '#564c64' }}
              >
                {record.correct
                  ? `Correct! +${QUIZ_BONUS_SCORE} bonus score! ${card.quiz.explanation}`
                  : `Good try! ${card.quiz.explanation}`}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
