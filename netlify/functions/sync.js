const FIREBASE_DB_URL = 'https://overtime-sync-3dd50-default-rtdb.firebaseio.com';

exports.handler = async (event) => {
  const month = event.queryStringParameters && event.queryStringParameters.month;
  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid month' }) };
  }

  const targetUrl = `${FIREBASE_DB_URL}/months/${month}.json`;

  try {
    if (event.httpMethod === 'GET') {
      const resp = await fetch(targetUrl);
      const text = await resp.text();
      return {
        statusCode: resp.status,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
        body: text || 'null'
      };
    }

    if (event.httpMethod === 'PUT' || event.httpMethod === 'POST') {
      const resp = await fetch(targetUrl, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: event.body
      });
      const text = await resp.text();
      return {
        statusCode: resp.status,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
        body: text || '{}'
      };
    }

    return { statusCode: 405, body: 'Method Not Allowed' };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
