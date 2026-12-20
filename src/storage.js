const fs = require('node:fs/promises');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'songs.json');

let queue = Promise.resolve();

async function readAll() {
  try {
    const text = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(text);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
    await writeAll([]);
    return [];
  }
}

async function writeAll(songs) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tempFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(songs, null, 2) + '\n');
  await fs.rename(tempFile, DATA_FILE);
}

// Runs read-modify-write tasks one after another, so two requests
// cannot overwrite each other's changes.
function runExclusive(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}

module.exports = { readAll, writeAll, runExclusive };
