# Assignment 1 - Songs API (pure Node.js)

Web Technologies 2 (Back End), Assignment 1: Server-Side Programming Fundamentals with Node.js.

| | |
|---|---|
| Full name | Duman Zhanybekov |
| Group | SE-2530 |
| Last digit of student ID | 7 |
| Variant | 7 - Songs, `/api/songs` |

A small JSON REST API built only with Node.js built-in modules (`http`, `fs/promises`, `path`, `crypto`). No Express and no runtime dependencies. Data is stored in `data/songs.json`.

## Install and run

Requires Node.js 22 or newer.

```bash
npm install      # nothing to download, there are no dependencies
npm start        # runs on http://localhost:3000 (or the PORT environment variable)
npm run dev      # same, but restarts on file changes (node --watch)
```

## Song fields

| Field | Rules |
|---|---|
| `title` | required, non-empty string |
| `artist` | required, non-empty string |
| `genre` | optional string |
| `durationSec` | optional integer greater than 0 |

The server sets `id` (`crypto.randomUUID()`), `createdAt` and `updatedAt`. Values for them sent by the client are ignored, and so are any other unknown fields.

## Endpoints

| Method | Path | Description | Success | Errors |
|---|---|---|---|---|
| GET | `/` | API info | 200 | |
| GET | `/api/songs` | List songs, optional `?artist=` filter | 200 | |
| GET | `/api/songs/:id` | Get one song | 200 | 404 |
| POST | `/api/songs` | Create a song | 201 + `Location` | 400 |
| PUT | `/api/songs/:id` | Replace a song | 200 | 400, 404 |
| PATCH | `/api/songs/:id` | Update only the sent fields | 200 | 400, 404 |
| DELETE | `/api/songs/:id` | Delete a song | 204 | 404 |

Other cases: unknown path returns 404, a known path with an unsupported method returns 405 with an `Allow` header, an unexpected error returns 500 with a generic message.

### curl examples

```bash
# API info
curl http://localhost:3000/

# List all songs, then filter by artist (case-insensitive exact match)
curl http://localhost:3000/api/songs
curl "http://localhost:3000/api/songs?artist=the%20weeknd"

# Get one song
curl http://localhost:3000/api/songs/<id>

# Create a song
curl -X POST http://localhost:3000/api/songs \
  -H "Content-Type: application/json" \
  -d '{"title":"Believer","artist":"Imagine Dragons","genre":"Rock","durationSec":204}'

# Replace a song (title and artist are required)
curl -X PUT http://localhost:3000/api/songs/<id> \
  -H "Content-Type: application/json" \
  -d '{"title":"Thunder","artist":"Imagine Dragons","durationSec":187}'

# Update one field
curl -X PATCH http://localhost:3000/api/songs/<id> \
  -H "Content-Type: application/json" \
  -d '{"genre":"Pop rock"}'

# Delete a song
curl -X DELETE http://localhost:3000/api/songs/<id>
```

### Response format

```json
{ "data": { "id": "...", "title": "..." } }
{ "count": 2, "data": [ ] }
{ "error": { "status": 400, "message": "Validation failed", "details": ["title is required"] } }
```

## Project structure

```
src/
  server.js     creates the server, logger, top-level error handling
  router.js     matches method + path (with :id) to a handler
  handlers.js   one function per endpoint
  storage.js    readAll() / writeAll() with fs/promises
  validate.js   validation rules for songs
  utils.js      sendJson(), sendError(), parseBody(), HttpError
data/songs.json sample data (6 songs)
postman/        Postman collection v2.1
```

## Testing

Import `postman/assignment1.postman_collection.json` into Postman and start the server. The collection has the 7 endpoint requests and 4 error cases (invalid JSON, validation error, record not found, unsupported method). Run it from top to bottom: the create request saves the new song id for the later requests.

## AI usage statement

Artificial intelligence (Claude) was used as a drafting and scaffolding assistant during the preparation of Assignment 1 (assignment1-zhanybekov), specifically to accelerate boilerplate tasks:

Postman collection & test cases (postman/assignment1.postman_collection.json): drafting endpoint requests, assertions, and negative-case scenarios
Documentation & repo hygiene (README.md, .gitignore, package.json scripts): structuring setup instructions, usage examples, and repository housekeeping files
Sample seed data (data/songs.json): generating initial fixture records and edge-case examples
Validation & utility boilerplate (src/validate.js, src/utils.js): drafting repetitive input checks and helper utilities

All AI-generated drafts were reviewed, edited, integrated, and verified by Duman Zhanybekov (SE-2530), who retains full responsibility for the final submission, core routing/handler/storage logic, and compliance with course requirements.
