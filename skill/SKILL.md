---
name: interview-prep
description: Analyze the current repository and generate interview preparation notes in a gitignored `interview/` folder. Use when the user asks to prepare for interviews about a project, or says "interview prep", "prepare interview materials", or "/interview-prep".
---

# Interview Prep

Turn this repository into interview-ready study material. You decide the structure; the depth must match the project.

## Steps

1. **Set up.** Run `npx interview-prep-skill init` in the repo root (skip if `interview/.snapshot.md` already exists). This creates `interview/`, adds it to `.gitignore`, and writes `interview/.snapshot.md` (file counts, stack, tooling, size tier).
2. **Read** `interview/.snapshot.md`, then actually read the code: entry points, routing, data models, config, auth, Dockerfile/CI, and 2-3 core modules. Never write about something you did not see in the code.
3. **Pick a tier** (the snapshot suggests one; override if the code says otherwise):
   - **small**: a single `interview/README.md` (pitch, stack, architecture, 8-12 Q&As, challenges).
   - **medium**: `README.md` + `architecture.md` + `qna.md` + `challenges-and-tradeoffs.md`.
   - **large**: the medium set, plus one folder per major module/service: `interview/<module>/notes.md`, and extras only when the repo has them (`database.md`, `auth-and-security.md`, `ai-rag.md`, `devops.md`, `scaling.md`, `testing.md`).
4. **Write crisp content.** Per file: short bullets, real file paths, likely interviewer questions with 2-4 line answers, and "why this choice over X" for every major tech decision. Include a 60-second pitch and a sketchable architecture (ASCII or Mermaid) in the top-level README.
5. **Skip what does not exist.** No auth in the repo means no auth file. Depth over padding.
6. **Never invent numbers.** Where impact metrics (users, latency, savings) are needed, leave `TODO(user): add real number` for the user to fill.
7. **Finish** by listing the files you created and the 3 weakest spots an interviewer might probe.

## Rules

- Only write inside `interview/`. Never modify source code.
- Confirm `.gitignore` contains `interview/`; if not, run `npx interview-prep-skill init` again.
- Re-running updates existing notes; do not overwrite user edits without asking.
