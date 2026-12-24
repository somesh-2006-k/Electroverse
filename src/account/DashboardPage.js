import { getAuthState, getDisplayName, subscribeAuth } from '../services/authService.js';
import {
  getProgressState,
  getRecentQuizAttempts,
  retryProgressSync,
  subscribeProgress,
} from '../services/progressService.js';
import { LEARNING_SUBJECTS, findLesson, findSubject } from '../learning/curriculum.js';

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
})[c]);

function formatAttemptDate(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

function formatPercentage(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  const clamped = Math.max(0, Math.min(100, num));
  return `${clamped % 1 === 0 ? clamped.toFixed(0) : clamped.toFixed(1)}%`;
}

export function resolveQuizTitle(attempt) {
  const rawQuizId = String(attempt?.quiz_id || '');
  const parts = rawQuizId.split(':');
  if (parts.length === 2 && parts[0] && parts[1]) {
    const found = findLesson(parts[0], parts[1]);
    if (found) {
      return {
        subjectTitle: found.subject.title,
        lessonTitle: found.lesson.title,
        href: `#/learn/${encodeURIComponent(found.subject.id)}/${encodeURIComponent(found.lesson.id)}`,
      };
    }
  }
  const subj = attempt?.subject_id ? findSubject(attempt.subject_id) : null;
  return {
    subjectTitle: subj ? subj.title : (attempt?.subject_id || 'Curriculum'),
    lessonTitle: parts[1] || rawQuizId || 'Saved quiz',
    href: subj ? `#/learn/${encodeURIComponent(subj.id)}` : '#/learn',
  };
}

export function computeDashboardMetrics(subjects = LEARNING_SUBJECTS, completedSet = new Set()) {
  const list = Array.isArray(subjects) ? subjects : [];
  let totalLessons = 0;
  let completedLessons = 0;
  let nextLesson = null;

  const subjectRows = list.map((subject) => {
    const lessons = Array.isArray(subject?.lessons) ? subject.lessons : [];
    const total = lessons.length;
    let completed = 0;
    for (const lesson of lessons) {
      if (lesson?.id && completedSet?.has?.(lesson.id)) {
        completed += 1;
      } else if (!nextLesson && lesson?.id) {
        nextLesson = {
          subjectId: subject.id,
          subjectTitle: subject.title,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          level: lesson.level || '',
          href: `#/learn/${encodeURIComponent(subject.id)}/${encodeURIComponent(lesson.id)}`,
        };
      }
    }
    totalLessons += total;
    completedLessons += completed;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return {
      id: subject.id,
      order: subject.order || '',
      title: subject.title,
      shortDescription: subject.shortDescription || '',
      total,
      completed,
      percent,
      allComplete: total > 0 && completed === total,
    };
  });

  const overallPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  const isEmptyCurriculum = totalLessons === 0;
  const isAllComplete = !isEmptyCurriculum && completedLessons === totalLessons;

  return {
    totalLessons,
    completedLessons,
    overallPercent,
    isEmptyCurriculum,
    isAllComplete,
    nextLesson,
    subjectRows,
  };
}

export function renderDashboardMarkup({
  authState = getAuthState(),
  progressState = getProgressState(),
  subjects = LEARNING_SUBJECTS,
  recentAttempts = null,
} = {}) {
  const user = authState?.user || null;

  if (!user) {
    return `<section class="pb-wrap dash-page">
      <div class="breadcrumb"><a href="#/">Home</a><span>/</span><span>Dashboard</span></div>
      <div class="dash-guest-card">
        <span class="pb-eyebrow"><i class="pb-dot" aria-hidden="true"></i> LEARNING DASHBOARD</span>
        <h1>Sign in to track your progress.</h1>
        <p>Your personal dashboard shows completed lessons across all 6 subjects, your next recommended lesson, and your recent saved quiz attempts. Browsing components, 3D models, simulations, and lessons always works without an account.</p>
        <div class="dash-guest-actions">
          <a class="pb-btn pb-btn-primary" href="#/login?next=/dashboard">Log in to dashboard <span aria-hidden="true">→</span></a>
          <a class="pb-btn pb-btn-secondary" href="#/learn">Continue as guest <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </section>`;
  }

  const displayName = getDisplayName(user);
  const progressMatchesUser = progressState?.userId === user.id;
  const isLoading = !progressMatchesUser || Boolean(progressState?.loading) || (!progressState?.loaded && !progressState?.error);
  const hasError = progressMatchesUser && Boolean(progressState?.error) && !progressState?.loading;
  const isReady = progressMatchesUser && Boolean(progressState?.loaded) && !hasError;

  const safeCompletedSet = isReady ? (progressState.completedLessons || new Set()) : new Set();
  const metrics = computeDashboardMetrics(subjects, safeCompletedSet);
  const attempts = isReady
    ? (Array.isArray(recentAttempts) ? recentAttempts.slice(0, 10) : getRecentQuizAttempts(10))
    : [];

  const statusBanner = isLoading
    ? `<div class="dash-status" role="status" aria-live="polite" data-dash-loading>
        <span class="pb-dot" aria-hidden="true"></span>
        <span>Loading your saved learning progress… You can keep browsing lessons below.</span>
      </div>`
    : hasError
      ? `<div class="dash-status dash-status-error" role="alert" data-dash-error>
          <span>${escapeHtml(progressState.error || 'Could not load saved learning progress.')}</span>
          <button type="button" class="pb-btn pb-btn-secondary dash-retry-btn" data-dash-retry>Retry</button>
        </div>`
      : '';

  const overallValue = isReady ? `${metrics.completedLessons} / ${metrics.totalLessons}` : '—';
  const overallPercentText = isReady ? `${metrics.overallPercent}%` : (isLoading ? 'Loading…' : 'Unavailable');
  const barWidth = isReady ? metrics.overallPercent : 0;

  let continueCardHtml;
  if (isLoading) {
    continueCardHtml = `<section class="dash-card dash-continue" aria-labelledby="dash-continue-heading">
      <span class="pb-eyebrow">CONTINUE LEARNING</span>
      <h2 id="dash-continue-heading">Checking your next lesson…</h2>
      <p>Lesson links in the subject list below remain available while progress loads.</p>
      <a class="pb-btn pb-btn-secondary" href="#/learn">Browse Learning Centre <span aria-hidden="true">↗</span></a>
    </section>`;
  } else if (hasError) {
    continueCardHtml = `<section class="dash-card dash-continue" aria-labelledby="dash-continue-heading">
      <span class="pb-eyebrow pb-eyebrow-copper">CONTINUE LEARNING</span>
      <h2 id="dash-continue-heading">Progress temporarily unavailable</h2>
      <p>Saved completion could not be verified right now. Retry above, or open any lesson directly.</p>
      <a class="pb-btn pb-btn-secondary" href="#/learn">Open Learning Centre <span aria-hidden="true">↗</span></a>
    </section>`;
  } else if (metrics.isEmptyCurriculum) {
    continueCardHtml = `<section class="dash-card dash-continue" aria-labelledby="dash-continue-heading">
      <span class="pb-eyebrow">CONTINUE LEARNING</span>
      <h2 id="dash-continue-heading">No published lessons available</h2>
      <p>Explore the component library or live CircuitJS1 simulations while lessons are prepared.</p>
      <a class="pb-btn pb-btn-secondary" href="#/components">Browse components <span aria-hidden="true">↗</span></a>
    </section>`;
  } else if (metrics.isAllComplete) {
    continueCardHtml = `<section class="dash-card dash-continue is-complete" aria-labelledby="dash-continue-heading">
      <span class="pb-eyebrow">ALL LESSONS COMPLETE</span>
      <h2 id="dash-continue-heading">You completed all ${metrics.totalLessons} published lessons.</h2>
      <p>Revisit any topic to review worked examples and quizzes, or experiment inside the live CircuitJS1 simulator.</p>
      <div class="dash-inline-actions">
        <a class="pb-btn pb-btn-primary" href="#/simulation">Open CircuitJS1 <span aria-hidden="true">→</span></a>
        <a class="pb-btn pb-btn-secondary" href="#/learn">Review subjects <span aria-hidden="true">↗</span></a>
      </div>
    </section>`;
  } else {
    const next = metrics.nextLesson;
    continueCardHtml = `<section class="dash-card dash-continue" aria-labelledby="dash-continue-heading">
      <span class="pb-eyebrow">${metrics.completedLessons === 0 ? 'START LEARNING' : 'CONTINUE LEARNING'}</span>
      <h2 id="dash-continue-heading">${escapeHtml(next.lessonTitle)}</h2>
      <p>${escapeHtml(next.subjectTitle)}${next.level ? ` · ${escapeHtml(next.level)}` : ''}</p>
      <a class="pb-btn pb-btn-primary" href="${next.href}">${metrics.completedLessons === 0 ? 'Start first lesson' : 'Resume lesson'} <span aria-hidden="true">→</span></a>
    </section>`;
  }

  const subjectCardsHtml = metrics.subjectRows.map((row) => {
    const countLabel = isReady
      ? `${row.completed} / ${row.total}`
      : (isLoading ? 'Loading…' : '—');
    const pctLabel = isReady ? `${row.percent}%` : '—';
    const width = isReady ? row.percent : 0;
    return `<a class="dash-subject-card${isReady && row.allComplete ? ' is-complete' : ''}" href="#/learn/${encodeURIComponent(row.id)}">
      <div class="dash-subject-top">
        <span class="dash-subject-num">${escapeHtml(row.order || '·')}</span>
        <span class="dash-subject-count">${countLabel}</span>
      </div>
      <h3>${escapeHtml(row.title)}</h3>
      <div class="dash-bar" aria-hidden="true"><span style="width:${width}%"></span></div>
      <div class="dash-subject-foot">
        <span>${isReady ? (row.allComplete ? 'Complete' : `${row.total - row.completed} remaining`) : `${row.total} lessons`}</span>
        <strong>${pctLabel}</strong>
      </div>
    </a>`;
  }).join('');

  let attemptsHtml;
  if (isLoading) {
    attemptsHtml = '<div class="dash-empty-box"><p>Loading recent saved quiz attempts…</p></div>';
  } else if (hasError) {
    attemptsHtml = `<div class="dash-empty-box"><p>Saved quiz history could not be loaded right now.</p><button type="button" class="pb-btn pb-btn-secondary" data-dash-retry>Retry</button></div>`;
  } else if (attempts.length === 0) {
    attemptsHtml = `<div class="dash-empty-box">
      <p>No saved quiz attempts yet. Complete a lesson quiz and click <strong>Save attempt</strong> to record your self-study score here.</p>
      <a class="pb-inline-link" href="#/learn">Go to Learning Centre <span aria-hidden="true">→</span></a>
    </div>`;
  } else {
    const rows = attempts.map((attempt) => {
      const resolved = resolveQuizTitle(attempt);
      return `<tr>
        <td>
          <a class="dash-attempt-link" href="${resolved.href}">${escapeHtml(resolved.lessonTitle)}</a>
          <small class="dash-attempt-subject">${escapeHtml(resolved.subjectTitle)}</small>
        </td>
        <td class="dash-mono">${escapeHtml(`${attempt.score} / ${attempt.total_questions}`)}</td>
        <td class="dash-mono">${escapeHtml(formatPercentage(attempt.percentage))}</td>
        <td class="dash-mono dash-date">${escapeHtml(formatAttemptDate(attempt.created_at))}</td>
      </tr>`;
    }).join('');
    attemptsHtml = `<div class="dash-table-wrap">
      <table class="dash-table">
        <thead><tr><th>Lesson</th><th>Score</th><th>Percentage</th><th>Date</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
  }

  return `<section class="pb-wrap dash-page">
    <div class="breadcrumb"><a href="#/">Home</a><span>/</span><span>Dashboard</span></div>
    <header class="dash-header">
      <div>
        <span class="pb-eyebrow"><i class="pb-dot" aria-hidden="true"></i> LEARNING DASHBOARD</span>
        <h1>Welcome back, ${escapeHtml(displayName)}.</h1>
        <p>Track lesson completion and recent self-study quiz attempts stored securely in your account.</p>
      </div>
      <div class="dash-kpi-card" aria-live="polite">
        <span class="pb-eyebrow pb-eyebrow-muted">OVERALL COMPLETION</span>
        <div class="dash-kpi-row">
          <strong>${overallValue}</strong>
          <span>${overallPercentText}</span>
        </div>
        <div class="dash-bar dash-bar-lg" role="progressbar" aria-label="Overall lesson completion" aria-valuemin="0" aria-valuemax="100" ${isReady ? `aria-valuenow="${metrics.overallPercent}"` : ''}><span style="width:${barWidth}%"></span></div>
      </div>
    </header>

    ${statusBanner}

    <div class="dash-top-grid">
      ${continueCardHtml}
      <section class="dash-card dash-meta-card" aria-labelledby="dash-scope-heading">
        <span class="pb-eyebrow pb-eyebrow-muted">DATA SCOPE</span>
        <h2 id="dash-scope-heading">Self-study progress only</h2>
        <p>Counts reflect published Electroverse lessons saved to your account. Quiz attempts are client-computed self-study records, not proctored exam grades.</p>
        <a class="pb-inline-link" href="#/learn">Open full curriculum <span aria-hidden="true">↗</span></a>
      </section>
    </div>

    <section class="dash-section" aria-labelledby="dash-subjects-heading">
      <div class="dash-section-head">
        <div>
          <span class="pb-eyebrow">CURRICULUM</span>
          <h2 id="dash-subjects-heading">Progress by subject</h2>
        </div>
        <span class="dash-section-meta">${metrics.subjectRows.length} subjects · ${metrics.totalLessons} published lessons</span>
      </div>
      <div class="dash-subject-grid">${subjectCardsHtml}</div>
    </section>

    <section class="dash-section" aria-labelledby="dash-attempts-heading">
      <div class="dash-section-head">
        <div>
          <span class="pb-eyebrow pb-eyebrow-copper">QUIZ HISTORY</span>
          <h2 id="dash-attempts-heading">Recent saved quiz attempts</h2>
        </div>
        <span class="dash-section-meta">Up to 10 most recent saved attempts</span>
      </div>
      ${attemptsHtml}
    </section>
  </section>`;
}

export function mountDashboardPage(host) {
  const controller = new AbortController();

  const renderNow = () => {
    if (!host.isConnected) return;
    host.innerHTML = renderDashboardMarkup({
      authState: getAuthState(),
      progressState: getProgressState(),
      subjects: LEARNING_SUBJECTS,
    });
  };

  const unsubAuth = subscribeAuth(renderNow);
  const unsubProgress = subscribeProgress(renderNow);

  host.addEventListener('click', (event) => {
    const retryBtn = event.target.closest('[data-dash-retry]');
    if (!retryBtn || !host.contains(retryBtn)) return;
    retryBtn.disabled = true;
    retryProgressSync();
  }, { signal: controller.signal });

  renderNow();

  return () => {
    unsubAuth();
    unsubProgress();
    controller.abort();
    host.replaceChildren();
  };
}
