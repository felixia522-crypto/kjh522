import {
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  PageBreak,
  Paragraph,
  TextRun,
} from 'docx';
import type { ReadingPassage } from '../types';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function toSafeSlug(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return slug || 'reading-comprehension-test';
}

export async function buildPassageDocxBlob(passage: ReadingPassage): Promise<Blob> {
  const difficultyLabel =
    passage.difficulty === 'foundational'
      ? 'Foundational'
      : passage.difficulty === 'analytical'
        ? 'Analytical'
        : 'Standard';

  const passageParagraphNodes = passage.paragraphs.map((text, idx) => {
    const runs: TextRun[] = [];
    if (passage.paragraphs.length > 1) {
      runs.push(
        new TextRun({
          text: `[${String(idx + 1).padStart(2, '0')}] `,
          bold: true,
          color: '64748B',
          size: 20,
          font: 'Calibri',
        })
      );
    }
    runs.push(
      new TextRun({
        text,
        size: 23,
        color: '1E293B',
        font: 'Georgia',
      })
    );

    return new Paragraph({
      children: runs,
      spacing: { after: 200, line: 340 },
    });
  });

  const questionNodes: Paragraph[] = [];
  passage.questions.forEach((q, qIdx) => {
    questionNodes.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `${qIdx + 1}. `,
            bold: true,
            size: 22,
            color: '0F172A',
            font: 'Calibri',
          }),
          new TextRun({
            text: q.prompt,
            bold: true,
            size: 22,
            color: '0F172A',
            font: 'Calibri',
          }),
          new TextRun({
            text: `  (${q.type})`,
            italics: true,
            size: 19,
            color: '64748B',
            font: 'Calibri',
          }),
        ],
        spacing: { before: 220, after: 100 },
        keepNext: true,
      })
    );

    q.options.forEach((opt, optIdx) => {
      const letter = OPTION_LETTERS[optIdx] ?? String(optIdx + 1);
      questionNodes.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${letter}. `,
              bold: true,
              size: 21,
              color: '334155',
              font: 'Calibri',
            }),
            new TextRun({
              text: opt,
              size: 21,
              color: '1E293B',
              font: 'Calibri',
            }),
          ],
          indent: { left: 360 },
          spacing: { after: 70, line: 280 },
        })
      );
    });
  });

  const answerKeyNodes: Paragraph[] = [
    new Paragraph({
      children: [new PageBreak()],
    }),
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [
        new TextRun({
          text: `Answer Key & Supporting Evidence — ${passage.title}`,
          bold: true,
          size: 28,
          color: '0F172A',
          font: 'Georgia',
        }),
      ],
      spacing: { after: 200 },
      border: {
        bottom: {
          color: 'CBD5E1',
          space: 6,
          style: BorderStyle.SINGLE,
          size: 6,
        },
      },
    }),
  ];

  passage.questions.forEach((q, qIdx) => {
    const correctLetter = OPTION_LETTERS[q.correctIndex] ?? 'A';
    const correctOptionText = q.options[q.correctIndex] ?? '';
    const rationale = q.optionExplanations[q.correctIndex] ?? '';

    answerKeyNodes.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `Question ${qIdx + 1} (${q.type}) — Correct Answer: ${correctLetter}`,
            bold: true,
            size: 22,
            color: '065F46',
            font: 'Calibri',
          }),
        ],
        spacing: { before: 200, after: 60 },
        keepNext: true,
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: `Choice ${correctLetter}: ${correctOptionText}`,
            size: 21,
            color: '0F172A',
            font: 'Calibri',
          }),
        ],
        indent: { left: 240 },
        spacing: { after: 60 },
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: 'Rationale: ',
            bold: true,
            size: 20,
            color: '334155',
            font: 'Calibri',
          }),
          new TextRun({
            text: rationale,
            size: 20,
            color: '334155',
            font: 'Calibri',
          }),
        ],
        indent: { left: 240 },
        spacing: { after: 60, line: 270 },
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: 'Supporting Evidence: ',
            bold: true,
            size: 20,
            color: '0369A1',
            font: 'Calibri',
          }),
          new TextRun({
            text: `"${q.evidenceQuote}"`,
            italics: true,
            size: 20,
            color: '334155',
            font: 'Georgia',
          }),
        ],
        indent: { left: 240 },
        spacing: { after: 140, line: 270 },
      })
    );
  });

  const doc = new Document({
    creator: 'FolioRead',
    title: `${passage.title} — Reading Comprehension Test`,
    description: `${passage.category} (${difficultyLabel}) reading comprehension worksheet and answer key.`,
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1080,
              right: 1080,
              bottom: 1080,
              left: 1080,
            },
          },
        },
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: 'Name: ___________________________     Date: _______________     Score: _____ / ',
                size: 20,
                color: '475569',
                font: 'Calibri',
              }),
              new TextRun({
                text: String(passage.questions.length),
                size: 20,
                color: '475569',
                font: 'Calibri',
              }),
            ],
            spacing: { after: 220 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `${passage.category}  ·  ${difficultyLabel}  ·  ${passage.wordCount} words  ·  ${passage.readMinutes} min read`,
                size: 19,
                color: '0369A1',
                bold: true,
                font: 'Calibri',
              }),
            ],
            spacing: { after: 80 },
          }),
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            children: [
              new TextRun({
                text: passage.title,
                bold: true,
                size: 34,
                color: '0F172A',
                font: 'Georgia',
              }),
            ],
            spacing: { after: 80 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: passage.sourceNote,
                italics: true,
                size: 19,
                color: '64748B',
                font: 'Calibri',
              }),
            ],
            spacing: { after: 220 },
            border: {
              bottom: {
                color: 'E2E8F0',
                space: 8,
                style: BorderStyle.SINGLE,
                size: 6,
              },
            },
          }),
          ...passageParagraphNodes,
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            children: [
              new TextRun({
                text: 'Comprehension Questions',
                bold: true,
                size: 26,
                color: '0F172A',
                font: 'Georgia',
              }),
            ],
            spacing: { before: 260, after: 120 },
            border: {
              top: {
                color: 'CBD5E1',
                space: 8,
                style: BorderStyle.SINGLE,
                size: 6,
              },
            },
          }),
          ...questionNodes,
          ...answerKeyNodes,
        ],
      },
    ],
  });

  return Packer.toBlob(doc);
}

export async function downloadPassageDocx(passage: ReadingPassage): Promise<void> {
  const blob = await buildPassageDocxBlob(passage);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${toSafeSlug(passage.title)}-test.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
