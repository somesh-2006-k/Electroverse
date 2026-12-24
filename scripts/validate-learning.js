import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { components } from '../src/components.js';
import { SIMULATION_CIRCUITS } from '../src/simulation/simulationCircuits.js';
import {
  LEARNING_LEVELS,
  LEARNING_SUBJECTS,
  findSubject,
  getCurriculumSummary,
} from '../src/learning/curriculum.js';
import { listDiagramIds, renderDiagram } from '../src/learning/diagrams.js';
import {
  mountLearningCentre,
  renderLearningHubMarkup,
  renderLessonMarkup,
  renderSubjectMarkup,
} from '../src/learning/LearningCentre.js';
import { mountQuiz, renderQuizMarkup } from '../src/learning/quizEngine.js';

const validComponentSlugs = new Set(components.map((c) => c.slug));
const validSimulationIds = new Set([
  'circuit-lab',
  ...SIMULATION_CIRCUITS.filter((c) => c.status === 'implemented').map((c) => c.id),
]);
const validDiagramIds = new Set(listDiagramIds());
const placeholderPattern = /\b(?:tbd|todo|lorem ipsum|coming soon)\b|information\s+to\s+be\s+added/i;

function assertNoPlaceholder(value, label) {
  assert.ok(typeof value === 'string' && value.trim().length > 0, `${label} must be a non-empty string.`);
  assert.ok(!placeholderPattern.test(value), `${label} contains placeholder text: "${value}"`);
}

function validateQuizQuestion(question, label, seenIds) {
  assertNoPlaceholder(question.id, `${label}.id`);
  assert.ok(!seenIds.has(question.id), `Duplicate quiz question ID: ${question.id}`);
  seenIds.add(question.id);
  assertNoPlaceholder(question.question, `${label}.question`);
  assert.ok(Array.isArray(question.options) && question.options.length >= 3, `${label}.options must contain at least 3 choices.`);
  question.options.forEach((opt, idx) => assertNoPlaceholder(opt, `${label}.options[${idx}]`));
  assert.ok(
    Number.isInteger(question.correctIndex) && question.correctIndex >= 0 && question.correctIndex < question.options.length,
    `${label}.correctIndex (${question.correctIndex}) is out of bounds.`,
  );
  assertNoPlaceholder(question.explanation, `${label}.explanation`);
}

