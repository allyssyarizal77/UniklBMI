import {
  AIActivityLog,
  Course,
  CqiActionItem,
  ItemAnalysisRow,
  Language,
  OutlineSection,
  QuizQuestion,
  QuizSettings,
  ReviewQueueItem,
  StudioVersionSnapshot,
} from '../types';

export const ASSET_URLS = {
  logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDvjnzdsxXiK3QWTBacHy89n5S8e-dGac7hGjtG5O9Gu9Ohqv3n2JbZ2BXVBYUfmA_SbLExKb8aW4m-oKumCpAfEfYUmnR_-nljB0_kveOCOiaFgtplZBCX1mSHxQyrVdviP7qKIs_PphEULuRRtDLpdwnSfN41-a92BQFaSWuMwAkdEfi4GNeSx76H9x987zTTczHHmtT5pG8L73INNpa3l7f0f4JRgeDgTWrl8EA',
  avatarAina:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDoJHBqS607_57g_PtvUf8wESzdslnkiAvlaJA0eNZzaGGOA6yPnV427cza7vCmvDTtU-wjD444fw8nW6u4ytfLp55E7cFciNnITJ-oJKm1xEZ-7lvY879O1kIbXwJb-pxpTWVYgPeqwT6IXGHMg163T2mwP29RvlTaId-dY-Ldsg2STshmFgsqCnoq6Q7pmff3HitYQg3XkrOHH-CHZg476v5CsOhBmZPlcrJLr2Q',
  theveninCircuitDiagram:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuChM_x3ZT4qGa9nNn4EfqvofJkEbhxkjVaguYb-fjTzBQXbtceed62cuzrcdWYWZ6t67ocsVYB1QPWTfJ1dy04SMcXCxuMf8--jJoUk7vR6Dpph8v9IHWK2M29wWANneje2u8hXRGJnxYGkB2r17qOUB4zx-LcY0DWJhV5qXmhL86mPYYlVigNS0WsnbtLubQrTEoAnTUKmyCqo111R8JI9gJI4IGtGOGGWlCdIzc8',
};

export const INITIAL_COURSES: Course[] = [
  {
    id: 'circuit-theory',
    code: 'BEEB 2033',
    title: 'Circuit Theory',
    programme: 'Diploma EEET',
    weekCurrent: 3,
    weekTotal: 14,
    status: 'Published',
    cloAttainment: 80,
    progressPercent: 80,
    semester: 'Feb 2027',
    sections: 'EEET1023 • Section 01 & 02',
    enrolledCount: 142,
  },
  {
    id: 'electronic-devices',
    code: 'BEEB 2043',
    title: 'Electronic Devices',
    programme: 'Diploma EEET',
    weekCurrent: 3,
    weekTotal: 14,
    status: 'Reviewed',
    cloAttainment: 74,
    progressPercent: 74,
    semester: 'Feb 2027',
    sections: 'EEET1043 • Section 01',
    enrolledCount: 98,
  },
  {
    id: 'power-electronics',
    code: 'BEEE 3013',
    title: 'Power Electronics',
    programme: 'B.EngTech Electrical',
    weekCurrent: 2,
    weekTotal: 14,
    status: 'AI draft',
    cloAttainment: null,
    progressPercent: 35,
    semester: 'Feb 2027',
    sections: 'BEEE3013 • Section 01 & 02',
    enrolledCount: 86,
  },
];

