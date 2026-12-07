const FIREBASE_DB_URL = 'https://overtime-sync-3dd50-default-rtdb.firebaseio.com';
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, PUT, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store'
};

export default async function handler(req, res) {
  Object.entries(CORS_HEADERS).forEach(([k, v]) => res.setHeader(k, v));
  if (req.method === 'OPTIONS') return res.status(204).end();

  const month = req.query.month;
  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    return res.status(400).json({ error: 'Invalid month' });
  }

  const targetUrl = `${FIREBASE_DB_URL}/months/${month}.json`;

  try {
    if (req.method === 'GET') {
      const resp = await fetch(targetUrl);
      const text = await resp.text();
      return res.status(resp.status).send(text || 'null');
    }

    if (req.method === 'PUT' || req.method === 'POST') {
      const bodyStr = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      const resp = await fetch(targetUrl, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: bodyStr
      });
      const text = await resp.text();
      return res.status(resp.status).send(text || '{}');
    }

    return res.status(405).send('Method Not Allowed');
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
