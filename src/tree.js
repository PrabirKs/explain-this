const fs = require("fs");
const path = require("path");
const { loadGitignoreRules, isGitIgnored } = require("./gitignore");

const DEFAULT_EXCLUDES = new Set([
  "node_modules",
  ".git",
  "coverage",
]);

/**
 * Format a byte count into a human-readable size string (e.g., "512 b", "2 kb").
 * @param {number} bytes
 * @returns {string}
 */
function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} b`;
  const units = ["kb", "mb", "gb", "tb"];
  let value = bytes / 1024;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${Number(value.toFixed(1))} ${units[unitIndex]}`;
}

/**
 * Safely read a file's size in bytes, returning undefined if stat fails.
 * @param {string} filePath
 * @returns {number | undefined}
 */
function getFileSize(filePath) {
  try {
    return fs.statSync(filePath).size;
  } catch {
    return undefined;
  }
}

/**
 * Recursively collect formatted tree lines for a directory.
 * @param {string} dir
 * @param {string} rootDir
 * @param {Array} gitignoreRules
 * @param {Set<string>} excludes
 * @param {boolean} showSize
 * @param {string} prefix
 * @param {string[]} output
 * @returns {number} Total byte size of included entries in dir
 */
function walkDirectory(
  dir,
  rootDir,
  gitignoreRules,
  excludes,
  showSize,
  prefix,
  output
) {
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

  let totalBytes = 0;

  items.forEach((item, index) => {
    const last = index === items.length - 1;
    const connector = last ? "└── " : "├── ";
    const fullPath = path.join(dir, item.name);

    if (item.isDirectory()) {
      const childLines = [];
      const dirBytes = walkDirectory(
        fullPath,
        rootDir,
        gitignoreRules,
        excludes,
        showSize,
        prefix + (last ? "    " : "│   "),
        childLines
      );
      totalBytes += dirBytes;
      const label = showSize
        ? `${item.name} (${formatSize(dirBytes)})`
        : item.name;
      output.push(`${prefix}${connector}${label}`);
      output.push(...childLines);
    } else {
      const fileBytes = showSize ? getFileSize(fullPath) : 0;
      totalBytes += fileBytes ?? 0;
      const sizeLabel =
        fileBytes === undefined ? "undefined" : formatSize(fileBytes);
      const label = showSize ? `${item.name} (${sizeLabel})` : item.name;
      output.push(`${prefix}${connector}${label}`);
    }
  });

  return totalBytes;
}

/**
 * Build the formatted directory tree string for rootDir.
 * @param {string} [rootDir=process.cwd()]
 * @param {{ excludes?: Set<string>, all?: boolean, size?: boolean }} [options]
 * @returns {string}
 */
function buildTree(rootDir = process.cwd(), options = {}) {
  const excludes = options.excludes || DEFAULT_EXCLUDES;
  const showSize = Boolean(options.size);
  const gitignoreRules = options.all ? [] : loadGitignoreRules(rootDir);
  const childLines = [];

  const totalBytes = walkDirectory(
    rootDir,
    rootDir,
    gitignoreRules,
    excludes,
    showSize,
    "",
    childLines
  );

  const rootName = path.basename(rootDir);
  const rootLabel = showSize ? `${rootName} (${formatSize(totalBytes)})` : rootName;

  return [rootLabel, ...childLines].join("\n");
}

module.exports = {
  DEFAULT_EXCLUDES,
  buildTree,
};