export const INITIAL_OUTLINE_SECTIONS: OutlineSection[] = [
  {
    id: 'sec-1',
    number: 1,
    label: '1 Intro',
    status: 'published',
    blocks: [
      {
        id: 'blk-101',
        type: 'heading',
        title: '## Network Simplification Overview',
        body: 'In multi-loop industrial distribution panels and sensor bridge interfaces, engineers rarely need the internal branch currents of every sub-network. Equivalent circuit theorems reduce complex linear networks into a single two-terminal model seen by the load.',
        status: 'published',
      },
      {
        id: 'blk-102',
        type: 'callout',
        title: 'Learning Outcomes Alignment',
        body: 'By the end of Week 3, students can determine V_th, R_th, and I_N across open load terminals (CLO2) and verify maximum power transfer conditions in laboratory simulation (CLO3).',
        status: 'published',
      },
    ],
  },
  {
    id: 'sec-2',
    number: 2,
    label: '2 Theory',
    status: 'ai-unreviewed',
    blocks: [
      {
        id: 'blk-201',
        type: 'heading',
        title: "## Thevenin's Theorem",
        body: 'Any linear two-terminal bilateral DC circuit can be replaced by an equivalent circuit consisting of a single independent voltage source V_th in series with a single equivalent resistor R_th.',
        badge: 'AI draft – unreviewed ✨',
        status: 'ai-unreviewed',
      },
      {
        id: 'blk-202',
        type: 'equation',
        title: 'LaTeX Equation Block',
        body: 'Open-circuit terminal voltage and deactivated-source equivalent resistance:',
        equation: 'V_th = V_oc,     R_th = R_eq',
        badge: 'KaTeX',
        status: 'reviewed',
      },
      {
        id: 'blk-203',
        type: 'callout',
        title: 'SI Unit & Practical Reference',
        body: 'Standard Malaysian single-phase supply: 230 V / 50 Hz mains, 4.7 kΩ load reference.',
        status: 'published',
      },
    ],
  },
  {
    id: 'sec-3',
    number: 3,
    label: '3 Examples',
    status: 'draft',
    blocks: [
      {
        id: 'blk-301',
        type: 'example',
        title: 'Worked Example 1: Resistive Divider Bridge',
        body: 'Given a 12 V DC sensor excitation source with R1 = 4.7 kΩ in series and R2 = 10 kΩ across terminals A–B: deactivate the 12 V source (replace with short circuit), yielding R_th = R1 || R2 = (4.7 × 10) / (4.7 + 10) = 3.20 kΩ, and V_th = 12 × (10 / 14.7) = 8.16 V.',
        equation: 'R_th = (4.7 kΩ || 10 kΩ) = 3.20 kΩ',
        status: 'draft',
      },
    ],
  },
  {
    id: 'sec-4',
    number: 4,
    label: '4 Check Qs',
    status: 'draft',
    blocks: [
      {
        id: 'blk-401',
        type: 'check-question',
        title: 'Quick Check: Source Deactivation Rule',
        body: 'When finding R_th for a circuit containing only independent sources, an ideal voltage source is replaced by a short circuit (0 Ω) and an ideal current source is replaced by an open circuit (∞ Ω).',
        status: 'draft',
      },
    ],
  },
  {
    id: 'sec-5',
    number: 5,
    label: '5 Summary',
    status: 'draft',
    blocks: [
      {
        id: 'blk-501',
        type: 'heading',
        title: '## Week 3 Key Takeaways',
        body: '1. Remove the load resistor R_L before computing V_oc = V_th.\n2. Deactivate all independent sources to calculate R_th = R_eq.\n3. Norton current I_N = V_th / R_th, and maximum power transfer occurs when R_L = R_th.',
        status: 'draft',
      },
    ],
  },
];

export const INITIAL_STUDIO_VERSIONS: StudioVersionSnapshot[] = [
  {
    id: 'v3',
    label: 'v3 — Thevenin Theory Draft (10:42 AM)',
    timestamp: '10:42 AM',
    sections: INITIAL_OUTLINE_SECTIONS,
  },
  {
    id: 'v2',
    label: 'v2 — Added LaTeX Equations (10:15 AM)',
    timestamp: '10:15 AM',
    sections: INITIAL_OUTLINE_SECTIONS.map((s) =>
      s.id === 'sec-2' ? { ...s, blocks: s.blocks.slice(0, 2) } : s
    ),
  },
  {
    id: 'v1',
    label: 'v1 — Initial Outline from PDF (09:50 AM)',
    timestamp: '09:50 AM',
    sections: INITIAL_OUTLINE_SECTIONS.map((s) =>
      s.id === 'sec-2' ? { ...s, blocks: s.blocks.slice(0, 1) } : s
    ),
  },
];

