// Static study data: domains, the six-day plan, videos, resources, and official links.

export const LINKS = {
  register: 'https://anthropic-partners.skilljar.com/claude-certified-architect-foundations-certification',
  certs: 'https://anthropic-partners.skilljar.com/page/partner-certifications',
  faq: 'https://anthropic-partners.skilljar.com/page/faq-certifications',
  eligibility: 'https://anthropic-partners.skilljar.com/page/certification-eligibility',
  basant: 'https://basantchoudhary.github.io/ClaudeCertifiedArchitect/CCA-F/index.html',
  aic: 'https://aicertificates.study/ccar-f',
  udemy: 'https://www.udemy.com/course/anthropic-claude-certified-architect-3-full-practice-exams/',
  notebooklm: 'https://notebooklm.google.com/',
  repo: 'https://github.com/neerajbhargav/ccarf-study-hub',
};

export const EXAM = { questions: 60, minutes: 120, pass: 720, scenarios: '4 of 6' };

export const DOMAINS = [
  { id: 1, key: 'D1', name: 'Agentic architecture', long: 'Agentic Architecture & Orchestration', w: 27 },
  { id: 2, key: 'D2', name: 'Tools and MCP', long: 'Tool Design & MCP Integration', w: 18 },
  { id: 3, key: 'D3', name: 'Claude Code config', long: 'Claude Code Configuration & Workflows', w: 20, note: 'most missed' },
  { id: 4, key: 'D4', name: 'Prompts and output', long: 'Prompt Engineering & Structured Output', w: 20 },
  { id: 5, key: 'D5', name: 'Context and reliability', long: 'Context Management & Reliability', w: 15 },
];

export const TEXTS = [
  { id: '00', slug: '00-blueprint', title: 'The exam, the scoring, and how to think like the answer key', short: 'Exam blueprint', group: 'Start here' },
  { id: '01', slug: '01-domain-1', title: 'Domain 1: Agentic architecture and orchestration', short: 'Domain 1', dom: 1, group: 'The five domains' },
  { id: '02', slug: '02-domain-2', title: 'Domain 2: Tool design and MCP integration', short: 'Domain 2', dom: 2, group: 'The five domains' },
  { id: '03', slug: '03-domain-3', title: 'Domain 3: Claude Code configuration and workflows', short: 'Domain 3', dom: 3, group: 'The five domains' },
  { id: '04', slug: '04-domain-4', title: 'Domain 4: Prompt engineering and structured output', short: 'Domain 4', dom: 4, group: 'The five domains' },
  { id: '05', slug: '05-domain-5', title: 'Domain 5: Context management and reliability', short: 'Domain 5', dom: 5, group: 'The five domains' },
  { id: '06', slug: '06-scenarios', title: 'Playbooks for the six scenarios', short: 'Scenarios', group: 'Scenarios and review' },
  { id: '07', slug: '07-rapid-review', title: 'Rapid review cheat sheet', short: 'Cheat sheet', group: 'Scenarios and review' },
  { id: '08', slug: '08-notebooklm', title: 'Turn this hub into NotebookLM audio and video', short: 'NotebookLM guide', group: 'Plan and tools' },
  { id: '09', slug: '09-six-day-plan', title: 'The six-day plan, with two hands-on labs', short: 'Six-day plan', group: 'Plan and tools' },
];

