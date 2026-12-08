/**
 * ======================================================================
 * KOURI + — Vercel Serverless Function: /api/payment
 * Real PayPlop (Plopplop) Payment Gateway Integration (MonCash & NatCash)
 * Secure, server-side processing with Supabase RPC & atomic wallet credit.
 * ======================================================================
 */

const https = require('https');

const PLOP_BASE_URL = process.env.PLOPPLOP_BASE_URL || 'https://plopplop.solutionip.app';
const PLOP_CLIENT_ID = process.env.PLOPPLOP_CLIENT_ID || 'pp_9218a550e2595087467b7c517e6f';
const PLOP_CLIENT_SECRET = process.env.PLOPPLOP_CLIENT_SECRET || '4a115ece86bf744736febe16feaaba9f1ba46151eeec9af69e0fbb8a3da152e7';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://oykuhhogcdbmoybskexd.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im95a3VoaG9nY2RibW95YnNrZXhkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5MTk1OTksImV4cCI6MjA5NjQ5NTU5OX0.xbIdgA6-DCILYkDQcl_VzWgz7HmIlHYhmRp0u_a87F4';
const PAYMENT_SERVER_SECRET = process.env.KOURIPLUS_PAYMENT_SECRET || 'kp_srv_4a115ece86bf744736febe16feaaba9f1ba46151eeec9af69e0fbb8a3da152e7';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function asUuidOrNull(val) {
  return (typeof val === 'string' && UUID_RE.test(val.trim())) ? val.trim() : null;
}

// Helper for JSON HTTP requests
function requestJson(urlStr, options = {}, postData = null) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(urlStr);
    const reqOptions = {
      hostname: parsed.hostname,
      port: parsed.port || 443,
      path: parsed.pathname + parsed.search,
      method: options.method || 'GET',
      headers: {
        'Accept': 'application/json',
        ...(options.headers || {})
      }
    };

    let bodyStr = null;
    if (postData !== null && postData !== undefined) {
      bodyStr = typeof postData === 'string' ? postData : JSON.stringify(postData);
      reqOptions.headers['Content-Type'] = 'application/json';
      reqOptions.headers['Content-Length'] = Buffer.byteLength(bodyStr);
    }

    const req = https.request(reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data, raw: true });
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(12000, () => {
      req.destroy();
      reject(new Error('Gateway request timed out'));
    });

    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

// Database Helper for Supabase REST API
async function dbQuery(table, method, body = null, queryParams = '') {
  try {
    const url = `${SUPABASE_URL}/rest/v1/${table}${queryParams ? '?' + queryParams : ''}`;
    const headers = {
      'apikey': SUPABASE_KEY,
      'Authorization': `Bearer ${SUPABASE_KEY}`,
      'Prefer': 'return=representation'
    };
    return await requestJson(url, { method, headers }, body);
  } catch (err) {
    console.warn(`[KOURI DB] DB query error on ${table}:`, err.message);
    return null;
  }
}

// Supabase RPC Helper
async function rpcCall(fnName, params) {
  const url = `${SUPABASE_URL}/rest/v1/rpc/${fnName}`;
  const headers = {
    'apikey': SUPABASE_KEY,
    'Authorization': `Bearer ${SUPABASE_KEY}`
  };
  return await requestJson(url, { method: 'POST', headers }, params);
}

// Cookie jar helpers for stateless proxy
function mergeCookies(existingStr, setCookieHeaders) {
  const map = new Map();
  if (existingStr) {
    existingStr.split(';').forEach(pair => {
      const idx = pair.indexOf('=');
      if (idx > 0) map.set(pair.slice(0, idx).trim(), pair.slice(idx + 1).trim());
    });
  }
  if (Array.isArray(setCookieHeaders)) {
    setCookieHeaders.forEach(c => {
      const first = c.split(';')[0];
      const idx = first.indexOf('=');
      if (idx > 0) map.set(first.slice(0, idx).trim(), first.slice(idx + 1).trim());
    });
  }
  return Array.from(map.entries()).map(([k, v]) => `${k}=${v}`).join('; ');
}

