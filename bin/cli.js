#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const { AGENTS, install, uninstall, isInstalled, skillText } = require("../lib/agents");
const { analyze, toMarkdown } = require("../lib/snapshot");

const [cmd, ...rest] = process.argv.slice(2);
const flag = (n) => {
  const i = rest.indexOf(n);
  return i >= 0 ? rest[i + 1] : null;
};

function pickAgents() {
  const a = flag("--agent") || "all";
  if (a === "all") return Object.keys(AGENTS);
  if (!Object.hasOwn(AGENTS, a)) {
    console.error(`Unknown agent "${a}". Use: ${Object.keys(AGENTS).join(", ")}, all`);
    process.exit(1);
  }
  return [a];
}

function ensureGitignore(root) {
  const file = path.join(root, ".gitignore");
  const text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
  const has = text.split(/\r?\n/).some((l) => ["interview", "interview/", "/interview", "/interview/"].includes(l.trim()));
  if (has) return false;
  const sep = text && !text.endsWith("\n") ? "\n" : "";
  fs.writeFileSync(file, text + sep + "\n# interview prep notes (private)\ninterview/\n");
  return true;
}

function help() {
  console.log(`interview-prep - AI-agent skill for interview prep notes

Usage:
  interview-prep install [--agent claude|codex|gemini|antigravity|all]
                                                             Install the skill or command for your user
  interview-prep uninstall [--agent ...]                     Remove it
  interview-prep init                                        In a repo: create interview/, update .gitignore, write snapshot
  interview-prep status                                      Show where the skill is installed

Then open your AI agent in the repo and say: "prepare interview materials".`);
}

switch (cmd) {
  case "install":
    for (const a of pickAgents()) {
      try {
        console.log(`✔ ${a}: ${install(a)} (use ${AGENTS[a].invoke} in a new session)`);
      } catch (error) {
        console.error(`✗ ${a}: ${error.message}`);
        process.exitCode = 1;
      }
    }
    break;

  case "uninstall":
    for (const a of pickAgents()) console.log(`${uninstall(a) ? "✔ removed" : "- not found"}: ${a}`);
    break;

  case "init": {
    const root = process.cwd();
    const dir = path.join(root, "interview");
    fs.mkdirSync(dir, { recursive: true });
    const added = ensureGitignore(root);
    const snap = analyze(root);
    fs.writeFileSync(path.join(dir, ".snapshot.md"), toMarkdown(snap));
    fs.writeFileSync(path.join(dir, "_START_HERE.md"), skillText()); // agent-agnostic entry point
    console.log(`✔ interview/ ready (${snap.tier} project: ${snap.codeFiles} files, ~${snap.loc} lines)`);
    console.log(added ? "✔ added interview/ to .gitignore" : "✔ .gitignore already ignores interview/");
    console.log('\nNext: ask your AI agent to "prepare interview materials"\n(or "follow interview/_START_HERE.md" if the skill is not installed).');
    break;
  }

  case "status":
    for (const name of pickAgents()) {
      const { file, invoke } = AGENTS[name];
      console.log(`${isInstalled(name) ? "✔" : "✗"} ${name}: ${invoke} (${file})`);
    }
    break;

  default:
    help();
}
