import { useState } from 'react';
import {
  ArchiveRestore,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Download,
  FileDown,
  FileText,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import type {
  ArchivedAttempt,
  PassageAttemptState,
  ReadingPassage,
} from '../types';
import { downloadPassageHtmlForm } from '../utils/exportHtmlForm';
import { downloadPassageDocx } from '../utils/exportDocx';

interface ArchiveViewProps {
  archivedPassages: ReadingPassage[];
  archivedAttempts: ArchivedAttempt[];
  allPassages: ReadingPassage[];
  attempts: Record<string, PassageAttemptState>;
  onRestorePassage: (id: string) => void;
  onOpenPassage: (id: string) => void;
  onDeleteAttempt: (attemptId: string) => void;
  onExportArchive: () => void;
  onBrowsePassages: () => void;
  onSaveHtmlToDrive: (passage: ReadingPassage) => void;
}

function formatDate(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return '';
  }
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function ArchiveView({
  archivedPassages,
  archivedAttempts,
  allPassages,
  attempts,
  onRestorePassage,
  onOpenPassage,
  onDeleteAttempt,
  onExportArchive,
  onBrowsePassages,
  onSaveHtmlToDrive,
}: ArchiveViewProps) {
  const [tab, setTab] = useState<'passages' | 'history'>('history');
  const [expandedAttemptId, setExpandedAttemptId] = useState<string | null>(null);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
            Archive
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review past completed tests, restore archived passages, or export your study archive.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70">
            <button
              type="button"
              onClick={() => setTab('history')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'history'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Test History ({archivedAttempts.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('passages')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'passages'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Archived Passages ({archivedPassages.length})
            </button>
          </div>

          <button
            type="button"
            onClick={onExportArchive}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export Archive
          </button>
        </div>
      </div>

      {/* Tab 1: Completed Test History */}
      {tab === 'history' && (
        <>
          {archivedAttempts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <p className="text-sm font-medium text-slate-900">
                No archived test attempts yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Complete a comprehension test or save an attempt from the review screen to record it here.
              </p>
              <button
                type="button"
                onClick={onBrowsePassages}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors cursor-pointer"
              >
                Browse Passages
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {archivedAttempts.map((entry) => {
                const passage = allPassages.find((p) => p.id === entry.passageId);
                const isExpanded = expandedAttemptId === entry.id;

                return (
                  <div
                    key={entry.id}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                  >
                    <div className="p-5 flex flex-wrap items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                          <span className="font-medium text-sky-700">
                            {entry.passageCategory}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatDate(entry.archivedAt)}</span>
                        </div>
                        <h2 className="font-display text-lg font-semibold text-slate-900 truncate">
                          {entry.passageTitle}
                        </h2>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right font-mono tabular-nums">
                          <div className="text-sm font-semibold text-slate-900">
                            {entry.correctCount}/{entry.totalQuestions}
                          </div>
                          <div className="text-xs text-slate-500">{entry.accuracy}%</div>
                        </div>

                        <div className="flex items-center gap-2">
                          {passage && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedAttemptId(isExpanded ? null : entry.id)
                              }
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                            >
                              {isExpanded ? 'Hide Details' : 'Details'}
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </button>
                          )}

                          {passage && (
                            <button
                              type="button"
                              onClick={() => onOpenPassage(passage.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Open
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onDeleteAttempt(entry.id)}
                            aria-label={`Remove ${entry.passageTitle} from archive history`}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                            title="Delete attempt record"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {isExpanded && passage && (
                      <div className="px-5 pb-5 pt-3 border-t border-slate-100 bg-slate-50/50 space-y-2.5">
                        {passage.questions.map((q, idx) => {
                          const chosen = entry.answers[q.id];
                          const isCorrect = chosen === q.correctIndex;
                          return (
                            <div
                              key={q.id}
                              className="p-3 rounded-lg bg-white border border-slate-200 text-xs space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono font-semibold text-slate-700">
                                  Q{idx + 1} · {q.type}
                                </span>
                                <span
                                  className={
                                    chosen === undefined
                                      ? 'text-slate-500 font-medium'
                                      : isCorrect
                                        ? 'text-emerald-700 font-semibold'
                                        : 'text-red-700 font-semibold'
                                  }
                                >
                                  {chosen === undefined
                                    ? 'Unanswered'
                                    : isCorrect
                                      ? `Correct (${OPTION_LETTERS[chosen]})`
                                      : `Selected ${OPTION_LETTERS[chosen]} · Correct ${OPTION_LETTERS[q.correctIndex]}`}
                                </span>
                              </div>
                              <p className="text-slate-900 font-medium">{q.prompt}</p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Tab 2: Archived Passages */}
      {tab === 'passages' && (
        <>
          {archivedPassages.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <p className="text-sm font-medium text-slate-900">
                No archived passages
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Archive finished passages from the Passages library or Summary screen to keep your active workspace focused.
              </p>
              <button
                type="button"
                onClick={onBrowsePassages}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors cursor-pointer"
              >
                Browse Active Passages
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {archivedPassages.map((passage) => {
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

                return (
                  <div
                    key={passage.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                        <span className="font-medium text-sky-700">
                          {passage.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {passage.questions.length} Qs
                        </span>
                        {answeredCount > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums text-slate-700 font-medium">
                              {correctCount}/{passage.questions.length} correct
                            </span>
                          </>
                        )}
                      </div>

                      <h2 className="font-display text-xl font-semibold text-slate-900 leading-snug">
                        {passage.title}
                      </h2>
                      <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {passage.paragraphs[0]}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onRestorePassage(passage.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <ArchiveRestore className="w-3.5 h-3.5" aria-hidden="true" />
                          Restore
                        </button>

                        <button
                          type="button"
                          onClick={() => downloadPassageHtmlForm(passage)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <FileDown className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                          Export HTML
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            void downloadPassageDocx(passage);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                          Export .docx
                        </button>

                        <button
                          type="button"
                          onClick={() => onSaveHtmlToDrive(passage)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-800 bg-sky-50 border border-sky-200 hover:bg-sky-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <UploadCloud className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                          Save to Drive
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenPassage(passage.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Open Passage
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
