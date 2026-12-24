import { findComponent } from '../components.js';
import { findSimulationCircuit } from '../simulation/simulationCircuits.js';
import { getAuthState } from '../services/authService.js';
import {
  buildQuizId,
  getCompletedCountForSubject,
  getLatestQuizAttempt,
  getProgressState,
  isLessonCompleted,
  recordQuizAttempt,
  setLessonCompleted,
  subscribeProgress,
} from '../services/progressService.js';
import {
  LEARNING_SUBJECTS,
  findLesson,
  findSubject,
  getAdjacentLessons,
  getCurriculumSummary,
  getSubjectStats,
} from './curriculum.js';
import { listDiagramIds, renderDiagram } from './diagrams.js';
import { mountQuiz, renderQuizMarkup } from './quizEngine.js';

const SUBJECT_PREVIEW_DIAGRAM = Object.freeze({
  'circuit-analysis': 'voltage-divider',
  'analog-electronics': 'opamp-configs',
  'digital-electronics': 'logic-gates-basic',
  'embedded-systems': 'mcu-block',
  'vlsi-fundamentals': 'cmos-inverter',
  'practical-electronics': 'meter-hookup',
});

const SUBJECT_TRACKS = Object.freeze([
  {
    id: 'foundations',
    eyebrow: 'TRACK 01 · FOUNDATIONS',
    title: 'Core Circuit, Analog & Digital Theory',
    subjectIds: ['circuit-analysis', 'analog-electronics', 'digital-electronics'],
  },
  {
    id: 'systems-practice',
    eyebrow: 'TRACK 02 · SYSTEMS & PRACTICE',
    title: 'Embedded, VLSI & Bench Engineering',
    subjectIds: ['embedded-systems', 'vlsi-fundamentals', 'practical-electronics'],
  },
]);

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
})[c]);

function renderComponentChips(slugs = []) {
  const chips = slugs.map((slug) => {
    const component = findComponent(slug);
    if (!component) return '';
    return `<a class="learn-chip" href="#/component/${escapeHtml(component.slug)}">${escapeHtml(component.name)} <span aria-hidden="true">↗</span></a>`;
  }).filter(Boolean);
  return chips.length ? `<div class="learn-chip-row">${chips.join('')}</div>` : '<p class="learn-muted">No catalog components linked yet.</p>';
}

function renderSimulationChips(ids = []) {
  const chips = ids.map((id) => {
    if (id === 'circuit-lab') {
      return '<a class="learn-chip learn-chip-sim" href="#/circuit-lab">Guided Circuit Lab (LED) <span aria-hidden="true">↗</span></a>';
    }
    const sim = findSimulationCircuit(id);
    if (!sim) return '';
    return `<a class="learn-chip learn-chip-sim" href="#/simulation?circuit=${escapeHtml(sim.id)}">Sim ${escapeHtml(sim.number)} · ${escapeHtml(sim.name)} <span aria-hidden="true">↗</span></a>`;
  }).filter(Boolean);
  return chips.length ? `<div class="learn-chip-row">${chips.join('')}</div>` : '<p class="learn-muted">No interactive simulation linked to this subject yet.</p>';
}