function fetchProxyRecursive(urlStr, method = 'GET', bodyStr = null, cookieJar = '', maxRedirects = 6) {
  return new Promise((resolve, reject) => {
    if (maxRedirects <= 0) return reject(new Error('Twòp redirection'));
    const parsed = new URL(urlStr);
    const headers = {
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7'
    };
    if (cookieJar) headers['Cookie'] = cookieJar;
    if (method === 'POST' && bodyStr !== null) {
      headers['Content-Type'] = 'application/x-www-form-urlencoded';
      headers['Content-Length'] = Buffer.byteLength(bodyStr);
      headers['Origin'] = parsed.origin;
      headers['Referer'] = urlStr;
    }

    const req = https.request({
      hostname: parsed.hostname,
      port: parsed.port || 443,
      path: parsed.pathname + parsed.search,
      method,
      headers
    }, (proxyRes) => {
      const nextJar = mergeCookies(cookieJar, proxyRes.headers['set-cookie']);

      if (proxyRes.statusCode >= 300 && proxyRes.statusCode < 400 && proxyRes.headers.location) {
        let redirectLoc = proxyRes.headers.location;
        if (!/^https?:\/\//i.test(redirectLoc)) {
          redirectLoc = new URL(redirectLoc, parsed.origin).toString();
        }
        const nextMethod = (proxyRes.statusCode === 307 || proxyRes.statusCode === 308) ? method : 'GET';
        const nextBody = nextMethod === 'GET' ? null : bodyStr;
        return resolve(fetchProxyRecursive(redirectLoc, nextMethod, nextBody, nextJar, maxRedirects - 1));
      }

      let data = '';
      proxyRes.on('data', chunk => data += chunk);
      proxyRes.on('end', () => resolve({
        statusCode: proxyRes.statusCode,
        headers: proxyRes.headers,
        body: data,
        finalUrl: urlStr,
        cookieJar: nextJar
      }));
    });

    req.on('error', reject);
    req.setTimeout(15000, () => {
      req.destroy();
      reject(new Error('Proxy request timed out'));
    });
    if (method === 'POST' && bodyStr) req.write(bodyStr);
    req.end();
  });
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Idempotency-Key');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const url = req.url || '';
  const pathname = url.split('?')[0];
  const action = pathname.replace('/api/payment', '').replace(/^\/+/, '') || req.query?.action || (req.body && req.body.action) || 'status';

  try {
    // 0. IN-APP PROXY FOR MONCASH / NATCASH EMBEDDED IFRAME (GET + POST)
    if (action === 'proxy' || action === 'frame') {
      const targetUrl = req.query?.url || req.body?.url;
      if (!targetUrl) {
        return res.status(400).send('Target URL required for proxy');
      }

      let targetParsed;
      try {
        targetParsed = new URL(targetUrl);
      } catch (e) {
        return res.status(400).send('Invalid URL');
      }
      const allowedHosts = ['moncashbutton.digicelgroup.com', 'sandbox.moncashbutton.digicelgroup.com', 'merchantpay.natcom.com.ht', 'plopplop.solutionip.app'];
      if (!allowedHosts.some(h => targetParsed.hostname === h || targetParsed.hostname.endsWith('.' + h))) {
        return res.status(403).send('Host not allowed');
      }

      let cookieJar = '';
      if (req.query?.ck) {
        try {
          cookieJar = Buffer.from(String(req.query.ck), 'base64url').toString('utf8');
        } catch (e) {}
      }

      let postBody = null;
      if (req.method === 'POST') {
        if (typeof req.body === 'string') {
          postBody = req.body;
        } else if (req.body && typeof req.body === 'object') {
          const params = new URLSearchParams();
          Object.entries(req.body).forEach(([k, v]) => params.append(k, String(v ?? '')));
          postBody = params.toString();
        }
      }

      try {
        const result = await fetchProxyRecursive(targetUrl, req.method === 'POST' ? 'POST' : 'GET', postBody, cookieJar);
        const finalParsed = new URL(result.finalUrl);
        const nextCk = Buffer.from(result.cookieJar || '', 'utf8').toString('base64url');

        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.removeHeader('X-Frame-Options');
        res.removeHeader('Content-Security-Policy');

        const baseTag = `<base href="${finalParsed.origin}/">`;
        const antiFramebuster = `<script>
          try { window.top = window.self; window.parent = window.self; } catch(e) {}
        </script>`;
        const embedCss = `<style>
          html, body { margin:0 !important; padding:0 !important; background:#FFFFFF !important; height:auto !important; min-height:0 !important; overflow-y:auto !important; }
          .app-container.app-login { min-height:auto !important; height:auto !important; padding:6px 10px !important; }
          .app-header, .app-footer { display:none !important; }
          .flex-center { display:block !important; width:100% !important; height:auto !important; }
          .app-body { width:100% !important; padding:0 !important; margin:0 !important; }
          .checkout { width:100% !important; max-width:100% !important; margin:0 auto !important; padding:8px !important; box-shadow:none !important; border:none !important; }
          .checkout-input { font-size:16px !important; height:46px !important; padding:8px 12px !important; }
          .checkout-btn-red { width:100% !important; height:48px !important; font-size:16px !important; margin-top:8px !important; cursor:pointer !important; }
        </style>`;

        let cleanHtml = result.body
          .replace(/top\.location/g, 'window.location')
          .replace(/window\.top/g, 'window.self')
          .replace(/parent\.location/g, 'window.location')
          .replace(/<form([^>]*?)action\s*=\s*(["'])([^"']*)\2([^>]*)>/gi, (m, pre, q, act, post) => {
            const resolvedAction = act ? new URL(act, result.finalUrl).toString() : result.finalUrl;
            const proxiedAction = `/api/payment?action=proxy&url=${encodeURIComponent(resolvedAction)}&ck=${encodeURIComponent(nextCk)}`;
            return `<form${pre}action="${proxiedAction}"${post}>`;
          });

        let injected = cleanHtml.includes('<head>')
          ? cleanHtml.replace('<head>', `<head>${baseTag}${antiFramebuster}`)
          : `${baseTag}${antiFramebuster}${cleanHtml}`;
        injected = injected.includes('</head>')
          ? injected.replace('</head>', `${embedCss}</head>`)
          : `${injected}${embedCss}`;

        return res.status(200).send(injected);
      } catch (err) {
        return res.status(502).send(`Proxy error: ${err.message}`);
      }
    }

    // 1. CREATE PAYMENT
    if (action === 'create' && req.method === 'POST') {
      const { amount, method = 'moncash', ride_id = null, user_id = null, phone = null, purpose = null } = req.body || {};

      if (!amount || Number(amount) <= 0) {
        return res.status(400).json({ ok: false, error: 'Montan peman an dwe pi gwo pase 0.' });
      }

      const validMethod = (method.toLowerCase().includes('nat')) ? 'natcash' : 'moncash';
      const validPurpose = purpose === 'subscription' ? 'subscription' : (purpose === 'topup' ? 'topup' : (ride_id ? 'ride' : 'topup'));
      const referenceId = `KP-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;

      const payload = {
        client_id: PLOP_CLIENT_ID,
        refference_id: referenceId,
        montant: Math.round(Number(amount)),
        payment_method: validMethod
      };

      const plopRes = await requestJson(`${PLOP_BASE_URL}/api/paiement-marchand`, { method: 'POST' }, payload);

      if (!plopRes.data || !plopRes.data.url || (plopRes.status !== 200 && !plopRes.data.status)) {
        return res.status(502).json({
          ok: false,
          error: 'Echèk nan kominikasyon ak pasrèl peman PlopPlop la.',
          gateway_response: plopRes.data
        });
      }

      const checkoutUrl = plopRes.data.url;
      const transactionId = plopRes.data.transaction_id || `TX-${Date.now()}`;

      await rpcCall('kouriplus_create_payment', {
        p_secret: PAYMENT_SERVER_SECRET,
        p_user_id: asUuidOrNull(user_id),
        p_ride_id: asUuidOrNull(ride_id),
        p_amount: Number(amount),
        p_method: validMethod,
        p_reference: referenceId,
        p_transaction: String(transactionId),
        p_phone: phone || null,
        p_checkout: checkoutUrl,
        p_purpose: validPurpose
      });

      if (asUuidOrNull(ride_id)) {
        await dbQuery('rides', 'PATCH', {
          reference_id: referenceId,
          transaction_id: String(transactionId),
          payment_method: validMethod,
          payment_status: 'pending'
        }, `id=eq.${asUuidOrNull(ride_id)}`);
      }

      return res.status(200).json({
        ok: true,
        success: true,
        url: checkoutUrl,
        reference_id: referenceId,
        transaction_id: transactionId,
        method: validMethod,
        purpose: validPurpose,
        amount: Number(amount),
        currency: 'HTG'
      });
    }

    // 2. VERIFY PAYMENT (STRICTLY REAL GATEWAY CHECK — NO BYPASS)
    if (action === 'verify' && (req.method === 'POST' || req.method === 'GET')) {
      const referenceId = req.body?.reference_id || req.query?.reference_id || req.body?.refference_id || req.query?.refference_id;
      const rideId = req.body?.ride_id || req.query?.ride_id;

      if (!referenceId) {
        return res.status(400).json({ ok: false, error: 'Kòd referans (reference_id) obligatwa pou verifikasyon.' });
      }

      const verifyPayload = {
        client_id: PLOP_CLIENT_ID,
        refference_id: referenceId
      };

      const verifyRes = await requestJson(`${PLOP_BASE_URL}/api/paiement-verify`, { method: 'POST' }, verifyPayload);
      const ts = String(verifyRes.data?.trans_status || '').toLowerCase();
      const isPaid = Boolean(verifyRes.data && (
        ts === 'ok' || ts === 'yes' || ts === 'completed' || ts === 'paid' || ts === 'success' || verifyRes.data.paid === true
      ));

      if (isPaid) {
        const providerTx = verifyRes.data.provider_transac && verifyRes.data.provider_transac !== '0'
          ? String(verifyRes.data.provider_transac)
          : String(verifyRes.data.transaction_id || '');

        const rpcRes = await rpcCall('kouriplus_confirm_payment', {
          p_secret: PAYMENT_SERVER_SECRET,
          p_reference: referenceId,
          p_transaction: providerTx
        });

        const validRideId = asUuidOrNull(rideId);
        if (validRideId) {
          await dbQuery('rides', 'PATCH', { payment_status: 'paid' }, `id=eq.${validRideId}`);
        } else {
          await dbQuery('rides', 'PATCH', { payment_status: 'paid' }, `reference_id=eq.${referenceId}`);
        }

        return res.status(200).json({
          ok: true,
          paid: true,
          status: 'completed',
          reference_id: referenceId,
          transaction_id: providerTx || verifyRes.data.transaction_id,
          wallet_balance: typeof rpcRes?.data === 'number' ? rpcRes.data : null,
          message: 'Peman an konfime avèk siksè!'
        });
      }

      return res.status(200).json({
        ok: true,
        paid: false,
        status: 'pending',
        trans_status: verifyRes.data?.trans_status || 'no',
        reference_id: referenceId,
        message: 'Peman an poko konfime sou rezo a.'
      });
    }

    // 2b. DEBIT WALLET (Supports Bous KOURI + Crédit Client Fiable when allow_credit = true)
    if (action === 'debit_wallet' && req.method === 'POST') {
      const { user_id, amount, allow_credit = false, ride_id = null } = req.body || {};
      const uid = asUuidOrNull(user_id);
      if (!uid || !amount || Number(amount) <= 0) {
        return res.status(400).json({ ok: false, error: 'Paramètres invalides.' });
      }
      const rpcRes = await rpcCall('kouriplus_debit_wallet_with_credit', {
        p_secret: PAYMENT_SERVER_SECRET,
        p_user_id: uid,
        p_amount: Number(amount),
        p_allow_credit: Boolean(allow_credit),
        p_ride_id: asUuidOrNull(ride_id)
      });
      if (rpcRes.status >= 400 || !rpcRes.data || rpcRes.data.message) {
        return res.status(400).json({
          ok: false,
          error: allow_credit
            ? 'Solde portefeuille et crédit disponible insuffisants.'
            : 'Solde du portefeuille insuffisant. Veuillez recharger via MonCash ou NatCash.'
        });
      }
      return res.status(200).json({
        ok: true,
        wallet_balance: Number(rpcRes.data.wallet_balance || 0),
        paid_via_wallet: Number(rpcRes.data.paid_via_wallet || 0),
        paid_via_credit: Number(rpcRes.data.paid_via_credit || 0),
        credit_used: Number(rpcRes.data.credit_used || 0),
        credit_limit: Number(rpcRes.data.credit_limit || 0)
      });
    }

    // 2c. REFUND WALLET (Rollback when ride creation fails after debit)
    if (action === 'refund_wallet' && req.method === 'POST') {
      const { user_id, paid_via_wallet = 0, paid_via_credit = 0 } = req.body || {};
      const uid = asUuidOrNull(user_id);
      const walletRefund = Math.max(0, Number(paid_via_wallet || 0));
      const creditRefund = Math.max(0, Number(paid_via_credit || 0));
      if (!uid || (walletRefund <= 0 && creditRefund <= 0)) {
        return res.status(400).json({ ok: false, error: 'Paramètres de remboursement invalides.' });
      }
      const profRes = await requestJson(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${uid}&select=wallet_balance,credit_used`, {
        method: 'GET',
        headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
      });
      const prof = Array.isArray(profRes.data) ? profRes.data[0] : null;
      if (!prof) {
        return res.status(404).json({ ok: false, error: 'Profil introuvable.' });
      }
      const newBalance = Number(prof.wallet_balance || 0) + walletRefund;
      const newCreditUsed = Math.max(0, Number(prof.credit_used || 0) - creditRefund);
      const updRes = await requestJson(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${uid}`, {
        method: 'PATCH',
        headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}`, 'Prefer': 'return=representation' }
      }, { wallet_balance: newBalance, credit_used: newCreditUsed });
      if (updRes.status >= 400) {
        return res.status(500).json({ ok: false, error: 'Échec du remboursement portefeuille.' });
      }
      return res.status(200).json({ ok: true, wallet_balance: newBalance, credit_used: newCreditUsed });
    }

    // 3. PAYMENT SETTINGS & CHANNELS
    if (action === 'config' || action === 'settings') {
      return res.status(200).json({
        ok: true,
        gateways: {
          moncash: {
            name: 'MonCash (Digicel)',
            enabled: true,
            logo: 'https://moncashbutton.digicelgroup.com/Moncash-middleware/resources/assets/images/MC_button.png',
            merchant_name: 'KOURI +'
          },
          natcash: {
            name: 'NatCash (Natcom)',
            enabled: true,
            logo: 'https://gateway.natcash.cronico.cloud/assets/images/logo.png',
            merchant_name: 'KOURI +'
          },
          cash: {
            name: 'Lajan Kach nan Men Chofè',
            enabled: true
          }
        }
      });
    }

    // 4. TRANSACTION AUDIT & DISPUTE LIST
    if (action === 'history') {
      const userId = asUuidOrNull(req.query?.user_id);
      const filter = userId ? `user_id=eq.${userId}&order=created_at.desc&limit=50` : 'order=created_at.desc&limit=100';
      const history = await dbQuery('kouriplus_payments', 'GET', null, filter);
      return res.status(200).json({
        ok: true,
        payments: Array.isArray(history?.data) ? history.data : []
      });
    }

    return res.status(200).json({
      ok: true,
      service: 'KOURI + PayPlop Gateway Proxy',
      active_methods: ['moncash', 'natcash'],
      currency: 'HTG'
    });

  } catch (err) {
    console.error('[KOURI Payment Proxy Error]', err);
    return res.status(500).json({
      ok: false,
      error: err.message || 'Erè sèvè nan tretman peman an'
    });
  }
};
