const crypto = require('node:crypto');

const COOKIE_NAME = 'onex_admin_session';
const SESSION_DURATION_SECONDS = 8 * 60 * 60;

function getAdminPassword() {
  const password = process.env.ADMIN_PASSWORD;
  if (typeof password !== 'string' || Buffer.byteLength(password) < 8 || Buffer.byteLength(password) > 256) {
    throw new Error('ADMIN_PASSWORD must be set to a value between 8 and 256 bytes.');
  }
  return password;
}

function getSigningKey(password) {
  return crypto.createHmac('sha256', password).update('onex-admin-session-v1').digest();
}

function isSameOrigin(req) {
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (typeof origin !== 'string' || typeof host !== 'string') return false;
  try {
    return new URL(origin).host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}

function passwordMatches(candidate, expected) {
  if (typeof candidate !== 'string' || Buffer.byteLength(candidate) > 256) return false;
  const candidateBuffer = Buffer.from(candidate);
  const expectedBuffer = Buffer.from(expected);
  return candidateBuffer.length === expectedBuffer.length &&
    crypto.timingSafeEqual(candidateBuffer, expectedBuffer);
}

function createSessionCookie(password, req) {
  const expires = Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS;
  const signature = crypto.createHmac('sha256', getSigningKey(password)).update(String(expires)).digest('hex');
  const secure = req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
  return `${COOKIE_NAME}=${expires}.${signature}; Max-Age=${SESSION_DURATION_SECONDS}; Path=/; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}`;
}

function clearSessionCookie(req) {
  const secure = req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
  return `${COOKIE_NAME}=; Max-Age=0; Path=/; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}`;
}

function hasValidSession(req, password) {
  const cookieHeader = req.headers.cookie;
  if (typeof cookieHeader !== 'string') return false;
  const cookie = cookieHeader.split(';').map(part => part.trim())
    .find(part => part.startsWith(`${COOKIE_NAME}=`));
  if (!cookie) return false;

  const token = cookie.slice(COOKIE_NAME.length + 1);
  const separator = token.indexOf('.');
  if (separator === -1) return false;
  const expires = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!/^\d{1,12}$/.test(expires) || Number(expires) <= Math.floor(Date.now() / 1000)) return false;

  const expected = crypto.createHmac('sha256', getSigningKey(password)).update(expires).digest();
  const received = Buffer.from(signature, 'hex');
  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
}

module.exports = {
  clearSessionCookie,
  createSessionCookie,
  getAdminPassword,
  hasValidSession,
  isSameOrigin,
  passwordMatches
};
