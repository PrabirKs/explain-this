const { buildTree, DEFAULT_EXCLUDES } = require("./src/tree");
const { loadGitignoreRules, isGitIgnored, globToRegex } = require("./src/gitignore");
const { copyToClipboard } = require("./src/clipboard");

module.exports = {
  buildTree,
  DEFAULT_EXCLUDES,
  loadGitignoreRules,
  isGitIgnored,
  globToRegex,
  copyToClipboard,
};
