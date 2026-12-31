const assert = require('node:assert/strict');
const test = require('node:test');

const adminAuth = require('../api/admin-auth');
const { getAdminPassword } = require('../lib/admin-session');

function createResponse() {
  return {
    headers: {},
    statusCode: 200,
    body: null,
    setHeader(name, value) {
      this.headers[name] = value;
      return this;
    },
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test('admin password accepts configured passwords of 8 to 256 bytes', () => {
  const previousPassword = process.env.ADMIN_PASSWORD;
  try {
    process.env.ADMIN_PASSWORD = 'password';
    assert.equal(getAdminPassword(), 'password');
    process.env.ADMIN_PASSWORD = 'short';
    assert.throws(getAdminPassword, /between 8 and 256 bytes/);
    process.env.ADMIN_PASSWORD = 'p'.repeat(257);
    assert.throws(getAdminPassword, /between 8 and 256 bytes/);
  } finally {
    if (previousPassword === undefined) delete process.env.ADMIN_PASSWORD;
    else process.env.ADMIN_PASSWORD = previousPassword;
  }
});

test('admin auth issues and validates same-origin sessions', async () => {
  const previousPassword = process.env.ADMIN_PASSWORD;
  const password = 'test-admin-password-with-at-least-32-bytes';
  process.env.ADMIN_PASSWORD = password;

  try {
    let res = createResponse();
    await adminAuth({ method: 'GET', headers: { host: 'localhost:8080' } }, res);
    assert.equal(res.body.authenticated, false);

    res = createResponse();
    await adminAuth({
      method: 'POST',
      headers: { host: 'localhost:8080', origin: 'http://localhost:8080' },
      body: { password: 'incorrect-password' }
    }, res);
    assert.equal(res.statusCode, 401);

    res = createResponse();
    await adminAuth({
      method: 'POST',
      headers: { host: 'localhost:8080', origin: 'http://other.example' },
      body: { password }
    }, res);
    assert.equal(res.statusCode, 403);

    res = createResponse();
    await adminAuth({
      method: 'POST',
      headers: { host: 'localhost:8080', origin: 'http://localhost:8080' },
      body: { password }
    }, res);
    assert.equal(res.statusCode, 200);
    assert.match(res.headers['Set-Cookie'], /HttpOnly/);
    assert.match(res.headers['Set-Cookie'], /SameSite=Strict/);
    const cookie = res.headers['Set-Cookie'].split(';')[0];

    res = createResponse();
    await adminAuth({ method: 'GET', headers: { host: 'localhost:8080', cookie } }, res);
    assert.equal(res.body.authenticated, true);

    const tamperedCookie = cookie.slice(0, -1) + (cookie.endsWith('0') ? '1' : '0');
    res = createResponse();
    await adminAuth({ method: 'GET', headers: { host: 'localhost:8080', cookie: tamperedCookie } }, res);
    assert.equal(res.body.authenticated, false);

    res = createResponse();
    await adminAuth({
      method: 'DELETE',
      headers: { host: 'localhost:8080', origin: 'http://localhost:8080' }
    }, res);
    assert.match(res.headers['Set-Cookie'], /Max-Age=0/);
  } finally {
    if (previousPassword === undefined) delete process.env.ADMIN_PASSWORD;
    else process.env.ADMIN_PASSWORD = previousPassword;
  }
});
