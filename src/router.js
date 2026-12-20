const handlers = require('./handlers');

const routes = [
  { pattern: '/', methods: { GET: handlers.getInfo } },
  {
    pattern: '/api/songs',
    methods: { GET: handlers.listSongs, POST: handlers.createSong },
  },
  {
    pattern: '/api/songs/:id',
    methods: {
      GET: handlers.getSong,
      PUT: handlers.replaceSong,
      PATCH: handlers.patchSong,
      DELETE: handlers.deleteSong,
    },
  },
];

function splitPath(pathname) {
  const clean = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  return clean.split('/').slice(1);
}

// Returns an object with the :params if the path fits the pattern, otherwise null.
function matchPattern(pattern, pathname) {
  const patternParts = splitPath(pattern);
  const pathParts = splitPath(pathname);
  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    const expected = patternParts[i];
    const actual = pathParts[i];
    if (expected.startsWith(':')) {
      if (actual === '') {
        return null;
      }
      try {
        params[expected.slice(1)] = decodeURIComponent(actual);
      } catch {
        return null;
      }
    } else if (expected !== actual) {
      return null;
    }
  }
  return params;
}

// Result is one of:
//   { handler, params }       route found
//   { status: 405, allow }    path exists, method not supported
//   { status: 404 }           unknown path
function resolveRoute(method, pathname) {
  let allowed = null;

  for (const route of routes) {
    const params = matchPattern(route.pattern, pathname);
    if (!params) {
      continue;
    }
    if (Object.hasOwn(route.methods, method)) {
      return { handler: route.methods[method], params };
    }
    allowed = Object.keys(route.methods).join(', ');
  }

  if (allowed) {
    return { status: 405, allow: allowed };
  }
  return { status: 404 };
}

module.exports = { resolveRoute };
