export type QuestionType =
  | 'Main Idea'
  | 'Detail'
  | 'Inference'
  | 'Vocabulary'
  | 'Purpose';

export type DifficultyLevel = 'foundational' | 'standard' | 'analytical';

export interface ComprehensionQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  options: string[];
  correctIndex: number;
  optionExplanations: string[];
  evidenceParagraphIndex: number;
  evidenceQuote: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  category: string;
  difficulty: DifficultyLevel;
  readMinutes: number;
  wordCount: number;
  sourceNote: string;
  paragraphs: string[];
  questions: ComprehensionQuestion[];
  isCustom?: boolean;
}

export interface PassageAttemptState {
  answers: Record<string, number>;
  completedAt?: number;
}

export interface ReaderHighlight {
  paragraphIndex: number;
  text: string;
}

export interface ArchivedAttempt {
  id: string;
  passageId: string;
  passageTitle: string;
  passageCategory: string;
  totalQuestions: number;
  correctCount: number;
  accuracy: number;
  answers: Record<string, number>;
  archivedAt: number;
}
