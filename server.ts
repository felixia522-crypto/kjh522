import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function splitParagraphs(text: string): string[] {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  const byBlankLine = normalized
    .split(/\n\s*\n+/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  if (byBlankLine.length > 1) {
    return byBlankLine;
  }

  const bySingleLine = normalized
    .split(/\n+/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  return bySingleLine;
}

interface GeneratedQuestionRaw {
  type?: string;
  prompt?: string;
  options?: string[];
  correctIndex?: number;
  optionExplanations?: string[];
  evidenceParagraphIndex?: number;
  evidenceQuote?: string;
}

interface GeneratedQuizPayload {
  title?: string;
  category?: string;
  questions?: GeneratedQuestionRaw[];
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/generate-test', async (req, res) => {
    try {
      const body = req.body as {
        passage?: unknown;
        title?: unknown;
        questionCount?: unknown;
        difficulty?: unknown;
      };

      const rawPassage = typeof body.passage === 'string' ? body.passage.trim() : '';
      const rawTitle = typeof body.title === 'string' ? body.title.trim() : '';
      const questionCount =
        typeof body.questionCount === 'number' &&
        [4, 5, 6].includes(body.questionCount)
          ? body.questionCount
          : 5;
      const difficulty =
        body.difficulty === 'foundational' ||
        body.difficulty === 'standard' ||
        body.difficulty === 'analytical'
          ? body.difficulty
          : 'standard';

      if (rawPassage.length < 80) {
        res.status(400).json({
          error: 'Please enter a passage of at least 80 characters so meaningful comprehension questions can be generated.',
        });
        return;
      }

      if (rawPassage.length > 20000) {
        res.status(400).json({
          error: 'Passage exceeds the 20,000 character limit. Please shorten the excerpt and try again.',
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to generate tests from custom passages.',
        });
        return;
      }

      const paragraphs = splitParagraphs(rawPassage);
      if (paragraphs.length === 0) {
        res.status(400).json({ error: 'Passage contains no readable text.' });
        return;
      }

      const indexedPassage = paragraphs
        .map((p, idx) => `[Paragraph ${idx}] ${p}`)
        .join('\n\n');

      const difficultyGuide =
        difficulty === 'foundational'
          ? 'Focus on clear literal comprehension, main ideas, and straightforward vocabulary in context.'
          : difficulty === 'analytical'
            ? 'Emphasize subtle inference, rhetorical purpose, tone, structural relationships, and nuanced evidence synthesis.'
            : 'Balance main idea, specific supporting detail, inference, vocabulary in context, and authorial purpose.';

      const promptText = `Create an interactive reading comprehension test with exactly ${questionCount} multiple-choice questions based strictly on the provided passage.

${difficultyGuide}

Rules:
1. Every question must have exactly 4 distinct options (do not prefix options with A., B., C., or D.).
2. Exactly one option is correct (correctIndex from 0 to 3).
3. Provide optionExplanations as an array of exactly 4 concise explanations (1-2 sentences each), explaining clearly why each option is correct or why that specific distractor is inaccurate based on the passage.
4. evidenceParagraphIndex must be the 0-based integer index of the paragraph containing the primary textual evidence (0 to ${paragraphs.length - 1}).
5. evidenceQuote must be an EXACT verbatim substring (sentence or clause, 6-28 words) copied character-for-character from that paragraph so the application can highlight it inside the passage.
6. Vary question types across: "Main Idea", "Detail", "Inference", "Vocabulary", and "Purpose".
${paragraphs.length === 1 ? '7. Since the passage is a single paragraph, refer to "the passage" in prompts and explanations rather than "paragraph 1".' : '7. Refer to paragraph numbers naturally if helpful.'}
${rawTitle ? `8. Keep the user title: "${rawTitle}".` : '8. Provide a concise, natural editorial title (3-8 words) and a 1-2 word category label.'}

PASSAGE:
${indexedPassage}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptText,
        config: {
          systemInstruction:
            'You are an expert reading assessment designer creating rigorous, fair, text-grounded reading comprehension multiple-choice tests.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              category: { type: Type.STRING },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING },
                    prompt: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    optionExplanations: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    evidenceParagraphIndex: { type: Type.INTEGER },
                    evidenceQuote: { type: Type.STRING },
                  },
                  required: [
                    'type',
                    'prompt',
                    'options',
                    'correctIndex',
                    'optionExplanations',
                    'evidenceParagraphIndex',
                    'evidenceQuote',
                  ],
                },
              },
            },
            required: ['title', 'category', 'questions'],
          },
        },
      });

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson) as GeneratedQuizPayload;

      const validTypes = new Set(['Main Idea', 'Detail', 'Inference', 'Vocabulary', 'Purpose']);
      const normalizedQuestions = (parsed.questions ?? [])
        .slice(0, questionCount)
        .map((q, index) => {
          const options = Array.isArray(q.options) ? q.options.slice(0, 4) : [];
          while (options.length < 4) {
            options.push(`Option ${options.length + 1}`);
          }
          const correctIndex =
            typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < 4
              ? q.correctIndex
              : 0;
          const optionExplanations = Array.isArray(q.optionExplanations)
            ? q.optionExplanations.slice(0, 4)
            : [];
          while (optionExplanations.length < 4) {
            optionExplanations.push(
              optionExplanations.length === correctIndex
                ? 'This choice is supported directly by the passage.'
                : 'This choice is not supported by the text.'
            );
          }
          const evidenceParagraphIndex =
            typeof q.evidenceParagraphIndex === 'number' &&
            q.evidenceParagraphIndex >= 0 &&
            q.evidenceParagraphIndex < paragraphs.length
              ? q.evidenceParagraphIndex
              : 0;

          const targetPara = paragraphs[evidenceParagraphIndex] ?? paragraphs[0];
          const rawQuote = typeof q.evidenceQuote === 'string' ? q.evidenceQuote.trim() : '';
          const evidenceQuote =
            rawQuote.length >= 6 && targetPara.toLowerCase().includes(rawQuote.toLowerCase())
              ? rawQuote
              : targetPara.split(/(?<=[.!?])\s+/)[0] ?? targetPara.slice(0, 120);

          const qType =
            typeof q.type === 'string' && validTypes.has(q.type) ? q.type : 'Detail';

          return {
            id: `custom-q-${Date.now()}-${index}`,
            type: qType,
            prompt: typeof q.prompt === 'string' ? q.prompt.trim() : `Question ${index + 1}`,
            options,
            correctIndex,
            optionExplanations,
            evidenceParagraphIndex,
            evidenceQuote,
          };
        });

      if (normalizedQuestions.length === 0) {
        res.status(502).json({
          error: 'Could not generate structured questions from this passage. Please try again.',
        });
        return;
      }

      const wordCount = rawPassage.split(/\s+/).filter(Boolean).length;
      const readMinutes = Math.max(1, Math.round(wordCount / 200));

      res.json({
        passage: {
          id: `custom-${Date.now()}`,
          title: rawTitle || parsed.title?.trim() || 'Custom Reading Passage',
          category: parsed.category?.trim() || 'Custom Text',
          difficulty,
          readMinutes,
          wordCount,
          sourceNote: 'Custom Passage',
          paragraphs,
          questions: normalizedQuestions,
          isCustom: true,
        },
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected server error';
      console.error('Error generating test:', err);
      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
        res.status(403).json({
          error: 'Invalid or unauthorized Gemini API key. Please check Settings > Secrets.',
        });
        return;
      }
      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error: 'Rate limit reached while generating questions. Please wait a moment and try again.',
        });
        return;
      }
      res.status(500).json({
        error: 'Failed to generate comprehension test. Please try again.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FolioRead server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