export const INITIAL_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-1',
    number: 1,
    type: 'MCQ',
    bloom: 'Apply',
    difficulty: 'Med',
    clo: 'CLO2',
    marks: 2,
    status: 'Reviewed',
    category: 'AC Resonance',
    prompt:
      'In a series RLC circuit at resonance, what is the phase angle between the applied voltage and the total circuit current?',
    options: ['A. 0° (in phase)', 'B. +90°', 'C. −90°', 'D. 45°'],
    correctOptionIndex: 0,
  },
  {
    id: 'q-2',
    number: 2,
    type: 'NUM',
    bloom: 'Apply',
    difficulty: 'Med',
    clo: 'CLO2',
    marks: 3,
    status: 'Key needs attention',
    category: 'Thevenin Resistance',
    prompt:
      'Calculate the equivalent Thévenin resistance (R_th) seen from terminals A–B when all independent sources are deactivated.',
    correctAnswer: 6.8,
    unit: 'kΩ',
    allowedUnits: ['kΩ', 'Ω', 'MΩ'],
    attentionNote:
      'AI-generated tolerance (±1%) requires lecturer verification against rounding rules.',
  },
  {
    id: 'q-3',
    number: 3,
    type: 'NUM*',
    bloom: 'Apply',
    difficulty: 'Med',
    clo: 'CLO2',
    marks: 2,
    status: 'Reviewed',
    category: 'Circuit Analysis',
    prompt:
      'Calculate the Thevenin equivalent resistance R_th across terminals A-B when R1 = 4.7 kΩ and R2 = 10 kΩ.',
    correctAnswer: 3.2,
    unit: 'kΩ',
    allowedUnits: ['kΩ', 'Ω', 'MΩ'],
    parameterNote: 'parameterised ×50 variants • 4.7 kΩ ±2%',
    hasDiagram: true,
    diagramUrl: ASSET_URLS.theveninCircuitDiagram,
  },
  {
    id: 'q-4',
    number: 4,
    type: 'MCQ',
    bloom: 'Remember',
    difficulty: 'Easy',
    clo: 'CLO2',
    marks: 1,
    status: 'Reviewed',
    category: 'Source Deactivation',
    prompt:
      'When determining the Thévenin resistance R_th of a network with only independent sources, how should an ideal independent current source be replaced?',
    options: [
      'A. Open circuit (infinite resistance)',
      'B. Short circuit (zero resistance)',
      'C. 1 kΩ reference resistor',
      'D. Grounded voltage node',
    ],
    correctOptionIndex: 0,
  },
  {
    id: 'q-5',
    number: 5,
    type: 'MCQ',
    bloom: 'Understand',
    difficulty: 'Easy',
    clo: 'CLO2',
    marks: 2,
    status: 'Reviewed',
    category: 'Maximum Power Transfer',
    prompt:
      'A Thévenin source has V_th = 24 V and R_th = 470 Ω. What value of load resistance R_L extracts maximum average power from the circuit?',
    options: ['A. 235 Ω', 'B. 470 Ω', 'C. 940 Ω', 'D. 0 Ω'],
    correctOptionIndex: 1,
  },
  {
    id: 'q-6',
    number: 6,
    type: 'NUM',
    bloom: 'Apply',
    difficulty: 'Med',
    clo: 'CLO2',
    marks: 2,
    status: 'Reviewed',
    category: 'Norton Equivalent',
    prompt:
      'A circuit has V_th = 15 V and R_th = 3.0 kΩ. Calculate the short-circuit Norton current I_N in mA.',
    correctAnswer: 5.0,
    unit: 'mA',
    allowedUnits: ['mA', 'A', 'µA'],
  },
  {
    id: 'q-7',
    number: 7,
    type: 'MCQ',
    bloom: 'Understand',
    difficulty: 'Easy',
    clo: 'CLO3',
    marks: 1,
    status: 'Reviewed',
    category: 'Transient Circuits',
    prompt:
      'For a series RC circuit with R = 10 kΩ and C = 100 µF, what is the circuit time constant τ?',
    options: ['A. 0.1 s', 'B. 1.0 s', 'C. 10 ms', 'D. 100 s'],
    correctOptionIndex: 1,
  },
  {
    id: 'q-8',
    number: 8,
    type: 'NUM',
    bloom: 'Apply',
    difficulty: 'Med',
    clo: 'CLO3',
    marks: 2,
    status: 'Reviewed',
    category: 'Supernode Analysis',
    prompt:
      'In a DC circuit powered by a 24 V supply, the node voltage V_1 is 14.4 V and V_2 is 9.6 V across a 2.4 kΩ branch resistor. Calculate the branch current from V_1 to V_2 in mA.',
    correctAnswer: 2.0,
    unit: 'mA',
    allowedUnits: ['mA', 'A', 'µA'],
  },
  {
    id: 'q-9',
    number: 9,
    type: 'NUM',
    bloom: 'Analyze',
    difficulty: 'Hard',
    clo: 'CLO3',
    marks: 3,
    status: 'Reviewed',
    category: 'Maximum Power Transfer',
    prompt:
      'Given V_th = 18 V and R_th = 1.5 kΩ, calculate the maximum power P_max delivered to a matched load resistor R_L = R_th in mW.',
    correctAnswer: 54.0,
    unit: 'mW',
    allowedUnits: ['mW', 'W', 'µW'],
  },
  {
    id: 'q-10',
    number: 10,
    type: 'MCQ',
    bloom: 'Analyze',
    difficulty: 'Hard',
    clo: 'CLO3',
    marks: 2,
    status: 'Reviewed',
    category: 'Malaysian Mains Reference',
    prompt:
      'A Malaysian laboratory bench isolation step-down transformer steps 230 V RMS (50 Hz) down to 23 V RMS across a 4.7 kΩ test load. What is the approximate RMS load current?',
    options: ['A. 4.89 mA', 'B. 48.9 mA', 'C. 2.04 mA', 'D. 10.8 mA'],
    correctOptionIndex: 0,
  },
];

