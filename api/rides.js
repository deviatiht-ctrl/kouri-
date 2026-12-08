/**
 * ======================================================================
 * KOURI + — Rides API Proxy (/api/rides)
 * Handles ride creation/updates via Supabase Service Role when client
 * sessions use local/demo auth or email-linked profiles blocked by RLS.
 * ======================================================================
 */

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://oykuhhogcdbmoybskexd.supabase.co';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function sendRes(res, status, data) {
  if (typeof res.status === 'function') {
    return res.status(status).json(data);
  }
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=UTF-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

async function supabaseFetch(path, method, payload) {
  if (!SUPABASE_SERVICE_KEY) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY non configurée sur le serveur.');
  }
  const resp = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers: {
      'apikey': SUPABASE_SERVICE_KEY,
      'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    },
    body: JSON.stringify(payload)
  });

  const text = await resp.text();
  let parsed = null;
  try { parsed = text ? JSON.parse(text) : null; } catch (_) { parsed = { raw: text }; }

  if (!resp.ok) {
    const msg = parsed?.message || parsed?.error || `Supabase HTTP ${resp.status}`;
    throw new Error(msg);
  }
  return Array.isArray(parsed) ? parsed[0] : parsed;
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return typeof res.status === 'function' ? res.status(204).end() : res.writeHead(204).end();
  }

  try {
    const body = req.body || {};

    if (req.method === 'POST') {
      if (!body.rider_id || !body.pickup_address || !body.destination_address) {
        return sendRes(res, 400, { ok: false, error: 'Champs requis manquants (rider_id, pickup_address, destination_address).' });
      }
      const ride = await supabaseFetch('rides', 'POST', body);
      return sendRes(res, 200, { ok: true, ride });
    }

    if (req.method === 'PATCH') {
      const { id, ...updates } = body;
      if (!id) {
        return sendRes(res, 400, { ok: false, error: 'ID de course manquant.' });
      }
      const ride = await supabaseFetch(`rides?id=eq.${encodeURIComponent(id)}`, 'PATCH', updates);
      return sendRes(res, 200, { ok: true, ride });
    }

    return sendRes(res, 405, { ok: false, error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendRes(res, 500, { ok: false, error: err.message });
  }
};
