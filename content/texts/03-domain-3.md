# CCAR-F Source 03: Domain 3, Claude Code Configuration and Workflows (20 percent, about 12 questions)

Shows up in the code generation, CI and developer productivity scenarios. The core idea: every instruction has a right home. Ask who should receive it (only me, the whole team, only people touching certain files), when it should load (always, on demand, only for matching paths), and whether it is a preference or a hard rule.

## Task 3.1: CLAUDE.md hierarchy, imports, rules, and what is actually enforced

**The hierarchy (broadest to most specific):**
- User level: ~/.claude/CLAUDE.md. Applies to you in every project. Not in version control, so teammates never see it.
- Project level: CLAUDE.md at the repo root or .claude/CLAUDE.md. Committed, so the whole team gets it.
- Directory level: a CLAUDE.md in a subdirectory. Loads when Claude works with files in that subdirectory.
- (Also real: CLAUDE.local.md for personal, git-ignored project notes, and an organization-managed CLAUDE.md deployed by IT.)

All discovered files are combined, not overridden. More specific files are read later.

**The classic diagnosis question.** A new teammate is not getting the team's conventions. Cause: the instructions live in someone's ~/.claude/CLAUDE.md instead of the project CLAUDE.md. Fix: move them to the project level.

**@import keeps CLAUDE.md modular.** Write @path/to/file.md inside a CLAUDE.md to pull that file in. Each package's CLAUDE.md can import only the standards files relevant to it. Imports can nest up to four hops. Imports organize content but do not reduce context cost, because imported files load with the file that imports them.

**.claude/rules/** holds topic files such as testing.md, api-conventions.md and deployment.md, as an alternative to one huge CLAUDE.md. Rules without a paths field load every session. Rules with a paths field load only for matching files (Task 3.3).

**/memory** lists which memory files are loaded and lets you open them. Use it to diagnose inconsistent behavior across sessions or machines.

**Preference, prohibition, or must-run action (new in guide v1.2):**
- A preference or convention ("prefer functional components") goes in CLAUDE.md or a rule. It is context, not enforcement.
- A prohibition ("never read .env files", "never run rm -rf") goes in permission rules in settings files: permissions.deny (also allow and ask). Deny rules are evaluated first, then ask, then allow, and a deny at any level cannot be overridden by an allow anywhere else.
- An action that must run every time ("run the formatter after every edit", "block writes to production config") goes in a hook, such as PostToolUse or PreToolUse, configured in settings.

The docs say it plainly: CLAUDE.md is treated as context, not enforced configuration. To block an action regardless of what Claude decides, use a PreToolUse hook or a deny rule.

## Task 3.2: Custom slash commands and skills

**Commands:**
- .claude/commands/ in the repo: project-scoped, shared through version control. Every developer who clones or pulls gets them. (Official sample: a team /review command goes here.)
- ~/.claude/commands/: personal commands, not shared.