// Plan item: [id, label, link token, duration]
// Link tokens: reg, text:NN[#anchor], yt:ID[:seconds], px[:mode[:domain]], nb, diary, basant, aic
export const PLAN = [
  { day: 1, title: 'Book the seat, calibrate', hrs: 'about 2 h', items: [
    ['book', 'Book your exam: Partner Academy, Register, Continue to Pearson', 'reg', '15 min'],
    ['read00', 'Read 00: the blueprint and the twelve answer-key rules', 'text:00', '20 min'],
    ['manifold', 'Watch Manifold, "Study These 10 Topics First", at 1.25x', 'yt:Sj-gkbIDhio', '14 min'],
    ['samples', 'Practice: the 12 official samples, with instant feedback', 'px:official', '25 min'],
    ['diary0', 'Log every miss in the mistake diary', 'diary', '5 min'],
    ['saurav1', 'Watch Saurav Verma, 48:22 to 1:47:17, at 1.5x (Domains 1 and 2)', 'yt:Fr9Lxc8cotc:2902', '40 min'],
    ['e1', 'Listen: E1, how the answer key thinks (NotebookLM)', 'nb', 'audio'],
    ['v1', 'Watch: V1, Domain 1 on a whiteboard (NotebookLM)', 'nb', '9 min'],
  ] },
  { day: 2, title: 'Domain 1 and Domain 2', hrs: 'about 2.5 h', items: [
    ['read01', 'Read 01: Domain 1, agentic architecture', 'text:01', '20 min'],
    ['read02', 'Read 02: Domain 2, tools and MCP', 'text:02', '15 min'],
    ['databricks', 'Watch Databricks, "How Anthropic Builds Multi-Agent Systems", at 1.5x', 'yt:IPu3HwtQb18', '12 min'],
    ['hooks', 'Watch "Hooks in Claude Code"', 'yt:IkaPHiMDazM', '3 min'],
    ['mcp', 'Watch "MCP in Claude Code"', 'yt:kkBFmwkDzdo', '4 min'],
    ['drill12', 'Practice: Domain 1 drill (15), then Domain 2 (11). Read every explanation.', 'px:drill:1', '50 min'],
    ['diary1', 'Mistake diary', 'diary', '15 min'],
    ['basant1', 'Basant hub: Customer Support and Multi-Agent Research mind maps, D1 and D2 trap pages', 'basant', '20 min'],
    ['e23', 'Listen: E2 and E3, Domains 1 and 2', 'nb', 'audio'],
  ] },
  { day: 3, title: 'Domain 3 and Domain 4', hrs: 'about 2.75 h', items: [
    ['saurav2', 'Watch Saurav Verma, 1:47:17 to 2:57:38, at 1.5x (Domains 3 to 5)', 'yt:Fr9Lxc8cotc:6437', '47 min'],
    ['claudemd', 'Watch "The CLAUDE.md file"', 'yt:O0FGCxkHM-U', '3 min'],
    ['skills', 'Watch "What are skills?"', 'yt:bjdBVZa66oU', '3 min'],
    ['epcc', 'Watch "Explore, Plan, Code, Commit"', 'yt:xJQuF02NAK8', '3 min'],
    ['lydia', 'Watch Lydia Hallie, 5:00 to 7:30 and 11:30 to 13:30', 'yt:vlfCjWuv4es:300', '5 min'],
    ['review', 'Watch "Claude Code Review, explained", 5:20 to the end', 'yt:ghg9q7ptPtg:320', '2 min'],
    ['read03', 'Read 03: Domain 3, Claude Code configuration', 'text:03', '20 min'],
    ['read04', 'Read 04: Domain 4, prompts and structured output', 'text:04', '15 min'],
    ['drill34', 'Practice: Domain 3 drill (12), then Domain 4 (13)', 'px:drill:3', '45 min'],
    ['labA', 'Optional: Lab A, Claude Code hands on', 'text:09#lab-a-claude-code-configuration-hands-on-30-minutes-optional', '30 min'],
    ['e45', 'Listen: E4 and E5; watch V2 if you made it', 'nb', 'audio'],
  ] },
  { day: 4, title: 'Domain 5, scenarios, Mock 1', hrs: 'about 3 h', items: [
    ['read05', 'Read 05: Domain 5, context and reliability', 'text:05', '15 min'],
    ['read06', 'Read 06: playbooks for the six scenarios', 'text:06', '20 min'],
    ['ctx', 'Watch "Context Management in Claude Code"', 'yt:eW3oTyfeWZ0', '4 min'],
    ['drill5', 'Practice: Domain 5 drill (9)', 'px:drill:5', '15 min'],
    ['mock1', 'Mock 1: Basant Mock #8, 60 questions written for v1.2. Timed, no notes, phone away.', 'basant', '120 min'],
    ['e67', 'Listen: E6 and E7, Domain 5 and the six scenarios', 'nb', 'audio'],
  ] },
  { day: 5, title: 'Mock 2 and repair', hrs: 'about 3.5 h',
    gate: 'Both mocks at <b>85%+</b>: sit the exam. Both under <b>75%</b>: move it a week (OnVUE allows changes up to 1 hour before, same price). In between: spend the evening on your two weakest domains.',
    items: [
      ['rev1', 'Review every Mock 1 miss into the diary', 'diary', '40 min'],
      ['mock2', 'Mock 2: AI Certificates Form 1, 60 questions, timed', 'aic', '120 min'],
      ['rev2', 'Review Mock 2 misses, then "Retry my misses" in the practice exam', 'px:misses', '50 min'],
      ['read07', 'Read 07, the rapid review, then your diary', 'text:07', '20 min'],
      ['e8', 'Listen: E8, the night-before brief', 'nb', 'audio'],
    ] },
  { day: 6, title: 'Exam day', hrs: 'about 40 min of review', items: [
    ['sat07', 'Read 07 once more. Nothing new today.', 'text:07', '15 min'],
    ['satdiary', 'Skim your mistake diary', 'diary', '15 min'],
    ['satsamples', 'Official samples one more time', 'px:official', '10 min'],
    ['checkin', 'Check in 30 minutes early with the ID that matches your Pearson profile', '', ''],
    ['pace', 'Pace: 2 minutes a question, flag past 2.5 minutes, keep 10 minutes for flags', '', ''],
  ] },
];

