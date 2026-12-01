/**
 * ======================================================================
 * KOURI — CVISUAL WhatsApp Gateway Client (whatsapp-gateway.js)
 * REST Client for CVISUAL WhatsApp Gateway Multi-Tenant API.
 * Dual-Lane routing: Fast Lane (instant) vs Slow Lane (campaigns/reminders).
 * ======================================================================
 */

const https = require('https');
const crypto = require('crypto');

class CvisualWhatsAppClient {
  constructor(config = {}) {
    this.apiKey = config.apiKey || process.env.CVISUAL_WA_API_KEY;
    this.baseUrl = (config.baseUrl || process.env.CVISUAL_WA_BASE_URL || 'https://cvisual-whatsapp-gateway-e79p.onrender.com').replace(/\/+$/, '');
    this.webhookSecret = config.webhookSecret || process.env.CVISUAL_WA_WEBHOOK_SECRET || '';

    if (!this.apiKey) {
      console.warn('[CVISUAL WA] Warning: CVISUAL_WA_API_KEY is not defined in environment.');
    }
  }

  /**
   * Format phone number: auto-prepends 509 for 8-digit Haitian numbers (e.g. 31234567 -> 50931234567)
   * Strips '+' and non-digit characters.
   */
  formatPhone(phone) {
    if (!phone) return '';
    let digits = phone.toString().replace(/\D/g, '');

    // Haitian 8-digit local mobile numbers (e.g., 37123456, 48112233)
    if (digits.length === 8) {
      digits = '509' + digits;
    }
    return digits;
  }