export function renderLearningHubMarkup() {
  const summary = getCurriculumSummary();
  const diagramCount = listDiagramIds().length;

  const isSignedIn = Boolean(getAuthState().user && getProgressState().userId);
  const progress = getProgressState();

  const renderSubjectCard = (subject) => {
    const stats = getSubjectStats(subject);
    const doneCount = isSignedIn ? getCompletedCountForSubject(subject) : 0;
    const statusLabel = stats.lessonCount > 0
      ? `${stats.lessonCount} ${stats.lessonCount === 1 ? 'LESSON' : 'LESSONS'}`
      : `SCHEDULED · PHASE ${escapeHtml(subject.targetPhase)}`;
    const statusClass = stats.lessonCount > 0 ? 'is-ready' : 'is-scheduled';
    const previewId = SUBJECT_PREVIEW_DIAGRAM[subject.id];
    const previewSvg = previewId ? renderDiagram(previewId, { title: `${subject.title} technical preview` }) : '';

    return `<a class="learn-subject-card" href="#/learn/${escapeHtml(subject.id)}">
      <div class="learn-subject-top">
        <span class="learn-subject-num">${escapeHtml(subject.order)}</span>
        <span class="learn-status-badge ${statusClass}">${statusLabel}</span>
      </div>
      ${previewSvg ? `<div class="learn-card-preview" aria-hidden="true">${previewSvg}</div>` : ''}
      <h2>${escapeHtml(subject.title)}</h2>
      <p>${escapeHtml(subject.shortDescription)}</p>
      <div class="learn-subject-meta">
        <span>${stats.lessonCount} published · ${stats.problemCount} examples</span>
        <span>${isSignedIn ? `${doneCount}/${stats.lessonCount} completed` : `${stats.quizCount} quiz ${stats.quizCount === 1 ? 'question' : 'questions'}`}</span>
      </div>
      <span class="learn-card-link">Explore subject <span aria-hidden="true">↗</span></span>
    </a>`;
  };

  const tracksHtml = SUBJECT_TRACKS.map((track) => {
    const trackSubjects = track.subjectIds.map((id) => findSubject(id)).filter(Boolean);
    return `<section class="learn-track" aria-labelledby="learn-track-${escapeHtml(track.id)}">
      <div class="learn-track-head">
        <span class="pb-eyebrow ${track.id === 'systems-practice' ? 'pb-eyebrow-copper' : ''}">${escapeHtml(track.eyebrow)}</span>
        <h2 id="learn-track-${escapeHtml(track.id)}">${escapeHtml(track.title)}</h2>
      </div>
      <div class="learn-subject-grid">${trackSubjects.map(renderSubjectCard).join('')}</div>
    </section>`;
  }).join('');

  return `<section class="pb-wrap learn-page learn-page-pb">
    <div class="breadcrumb"><a href="#/">Home</a><span>/</span><span>Learn</span></div>
    <div class="learn-heading">
      <div>
        <span class="pb-eyebrow"><i class="pb-dot" aria-hidden="true"></i> LEARNING CENTRE</span>
        <h1>Structured electronics learning.</h1>
        <p class="learn-intro">Six progressive subjects linking theory, worked calculations, Electroverse’s 45-component catalog, and live CircuitJS1 simulations. All counts below are derived directly from published curriculum modules.</p>
      </div>
      <dl class="learn-summary-stats learn-summary-stats-pb" aria-label="Published curriculum counts">
        <div><dt>Subjects</dt><dd>${summary.subjectCount}</dd></div>
        <div><dt>Lessons</dt><dd>${summary.lessonCount}</dd></div>
        <div><dt>Examples</dt><dd>${summary.problemCount}</dd></div>
        <div><dt>Quiz items</dt><dd>${summary.quizCount}</dd></div>
        <div><dt>Diagrams</dt><dd>${diagramCount}</dd></div>
      </dl>
    </div>

    ${tracksHtml}

    <div class="learn-note-bar learn-note-complete">
      <span class="eyebrow">LEARNING CENTRE · ${summary.publishedSubjectCount} OF ${summary.subjectCount} SUBJECTS PUBLISHED</span>
      <p>${isSignedIn
        ? `Signed-in progress active: ${progress.completedCount} of ${summary.lessonCount} lessons marked complete${progress.loading ? ' (syncing…)' : ''}. Quizzes remain self-study records saved to your account when you click Save attempt. <a class="pb-inline-link" href="#/dashboard">View progress dashboard <span aria-hidden="true">→</span></a>`
        : `All ${summary.subjectCount} core subjects (${summary.lessonCount} lessons, ${summary.problemCount} worked examples, ${summary.quizCount} quiz questions, and ${diagramCount} SVG diagrams) are live and linked to the component catalog and CircuitJS1 simulations. Guest quizzes run statelessly — sign in to save lesson progress and quiz attempts.`}</p>
    </div>
  </section>`;
}

