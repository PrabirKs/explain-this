const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { buildTree } = require("../src/tree");

test("buildTree skips files and folders listed in root .gitignore", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tree-test-"));
  try {
    fs.mkdirSync(path.join(tmpDir, "src/nested"), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, "logs"), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, "tempdir"), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, "node_modules/pkg"), { recursive: true });

    fs.writeFileSync(
      path.join(tmpDir, ".gitignore"),
      ["*.log", "!logs/keep.log", "tempdir/", "/root-only.txt"].join("\n")
    );
    fs.writeFileSync(path.join(tmpDir, "root-only.txt"), "");
    fs.writeFileSync(path.join(tmpDir, "src/root-only.txt"), "");
    fs.writeFileSync(path.join(tmpDir, "app.log"), "");
    fs.writeFileSync(path.join(tmpDir, "logs/error.log"), "");
    fs.writeFileSync(path.join(tmpDir, "logs/keep.log"), "");
    fs.writeFileSync(path.join(tmpDir, "tempdir/inside.txt"), "");
    fs.writeFileSync(path.join(tmpDir, "src/nested/index.js"), "");
    fs.writeFileSync(path.join(tmpDir, "README.md"), "");

    const output = buildTree(tmpDir);
    const rootName = path.basename(tmpDir);

    assert.equal(
      output,
      [
        rootName,
        "├── logs",
        "│   └── keep.log",
        "├── src",
        "│   ├── nested",
        "│   │   └── index.js",
        "│   └── root-only.txt",
        "├── .gitignore",
        "└── README.md",
      ].join("\n")
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("buildTree works normally when no .gitignore exists", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tree-no-ignore-"));
  try {
    fs.mkdirSync(path.join(tmpDir, "src"), { recursive: true });
    fs.writeFileSync(path.join(tmpDir, "src/index.js"), "");
    fs.writeFileSync(path.join(tmpDir, "app.log"), "");

    const output = buildTree(tmpDir);
    const rootName = path.basename(tmpDir);

    assert.equal(
      output,
      [
        rootName,
        "├── src",
        "│   └── index.js",
        "└── app.log",
      ].join("\n")
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("buildTree includes .gitignore entries when all is true", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tree-all-"));
  try {
    fs.mkdirSync(path.join(tmpDir, "logs"), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, "node_modules/pkg"), { recursive: true });

    fs.writeFileSync(path.join(tmpDir, ".gitignore"), ["*.log", "temp.txt"].join("\n"));
    fs.writeFileSync(path.join(tmpDir, "logs/error.log"), "");
    fs.writeFileSync(path.join(tmpDir, "temp.txt"), "");
    fs.writeFileSync(path.join(tmpDir, "README.md"), "");

    const output = buildTree(tmpDir, { all: true });
    const rootName = path.basename(tmpDir);

    assert.equal(
      output,
      [
        rootName,
        "├── logs",
        "│   └── error.log",
        "├── .gitignore",
        "├── README.md",
        "└── temp.txt",
      ].join("\n")
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
