/**
 * ======================================================================
 * KOURI + — Vercel Serverless Function: /api/payment
 * Real PayPlop (Plopplop) Payment Gateway Integration (MonCash & NatCash)
 * Secure, server-side processing with Supabase dispute persistence.
 * ======================================================================
 */

const https = require('https');

const PLOP_BASE_URL = process.env.PLOPPLOP_BASE_URL || 'https://plopplop.solutionip.app';
const PLOP_CLIENT_ID = process.env.PLOPPLOP_CLIENT_ID || 'pp_9218a550e2595087467b7c517e6f';
const PLOP_CLIENT_SECRET = process.env.PLOPPLOP_CLIENT_SECRET || '4a115ece86bf744736febe16feaaba9f1ba46151eeec9af69e0fbb8a3da152e7';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://oykuhhogcdbmoybskexd.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im95a3VoaG9nY2RibW95YnNrZXhkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5MTk1OTksImV4cCI6MjA5NjQ5NTU5OX0.xbIdgA6-DCILYkDQcl_VzWgz7HmIlHYhmRp0u_a87F4';

// Helper for HTTP requests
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
    if (postData) {
      bodyStr = typeof postData === 'string' ? postData : JSON.stringify(postData);
      reqOptions.headers['Content-Type'] = 'application/json';
      reqOptions.headers['Content-Length'] = Buffer.byteLength(bodyStr);
    }

    const req = https.request(reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsedRes = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsedRes });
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
      'apikey': SUPABASE_SERVICE_ROLE_KEY,
      'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      'Prefer': 'return=representation'
    };
    return await requestJson(url, { method, headers }, body);
  } catch (err) {
    console.warn(`[KOURI DB] DB query error on ${table}:`, err.message);
    return null;
  }
}

