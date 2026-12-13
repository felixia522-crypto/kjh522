import { useState } from 'react';
import { Archive, ArrowRight, FileDown, FileText, Plus, Trash2, UploadCloud } from 'lucide-react';
import type { PassageAttemptState, ReadingPassage } from '../types';
import { downloadPassageHtmlForm } from '../utils/exportHtmlForm';
import { downloadPassageDocx } from '../utils/exportDocx';

interface PassageLibraryProps {
  passages: ReadingPassage[];
  activePassageId: string;
  attempts: Record<string, PassageAttemptState>;
  archivedCount: number;
  onSelectPassage: (id: string) => void;
  onArchivePassage: (id: string) => void;
  onDeleteCustomPassage: (id: string) => void;
  onOpenComposer: () => void;
  onOpenArchive: () => void;
  onSaveHtmlToDrive: (passage: ReadingPassage) => void;
}

export function PassageLibrary({
  passages,
  activePassageId,
  attempts,
  archivedCount,
  onSelectPassage,
  onArchivePassage,
  onDeleteCustomPassage,
  onOpenComposer,
  onOpenArchive,
  onSaveHtmlToDrive,
}: PassageLibraryProps) {
  const [filter, setFilter] = useState<'all' | 'curated' | 'custom'>('all');

  const filtered = passages.filter((p) => {
    if (filter === 'custom') return Boolean(p.isCustom);
    if (filter === 'curated') return !p.isCustom;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
            Passage Library
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Select a curated reading passage below, or paste your own text to generate a new comprehension test.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70">
            {(
              [
                { id: 'all', label: 'All Passages' },
                { id: 'curated', label: 'Curated' },
                { id: 'custom', label: 'Custom' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenComposer}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Paste Custom Passage
          </button>
        </div>
      </div>

      {/* Passages Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-900">
            {filter === 'custom' ? 'No active custom passages' : 'All passages are archived'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {filter === 'custom'
              ? 'Paste any article, story, or paragraph to build a custom multiple-choice test with instant feedback.'
              : 'Restore passages from your Archive or create a new custom test.'}
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            {archivedCount > 0 && (
              <button
                type="button"
                onClick={onOpenArchive}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                View Archive ({archivedCount})
              </button>
            )}
            <button
              type="button"
              onClick={onOpenComposer}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors cursor-pointer"
            >
              Create New Test
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((passage) => {
            const attempt = attempts[passage.id];
            const answeredCount = attempt
              ? passage.questions.filter((q) => attempt.answers[q.id] !== undefined).length
              : 0;
            const correctCount = attempt
              ? passage.questions.filter(
                  (q) =>
                    attempt.answers[q.id] !== undefined &&
                    attempt.answers[q.id] === q.correctIndex
                ).length
              : 0;
            const isActive = passage.id === activePassageId;

            const difficultyLabel =
              passage.difficulty === 'foundational'
                ? 'Foundational'
                : passage.difficulty === 'analytical'
                  ? 'Analytical'
                  : 'Standard';

            return (
              <div
                key={passage.id}
                className={`bg-white border rounded-xl p-5 flex flex-col justify-between transition-colors ${
                  isActive ? 'border-sky-500 ring-1 ring-sky-500/30' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="font-medium text-sky-700 truncate">
                        {passage.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{difficultyLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{passage.readMinutes} min read</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {passage.questions.length} Qs
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => downloadPassageHtmlForm(passage)}
                        aria-label={`Export ${passage.title} as HTML form`}
                        className="p-1.5 text-slate-400 hover:text-sky-700 rounded-md hover:bg-sky-50 transition-colors cursor-pointer"
                        title="Export HTML Form"
                      >
                        <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          void downloadPassageDocx(passage);
                        }}
                        aria-label={`Export ${passage.title} as Word document`}
                        className="p-1.5 text-slate-400 hover:text-sky-700 rounded-md hover:bg-sky-50 transition-colors cursor-pointer"
                        title="Export .docx"
                      >
                        <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onSaveHtmlToDrive(passage)}
                        aria-label={`Save ${passage.title} HTML form to Google Drive`}
                        className="p-1.5 text-slate-400 hover:text-sky-700 rounded-md hover:bg-sky-50 transition-colors cursor-pointer"
                        title="Save HTML to Google Drive"
                      >
                        <UploadCloud className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onArchivePassage(passage.id)}
                        aria-label={`Archive ${passage.title}`}
                        className="p-1.5 text-slate-400 hover:text-slate-800 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Move to Archive"
                      >
                        <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>

                      {passage.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomPassage(passage.id)}
                          aria-label={`Delete ${passage.title}`}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete custom passage"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  <h2 className="font-display text-xl font-semibold text-slate-900 leading-snug">
                    {passage.title}
                  </h2>

                  <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                    {passage.paragraphs[0]}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="text-xs tabular-nums text-slate-500">
                    {answeredCount === 0 ? (
                      <span>Not started</span>
                    ) : answeredCount === passage.questions.length ? (
                      <span className="font-medium text-emerald-700">
                        Completed · {correctCount}/{passage.questions.length} correct
                      </span>
                    ) : (
                      <span className="font-medium text-sky-700">
                        In progress · {answeredCount}/{passage.questions.length} answered
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPassage(passage.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-slate-900 text-white hover:bg-slate-800'
                        : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                    }`}
                  >
                    {isActive ? 'Continue Reading' : 'Open Passage'}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
