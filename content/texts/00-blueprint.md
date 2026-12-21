# CCAR-F Source 00: The exam, the scoring, and how to think like the answer key

Study source for the Claude Certified Architect - Foundations exam (exam code CCAR-F). Built from the official exam guide version 1.2 (effective December 2026) and the Anthropic Partner Academy certification FAQ, checked December 21, 2026. Where current product docs differ from the guide, this pack says so. On exam day, the guide's wording wins, because the questions are written against the guide.

## 1. The exam in one minute

- 60 scenario-based multiple-choice questions in 120 minutes. That is 2 minutes per question. Plan for about 135 minutes of seat time including check-in and a short survey.
- The FAQ (December 2026) says all Claude certification exams now use multiple choice questions only. Version 1.1 of the guide mentioned multiple-response items; version 1.2 dropped that wording. Expect one best answer per question, and read each stem in case it says otherwise.
- 4 scenarios are drawn at random from a bank of 6. Each scenario frames a group of questions (about 15 each).
- Closed book. No docs, no Claude, no browser, no translation tools. Delivered by Pearson VUE, online (OnVUE) or at a test center.
- Scaled score from 100 to 1,000. Passing is 720. The score shows on screen when you finish. The report also shows percent correct per domain, but only the total scaled score decides pass or fail.
- Fee is 125 USD per attempt. If you fail, the waits are 14 days, then 30, then 90, with at most 4 attempts in 12 months.
- The credential lasts 12 months. On-time renewal is a free, unproctored assessment.
- Anthropic retired the official practice exam when delivery moved to Pearson. The only official practice items are the 12 sample questions in the exam guide.

## 2. The five domains and roughly how many questions each gets

| Domain | Weight | About this many of 60 |
|---|---|---|
| 1. Agentic Architecture and Orchestration | 27% | 16 |
| 2. Tool Design and MCP Integration | 18% | 11 |
| 3. Claude Code Configuration and Workflows | 20% | 12 |
| 4. Prompt Engineering and Structured Output | 20% | 12 |
| 5. Context Management and Reliability | 15% | 9 |

The question counts are arithmetic on the published percentages, not official numbers. Domain 1 is the single biggest block. Domains 3 and 4 together are 40 percent.

## 3. The six scenarios (you will get four)

1. Customer Support Resolution Agent. Built on the Claude Agent SDK, with custom MCP tools: get_customer, lookup_order, process_refund, escalate_to_human. The target is 80 percent or better first-contact resolution while knowing when to escalate. Domains 1, 2 and 5.
2. Code Generation with Claude Code. Custom slash commands, CLAUDE.md configuration, plan mode versus direct execution. Domains 3 and 5.
3. Multi-Agent Research System. A coordinator delegates to a web search subagent, a document analysis subagent, a synthesis subagent and a report subagent. It produces cited reports. Domains 1, 2 and 5.
4. Developer Productivity with Claude. An Agent SDK agent that explores unfamiliar codebases, explains legacy systems, generates boilerplate and automates chores, using the built-in tools Read, Write, Bash, Grep and Glob plus MCP servers. Domains 2, 3 and 1.
5. Claude Code for Continuous Integration. Automated code review, test generation, pull request feedback. Prompts must give actionable feedback and minimize false positives. Domains 3 and 4.
6. Structured Data Extraction. Pull information out of unstructured documents, validate it with JSON schemas, keep accuracy high, handle edge cases, feed downstream systems. Domains 4 and 5.

## 4. How the questions are built

Every question describes a production symptom and offers four options. All four options are things real engineers do. Usually one is the root-cause fix at the right layer with the right amount of effort, and the other three are wrong for a specific reason: wrong layer, too much machinery, too little enforcement, or a feature that does not exist.

Read the last sentence of the question first. The qualifier tells you what is being graded:

- "Most effective first step" means the cheapest fix that targets the root cause. Do not pick the rebuild.
- "Most likely root cause" means find the component whose output is actually wrong. The others may be working correctly on bad inputs.
- "Most maintainable" means the option that scales without manual upkeep.
- "Guarantee", "must", "always", "compliance", "financial" means deterministic enforcement in code, not a prompt instruction.

## 5. The twelve rules of the answer key

These patterns come straight from the task statements and the explanations of the 12 official sample questions. Learn them as reflexes.

**Rule 1. When a rule must never be broken, enforce it in code.** Hooks, prerequisite gates and permission rules give deterministic guarantees. Prompt instructions and few-shot examples are probabilistic and have a non-zero failure rate. If money, identity verification or compliance is involved, pick the programmatic option. Sample question 1: block lookup_order and process_refund until get_customer has returned a verified customer ID.

**Rule 2. When the model is confused, fix the information it reads first.** If tool selection is unreliable and the tool descriptions are minimal, the first step is better tool descriptions: input formats, example queries, edge cases, and when to use this tool versus the similar one. Not few-shot examples, not a routing layer, not merging tools. Sample question 2.

**Rule 3. Unclear decision boundaries are fixed with explicit criteria plus few-shot examples.** For escalation calibration, add explicit escalation criteria to the system prompt with examples of escalate versus resolve. Sample question 3.

