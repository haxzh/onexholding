const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxezY9lo5mZDDZNmI6EVDHjQ4Id0LHS4gZHdIuxBKiFhZXS3Ig-FjprI1a1wzZya0ffig/exec';

function field(body, key, limit, required) {
  const value = body[key];
  if (typeof value !== 'string') return required ? null : '';
  const trimmed = value.trim();
  if ((required && !trimmed) || trimmed.length > limit) return null;
  return trimmed;
}

module.exports = async function submitEnquiry(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ ok: false, error: 'Invalid enquiry.' });
  }
  if (typeof body.website === 'string' && body.website.trim()) {
    return res.status(400).json({ ok: false, error: 'Invalid enquiry.' });
  }

  const enquiry = {
    name: field(body, 'name', 120, true),
    company: field(body, 'company', 160, false),
    email: field(body, 'email', 254, true),
    phone: field(body, 'phone', 80, false),
    service: field(body, 'service', 160, true),
    message: field(body, 'message', 5000, true)
  };
  if (Object.values(enquiry).some(value => value === null) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email)) {
    return res.status(400).json({ ok: false, error: 'Please provide valid enquiry details.' });
  }

  let upstream;
  try {
    upstream = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: new URLSearchParams(enquiry).toString(),
      redirect: 'follow'
    });
  } catch (error) {
    console.error('Apps Script request failed.', error);
    return res.status(502).json({ ok: false, error: 'The enquiry could not be delivered.' });
  }

  if (!upstream.ok) {
    console.error('Apps Script returned HTTP status:', upstream.status);
    return res.status(502).json({ ok: false, error: 'The enquiry could not be delivered.' });
  }

  let result;
  try {
    result = await upstream.json();
  } catch (error) {
    console.error('Apps Script returned an invalid response.', error);
    return res.status(502).json({ ok: false, error: 'The enquiry could not be confirmed.' });
  }
  if (!result || result.ok !== true) {
    console.error('Apps Script did not confirm the enquiry.');
    return res.status(502).json({ ok: false, error: 'The enquiry could not be confirmed.' });
  }
  return res.status(200).json({ ok: true });
};
