const http = require('node:http');
const { resolveRoute } = require('./router');
const { HttpError, sendError } = require('./utils');

const PORT = process.env.PORT || 3000;

function logRequest(req, res, startedAt) {
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    const time = new Date().toISOString();
    console.log(`[${time}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
  });
}

async function handleRequest(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const route = resolveRoute(req.method, url.pathname);

  if (route.status === 405) {
    throw new HttpError(405, 'Method not allowed', undefined, { Allow: route.allow });
  }
  if (route.status === 404) {
    throw new HttpError(404, 'Route not found');
  }

  await route.handler(req, res, { params: route.params, url });
}

function handleError(res, error) {
  if (res.headersSent) {
    res.end();
    return;
  }
  if (error instanceof HttpError) {
    sendError(res, error.status, error.message, error.details, error.headers);
    return;
  }
  console.error(error);
  sendError(res, 500, 'Internal server error');
}

const server = http.createServer(async (req, res) => {
  logRequest(req, res, Date.now());
  try {
    await handleRequest(req, res);
  } catch (error) {
    handleError(res, error);
  }
});

server.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