export const INITIAL_QUIZ_SETTINGS: QuizSettings = {
  timeMinutes: 15,
  attempts: 2,
  shuffle: true,
  feedbackPolicy: 'After close',
  windowLabel: '14–16 Oct',
  accessScope: 'Enrolled',
};

export const INITIAL_ITEM_ANALYSIS: ItemAnalysisRow[] = [
  {
    id: 'ia-1',
    itemCode: 'Q1',
    topicClo: "Ohm's Law & Power (CLO1)",
    difficultyP: 0.78,
    discriminationD: 0.42,
    status: 'Healthy',
  },
  {
    id: 'ia-2',
    itemCode: 'Q2',
    topicClo: 'KVL Loop Equations (CLO1)',
    difficultyP: 0.64,
    discriminationD: 0.38,
    status: 'Healthy',
  },
  {
    id: 'ia-3',
    itemCode: 'Q3',
    topicClo: 'Supernode Dependent Source (CLO2)',
    difficultyP: 0.16,
    discriminationD: 0.29,
    status: 'Flagged (p < 0.2)',
  },
  {
    id: 'ia-4',
    itemCode: 'Q4',
    topicClo: 'Thevenin Equivalent (CLO2)',
    difficultyP: 0.55,
    discriminationD: 0.46,
    status: 'Healthy',
  },
  {
    id: 'ia-5',
    itemCode: 'Q5',
    topicClo: 'RC Time Constant Graph (CLO3)',
    difficultyP: 0.51,
    discriminationD: 0.14,
    status: 'Flagged (D < 0.2)',
  },
];