export const PLAN_ITEMS = PLAN.flatMap(d => d.items.map(i => i[0]));

export const VIDEOS = [
  { id: 'Sj-gkbIDhio', t: 'Study These 10 Topics First (CCAR-F)', ch: 'Manifold AI Learning', dur: '17:26', how: 'Whole video at 1.25x. The only one built around guide v1.2.', dom: ['All'], pill: 'Start here' },
  { id: 'Fr9Lxc8cotc', t: 'Claude Certified Architect, Foundations: full course', ch: 'Saurav Verma', dur: '3:50:39', how: 'Skip to 48:22. Watch to 2:57:38 at 1.5x, then the practice sets to 3:48:54 at 1x.', start: 2902, dom: ['All'], pill: 'Backbone' },
  { id: 'vbL8FxhlPsI', t: 'Practice exam: 60 scenario questions explained', ch: 'SDET Sanjay', dur: '2:15:33', how: 'Use as a mock: pause before each answer. Covers REVIEW.md, permission rules and system-prompt flags.', dom: ['All'], pill: 'Mock' },
  { id: 'IPu3HwtQb18', t: 'How Anthropic Builds Multi-Agent Systems', ch: 'Databricks', dur: '17:55', how: 'Whole talk at 1.5x. Start with one agent; add agents only for a reason.', dom: ['D1'] },
  { id: 'IkaPHiMDazM', t: 'Hooks in Claude Code', ch: 'Claude', dur: '3:21', how: 'Whole video. Hooks are deterministic; exit code 2 blocks.', dom: ['D1', 'D3'] },
  { id: 'kkBFmwkDzdo', t: 'MCP in Claude Code', ch: 'Claude', dur: '3:37', how: 'Whole video. Local, project and user scopes; .mcp.json in the repo.', dom: ['D2'] },
  { id: 'O0FGCxkHM-U', t: 'The CLAUDE.md file', ch: 'Claude', dur: '3:01', how: 'Whole video. Project vs user CLAUDE.md, @imports.', dom: ['D3'] },
  { id: 'bjdBVZa66oU', t: 'What are skills?', ch: 'Claude', dur: '2:54', how: 'Whole video. Skills load on demand; CLAUDE.md loads every time.', dom: ['D3'] },
  { id: 'xJQuF02NAK8', t: 'Explore, Plan, Code, Commit', ch: 'Claude', dur: '3:11', how: 'Whole video. Plan mode cannot edit files.', dom: ['D3'] },
  { id: 'vlfCjWuv4es', t: 'Rethinking Claude Code best practices', ch: 'Lydia Hallie, AI Engineer', dur: '17:31', how: 'Only 5:00 to 7:30 and 11:30 to 13:30. Deny rules vs hooks vs prompts.', start: 300, dom: ['D3'] },
  { id: 'ghg9q7ptPtg', t: 'Claude Code Review, explained', ch: 'Claude', dur: '6:57', how: 'Only 5:20 to the end, for REVIEW.md.', start: 320, dom: ['D3'] },
  { id: 'G2B0YWuJUgI', t: 'The prompting playbook', ch: 'Claude', dur: '33:49', how: 'At 1.5x. Debugging a billing-support prompt, like Scenario 1.', dom: ['D4', 'D5'] },
  { id: 'eW3oTyfeWZ0', t: 'Context Management in Claude Code', ch: 'Claude', dur: '3:30', how: 'Whole video. /compact vs /clear, subagents that return summaries.', dom: ['D5'] },
  { id: 'kY9z4hiH4nk', t: 'How I passed the new Claude Architect exam', ch: 'Chance Xie', dur: '15:50', how: 'At 1.5x for what the exam feels like. Recorded before guide v1.2.', dom: ['All'], pill: 'Optional' },
  { id: 'mWvtOHlZM-I', t: 'Tool, skill, or subagent?', ch: 'Claude', dur: '45:06', how: 'Optional, at 1.5x. Splitting a 402-line prompt.', dom: ['D1', 'D2', 'D3'], pill: 'Optional' },
  { id: 'ysPbXH0LpIE', t: 'Prompting 101', ch: 'Anthropic', dur: '24:52', how: 'Optional, at 1.5x. An extraction example, like Scenario 6.', dom: ['D4'], pill: 'Optional' },
];

