# CCAR-F Source 06: Playbooks for the six exam scenarios

You will see 4 of these 6 scenarios, chosen at random. Each playbook lists the system, the problems questions are likely to be built around (derived from the task statements, not from real exam items), and the decision rules that pick the right answer.

## Scenario 1: Customer Support Resolution Agent

**The system.** Agent SDK agent. MCP tools: get_customer, lookup_order, process_refund, escalate_to_human. Goal: 80 percent or better first-contact resolution while escalating the right cases.

**Problems to expect and the answers they want:**
- The agent skips identity verification sometimes. Programmatic prerequisite: block lookup_order and process_refund until get_customer returns a verified ID.
- Refunds above a limit must never go through automatically. PreToolUse interception hook that blocks process_refund above the threshold (the guide uses 500 dollars) and redirects to escalation.
- Wrong tool picked for order questions. Expand the tool descriptions first.
- Escalation rate is off in both directions. Explicit escalation criteria plus few-shot examples in the system prompt.
- Customer demands a human. Escalate immediately, no investigation first.
- Customer is angry but the fix is routine. Acknowledge, offer the resolution, escalate only if they ask again.
- Policy does not cover the request (competitor price match). Escalate: a policy gap is a trigger.
- Several customers share a name. Ask for another identifier.
- Refund failed because the item is outside the return window. Return a structured business error, not retryable, with a customer-friendly explanation.
- Tool data comes back in mixed date and status formats. PostToolUse hook to normalize.
- Long conversations lose the order number and refund amount. Case-facts block outside the summarized history; trim order lookups to relevant fields.
- One message with three problems. Decompose into separate items, investigate each, give one unified answer.
- Escalation to a human who cannot see the chat. Structured handoff: customer ID, root cause, amount, recommended action.

## Scenario 2: Code Generation with Claude Code

**The system.** A team using Claude Code for generation, refactoring, debugging and docs, with custom slash commands, CLAUDE.md and plan mode.