export function validateLesson(lesson, subjectId, seenLessonIds = new Set(), seenQuizIds = new Set()) {
  const prefix = `lesson(${subjectId}/${lesson?.id || '?'})`;
  assertNoPlaceholder(lesson.id, `${prefix}.id`);
  assert.ok(!seenLessonIds.has(`${subjectId}:${lesson.id}`), `Duplicate lesson ID in ${subjectId}: ${lesson.id}`);
  seenLessonIds.add(`${subjectId}:${lesson.id}`);
  assert.equal(lesson.subjectId, subjectId, `${prefix}.subjectId must match "${subjectId}".`);
  assert.ok(LEARNING_LEVELS.includes(lesson.level), `${prefix}.level must be one of ${LEARNING_LEVELS.join(', ')}.`);
  assertNoPlaceholder(lesson.title, `${prefix}.title`);
  assertNoPlaceholder(lesson.summary, `${prefix}.summary`);
  assert.ok(Array.isArray(lesson.objectives) && lesson.objectives.length > 0, `${prefix}.objectives must be non-empty.`);
  lesson.objectives.forEach((o, i) => assertNoPlaceholder(o, `${prefix}.objectives[${i}]`));
  assert.ok(Array.isArray(lesson.sections) && lesson.sections.length > 0, `${prefix}.sections must be non-empty.`);
  const seenSectionHeadings = new Set();
  lesson.sections.forEach((sec, i) => {
    assertNoPlaceholder(sec.heading, `${prefix}.sections[${i}].heading`);
    const headingKey = sec.heading.trim().toLowerCase();
    assert.ok(!seenSectionHeadings.has(headingKey), `${prefix} contains duplicate section heading: "${sec.heading}"`);
    seenSectionHeadings.add(headingKey);
    assertNoPlaceholder(sec.body, `${prefix}.sections[${i}].body`);
    if (sec.callout) assertNoPlaceholder(sec.callout, `${prefix}.sections[${i}].callout`);
    if (sec.bullets) sec.bullets.forEach((b, j) => assertNoPlaceholder(b, `${prefix}.sections[${i}].bullets[${j}]`));
  });
  for (const diag of lesson.diagrams || []) {
    assert.ok(validDiagramIds.has(diag.id), `${prefix} references unknown diagram ID: ${diag.id}`);
    assertNoPlaceholder(diag.caption, `${prefix}.diagrams[${diag.id}].caption`);
  }
  for (const slug of lesson.relatedComponents || []) {
    assert.ok(validComponentSlugs.has(slug), `${prefix} references unknown component slug: ${slug}`);
  }
  for (const simId of lesson.relatedSimulations || []) {
    assert.ok(validSimulationIds.has(simId), `${prefix} references unknown simulation ID: ${simId}`);
  }
  for (const eq of lesson.equations || []) {
    assertNoPlaceholder(eq.label, `${prefix}.equations.label`);
    assertNoPlaceholder(eq.formula, `${prefix}.equations.formula`);
    assertNoPlaceholder(eq.note, `${prefix}.equations.note`);
  }
  assert.ok(Array.isArray(lesson.solvedProblems) && lesson.solvedProblems.length >= 2, `${prefix}.solvedProblems must contain at least 2 worked examples.`);
  for (const prob of lesson.solvedProblems) {
    assertNoPlaceholder(prob.prompt, `${prefix}.solvedProblems.prompt`);
    assert.ok(Array.isArray(prob.steps) && prob.steps.length > 0, `${prefix}.solvedProblems.steps must be non-empty.`);
    prob.steps.forEach((s, i) => assertNoPlaceholder(s, `${prefix}.solvedProblems.steps[${i}]`));
    assertNoPlaceholder(prob.answer, `${prefix}.solvedProblems.answer`);
  }
  assert.ok(Array.isArray(lesson.quiz) && lesson.quiz.length >= 3, `${prefix}.quiz must contain at least 3 questions.`);
  lesson.quiz.forEach((q, i) => validateQuizQuestion(q, `${prefix}.quiz[${i}]`, seenQuizIds));
}

// 1. Validate live curriculum (6 subject shells)
assert.equal(LEARNING_SUBJECTS.length, 6, 'Expected 6 Learning Centre subjects.');
const seenSubjectIds = new Set();
const seenLessonKeys = new Set();
const seenQuizIds = new Set();

for (const subject of LEARNING_SUBJECTS) {
  assertNoPlaceholder(subject.id, 'subject.id');
  assert.ok(!seenSubjectIds.has(subject.id), `Duplicate subject ID: ${subject.id}`);
  seenSubjectIds.add(subject.id);
  assertNoPlaceholder(subject.title, `${subject.id}.title`);
  assertNoPlaceholder(subject.shortDescription, `${subject.id}.shortDescription`);
  assert.ok(Array.isArray(subject.plannedTopics) && subject.plannedTopics.length > 0, `${subject.id}.plannedTopics must be non-empty.`);
  subject.plannedTopics.forEach((t, i) => assertNoPlaceholder(t, `${subject.id}.plannedTopics[${i}]`));
  for (const slug of subject.relatedComponents || []) {
    assert.ok(validComponentSlugs.has(slug), `${subject.id} references unknown component slug: ${slug}`);
  }
  for (const simId of subject.relatedSimulations || []) {
    assert.ok(validSimulationIds.has(simId), `${subject.id} references unknown simulation ID: ${simId}`);
  }
  assert.ok(Array.isArray(subject.lessons), `${subject.id}.lessons must be an array.`);
  const subjectLessonIds = new Set(subject.lessons.map((l) => l.id));
  for (const lesson of subject.lessons) {
    validateLesson(lesson, subject.id, seenLessonKeys, seenQuizIds);
    for (const prereq of lesson.prerequisites || []) {
      assert.ok(subjectLessonIds.has(prereq), `${subject.id}/${lesson.id} references unknown prerequisite "${prereq}".`);
    }
  }
}