  /**
   * Internal HTTP Request with full status code handling
   */
  request(method, endpoint, data = null, customHeaders = {}) {
    return new Promise((resolve, reject) => {
      const url = new URL(this.baseUrl + endpoint);
      const postData = data ? JSON.stringify(data) : null;

      const headers = {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        ...customHeaders
      };

      if (postData) {
        headers['Content-Length'] = Buffer.byteLength(postData);
      }

      const options = {
        hostname: url.hostname,
        port: url.port || 443,
        path: url.pathname + url.search,
        method: method.toUpperCase(),
        headers
      };

      const req = https.request(options, (res) => {
        let responseBody = '';
        res.on('data', chunk => responseBody += chunk);
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(responseBody);
          } catch (e) {
            parsed = { raw: responseBody };
          }

          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve({ statusCode: res.statusCode, data: parsed });
          } else {
            const error = new Error(parsed.message || parsed.detail || `WhatsApp API error HTTP ${res.statusCode}`);
            error.statusCode = res.statusCode;
            error.response = parsed;

            switch (res.statusCode) {
              case 400:
                error.code = 'BAD_REQUEST';
                break;
              case 401:
                error.code = 'UNAUTHORIZED';
                break;
              case 413:
                error.code = 'PAYLOAD_TOO_LARGE';
                break;
              case 422:
                error.code = 'INVALID_LANE_OR_PARAMS';
                break;
              case 429:
                error.code = 'RATE_LIMIT_OR_DAILY_CAP';
                break;
              case 503:
                error.code = 'WHATSAPP_OFFLINE';
                break;
              default:
                error.code = 'GATEWAY_ERROR';
            }
            reject(error);
          }
        });
      });

      req.on('error', (err) => {
        reject(err);
      });

      if (postData) {
        req.write(postData);
      }
      req.end();
    });
  }

  /**
   * Health Check
   */
  async getHealth() {
    const res = await this.request('GET', '/health');
    return res.data;
  }

  /**
   * Tenant profile & usage stats
   */
  async getMe() {
    const res = await this.request('GET', '/api/v1/me');
    return res.data;
  }

  /**
   * Cluster lines & lanes status
   */
  async getStatus() {
    const res = await this.request('GET', '/api/v1/status');
    return res.data;
  }

  /**
   * Check if numbers have WhatsApp accounts
   */
  async checkNumbers(phones = []) {
    const formatted = phones.map(p => this.formatPhone(p)).filter(Boolean);
    const res = await this.request('POST', '/api/v1/numbers/check', { phones: formatted });
    return res.data;
  }

  /**
   * Send WhatsApp Message (Dual-Lane compliant)
   * @param {Object} opts
   * @param {string} opts.to - Destination phone (local or international)
   * @param {string} opts.message - Message body (supports Spintax: {Bonjou|Bonswa})
   * @param {string} opts.kind - 'receipt'|'welcome'|'otp'|'test'|'manual_direct' (Fast) OR 'reminder'|'marketing'|'manual' (Slow)
   * @param {string} [opts.mode='async'] - 'async' (default, 202) or 'sync' (200, Fast Lane only)
   * @param {string} [opts.pdf_base64] - Optional base64 encoded PDF receipt
   * @param {string} [opts.pdf_file_name] - Optional name for the PDF (e.g. 'Recu_KOURI.pdf')
   * @param {string} [opts.idempotencyKey] - Optional deduplication key
   */
  async sendMessage(opts = {}) {
    const to = this.formatPhone(opts.to);
    if (!to || to.length < 8) {
      throw new Error('Numéro de téléphone invalide. Veuillez vérifier le numéro.');
    }

    const kind = opts.kind || 'manual_direct';
    const isSlowLane = ['reminder', 'reminder_7d', 'reminder_2d', 'marketing', 'manual'].includes(kind);

    // Slow lane MUST use async mode
    const mode = isSlowLane ? 'async' : (opts.mode || 'async');

    const payload = {
      to,
      message: opts.message,
      kind,
      mode
    };

    if (opts.pdf_base64) {
      payload.pdf_base64 = opts.pdf_base64;
      payload.pdf_file_name = opts.pdf_file_name || 'Recu_KOURI.pdf';
    }

    const headers = {};
    if (opts.idempotencyKey) {
      headers['Idempotency-Key'] = opts.idempotencyKey;
    } else {
      headers['Idempotency-Key'] = `kouri_wa_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    }

    const res = await this.request('POST', '/api/v1/messages/send', payload, headers);
    return res.data;
  }

  /**
   * Get Recent Messages List
   */
  async getMessages() {
    const res = await this.request('GET', '/api/v1/messages');
    return res.data;
  }

  /**
   * Verify HMAC-SHA256 Webhook Signature
   */
  verifyWebhookSignature(signatureHeader, rawBody, timestamp) {
    if (!this.webhookSecret || !signatureHeader) return false;
    try {
      const hmac = crypto.createHmac('sha256', this.webhookSecret);
      const computed = 'sha256=' + hmac.update(timestamp + '.' + rawBody).digest('hex');
      return crypto.timingSafeEqual(Buffer.from(signatureHeader), Buffer.from(computed));
    } catch (e) {
      return false;
    }
  }

  /**
   * High-Level Automatic Event Triggers (Strictly French, Zero Hardcoded Demo Data)
   */
  async triggerEvent(eventType, data = {}) {
    const {
      phone,
      name,
      email,
      tripCode,
      driverName,
      driverPhone,
      vehicle,
      plate,
      fare,
      commission,
      netEarnings,
      distance,
      address,
      destination,
      pickupLat,
      pickupLng,
      riderName,
      riderPhone,
      planName,
      planPrice,
      ridesTotal,
      scheduleSlot,
      status,
      reason
    } = data;

    const recipientPhone = this.formatPhone(phone);
    if (!recipientPhone) {
      console.warn('[CVISUAL WA] Skipping triggerEvent: No phone number provided for', eventType);
      return { skipped: true, reason: 'missing_phone', eventType };
    }

    const fmtMoney = (v) => `${Math.round(Number(v || 0)).toLocaleString('fr-FR')} HTG`;
    const buildMapUrl = () => {
      if (Number.isFinite(Number(pickupLat)) && Number.isFinite(Number(pickupLng)) && (Number(pickupLat) !== 0 || Number(pickupLng) !== 0)) {
        return `https://maps.google.com/?q=${Number(pickupLat)},${Number(pickupLng)}`;
      }
      if (address) {
        return `https://maps.google.com/?q=${encodeURIComponent(address + ', Haiti')}`;
      }
      return '';
    };

    let message = '';
    let kind = 'welcome';
    let mode = 'async';

    switch (eventType) {
      case 'welcome':
      case 'welcome_rider':
        kind = 'welcome';
        message = `{Bonjour|Bonsoir} *${name || 'Cher client'}*,\n\nBienvenue sur *KOURI +*, votre plateforme de transport rapide et sécurisée en Haïti.\n\nVotre compte passager a été créé avec succès. Commandez votre première course dès maintenant sur *kouri.ht* !`;
        break;

      case 'welcome_driver':
        kind = 'welcome';
        if (status === 'approved' || status === 'offline' || status === 'online') {
          message = `{Bonjour|Bonsoir} *${name || 'Cher chauffeur'}*,\n\nVotre compte chauffeur *KOURI +* vient d'être créé et *activé* par l'administration.\n• Identifiant : ${email || 'Votre adresse e-mail'}\n• Véhicule : ${vehicle || 'Enregistré'}${plate ? ` (*${plate}*)` : ''}\n\nConnectez-vous sur *kouri.ht/login.html* pour passer en ligne et recevoir vos courses.`;
        } else {
          message = `{Bonjour|Bonsoir} *${name || 'Cher chauffeur'}*,\n\nBienvenue sur *KOURI +* ! Votre dossier chauffeur a bien été enregistré${vehicle ? ` (${vehicle}${plate ? ` • ${plate}` : ''})` : ''}.\n\nVotre compte est actuellement *en attente de validation* par l'administration. Vous recevrez un message WhatsApp dès que vos documents seront approuvés.`;
        }
        break;

      case 'driver_approved':
        kind = 'welcome';
        message = `*KOURI + — Compte Chauffeur Approuvé*\n\nFélicitations *${name || 'Cher chauffeur'}* ! Votre dossier et vos documents ont été validés par l'administration KOURI +.\n\nVous pouvez désormais vous connecter sur votre espace chauffeur et passer *En ligne* pour accepter des courses.`;
        break;

      case 'driver_rejected':
        kind = 'manual_direct';
        message = `*KOURI + — Mise à jour requise sur votre dossier*\n\nBonjour *${name || 'Cher chauffeur'}*, l'administration n'a pas encore pu valider votre dossier chauffeur.\n• Motif : *${reason || 'Documents illisibles ou incomplets'}*\n\nVeuillez vous connecter sur la page *Mes Documents* pour téléverser de nouvelles photos.`;
        break;

      case 'subscription_created':
        kind = 'receipt';
        message = status === 'active'
          ? `*KOURI + — Abonnement Activé*\n\nBonjour *${name || 'Cher client'}*, votre forfait *${planName || 'Pass KOURI +'}* (${fmtMoney(planPrice)}) est désormais actif !\n• Courses incluses : ${Number(ridesTotal) >= 900 ? 'Illimitées' : (ridesTotal || 20)}\n• Créneau : ${scheduleSlot || '07:30 - 18:00'}${driverName ? `\n• Chauffeur dédié : *${driverName}*${plate ? ` (${plate})` : ''}${driverPhone ? ` • ${driverPhone}` : ''}` : '\n• Un chauffeur dédié vous sera assigné sous peu.'}\n\nBon trajet avec KOURI + !`
          : `*KOURI + — Demande d'Abonnement Enregistrée*\n\nBonjour *${name || 'Cher client'}*, votre demande pour le forfait *${planName || 'Pass KOURI +'}* (${fmtMoney(planPrice)}) est enregistrée.\nElle sera activée dès la validation de votre paiement par un point de vente ou l'administration.`;
        break;

      case 'subscription_activated':
        kind = 'receipt';
        message = `*KOURI + — Abonnement Activé*\n\nBonjour *${name || 'Cher client'}*, votre abonnement *${planName || 'Pass KOURI +'}* vient d'être validé et activé.\nVous pouvez commander vos courses couvertes par le forfait dès maintenant sur *kouri.ht* !`;
        break;

      case 'subscription_driver_assigned':
        kind = 'receipt';
        message = `*KOURI + — Chauffeur Dédié Assigné*\n\nBonjour *${name || 'Cher client'}*, un chauffeur dédié vient d'être assigné à votre abonnement *${planName || 'KOURI +'}* :\n• Chauffeur : *${driverName || 'Chauffeur KOURI'}*\n• Téléphone : ${driverPhone || 'Voir dans l\'application'}\n• Véhicule : ${vehicle || 'Véhicule KOURI'}${plate ? ` (Plaque : *${plate}*)` : ''}\n• Créneau : ${scheduleSlot || '07:30 - 18:00'}`;
        break;

      case 'driver_subscriber_assigned':
        kind = 'receipt';
        message = `*KOURI + — Nouvel Abonné Dédié Assigné*\n\nBonjour *${driverName || 'Chauffeur'}*, l'administration vous a assigné un passager abonné :\n• Passager : *${riderName || 'Client KOURI'}*\n• Téléphone : ${riderPhone || 'Non renseigné'}\n• Forfait : ${planName || 'Abonnement KOURI +'}\n• Créneau : ${scheduleSlot || '07:30 - 18:00'}\n\nConsultez l'onglet *Mes Abonnés* dans votre espace chauffeur.`;
        break;

      case 'ride_requested':
        kind = 'otp';
        message = `*KOURI + — Demande de Course Enregistrée*\n\nVotre code de sécurité à 6 chiffres à communiquer au chauffeur est : *${tripCode || '------'}*.\n• Départ : ${address || 'Votre position actuelle'}${destination ? `\n• Arrivée : ${destination}` : ''}${fare ? `\n• Tarif estimé : *${fmtMoney(fare)}*` : ''}\n\nNous recherchons le chauffeur disponible le plus proche pour vous.`;
        break;

      case 'driver_assigned':
        kind = 'receipt';
        message = `*KOURI + — Chauffeur en Route*\n\n*${driverName || 'Votre chauffeur KOURI'}* a accepté votre course !\n• Véhicule : ${vehicle || 'Véhicule KOURI'}${plate ? ` (Plaque : *${plate}*)` : ''}${driverPhone ? `\n• Téléphone : ${driverPhone}` : ''}\n• Code PIN de sécurité : *${tripCode || '------'}*\n\nPrésentez ce code au chauffeur lors de votre montée à bord.`;
        break;

      case 'driver_ride_accepted': {
        kind = 'receipt';
        const mapUrl = buildMapUrl();
        message = `*KOURI + — Course Acceptée (Prise en Charge)*\n\nVous avez accepté une course :\n• Passager : *${riderName || 'Passager KOURI'}*\n• Téléphone : ${riderPhone || 'Voir dans l\'app'}\n• Point de départ : *${address || 'Voir sur la carte'}*${destination ? `\n• Destination : ${destination}` : ''}${fare ? `\n• Tarif estimé : *${fmtMoney(fare)}*` : ''}${mapUrl ? `\n• Itinéraire GPS : ${mapUrl}` : ''}\n\nDirigez-vous vers le passager et confirmez votre arrivée sur l'application.`;
        break;
      }

      case 'driver_arrived':
        kind = 'receipt';
        message = `*KOURI + — Votre Chauffeur est Arrivé*\n\n*${driverName || 'Votre chauffeur KOURI'}*${plate ? ` (${plate})` : ''} vous attend au point de prise en charge.\nVeuillez monter à bord et lui communiquer votre code PIN *${tripCode || ''}* pour démarrer la course.`;
        break;

      case 'ride_started':
        kind = 'receipt';
        message = `*KOURI + — Course Démarrée*\n\nVotre code PIN a été validé. Votre trajet${destination ? ` vers *${destination}*` : ''} est maintenant en cours.\nBon voyage avec KOURI + !`;
        break;

      case 'ride_completed':
        kind = 'receipt';
        message = `*KOURI + — Course Terminée*\n\nMerci d'avoir voyagé avec KOURI + !\n• Montant total : *${fmtMoney(fare)}*${distance ? ` (${distance} km)` : ''}${destination ? `\n• Destination : ${destination}` : ''}\n\nDonnez une note à votre chauffeur directement depuis votre espace KOURI +.`;
        break;

      case 'driver_ride_completed': {
        kind = 'receipt';
        const gross = Number(fare || 0);
        const comm = Math.round(gross * 0.15);
        const net = Number(netEarnings || (gross - comm));
        message = `*KOURI + — Course Finalisée (Reçu Chauffeur)*\n\nBravo *${driverName || 'Chauffeur'}* ! La course est terminée.\n• Tarif total : ${fmtMoney(gross)}\n• Commission KOURI (15%) : -${fmtMoney(comm)}\n• *Votre gain net : ${fmtMoney(net)}*\n\nVous êtes prêt pour la course suivante.`;
        break;
      }

      case 'sos_alert':
        kind = 'otp';
        message = `*ALERTE SOS — KOURI +*\n\nSignalement d'urgence reçu :\n• Utilisateur : *${name || 'Inconnu'}*\n• Téléphone : ${recipientPhone}\n• Position : ${address || 'Voir le panneau Admin KOURI'}\n\nVeuillez intervenir immédiatement depuis *kouri.ht/pages/admin/support.html*.`;
        break;

      default:
        kind = 'manual_direct';
        message = data.message || `Notification KOURI + pour votre compte.`;
    }

    try {
      console.log(`[CVISUAL WA] Sending ${eventType} to ${recipientPhone} (kind=${kind})...`);
      const result = await this.sendMessage({
        to: recipientPhone,
        message,
        kind,
        mode
      });
      return { success: true, eventType, to: recipientPhone, messagePreview: message, result };
    } catch (err) {
      console.error(`[CVISUAL WA] Error triggering ${eventType}:`, err.message);
      return { success: false, eventType, to: recipientPhone, messagePreview: message, error: err.message, code: err.code };
    }
  }
}

module.exports = { CvisualWhatsAppClient };
