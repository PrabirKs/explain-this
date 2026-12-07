const fs = require("fs");
const path = require("path");
const { loadGitignoreRules, isGitIgnored } = require("./gitignore");

const DEFAULT_EXCLUDES = new Set([
  "node_modules",
  ".git",
  "coverage",
]);

/**
 * Recursively collect formatted tree lines for a directory.
 * @param {string} dir
 * @param {string} rootDir
 * @param {Array} gitignoreRules
 * @param {Set<string>} excludes
 * @param {string} prefix
 * @param {string[]} output
 */
function walkDirectory(dir, rootDir, gitignoreRules, excludes, prefix, output) {
  const items = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((item) => {
      if (excludes.has(item.name)) return false;
      const fullPath = path.join(dir, item.name);
      const relPath = path.relative(rootDir, fullPath).split(path.sep).join("/");
      return !isGitIgnored(relPath, item.name, item.isDirectory(), gitignoreRules);
    })
    .sort((a, b) => {
      if (a.isDirectory() && !b.isDirectory()) return -1;
      if (!a.isDirectory() && b.isDirectory()) return 1;
      return a.name.localeCompare(b.name);
    });

  items.forEach((item, index) => {
    const last = index === items.length - 1;

    output.push(`${prefix}${last ? "└── " : "├── "}${item.name}`);

    if (item.isDirectory()) {
      walkDirectory(
        path.join(dir, item.name),
        rootDir,
        gitignoreRules,
        excludes,
        prefix + (last ? "    " : "│   "),
        output
      );
    }
  });
}

/**
 * Build the formatted directory tree string for rootDir.
 * @param {string} [rootDir=process.cwd()]
 * @param {{ excludes?: Set<string>, all?: boolean }} [options]
 * @returns {string}
 */
function buildTree(rootDir = process.cwd(), options = {}) {
  const excludes = options.excludes || DEFAULT_EXCLUDES;
  const gitignoreRules = options.all ? [] : loadGitignoreRules(rootDir);
  const output = [path.basename(rootDir)];

  walkDirectory(rootDir, rootDir, gitignoreRules, excludes, "", output);

  return output.join("\n");
}

module.exports = {
  DEFAULT_EXCLUDES,
  buildTree,
};
