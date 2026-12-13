import type { ReadingPassage } from '../types';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toSafeSlug(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return slug || 'reading-comprehension-test';
}

export function getHtmlFormFileName(passage: ReadingPassage): string {
  return `${toSafeSlug(passage.title)}-form.html`;
}

export function buildStandaloneHtmlForm(passage: ReadingPassage): string {
  const letters = ['A', 'B', 'C', 'D'];
  const difficultyLabel =
    passage.difficulty === 'foundational'
      ? 'Foundational'
      : passage.difficulty === 'analytical'
        ? 'Analytical'
        : 'Standard';

  const paragraphsHtml = passage.paragraphs
    .map(
      (p, idx) =>
        `<p class="passage-paragraph" data-paragraph-index="${idx}">${escapeHtml(p)}</p>`
    )
    .join('\n        ');

  const questionsHtml = passage.questions
    .map((q, qIdx) => {
      const optionsHtml = q.options
        .map((opt, optIdx) => {
          const inputId = `q-${qIdx}-opt-${optIdx}`;
          return `<label class="option-label" for="${inputId}" data-option-index="${optIdx}">
            <input type="radio" id="${inputId}" name="question-${qIdx}" value="${optIdx}" />
            <span class="option-letter">${letters[optIdx] ?? String(optIdx + 1)}</span>
            <span class="option-text">${escapeHtml(opt)}</span>
          </label>`;
        })
        .join('\n          ');

      return `<fieldset class="question-card" data-question-index="${qIdx}">
        <legend class="question-meta">Question ${qIdx + 1} of ${passage.questions.length} · ${escapeHtml(q.type)}</legend>
        <p class="question-prompt">${escapeHtml(q.prompt)}</p>
        <div class="options-list">
          ${optionsHtml}
        </div>
        <div class="feedback-box" id="feedback-${qIdx}" hidden aria-live="polite"></div>
      </fieldset>`;
    })
    .join('\n\n      ');

  const embeddedData = JSON.stringify({
    paragraphs: passage.paragraphs,
    questions: passage.questions.map((q) => ({
      correctIndex: q.correctIndex,
      optionExplanations: q.optionExplanations,
      evidenceParagraphIndex: q.evidenceParagraphIndex,
      evidenceQuote: q.evidenceQuote,
    })),
  }).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(passage.title)} — Reading Comprehension Form</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #f8fafc;
      --card: #ffffff;
      --border: #e2e8f0;
      --ink: #0f172a;
      --muted: #475569;
      --accent: #0284c7;
      --accent-soft: #e0f2fe;
      --ok: #059669;
      --ok-soft: #ecfdf5;
      --ok-border: #6ee7b7;
      --err: #dc2626;
      --err-soft: #fef2f2;
      --err-border: #fca5a5;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      line-height: 1.65;
      padding: 24px 16px 48px;
    }
    .container {
      max-width: 1120px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
      gap: 24px;
      align-items: start;
    }
    @media (max-width: 900px) {
      .container { grid-template-columns: 1fr; }
    }
    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 24px;
    }
    .meta-line {
      font-size: 12px;
      color: var(--muted);
      margin-bottom: 8px;
    }
    .meta-category {
      color: var(--accent);
      font-weight: 600;
    }
    h1 {
      font-family: Georgia, Cambria, "Times New Roman", serif;
      font-size: 28px;
      line-height: 1.25;
      margin: 0 0 6px;
      color: var(--ink);
    }
    .source-note {
      font-size: 12px;
      color: var(--muted);
      margin: 0 0 20px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border);
    }
    .passage-paragraph {
      font-size: 16px;
      line-height: 1.75;
      color: #1e293b;
      margin: 0 0 16px;
    }
    .passage-paragraph:last-child { margin-bottom: 0; }
    mark.evidence {
      background: rgba(2, 132, 199, 0.16);
      color: var(--ink);
      padding: 1px 3px;
      border-radius: 3px;
      font-weight: 500;
    }
    .form-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border);
    }
    .form-title {
      font-size: 16px;
      font-weight: 600;
      margin: 0;
    }
    .score-tally {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 13px;
      color: var(--muted);
    }
    .question-card {
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 18px;
      margin: 0 0 16px;
      background: var(--card);
    }
    .question-meta {
      font-size: 12px;
      font-weight: 600;
      color: var(--accent);
      padding: 0 6px;
    }
    .question-prompt {
      margin: 6px 0 14px;
      font-size: 15px;
      font-weight: 600;
      color: var(--ink);
    }
    .options-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .option-label {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px 12px;
      border: 1px solid var(--border);
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      transition: border-color 120ms ease, background-color 120ms ease;
    }
    .option-label:hover {
      border-color: #38bdf8;
      background: #f0f9ff;
    }
    .option-label input {
      position: absolute;
      opacity: 0;
      pointer-events: none;
    }
    .option-letter {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12px;
      font-weight: 600;
      width: 24px;
      height: 24px;
      border-radius: 6px;
      background: #f1f5f9;
      border: 1px solid var(--border);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 1px;
    }
    .option-label.is-correct {
      background: var(--ok-soft);
      border-color: var(--ok-border);
    }
    .option-label.is-correct .option-letter {
      background: var(--ok);
      border-color: var(--ok);
      color: #ffffff;
    }
    .option-label.is-incorrect {
      background: var(--err-soft);
      border-color: var(--err-border);
    }
    .option-label.is-incorrect .option-letter {
      background: var(--err);
      border-color: var(--err);
      color: #ffffff;
    }
    .feedback-box {
      margin-top: 12px;
      padding: 12px;
      border-radius: 8px;
      font-size: 13px;
      line-height: 1.55;
      border: 1px solid var(--border);
    }
    .feedback-box.correct {
      background: var(--ok-soft);
      border-color: var(--ok-border);
      color: #065f46;
    }
    .feedback-box.incorrect {
      background: var(--err-soft);
      border-color: var(--err-border);
      color: #991b1b;
    }
    .feedback-status {
      font-weight: 700;
      margin-bottom: 4px;
    }
    .feedback-body { color: #334155; }
    .form-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-top: 16px;
    }
    button {
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      padding: 9px 16px;
      border-radius: 8px;
      border: 1px solid var(--border);
      cursor: pointer;
    }
    .btn-primary {
      background: var(--accent);
      border-color: var(--accent);
      color: #ffffff;
    }
    .btn-secondary {
      background: #ffffff;
      color: var(--ink);
    }
    .summary-banner {
      margin-top: 16px;
      padding: 14px;
      border-radius: 8px;
      background: var(--accent-soft);
      border: 1px solid #bae6fd;
      font-size: 14px;
      font-weight: 600;
      color: #0c4a6e;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .container { grid-template-columns: 1fr; }
      .form-actions { display: none; }
    }
  </style>