export const INITIAL_CQI_ITEMS: CqiActionItem[] = [
  {
    id: 'cqi-1',
    completed: false,
    text: 'Revise Q3 (Supernode Dependent Source) wording and add a worked step-by-step example in Week 2 tutorial slides.',
    meta: 'Target: CLO2 • Owner: Dr. A. Rahman',
  },
  {
    id: 'cqi-2',
    completed: false,
    text: 'Replace Q5 distractor options to improve discrimination index (D < 0.2) before banking for Aug 2027.',
    meta: 'Target: CLO3 • Owner: Course Coordinator',
  },
];

export const INITIAL_AI_LOGS: AIActivityLog[] = [
  {
    id: 'ai-1',
    timestamp: 'Today, 10:42 AM',
    action: 'Generated Theory Block (v3)',
    courseTitle: 'Circuit Theory',
    target: "Week 3: Thevenin's Theorem",
    status: 'Needs Review',
  },
  {
    id: 'ai-2',
    timestamp: 'Today, 10:15 AM',
    action: 'Extracted KaTeX Equations (v2)',
    courseTitle: 'Circuit Theory',
    target: 'Ch3_Thevenin.pdf → V_th, R_th',
    status: 'Verified',
  },
  {
    id: 'ai-3',
    timestamp: 'Yesterday, 4:20 PM',
    action: 'Drafted Parameterised NUM* Variants (×50)',
    courseTitle: 'Circuit Theory',
    target: 'Quiz: W3 Check-in (#3)',
    status: 'Verified',
  },
  {
    id: 'ai-4',
    timestamp: 'Yesterday, 2:05 PM',
    action: 'Generated Week 2 Rectifier Module',
    courseTitle: 'Power Electronics',
    target: 'Week 2: Single-Phase Bridge',
    status: 'Needs Review',
  },
];

export const INITIAL_REVIEW_QUEUE: ReviewQueueItem[] = [
  {
    id: 'rq-1',
    kind: 'AI Draft',
    courseTitle: 'Circuit Theory',
    title: "Week 3: Thevenin's Theorem Theory Block",
    detail: 'Generated from Ch3_Thevenin.pdf • Awaiting lecturer sign-off',
    clo: 'CLO2',
    targetTab: 'studio',
    resolved: false,
  },
  {
    id: 'rq-2',
    kind: 'Quiz Question',
    courseTitle: 'Circuit Theory',
    title: 'Quiz W3 #2 NUM — R_th Tolerance Check',
    detail: 'AI-generated tolerance (±1%) requires verification against rounding rules',
    clo: 'CLO2',
    targetTab: 'quiz-builder',
    resolved: false,
  },
  {
    id: 'rq-3',
    kind: 'Item Analysis',
    courseTitle: 'Circuit Theory',
    title: 'Item Q3 — Supernode Dependent Source (p = 0.16)',
    detail: 'Difficulty index below 0.20 psychometric standard',
    clo: 'CLO2',
    targetTab: 'obe-analytics',
    resolved: false,
  },
  {
    id: 'rq-4',
    kind: 'Item Analysis',
    courseTitle: 'Circuit Theory',
    title: 'Item Q5 — RC Time Constant Graph (D = 0.14)',
    detail: 'Discrimination index below 0.20 psychometric standard',
    clo: 'CLO3',
    targetTab: 'obe-analytics',
    resolved: false,
  },
  {
    id: 'rq-5',
    kind: 'AI Draft',
    courseTitle: 'Power Electronics',
    title: 'Week 2: Uncontrolled Bridge Rectifier Notes',
    detail: '4 AI-generated sections pending initial review',
    clo: 'CLO1',
    targetTab: 'studio',
    resolved: false,
  },
];

