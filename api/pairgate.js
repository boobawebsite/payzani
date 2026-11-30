export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ status: 'error', message: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const endpoint = String(body.endpoint || '').replace(/^\/+/, '');
    const apiKey = body.apiKey || 'PG_live_EOcMT8SDNPGBIon7TOrQyndTSAFFJE47m3LHmdh8Gygmi';
    const payload = body.payload || {};

    if (!endpoint || endpoint.includes('..') || endpoint.startsWith('http')) {
      return res.status(400).json({ status: 'error', message: 'Invalid Pairgate endpoint' });
    }

    const upstream = await fetch('https://pairgate.com/api/v1/' + endpoint, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + apiKey,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const text = await upstream.text();
    res.setHeader('Content-Type', 'application/json');
    return res.status(upstream.status).send(text);
  } catch (err) {
    return res.status(502).json({ status: 'error', message: 'Pairgate proxy error: ' + err.message });
  }
}