export function renderSubjectMarkup(subject) {
  const stats = getSubjectStats(subject);
  const isSignedIn = Boolean(getAuthState().user && getProgressState().userId);
  const doneCount = isSignedIn ? getCompletedCountForSubject(subject) : 0;
  const lessonSection = subject.lessons.length > 0
    ? `<div class="learn-lesson-list">${subject.lessons.map((lesson, idx) => {
      const done = isSignedIn && isLessonCompleted(lesson.id);
      return `
      <a class="learn-lesson-row${done ? ' is-completed' : ''}" href="#/learn/${escapeHtml(subject.id)}/${escapeHtml(lesson.id)}">
        <span class="learn-lesson-num">${String(idx + 1).padStart(2, '0')}</span>
        <div class="learn-lesson-copy">
          <div class="learn-lesson-meta-row">
            <span class="learn-level-pill">${escapeHtml(lesson.level)}</span>
            ${done ? '<span class="learn-complete-pill">Completed</span>' : ''}
            <span>${lesson.quiz?.length || 0} quiz ${(lesson.quiz?.length || 0) === 1 ? 'question' : 'questions'}</span>
          </div>
          <h3>${escapeHtml(lesson.title)}</h3>
          <p>${escapeHtml(lesson.summary)}</p>
        </div>
        <span class="learn-card-link" aria-hidden="true">↗</span>
      </a>`;
    }).join('')}</div>`
    : `<div class="learn-empty-panel">
      <span class="eyebrow">SCHEDULED · PHASE ${escapeHtml(subject.targetPhase)}</span>
      <h2>Lessons are not published yet.</h2>
      <p>This subject’s core shell is ready. Planned topics are outlined below, and you can explore its linked catalog components and live simulations right now.</p>
    </div>`;

  const plannedTopicList = subject.plannedTopics
    .map((topic, index) => `<li><span>${String(index + 1).padStart(2, '0')}</span><strong>${escapeHtml(topic)}</strong></li>`)
    .join('');

  return `<section class="subpage page-wrap learn-page">
    <div class="breadcrumb"><a href="#/">Home</a><span>/</span><a href="#/learn">Learn</a><span>/</span><span>${escapeHtml(subject.title)}</span></div>
    <div class="learn-heading">
      <div>
        <div class="eyebrow">SUBJECT ${escapeHtml(subject.order)} · ${escapeHtml(subject.progression.join(' → ').toUpperCase())}</div>
        <h1>${escapeHtml(subject.title)}</h1>
        <p class="learn-intro">${escapeHtml(subject.shortDescription)}</p>
      </div>
      <dl class="learn-summary-stats" aria-label="Subject counts">
        <div><dt>Published</dt><dd>${stats.lessonCount}</dd></div>
        <div><dt>${isSignedIn ? 'Completed' : 'Planned topics'}</dt><dd>${isSignedIn ? `${doneCount}/${stats.lessonCount}` : subject.plannedTopics.length}</dd></div>
        <div><dt>Quizzes</dt><dd>${stats.quizCount}</dd></div>
      </dl>
    </div>

    <div class="learn-subject-layout">
      <div class="learn-main-col">
        ${lessonSection}
        <section class="learn-card-panel">
          <div class="eyebrow">CURRICULUM ROADMAP</div>
          <h2>Planned topic sequence</h2>
          <ol class="learn-topic-list">${plannedTopicList}</ol>
        </section>
      </div>

      <aside class="learn-side-col">
        <section class="learn-card-panel">
          <div class="eyebrow">RELATED SIMULATIONS</div>
          <h3>Try it live</h3>
          ${renderSimulationChips(subject.relatedSimulations)}
        </section>
        <section class="learn-card-panel">
          <div class="eyebrow">CATALOG COMPONENTS</div>
          <h3>Parts used in this subject</h3>
          ${renderComponentChips(subject.relatedComponents)}
        </section>
      </aside>
    </div>
  </section>`;
}