export const QUESTION_BANK_TEMPLATES: Omit<QuizQuestion, 'id' | 'number'>[] = [
  {
    type: 'MCQ',
    bloom: 'Apply',
    difficulty: 'Med',
    clo: 'CLO2',
    marks: 2,
    status: 'Reviewed',
    category: 'Thevenin Equivalent',
    prompt:
      'If a linear network has an open-circuit voltage V_oc = 10 V and short-circuit current I_sc = 2.5 mA across terminals A–B, what is R_th?',
    options: ['A. 4.0 kΩ', 'B. 2.5 kΩ', 'C. 25.0 kΩ', 'D. 0.25 kΩ'],
    correctOptionIndex: 0,
  },
  {
    type: 'NUM',
    bloom: 'Analyze',
    difficulty: 'Hard',
    clo: 'CLO3',
    marks: 3,
    status: 'Reviewed',
    category: 'RL Transient',
    prompt:
      'An RL circuit with R = 2.2 kΩ and L = 440 mH is connected to a 12 V DC source at t = 0. Calculate the time constant τ in milliseconds.',
    correctAnswer: 0.2,
    unit: 'ms',
    allowedUnits: ['ms', 's', 'µs'],
  },
  {
    type: 'MCQ',
    bloom: 'Understand',
    difficulty: 'Easy',
    clo: 'CLO2',
    marks: 1,
    status: 'Reviewed',
    category: 'Norton Theorem',
    prompt:
      'In a Norton equivalent circuit, the Norton current source I_N is placed in what configuration relative to R_N?',
    options: [
      'A. In parallel with R_N',
      'B. In series with R_N',
      'C. Across a dependent voltage loop only',
      'D. In series with the load short circuit only',
    ],
    correctOptionIndex: 0,
  },
];

export const COPY: Record<
  Language,
  {
    dashboard: string;
    myCourses: string;
    programmeLibrary: string;
    reviewQueue: string;
    aiActivity: string;
    admin: string;
    goodMorning: string;
    greetingSub: string;
    toReview: string;
    thisWeek: string;
    attention: string;
    inspect: string;
    viewAll: string;
    newCourse: string;
    newCourseSub: string;
    searchPlaceholder: string;
    aiCopilotReady: string;
    obeAligned: string;
    materialStudio: string;
    quizBuilder: string;
    obeAnalytics: string;
    studentPortalPreview: string;
  }
> = {
  EN: {
    dashboard: 'Dashboard',
    myCourses: 'My Courses',
    programmeLibrary: 'Programme Library',
    reviewQueue: 'Review Queue',
    aiActivity: 'AI Activity',
    admin: 'Admin',
    goodMorning: 'Good morning, Aina',
    greetingSub: 'Here is your teaching overview and AI review queue for this week.',
    toReview: 'To review',
    thisWeek: 'This week',
    attention: 'Attention',
    inspect: 'Inspect',
    viewAll: 'View all',
    newCourse: '+ New course',
    newCourseSub: 'Create from syllabus or AI template',
    searchPlaceholder: 'Search courses, CLOs, drafts...',
    aiCopilotReady: 'AI Co-pilot Ready',
    obeAligned: 'OBE & CLO aligned',
    materialStudio: 'AI Material Studio',
    quizBuilder: 'Quiz Builder',
    obeAnalytics: 'OBE Analytics',
    studentPortalPreview: 'Student Quiz Portal',
  },
  BM: {
    dashboard: 'Papan Pemuka',
    myCourses: 'Kursus Saya',
    programmeLibrary: 'Pustaka Program',
    reviewQueue: 'Giliran Semakan',
    aiActivity: 'Aktiviti AI',
    admin: 'Pentadbir',
    goodMorning: 'Selamat pagi, Aina',
    greetingSub: 'Berikut ialah ringkasan pengajaran dan giliran semakan AI anda untuk minggu ini.',
    toReview: 'Untuk disemak',
    thisWeek: 'Minggu ini',
    attention: 'Perhatian',
    inspect: 'Periksa',
    viewAll: 'Lihat semua',
    newCourse: '+ Kursus baharu',
    newCourseSub: 'Cipta daripada silibus atau templat AI',
    searchPlaceholder: 'Cari kursus, CLO, draf...',
    aiCopilotReady: 'Ko-pilot AI Sedia',
    obeAligned: 'Selaras OBE & CLO',
    materialStudio: 'Studio Bahan AI',
    quizBuilder: 'Pembina Kuiz',
    obeAnalytics: 'Analitik OBE',
    studentPortalPreview: 'Portal Kuiz Pelajar',
  },
};
