# CCAR-F Source 05: Domain 5, Context Management and Reliability (15 percent, about 9 questions)

Shows up in nearly every scenario as the "it works in the demo, then degrades in production" questions. The core idea: context is a budget, summaries lose facts, positions matter, and reliability comes from structure (fact blocks, structured errors, provenance) rather than from asking the model to be careful.

## Task 5.1: Keep critical facts alive in long interactions

**What goes wrong:**
- Progressive summarization squeezes exact numbers, percentages, dates and what the customer said they expect into vague phrases ("the customer had a billing issue").
- Lost in the middle: models reliably use the beginning and end of a long input and can miss findings in the middle sections.
- Tool results pile up. An order lookup that returns 40 fields when 5 matter eats tokens out of proportion to its value.
- Tool definitions cost context too, which is another reason not to hand an agent every tool.
- The API is stateless, so every request must carry the conversation history the model needs. Sliding windows over history and over retrieved results keep that bounded.

**What fixes it:**
- A persistent "case facts" block (amounts, dates, order numbers, statuses) included in every prompt, kept outside the summarized history so summarization cannot erase it.
- For multi-issue sessions, a separate structured layer per issue (order ID, amount, status).
- Trim verbose tool output to the relevant fields before it enters context, for example only the return-relevant fields from an order lookup. (A PostToolUse hook is a natural place to do this.)
- Put a summary of key findings at the start of aggregated inputs and organize details under explicit section headers, to counter position effects.
- Require subagents to include metadata (dates, source locations, methodological context) in structured outputs.
- When a downstream agent has a small context budget, change the upstream agents to return structured data (key facts, citations, relevance scores) instead of long prose and reasoning chains.

## Task 5.2: Escalation and ambiguity

**Escalate when:**
- the customer explicitly asks for a human. Honor it immediately; do not investigate first.
- policy is silent or ambiguous on this request. Example: the customer asks for competitor price matching, and the policy only covers price adjustments on your own site.
- the agent cannot make meaningful progress.

**Do not escalate just because:**
- the customer is frustrated but the issue is something the agent can solve. Acknowledge the frustration and offer the resolution; escalate if they repeat that they want a human.
- the case looks complex. Complexity alone is not a trigger; a policy gap is.

**Unreliable triggers:** sentiment scores and the model's self-reported confidence do not track real case complexity.

**Multiple matches.** If a lookup returns several customers with the same name, ask for an additional identifier (email, order number, last four digits). Never pick one with a heuristic such as "most recent".

**How to calibrate.** Put explicit escalation criteria in the system prompt with few-shot examples of escalate versus resolve. In the official sample, the agent sat at 55 percent first-contact resolution against an 80 percent target because it escalated easy cases (standard damage replacement with photo evidence) and tried to handle policy exceptions itself. Explicit criteria with examples is the fix; a confidence threshold, a separate classifier, or sentiment-based escalation are wrong.

## Task 5.3: Error propagation across agents

- Send structured error context upward: failure type, the query that was attempted, any partial results, and alternative approaches.
- Distinguish access failures (timeout, needs a retry decision) from valid empty results (the query worked and found nothing).
- Generic statuses like "search unavailable" hide what the coordinator needs to decide.
- Two anti-patterns: silently suppressing the error (returning empty results marked successful) and terminating the whole workflow over one failure.
- Subagents retry transient failures locally and escalate only what they cannot fix, with what they tried and partial results.
- The final synthesis should carry coverage annotations: which findings are well supported and which areas have gaps because a source was unavailable.

## Task 5.4: Context in large codebase exploration

- **Context degradation is a real symptom.** In long sessions the model starts giving inconsistent answers and talks about "typical patterns" instead of the specific classes it found earlier.
- **Scratchpad files.** Have the agent write key findings to a file and consult it for later questions, so knowledge survives context limits.
- **Delegate exploration to subagents.** Spawn subagents for specific questions ("find all test files", "trace the refund flow dependencies") while the main agent keeps the high-level picture. Only their summaries come back.
- **Phase summaries.** Summarize what one exploration phase learned before starting the next, and inject that summary into the next phase's starting context.
- **Crash recovery with manifests.** Each agent exports its state to a known location; on resume, the coordinator loads the manifest and injects the state into each agent's prompt.
- **/compact** shrinks context during long exploration sessions once it fills with verbose discovery output.

## Task 5.5: Human review and confidence calibration

- **Aggregate accuracy can hide failures.** 97 percent overall can coexist with poor accuracy on one document type or one field.
- **Validate by segment before automating.** Measure accuracy per document type and per field before reducing human review.
- **Stratified random sampling.** Keep sampling high-confidence extractions across strata to measure their real error rate and catch new error patterns.
- **Field-level confidence, calibrated.** Have the model output a confidence score per field, then set review thresholds using a labeled validation set. Uncalibrated self-confidence is not enough (see Rule 4 in source 00).
- **Route scarce reviewer time.** Send low-confidence fields and documents with ambiguous or contradictory sources to humans first.

## Task 5.6: Provenance and uncertainty in multi-source synthesis

- **Attribution dies in summaries.** When findings are compressed without keeping claim-to-source links, you cannot cite anything later.
- **Structured claim-source mappings.** Each subagent outputs the claim, the source URL or document name, and the relevant excerpt. The synthesis agent must preserve and merge these mappings.
- **Conflicting statistics.** When two credible sources disagree, keep both values with their sources and annotate the conflict. Do not silently pick one. Let the coordinator decide how to reconcile before synthesis.
- **Dates prevent fake contradictions.** Require publication or collection dates so a 2023 number and a 2026 number are read as change over time, not as a conflict.
- **Separate settled from contested.** Structure the report into well-established findings and contested ones, preserving each source's own characterization and methodology.
- **Render content by type.** Financial data as tables, news as prose, technical findings as structured lists. Do not force everything into one format.

## Domain 5 traps in one list

1. Trusting summarized history to keep exact amounts and dates. Use a case-facts block.
2. Dumping whole tool responses into context.
3. Investigating first when the customer asked for a human.
4. Escalating on sentiment or self-rated confidence.
5. Picking one of several matching customers by guesswork.
6. Treating a timeout as "no results", or "no results" as an error.
7. Picking one number when credible sources conflict.
8. Trusting a 97 percent aggregate without per-type and per-field breakdowns.
9. Letting a long exploration session run until it forgets specifics instead of using scratchpads, subagents and phase summaries.