**Skills:** .claude/skills/<name>/SKILL.md in the repo, or ~/.claude/skills/<name>/SKILL.md for personal skills. YAML frontmatter fields the guide tests:
- context: fork runs the skill in an isolated subagent context, so verbose output (codebase analysis) or exploratory output (brainstorming alternatives) does not pollute the main conversation. Only the result comes back.
- allowed-tools limits the tools used while the skill runs. Example: only file-write operations, so the skill cannot do anything destructive. (Current docs describe allowed-tools as tools pre-approved while the skill is active and add a separate disallowed-tools field. For the exam, allowed-tools is the answer for scoping a skill's tools.)
- argument-hint shows the developer what arguments to pass, such as [issue-number], when they invoke the skill without arguments.
- Other real fields: name, description (how Claude decides to use the skill), disable-model-invocation (only the user can trigger it), model, agent.

**Personal variants.** To customize a team skill for yourself, create a copy in ~/.claude/skills/ under a different name so you do not change what teammates get.

**Skills versus CLAUDE.md.** Skills are loaded on demand for a task-specific workflow; the body only enters context when used. CLAUDE.md is always loaded and is for universal standards.

## Task 3.3: Path-specific rules

A rule file in .claude/rules/ with YAML frontmatter like this loads only when Claude reads or edits a matching file:

```markdown
---
paths:
  - "terraform/**/*"
---
Terraform conventions...
```

- Saves context and tokens, because irrelevant rules stay out.
- Glob patterns match by file type anywhere in the tree: **/*.test.tsx catches every test file in every directory.
- Choose a path-scoped rule over a subdirectory CLAUDE.md when the files are spread across many directories. A subdirectory CLAUDE.md is bound to one directory.

Official sample: test files live next to the code they test throughout the repo, and all tests must follow the same conventions. Answer: .claude/rules/ files with glob patterns in paths. Not one big root CLAUDE.md (relies on inference), not skills (need invocation, so not automatic), not per-directory CLAUDE.md files (directory-bound).

## Task 3.4: Plan mode versus direct execution

**Use plan mode** for large-scale changes, multiple valid approaches, architectural decisions and multi-file work: restructuring a monolith into microservices, a library migration touching 45 or more files, choosing between integration approaches with different infrastructure needs. Plan mode lets Claude explore and design safely before changing anything, which prevents expensive rework.

**Use direct execution** for simple, well-scoped changes: a single-file bug fix with a clear stack trace, adding one date-validation conditional.

**Combine them.** Plan the migration in plan mode, then execute the approved plan directly.

**The Explore subagent** handles verbose discovery and returns a summary, which protects the main conversation's context during multi-phase tasks.

Official sample: for a microservices restructuring, enter plan mode first. "Start direct and switch if it gets complex" is wrong because the complexity is already stated in the requirements.

## Task 3.5: Iterative refinement

- **Show, do not describe.** When prose descriptions are interpreted inconsistently, give 2 or 3 concrete input and output examples.
- **Test-driven iteration.** Write tests that cover expected behavior, edge cases and performance first, then iterate by sharing the failing test output.
- **The interview pattern.** Ask Claude to interview you before implementing in an unfamiliar domain, surfacing things like cache invalidation strategy and failure modes you had not considered.
- **Edge cases.** To fix edge-case handling, such as null values in a migration script, give a specific test case with the example input and expected output.
- **One message or several.** If the issues interact, describe all of them in one detailed message. If they are independent, fix them one at a time.

## Task 3.6: Claude Code in CI/CD

**Flags you must know:**
- `-p` / `--print`: non-interactive mode. Runs the prompt, prints the result, exits. Without it, a pipeline job hangs waiting for input. (Official sample: the hanging job is fixed with claude -p "...". CLAUDE_HEADLESS and --batch do not exist, and redirecting stdin is a workaround, not the answer.)
- `--output-format json`: machine-readable output.
- `--json-schema '<schema>'`: validated JSON matching a schema, print mode only. Combine with --output-format json to post findings as inline pull request comments.
- `--max-turns N`: caps agentic turns in print mode.
- `--max-budget-usd X`: stops the run when estimated spend reaches the cap, print mode only. Subagent spend counts toward it.
- `--system-prompt`: replaces the whole default system prompt. `--append-system-prompt`: adds to the end of the default prompt and keeps its built-in behavior.
- `--resume` and `--continue` resume sessions; `--fork-session` with them creates a new session ID.

**Context for CI runs.** CLAUDE.md is how CI-invoked Claude Code learns testing standards, fixture conventions and review criteria. Document valuable test criteria and available fixtures there to get better, less redundant tests.

**REVIEW.md** is a file at the repository root with instructions for code review only: what to flag, at what severity, and what to skip. Project-wide rules stay in CLAUDE.md, which reviews also read. Claude Code's Code Review reads REVIEW.md from the base or default branch, never from the pull request's own changes, so merge a REVIEW.md change before expecting it to apply.

**Independent review.** The same session that generated code is a weak reviewer of its own changes, because it carries its own reasoning forward. Use a separate, independent instance for review.

**Re-runs after new commits.** Include the previous review findings in context and tell Claude to report only new or still-unaddressed issues, which avoids duplicate comments.

**Test generation.** Provide the existing test files so Claude does not suggest scenarios the suite already covers.

**Turn and budget limits.** Set --max-turns and --max-budget-usd so a run that would loop or overspend stops itself.

## Domain 3 traps in one list

1. Team instructions in ~/.claude/CLAUDE.md. Teammates never get them.
2. Team commands in ~/.claude/commands/ instead of .claude/commands/.
3. A per-directory CLAUDE.md for conventions that span many directories. Use .claude/rules/ with paths globs.
4. Treating CLAUDE.md as enforcement. Prohibitions go in permission deny rules; must-run actions go in hooks.
5. Direct execution for an architectural change, or plan mode for a one-line fix.
6. Pipeline hangs fixed with invented flags. The real answer is -p.
7. Letting the generating session review its own code.
8. Re-running reviews without prior findings, which produces duplicate comments.
9. Putting review-only calibration in CLAUDE.md instead of REVIEW.md, or editing REVIEW.md inside the pull request and expecting that same review to use it.
