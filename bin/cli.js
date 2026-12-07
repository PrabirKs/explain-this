#!/usr/bin/env node

const { buildTree } = require("../src/tree");
const { copyToClipboard } = require("../src/clipboard");

async function main() {
  const result = buildTree(process.cwd());

  console.log(result);

  try {
    await copyToClipboard(result);
    console.log("\n📋 Directory structure copied to clipboard!");
  } catch (err) {
    console.error("\n❌ Failed to copy to clipboard.");
    console.error(err.message);
  }
}

main();
