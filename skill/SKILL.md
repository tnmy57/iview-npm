---
name: interview
description: Turn a repository into technical interview prep with a project pitch, architecture walkthrough, and questions grounded in the code. Use for requests to prepare interview materials for a repository or update its existing prep notes.
---

# Interview Prep

Prepare the user to explain how the project works, discuss its tradeoffs, and answer follow-up questions. Use the selected repository and tailor the depth and questions to any role, interview format, or time budget the user gives. Default to a technical project walkthrough.

## Set up the notes

- Use `interview/` at the repository root. In a Git repo, start with `git ls-files -- interview/` to identify tracked entries. Limit repository edits to `interview/` and any needed ignore rule in the root `.gitignore`.
- On a fresh run with no existing folder or tracked entries there, run `interview-prep init` from the root if installed, or `npx "@tnmy57/iview" init` if available. The initializer creates the folder, adds an ignore rule, and writes `.snapshot.md` and `_START_HERE.md`. If the CLI is unavailable or its setup conflicts with the user's constraints, create the output folder directly as needed.
- Before writing notes in a Git repo, confirm each destination is ignored with `git check-ignore`. If a rule is missing, add `/interview/` to the root `.gitignore` where the user's constraints allow it, then check again. If a destination is tracked or still unignored, deliver its material in chat and identify the affected path.
- On repeat runs, reuse the existing setup because the initializer rewrites its two setup files. Update the relevant sections in place and preserve the user's edits, answers, and filled-in placeholders. Treat `.snapshot.md` as an optional starting point and verify it against the current tree.

## Build the walkthrough from evidence

Find the project's purpose and entry points in its README, manifests, and source. Trace a representative flow from its input or trigger through the main logic to an observable result. Inspect relevant tests and configuration to support claims about behavior, failure handling, or deployment. In a monorepo, prioritize the services on that flow and any areas the user names.

Link important claims to relative source paths. Use call sites to verify how dependencies are used and describe deployment configuration as intended setup. Distinguish observed behavior from inferred rationale and proposed changes. Use first-person claims about ownership or impact only when the user has supplied them. Use specific `TODO(user)` prompts for important missing details, such as `TODO(user): confirm your role in the migration` or `TODO(user): add measured p95 latency`.

## Write notes the user can rehearse

Choose the amount of material based on the code and the user's priorities. Use the snapshot's size tier as a hint.

| Project | Suggested notes inside `interview/` |
| --- | --- |
| Small | `README.md` with the pitch, architecture, 8 to 12 focused Q&As, and challenges or tradeoffs. |
| Medium | `README.md`, `architecture.md`, `qna.md`, and `challenges-and-tradeoffs.md`. |
| Large | The medium set plus `<module>/notes.md` for major modules worth discussing. Add topic files only when they support a distinct interview discussion. |

Start `interview/README.md` with a 60-second pitch that explains the problem, who the project serves, and how it works. Include a diagram the user can sketch from memory (Mermaid or ASCII), a short walkthrough of the main flow, and links to any additional notes.

Phrase questions as an interviewer would. Lead each answer with a direct response, then explain the mechanism and point to the relevant code. For major decisions, cover the tradeoff against a plausible alternative and when that alternative would make sense. Include follow-ups about failures or limits the code actually exposes. Keep answers short enough to say aloud.

Before finishing, verify that relative links resolve from each note and that claims match the current code. Link the notes created or updated, and give the user up to three concrete areas to rehearse first.
