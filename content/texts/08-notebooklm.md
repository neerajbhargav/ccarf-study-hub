# CCAR-F Source 08: Turn this hub into NotebookLM audio and video

NotebookLM turns your sources into podcast-style audio, whiteboard videos, mind maps and flashcards. Google now also shows it as Gemini Notebook at notebook.google.com. This page is the setup, an episode plan mapped to the six days, and copy-paste prompts.

## Set up the notebook (10 minutes)

1. Create a notebook, for example "CCAR-F exam prep".
2. On the Learn page of this hub, select **Download for NotebookLM**. Upload texts 00 to 07 (one combined file works too).
3. Add the official exam guide PDF from the Anthropic Partner Academy certifications page: https://anthropic-partners.skilljar.com/page/partner-certifications
4. Add these YouTube videos as sources (paste each link):
   - Saurav Verma, full course: https://www.youtube.com/watch?v=Fr9Lxc8cotc
   - Manifold, "Study These 10 Topics First": https://www.youtube.com/watch?v=Sj-gkbIDhio
   - SDET Sanjay, 60-question walkthrough: https://www.youtube.com/watch?v=vbL8FxhlPsI
   - Databricks, "How Anthropic Builds Multi-Agent Systems": https://www.youtube.com/watch?v=IPu3HwtQb18
   - "The prompting playbook": https://www.youtube.com/watch?v=G2B0YWuJUgI
   - "Hooks in Claude Code": https://www.youtube.com/watch?v=IkaPHiMDazM
   - "MCP in Claude Code": https://www.youtube.com/watch?v=kkBFmwkDzdo
   - "The CLAUDE.md file": https://www.youtube.com/watch?v=O0FGCxkHM-U
   - "Context Management in Claude Code": https://www.youtube.com/watch?v=eW3oTyfeWZ0
   - "What are skills?": https://www.youtube.com/watch?v=bjdBVZa66oU
   - "Explore, Plan, Code, Commit": https://www.youtube.com/watch?v=xJQuF02NAK8
5. Paste your notebook's link into Account settings in this hub, so every "Listen" item in the plan opens it.

## The episode plan

| ID | Item | Type | When |
|-|-|-|-|
| E1 | How the answer key thinks | Audio, Deep Dive, Default | Day 1 |
| V1 | Domain 1 on a whiteboard | Video, Explainer, Whiteboard | Day 1 or 2 |
| MM | Blueprint mind map | Mind map, all sources | Any day |
| E2 | Domain 1 | Audio, Deep Dive, Default | Day 2 |
| E3 | Domain 2 | Audio, Deep Dive, Default | Day 2 |
| E4 | Domain 3, the most-missed domain | Audio, Deep Dive, Long | Day 3 |
| E5 | Domain 4 | Audio, Deep Dive, Default | Day 3 |
| V2 | Domain 3: where every rule lives | Video, Explainer, Whiteboard | Day 3 |
| E6 | Domain 5 | Audio, Deep Dive, Default | Day 4 |
| E7 | The six scenarios | Audio, Deep Dive, Default | Day 4 |
| IG | One-page cheat sheet | Infographic | Day 4 or 5 |
| FC | Decision flashcards | Flashcards | Any day |
| E8 | Night-before brief | Audio, Brief | Day 5 evening |

**Free-plan limits (observed in December 2026).** Usage is metered in a 5-hour window plus a weekly cap. One audio overview plus one video overview used most of one window, and the scheduling queue took three items before it stopped. Plan on about two generations per window: make E1 and V1 first, then use **Generate later** to queue the next ones.

How to make each item: click the tile (Audio Overview, Video Overview, Flashcards, Infographic), set the format, click **Sources** and tick the listed ones, paste the prompt, then **Generate now** or **Generate later**. If ticking sources is a hassle, leave everything selected; the prompt alone keeps the hosts on topic, just a little less tightly.

## Prompts

### E1. How the answer key thinks (Day 1)
Deep Dive, Default. Sources: 00, 07, guide PDF.

```
Episode on how to think like the answer key for the Claude Certified Architect - Foundations exam (CCAR-F). Explain the format: 60 scenario-based questions, four of six scenarios at random, 120 minutes, a scaled score from 100 to 1,000 with 720 to pass. Explain the five domains and their weights. Then walk through the twelve answer-key rules and the distractor families in source 00. For each rule, pose one short exam-style scenario, pause, then give the answer and explain why the runner-up loses. When sources disagree, the official guide PDF wins.
```

### V1. Domain 1 on a whiteboard (Day 1 or 2)
Video Overview, Explainer, Whiteboard. Sources: 01, guide PDF, the Databricks talk.

