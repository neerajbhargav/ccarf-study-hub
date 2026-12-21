# CCAR-F Source 02: Domain 2, Tool Design and MCP Integration (18 percent, about 11 questions)

Shows up in the customer support, multi-agent research and developer productivity scenarios. The core idea: the model chooses tools by reading their names and descriptions, so a tool interface is a prompt. Errors are part of that interface too.

## Task 2.1: Tool descriptions that Claude can tell apart

**Descriptions are the primary selection mechanism.** With minimal descriptions such as "Retrieves customer information" and "Retrieves order details", the model guesses between similar tools. In the official sample, the agent kept calling get_customer for "check my order #12345". The most effective first step was expanding both descriptions.

**A good description states:**
- what the tool does and what it returns
- the input format it expects (for example "order IDs look like #12345")
- example queries it should handle
- edge cases and limits
- when to use it instead of the similar tool, and when not to

**Fixing overlap.**
- Rename and re-describe tools with near-identical purposes. Example: analyze_content becomes extract_web_results with a web-specific description, so it no longer collides with analyze_document.
- Split a generic tool into purpose-specific tools with clear input and output contracts. Example: analyze_document becomes extract_data_points, summarize_content and verify_claim_against_source.

**System prompt wording can override good descriptions.** A keyword-sensitive instruction such as "whenever the user mentions an account, look up the customer" can create unintended tool associations. Review the system prompt when tool choice goes wrong.

Why the other sample options lose: few-shot routing examples add tokens without fixing the root cause; a keyword routing layer is over-engineered and bypasses the model's language understanding; merging the tools into one is a valid design but too much effort for a first step.

## Task 2.2: Structured error responses from MCP tools

**The isError flag.** In MCP, a tool reports an execution failure inside its result with isError set to true, so the agent sees the failure and can react. (Protocol errors, such as a malformed request, are a separate JSON-RPC error type.)

**Four error categories to tell apart:**
- transient: timeouts, service unavailable. Retrying may work.
- validation: invalid input. Fix the input, then retry.
- business: policy violations, such as a refund outside the return window. Do not retry; explain it to the customer.
- permission: the caller is not allowed. Do not retry blindly; escalate or ask for access.

**Return structured metadata, not "Operation failed".** Include errorCategory (transient, validation, permission), an isRetryable boolean, and a human-readable description. For business-rule violations, return retriable: false plus a customer-friendly explanation the agent can relay.

**Handle what you can locally.** A subagent should retry its own transient failures. It should propagate to the coordinator only what it cannot resolve, along with partial results and what it tried.

**Access failure versus valid empty result.** "The search timed out" and "the search ran and found nothing" are different facts. The first needs a retry decision; the second is a successful answer. Never collapse them into the same response.

## Task 2.3: Distributing tools across agents and tool_choice

**Too many tools hurt selection.** An agent with 18 tools chooses less reliably than one with 4 or 5. Each agent should get only the tools for its role.

**Out-of-role tools get misused.** A synthesis agent that has web search tools will start searching when it should be synthesizing.

**Scoped cross-role tools.** For a frequent need that crosses roles, give one narrow tool instead of the whole toolset. The official sample: 85 percent of the synthesis agent's verification requests were simple fact checks, so it gets a verify_fact tool, and the 15 percent of complex verifications still go through the coordinator to the search agent. Giving it all web search tools violates separation of concerns. Batching every verification to the end blocks steps that depend on verified facts. Speculative caching cannot predict what will need verifying.

**Constrain generic tools.** Replace fetch_url with load_document, which validates that the URL points to an acceptable document.

**tool_choice options (Claude API):**
- "auto": the default when tools are provided. Claude may call a tool or answer in text.
- "any": Claude must call a tool but picks which one. Use it to guarantee a tool call (structured output) when several extraction schemas exist and the document type is unknown.
- {"type": "tool", "name": "extract_metadata"}: Claude must call that exact tool. Use it to force a specific first step, then handle later steps in follow-up turns.
- "none": Claude cannot call tools.

Forced tool use ("any" or a named tool) is not compatible with manual extended thinking. That detail is unlikely to be tested.

## Task 2.4: MCP servers in Claude Code and agents

**Where to configure a server:**
- Project scope: .mcp.json at the repository root, committed to version control. Use it for shared team tooling.
- User scope: ~/.claude.json. Personal servers available in all of your projects, not shared.
- Local scope (the default for `claude mcp add`): also stored in ~/.claude.json but only for the current project, private to you. The guide's shorthand is "personal or experimental servers go in ~/.claude.json".

**Secrets stay out of git.** Use environment variable expansion in .mcp.json, such as ${GITHUB_TOKEN}. ${VAR:-default} supplies a fallback. This works in command, args, env, url and headers.

**All configured servers load together.** Tools from every configured MCP server are discovered at connection time and are available at once. A project server and a personal server can be used side by side.

**MCP resources versus tools.** Resources expose content catalogs: issue summaries, documentation hierarchies, database schemas. They give the agent a map of what exists without spending exploratory tool calls. Tools perform actions.

**Make MCP tools win over built-ins.** If the agent keeps using Grep when a richer MCP code-search tool exists, improve the MCP tool's description so it explains its capabilities and outputs.

**Build versus reuse.** For standard integrations such as Jira or GitHub, use an existing community MCP server. Write a custom server only for team-specific workflows.

## Task 2.5: Built-in tools

| Tool | Use it for |
|---|---|
| Grep | Searching file contents: function names, error messages, import statements, every caller of a function |
| Glob | Finding files by name or path pattern, such as **/*.test.tsx |
| Read | Loading a whole file |
| Write | Writing a whole file |
| Edit | Targeted change by matching a unique piece of text |
| Bash | Running commands |

- When Edit fails because the anchor text is not unique, fall back to Read the full file and then Write it back.
- Build understanding incrementally: Grep for entry points, then Read to follow imports and trace the flow. Do not read every file up front.
- To trace a function used through wrapper modules, first find every name it is exported or re-exported under, then Grep for each name.

Memory hook: **Grep searches inside files. Glob finds files by name.**

## Domain 2 traps in one list

1. Few-shot examples or a routing layer when the real problem is thin tool descriptions.
2. Generic "Operation failed" errors, or empty results returned as success.
3. Retrying business-rule or permission errors.
4. Giving every agent every tool.
5. Committing tokens into .mcp.json instead of using ${VAR} expansion.
6. Putting a team server in ~/.claude.json, or a personal experiment in the shared .mcp.json.
7. Building a custom MCP server for a standard integration that already has a community server.
8. Confusing Grep (contents) with Glob (file names).
