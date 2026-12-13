import { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import type { ComprehensionQuestion } from '../types';

interface QuestionDeckProps {
  questions: ComprehensionQuestion[];
  totalParagraphs?: number;
  currentIndex: number;
  answers: Record<string, number>;
  onSelectIndex: (index: number) => void;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onLocateEvidence: (question: ComprehensionQuestion, questionNumber: number) => void;
  onOpenSummary: () => void;
  onRetakeTest: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuestionDeck({
  questions,
  totalParagraphs = 1,
  currentIndex,
  answers,
  onSelectIndex,
  onSelectAnswer,
  onLocateEvidence,
  onOpenSummary,
  onRetakeTest,
}: QuestionDeckProps) {
  const question = questions[currentIndex];
  const selectedOption = question ? answers[question.id] : undefined;
  const isAnswered = selectedOption !== undefined;
  const isCorrect = isAnswered && selectedOption === question.correctIndex;

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = questions.filter(
    (q) => answers[q.id] !== undefined && answers[q.id] === q.correctIndex
  ).length;
  const allAnswered = answeredCount === questions.length && questions.length > 0;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (!question) return;

      const keyUpper = e.key.toUpperCase();
      if (!isAnswered) {
        const letterIndex = OPTION_LETTERS.indexOf(keyUpper as (typeof OPTION_LETTERS)[number]);
        const numIndex = ['1', '2', '3', '4'].indexOf(e.key);
        const chosen = letterIndex !== -1 ? letterIndex : numIndex;
        if (chosen >= 0 && chosen < question.options.length) {
          e.preventDefault();
          onSelectAnswer(question.id, chosen);
        }
      } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (currentIndex < questions.length - 1) {
          onSelectIndex(currentIndex + 1);
        } else if (allAnswered) {
          onOpenSummary();
        }
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        e.preventDefault();
        onSelectIndex(currentIndex - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    question,
    isAnswered,
    currentIndex,
    questions.length,
    allAnswered,
    onSelectAnswer,
    onSelectIndex,
    onOpenSummary,
  ]);

  if (!question) {
    return null;
  }

  return (
    <section
      aria-label="Comprehension questions"
      className="bg-white border border-slate-200 rounded-xl flex flex-col"
    >
      {/* Question Navigator & Live Tally */}
      <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap" role="tablist" aria-label="Question progress">
          {questions.map((q, idx) => {
            const ans = answers[q.id];
            const answered = ans !== undefined;
            const correct = answered && ans === q.correctIndex;
            const isCurrent = idx === currentIndex;

            let stateClass =
              'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900';
            if (answered && correct) {
              stateClass = 'bg-emerald-50 border-emerald-300 text-emerald-800';
            } else if (answered && !correct) {
              stateClass = 'bg-red-50 border-red-300 text-red-800';
            }

            return (
              <button
                key={q.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Question ${idx + 1}${
                  answered ? (correct ? ', correct' : ', incorrect') : ', unanswered'
                }`}
                onClick={() => onSelectIndex(idx)}
                className={`h-9 min-w-9 px-2 rounded-lg border text-xs font-mono tabular-nums font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600 ${stateClass} ${
                  isCurrent ? 'ring-2 ring-sky-600 ring-offset-1' : ''
                }`}
              >
                <span>{idx + 1}</span>
                {answered &&
                  (correct ? (
                    <Check className="w-3 h-3 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <X className="w-3 h-3 text-red-700" aria-hidden="true" />
                  ))}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-600 tabular-nums">
          <span>
            <strong className="font-semibold text-slate-900">{correctCount}</strong>
            <span className="text-slate-400"> / </span>
            <span>{answeredCount} answered</span>
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={onRetakeTest}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 rounded px-1.5 py-1"
              title="Reset answers and retake test"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Active Question Content */}
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-3">
          <div className="flex items-center gap-2">
            <span className="font-mono tabular-nums font-medium text-slate-700">
              Question {currentIndex + 1} of {questions.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-sky-700">{question.type}</span>
          </div>
          {allAnswered && (
            <button
              type="button"
              onClick={onOpenSummary}
              className="text-xs font-medium text-sky-700 hover:text-sky-800 underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
            >
              View Score Summary
            </button>
          )}
        </div>

        <h2 className="text-[17px] sm:text-[18px] font-semibold text-slate-900 leading-relaxed mb-5">
          {question.prompt}
        </h2>

        {/* Multiple-Choice Options */}
        <div className="space-y-2.5" role="radiogroup" aria-label={`Options for question ${currentIndex + 1}`}>
          {question.options.map((optionText, optIdx) => {
            const isSelectedOption = selectedOption === optIdx;
            const isRightOption = optIdx === question.correctIndex;

            let containerClass =
              'bg-white border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 text-slate-800';
            let letterClass = 'bg-slate-100 text-slate-600 border-slate-200';
            let statusTag: { label: string; icon: 'check' | 'x'; textClass: string } | null = null;

            if (isAnswered) {
              if (isRightOption) {
                containerClass = 'bg-emerald-50/70 border-emerald-400 text-slate-900';
                letterClass = 'bg-emerald-600 text-white border-emerald-600';
                statusTag = {
                  label: isSelectedOption ? 'Your choice · Correct' : 'Correct answer',
                  icon: 'check',
                  textClass: 'text-emerald-800',
                };
              } else if (isSelectedOption && !isRightOption) {
                containerClass = 'bg-red-50/70 border-red-300 text-slate-900';
                letterClass = 'bg-red-600 text-white border-red-600';
                statusTag = {
                  label: 'Your choice · Incorrect',
                  icon: 'x',
                  textClass: 'text-red-800',
                };
              } else {
                containerClass = 'bg-slate-50/60 border-slate-200/80 text-slate-500';
                letterClass = 'bg-slate-100 text-slate-400 border-slate-200';
              }
            }

            return (
              <button
                key={`${question.id}-opt-${optIdx}`}
                type="button"
                role="radio"
                aria-checked={isSelectedOption}
                disabled={isAnswered}
                onClick={() => onSelectAnswer(question.id, optIdx)}
                className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all duration-150 flex items-start gap-3.5 focus-visible:outline-2 focus-visible:outline-sky-600 ${
                  isAnswered ? 'cursor-default' : 'cursor-pointer'
                } ${containerClass}`}
              >
                <span
                  className={`w-7 h-7 rounded-lg border font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 transition-colors ${letterClass}`}
                >
                  {OPTION_LETTERS[optIdx]}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-[15px] leading-snug">{optionText}</div>
                  {statusTag && (
                    <div
                      className={`mt-1.5 inline-flex items-center gap-1 text-xs font-semibold ${statusTag.textClass}`}
                    >
                      {statusTag.icon === 'check' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{statusTag.label}</span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Instant Feedback Panel */}
        {isAnswered && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-5 rounded-xl border p-4 transition-opacity duration-150 ${
              isCorrect
                ? 'bg-emerald-50/60 border-emerald-200'
                : 'bg-red-50/50 border-red-200'
            }`}
          >
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                {isCorrect ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
                )}
                <span
                  className={`text-sm font-semibold ${
                    isCorrect ? 'text-emerald-900' : 'text-red-900'
                  }`}
                >
                  {isCorrect ? 'Correct — Well reasoned' : 'Incorrect — Review the passage evidence'}
                </span>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                {totalParagraphs > 1
                  ? `Paragraph ${String(question.evidenceParagraphIndex + 1).padStart(2, '0')}`
                  : 'Passage Evidence'}
              </span>
            </div>

            <div className="space-y-2 text-sm text-slate-700 leading-relaxed">
              <p>
                <span className="font-semibold text-slate-900">
                  Option {OPTION_LETTERS[selectedOption]}:
                </span>{' '}
                {question.optionExplanations[selectedOption]}
              </p>

              {!isCorrect && (
                <p className="pt-2 border-t border-slate-200/80">
                  <span className="font-semibold text-emerald-900">
                    Why Option {OPTION_LETTERS[question.correctIndex]} is right:
                  </span>{' '}
                  {question.optionExplanations[question.correctIndex]}
                </p>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onLocateEvidence(question, currentIndex + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-800 bg-white border border-sky-200 hover:bg-sky-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
              >
                <BookOpenCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Locate evidence in passage
              </button>
            </div>
          </div>
        )}

        {/* Footer Navigation */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => onSelectIndex(currentIndex - 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Previous
          </button>

          <span className="hidden sm:inline text-xs text-slate-400">
            {isAnswered ? 'Press Enter for next' : 'Keys A–D to select'}
          </span>

          {currentIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => onSelectIndex(currentIndex + 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
            >
              Next Question
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenSummary}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
            >
              {allAnswered ? 'View Final Summary' : 'Finish & Review'}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
