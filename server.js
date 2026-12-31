const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { getAdminPassword } = require('./lib/admin-session');

const ROOT = __dirname;
const MAX_BODY_BYTES = 64 * 1024;
const CONTENT_TYPES = {
  '.avif': 'image/avif',
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8'
};

function loadLocalEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match || match[1] in process.env) continue;
    let value = match[2];
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[match[1]] = value;
  }
}

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

async function readJsonBody(req) {
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > MAX_BODY_BYTES) {
      const error = new Error('Request body is too large.');
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  if (length === 0) return null;
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return null;
  }
}

function createApiResponse(res) {
  const apiResponse = {
    setHeader(name, value) {
      res.setHeader(name, value);
      return apiResponse;
    },
    status(statusCode) {
      res.statusCode = statusCode;
      return apiResponse;
    },
    json(body) {
      if (!res.headersSent) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
      }
      res.end(JSON.stringify(body));
      return apiResponse;
    }
  };
  return apiResponse;
}

async function runApi(req, res, handler) {
  try {
    const body = req.method === 'POST' ? await readJsonBody(req) : undefined;
    await handler({ method: req.method, headers: req.headers, body }, createApiResponse(res));
  } catch (error) {
    if (res.headersSent) {
      console.error('API request failed after sending response.', error);
      res.end();
      return;
    }
    const statusCode = error.statusCode || 500;
    if (statusCode === 500) console.error('API request failed.', error);
    sendJson(res, statusCode, {
      ok: false,
      error: statusCode === 413 ? 'Request body is too large.' : 'The request could not be completed.'
    });
  }
}

async function serveStatic(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    sendJson(res, 400, { error: 'Invalid URL path.' });
    return;
  }

  const segments = decodedPath.split(/[\\/]/).filter(Boolean);
  if (segments.some(segment => segment === '..' || segment.startsWith('.'))) {
    sendJson(res, 404, { error: 'Not found.' });
    return;
  }

  const relativePath = segments.join(path.sep);
  if (['api', 'lib', 'node_modules', 'test'].includes(segments[0]) ||
      ['package.json', 'package-lock.json', 'server.js'].includes(relativePath)) {
    sendJson(res, 404, { error: 'Not found.' });
    return;
  }

  const filePath = path.resolve(ROOT, relativePath || 'index.html');
  const relativeToRoot = path.relative(ROOT, filePath);
  if (relativeToRoot.startsWith('..') || path.isAbsolute(relativeToRoot)) {
    sendJson(res, 404, { error: 'Not found.' });
    return;
  }

  let file;
  try {
    file = await fs.promises.readFile(filePath);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EISDIR') {
      sendJson(res, 404, { error: 'Not found.' });
      return;
    }
    throw error;
  }

  const headers = {
    'Content-Type': CONTENT_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff'
  };
  if (path.basename(filePath).toLowerCase() === 'admin.html') {
    headers['Cache-Control'] = 'no-store';
  }
  res.writeHead(200, headers);
  res.end(req.method === 'HEAD' ? undefined : file);
}

async function handleRequest(req, res) {
  let requestUrl;
  try {
    requestUrl = new URL(req.url, 'http://localhost');
  } catch {
    sendJson(res, 400, { error: 'Invalid request URL.' });
    return;
  }

  if (requestUrl.pathname === '/api/admin-auth') {
    await runApi(req, res, require('./api/admin-auth'));
    return;
  }
  if (requestUrl.pathname === '/api/submit-enquiry') {
    await runApi(req, res, require('./api/submit-enquiry'));
    return;
  }
  if (requestUrl.pathname.startsWith('/api/')) {
    sendJson(res, 404, { error: 'Not found.' });
    return;
  }
  await serveStatic(req, res, requestUrl.pathname);
}

loadLocalEnv();

try {
  getAdminPassword();
} catch (error) {
  console.error(`Cannot start admin authentication: ${error.message}`);
  process.exit(1);
}

const port = Number(process.env.PORT || 8080);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid port number.');
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch(error => {
    console.error('Request failed.', error);
    if (!res.headersSent) sendJson(res, 500, { error: 'The request could not be completed.' });
    else res.end();
  });
});

server.listen(port, 'localhost', () => {
  console.log(`OneX site running at http://localhost:${port}`);
});

server.on('error', error => {
  console.error('Could not start the local server.', error.message);
  process.exitCode = 1;
});
