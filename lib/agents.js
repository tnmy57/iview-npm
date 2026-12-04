const fs = require("fs");
const os = require("os");
const path = require("path");

const START = "<!-- interview-prep-skill:start -->";
const END = "<!-- interview-prep-skill:end -->";
const home = os.homedir();

const AGENTS = {
  claude: { type: "skill", dir: path.join(home, ".claude", "skills", "interview-prep") },
  codex: { type: "block", file: path.join(home, ".codex", "AGENTS.md") },
  gemini: { type: "block", file: path.join(home, ".gemini", "GEMINI.md") },
};

const skillText = () => fs.readFileSync(path.join(__dirname, "..", "skill", "SKILL.md"), "utf8");
const stripFrontmatter = (t) => t.replace(/^---[\s\S]*?---\s*/, "");
const blockText = () =>
  `${START}\n## Interview Prep (interview-prep-skill)\nWhen the user asks for interview prep for a repo, follow these instructions.\n\n${stripFrontmatter(skillText())}\n${END}\n`;
const removeBlock = (text) => text.replace(new RegExp(`\\n?${START}[\\s\\S]*?${END}\\n?`, "g"), "\n");

function install(name) {
  const a = AGENTS[name];
  if (a.type === "skill") {
    fs.mkdirSync(a.dir, { recursive: true });
    fs.writeFileSync(path.join(a.dir, "SKILL.md"), skillText());
    return a.dir;
  }
  fs.mkdirSync(path.dirname(a.file), { recursive: true });
  const existing = fs.existsSync(a.file) ? removeBlock(fs.readFileSync(a.file, "utf8")).trim() : "";
  fs.writeFileSync(a.file, (existing ? existing + "\n\n" : "") + blockText());
  return a.file;
}

function uninstall(name) {
  const a = AGENTS[name];
  if (a.type === "skill") {
    if (!fs.existsSync(a.dir)) return false;
    fs.rmSync(a.dir, { recursive: true, force: true });
    return true;
  }
  if (!fs.existsSync(a.file)) return false;
  const t = fs.readFileSync(a.file, "utf8");
  if (!t.includes(START)) return false;
  fs.writeFileSync(a.file, removeBlock(t).trim() + "\n");
  return true;
}

module.exports = { AGENTS, install, uninstall, skillText };
