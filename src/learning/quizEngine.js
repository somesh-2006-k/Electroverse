const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
})[c]);

export function renderQuizMarkup(questions = [], quizId = 'lesson-quiz') {
  if (!Array.isArray(questions) || questions.length === 0) {
    return '<div class="learn-empty-panel"><p>No quiz questions are attached to this lesson yet.</p></div>';
  }

  const cards = questions.map((item, qIndex) => {
    const optionButtons = item.options.map((option, optIndex) => `
      <button
        type="button"
        class="learn-quiz-option"
        data-quiz-question="${escapeHtml(item.id)}"
        data-quiz-index="${qIndex}"
        data-option-index="${optIndex}"
        aria-pressed="false"
      >
        <span class="learn-quiz-key" aria-hidden="true">${String.fromCharCode(65 + optIndex)}</span>
        <span>${escapeHtml(option)}</span>
      </button>`).join('');

    return `<fieldset class="learn-quiz-card" data-quiz-card="${escapeHtml(item.id)}">
      <legend>
        <span class="learn-quiz-num">Q${String(qIndex + 1).padStart(2, '0')}</span>
        ${item.difficulty ? `<span class="learn-level-pill">${escapeHtml(item.difficulty)}</span>` : ''}
        <span class="learn-quiz-prompt">${escapeHtml(item.question)}</span>
      </legend>
      <div class="learn-quiz-options" role="group" aria-label="Answer choices for question ${qIndex + 1}">
        ${optionButtons}
      </div>
      <div class="learn-quiz-feedback" data-quiz-feedback="${escapeHtml(item.id)}" role="status" aria-live="polite" hidden></div>
    </fieldset>`;
  }).join('');

  return `<section class="learn-quiz" data-quiz-root="${escapeHtml(quizId)}" aria-label="Topic quiz">
    <div class="learn-quiz-toolbar">
      <span class="learn-quiz-score" data-quiz-summary aria-live="polite">0 of ${questions.length} answered (session only — not saved)</span>
      <div class="learn-quiz-actions">
        <button type="button" class="learn-btn learn-btn-save" data-quiz-save hidden disabled>Save attempt</button>
        <button type="button" class="learn-btn" data-quiz-reset>Reset quiz</button>
      </div>
    </div>
    <div class="learn-quiz-persistence" data-quiz-persistence aria-live="polite" hidden></div>
    <div class="learn-quiz-list">${cards}</div>
  </section>`;
}

function formatSavedAttemptText(attempt) {
  if (!attempt) return '';
  const pct = Number(attempt.percentage);
  const pctText = Number.isFinite(pct) ? `${pct % 1 === 0 ? pct.toFixed(0) : pct.toFixed(2)}%` : '';
  return `Last saved attempt: ${attempt.score}/${attempt.total_questions}${pctText ? ` (${pctText})` : ''} · self-study`;
}

