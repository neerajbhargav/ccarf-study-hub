# CCAR-F Source 04: Domain 4, Prompt Engineering and Structured Output (20 percent, about 12 questions)

Shows up in the CI scenario and the structured data extraction scenario. The core idea: vague instructions produce inconsistent output. Precision comes from explicit criteria, examples that show judgment, schemas that allow "I don't know", and validation loops that know when a retry can help.

## Task 4.1: Explicit criteria beat vague caution

- "Check that comments are accurate" is vague. "Flag a comment only when the behavior it claims contradicts what the code actually does" is a criterion.
- "Be conservative" and "only report high-confidence findings" do not improve precision. They do not tell the model what counts.
- Write categorical criteria: report bugs and security issues; skip minor style and patterns that are local conventions.
- Define each severity level with a concrete code example so classification is consistent.
- False positives destroy trust in the whole tool. If one category is noisy, temporarily disable that category to restore developer trust while you improve its prompt.

## Task 4.2: Few-shot examples

- When detailed instructions still produce inconsistent formatting or judgment, few-shot examples are the most effective fix.
- Use 2 to 4 targeted examples aimed at the ambiguous cases. Show the reasoning: why this action was chosen over the plausible alternative.
- Show the exact output format you want (location, issue, severity, suggested fix).
- Include examples that separate acceptable code patterns from real issues. This reduces false positives and helps the model generalize to new patterns instead of matching only the listed ones.
- In extraction, examples covering varied document structures (inline citations versus a bibliography, a methodology section versus details embedded in prose, informal measurements) reduce hallucination and fix empty or null extraction of fields that are actually present.

## Task 4.3: Structured output with tool use and JSON schemas

**The guaranteed-format pattern.** Define an extraction tool whose input_schema is your JSON schema, then read the structured data out of the tool_use block. Tool use with a strict schema eliminates JSON syntax errors. (Current API docs also offer structured outputs via output_config.format with type json_schema, and strict: true on tool definitions. The guide's answers center on tool_use plus schema.)

**Syntax versus semantics.** A schema guarantees shape, not truth. It does not stop line items that fail to add up to the total, or a value placed in the wrong field. Those need validation (Task 4.4).

**tool_choice for extraction:**
- "auto": the model might reply in prose instead of calling the tool.
- "any": the model must call one of your tools. Use it when there are several extraction schemas and the document type is unknown.
- {"type": "tool", "name": "extract_metadata"}: forces that exact tool, for example so metadata extraction always runs before enrichment steps.

**Schema design rules:**
- Make a field optional or nullable when the source may not contain it. A required field pressures the model to invent a value.
- For categories, use an enum plus "other" with a detail string, so new categories have somewhere to go.
- Add an "unclear" enum value for ambiguous cases.
- Put format normalization rules in the prompt next to the strict schema (for example "dates as YYYY-MM-DD, amounts as numbers without currency symbols") to handle inconsistent source formatting.

## Task 4.4: Validation, retry and feedback loops

**Retry with error feedback.** When validation fails (Pydantic or JSON Schema), send a follow-up that includes the original document, the failed extraction, and the specific validation errors. The model corrects itself far better with specifics than with "try again".

**Know when a retry cannot work.** Retries fix format mismatches and structural errors. They cannot fix missing information. If the data only exists in an external document you did not provide, retrying just invites fabrication. Make the field nullable or route to a human instead.

**Self-checking fields.**
- Extract calculated_total (sum of the line items) alongside stated_total (what the document says) and flag any difference.
- Add a conflict_detected boolean for sources that disagree with themselves.

**Learn from dismissals.** Add a detected_pattern field to each review finding (which code construct triggered it). When developers dismiss findings, you can analyze which patterns produce false positives and fix those prompts.

## Task 4.5: Batch processing with the Message Batches API

**Facts:**
- 50 percent cheaper than standard calls.
- Asynchronous. Most batches finish within an hour, but the window is up to 24 hours and there is no latency guarantee.
- Each request carries a custom_id that you use to match results to requests. Results can come back in any order.
- No multi-turn tool calling inside one batch request: the API cannot run your tool mid-request and continue.
- (Limits for context: up to 100,000 requests or 256 MB per batch; results downloadable for 29 days.)

**Fit:**
- Good: overnight reports, weekly audits, nightly test generation. Anything nobody is waiting on.
- Bad: blocking pre-merge checks. Keep those on the synchronous API.

Official sample: a manager wants both the blocking pre-merge check and the overnight tech-debt report moved to batch. Answer: batch the overnight report only. "Switch both and poll" fails because faster-than-24-hours is not guaranteed. "Keep both real-time because results come back out of order" is wrong because custom_id solves ordering. A timeout fallback adds complexity for no reason.

**SLA arithmetic.** A document that arrives just after a submission waits one full window before it is even sent, then the batch can take up to 24 hours. So the worst case is window plus 24 hours. To promise results within 30 hours, the window must be at most 6 hours (30 minus 24). The guide's example uses 4-hour windows, which gives a worst case of 28 hours and leaves 2 hours of buffer.

**Failures.** Resubmit only the failed items, identified by custom_id, with the fix applied (for example, chunk a document that exceeded the context limit). Do not resubmit the whole batch.

**Refine first.** Tune the prompt on a sample set before processing the full volume, so the first pass succeeds more often and you avoid paying for resubmissions.

## Task 4.6: Multi-instance and multi-pass review

- **Self-review is weak.** A model reviewing in the same session keeps the reasoning that produced the code and is unlikely to question it. A second, independent Claude instance without that context catches more. Asking the same session to "review carefully" or giving it extended thinking does not remove that bias.
- **Multi-pass review.** Split a large multi-file review into per-file passes for local issues plus a separate integration pass for cross-file data flow. This prevents attention dilution and contradictory findings, such as flagging a pattern in one file and approving the identical pattern in another.
- **Confidence for routing.** In a verification pass, have the model report its confidence on each finding so review attention can be routed. Calibrate that against labeled data (Domain 5).

Official sample: a 14-file pull request gets uneven depth, missed bugs and contradictory comments. Answer: per-file passes plus an integration pass. Making developers split pull requests shifts the burden to people. A bigger context window does not fix attention quality. Flagging only issues found in two of three runs suppresses real bugs that are caught intermittently.

## Domain 4 traps in one list

1. "Be conservative" or "high confidence only" as a precision fix.
2. Required fields for data that may be missing, which invites invented values.
3. Believing a strict schema also guarantees correct values.
4. Retrying when the information is not in the document.
5. Batch API for anything blocking or interactive.
6. Re-running a whole batch instead of only the failed custom_ids.
7. Self-review in the same session, or consensus voting across runs.
8. A larger model or context window to fix a 14-file review.
