const {
  clearSessionCookie,
  createSessionCookie,
  getAdminPassword,
  hasValidSession,
  isSameOrigin,
  passwordMatches
} = require('../lib/admin-session');

module.exports = function adminAuth(req, res) {
  let adminPassword;
  try {
    adminPassword = getAdminPassword();
  } catch (error) {
    console.error('Admin authentication is not configured.', error.message);
    return res.status(503).json({ authenticated: false, error: 'Admin password is not configured correctly.' });
  }

  if (req.method === 'GET') {
    return res.status(200).json({ authenticated: hasValidSession(req, adminPassword) });
  }

  if (req.method === 'POST') {
    if (!isSameOrigin(req)) {
      return res.status(403).json({ authenticated: false, error: 'Sign-in request was rejected.' });
    }
    if (!req.body || !passwordMatches(req.body.password, adminPassword)) {
      return res.status(401).json({ authenticated: false, error: 'Incorrect admin password.' });
    }
    res.setHeader('Set-Cookie', createSessionCookie(adminPassword, req));
    return res.status(200).json({ authenticated: true });
  }

  if (req.method === 'DELETE') {
    if (!isSameOrigin(req)) {
      return res.status(403).json({ authenticated: false, error: 'Sign-out request was rejected.' });
    }
    res.setHeader('Set-Cookie', clearSessionCookie(req));
    return res.status(200).json({ authenticated: false });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ authenticated: false, error: 'Method not allowed.' });
};