```
A whiteboard explainer of Domain 1 of the CCAR-F exam. Draw the agentic loop driven by stop_reason (keep going on tool_use, stop on end_turn); a coordinator that spawns subagents through the Task tool and decides what context each one receives; and where enforcement belongs, with hooks and programmatic prerequisites for rules that must always hold and prompts for preferences. Next to each right design, show the wrong one a distractor would pick and why it loses.
```

### E2. Domain 1 audio (Day 2)
Deep Dive, Default. Sources: 01, guide PDF, the Databricks talk, the Saurav Verma course.

```
Episode on Domain 1 of the CCAR-F exam: agentic architecture and orchestration, 27 percent. Cover the agentic loop driven by stop_reason; coordinator and subagent patterns, where the coordinator owns routing and synthesis and each subagent gets explicit context because it does not inherit the coordinator's history; spawning subagents with the Task tool and allowedTools; parallel versus sequential subagents; programmatic enforcement with hooks and prerequisites versus prompt instructions; session management with --resume, fork_session, or a fresh session seeded with a summary; and task decomposition. After each topic, pose one exam-style scenario, pause, then give the answer and why the runner-up loses. When sources disagree, the official guide PDF wins.
```

### E3. Domain 2 audio (Day 2)
Deep Dive, Default. Sources: 02, guide PDF, MCP in Claude Code.

```
Episode on Domain 2 of the CCAR-F exam: tool design and MCP integration, 18 percent. Cover tool descriptions that state purpose, inputs and when not to use the tool; splitting versus consolidating tools; structured errors with isError and enough context to retry or escalate; telling access failures apart from valid empty results; giving each agent the four or five tools it needs instead of eighteen; tool_choice auto, any and a forced tool; and MCP servers, tools versus resources, project .mcp.json versus user scope, and ${ENV_VAR} expansion for secrets. After each topic, pose one exam-style scenario, pause, then give the answer and why the runner-up loses. When sources disagree, the official guide PDF wins.
```

### E4. Domain 3 audio, long (Day 3)
Deep Dive, Long. Sources: 03, guide PDF, The CLAUDE.md file, Hooks in Claude Code, What are skills?, Explore, Plan, Code, Commit.

```
Episode on Domain 3 of the CCAR-F exam: Claude Code configuration and workflows, 20 percent and the domain candidates miss most. Cover the CLAUDE.md hierarchy and @imports; .claude/rules files with paths frontmatter; custom slash commands in .claude/commands and skills in .claude/skills with SKILL.md frontmatter (context: fork, allowed-tools, argument-hint); a CLAUDE.md preference versus a settings permission rule versus a hook; MCP scopes; plan mode versus direct execution; and Claude Code in CI with claude -p, --output-format json, --json-schema, --max-turns, --max-budget-usd and --append-system-prompt, plus REVIEW.md. Spend extra time on exact flags and file locations. After each topic, pose one exam-style scenario, pause, then give the answer and why the runner-up loses. When sources disagree, the official guide PDF wins.
```

### E5. Domain 4 audio (Day 3)
Deep Dive, Default. Sources: 04, guide PDF, The prompting playbook.

```
Episode on Domain 4 of the CCAR-F exam: prompt engineering and structured output, 20 percent. Cover explicit criteria instead of vague words like "be careful" or "only report important issues"; few-shot examples (2 to 4, covering edge cases and ambiguous inputs) when output is inconsistent; structured output through tool use with a JSON schema, with tool_choice set to "any" or a forced tool, and schema design with required, nullable and enum fields plus "other" or "unclear" values; validation and retry loops that feed back the specific error, and when a retry cannot help because the data is not in the source; the Message Batches API (50 percent cheaper, results within 24 hours, custom_id to match results, no multi-turn tool loop inside one request) versus the synchronous API for blocking work such as pre-merge checks; and multi-instance or multi-pass review with a separate reviewer that lacks the generator's context. After each topic, pose one exam-style scenario, pause, then give the answer and why the runner-up loses. When sources disagree, the official guide PDF wins.
```

### V2. Domain 3 video: where every rule lives (Day 3)
Video Overview, Explainer, Whiteboard. Sources: 03, guide PDF, The CLAUDE.md file, Hooks in Claude Code, What are skills?, MCP in Claude Code, the Manifold video.

```
A visual explainer of where things live in Claude Code, for Domain 3 of the CCAR-F exam. Diagram the CLAUDE.md hierarchy (user ~/.claude/CLAUDE.md, project CLAUDE.md, subdirectory CLAUDE.md) and @imports; .claude/rules files scoped with paths globs; skills in .claude/skills with SKILL.md frontmatter (context: fork, allowed-tools, argument-hint) versus the always-loaded CLAUDE.md; a CLAUDE.md preference versus a settings permission rule (deny wins) versus a hook (PreToolUse exit code 2 blocks the call); MCP servers in a project .mcp.json shared through git versus ~/.claude.json for local and user scope, with ${ENV_VAR} for secrets; plan mode versus direct execution; and a CI pipeline using claude -p with --output-format json, --json-schema, --max-turns, --max-budget-usd and --append-system-prompt, plus REVIEW.md. For each item, show the wrong place a distractor would put the rule and why it loses.
```