// Phase 6.4 scope assertions: 5 lessons each across all 6 subjects (30 total)
for (const publishedId of [
  'circuit-analysis',
  'analog-electronics',
  'digital-electronics',
  'embedded-systems',
  'vlsi-fundamentals',
  'practical-electronics',
]) {
  const subj = findSubject(publishedId);
  assert.equal(subj.lessons.length, 5, `${publishedId} must contain 5 published lessons.`);
  for (const l of subj.lessons) {
    assert.ok(l.quiz.length >= 4, `${publishedId}/${l.id} must contain at least 4 quiz questions.`);
  }
}

// 2. Verify no localStorage / persistent tracking anywhere in src/learning/
const learningDir = new URL('../src/learning/', import.meta.url);
const subjectDir = new URL('../src/learning/subjects/', import.meta.url);
const filesToScan = [
  ...(await readdir(learningDir)).filter((f) => f.endsWith('.js')).map((f) => new URL(f, learningDir)),
  ...(await readdir(subjectDir)).filter((f) => f.endsWith('.js')).map((f) => new URL(f, subjectDir)),
];
for (const fileUrl of filesToScan) {
  const src = await readFile(fileUrl, 'utf8');
  assert.ok(!/localStorage|sessionStorage|indexedDB/i.test(src), `${fileUrl.pathname} must remain stateless (no browser storage).`);
}

// 3. Verify all built-in SVG diagram templates render accessible SVG
for (const id of validDiagramIds) {
  const svg = renderDiagram(id);
  assert.ok(svg && svg.includes('<svg') && svg.includes('role="img"') && svg.includes('<title>'), `Diagram "${id}" must return accessible inline SVG.`);
}
assert.equal(renderDiagram('does-not-exist'), null, 'Unknown diagram ID must return null.');

// 4. Test strict lesson validation against a valid fixture + negative cases
const sampleFixture = {
  id: 'fixture-ohms-law',
  subjectId: 'circuit-analysis',
  level: 'Beginner',
  title: 'Fixture Lesson',
  summary: 'Validates lesson rendering and schema enforcement.',
  objectives: ['Check schema validation.'],
  sections: [{ heading: 'Overview', body: 'Test section body.', bullets: ['Point A'], callout: 'Check units.' }],
  diagrams: [{ id: 'kvl-loop', caption: 'KVL loop schematic', alt: 'Closed loop diagram' }],
  equations: [{ label: 'Ohm’s law', formula: 'V = I × R', variables: 'V (volts), I (amps), R (ohms)', note: 'Linear resistors.' }],
  solvedProblems: [
    { prompt: 'Find I for 5 V and 1 kΩ.', given: 'V = 5 V, R = 1 kΩ', steps: ['I = 5 / 1000'], answer: '5 mA', takeaway: 'Check prefixes.' },
    { prompt: 'Find P for 5 V and 5 mA.', given: 'V = 5 V, I = 5 mA', steps: ['P = 5 × 0.005'], answer: '25 mW', takeaway: 'Convert to A.' },
  ],
  relatedComponents: ['resistor'],
  relatedSimulations: ['led-current-limiting'],
  quiz: [
    {
      id: 'fixture-q1',
      question: 'What is 5 V / 1000 Ω?',
      options: ['0.5 mA', '5 mA', '50 mA'],
      correctIndex: 1,
      explanation: 'I = V / R = 5 / 1000 = 0.005 A = 5 mA.',
      difficulty: 'Beginner',
    },
    {
      id: 'fixture-q2',
      question: 'What is the SI unit of resistance?',
      options: ['Volt', 'Ampere', 'Ohm'],
      correctIndex: 2,
      explanation: 'Resistance is measured in ohms (Ω).',
      difficulty: 'Beginner',
    },
    {
      id: 'fixture-q3',
      question: 'Which law relates V, I, and R in a linear resistor?',
      options: ['Ohm’s law', 'Snell’s law', 'Hooke’s law'],
      correctIndex: 0,
      explanation: 'Ohm’s law states V = I × R.',
      difficulty: 'Beginner',
    },
  ],
  summaryTakeaways: ['Verify units before calculating.'],
};
validateLesson(sampleFixture, 'circuit-analysis');

