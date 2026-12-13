import type { DifficultyLevel, QuestionType, ReadingPassage } from '../types';

interface CompactSharedPayload {
  t: string;
  c: string;
  d: DifficultyLevel;
  s: string;
  p: string[];
  q: Array<{
    y: QuestionType;
    m: string;
    o: string[];
    a: number;
    e: string[];
    i: number;
    v: string;
  }>;
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (padded.length % 4)) % 4;
  const base64 = padded + '='.repeat(padLength);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function buildShareableTestUrl(
  passage: ReadingPassage,
  curatedIds: Set<string>
): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';

  if (curatedIds.has(passage.id)) {
    url.searchParams.set('p', passage.id);
    return url.toString();
  }

  const compact: CompactSharedPayload = {
    t: passage.title,
    c: passage.category,
    d: passage.difficulty,
    s: passage.sourceNote,
    p: passage.paragraphs,
    q: passage.questions.map((item) => ({
      y: item.type,
      m: item.prompt,
      o: item.options,
      a: item.correctIndex,
      e: item.optionExplanations,
      i: item.evidenceParagraphIndex,
      v: item.evidenceQuote,
    })),
  };

  url.hash = `test=${toBase64Url(JSON.stringify(compact))}`;
  return url.toString();
}

export function parseSharedPassageFromLocation(
  curatedPassages: ReadingPassage[]
): { curatedId?: string; sharedCustomPassage?: ReadingPassage } {
  try {
    const params = new URLSearchParams(window.location.search);
    const passageParam = params.get('p');
    if (passageParam && curatedPassages.some((p) => p.id === passageParam)) {
      return { curatedId: passageParam };
    }

    const hash = window.location.hash;
    if (hash.startsWith('#test=')) {
      const encoded = hash.slice('#test='.length);
      const decoded = JSON.parse(fromBase64Url(encoded)) as CompactSharedPayload;
      if (
        decoded &&
        typeof decoded.t === 'string' &&
        Array.isArray(decoded.p) &&
        decoded.p.length > 0 &&
        Array.isArray(decoded.q) &&
        decoded.q.length > 0
      ) {
        const joinedText = decoded.p.join(' ');
        const wordCount = joinedText.split(/\s+/).filter(Boolean).length;
        const readMinutes = Math.max(1, Math.round(wordCount / 200));
        const sharedId = `shared-${encoded.slice(0, 14)}`;

        const passage: ReadingPassage = {
          id: sharedId,
          title: decoded.t,
          category: decoded.c || 'Shared Passage',
          difficulty: decoded.d || 'standard',
          readMinutes,
          wordCount,
          sourceNote: decoded.s || 'Shared Test Link',
          paragraphs: decoded.p,
          isCustom: true,
          questions: decoded.q.map((item, idx) => ({
            id: `${sharedId}-q-${idx}`,
            type: item.y || 'Detail',
            prompt: item.m,
            options: item.o,
            correctIndex: item.a,
            optionExplanations: item.e,
            evidenceParagraphIndex: item.i ?? 0,
            evidenceQuote: item.v ?? '',
          })),
        };
        return { sharedCustomPassage: passage };
      }
    }
  } catch {
    // Ignore malformed shared URLs gracefully
  }
  return {};
}
