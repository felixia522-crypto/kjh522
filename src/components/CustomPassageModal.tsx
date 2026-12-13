import { useState, type FormEvent } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';
import type { DifficultyLevel, ReadingPassage } from '../types';

interface CustomPassageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (passage: ReadingPassage) => void;
}

const SAMPLE_DRAFT = `In 1928, Scottish bacteriologist Alexander Fleming returned from holiday to find a cluttered bench of Petri dishes in his London laboratory, including one Staphylococcus plate dotted with a stray speck of blue-green Penicillium mold surrounded by a clear, bacteria-free halo. Rather than discarding the contaminated culture, Fleming isolated its active filtrate and observed that even diluted broths arrested bacterial growth without harming white blood cells. Although he published his findings in 1929, producing stable clinical quantities proved elusive until Oxford researchers Howard Florey, Ernst Chain, and biochemist Norman Heatley built improvised counter-current extraction vessels a decade later, turning routine surgical infections from frequent death sentences into treatable conditions by 1945.`;

export function CustomPassageModal({
  isOpen,
  onClose,
  onCreated,
}: CustomPassageModalProps) {
  const [title, setTitle] = useState('');
  const [passageText, setPassageText] = useState('');
  const [questionCount, setQuestionCount] = useState<4 | 5 | 6>(5);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('standard');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const trimmed = passageText.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const charCount = trimmed.length;
  const isReady = charCount >= 80 && charCount <= 20000;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isReady || isGenerating) return;

    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/generate-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim() || undefined,
          passage: trimmed,
          questionCount,
          difficulty,
        }),
      });

      const data = (await response.json()) as {
        passage?: ReadingPassage;
        error?: string;
      };

      if (!response.ok || !data.passage) {
        setErrorMessage(
          data.error || 'Could not generate a comprehension test for this passage.'
        );
        return;
      }

      onCreated(data.passage);
      setTitle('');
      setPassageText('');
      setErrorMessage(null);
      onClose();
    } catch {
      setErrorMessage('Network error while connecting to the server. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-passage-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2
              id="custom-passage-modal-title"
              className="font-display text-xl font-semibold text-slate-900"
            >
              Turn Any Passage Into a Test
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Paste an article, essay, or textbook excerpt to generate evidence-linked multiple-choice questions.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            aria-label="Close modal"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div>
            <label
              htmlFor="custom-passage-title"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Passage Title (optional)
            </label>
            <input
              id="custom-passage-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Leave blank to infer an editorial title automatically"
              disabled={isGenerating}
              className="w-full px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="custom-passage-body"
                className="block text-xs font-semibold text-slate-700"
              >
                Reading Passage
              </label>
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => {
                  setTitle('The Discovery and Purification of Penicillin');
                  setPassageText(SAMPLE_DRAFT);
                  setErrorMessage(null);
                }}
                className="text-xs font-medium text-sky-700 hover:text-sky-800 cursor-pointer"
              >
                Insert sample excerpt
              </button>
            </div>
            <textarea
              id="custom-passage-body"
              rows={8}
              value={passageText}
              onChange={(e) => setPassageText(e.target.value)}
              placeholder="Paste or type a paragraph (80+ characters)..."
              disabled={isGenerating}
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 leading-relaxed bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600 resize-y"
            />
            <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
              <span>{wordCount} words</span>
              <span className={charCount > 0 && charCount < 80 ? 'text-amber-700' : ''}>
                {charCount} / 20,000 chars {charCount < 80 ? '(min 80)' : ''}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                Number of Questions
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/70">
                {([4, 5, 6] as const).map((count) => (
                  <button
                    key={count}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => setQuestionCount(count)}
                    className={`py-1.5 text-xs font-mono tabular-nums font-medium rounded-md transition-colors cursor-pointer ${
                      questionCount === count
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {count} Qs
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                Comprehension Depth
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/70">
                {(
                  [
                    { id: 'foundational', label: 'Foundational' },
                    { id: 'standard', label: 'Standard' },
                    { id: 'analytical', label: 'Analytical' },
                  ] as const
                ).map((level) => (
                  <button
                    key={level.id}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => setDifficulty(level.id)}
                    className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer truncate ${
                      difficulty === level.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {level.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-800"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isGenerating}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isReady || isGenerating}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
            >
              {isGenerating && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {isGenerating ? 'Building Questions...' : 'Generate Interactive Test'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