export function mountQuiz(host, questions = [], options = {}) {
  const root = host?.querySelector?.('[data-quiz-root]');
  if (!root || !Array.isArray(questions) || questions.length === 0) return () => {};

  const isSignedIn = Boolean(options.isSignedIn);
  const onSaveAttempt = typeof options.onSaveAttempt === 'function' ? options.onSaveAttempt : null;
  let lastAttempt = options.lastAttempt || null;
  let savedCurrentAttempt = false;
  let saving = false;

  const questionMap = new Map(questions.map((q) => [q.id, q]));
  const answers = new Map();
  const controller = new AbortController();

  const saveBtn = root.querySelector('[data-quiz-save]');
  const persistenceEl = root.querySelector('[data-quiz-persistence]');

  const computeScore = () => {
    let correct = 0;
    for (const [qId, selectedIndex] of answers.entries()) {
      const q = questionMap.get(qId);
      if (q && selectedIndex === q.correctIndex) correct += 1;
    }
    return { answered: answers.size, correct, total: questions.length };
  };

  const syncSaveUi = (message = null, state = 'info') => {
    if (saveBtn) {
      saveBtn.hidden = !isSignedIn || !onSaveAttempt;
      const canSave = isSignedIn && onSaveAttempt && answers.size === questions.length && !savedCurrentAttempt && !saving;
      saveBtn.disabled = !canSave;
      saveBtn.textContent = saving ? 'Saving…' : savedCurrentAttempt ? 'Saved' : 'Save attempt';
    }
    if (!persistenceEl) return;
    if (!isSignedIn) {
      persistenceEl.hidden = true;
      persistenceEl.textContent = '';
      delete persistenceEl.dataset.state;
      return;
    }
    const text = message || (lastAttempt ? formatSavedAttemptText(lastAttempt) : '');
    if (text) {
      persistenceEl.hidden = false;
      persistenceEl.dataset.state = message ? state : 'info';
      persistenceEl.textContent = text;
    } else {
      persistenceEl.hidden = true;
      persistenceEl.textContent = '';
      delete persistenceEl.dataset.state;
    }
  };

  const updateSummary = () => {
    const summaryEl = root.querySelector('[data-quiz-summary]');
    if (!summaryEl) return;
    const { answered, correct, total } = computeScore();
    const suffix = isSignedIn ? 'self-study' : 'session only — not saved';
    summaryEl.textContent = answered === 0
      ? `0 of ${total} answered (${suffix})`
      : `${answered} of ${total} answered · ${correct} correct (${suffix})`;
  };

  const applyAnswer = (questionId, optionIndex) => {
    const question = questionMap.get(questionId);
    if (!question) return;
    if (!Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex >= question.options.length) return;

    answers.set(questionId, optionIndex);
    savedCurrentAttempt = false;
    const isCorrect = optionIndex === question.correctIndex;

    root.querySelectorAll(`[data-quiz-question="${questionId}"]`).forEach((button) => {
      const idx = Number(button.dataset.optionIndex);
      const selected = idx === optionIndex;
      button.setAttribute('aria-pressed', String(selected));
      button.classList.toggle('is-selected', selected);
      button.classList.toggle('is-correct', selected && isCorrect);
      button.classList.toggle('is-incorrect', selected && !isCorrect);
      button.classList.toggle('is-answer', !isCorrect && idx === question.correctIndex);
    });

    const feedbackEl = root.querySelector(`[data-quiz-feedback="${questionId}"]`);
    if (feedbackEl) {
      feedbackEl.hidden = false;
      feedbackEl.dataset.state = isCorrect ? 'correct' : 'incorrect';
      const correctLabel = question.options[question.correctIndex];
      feedbackEl.innerHTML = `<strong>${isCorrect ? 'Correct.' : 'Not quite.'}</strong> ${!isCorrect ? `<span>Correct answer: <em>${escapeHtml(correctLabel)}</em>. </span>` : ''}<p>${escapeHtml(question.explanation)}</p>`;
    }

    updateSummary();
    syncSaveUi();
  };

  const resetAll = () => {
    answers.clear();
    savedCurrentAttempt = false;
    root.querySelectorAll('[data-quiz-question]').forEach((button) => {
      button.setAttribute('aria-pressed', 'false');
      button.classList.remove('is-selected', 'is-correct', 'is-incorrect', 'is-answer');
    });
    root.querySelectorAll('[data-quiz-feedback]').forEach((feedbackEl) => {
      feedbackEl.hidden = true;
      feedbackEl.innerHTML = '';
      delete feedbackEl.dataset.state;
    });
    updateSummary();
    syncSaveUi();
  };

  const handleSave = async () => {
    if (!isSignedIn || !onSaveAttempt || saving || savedCurrentAttempt) return;
    const { answered, correct, total } = computeScore();
    if (answered < total) {
      syncSaveUi(`Answer all ${total} questions before saving this attempt.`, 'info');
      return;
    }
    saving = true;
    syncSaveUi('Saving quiz attempt…', 'info');
    try {
      const result = await onSaveAttempt({ score: correct, totalQuestions: total });
      saving = false;
      if (result?.ok) {
        savedCurrentAttempt = true;
        lastAttempt = result.attempt || { score: correct, total_questions: total, percentage: Number(((correct / total) * 100).toFixed(2)) };
        syncSaveUi(`Saved: ${formatSavedAttemptText(lastAttempt)}`, 'success');
      } else {
        syncSaveUi(result?.error || 'Could not save quiz attempt. Please try again.', 'error');
      }
    } catch {
      saving = false;
      syncSaveUi('Could not save quiz attempt. Please try again.', 'error');
    }
  };

  root.addEventListener('click', (event) => {
    const saveTarget = event.target.closest('[data-quiz-save]');
    if (saveTarget && root.contains(saveTarget)) {
      handleSave();
      return;
    }
    const resetBtn = event.target.closest('[data-quiz-reset]');
    if (resetBtn && root.contains(resetBtn)) {
      resetAll();
      return;
    }
    const optionBtn = event.target.closest('[data-quiz-question]');
    if (!optionBtn || !root.contains(optionBtn)) return;
    applyAnswer(optionBtn.dataset.quizQuestion, Number(optionBtn.dataset.optionIndex));
  }, { signal: controller.signal });

  if (isSignedIn) {
    updateSummary();
    syncSaveUi();
  }

  return () => {
    controller.abort();
  };
}
