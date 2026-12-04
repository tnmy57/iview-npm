const fs = require("fs");
const path = require("path");

const IGNORE_DIRS = new Set([
  ".git", "node_modules", "dist", "build", ".next", ".nuxt", "out", "coverage",
  "vendor", "venv", ".venv", "__pycache__", "target", ".idea", ".vscode",
  ".turbo", ".cache", "interview",
]);
const CODE_EXT = new Set([
  ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".py", ".go", ".java", ".kt",
  ".rb", ".php", ".rs", ".cs", ".swift", ".c", ".cpp", ".h", ".vue", ".svelte",
  ".sql", ".prisma", ".graphql",
]);
const MANIFESTS = [
  "package.json", "requirements.txt", "pyproject.toml", "go.mod", "pom.xml",
  "build.gradle", "Cargo.toml", "Gemfile", "composer.json",
];
const SIGNALS = {
  "Docker": ["Dockerfile", "docker-compose.yml", "docker-compose.yaml"],
  "CI/CD": [".github/workflows", "Jenkinsfile", ".gitlab-ci.yml", ".circleci"],
  "NGINX": ["nginx.conf"],
  "PM2": ["ecosystem.config.js", "ecosystem.config.cjs"],
  "Prisma": ["prisma/schema.prisma"],
  "Env config": [".env.example", ".env.sample"],
};

function walk(dir, root, acc, depth = 0) {
  if (depth > 8 || acc.files.length > 20000) return;
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    const rel = path.relative(root, full);
    if (e.isDirectory()) {
      if (IGNORE_DIRS.has(e.name)) continue;
      walk(full, root, acc, depth + 1);
    } else if (e.isFile()) {
      acc.files.push(rel);
    }
  }
}

function countLines(file) {
  try {
    if (fs.statSync(file).size > 1_000_000) return 0;
    return fs.readFileSync(file, "utf8").split("\n").length;
  } catch { return 0; }
}

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return null; }
}

function analyze(root) {
  const acc = { files: [] };
  walk(root, root, acc);

  const byExt = {};
  const byTop = {};
  let loc = 0, codeFiles = 0, testFiles = 0;
  for (const f of acc.files) {
    const ext = path.extname(f).toLowerCase();
    if (!CODE_EXT.has(ext)) continue;
    codeFiles++;
    byExt[ext] = (byExt[ext] || 0) + 1;
    const lines = countLines(path.join(root, f));
    loc += lines;
    const key = f.includes(path.sep) ? f.split(path.sep)[0] : "(root)";
    byTop[key] = byTop[key] || { files: 0, loc: 0 };
    byTop[key].files++;
    byTop[key].loc += lines;
    const norm = f.split(path.sep).join("/");
    if (/[._](test|spec)\./.test(norm) || /(^|\/)(tests?|__tests__)\//.test(norm)) testFiles++;
  }

  const manifests = MANIFESTS.filter((m) => fs.existsSync(path.join(root, m)));
  const pkg = readJson(path.join(root, "package.json"));
  const deps = pkg ? Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }) : [];

  const signals = Object.entries(SIGNALS)
    .filter(([, paths]) => paths.some((p) => fs.existsSync(path.join(root, p))))
    .map(([name]) => name);

  const subManifests = acc.files.filter(
    (f) => f.includes(path.sep) && MANIFESTS.includes(path.basename(f)) && f.split(path.sep).length <= 3
  );
  const multiModule = Boolean(pkg && pkg.workspaces) || subManifests.length > 1;

  let tier = "small";
  if (loc > 1500 || codeFiles > 40) tier = "medium";
  if (loc > 12000 || codeFiles > 250 || (multiModule && codeFiles > 80)) tier = "large";

  return {
    name: (pkg && pkg.name) || path.basename(root),
    description: (pkg && pkg.description) || "",
    codeFiles, loc, testFiles, byExt, byTop, manifests, deps, signals, multiModule, tier,
  };
}

function toMarkdown(s) {
  const top = Object.entries(s.byTop)
    .sort((a, b) => b[1].loc - a[1].loc)
    .slice(0, 15)
    .map(([k, v]) => `- \`${k}\`: ${v.files} files, ~${v.loc} lines`)
    .join("\n");
  const exts = Object.entries(s.byExt)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `${k} (${v})`)
    .join(", ");
  return `# Repo snapshot (auto-generated)

- **Project:** ${s.name}${s.description ? ` - ${s.description}` : ""}
- **Source files:** ${s.codeFiles} | **Approx. lines:** ${s.loc} | **Test files:** ${s.testFiles}
- **Languages:** ${exts || "n/a"}
- **Manifests:** ${s.manifests.join(", ") || "none"}
- **Tooling signals:** ${s.signals.join(", ") || "none"}
- **Multi-module/monorepo:** ${s.multiModule ? "yes" : "no"}
- **Suggested tier:** **${s.tier}** (small = 1 file, medium = 4 files, large = per-module folders)

## Biggest areas
${top || "- n/a"}

## Dependencies (top 40)
${s.deps.slice(0, 40).map((d) => `\`${d}\``).join(", ") || "n/a"}

> This snapshot is a heuristic. Read the actual code before writing notes.
`;
}

module.exports = { analyze, toMarkdown };
