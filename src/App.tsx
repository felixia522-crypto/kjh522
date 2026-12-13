import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { BookOpen, Check, ChevronDown, FileDown, FileText, Link2, UploadCloud } from 'lucide-react';
import { CURATED_PASSAGES } from './data/passages';
import { PassageReader } from './components/PassageReader';
import { QuestionDeck } from './components/QuestionDeck';
import { TestSummary } from './components/TestSummary';
import { PassageLibrary } from './components/PassageLibrary';
import { ArchiveView } from './components/ArchiveView';
import { CustomPassageModal } from './components/CustomPassageModal';
import { DriveExportModal } from './components/DriveExportModal';
import { downloadPassageHtmlForm } from './utils/exportHtmlForm';
import { downloadPassageDocx } from './utils/exportDocx';
import { buildShareableTestUrl, parseSharedPassageFromLocation } from './utils/shareUrl';
import { googleSignIn, initAuth, logout } from './services/googleAuth';
import type {
  ArchivedAttempt,
  ComprehensionQuestion,
  PassageAttemptState,
  ReadingPassage,
} from './types';

type ActiveView = 'workspace' | 'library' | 'archive' | 'review' | 'guide';

const STORAGE_KEYS = {
  customPassages: 'folioread.customPassages.v1',
  attempts: 'folioread.attempts.v1',
  highlights: 'folioread.highlights.v1',
  activePassageId: 'folioread.activePassageId.v1',
  archivedPassageIds: 'folioread.archivedPassageIds.v1',
  archivedAttempts: 'folioread.archivedAttempts.v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const initialShared = useMemo(
    () => parseSharedPassageFromLocation(CURATED_PASSAGES),
    []
  );

  const [customPassages, setCustomPassages] = useState<ReadingPassage[]>(() => {
    const stored = readStorage<ReadingPassage[]>(STORAGE_KEYS.customPassages, []);
    if (
      initialShared.sharedCustomPassage &&
      !stored.some((p) => p.id === initialShared.sharedCustomPassage?.id)
    ) {
      return [initialShared.sharedCustomPassage, ...stored];
    }
    return stored;
  });
  const [attempts, setAttempts] = useState<Record<string, PassageAttemptState>>(() =>
    readStorage<Record<string, PassageAttemptState>>(STORAGE_KEYS.attempts, {})
  );
  const [highlightsByPassage, setHighlightsByPassage] = useState<Record<string, string[]>>(() =>
    readStorage<Record<string, string[]>>(STORAGE_KEYS.highlights, {})
  );
  const [activePassageId, setActivePassageId] = useState<string>(() => {
    if (initialShared.curatedId) return initialShared.curatedId;
    if (initialShared.sharedCustomPassage) return initialShared.sharedCustomPassage.id;
    return readStorage<string>(STORAGE_KEYS.activePassageId, CURATED_PASSAGES[0].id);
  });
  const [copiedTestUrl, setCopiedTestUrl] = useState(false);
  const [archivedPassageIds, setArchivedPassageIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.archivedPassageIds, [])
  );
  const [archivedAttempts, setArchivedAttempts] = useState<ArchivedAttempt[]>(() =>
    readStorage<ArchivedAttempt[]>(STORAGE_KEYS.archivedAttempts, [])
  );

  const [activeView, setActiveView] = useState<ActiveView>('workspace');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [activeEvidence, setActiveEvidence] = useState<{
    paragraphIndex: number;
    quote: string;
    questionNumber: number;
    pulseKey: number;
  } | null>(null);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [driveModalPassage, setDriveModalPassage] = useState<ReadingPassage | null>(null);
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [driveAccessToken, setDriveAccessToken] = useState<string | null>(null);
  const [isGoogleLoggingIn, setIsGoogleLoggingIn] = useState(false);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setDriveAccessToken(token);
      },
      () => {
        setGoogleUser(null);
        setDriveAccessToken(null);
      }
    );
    return unsubscribe;
  }, []);

  async function handleGoogleSignIn() {
    setIsGoogleLoggingIn(true);
    try {
      const result = await googleSignIn();
      setGoogleUser(result.user);
      setDriveAccessToken(result.accessToken);
      return result;
    } finally {
      setIsGoogleLoggingIn(false);
    }
  }

  async function handleGoogleLogout() {
    await logout();
    setGoogleUser(null);
    setDriveAccessToken(null);
  }

  const allPassages = useMemo(
    () => [...customPassages, ...CURATED_PASSAGES],
    [customPassages]
  );

  const activeLibraryPassages = useMemo(
    () => allPassages.filter((p) => !archivedPassageIds.includes(p.id)),
    [allPassages, archivedPassageIds]
  );

  const archivedPassages = useMemo(
    () => allPassages.filter((p) => archivedPassageIds.includes(p.id)),
    [allPassages, archivedPassageIds]
  );

  const activePassage = useMemo(
    () => allPassages.find((p) => p.id === activePassageId) ?? CURATED_PASSAGES[0],
    [allPassages, activePassageId]
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.customPassages, JSON.stringify(customPassages));
    } catch {
      // Ignore quota errors
    }
  }, [customPassages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.attempts, JSON.stringify(attempts));
    } catch {
      // Ignore quota errors
    }
  }, [attempts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.highlights, JSON.stringify(highlightsByPassage));
    } catch {
      // Ignore quota errors
    }
  }, [highlightsByPassage]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activePassageId, JSON.stringify(activePassage.id));
    } catch {
      // Ignore quota errors
    }
  }, [activePassage.id]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.archivedPassageIds,
        JSON.stringify(archivedPassageIds)
      );
    } catch {
      // Ignore quota errors
    }
  }, [archivedPassageIds]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.archivedAttempts,
        JSON.stringify(archivedAttempts)
      );
    } catch {
      // Ignore quota errors
    }
  }, [archivedAttempts]);

  const currentAnswers = attempts[activePassage.id]?.answers ?? {};
  const currentHighlights = highlightsByPassage[activePassage.id] ?? [];

  function handleSelectPassage(id: string) {
    setActivePassageId(id);
    setCurrentQuestionIndex(0);
    setActiveEvidence(null);
    setActiveView('workspace');
  }

  function handleSelectQuestionIndex(index: number) {
    setCurrentQuestionIndex(index);
    const targetQ = activePassage.questions[index];
    const alreadyAnswered = targetQ && currentAnswers[targetQ.id] !== undefined;
    if (alreadyAnswered && targetQ) {
      setActiveEvidence({
        paragraphIndex: targetQ.evidenceParagraphIndex,
        quote: targetQ.evidenceQuote,
        questionNumber: index + 1,
        pulseKey: Date.now(),
      });
    } else {
      setActiveEvidence(null);
    }
  }

  function handleSelectAnswer(questionId: string, optionIndex: number) {
    const questionIndex = activePassage.questions.findIndex((q) => q.id === questionId);
    const questionObj = activePassage.questions[questionIndex];
    const existingAnswers = attempts[activePassage.id]?.answers ?? {};
    const nextAnswers = { ...existingAnswers, [questionId]: optionIndex };
    const isComplete =
      Object.keys(nextAnswers).length === activePassage.questions.length;
    const wasAlreadyComplete =
      Object.keys(existingAnswers).length === activePassage.questions.length;

    setAttempts((prev) => ({
      ...prev,
      [activePassage.id]: {
        answers: nextAnswers,
        completedAt: isComplete ? Date.now() : prev[activePassage.id]?.completedAt,
      },
    }));

    if (isComplete && !wasAlreadyComplete) {
      const totalQuestions = activePassage.questions.length;
      const correctCount = activePassage.questions.filter(
        (q) => nextAnswers[q.id] === q.correctIndex
      ).length;
      const accuracy =
        totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

      setArchivedAttempts((prev) => [
        {
          id: `attempt-${activePassage.id}-${Date.now()}`,
          passageId: activePassage.id,
          passageTitle: activePassage.title,
          passageCategory: activePassage.category,
          totalQuestions,
          correctCount,
          accuracy,
          answers: nextAnswers,
          archivedAt: Date.now(),
        },
        ...prev,
      ]);
    }

    if (questionObj) {
      setActiveEvidence({
        paragraphIndex: questionObj.evidenceParagraphIndex,
        quote: questionObj.evidenceQuote,
        questionNumber: questionIndex + 1,
        pulseKey: Date.now(),
      });
    }
  }

  function handleLocateEvidence(question: ComprehensionQuestion, questionNumber: number) {
    setActiveEvidence({
      paragraphIndex: question.evidenceParagraphIndex,
      quote: question.evidenceQuote,
      questionNumber,
      pulseKey: Date.now(),
    });
  }

  function handleRetakeTest() {
    setAttempts((prev) => ({
      ...prev,
      [activePassage.id]: { answers: {} },
    }));
    setCurrentQuestionIndex(0);
    setActiveEvidence(null);
    setActiveView('workspace');
  }

  function handleToggleSentenceHighlight(sentenceKey: string) {
    setHighlightsByPassage((prev) => {
      const current = prev[activePassage.id] ?? [];
      const exists = current.includes(sentenceKey);
      return {
        ...prev,
        [activePassage.id]: exists
          ? current.filter((k) => k !== sentenceKey)
          : [...current, sentenceKey],
      };
    });
  }

  function handleClearHighlights() {
    setHighlightsByPassage((prev) => ({
      ...prev,
      [activePassage.id]: [],
    }));
  }

  function handleCustomPassageCreated(newPassage: ReadingPassage) {
    setCustomPassages((prev) => [newPassage, ...prev]);
    setActivePassageId(newPassage.id);
    setCurrentQuestionIndex(0);
    setActiveEvidence(null);
    setActiveView('workspace');
  }

  function handleDeleteCustomPassage(id: string) {
    setCustomPassages((prev) => prev.filter((p) => p.id !== id));
    setArchivedPassageIds((prev) => prev.filter((archivedId) => archivedId !== id));
    if (activePassageId === id) {
      setActivePassageId(CURATED_PASSAGES[0].id);
      setCurrentQuestionIndex(0);
      setActiveEvidence(null);
    }
  }

  function handleArchivePassage(id: string) {
    setArchivedPassageIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    if (activePassageId === id) {
      const nextActive = allPassages.find(
        (p) => p.id !== id && !archivedPassageIds.includes(p.id)
      );
      if (nextActive) {
        setActivePassageId(nextActive.id);
        setCurrentQuestionIndex(0);
        setActiveEvidence(null);
      }
    }
  }

  function handleRestorePassage(id: string) {
    setArchivedPassageIds((prev) => prev.filter((archivedId) => archivedId !== id));
  }

  function handleDeleteAttempt(attemptId: string) {
    setArchivedAttempts((prev) => prev.filter((entry) => entry.id !== attemptId));
  }

  function handleExportArchive() {
    const payload = {
      exportedAt: new Date().toISOString(),
      archivedPassages,
      customPassages,
      archivedAttempts,
      highlightsByPassage,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `folioread-archive-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('workspace')}
            className="font-display text-xl font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600 rounded"
          >
            Reading Comprehension Test
          </button>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-5 sm:gap-7 text-sm font-medium text-slate-600 overflow-x-auto"
          >
            {(
              [
                { id: 'workspace', label: '시험지' },
                { id: 'library', label: '시험 저장소' },
                { id: 'review', label: '시험 결과 분석' },
                { id: 'guide', label: 'Guide' },
              ] as const
            ).map((item) => {
              const isCurrent = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600 ${
                    isCurrent
                      ? 'border-sky-600 text-slate-900'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsComposerOpen(true)}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
            >
              New Passage
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {(activeView === 'workspace' || activeView === 'review') && (
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
            {/* Compact Passage Switcher Strip */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <BookOpen className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                <label htmlFor="active-passage-select" className="text-xs font-medium text-slate-500 whitespace-nowrap">
                  Active Passage
                </label>
                <div className="relative min-w-[220px] max-w-sm">
                  <select
                    id="active-passage-select"
                    value={activePassage.id}
                    onChange={(e) => handleSelectPassage(e.target.value)}
                    className="w-full appearance-none bg-white border border-slate-200 rounded-lg pl-3 pr-8 py-1.5 text-xs sm:text-sm font-medium text-slate-900 hover:border-slate-300 focus:outline-none focus:border-sky-600 cursor-pointer truncate"
                  >
                    {allPassages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.category})
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <div className="text-xs text-slate-500 tabular-nums">
                  {Object.keys(currentAnswers).length} of {activePassage.questions.length} questions answered
                </div>
                <button
                  type="button"
                  onClick={() => downloadPassageHtmlForm(activePassage)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
                >
                  <FileDown className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                  Export HTML Form
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void downloadPassageDocx(activePassage);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
                >
                  <FileText className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                  Export .docx
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const curatedSet = new Set(CURATED_PASSAGES.map((p) => p.id));
                    const shareUrl = buildShareableTestUrl(activePassage, curatedSet);
                    void navigator.clipboard.writeText(shareUrl);
                    setCopiedTestUrl(true);
                    setTimeout(() => setCopiedTestUrl(false), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
                >
                  {copiedTestUrl ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <Link2 className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                  )}
                  {copiedTestUrl ? 'Test URL Copied' : 'Copy Test URL'}
                </button>
                <button
                  type="button"
                  onClick={() => setDriveModalPassage(activePassage)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-800 bg-sky-50 border border-sky-200 hover:bg-sky-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
                >
                  <UploadCloud className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                  Save HTML to Drive
                </button>
              </div>
            </div>

            {/* Two-Zone Split Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Zone: Interactive Passage Reader (~58%) */}
              <div className="lg:col-span-7">
                <PassageReader
                  passage={activePassage}
                  activeEvidence={activeEvidence}
                  userHighlights={currentHighlights}
                  onToggleSentenceHighlight={handleToggleSentenceHighlight}
                  onClearHighlights={handleClearHighlights}
                />
              </div>

              {/* Right Zone: Question Deck or Summary (~42%, sticky on desktop) */}
              <div className="lg:col-span-5 lg:sticky lg:top-20">
                {activeView === 'review' ? (
                  <TestSummary
                    passage={activePassage}
                    answers={currentAnswers}
                    isArchived={archivedPassageIds.includes(activePassage.id)}
                    onLocateEvidence={handleLocateEvidence}
                    onJumpToQuestion={(idx) => {
                      setActiveView('workspace');
                      handleSelectQuestionIndex(idx);
                    }}
                    onRetakeTest={handleRetakeTest}
                    onBrowseLibrary={() => setActiveView('library')}
                    onToggleArchive={() => {
                      if (archivedPassageIds.includes(activePassage.id)) {
                        handleRestorePassage(activePassage.id);
                      } else {
                        handleArchivePassage(activePassage.id);
                      }
                    }}
                    onSaveHtmlToDrive={() => setDriveModalPassage(activePassage)}
                  />
                ) : (
                  <QuestionDeck
                    questions={activePassage.questions}
                    totalParagraphs={activePassage.paragraphs.length}
                    currentIndex={currentQuestionIndex}
                    answers={currentAnswers}
                    onSelectIndex={handleSelectQuestionIndex}
                    onSelectAnswer={handleSelectAnswer}
                    onLocateEvidence={handleLocateEvidence}
                    onOpenSummary={() => setActiveView('review')}
                    onRetakeTest={handleRetakeTest}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {activeView === 'library' && (
          <PassageLibrary
            passages={activeLibraryPassages}
            activePassageId={activePassage.id}
            attempts={attempts}
            archivedCount={archivedPassages.length}
            onSelectPassage={handleSelectPassage}
            onArchivePassage={handleArchivePassage}
            onDeleteCustomPassage={handleDeleteCustomPassage}
            onOpenComposer={() => setIsComposerOpen(true)}
            onOpenArchive={() => setActiveView('archive')}
            onSaveHtmlToDrive={(passage) => setDriveModalPassage(passage)}
          />
        )}

        {activeView === 'archive' && (
          <ArchiveView
            archivedPassages={archivedPassages}
            archivedAttempts={archivedAttempts}
            allPassages={allPassages}
            attempts={attempts}
            onRestorePassage={handleRestorePassage}
            onOpenPassage={handleSelectPassage}
            onDeleteAttempt={handleDeleteAttempt}
            onExportArchive={handleExportArchive}
            onBrowsePassages={() => setActiveView('library')}
            onSaveHtmlToDrive={(passage) => setDriveModalPassage(passage)}
          />
        )}

        {activeView === 'guide' && (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
            <div className="border-b border-slate-200 pb-5">
              <h1 className="font-display text-3xl font-semibold text-slate-900">
                How Reading Comprehension Practice Works
              </h1>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                FolioRead pairs close textual reading with immediate, evidence-grounded multiple-choice feedback so you can verify reasoning directly against the passage.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: 'Main Idea',
                  body: 'Identifies the central thesis unifying all paragraphs rather than an isolated supporting example.',
                },
                {
                  title: 'Detail',
                  body: 'Verifies exact facts, mechanisms, or causal relationships explicitly stated in the text.',
                },
                {
                  title: 'Inference',
                  body: 'Tests conclusions that logically follow from evidence in the passage without overreaching.',
                },
                {
                  title: 'Vocabulary & Purpose',
                  body: 'Examines how a word functions in its local context and why the author included a specific example.',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="bg-white border border-slate-200 rounded-xl p-5"
                >
                  <h2 className="text-sm font-semibold text-slate-900">{card.title}</h2>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{card.body}</p>
                </div>
              ))}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-900">Keyboard Shortcuts</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
                <div>
                  <span className="font-mono font-semibold text-slate-900">A – D</span> or{' '}
                  <span className="font-mono font-semibold text-slate-900">1 – 4</span>
                  <div className="mt-0.5">Select an answer choice</div>
                </div>
                <div>
                  <span className="font-mono font-semibold text-slate-900">Enter</span> or{' '}
                  <span className="font-mono font-semibold text-slate-900">→</span>
                  <div className="mt-0.5">Advance to next question</div>
                </div>
                <div>
                  <span className="font-mono font-semibold text-slate-900">←</span>
                  <div className="mt-0.5">Return to previous question</div>
                </div>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setActiveView('workspace')}
                className="px-4 py-2 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors cursor-pointer"
              >
                Return to Active Workspace
              </button>
            </div>
          </div>
        )}
      </main>

      <CustomPassageModal
        isOpen={isComposerOpen}
        onClose={() => setIsComposerOpen(false)}
        onCreated={handleCustomPassageCreated}
      />

      <DriveExportModal
        passage={driveModalPassage}
        user={googleUser}
        accessToken={driveAccessToken}
        isLoggingIn={isGoogleLoggingIn}
        onGoogleSignIn={handleGoogleSignIn}
        onLogout={handleGoogleLogout}
        onAuthExpired={() => setDriveAccessToken(null)}
        onClose={() => setDriveModalPassage(null)}
      />
    </div>
  );
}