</head>
<body>
  <main class="container">
    <article class="card">
      <div class="meta-line">
        <span class="meta-category">${escapeHtml(passage.category)}</span>
        <span> · ${escapeHtml(difficultyLabel)}</span>
        <span> · ${passage.wordCount} words</span>
        <span> · ${passage.readMinutes} min read</span>
      </div>
      <h1>${escapeHtml(passage.title)}</h1>
      <p class="source-note">${escapeHtml(passage.sourceNote)}</p>
      <div id="passage-body">
        ${paragraphsHtml}
      </div>
    </article>

    <section class="card">
      <div class="form-header">
        <h2 class="form-title">Comprehension Test Form</h2>
        <span class="score-tally" id="score-tally">0 / ${passage.questions.length} answered</span>
      </div>

      <form id="comprehension-test-form">
        ${questionsHtml}

        <div class="form-actions">
          <button type="reset" class="btn-secondary">Reset Form</button>
          <button type="submit" class="btn-primary">Check Final Score</button>
        </div>
        <div id="summary-banner" class="summary-banner" hidden></div>
      </form>
    </section>
  </main>

  <script>
    (function () {
      var data = ${embeddedData};
      var letters = ['A', 'B', 'C', 'D'];
      var form = document.getElementById('comprehension-test-form');
      var tallyEl = document.getElementById('score-tally');
      var summaryEl = document.getElementById('summary-banner');
      var paragraphEls = document.querySelectorAll('.passage-paragraph');

      function highlightEvidence(paragraphIndex, quote) {
        paragraphEls.forEach(function (el, idx) {
          el.textContent = data.paragraphs[idx] || '';
        });
        var target = paragraphEls[paragraphIndex];
        if (!target || !quote) return;
        var text = data.paragraphs[paragraphIndex] || '';
        var idx = text.toLowerCase().indexOf(quote.toLowerCase());
        if (idx === -1) return;
        var before = document.createTextNode(text.slice(0, idx));
        var mark = document.createElement('mark');
        mark.className = 'evidence';
        mark.textContent = text.slice(idx, idx + quote.length);
        var after = document.createTextNode(text.slice(idx + quote.length));
        target.textContent = '';
        target.appendChild(before);
        target.appendChild(mark);
        target.appendChild(after);
      }

      function updateQuestionState(qIdx, selectedIdx) {
        var q = data.questions[qIdx];
        var fieldset = form.querySelector('[data-question-index="' + qIdx + '"]');
        var feedbackEl = document.getElementById('feedback-' + qIdx);
        if (!q || !fieldset || !feedbackEl) return;

        var labels = fieldset.querySelectorAll('.option-label');
        labels.forEach(function (lbl) {
          lbl.classList.remove('is-correct', 'is-incorrect');
          var optIdx = Number(lbl.getAttribute('data-option-index'));
          if (optIdx === q.correctIndex) {
            lbl.classList.add('is-correct');
          } else if (optIdx === selectedIdx) {
            lbl.classList.add('is-incorrect');
          }
        });

        var isCorrect = selectedIdx === q.correctIndex;
        feedbackEl.hidden = false;
        feedbackEl.className = 'feedback-box ' + (isCorrect ? 'correct' : 'incorrect');
        feedbackEl.textContent = '';

        var statusDiv = document.createElement('div');
        statusDiv.className = 'feedback-status';
        statusDiv.textContent = isCorrect
          ? 'Correct — Option ' + letters[selectedIdx]
          : 'Incorrect — You chose ' + letters[selectedIdx] + ' (Correct: ' + letters[q.correctIndex] + ')';

        var bodyDiv = document.createElement('div');
        bodyDiv.className = 'feedback-body';
        bodyDiv.textContent = q.optionExplanations[selectedIdx] || '';

        feedbackEl.appendChild(statusDiv);
        feedbackEl.appendChild(bodyDiv);

        if (!isCorrect && q.optionExplanations[q.correctIndex]) {
          var rightDiv = document.createElement('div');
          rightDiv.className = 'feedback-body';
          rightDiv.style.marginTop = '6px';
          rightDiv.textContent = 'Why ' + letters[q.correctIndex] + ' is right: ' + q.optionExplanations[q.correctIndex];
          feedbackEl.appendChild(rightDiv);
        }

        highlightEvidence(q.evidenceParagraphIndex, q.evidenceQuote);
      }

      function computeTally() {
        var answered = 0;
        var correct = 0;
        data.questions.forEach(function (q, qIdx) {
          var checked = form.querySelector('input[name="question-' + qIdx + '"]:checked');
          if (checked) {
            answered += 1;
            if (Number(checked.value) === q.correctIndex) {
              correct += 1;
            }
          }
        });
        tallyEl.textContent = correct + ' / ' + answered + ' correct (' + data.questions.length + ' total)';
        return { answered: answered, correct: correct };
      }

      form.addEventListener('change', function (e) {
        var target = e.target;
        if (!target || target.type !== 'radio') return;
        var qIdx = Number(target.name.replace('question-', ''));
        var selectedIdx = Number(target.value);
        updateQuestionState(qIdx, selectedIdx);
        computeTally();
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var stats = computeTally();
        var pct = data.questions.length
          ? Math.round((stats.correct / data.questions.length) * 100)
          : 0;
        summaryEl.hidden = false;
        summaryEl.textContent =
          'Final Score: ' +
          stats.correct +
          ' of ' +
          data.questions.length +
          ' correct (' +
          pct +
          '%). ' +
          (stats.answered < data.questions.length
            ? (data.questions.length - stats.answered) + ' question(s) unanswered.'
            : 'All questions completed.');
      });

      form.addEventListener('reset', function () {
        setTimeout(function () {
          form.querySelectorAll('.option-label').forEach(function (lbl) {
            lbl.classList.remove('is-correct', 'is-incorrect');
          });
          form.querySelectorAll('.feedback-box').forEach(function (box) {
            box.hidden = true;
            box.textContent = '';
          });
          paragraphEls.forEach(function (el, idx) {
            el.textContent = data.paragraphs[idx] || '';
          });
          summaryEl.hidden = true;
          summaryEl.textContent = '';
          tallyEl.textContent = '0 / ' + data.questions.length + ' answered';
        }, 0);
      });
    })();
  </script>