export const RESOURCES = [
  { t: 'Basant Choudhary CCA-F hub', u: LINKS.basant, tag: 'Mock 1 · Day 4', d: 'Free, no signup. Mock #8 is written for guide v1.2. Scenario mind maps and trap pages.' },
  { t: 'AI Certificates', u: LINKS.aic, tag: 'Mock 2 · Day 5', d: 'Form 1 is free (60 questions) with the hardest distractors of the free sets. Shows the most-picked wrong answer.' },
  { t: 'Frank Kane practice exams (Udemy)', u: LINKS.udemy, tag: 'Optional, paid', d: '360 more questions for extra volume.' },
  { t: 'Official exam guide and certification pages', u: LINKS.certs, tag: 'Source', d: 'Anthropic Partner Academy. The guide is the final word when anything here disagrees.' },
  { t: 'Certification FAQ', u: LINKS.faq, tag: 'Source', d: 'Registration, Pearson sign-in, rescheduling and exam-day rules.' },
];

export const EXAM_DAY = [
  ['ed-seat', 'Plan about 135 minutes at your seat: check-in and instructions, the 120-minute exam, a short survey. Your score shows on screen at the end.'],
  ['ed-id', 'Check-in opens 30 minutes before the appointment. The name on your Pearson profile must match your government ID exactly, or you cannot test and the fee is forfeited.'],
  ['ed-pc', 'Use a personal computer on a normal network. Corporate networks and managed laptops can block OnVUE. Run Pearson\'s system test beforehand on the same setup.'],
  ['ed-move', 'OnVUE appointments can be rescheduled or cancelled up to one hour before the start; test centers need 48 hours.'],
  ['ed-read', 'Read the last line of each question first. Strike two options, then find the detail that rules out the runner-up.'],
  ['ed-pace', 'Pace: 2 minutes a question. Flag anything past 2.5 minutes and keep 10 minutes for flags.'],
];