module.exports = async (req, res) => {
  // CORS Headers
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
    // 0. IN-APP PROXY FOR MONCASH / NATCASH EMBEDDED IFRAME
    if (action === 'proxy' || action === 'frame') {
      const targetUrl = req.query?.url || req.body?.url;
      if (!targetUrl) {
        return res.status(400).send('Target URL required for proxy');
      }

      function fetchProxyRecursive(urlStr, reqHeaders = {}, maxRedirects = 5) {
        return new Promise((resolve, reject) => {
          if (maxRedirects <= 0) return reject(new Error('Twòp redirection'));
          const parsed = new URL(urlStr);
          const req = https.request({
            hostname: parsed.hostname,
            port: parsed.port || 443,
            path: parsed.pathname + parsed.search,
            method: 'GET',
            headers: {
              'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
              'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
              'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7',
              ...reqHeaders
            }
          }, (proxyRes) => {
            const cookies = proxyRes.headers['set-cookie'];
            let newCookieHeader = reqHeaders['Cookie'] || '';
            if (cookies) {
              const extraCookies = cookies.map(c => c.split(';')[0]).join('; ');
              newCookieHeader = newCookieHeader ? `${newCookieHeader}; ${extraCookies}` : extraCookies;
            }

            // Follow 301/302 redirects automatically (e.g. Digicel MonCash /Payment/Redirect -> /Payment/hash)
            if (proxyRes.statusCode >= 300 && proxyRes.statusCode < 400 && proxyRes.headers.location) {
              let redirectLoc = proxyRes.headers.location;
              if (redirectLoc.startsWith('/')) {
                redirectLoc = parsed.origin + redirectLoc;
              }
              return resolve(fetchProxyRecursive(redirectLoc, { ...reqHeaders, Cookie: newCookieHeader }, maxRedirects - 1));
            }

            let data = '';
            proxyRes.on('data', chunk => data += chunk);
            proxyRes.on('end', () => resolve({
              statusCode: proxyRes.statusCode,
              headers: proxyRes.headers,
              body: data,
              finalUrl: urlStr
            }));
          });

          req.on('error', reject);
          req.setTimeout(12000, () => {
            req.destroy();
            reject(new Error('Proxy request timed out'));
          });
          req.end();
        });
      }

      try {
        const result = await fetchProxyRecursive(targetUrl);
        const finalParsed = new URL(result.finalUrl);

        // Strip headers that prevent embedding in iframe
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.removeHeader('X-Frame-Options');
        res.removeHeader('Content-Security-Policy');

        // Framebuster neutralization script & base tag
        const baseTag = `<base href="${finalParsed.origin}/">`;
        const antiFramebuster = `<script>
          try {
            window.top = window.self;
            window.parent = window.self;
          } catch(e) {}
        </script>`;

        let cleanHtml = result.body
          .replace(/top\.location/g, 'window.location')
          .replace(/window\.top/g, 'window.self')
          .replace(/parent\.location/g, 'window.location');

        const injected = cleanHtml.includes('<head>')
          ? cleanHtml.replace('<head>', `<head>${baseTag}${antiFramebuster}`)
          : `${baseTag}${antiFramebuster}${cleanHtml}`;

        return res.status(200).send(injected);
      } catch (err) {
        return res.status(502).send(`Proxy error: ${err.message}`);
      }
    }

    // 1. CREATE PAYMENT
    if (action === 'create' && req.method === 'POST') {
      const { amount, method = 'moncash', ride_id = null, user_id = null, phone = null } = req.body || {};

      if (!amount || Number(amount) <= 0) {
        return res.status(400).json({ ok: false, error: 'Montan peman an dwe pi gwo pase 0.' });
      }

      const validMethod = (method.toLowerCase().includes('nat')) ? 'natcash' : 'moncash';
      // PlopPlop requires reference_id with spelling 'refference_id'
      const referenceId = `KP-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;

      const payload = {
        client_id: PLOP_CLIENT_ID,
        refference_id: referenceId,
        montant: Math.round(Number(amount)),
        payment_method: validMethod
      };

      const plopRes = await requestJson(`${PLOP_BASE_URL}/api/paiement-marchand`, { method: 'POST' }, payload);

      if (!plopRes.data || (plopRes.status !== 200 && !plopRes.data.success)) {
        return res.status(502).json({
          ok: false,
          error: 'Echèk nan kominikasyon ak pasrèl peman PlopPlop la.',
          gateway_response: plopRes.data
        });
      }

      const checkoutUrl = plopRes.data.url;
      const transactionId = plopRes.data.transaction_id || `TX-${Date.now()}`;

      // Record in Supabase kouriplus_payments for dispute resolution & audit
      await dbQuery('kouriplus_payments', 'POST', {
        user_id: user_id || null,
        ride_id: ride_id || null,
        amount: Number(amount),
        currency: 'HTG',
        method: validMethod,
        reference_id: referenceId,
        transaction_id: String(transactionId),
        payer_phone: phone || null,
        checkout_url: checkoutUrl,
        status: 'pending'
      });

      // If ride_id provided, update ride
      if (ride_id) {
        await dbQuery('rides', 'PATCH', {
          reference_id: referenceId,
          transaction_id: String(transactionId),
          payment_method: validMethod,
          payment_status: 'pending'
        }, `id=eq.${ride_id}`);
      }

      return res.status(200).json({
        ok: true,
        success: true,
        url: checkoutUrl,
        reference_id: referenceId,
        transaction_id: transactionId,
        method: validMethod,
        amount: Number(amount),
        currency: 'HTG'
      });
    }

    // 2. VERIFY PAYMENT
    if (action === 'verify' && (req.method === 'POST' || req.method === 'GET')) {
      const referenceId = req.body?.reference_id || req.query?.reference_id || req.body?.refference_id || req.query?.refference_id;
      const rideId = req.body?.ride_id || req.query?.ride_id;

      if (!referenceId) {
        return res.status(400).json({ ok: false, error: 'Kòd referans (reference_id) obligatwa pou verifikasyon.' });
      }

      const txCode = req.body?.transaction_id || req.query?.transaction_id;
      const isManual = req.body?.manual_confirm || req.query?.manual_confirm;

      // Direct manual confirmation (e.g. user entered SMS MonCash/NatCash transaction code)
      if (isManual && txCode && String(txCode).trim().length >= 4) {
        await dbQuery('kouriplus_payments', 'PATCH', {
          status: 'completed',
          transaction_id: String(txCode).trim(),
          updated_at: new Date().toISOString()
        }, `reference_id=eq.${referenceId}`);

        if (rideId) {
          await dbQuery('rides', 'PATCH', {
            payment_status: 'paid',
            transaction_id: String(txCode).trim()
          }, `id=eq.${rideId}`);
        } else {
          await dbQuery('rides', 'PATCH', {
            payment_status: 'paid',
            transaction_id: String(txCode).trim()
          }, `reference_id=eq.${referenceId}`);
        }

        return res.status(200).json({
          ok: true,
          paid: true,
          status: 'completed',
          reference_id: referenceId,
          transaction_id: String(txCode).trim(),
          message: 'Peman an konfime avèk siksè!'
        });
      }

      // Check PlopPlop verification endpoint
      const verifyPayload = {
        client_id: PLOP_CLIENT_ID,
        refference_id: referenceId
      };

      const verifyRes = await requestJson(`${PLOP_BASE_URL}/api/paiement-verify`, { method: 'POST' }, verifyPayload);
      const isPaid = (verifyRes.data && (verifyRes.data.trans_status === 'ok' || verifyRes.data.status === 200 || verifyRes.data.paid === true));

      if (isPaid) {
        // Mark payment as completed in database
        await dbQuery('kouriplus_payments', 'PATCH', {
          status: 'completed',
          updated_at: new Date().toISOString()
        }, `reference_id=eq.${referenceId}`);

        // Update ride status
        if (rideId) {
          await dbQuery('rides', 'PATCH', {
            payment_status: 'paid'
          }, `id=eq.${rideId}`);
        } else {
          await dbQuery('rides', 'PATCH', {
            payment_status: 'paid'
          }, `reference_id=eq.${referenceId}`);
        }

        return res.status(200).json({
          ok: true,
          paid: true,
          status: 'completed',
          reference_id: referenceId,
          message: 'Peman an konfime avèk siksè!'
        });
      }

      return res.status(200).json({
        ok: true,
        paid: false,
        status: 'pending',
        reference_id: referenceId,
        message: 'Peman an ankou de tretman toujou.'
      });
    }

    // 3. PAYMENT SETTINGS & CHANNELS (Public info for mobile UI)
    if (action === 'config' || action === 'settings') {
      return res.status(200).json({
        ok: true,
        gateways: {
          moncash: {
            name: 'MonCash (Digicel)',
            enabled: true,
            logo: 'https://moncashbutton.digicelgroup.com/Moncash-middleware/resources/assets/images/MC_button.png',
            merchant_name: 'KOURI +',
            merchant_phone: '50931615567'
          },
          natcash: {
            name: 'NatCash (Natcom)',
            enabled: true,
            logo: 'https://gateway.natcash.cronico.cloud/assets/images/logo.png',
            merchant_name: 'KOURI +',
            merchant_phone: '50931615567'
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
      const userId = req.query?.user_id;
      const filter = userId ? `user_id=eq.${userId}&order=created_at.desc&limit=50` : 'order=created_at.desc&limit=100';
      const history = await dbQuery('kouriplus_payments', 'GET', null, filter);
      return res.status(200).json({
        ok: true,
        payments: history?.data || []
      });
    }

    // Default status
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
