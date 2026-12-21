# CCAR-F Source 07: Rapid review cheat sheet (read it the night before and the morning of the exam)

## Exam facts
60 questions, 120 minutes, 4 of 6 scenarios, closed book, scaled 100 to 1,000, pass at 720, single best answer per the December 2026 FAQ. Weights: D1 agentic 27, D2 tools and MCP 18, D3 Claude Code 20, D4 prompts and structure 20, D5 context and reliability 15.

## Files and where things live
| Thing | Shared with the team | Personal only |
|---|---|---|
| Instructions | ./CLAUDE.md or ./.claude/CLAUDE.md | ~/.claude/CLAUDE.md (also CLAUDE.local.md, git-ignored) |
| Topic and path rules | .claude/rules/*.md (paths: frontmatter for globs) | ~/.claude/rules/ |
| Slash commands | .claude/commands/ | ~/.claude/commands/ |
| Skills | .claude/skills/<name>/SKILL.md | ~/.claude/skills/<name>/SKILL.md (rename personal variants) |
| MCP servers | .mcp.json with ${TOKEN} expansion | ~/.claude.json (user or local scope) |
| Review-only rules | REVIEW.md at the repo root (read from the default branch) | n/a |

- Subdirectory CLAUDE.md loads when Claude works in that directory.
- @path/to/file imports inside CLAUDE.md, up to 4 hops deep.
- /memory shows which memory files loaded. /compact shrinks context. Explore subagent isolates verbose discovery.
- CLAUDE.md is context, not enforcement. Prohibition: permissions deny rule (deny, then ask, then allow; deny anywhere wins). Must run every time: a hook.

## Skill frontmatter
context: fork (isolated subagent, keeps output out of the main chat) | allowed-tools (scope the skill's tools) | argument-hint (prompt for missing arguments) | description (when to use it) | disable-model-invocation (manual only)

## Claude Code CLI for CI
- -p or --print: non-interactive. The fix for hanging pipelines.
- --output-format json plus --json-schema: machine-parseable findings.
- --max-turns, --max-budget-usd: stop runaway runs (print mode).
- --system-prompt replaces; --append-system-prompt extends.
- --resume <name>, --continue, --fork-session.
- Fake options seen in samples: CLAUDE_HEADLESS, --batch, .claude/config.json commands array.

## Agent SDK and API
- Loop: stop_reason "tool_use" means run tools and send tool_result blocks (matched by tool_use_id); "end_turn" means done.
- Subagents: Task tool (guide wording; docs now say Agent); coordinator allowedTools must include "Task"; AgentDefinition = description, prompt, tools.
- Subagents get no parent history. Pass findings plus metadata in the prompt.
- Parallel subagents: several Task calls in one response.
- Hooks: PreToolUse blocks or modifies calls (refund over 500 dollars); PostToolUse transforms results (normalize timestamps, trim fields).
- fork_session = branch from a shared baseline. Resume if context is still valid; fresh session plus summary if tool results are stale.
- tool_choice: "auto" (may answer in text), "any" (must call some tool), {"type":"tool","name":"X"} (must call X), "none".
- MCP errors: isError true plus errorCategory (transient, validation, business, permission), isRetryable, readable message.

## Message Batches API
50 percent cheaper | up to 24 hours, most within 1 hour, no latency SLA | custom_id matches results | no multi-turn tool calling in one request | resubmit only failed custom_ids | window plus 24 hours must fit inside the SLA (30-hour SLA means windows of 6 hours or less; the guide uses 4).

## Schema design
Nullable or optional when data may be missing | enum plus "other" with detail | "unclear" value | strict schema fixes syntax, not semantics | calculated_total versus stated_total | conflict_detected | detected_pattern for dismissal analysis.

## Decision reflexes
- Must never fail (money, identity, compliance): code (hook, gate, permission rule).
- Model confused about tools: better descriptions first.
- Fuzzy boundary (escalation, severity, false positives): explicit criteria plus few-shot.
- Reject: self-rated confidence, sentiment, "be conservative", bigger model, bigger context, consensus voting, new classifier, routing layer, invented flags.
- Errors: structured, retry locally if transient, never silent, never kill the whole workflow.
- Tools per agent: 4 or 5, scoped cross-role tool for the frequent case.
- Big review: per-file passes plus integration pass, by an independent instance.
- Batch only when nobody is waiting.
- Escalate: customer asks, policy gap, no progress. Multiple matches: ask for an identifier.
- Long context: case-facts block, trim tool output, key findings first, section headers, scratchpad, subagents.
- Synthesis: claim-source mappings, keep conflicting values with attribution, require dates, render by content type.
- Accuracy: by document type and field, stratified sampling, calibrated field confidence.
