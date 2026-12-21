# CCAR-F Source 01: Domain 1, Agentic Architecture and Orchestration (27 percent, about 16 questions)

The largest domain. It shows up in the customer support, multi-agent research and developer productivity scenarios. The core idea: an agent is a loop where the model decides the next action, and the architect decides which guarantees come from code and which can be left to the model.

## Task 1.1: The agentic loop

**How the loop works.** Your code sends the conversation and the tool definitions to Claude. Claude answers with a stop_reason. If stop_reason is "tool_use", the response contains one or more tool_use blocks. Your code runs those tools, appends the assistant message to the history, then appends a user message containing a tool_result block for each tool_use block (matched by tool_use_id), and calls Claude again. When stop_reason is "end_turn", Claude is done and you present the final answer.

```python
messages = [{"role": "user", "content": task}]
while True:
    response = client.messages.create(model=MODEL, max_tokens=4096,
                                      system=SYSTEM, tools=TOOLS, messages=messages)
    messages.append({"role": "assistant", "content": response.content})
    if response.stop_reason != "tool_use":
        break                      # "end_turn": present the answer
    results = [{"type": "tool_result", "tool_use_id": b.id, "content": run_tool(b.name, b.input)}
               for b in response.content if b.type == "tool_use"]
    messages.append({"role": "user", "content": results})
```

**Why tool results go back into history.** The model is stateless between calls. It can only reason about what a tool returned if that result is in the messages you send next time.

**Model-driven versus pre-scripted.** In an agentic loop, Claude decides which tool to call next from context. A fixed decision tree or hard-coded tool sequence is a workflow, not an agent. The exam expects you to know the difference and when each fits (see Task 1.6).

**What the exam calls anti-patterns:**
- Deciding the loop is finished by parsing natural language, such as looking for "I'm done" or "task complete" in the text.
- Using an arbitrary iteration cap as the primary stopping mechanism. A safety cap is fine as a backstop; stop_reason is the real signal.
- Treating "the response contains text" as completion. A response can contain text and tool_use blocks together.

Memory hook: **stop_reason drives the loop. tool_use means keep going, end_turn means stop.**

Other stop_reason values exist (max_tokens, stop_sequence, pause_turn, refusal, model_context_window_exceeded). The exam focuses on tool_use versus end_turn. If max_tokens cuts off a response that contains a partial tool call, retry with a higher max_tokens.

## Task 1.2: Coordinator and subagent orchestration

**Hub and spoke.** One coordinator agent talks to every subagent. Subagents do not talk to each other. All communication, error handling and routing flows through the coordinator, which gives you one place for observability, consistent error handling and controlled information flow.

**Subagents start with isolated context.** A subagent does not see the coordinator's conversation history. Whatever it needs must be in the prompt the coordinator writes for it.

**The coordinator's jobs:** decompose the task, decide which subagents to invoke based on the query (not always the full pipeline), delegate, aggregate the results, and check the result for gaps.

**The classic failure: decomposition that is too narrow.** In the official sample, the topic "impact of AI on creative industries" was split into digital art, graphic design and photography. Every subagent worked correctly, and the report still missed music, writing and film. The root cause was the coordinator's decomposition. When every worker did its assigned job well and the output is still incomplete, blame the assignment.

**Partition the scope to avoid duplicate work.** Give each subagent a distinct subtopic or a distinct source type.

**Iterative refinement loop.** The coordinator reviews the synthesis output for gaps, sends targeted follow-up queries to the search and analysis subagents, and re-runs synthesis until coverage is sufficient.

## Task 1.3: Spawning subagents and passing context

**The mechanism.** In the guide's vocabulary, a coordinator spawns subagents with the Task tool, and the coordinator's allowedTools must include "Task". (Current SDK docs call this the Agent tool and list "Agent" in allowed_tools. On the exam, answer "Task".)

**AgentDefinition.** Each subagent type is defined with a description (used to decide when to delegate to it), a system prompt, and a tool restriction list. Optional fields include the model.

**Pass complete findings explicitly.** When the synthesis subagent needs the web search results and the document analysis output, put those results directly in its prompt. Do not assume it can see them.

**Keep content separate from metadata.** Pass context in a structured format, for example each finding with its claim, evidence excerpt, source URL or document name, page number and publication date. That keeps attribution alive through every hop.