**Problems to expect:**
- A team command should reach everyone who clones the repo. .claude/commands/ in the repo.
- A new developer does not get the conventions. They were in someone's ~/.claude/CLAUDE.md; move them to the project CLAUDE.md.
- Conventions for test files scattered across directories. .claude/rules/ with paths globs such as **/*.test.tsx.
- CLAUDE.md has grown huge. Split into .claude/rules/ topic files, or use @import to pull in only relevant standards per package.
- Inconsistent behavior across sessions. Run /memory to see which memory files are loaded.
- Monolith to microservices, or a migration across 45 files. Plan mode, then execute.
- One-file bug with a clear stack trace. Direct execution.
- A verbose analysis skill floods the conversation. context: fork in the skill frontmatter.
- A skill should not be able to run destructive tools. allowed-tools in the frontmatter.
- Developers forget a skill's required argument. argument-hint.
- Output keeps missing the intended transformation. 2 or 3 concrete input and output examples.
- Unfamiliar domain, risk of missed design issues. Interview pattern before implementing.
- A rule must never be broken (no edits to .env). Permission deny rule or a PreToolUse hook, not CLAUDE.md.
- Context fills up during a long exploration. Explore subagent, /compact, scratchpad file.

## Scenario 3: Multi-Agent Research System

**The system.** A coordinator with web search, document analysis, synthesis and report subagents producing cited reports.

**Problems to expect:**
- Report misses whole subtopics though every agent "worked". Coordinator decomposition too narrow.
- Subagents duplicate each other. Partition scope by subtopic or source type.
- Synthesis agent lacks the findings. Pass the complete findings in its prompt; subagents do not inherit context.
- Parallel research is slow. Emit several Task calls in one coordinator response.
- Coordinator cannot spawn subagents. allowedTools must include "Task".
- Search subagent times out. Structured error to the coordinator: failure type, attempted query, partial results, alternatives.
- Citations disappear in the final report. Structured claim-source mappings preserved through synthesis.
- Two credible sources give different numbers. Keep both, attribute both, annotate the conflict.
- Old and new statistics look contradictory. Require publication dates.
- Synthesis keeps bouncing back to the coordinator for simple fact checks. Give it a scoped verify_fact tool; complex checks still go through the coordinator.
- Synthesis agent starts doing web searches. It has tools outside its role; restrict its tool set.
- Report quality needs a loop. Coordinator checks for gaps, re-delegates targeted queries, re-runs synthesis.
- Some sources were unreachable. Coverage annotations in the output.

## Scenario 4: Developer Productivity with Claude

**The system.** An Agent SDK agent that explores unfamiliar codebases, explains legacy code, generates boilerplate and automates chores with Read, Write, Bash, Grep, Glob and MCP servers.

**Problems to expect:**
- Find every caller of a function. Grep.
- Find all files named like *.test.tsx. Glob.
- Edit fails because the anchor text appears several times. Read the whole file, then Write it.
- Agent reads the entire repo up front and runs out of context. Grep for entry points, then Read to follow imports.
- Function reached through re-exports. Find all exported names, then Grep for each.
- Agent ignores a better MCP code-search tool and uses Grep. Improve the MCP tool's description.
- Agent wastes calls discovering what docs exist. Expose a documentation catalog as an MCP resource.
- Team needs Jira access. Use the existing community MCP server, configured in .mcp.json with ${JIRA_TOKEN}.
- A personal experimental server. ~/.claude.json, not .mcp.json.
- Long session starts giving generic answers. Context degradation: scratchpad files, subagents for focused questions, phase summaries, or a fresh session with a summary.
- Agent resumed after files changed. Tell it which files changed; or start fresh with a summary if the old results are stale.
- Compare two refactoring approaches from one analysis. fork_session.
- Crash mid-task. State manifests that the coordinator reloads.

## Scenario 5: Claude Code for Continuous Integration

**The system.** Claude Code in a CI/CD pipeline doing code review, test generation and pull request feedback, with prompts tuned for actionable feedback and few false positives.

**Problems to expect:**
- Job hangs waiting for input. claude -p.
- Need machine-readable findings for inline comments. --output-format json with --json-schema.
- Runaway runs. --max-turns and --max-budget-usd.
- Need to add CI-specific instructions but keep Claude Code's defaults. --append-system-prompt (--system-prompt replaces everything).
- Review-only rules (what to flag, severity, what to skip). REVIEW.md at the repo root, read from the default branch.
- Too many false positives. Explicit report-versus-skip criteria; severity definitions with code examples; temporarily disable the noisiest category.
- Inconsistent finding format. Few-shot examples of the exact output format.
- Duplicate comments after each new commit. Pass prior findings; report only new or unaddressed issues.
- Generated tests duplicate existing ones. Put the existing test files in context; document fixtures and test standards in CLAUDE.md.
- Large pull request, uneven review. Per-file passes plus an integration pass.
- Reviewer misses bugs in code the same session wrote. Independent review instance.
- Cost cutting. Batch API for overnight or weekly jobs only, never for blocking pre-merge checks.
- Learning from dismissed findings. detected_pattern field.

## Scenario 6: Structured Data Extraction

**The system.** Extract fields from unstructured documents, validate against JSON schemas, keep accuracy high, handle edge cases, feed downstream systems.

**Problems to expect:**
- Occasional malformed JSON. tool_use with a JSON schema (strict).
- Model replies in prose instead of calling the extractor. tool_choice "any" (or force the specific tool).
- Several document types, type unknown in advance. Several extraction tools and tool_choice "any".
- Metadata extraction must run before enrichment. Force it with tool_choice {"type": "tool", "name": "extract_metadata"}.
- Model invents values for fields that are not in the document. Make them nullable or optional.
- New categories keep appearing. Enum with "other" plus a detail string; "unclear" for ambiguity.
- Line items do not add up. Extract calculated_total next to stated_total and flag differences; this is semantic validation, which schemas do not catch.
- Validation fails. Retry with the document, the failed output and the exact errors.
- Retries keep failing on the same field. Check whether the information is in the document at all; if not, stop retrying.
- Formats vary (inline citations versus bibliography, informal measurements). Few-shot examples covering the varied formats.
- 97 percent accuracy overall. Check accuracy by document type and by field before cutting human review.
- Ongoing quality monitoring. Stratified random sampling of high-confidence outputs.
- Routing to reviewers. Field-level confidence calibrated on a labeled validation set; send low-confidence and contradictory documents to humans.
- Nightly volume of 10,000 documents. Batch API with custom_id; resubmit only failures, chunking oversized documents; tune the prompt on a sample first.
