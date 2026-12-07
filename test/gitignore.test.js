const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { loadGitignoreRules, isGitIgnored } = require("../src/gitignore");

test("loadGitignoreRules returns empty array when .gitignore is absent", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "gitignore-empty-"));
  try {
    assert.deepEqual(loadGitignoreRules(tmpDir), []);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("isGitIgnored handles wildcards, negation, directory-only, and anchored rules", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "gitignore-rules-"));
  try {
    fs.writeFileSync(
      path.join(tmpDir, ".gitignore"),
      [
        "# ignore logs",
        "",
        "*.log",
        "!logs/keep.log",
        "tempdir/",
        "/root-only.txt",
        "**/*.tmp",
        ".env",
      ].join("\n")
    );

    const rules = loadGitignoreRules(tmpDir);

    assert.equal(isGitIgnored("app.log", "app.log", false, rules), true);
    assert.equal(isGitIgnored("logs/error.log", "error.log", false, rules), true);
    assert.equal(isGitIgnored("logs/keep.log", "keep.log", false, rules), false);

    assert.equal(isGitIgnored("tempdir", "tempdir", true, rules), true);
    assert.equal(isGitIgnored("tempdir", "tempdir", false, rules), false);

    assert.equal(isGitIgnored("root-only.txt", "root-only.txt", false, rules), true);
    assert.equal(isGitIgnored("src/root-only.txt", "root-only.txt", false, rules), false);

    assert.equal(isGitIgnored("src/nested/a.tmp", "a.tmp", false, rules), true);
    assert.equal(isGitIgnored(".env", ".env", false, rules), true);
    assert.equal(isGitIgnored("README.md", "README.md", false, rules), false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
