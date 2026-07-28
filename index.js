#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const exclude = new Set(["node_modules", ".git", "dist", "build", "coverage"]);

const output = [];

function tree(dir, prefix = "") {
  const items = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((item) => !exclude.has(item.name))
    .sort((a, b) => {
      if (a.isDirectory() && !b.isDirectory()) return -1;
      if (!a.isDirectory() && b.isDirectory()) return 1;
      return a.name.localeCompare(b.name);
    });

  items.forEach((item, index) => {
    const last = index === items.length - 1;

    output.push(`${prefix}${last ? "└── " : "├── "}${item.name}`);

    if (item.isDirectory()) {
      tree(path.join(dir, item.name), prefix + (last ? "    " : "│   "));
    }
  });
}

(async () => {
  output.push(path.basename(process.cwd()));
  tree(process.cwd());

  const result = output.join("\n");

  console.log(result);

  try {
    const { default: clipboard } = await import("clipboardy");
    await clipboard.write(result);
    console.log("\n📋 Directory structure copied to clipboard!");
  } catch (err) {
    console.error("\n❌ Failed to copy to clipboard.");
    console.error(err.message);
  }
})();