### E6. Domain 5 audio (Day 4)
Deep Dive, Default. Sources: 05, guide PDF, Context Management in Claude Code.

```
Episode on Domain 5 of the CCAR-F exam: context management and reliability, 15 percent. Cover keeping critical facts alive in long conversations (a persistent case-facts block instead of progressive summarization, trimming verbose tool output, the lost-in-the-middle effect, sliding windows, and the context cost of tool definitions); escalation triggers (an explicit request for a human, a policy gap, no progress) and why sentiment or the model's self-rated confidence are the wrong triggers; error propagation across agents with structured error context, never silent empty results; context in large codebase exploration (scratchpad files, subagents for verbose exploration, /compact, a fresh session seeded with a summary); human review with stratified sampling and confidence calibrated on labeled data by field and document type; and provenance in multi-source synthesis (keep claim-to-source mappings, report conflicts instead of picking one, include dates). After each topic, pose one exam-style scenario, pause, then give the answer and why the runner-up loses. When sources disagree, the official guide PDF wins.
```

### E7. The six scenarios (Day 4)
Deep Dive, Default. Sources: 06, 00, guide PDF.

```
Walk through the six CCAR-F exam scenarios one at a time: customer support resolution agent, code generation with Claude Code, multi-agent research system, developer productivity with Claude, Claude Code for continuous integration, and structured data extraction. For each, explain the setup, the three or four decisions the exam is most likely to test, and the trap answer for each decision. End each scenario with a 30-second recap the listener can replay the night before. Remind the listener that four of the six scenarios appear at random.
```

### FC. Flashcards (any day)
Sources: 00 to 07 and the guide PDF.

```
Make flashcards that train exam decisions, not definitions. Front: a short scenario or problem. Back: the answer, the rule behind it, and the trap answer it beats. Cover all five domains in proportion to their weights (Domain 1 27, Domain 2 18, Domain 3 20, Domain 4 20, Domain 5 15 percent), with extra cards on Claude Code CLI flags, MCP scopes, tool_choice values, Message Batches API limits, and hook versus prompt versus permission rule.
```

### IG. Infographic (Day 4 or 5)
Sources: 07 and the guide PDF.

```
A one-page visual cheat sheet for the CCAR-F exam: the five domains with their weights, the decision rule for each task statement, and a column of trap answers to avoid. Dense, readable, no decoration.
```

### E8. Night-before brief (Day 5 evening)
Format Brief. Sources: 07, 00.

```
The night-before recap for the CCAR-F exam: the twelve answer-key rules, the most-missed facts (CLI flags, MCP scopes, tool_choice values, Message Batches API limits, hook versus prompt versus permission rule), and pacing for 60 questions in 120 minutes. Calm, fast, no new material.
```

**Skip the Quiz tile.** AI-made questions tend to make the longest option correct, and their answer keys can be confidently wrong. Use the practice exam in this hub and the vetted mocks instead.

## How to use what it makes

- Listen at 1.25x to 1.5x. When a host says something that contradicts the guide or text 07, the guide wins. Hosts sometimes garble flag names.
- The hand icon next to an audio item is Interactive mode: you can cut in and ask the hosts a question mid-episode.
- Keep these prompts in a note inside the notebook, and leave that note unticked as a source so it does not leak into generations.
- Watch the videos at 1x; pause on each diagram and say the rule out loud before the narrator does.
- Open the mind map before each study block and expand only that day's domain.

## Chat prompts that work in the notebook

- `Quiz me on Domain 3, one question at a time, four options, one correct. Wait for my answer, then tell me why the runner-up loses and cite the guide.`
- `I missed this question: [paste]. Which task statement does it test, what rule decides it, and which detail in the question rules out my answer?`
- `Make a table: situation, right layer (prompt, CLAUDE.md, permission rule, hook, code gate), and why the next-closest layer is wrong.`
- `List every Claude Code CLI flag in the guide with one exam-style use for each.`
- `When does --resume beat fork_session, and when does a fresh session with a summary beat both?`

## Caption caveats

YouTube auto-captions garble terms: "Cloud Code" means Claude Code, "claw.md" or "cloud.md" means CLAUDE.md, and "customer ID" can mean custom_id. The guide's wording wins. The guide calls the subagent-spawning tool "Task"; current SDK docs call it "Agent". On the exam, think "Task".
