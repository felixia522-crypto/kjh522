import { useEffect, useRef, useState } from 'react';
import { Highlighter, RotateCcw, Sparkles } from 'lucide-react';
import type { ReadingPassage } from '../types';

interface PassageReaderProps {
  passage: ReadingPassage;
  activeEvidence: {
    paragraphIndex: number;
    quote: string;
    questionNumber: number;
    pulseKey: number;
  } | null;
  userHighlights: string[];
  onToggleSentenceHighlight: (sentenceKey: string) => void;
  onClearHighlights: () => void;
}

type FontScale = 'sm' | 'md' | 'lg';

function renderParagraphContent(
  paragraph: string,
  paragraphIndex: number,
  evidenceQuote: string | null,
  highlightMode: boolean,
  userHighlights: string[],
  onToggleSentenceHighlight: (key: string) => void
) {
  // Split into sentences while preserving trailing spacing
  const sentences = paragraph.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) ?? [paragraph];

  // If there is an active evidence quote in this paragraph, highlight it accurately across the paragraph text
  if (evidenceQuote) {
    const lowerPara = paragraph.toLowerCase();
    const lowerQuote = evidenceQuote.toLowerCase();
    const matchIdx = lowerPara.indexOf(lowerQuote);

    if (matchIdx !== -1) {
      const before = paragraph.slice(0, matchIdx);
      const exactMatch = paragraph.slice(matchIdx, matchIdx + evidenceQuote.length);
      const after = paragraph.slice(matchIdx + evidenceQuote.length);

      return (
        <>
          <span>{before}</span>
          <mark className="evidence-highlight-active text-slate-900 font-medium">
            {exactMatch}
          </mark>
          <span>{after}</span>
        </>
      );
    }
  }

  return sentences.map((sentence, sIdx) => {
    const key = `${paragraphIndex}-${sIdx}`;
    const isUserHighlighted = userHighlights.includes(key);

    if (!highlightMode && !isUserHighlighted) {
      return <span key={key}>{sentence}</span>;
    }

    return (
      <span
        key={key}
        onClick={() => {
          if (highlightMode) {
            onToggleSentenceHighlight(key);
          }
        }}
        role={highlightMode ? 'button' : undefined}
        tabIndex={highlightMode ? 0 : undefined}
        onKeyDown={(e) => {
          if (highlightMode && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onToggleSentenceHighlight(key);
          }
        }}
        className={[
          highlightMode ? 'cursor-pointer hover:bg-amber-100/60 transition-colors rounded' : '',
          isUserHighlighted ? 'bg-amber-100/80 text-slate-900 rounded px-0.5' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {sentence}
      </span>
    );
  });
}

export function PassageReader({
  passage,
  activeEvidence,
  userHighlights,
  onToggleSentenceHighlight,
  onClearHighlights,
}: PassageReaderProps) {
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [highlightMode, setHighlightMode] = useState(false);
  const paragraphRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (!activeEvidence) return;
    const el = paragraphRefs.current[activeEvidence.paragraphIndex];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeEvidence]);

  const textSizeClass =
    fontScale === 'sm'
      ? 'text-[15px] leading-[1.7]'
      : fontScale === 'lg'
        ? 'text-[18px] leading-[1.8]'
        : 'text-[16px] leading-[1.75]';

  const difficultyLabel =
    passage.difficulty === 'foundational'
      ? 'Foundational'
      : passage.difficulty === 'analytical'
        ? 'Analytical'
        : 'Standard';

  return (
    <article className="bg-white border border-slate-200 rounded-xl flex flex-col">
      {/* Editorial Header */}
      <div className="px-6 pt-6 pb-5 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
          <span className="font-medium text-sky-700">{passage.category}</span>
          <span aria-hidden="true">·</span>
          <span>{difficultyLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{passage.wordCount} words</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{passage.readMinutes} min read</span>
          {passage.isCustom && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-sky-700 font-medium">
                <Sparkles className="w-3 h-3" aria-hidden="true" />
                Custom Passage
              </span>
            </>
          )}
        </div>

        <h1 className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-slate-900 leading-snug">
          {passage.title}
        </h1>
        <p className="mt-1.5 text-xs text-slate-500">{passage.sourceNote}</p>

        {/* Reader Toolbar */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 mr-1">Text size</span>
            <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200/70">
              {(
                [
                  { id: 'sm', label: 'Compact' },
                  { id: 'md', label: 'Standard' },
                  { id: 'lg', label: 'Large' },
                ] as const
              ).map((size) => (
                <button
                  key={size.id}
                  type="button"
                  onClick={() => setFontScale(size.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600 ${
                    fontScale === size.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {size.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setHighlightMode((prev) => !prev)}
              aria-pressed={highlightMode}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600 ${
                highlightMode
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Highlighter className="w-3.5 h-3.5" aria-hidden="true" />
              {highlightMode ? 'Highlighting On' : 'Highlight Text'}
            </button>

            {userHighlights.length > 0 && (
              <button
                type="button"
                onClick={onClearHighlights}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
                title="Clear your sentence highlights"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Clear ({userHighlights.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Passage Prose */}
      <div className="px-6 py-6 space-y-5">
        {highlightMode && (
          <div className="px-3.5 py-2.5 rounded-lg bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900">
            Click any sentence below to highlight or unhighlight key details while you read.
          </div>
        )}

        {passage.paragraphs.map((paragraph, index) => {
          const isEvidenceParagraph =
            activeEvidence !== null && activeEvidence.paragraphIndex === index;

          return (
            <div
              key={`${passage.id}-p-${index}`}
              ref={(el) => {
                paragraphRefs.current[index] = el;
              }}
              className={`flex items-baseline gap-4 rounded-lg transition-colors duration-200 ${
                isEvidenceParagraph ? 'bg-sky-50/50 p-3 -mx-3 border border-sky-200/70' : ''
              }`}
            >
              {passage.paragraphs.length > 1 && (
                <span
                  aria-label={`Paragraph ${index + 1}`}
                  className="font-mono tabular-nums text-xs text-slate-400 select-none shrink-0 w-5 text-right"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
              )}
              <div className="flex-1 min-w-0">
                {isEvidenceParagraph && activeEvidence && (
                  <div className="mb-1.5 text-[11px] font-medium text-sky-700">
                    Supporting Evidence · Question {activeEvidence.questionNumber}
                  </div>
                )}
                <p className={`${textSizeClass} text-slate-800 max-w-[65ch]`}>
                  {renderParagraphContent(
                    paragraph,
                    index,
                    isEvidenceParagraph && activeEvidence ? activeEvidence.quote : null,
                    highlightMode,
                    userHighlights,
                    onToggleSentenceHighlight
                  )}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}
