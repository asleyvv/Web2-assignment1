const crypto = require('node:crypto');
const storage = require('./storage');
const { validateSong } = require('./validate');
const { HttpError, sendJson, parseBody } = require('./utils');

const BASE_PATH = '/api/songs';

function notFound() {
  return new HttpError(404, 'Song not found');
}

async function getValidatedValues(req, partial) {
  const body = await parseBody(req);
  const { errors, values } = validateSong(body, partial);
  if (errors.length > 0) {
    throw new HttpError(400, 'Validation failed', errors);
  }
  return values;
}

async function findSong(id) {
  const songs = await storage.readAll();
  const song = songs.find((item) => item.id === id);
  if (!song) {
    throw notFound();
  }
  return song;
}

async function getInfo(req, res) {
  sendJson(res, 200, {
    data: {
      name: 'Duman Zhanybekov',
      group: 'SE-2530',
      variant: 7,
      resource: 'songs',
      endpoints: [
        'GET /',
        'GET /api/songs',
        'GET /api/songs?artist=<name>',
        'GET /api/songs/:id',
        'POST /api/songs',
        'PUT /api/songs/:id',
        'PATCH /api/songs/:id',
        'DELETE /api/songs/:id',
      ],
    },
  });
}

async function listSongs(req, res, { url }) {
  const songs = await storage.readAll();
  const artist = url.searchParams.get('artist');
  const result =
    artist === null
      ? songs
      : songs.filter((song) => String(song.artist).toLowerCase() === artist.toLowerCase());
  sendJson(res, 200, { count: result.length, data: result });
}

async function getSong(req, res, { params }) {
  const song = await findSong(params.id);
  sendJson(res, 200, { data: song });
}

async function createSong(req, res) {
  const values = await getValidatedValues(req, false);
  const now = new Date().toISOString();
  const song = { id: crypto.randomUUID(), ...values, createdAt: now, updatedAt: now };

  await storage.runExclusive(async () => {
    const songs = await storage.readAll();
    songs.push(song);
    await storage.writeAll(songs);
  });

  sendJson(res, 201, { data: song }, { Location: `${BASE_PATH}/${song.id}` });
}

// PUT and PATCH share the same steps: record exists (404), then body is valid (400).
async function updateSong(req, res, params, partial) {
  await findSong(params.id);
  const values = await getValidatedValues(req, partial);

  const updated = await storage.runExclusive(async () => {
    const songs = await storage.readAll();
    const index = songs.findIndex((item) => item.id === params.id);
    if (index === -1) {
      throw notFound();
    }
    const old = songs[index];
    const updatedAt = new Date().toISOString();
    const song = partial
      ? { ...old, ...values, updatedAt }
      : { id: old.id, ...values, createdAt: old.createdAt, updatedAt };
    songs[index] = song;
    await storage.writeAll(songs);
    return song;
  });

  sendJson(res, 200, { data: updated });
}

function replaceSong(req, res, { params }) {
  return updateSong(req, res, params, false);
}

function patchSong(req, res, { params }) {
  return updateSong(req, res, params, true);
}

async function deleteSong(req, res, { params }) {
  await storage.runExclusive(async () => {
    const songs = await storage.readAll();
    const index = songs.findIndex((item) => item.id === params.id);
    if (index === -1) {
      throw notFound();
    }
    songs.splice(index, 1);
    await storage.writeAll(songs);
  });

  res.writeHead(204);
  res.end();
}

module.exports = {
  getInfo,
  listSongs,
  getSong,
  createSong,
  replaceSong,
  patchSong,
  deleteSong,
};
