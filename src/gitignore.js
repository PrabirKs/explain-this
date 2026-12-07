const fs = require("fs");
const path = require("path");

/**
 * Convert a single .gitignore glob pattern into an anchored RegExp.
 * @param {string} pattern
 * @returns {RegExp}
 */
function globToRegex(pattern) {
  let regex = "";
  let i = 0;

  while (i < pattern.length) {
    const ch = pattern[i];

    if (ch === "\\" && i + 1 < pattern.length) {
      regex += pattern[i + 1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      i += 2;
      continue;
    }

    if (ch === "*") {
      if (pattern[i + 1] === "*") {
        if (pattern[i + 2] === "/") {
          regex += "(?:.+/)?";
          i += 3;
          continue;
        }
        regex += ".*";
        i += 2;
        continue;
      }
      regex += "[^/]*";
      i += 1;
      continue;
    }

    if (ch === "?") {
      regex += "[^/]";
      i += 1;
      continue;
    }

    if (ch === "[") {
      const closeIdx = pattern.indexOf("]", i + 1);
      if (closeIdx !== -1) {
        let content = pattern.slice(i + 1, closeIdx);
        if (content.startsWith("!")) {
          content = "^" + content.slice(1);
        }
        regex += `[${content}]`;
        i = closeIdx + 1;
        continue;
      }
    }

    regex += ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    i += 1;
  }

  return new RegExp(`^${regex}$`);
}

/**
 * Load and parse .gitignore rules from rootDir if a .gitignore file exists.
 * @param {string} rootDir
 * @returns {Array<{negate: boolean, dirOnly: boolean, anchored: boolean, regex: RegExp}>}
 */
function loadGitignoreRules(rootDir) {
  const gitignorePath = path.join(rootDir, ".gitignore");
  if (!fs.existsSync(gitignorePath)) {
    return [];
  }

  const content = fs.readFileSync(gitignorePath, "utf8");
  const rules = [];

  for (const rawLine of content.split(/\r?\n/)) {
    let line = rawLine.replace(/(?<!\\)\s+$/, "");
    if (!line || line.startsWith("#")) {
      continue;
    }

    let negate = false;
    if (line.startsWith("!")) {
      negate = true;
      line = line.slice(1);
    }

    if (!line) {
      continue;
    }

    let dirOnly = false;
    if (line.endsWith("/")) {
      dirOnly = true;
      line = line.slice(0, -1);
    }

    if (!line) {
      continue;
    }

    let anchored = false;
    if (line.startsWith("/")) {
      anchored = true;
      line = line.slice(1);
    } else if (line.includes("/")) {
      anchored = true;
    }

    if (!line) {
      continue;
    }

    rules.push({
      negate,
      dirOnly,
      anchored,
      regex: globToRegex(line),
    });
  }

  return rules;
}

/**
 * Check whether a relative path is ignored by the parsed .gitignore rules.
 * @param {string} relPath - POSIX-style path relative to rootDir
 * @param {string} name - Entry basename
 * @param {boolean} isDir
 * @param {Array<{negate: boolean, dirOnly: boolean, anchored: boolean, regex: RegExp}>} rules
 * @returns {boolean}
 */
function isGitIgnored(relPath, name, isDir, rules) {
  let ignored = false;

  for (const rule of rules) {
    if (rule.dirOnly && !isDir) {
      continue;
    }

    const target = rule.anchored ? relPath : name;
    if (rule.regex.test(target)) {
      ignored = !rule.negate;
    }
  }

  return ignored;
}

module.exports = {
  globToRegex,
  loadGitignoreRules,
  isGitIgnored,
};
