# @tnmy57/iview

A zero-dependency skill for Claude Code, Codex, Gemini CLI, and Google Antigravity. Install it once to generate interview prep notes in a **gitignored `interview/` folder**, sized to the project's depth.

## Install (once)

```bash
npm i -g "@tnmy57/iview"
interview-prep install            # all agents, or: --agent claude|codex|gemini|antigravity
```

## Use (in any repo)

Start a new agent session in the repository.

| Agent | Invoke | Installed file |
|---|---|---|
| Claude Code | `/interview` | `~/.claude/skills/interview/SKILL.md` |
| Codex | `$interview` or select **interview** from `/skills` where available | `~/.agents/skills/interview/SKILL.md` |
| Gemini CLI | `/interview` | `~/.gemini/commands/interview.toml` |
| Google Antigravity | `/interview` | `~/.gemini/config/skills/interview/SKILL.md` |

You can also say "prepare interview materials."

The agent runs `interview-prep init` (creates `interview/`, adds it to `.gitignore`, writes a repo snapshot), reads your code, and picks the structure:

| Tier | Output |
|------|--------|
| small | `interview/README.md` |
| medium | `README.md`, `architecture.md`, `qna.md`, `challenges-and-tradeoffs.md` |
| large | medium set + one folder per module, plus `database.md`, `auth-and-security.md`, `ai-rag.md`, `devops.md`... only if the repo has them |

For a one-time setup, run `npx "@tnmy57/iview" init`, then tell your agent *"follow interview/_START_HERE.md"*.

## Commands

`install` · `uninstall` · `init` · `status`

## Notes

- The agent never invents metrics; it leaves `TODO(user)` markers.
- Prep notes live in `interview/`. Setup adds an ignore rule to `.gitignore` when needed.
- Run `interview-prep status` to confirm the installed files and invocation for each agent.
