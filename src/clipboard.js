/**
 * Copy text to the system clipboard using clipboardy.
 * @param {string} text
 * @returns {Promise<void>}
 */
async function copyToClipboard(text) {
  const { default: clipboard } = await import("clipboardy");
  await clipboard.write(text);
}

module.exports = {
  copyToClipboard,
};