**Parallel subagents.** To run subagents in parallel, the coordinator emits multiple Task tool calls in a single response. Spreading them across separate turns makes them sequential.

**Write coordinator prompts as goals and quality criteria.** Tell subagents what a good result looks like, not a rigid step-by-step procedure, so they can adapt to what they find.

**Fork-based sessions** let you branch from a shared analysis baseline to explore divergent approaches (Task 1.7).

## Task 1.4: Multi-step workflows, enforcement and handoffs

**Programmatic enforcement versus prompt guidance.** If a step must happen before another (verify identity before any refund), put the rule in code: a prerequisite gate or a hook that blocks the downstream tool until the prerequisite has succeeded. A system prompt that says "always verify first" will be followed most of the time, and "most of the time" is not acceptable when money moves.

Sample question 1 pattern: in 12 percent of cases the agent skipped get_customer and called lookup_order with only the name the customer gave, causing misidentified accounts and wrong refunds. The fix is a programmatic prerequisite that blocks lookup_order and process_refund until get_customer returns a verified customer ID. Stronger prompt wording and few-shot examples are probabilistic. A routing classifier addresses which tools are available, not their order.

**Multi-concern requests.** When a customer raises several issues in one message, decompose them into distinct items, investigate each (in parallel where possible) using shared context, then synthesize one unified resolution.

**Structured handoff to humans.** A human agent who picks up an escalation cannot read the transcript. The handoff must carry the customer ID, the root cause, the refund amount or other key numbers, and the recommended action.

## Task 1.5: Agent SDK hooks

**PostToolUse hooks** run after a tool returns and before the model sees the result. Use them to normalize messy data. Example: three MCP tools return dates as Unix timestamps, ISO 8601 strings and numeric status codes; a PostToolUse hook converts everything to one format so the model reasons over consistent data.

**Tool-call interception hooks (PreToolUse)** run before a tool executes. Use them to enforce policy: if process_refund is called with an amount above 500 dollars, block the call and redirect to human escalation.

**The decision rule:** if a business rule requires guaranteed compliance, use a hook. Prompt instructions give probabilistic compliance.

Doc detail, useful but not core: in current SDK docs a PreToolUse hook can return permissionDecision "allow", "deny", "ask" or "defer" with a reason and can rewrite the input with updatedInput. A PostToolUse hook can add context or replace the tool output before Claude sees it. When several PreToolUse hooks disagree, deny wins.

## Task 1.6: Task decomposition strategies

**Prompt chaining (fixed sequential pipeline)** fits predictable, multi-aspect work. Example: review each file individually, then run a cross-file integration pass. The steps are known in advance.

**Dynamic adaptive decomposition** fits open-ended investigation, where the next subtask depends on what you just found. Example: "add comprehensive tests to a legacy codebase". First map the structure, then identify high-impact areas, then build a prioritized plan that adapts as dependencies are discovered.

**Large code reviews:** split into per-file local passes plus a separate cross-file integration pass, which avoids attention dilution.

Memory hook: **predictable means chain it; open-ended means let the plan adapt.**

## Task 1.7: Sessions, resumption and forking

- `--resume <session-name>` continues a specific named prior conversation (CLI flag; the SDK has a resume option that takes a session ID).
- `fork_session` creates an independent branch from a shared baseline, for example to compare two testing strategies or two refactoring approaches after one shared codebase analysis. The original session is unchanged. Forking branches the conversation, not the file system.
- When you resume after code changed, tell the agent exactly which files changed so it re-analyzes those instead of re-exploring everything.
- If the old tool results are stale, start a new session and inject a structured summary of what matters. That is more reliable than resuming a conversation full of outdated tool output.

Decision rule: **resume when the prior context is mostly still valid; start fresh with an injected summary when the prior tool results are stale.**

## Domain 1 traps in one list

1. Prompt-based ordering when the stem implies money, identity or compliance. Pick hooks or prerequisite gates.
2. Blaming downstream agents when the coordinator's decomposition was too narrow.
3. Assuming subagents inherit the coordinator's memory. They do not; pass everything.
4. Spawning parallel subagents across separate turns. Emit multiple Task calls in one response.
5. Iteration caps, text parsing or "has text" checks as the loop's stop signal.
6. Resuming a session full of stale tool results instead of starting fresh with a summary.
7. A fixed pipeline for open-ended investigation, or a fully dynamic plan for a predictable review.
