# interview-prep-skill

A tiny, zero-dependency skill for AI coding agents (Claude Code, Codex, Gemini CLI). Install once globally; in any repo, your agent analyzes the code and writes interview prep notes into a **gitignored `interview/` folder**, sized to the project's depth.

## Install (once)

```bash
npm i -g interview-prep-skill
interview-prep install            # all agents, or: --agent claude|codex|gemini
```

## Use (in any repo)

Open your AI agent and say:

> prepare interview materials

The agent runs `interview-prep init` (creates `interview/`, adds it to `.gitignore`, writes a repo snapshot), reads your code, and picks the structure:

| Tier | Output |
|------|--------|
| small | `interview/README.md` |
| medium | `README.md`, `architecture.md`, `qna.md`, `challenges-and-tradeoffs.md` |
| large | medium set + one folder per module, plus `database.md`, `auth-and-security.md`, `ai-rag.md`, `devops.md`... only if the repo has them |

No global install? Run `npx interview-prep-skill init`, then tell any agent: *"follow interview/_START_HERE.md"*.

## Commands

`install` · `uninstall` · `init` · `status`

## Notes

- The agent never invents metrics; it leaves `TODO(user)` markers.
- Only writes inside `interview/`.
- Skill locations: Claude `~/.claude/skills/interview-prep/`, Codex `~/.codex/AGENTS.md`, Gemini `~/.gemini/GEMINI.md` (marked block, removed cleanly on uninstall).