assert.throws(() => validateLesson({ ...sampleFixture, relatedComponents: ['fake-part'] }, 'circuit-analysis'), /unknown component slug/);
assert.throws(() => validateLesson({ ...sampleFixture, relatedSimulations: ['fake-sim'] }, 'circuit-analysis'), /unknown simulation ID/);
assert.throws(() => validateLesson({ ...sampleFixture, diagrams: [{ id: 'fake-diag', caption: 'x' }] }, 'circuit-analysis'), /unknown diagram ID/);
assert.throws(() => validateLesson({ ...sampleFixture, summary: 'TBD later' }, 'circuit-analysis'), /placeholder/);
assert.throws(() => validateLesson({ ...sampleFixture, quiz: [{ ...sampleFixture.quiz[0], options: ['A', 'B'], correctIndex: 0 }, sampleFixture.quiz[1], sampleFixture.quiz[2]] }, 'circuit-analysis'), /at least 3 choices/);
assert.throws(() => validateLesson({ ...sampleFixture, quiz: [{ ...sampleFixture.quiz[0], correctIndex: 4 }, sampleFixture.quiz[1], sampleFixture.quiz[2]] }, 'circuit-analysis'), /out of bounds/);
assert.throws(() => validateLesson({ ...sampleFixture, quiz: [{ ...sampleFixture.quiz[0], explanation: '' }, sampleFixture.quiz[1], sampleFixture.quiz[2]] }, 'circuit-analysis'), /non-empty string/);
assert.throws(() => validateLesson({ ...sampleFixture, solvedProblems: [sampleFixture.solvedProblems[0]] }, 'circuit-analysis'), /at least 2 worked examples/);
assert.throws(() => validateLesson({ ...sampleFixture, quiz: [sampleFixture.quiz[0]] }, 'circuit-analysis'), /at least 3 questions/);

// 5. Verify markup rendering for Hub, Subject, Lesson, and Not-Found
const hubMarkup = renderLearningHubMarkup();
assert.ok(hubMarkup.includes('Digital Electronics') && hubMarkup.includes('VLSI Fundamentals'), 'Hub renders all subjects.');
assert.ok(hubMarkup.includes('<dd>30</dd>'), 'Hub shows 30 published lessons.');
assert.ok(hubMarkup.includes('6 OF 6 SUBJECTS PUBLISHED'), 'Hub reflects all 6 published subjects.');
assert.ok(!hubMarkup.includes('PHASE 6.1 SHELL'), 'Hub no longer displays outdated Phase 6.1 shell bar.');
const subjectMarkup = renderSubjectMarkup(findSubject('circuit-analysis'));
assert.ok(subjectMarkup.includes('Planned topic sequence') && subjectMarkup.includes('#/simulation?circuit=voltage-divider'));
const lessonMarkup = renderLessonMarkup(findSubject('circuit-analysis'), sampleFixture);
assert.ok(lessonMarkup.includes('kvl-loop') || lessonMarkup.includes('Closed loop diagram'));
assert.ok(lessonMarkup.includes('aria-live="polite"'));
assert.ok(lessonMarkup.includes('session only — not saved'));

