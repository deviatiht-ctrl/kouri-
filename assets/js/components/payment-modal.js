/**
 * ======================================================================
 * KOURI + — In-App Payment Component (payment-modal.js)
 * Real PayPlop (MonCash & NatCash) checkout inside an embedded in-app frame.
 * Never opens a new tab and never credits without real gateway verification.
 * ======================================================================
 */

(function() {
  let activePollInterval = null;

  function createModalHtml() {
    return `
      <div id="kouri-pay-modal" style="display:none; position:fixed; inset:0; z-index:9999; background:rgba(11, 15, 26, 0.8); backdrop-filter:blur(8px); align-items:center; justify-content:center; padding:8px;">
        <div class="card" style="max-width:540px; width:100%; height:92dvh; max-height:760px; display:flex; flex-direction:column; padding:14px; box-shadow:var(--shadow-float); border-radius:var(--radius-xl); position:relative; background:#FFFFFF; overflow:hidden;">
          
          <!-- Compact Modal Top Header + Amount -->
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px; padding-bottom:8px; border-bottom:1px solid var(--border); flex-shrink:0;">
            <div style="display:flex; align-items:center; gap:8px; min-width:0;">
              <div style="width:32px; height:32px; border-radius:50%; background:#FFFFFF; border:1.5px solid var(--border); display:flex; align-items:center; justify-content:center; overflow:hidden; flex-shrink:0;">
                <img id="kouri-pay-logo-img" src="/assets/img/logo-white-trimmed.png" alt="KOURI +" style="width:100%; height:100%; object-fit:contain; display:block;" onerror="this.onerror=null;this.src='/assets/logo.jfif';">
              </div>
              <div style="min-width:0;">
                <h3 style="font-size:0.95rem; margin:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" id="kouri-pay-title" data-i18n="payment_inapp_title">Peman Sekirize KOURI +</h3>
                <div style="font-size:0.7rem; color:var(--text-muted);" id="kouri-pay-subtitle" data-i18n="payment_inapp_subtitle">MonCash & NatCash In-App</div>
              </div>
            </div>
            <div style="display:flex; align-items:center; gap:10px; flex-shrink:0;">
              <div style="text-align:right;">
                <div style="font-size:1.05rem; font-weight:800; font-family:var(--font-heading); color:var(--ink); line-height:1.1;" id="kouri-pay-amount-label">0 HTG</div>
                <code style="font-size:0.68rem; font-weight:700; color:var(--text-muted);" id="kouri-pay-ref-code">KP-...</code>
              </div>
              <button type="button" id="kouri-pay-btn-close" style="background:var(--surface-alt); border:1px solid var(--border); cursor:pointer; color:var(--ink); width:32px; height:32px; display:flex; align-items:center; justify-content:center; border-radius:50%;" title="Fèmen">
                <i data-lucide="x" style="width:18px; height:18px;"></i>
              </button>
            </div>
          </div>

          <!-- Step 1: Loading / Gateway Initialization -->
          <div id="kouri-pay-step-init" style="text-align:center; padding:48px 0; margin:auto;">
            <div class="spinner" style="width:38px; height:38px; border:3px solid var(--border); border-top-color:var(--accent); border-radius:50%; animation:spin 0.8s linear infinite; margin:0 auto 12px auto;"></div>
            <div style="font-size:0.95rem; font-weight:700;" id="kouri-pay-init-title">Koneksyon ak pasrèl peman an...</div>
            <div style="font-size:0.8rem; color:var(--text-muted); margin-top:4px;" id="kouri-pay-init-desc">N ap ouvri paj peman an anndan app la.</div>
          </div>

          <!-- Step 2: Embedded In-App Gateway Checkout (Full Available Height) -->
          <div id="kouri-pay-step-ready" style="display:none; flex:1 1 auto; min-height:0; flex-direction:column; overflow:hidden;">
            <div id="kouri-pay-iframe-wrap" style="flex:1 1 auto; min-height:0; width:100%; border:1px solid var(--border); border-radius:var(--radius-md); overflow:auto; -webkit-overflow-scrolling:touch; background:#FFFFFF; position:relative; margin-bottom:8px;">
              <iframe id="kouri-pay-iframe" src="about:blank" sandbox="allow-forms allow-scripts allow-same-origin" scrolling="yes" style="width:100%; height:100%; min-height:480px; border:none; display:block;"></iframe>
            </div>

            <!-- Real-time Gateway Verification Bar -->
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:8px 10px; background:var(--surface-alt); border-radius:var(--radius-md); flex-shrink:0;">
              <div style="display:flex; align-items:center; gap:8px; min-width:0;">
                <div style="width:8px; height:8px; border-radius:50%; background:var(--success); animation:pulse 1.2s infinite; flex-shrink:0;"></div>
                <span style="font-size:0.75rem; font-weight:600; color:var(--text-muted);" id="kouri-pay-status-msg">N ap tann konfimasyon peman an otomatikman...</span>
              </div>
              <button type="button" id="kouri-pay-btn-check-now" class="btn btn-outline btn-sm" style="padding:4px 10px; font-size:0.75rem; font-weight:700; flex-shrink:0;">
                <i data-lucide="refresh-cw" style="width:12px; height:12px;"></i> <span id="kouri-pay-check-label">Verifye</span>
              </button>
            </div>
          </div>

          <!-- Step 3: Real Confirmed Success -->
          <div id="kouri-pay-step-success" style="display:none; text-align:center; padding:24px 0;">
            <div style="width:64px; height:64px; border-radius:50%; background:var(--success-subtle); color:var(--success); display:flex; align-items:center; justify-content:center; margin:0 auto 16px auto;">
              <i data-lucide="check" style="width:36px; height:36px;"></i>
            </div>
            <h3 style="font-size:1.35rem; margin-bottom:6px; color:var(--success);" data-i18n="payment_success_title">Peman Konfime avèk Siksè !</h3>
            <p style="font-size:0.875rem; color:var(--text-muted); margin-bottom:14px;" data-i18n="payment_success_desc">
              Tranzaksyon an valide sou rezo a. Kòd referans ou anrejistre.
            </p>

            <div style="background:var(--surface-alt); border-radius:var(--radius-md); padding:10px 12px; margin-bottom:20px; font-size:0.8rem; text-align:left;">
              <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                <span style="color:var(--text-muted);">Referans:</span>
                <strong id="kouri-pay-success-ref">...</strong>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <span style="color:var(--text-muted);">ID Tranzaksyon:</span>
                <strong id="kouri-pay-success-tx">...</strong>
              </div>
            </div>

            <button type="button" id="kouri-pay-btn-done" class="btn btn-primary btn-block btn-lg">
              <span data-i18n="payment_btn_continue">Kontinye</span>
            </button>
          </div>

          <!-- Step 4: Error State -->
          <div id="kouri-pay-step-error" style="display:none; text-align:center; padding:20px 0;">
            <div style="width:52px; height:52px; border-radius:50%; background:var(--danger-subtle); color:var(--danger); display:flex; align-items:center; justify-content:center; margin:0 auto 14px auto;">
              <i data-lucide="alert-triangle" style="width:26px; height:26px;"></i>
            </div>
            <h3 style="font-size:1.15rem; margin-bottom:6px; color:var(--danger);" data-i18n="payment_failed_title">Échec du paiement</h3>
            <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:16px;" id="kouri-pay-error-msg" data-i18n="payment_failed_desc">
              Impossible de se connecter à la passerelle de paiement. Veuillez réessayer.
            </p>
            <button type="button" id="kouri-pay-btn-retry" class="btn btn-outline btn-block">
              <span data-i18n="btn_retry">Réessayer</span>
            </button>
          </div>

        </div>
      </div>
    `;
  }

  function ensureModalMounted() {
    if (!document.getElementById('kouri-pay-modal')) {
      const div = document.createElement('div');
      div.innerHTML = createModalHtml();
      document.body.appendChild(div.firstElementChild);
    }
  }

  window.openKouriPaymentModal = async function(options = {}) {
    ensureModalMounted();

    const {
      amount = 150,
      method = 'moncash',
      purpose = null,
      ride_id = null,
      user_id = null,
      phone = null,
      onSuccess = () => {},
      onCancel = () => {}
    } = options;

    const modal = document.getElementById('kouri-pay-modal');
    const stepInit = document.getElementById('kouri-pay-step-init');
    const stepReady = document.getElementById('kouri-pay-step-ready');
    const stepSuccess = document.getElementById('kouri-pay-step-success');
    const stepError = document.getElementById('kouri-pay-step-error');
    const iframe = document.getElementById('kouri-pay-iframe');

    const isNatcash = method.toLowerCase().includes('nat');
    const methodName = isNatcash ? 'NatCash' : 'MonCash';
    const lang = window.i18n ? window.i18n.getLang() : 'ht';

    document.getElementById('kouri-pay-title').textContent = lang === 'fr' ? `Paiement ${methodName}` : (lang === 'en' ? `${methodName} Payment` : `Peman ${methodName}`);
    document.getElementById('kouri-pay-subtitle').textContent = isNatcash ? 'Natcom NatCash (In-App)' : 'Digicel MonCash (In-App)';
    document.getElementById('kouri-pay-amount-label').textContent = `${Number(amount).toLocaleString()} HTG`;
    document.getElementById('kouri-pay-status-msg').textContent = lang === 'fr'
      ? 'En attente de confirmation automatique...'
      : (lang === 'en' ? 'Waiting for automatic confirmation...' : 'N ap tann konfimasyon peman an otomatikman...');

    stepInit.style.display = 'block';
    stepReady.style.display = 'none';
    stepSuccess.style.display = 'none';
    stepError.style.display = 'none';
    modal.style.display = 'flex';

    if (window.i18n) window.i18n.translateDOM(modal);
    if (window.lucide) window.lucide.createIcons();

    let referenceId = null;
    let transactionId = null;
    let completed = false;

    if (activePollInterval) clearInterval(activePollInterval);

    const closeModal = () => {
      if (activePollInterval) clearInterval(activePollInterval);
      iframe.src = 'about:blank';
      modal.style.display = 'none';
      if (!completed) onCancel();
    };

    document.getElementById('kouri-pay-btn-close').onclick = closeModal;

    try {
      // 1. Create real order on Backend (PlopPlop)
      const res = await fetch('/api/payment/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          method: isNatcash ? 'natcash' : 'moncash',
          purpose: purpose || (ride_id ? 'ride' : 'topup'),
          ride_id,
          user_id,
          phone
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success || !data.url) {
        throw new Error(data.error || 'Erè nan kreyasyon peman an.');
      }

      referenceId = data.reference_id;
      transactionId = data.transaction_id || '';
      document.getElementById('kouri-pay-ref-code').textContent = referenceId;

      // 2. Embed MonCash / NatCash INSIDE the app (never opens a new tab)
      // NatCash Next.js checkout supports direct iframe embedding; MonCash uses our GET+POST proxy to strip X-Frame-Options.
      if (isNatcash && data.url.includes('merchantpay.natcom.com.ht')) {
        iframe.src = data.url;
      } else {
        iframe.src = `/api/payment?action=proxy&url=${encodeURIComponent(data.url)}`;
      }

      stepInit.style.display = 'none';
      stepReady.style.display = 'flex';
      if (window.i18n) window.i18n.translateDOM(modal);
      if (window.lucide) window.lucide.createIcons();

      const triggerSuccess = (vData) => {
        if (completed) return;
        completed = true;
        if (activePollInterval) clearInterval(activePollInterval);
        iframe.src = 'about:blank';
        stepReady.style.display = 'none';
        stepSuccess.style.display = 'block';

        document.getElementById('kouri-pay-success-ref').textContent = vData.reference_id || referenceId;
        document.getElementById('kouri-pay-success-tx').textContent = vData.transaction_id || transactionId || 'OK';

        if (window.i18n) window.i18n.translateDOM(modal);
        if (window.lucide) window.lucide.createIcons();

        const payload = {
          reference_id: vData.reference_id || referenceId,
          transaction_id: vData.transaction_id || transactionId,
          wallet_balance: vData.wallet_balance,
          method: isNatcash ? 'natcash' : 'moncash',
          amount
        };

        document.getElementById('kouri-pay-btn-done').onclick = () => {
          modal.style.display = 'none';
          onSuccess(payload);
        };
      };

      // 3. Real Automated Polling against PlopPlop every 3s
      const checkVerification = async (manualClick = false) => {
        try {
          const qUrl = `/api/payment/verify?reference_id=${encodeURIComponent(referenceId)}&ride_id=${encodeURIComponent(ride_id || '')}`;
          const vRes = await fetch(qUrl);
          const vData = await vRes.json();
          if (vData.paid === true) {
            triggerSuccess(vData);
            return true;
          } else if (manualClick) {
            document.getElementById('kouri-pay-status-msg').textContent = lang === 'fr'
              ? 'Paiement pas encore reçu. Veuillez valider dans le formulaire.'
              : (lang === 'en' ? 'Payment not received yet. Complete payment above.' : 'Peman an poko konfime. Fini peye anlè a.');
          }
        } catch (e) {
          console.warn('[KOURI Pay Polling Notice]', e);
        }
        return false;
      };

      activePollInterval = setInterval(() => checkVerification(false), 3000);

      document.getElementById('kouri-pay-btn-check-now').onclick = async () => {
        document.getElementById('kouri-pay-status-msg').textContent = lang === 'fr' ? 'Vérification en cours...' : 'N ap verifye kounye a...';
        await checkVerification(true);
      };

    } catch (err) {
      console.error('[KOURI Payment Error]', err);
      stepInit.style.display = 'none';
      stepReady.style.display = 'none';
      stepError.style.display = 'block';
      document.getElementById('kouri-pay-error-msg').textContent = err.message || 'Erè nan koneksyon ak sèvè peman an.';
      document.getElementById('kouri-pay-btn-retry').onclick = () => {
        window.openKouriPaymentModal(options);
      };
      if (window.lucide) window.lucide.createIcons();
    }
  };

})();
