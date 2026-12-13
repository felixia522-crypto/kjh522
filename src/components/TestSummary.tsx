import { Archive, ArchiveRestore, BookOpenCheck, CheckCircle2, FileDown, FileText, RotateCcw, UploadCloud, XCircle } from 'lucide-react';
import type { ComprehensionQuestion, QuestionType, ReadingPassage } from '../types';
import { downloadPassageHtmlForm } from '../utils/exportHtmlForm';
import { downloadPassageDocx } from '../utils/exportDocx';

interface TestSummaryProps {
  passage: ReadingPassage;
  answers: Record<string, number>;
  isArchived: boolean;
  onLocateEvidence: (question: ComprehensionQuestion, questionNumber: number) => void;
  onJumpToQuestion: (index: number) => void;
  onRetakeTest: () => void;
  onBrowseLibrary: () => void;
  onToggleArchive: () => void;
  onSaveHtmlToDrive: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function TestSummary({
  passage,
  answers,
  isArchived,
  onLocateEvidence,
  onJumpToQuestion,
  onRetakeTest,
  onBrowseLibrary,
  onToggleArchive,
  onSaveHtmlToDrive,
}: TestSummaryProps) {
  const total = passage.questions.length;
  const answered = passage.questions.filter((q) => answers[q.id] !== undefined).length;
  const correct = passage.questions.filter(
    (q) => answers[q.id] !== undefined && answers[q.id] === q.correctIndex
  ).length;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  // Group accuracy by question skill type
  const skillMap = new Map<QuestionType, { total: number; correct: number }>();
  for (const q of passage.questions) {
    const entry = skillMap.get(q.type) ?? { total: 0, correct: 0 };
    entry.total += 1;
    if (answers[q.id] === q.correctIndex) {
      entry.correct += 1;
    }
    skillMap.set(q.type, entry);
  }

  return (
    <section
      aria-label="Test summary"
      className="bg-white border border-slate-200 rounded-xl p-6 space-y-6"
    >
      {/* Score Overview */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-sky-700 mb-1">Comprehension Results</p>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            {correct} of {total} Correct
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {answered < total
              ? `You answered ${answered} of ${total} questions in "${passage.title}".`
              : accuracy >= 80
                ? 'Strong command of both explicit details and implied reasoning in this passage.'
                : accuracy >= 60
                  ? 'Solid foundation. Review the highlighted evidence for any missed items below.'
                  : 'Revisit the flagged paragraphs in the passage pane and try another pass.'}
          </p>
        </div>

        <div className="text-right">
          <div className="font-mono tabular-nums text-3xl font-semibold text-slate-900">
            {accuracy}%
          </div>
          <div className="text-xs text-slate-500">Accuracy</div>
        </div>
      </div>

      {/* Skill Breakdown */}
      <div>
        <h3 className="text-xs font-semibold text-slate-700 mb-3">
          Breakdown by Comprehension Skill
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {Array.from(skillMap.entries()).map(([skill, stats]) => {
            const pct = Math.round((stats.correct / stats.total) * 100);
            return (
              <div
                key={skill}
                className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200/80"
              >
                <div className="text-xs text-slate-600 truncate">{skill}</div>
                <div className="mt-1 flex items-baseline justify-between font-mono tabular-nums">
                  <span className="text-sm font-semibold text-slate-900">
                    {stats.correct}/{stats.total}
                  </span>
                  <span className="text-xs text-slate-500">{pct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Itemized Review */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-slate-700">Question-by-Question Review</h3>
        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
          {passage.questions.map((q, idx) => {
            const userChoice = answers[q.id];
            const isAnswered = userChoice !== undefined;
            const isCorrect = isAnswered && userChoice === q.correctIndex;

            return (
              <div key={q.id} className="p-4 bg-white">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono tabular-nums font-semibold text-slate-700">
                      Q{idx + 1}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="text-slate-500">{q.type}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    {!isAnswered ? (
                      <span className="text-slate-500 font-medium">Unanswered</span>
                    ) : isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-700 font-semibold">
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        Incorrect
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onLocateEvidence(q, idx + 1)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800 cursor-pointer whitespace-nowrap"
                    >
                      <BookOpenCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      Show evidence
                    </button>
                    <button
                      type="button"
                      onClick={() => onJumpToQuestion(idx)}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 cursor-pointer whitespace-nowrap"
                    >
                      Open
                    </button>
                  </div>
                </div>

                <p className="mt-2 text-sm font-medium text-slate-900">{q.prompt}</p>

                <div className="mt-2 text-xs text-slate-600 space-y-1">
                  {isAnswered && !isCorrect && (
                    <div>
                      <span className="font-semibold text-red-800">
                        Your choice ({OPTION_LETTERS[userChoice]}):
                      </span>{' '}
                      {q.options[userChoice]}
                    </div>
                  )}
                  <div>
                    <span className="font-semibold text-emerald-800">
                      Correct ({OPTION_LETTERS[q.correctIndex]}):
                    </span>{' '}
                    {q.options[q.correctIndex]}
                  </div>
                  <p className="text-slate-600 pt-1">
                    {q.optionExplanations[q.correctIndex]}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBrowseLibrary}
            className="px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            Other Passages
          </button>

          <button
            type="button"
            onClick={onToggleArchive}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            {isArchived ? (
              <>
                <ArchiveRestore className="w-4 h-4" aria-hidden="true" />
                Restore Passage
              </>
            ) : (
              <>
                <Archive className="w-4 h-4" aria-hidden="true" />
                Archive Passage
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => downloadPassageHtmlForm(passage)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            <FileDown className="w-4 h-4 text-sky-700" aria-hidden="true" />
            Export HTML Form
          </button>

          <button
            type="button"
            onClick={() => {
              void downloadPassageDocx(passage);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            <FileText className="w-4 h-4 text-sky-700" aria-hidden="true" />
            Export .docx
          </button>

          <button
            type="button"
            onClick={onSaveHtmlToDrive}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-sky-800 bg-sky-50 border border-sky-200 hover:bg-sky-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            <UploadCloud className="w-4 h-4 text-sky-700" aria-hidden="true" />
            Save HTML to Drive
          </button>
        </div>

        <button
          type="button"
          onClick={onRetakeTest}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Retake Test
        </button>
      </div>
    </section>
  );
}
