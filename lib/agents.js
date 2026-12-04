const fs = require("fs");
const os = require("os");
const path = require("path");

const START = "<!-- interview-prep-skill:start -->";
const END = "<!-- interview-prep-skill:end -->";
const MANAGED = "<!-- Managed by @tnmy57/iview -->";
const home = os.homedir();
const codexHome = process.env.CODEX_HOME || path.join(home, ".codex");
const oldClaudeSkill = path.join(home, ".claude", "skills", "interview-prep", "SKILL.md");

const AGENTS = {
  claude: { file: path.join(home, ".claude", "skills", "interview", "SKILL.md"), invoke: "/interview" },
  codex: {
    file: path.join(home, ".agents", "skills", "interview", "SKILL.md"),
    invoke: "$interview",
    legacy: path.join(codexHome, "AGENTS.md"),
  },
  gemini: {
    file: path.join(home, ".gemini", "commands", "interview.toml"),
    invoke: "/interview",
    legacy: path.join(home, ".gemini", "GEMINI.md"),
  },
  antigravity: {
    file: path.join(home, ".gemini", "config", "skills", "interview", "SKILL.md"),
    invoke: "/interview",
  },
};

const skillText = () => fs.readFileSync(path.join(__dirname, "..", "skill", "SKILL.md"), "utf8");
const frontmatter = /^---\r?\n[\s\S]*?\r?\n---\r?\n/;
const commandMarker = MANAGED.replace("<!-- ", "# ").replace(" -->", "");

function installedText(name) {
  const skill = skillText();
  if (name === "gemini") {
    const prompt = JSON.stringify(skill.replace(frontmatter, ""));
    return [commandMarker, 'description = "Prepare for a technical interview about this repository."', `prompt = ${prompt}`, ""].join("\n");
  }
  return skill.replace(frontmatter, (header) => `${header}\n${MANAGED}\n`);
}

function isManaged(name, text) {
  return name === "gemini"
    ? text.split(/\r?\n/, 1)[0] === commandMarker
    : text.replace(frontmatter, "").trimStart().startsWith(MANAGED);
}

function isInstalled(name) {
  const { file } = AGENTS[name];
  return fs.existsSync(file) && isManaged(name, fs.readFileSync(file, "utf8"));
}

function removeLegacyBlock(file) {
  if (!file || !fs.existsSync(file)) return false;
  const existing = fs.readFileSync(file, "utf8");
  const updated = existing.replace(new RegExp(`^${START}\\r?\\n[\\s\\S]*?^${END}(?:\\r?\\n|$)`, "gm"), "");
  if (updated === existing) return false;
  fs.writeFileSync(file, updated, "utf8");
  return true;
}

function install(name) {
  const { file, legacy } = AGENTS[name];
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const flag = isInstalled(name) ? "w" : "wx";
  if (flag === "wx" && fs.existsSync(file)) {
    throw new Error(`An existing customization already uses ${AGENTS[name].invoke} at ${file}`);
  }
  fs.writeFileSync(file, installedText(name), { encoding: "utf8", flag });
  removeLegacyBlock(legacy);
  return file;
}

function uninstall(name) {
  const { file, legacy } = AGENTS[name];
  const installed = isInstalled(name);
  if (installed) fs.unlinkSync(file);
  if (name === "claude" && fs.existsSync(oldClaudeSkill)) {
    const oldSkill = fs.readFileSync(oldClaudeSkill, "utf8");
    if (/^name: interview-prep\r?$/m.test(oldSkill) &&
        /npx (?:interview-prep-skill|"@tnmy57\/iview") init/.test(oldSkill)) {
      fs.unlinkSync(oldClaudeSkill);
      return true;
    }
  }
  return removeLegacyBlock(legacy) || installed;
}

module.exports = { AGENTS, install, uninstall, isInstalled, skillText };