</body>
</html>`;
}

export function downloadPassageHtmlForm(passage: ReadingPassage): void {
  const html = buildStandaloneHtmlForm(passage);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = getHtmlFormFileName(passage);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface DriveUploadResult {
  id: string;
  name: string;
  webViewLink?: string;
  isPublic?: boolean;
}

export class DriveAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DriveAuthError';
  }
}

export async function shareDriveFileWithAnyone(
  fileId: string,
  accessToken: string
): Promise<void> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}/permissions`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        role: 'reader',
        type: 'anyone',
      }),
    }
  );

  if (res.status === 401 || res.status === 403) {
    throw new DriveAuthError(
      'Your Google Drive session expired or lacks permission to change sharing settings.'
    );
  }

  if (!res.ok) {
    let detail = 'Could not update Google Drive sharing permissions.';
    try {
      const errJson = (await res.json()) as { error?: { message?: string } };
      if (errJson?.error?.message) {
        detail = errJson.error.message;
      }
    } catch {
      // ignore parse failure
    }
    throw new Error(detail);
  }
}

export async function uploadPassageHtmlToDrive(
  passage: ReadingPassage,
  accessToken: string,
  customFileName?: string,
  shareWithAnyone = false
): Promise<DriveUploadResult> {
  const html = buildStandaloneHtmlForm(passage);
  const rawName = (customFileName ?? '').trim() || getHtmlFormFileName(passage);
  const fileName = rawName.toLowerCase().endsWith('.html') ? rawName : `${rawName}.html`;

  const metadata = {
    name: fileName,
    mimeType: 'text/html',
    description: `Interactive reading comprehension test exported from FolioRead: ${passage.title}`,
  };

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append('file', new Blob([html], { type: 'text/html;charset=utf-8' }));

  const response = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: form,
    }
  );

  if (response.status === 401 || response.status === 403) {
    throw new DriveAuthError(
      'Your Google Drive session expired or lacks permission. Please sign in again.'
    );
  }

  if (!response.ok) {
    let detail = 'Could not upload HTML file to Google Drive.';
    try {
      const errJson = (await response.json()) as { error?: { message?: string } };
      if (errJson?.error?.message) {
        detail = errJson.error.message;
      }
    } catch {
      // ignore parse failure
    }
    throw new Error(detail);
  }

  const uploaded = (await response.json()) as DriveUploadResult;
  if (shareWithAnyone && uploaded.id) {
    await shareDriveFileWithAnyone(uploaded.id, accessToken);
    return { ...uploaded, isPublic: true };
  }
  return { ...uploaded, isPublic: false };
}