**Rule 4. Self-reported confidence and sentiment are unreliable proxies.** A model's 1 to 10 confidence score is poorly calibrated, and customer frustration does not measure case complexity. Reject options that route on either. (Field-level confidence is acceptable only when it is calibrated against a labeled validation set. That is Domain 5.)

**Rule 5. Be proportionate. Do not build infrastructure before trying the simple fix.** Separate classifier models, trained routers, keyword routing layers, consensus voting and model upgrades are usually distractors when a prompt, description or configuration change has not been tried.

**Rule 6. A bigger model or a bigger context window does not fix attention problems.** Attention dilution across many files is fixed by splitting the work into focused passes (per-file passes plus a cross-file integration pass). Sample question 12.

**Rule 7. Find the component that is actually wrong.** In the multi-agent research sample, every subagent worked; the coordinator decomposed "creative industries" into only visual-arts subtasks. The root cause was the coordinator's decomposition, not the search, analysis or synthesis agents. Sample question 7.

**Rule 8. Errors travel as structured data.** Return the failure type, what was attempted, partial results and possible alternatives. Never return a generic "operation failed", never mark a failure as an empty success, and never kill the whole workflow because one subagent failed. Sample question 8.

**Rule 9. Least privilege for tools.** Give each agent the 4 or 5 tools its role needs. For a frequent cross-role need, add one narrowly scoped tool (verify_fact for the synthesis agent) and keep complex cases routed through the coordinator. Sample question 9.

**Rule 10. Match the API to the latency need.** The Message Batches API saves 50 percent but can take up to 24 hours with no latency guarantee. Batch is fine for overnight and weekly jobs and wrong for anything a developer is waiting on, like a blocking pre-merge check. Sample question 11.

**Rule 11. Shared things go in the project, personal things go in the user's home.** Team slash commands go in .claude/commands/ in the repo. Team MCP servers go in .mcp.json. Personal ones go under ~/.claude/ or ~/.claude.json. Sample question 4.

**Rule 12. Watch for features that do not exist.** The sample questions use fake options such as a CLAUDE_HEADLESS environment variable, a --batch flag, and a .claude/config.json commands array. If an option names a flag, file or setting you have never seen in the docs, it is probably a distractor.

## 6. Distractor families to recognize on sight

- Prompt-only fix (add a stronger instruction, add few-shot examples) when the requirement must be guaranteed.
- Over-engineering: a new classifier, a trained model, a routing layer, a separate service, a larger model.
- Wrong layer: blaming a downstream agent that did its job correctly on a bad assignment.
- Hiding failure: returning empty results as success, generic error strings, retrying blindly.
- Overreaction: terminating the entire workflow, escalating every case, forcing humans to do the work (make developers split their pull requests).
- Unreliable signals: self-rated confidence, sentiment scores, "only report high-confidence findings", "be conservative".
- Arbitrary limits as the main mechanism: an iteration cap as the primary loop stop, a fixed retry count.
- Parsing natural language to decide control flow, such as checking whether the assistant said "done".
- Consensus voting that suppresses real but intermittent findings.
- Over-provisioning tools "so the agent can handle anything".

## 7. What will not be on the exam

The guide lists these as out of scope, so do not spend time on them: fine-tuning or training models; API authentication, billing or account management; deep language or framework specifics; deploying or hosting MCP servers; Claude's internal architecture or training; Constitutional AI, RLHF or safety training; embedding models and vector database internals; computer use; vision; streaming and server-sent events; rate limits, quotas or pricing math; OAuth and key rotation; cloud provider configuration (AWS, GCP, Azure); benchmarks and model comparisons; prompt caching implementation details beyond knowing it exists; tokenization.

## 8. Where the guide and today's docs differ

Answer with the guide's vocabulary. Know the newer names so an option is not confusing.

- **Subagent tool name.** The guide says subagents are spawned with the Task tool and that a coordinator's allowedTools must include "Task". Current Agent SDK docs call it the Agent tool and show allowed_tools containing "Agent". On the exam, "Task" is the expected answer.
- **Slash commands and skills.** Current Claude Code docs say custom commands have been merged into skills; files in .claude/commands/ keep working. The guide still treats .claude/commands/ as the place for project-scoped slash commands and .claude/skills/ for skills. Answer that way.
- **allowed-tools in skill frontmatter.** The guide frames allowed-tools as restricting what a skill can use. Current docs describe it as tools pre-approved without a permission prompt while the skill runs, and add disallowed-tools to deny. On the exam, "limit the skill's tool access with allowed-tools" is the intended answer.
- **Structured output.** The guide centers on tool_use with a JSON schema and tool_choice. Current API docs also offer structured outputs through output_config.format and strict tool use (strict: true). Both are real; the guide's answers lean on tool_use plus schema.
- **Subagent context.** Current docs add a "fork" subagent type that does inherit the parent conversation. The guide's rule is that subagents start with isolated context and need everything passed explicitly in their prompt. Answer with the guide.

## 9. Pacing plan for the 120 minutes

- First pass: about 90 seconds per question. Answer everything; flag anything you are unsure of. You should reach question 60 with 30 minutes left.
- Second pass: revisit flagged questions. Re-read the stem's last sentence and eliminate options with the distractor families above.
- Never leave a question blank. There is no published penalty for guessing.
- If two answers both look right, choose the one that fixes the root cause at the lowest effort, or the deterministic one when the stem says "guarantee".