export function renderLessonMarkup(subject, lesson) {
  const { previous, next } = getAdjacentLessons(subject, lesson.id);
  const isSignedIn = Boolean(getAuthState().user && getProgressState().userId);
  const completed = isSignedIn && isLessonCompleted(lesson.id);
  const progressBarHtml = isSignedIn
    ? `<div class="learn-progress-bar" data-lesson-progress-bar>
        <button type="button" class="learn-btn learn-progress-btn${completed ? ' is-completed' : ''}" data-lesson-complete-toggle aria-pressed="${completed}">
          ${completed ? '✓ Completed' : 'Mark lesson complete'}
        </button>
        <span class="learn-progress-status" data-lesson-progress-status role="status" aria-live="polite">${completed ? 'Saved to your account.' : 'Click to record completion in your account.'}</span>
      </div>`
    : `<div class="learn-progress-bar learn-progress-guest">
        <span>Sign in to save lesson progress and quiz attempts.</span>
        <a class="pb-inline-link" href="#/login?next=${encodeURIComponent(`/learn/${subject.id}/${lesson.id}`)}">Log in <span aria-hidden="true">→</span></a>
      </div>`;

  const sectionsHtml = (lesson.sections || []).map((section, idx) => `
    <section class="learn-lesson-section" id="lesson-sec-${idx + 1}">
      <h2>${escapeHtml(section.heading)}</h2>
      <p>${escapeHtml(section.body)}</p>
      ${section.bullets?.length ? `<ul class="detail-list">${section.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
      ${section.callout ? `<div class="learn-callout">${escapeHtml(section.callout)}</div>` : ''}
    </section>`).join('');

  const diagramsHtml = (lesson.diagrams || []).map((diag) => {
    const svg = renderDiagram(diag.id, { title: diag.alt || diag.caption });
    if (!svg) return '';
    return `<figure class="learn-diagram-figure">${svg}<figcaption>${escapeHtml(diag.caption)}</figcaption></figure>`;
  }).join('');

  const equationsHtml = (lesson.equations || []).map((eq) => `
    <div class="sim-eq-card">
      <span class="sim-eq-label">${escapeHtml(eq.label)}</span>
      <code class="sim-eq-formula">${escapeHtml(eq.formula)}</code>
      ${eq.variables ? `<p class="learn-eq-vars">${escapeHtml(eq.variables)}</p>` : ''}
      <p>${escapeHtml(eq.note)}</p>
    </div>`).join('');

  const problemsHtml = (lesson.solvedProblems || []).map((prob, index) => `
    <article class="learn-problem-card">
      <div class="learn-problem-head">
        <span class="pb-badge pb-badge-accent">EXAMPLE ${String(index + 1).padStart(2, '0')}</span>
        <span class="learn-problem-label">Worked Calculation</span>
      </div>
      <p class="learn-problem-prompt">${escapeHtml(prob.prompt)}</p>
      ${prob.given ? `<div class="learn-problem-given"><span>GIVEN</span><p>${escapeHtml(prob.given)}</p></div>` : ''}
      <div class="learn-problem-steps-wrap">
        <span class="learn-problem-sublabel">SOLUTION STEPS</span>
        <ol class="learn-problem-steps">${prob.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}</ol>
      </div>
      <div class="learn-problem-answer"><span>FINAL ANSWER</span><strong>${escapeHtml(prob.answer)}</strong></div>
      ${prob.takeaway ? `<p class="learn-problem-takeaway">${escapeHtml(prob.takeaway)}</p>` : ''}
    </article>`).join('');

  const outlineItems = [
    ...(lesson.sections || []).map((sec, idx) => ({ id: `lesson-sec-${idx + 1}`, label: sec.heading })),
    ...(diagramsHtml ? [{ id: 'lesson-diagrams', label: 'Diagrams' }] : []),
    ...(equationsHtml ? [{ id: 'lesson-equations', label: 'Equations' }] : []),
    ...(problemsHtml ? [{ id: 'lesson-examples', label: 'Worked examples' }] : []),
    { id: 'lesson-quiz', label: 'Topic quiz' },
    ...(lesson.summaryTakeaways?.length ? [{ id: 'lesson-takeaways', label: 'Key takeaways' }] : []),
  ];
  const outlineBtns = outlineItems.map(({ id, label }) => `<button type="button" class="ds-toc-link" data-lesson-jump="${escapeHtml(id)}">${escapeHtml(label)}</button>`).join('');

  const navFooter = `<nav class="learn-pager" aria-label="Lesson navigation">
    ${previous ? `<a class="learn-pager-link" href="#/learn/${escapeHtml(subject.id)}/${escapeHtml(previous.id)}"><small>← Previous lesson</small><strong>${escapeHtml(previous.title)}</strong></a>` : '<span></span>'}
    ${next ? `<a class="learn-pager-link is-next" href="#/learn/${escapeHtml(subject.id)}/${escapeHtml(next.id)}"><small>Next lesson →</small><strong>${escapeHtml(next.title)}</strong></a>` : '<span></span>'}
  </nav>`;

  const prereqHtml = (lesson.prerequisites || []).length
    ? `<div class="learn-prereqs"><span class="eyebrow">PREREQUISITES</span><div class="learn-chip-row">${lesson.prerequisites.map((pid) => {
      const target = subject.lessons.find((entry) => entry.id === pid);
      return target
        ? `<a class="learn-chip" href="#/learn/${escapeHtml(subject.id)}/${escapeHtml(target.id)}">${escapeHtml(target.title)}</a>`
        : `<span class="learn-chip">${escapeHtml(pid)}</span>`;
    }).join('')}</div></div>`
    : '';

  return `<article class="pb-wrap learn-page learn-page-pb learn-lesson-page">
    <div class="breadcrumb"><a href="#/">Home</a><span>/</span><a href="#/learn">Learn</a><span>/</span><a href="#/learn/${escapeHtml(subject.id)}">${escapeHtml(subject.title)}</a><span>/</span><span>${escapeHtml(lesson.title)}</span></div>
    <header class="learn-lesson-header">
      <div class="learn-lesson-meta-row">
        <span class="learn-level-pill">${escapeHtml(lesson.level)}</span>
        <span class="pb-eyebrow pb-eyebrow-muted">${escapeHtml(subject.title.toUpperCase())}</span>
      </div>
      <h1>${escapeHtml(lesson.title)}</h1>
      <p class="learn-intro">${escapeHtml(lesson.summary)}</p>
      ${progressBarHtml}
      ${prereqHtml}
      ${lesson.objectives?.length ? `<div class="learn-objectives"><span class="pb-eyebrow">LEARNING OBJECTIVES</span><ul>${lesson.objectives.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}</ul></div>` : ''}
    </header>

    <nav class="ds-section-pills learn-outline-pills" aria-label="Lesson section navigation">${outlineBtns}</nav>

    <div class="learn-lesson-layout">
      <aside class="learn-outline-rail" aria-label="Lesson outline">
        <span class="ds-toc-title">LESSON OUTLINE</span>
        <div class="ds-toc-list">${outlineBtns}</div>
        <a class="ds-back-link" href="#/learn/${escapeHtml(subject.id)}">← ${escapeHtml(subject.title)}</a>
      </aside>

      <div class="learn-main-col">
        ${sectionsHtml}
        ${diagramsHtml ? `<section class="learn-lesson-section" id="lesson-diagrams"><h2>Diagrams &amp; Visual Models</h2><div class="learn-diagram-grid">${diagramsHtml}</div></section>` : ''}
        ${equationsHtml ? `<section class="learn-lesson-section" id="lesson-equations"><h2>Key Equations</h2><div class="sim-eq-grid">${equationsHtml}</div></section>` : ''}
        ${problemsHtml ? `<section class="learn-lesson-section" id="lesson-examples"><h2>Worked Examples</h2><div class="learn-problem-list">${problemsHtml}</div></section>` : ''}
        <section class="learn-lesson-section" id="lesson-quiz">
          <h2>Topic Quiz</h2>
          ${renderQuizMarkup(lesson.quiz, `${subject.id}-${lesson.id}`)}
        </section>
        ${lesson.summaryTakeaways?.length ? `<section class="learn-card-panel" id="lesson-takeaways"><div class="pb-eyebrow">KEY TAKEAWAYS</div><ul class="detail-list">${lesson.summaryTakeaways.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul></section>` : ''}
        ${navFooter}
      </div>

      <aside class="learn-side-col">
        <section class="learn-card-panel">
          <div class="pb-eyebrow">TRY IN SIMULATOR</div>
          <h3>Hands-on experiments</h3>
          ${renderSimulationChips(lesson.relatedSimulations)}
        </section>
        <section class="learn-card-panel">
          <div class="pb-eyebrow pb-eyebrow-copper">RELATED COMPONENTS</div>
          <h3>Explore the hardware</h3>
          ${renderComponentChips(lesson.relatedComponents)}
        </section>
      </aside>
    </div>
  </article>`;
}

function renderNotFound(kind, subjectId) {
  const backHref = subjectId && findSubject(subjectId) ? `#/learn/${escapeHtml(subjectId)}` : '#/learn';
  const backLabel = subjectId && findSubject(subjectId) ? 'Back to subject →' : 'Back to Learning Centre →';
  return `<section class="subpage page-wrap not-found">
    <div class="eyebrow">LEARNING CENTRE · NOT FOUND</div>
    <h1>${escapeHtml(kind)} not found</h1>
    <p>That Learning Centre entry is not available or has not been published yet.</p>
    <a class="button-primary" href="${backHref}">${backLabel}</a>
  </section>`;
}

export function mountLearningCentre(host, { subjectId = null, lessonId = null } = {}) {
  if (!subjectId) {
    host.innerHTML = renderLearningHubMarkup();
    const unsubHub = subscribeProgress(() => {
      if (host.isConnected) host.innerHTML = renderLearningHubMarkup();
    });
    return () => {
      unsubHub();
      host.replaceChildren();
    };
  }

  const subject = findSubject(subjectId);
  if (!subject) {
    host.innerHTML = renderNotFound('Subject', null);
    return () => { host.replaceChildren(); };
  }

  if (!lessonId) {
    host.innerHTML = renderSubjectMarkup(subject);
    const unsubSubject = subscribeProgress(() => {
      if (host.isConnected) host.innerHTML = renderSubjectMarkup(subject);
    });
    return () => {
      unsubSubject();
      host.replaceChildren();
    };
  }

  const found = findLesson(subjectId, lessonId);
  if (!found) {
    host.innerHTML = renderNotFound('Lesson', subjectId);
    return () => { host.replaceChildren(); };
  }

  const quizId = buildQuizId(found.subject.id, found.lesson.id);
  const signedInNow = Boolean(getAuthState().user);
  host.innerHTML = renderLessonMarkup(found.subject, found.lesson);
  const disposeQuiz = mountQuiz(host, found.lesson.quiz, {
    isSignedIn: signedInNow,
    lastAttempt: getLatestQuizAttempt(quizId),
    onSaveAttempt: ({ score, totalQuestions }) => recordQuizAttempt({
      quizId,
      subjectId: found.subject.id,
      score,
      totalQuestions,
    }),
  });
  const outlineController = new AbortController();
  const outlineLinks = [...host.querySelectorAll('[data-lesson-jump]')];
  let toggleBusy = false;

  const syncLessonProgressUi = () => {
    const btn = host.querySelector('[data-lesson-complete-toggle]');
    const statusEl = host.querySelector('[data-lesson-progress-status]');
    if (!btn) return;
    const done = isLessonCompleted(found.lesson.id);
    btn.setAttribute('aria-pressed', String(done));
    btn.classList.toggle('is-completed', done);
    btn.disabled = toggleBusy;
    btn.textContent = toggleBusy ? 'Saving…' : done ? '✓ Completed' : 'Mark lesson complete';
    if (statusEl && !toggleBusy) {
      const pState = getProgressState();
      statusEl.textContent = pState.error
        ? pState.error
        : done
          ? 'Saved to your account.'
          : 'Click to record completion in your account.';
    }
  };

  const unsubLesson = subscribeProgress(() => {
    if (host.isConnected) syncLessonProgressUi();
  });

  host.addEventListener('click', async (event) => {
    const toggleBtn = event.target.closest('[data-lesson-complete-toggle]');
    if (toggleBtn && host.contains(toggleBtn)) {
      if (toggleBusy) return;
      const nextCompleted = !isLessonCompleted(found.lesson.id);
      toggleBusy = true;
      syncLessonProgressUi();
      const res = await setLessonCompleted({
        subjectId: found.subject.id,
        lessonId: found.lesson.id,
        completed: nextCompleted,
      });
      toggleBusy = false;
      const statusEl = host.querySelector('[data-lesson-progress-status]');
      if (!res.ok && statusEl) {
        statusEl.textContent = res.error || 'Could not update lesson completion.';
        statusEl.dataset.state = 'error';
      } else if (statusEl) {
        delete statusEl.dataset.state;
      }
      syncLessonProgressUi();
      return;
    }

    const btn = event.target.closest('[data-lesson-jump]');
    if (!btn || !host.contains(btn)) return;
    const target = host.querySelector(`#${CSS.escape(btn.dataset.lessonJump)}`);
    if (target) {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  }, { signal: outlineController.signal });

  let observer = null;
  if (outlineLinks.length && typeof IntersectionObserver !== 'undefined') {
    const targets = outlineLinks.map((el) => host.querySelector(`#${CSS.escape(el.dataset.lessonJump)}`)).filter(Boolean);
    if (targets.length) {
      const setActive = (id) => outlineLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.lessonJump === id));
      setActive(targets[0].id);
      observer = new IntersectionObserver((entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      }, { rootMargin: '-84px 0px -65% 0px', threshold: 0.01 });
      targets.forEach((t) => observer.observe(t));
    }
  }

  return () => {
    unsubLesson();
    observer?.disconnect();
    outlineController.abort();
    disposeQuiz();
    host.replaceChildren();
  };
}