// 6. Test stateless quiz controller interaction with minimal DOM mock
class MockElement {
  constructor(dataset = {}) {
    this.dataset = dataset;
    this.attrs = {};
    this.classes = new Set();
    this.hidden = false;
    this.innerHTML = '';
    this.textContent = '';
    this.classList = {
      add: (c) => this.classes.add(c),
      remove: (c) => this.classes.delete(c),
      toggle: (c, force) => {
        const on = force !== undefined ? Boolean(force) : !this.classes.has(c);
        if (on) this.classes.add(c); else this.classes.delete(c);
        return on;
      },
      contains: (c) => this.classes.has(c),
    };
  }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return this.attrs[k]; }
}

const optBtns = [0, 1, 2].map((i) => new MockElement({ quizQuestion: 'fixture-q1', optionIndex: String(i) }));
const feedbackEl = new MockElement({ quizFeedback: 'fixture-q1' });
feedbackEl.hidden = true;
const summaryEl = new MockElement();
const resetBtn = new MockElement();
let clickHandler = null;
let abortSignal = null;
const rootEl = {
  contains: () => true,
  addEventListener: (_type, handler, opts) => { clickHandler = handler; abortSignal = opts?.signal; },
  querySelector: (sel) => {
    if (sel === '[data-quiz-summary]') return summaryEl;
    if (sel === '[data-quiz-feedback="fixture-q1"]') return feedbackEl;
    return null;
  },
  querySelectorAll: (sel) => {
    if (sel === '[data-quiz-question="fixture-q1"]' || sel === '[data-quiz-question]') return optBtns;
    if (sel === '[data-quiz-feedback]') return [feedbackEl];
    return [];
  },
};
const hostEl = { querySelector: (sel) => (sel === '[data-quiz-root]' ? rootEl : null) };
const disposeQuiz = mountQuiz(hostEl, sampleFixture.quiz);

// Click wrong answer (index 0)
clickHandler({ target: { closest: (sel) => (sel === '[data-quiz-question]' ? optBtns[0] : null) } });
assert.equal(feedbackEl.hidden, false);
assert.equal(feedbackEl.dataset.state, 'incorrect');
assert.ok(feedbackEl.innerHTML.includes('5 mA'));
assert.ok(optBtns[0].classes.has('is-incorrect'));
assert.ok(optBtns[1].classes.has('is-answer'));
assert.ok(summaryEl.textContent.includes('1 of 3 answered · 0 correct'));

// Click right answer (index 1)
clickHandler({ target: { closest: (sel) => (sel === '[data-quiz-question]' ? optBtns[1] : null) } });
assert.equal(feedbackEl.dataset.state, 'correct');
assert.ok(optBtns[1].classes.has('is-correct'));
assert.ok(summaryEl.textContent.includes('1 of 3 answered · 1 correct'));

// Reset quiz
clickHandler({ target: { closest: (sel) => (sel === '[data-quiz-reset]' ? resetBtn : null) } });
assert.equal(feedbackEl.hidden, true);
assert.ok(summaryEl.textContent.includes('0 of 3 answered'));
disposeQuiz();
assert.equal(abortSignal.aborted, true);

// 7. Test not-found handling via mountLearningCentre
const nfHost = { innerHTML: '', replaceChildren() { this.innerHTML = ''; } };
const disposeNf = mountLearningCentre(nfHost, { subjectId: 'circuit-analysis', lessonId: 'missing' });
assert.ok(nfHost.innerHTML.includes('Lesson not found'));
disposeNf();

// 8. Verify quiz markup contains no fake stats
const rawQuizHtml = renderQuizMarkup(sampleFixture.quiz, 'test');
assert.ok(rawQuizHtml.includes('role="status" aria-live="polite"'));

const summary = getCurriculumSummary();
console.log(`Learning Centre validation passed: ${summary.subjectCount} subjects (${summary.publishedSubjectCount} published), ${summary.lessonCount} lessons, ${summary.problemCount} solved examples, ${summary.quizCount} quiz questions, ${validDiagramIds.size} SVG diagrams, strict validator + stateless quiz engine verified.`);
