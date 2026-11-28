/**
 * ======================================================================
 * KOURI + — In-App Payment Component (payment-modal.js)
 * Real-time PayPlop (MonCash & NatCash) checkout & automatic confirmation.
 * Fully embedded in-app experience without leaving the application.
 * Stores dispute audit keys (reference_id, transaction_id) in-app.
 * ======================================================================
 */

(function() {
  let activePollInterval = null;

  function createModalHtml() {
    return `
      <div id="kouri-pay-modal" style="display:none; position:fixed; inset:0; z-index:9999; background:rgba(11, 15, 26, 0.7); backdrop-filter:blur(8px); align-items:center; justify-content:center; padding:12px;">
        <div class="card" style="max-width:480px; width:100%; max-height:92vh; display:flex; flex-direction:column; padding:20px; box-shadow:var(--shadow-float); border-radius:var(--radius-xl); position:relative; background:#FFFFFF; overflow:hidden;">
          
          <!-- Modal Top Header -->
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; padding-bottom:8px; border-bottom:1px solid var(--border);">
            <div style="display:flex; align-items:center; gap:10px;">
              <img id="kouri-pay-logo-img" src="/assets/logo.jfif" alt="Logo" style="width:36px; height:36px; border-radius:50%; object-fit:cover; border:2px solid var(--border);">
              <div>
                <h3 style="font-size:1.05rem; margin:0;" id="kouri-pay-title">Peman Sekirize KOURI +</h3>
                <div style="font-size:0.75rem; color:var(--text-muted);" id="kouri-pay-subtitle">MonCash & NatCash In-App Gateway</div>
              </div>
            </div>
            <button type="button" id="kouri-pay-btn-close" style="background:none; border:none; cursor:pointer; color:var(--text-muted); padding:6px; border-radius:50%;" title="Fèmen">
              <i data-lucide="x" style="width:20px; height:20px;"></i>
            </button>
          </div>

          <!-- Amount & Reference Bar -->
          <div style="display:flex; align-items:center; justify-content:space-between; background:var(--surface-alt); border-radius:var(--radius-md); padding:10px 14px; margin-bottom:12px;">
            <div>
              <div style="font-size:0.7rem; text-transform:uppercase; color:var(--text-muted);">Montan</div>
              <div style="font-size:1.35rem; font-weight:800; font-family:var(--font-heading); color:var(--ink);" id="kouri-pay-amount-label">0 HTG</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:0.7rem; text-transform:uppercase; color:var(--text-muted);">Referans Tranzaksyon</div>
              <code style="font-size:0.8rem; font-weight:700;" id="kouri-pay-ref-code">KP-...</code>
            </div>
          </div>

          <!-- Step 1: Loading / Gateway Initialization -->
          <div id="kouri-pay-step-init" style="text-align:center; padding:30px 0;">
            <div class="spinner" style="width:38px; height:38px; border:3px solid var(--border); border-top-color:var(--accent); border-radius:50%; animation:spin 0.8s linear infinite; margin:0 auto 12px auto;"></div>
            <div style="font-size:0.95rem; font-weight:700;">Koneksyon ak pasrèl peman an...</div>
            <div style="font-size:0.8rem; color:var(--text-muted); margin-top:4px;">N ap prepare paj peman anndan app la.</div>
          </div>

          <!-- Step 2: Pay Ready (Embedded In-App View) -->
          <div id="kouri-pay-step-ready" style="display:none; flex:1; flex-direction:column; overflow:hidden;">
            <!-- In-App Embedded Frame Container -->
            <div id="kouri-pay-iframe-wrap" style="flex:1; min-height:360px; max-height:480px; width:100%; border:1px solid var(--border); border-radius:var(--radius-md); overflow:hidden; background:#FFFFFF; position:relative; margin-bottom:10px;">
              <iframe id="kouri-pay-iframe" src="about:blank" style="width:100%; height:100%; min-height:360px; border:none; display:block;"></iframe>
            </div>

            <!-- Real-time Verification Radar Bar -->
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:8px 12px; background:var(--surface-alt); border-radius:var(--radius-md); margin-bottom:8px;">
              <div style="display:flex; align-items:center; gap:8px;">
                <div style="width:8px; height:8px; border-radius:50%; background:var(--success); animation:pulse 1.2s infinite;"></div>
                <span style="font-size:0.75rem; font-weight:600; color:var(--text-muted);" id="kouri-pay-status-msg">N ap verifye peman an otomatikman...</span>
              </div>
              <button type="button" id="kouri-pay-btn-check-now" class="btn btn-ghost btn-sm" style="padding:2px 8px; font-size:0.75rem; font-weight:700;">
                <i data-lucide="refresh-cw" style="width:12px; height:12px;"></i> Tcheke
              </button>
            </div>

            <!-- Alternative Action: Open in popup if embedded is blocked -->
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.75rem; color:var(--text-muted);">
              <span>ID Pasrèl: <strong id="kouri-pay-tx-code">...</strong></span>
              <a id="kouri-pay-btn-external" href="#" target="_blank" style="color:var(--accent); text-decoration:none; display:inline-flex; align-items:center; gap:4px;">
                <i data-lucide="external-link" style="width:12px; height:12px;"></i> Fenèt deyò
              </a>
            </div>
          </div>

          <!-- Step 3: Success Confirmation -->
          <div id="kouri-pay-step-success" style="display:none; text-align:center; padding:24px 0;">
            <div style="width:64px; height:64px; border-radius:50%; background:var(--success-subtle); color:var(--success); display:flex; align-items:center; justify-content:center; margin:0 auto 16px auto;">
              <i data-lucide="check" style="width:36px; height:36px;"></i>
            </div>
            <h3 style="font-size:1.35rem; margin-bottom:6px; color:var(--success);">Peman Konfime!</h3>
            <p style="font-size:0.875rem; color:var(--text-muted); margin-bottom:20px;">
              Tranzaksyon an valide avèk siksè sou rezo a. Kòd referans ou anrejistre.
            </p>
            <button type="button" id="kouri-pay-btn-done" class="btn btn-primary btn-block btn-lg">
              Kontinye Kous la
            </button>
          </div>

          <!-- Step 4: Error State -->
          <div id="kouri-pay-step-error" style="display:none; text-align:center; padding:20px 0;">
            <div style="width:52px; height:52px; border-radius:50%; background:var(--danger-subtle); color:var(--danger); display:flex; align-items:center; justify-content:center; margin:0 auto 14px auto;">
              <i data-lucide="alert-triangle" style="width:26px; height:26px;"></i>
            </div>
            <h3 style="font-size:1.15rem; margin-bottom:6px; color:var(--danger);">Echèk Peman</h3>
            <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:16px;" id="kouri-pay-error-msg">
              Nou pa t ka verifye peman an. Tanpri reeseye.
            </p>
            <button type="button" id="kouri-pay-btn-retry" class="btn btn-outline btn-block">
              Reeseye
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

    document.getElementById('kouri-pay-title').textContent = `Peman ${methodName}`;
    document.getElementById('kouri-pay-subtitle').textContent = isNatcash ? 'Natcom NatCash In-App' : 'Digicel MonCash In-App';
    document.getElementById('kouri-pay-amount-label').textContent = `${Number(amount).toLocaleString()} HTG`;

    stepInit.style.display = 'block';
    stepReady.style.display = 'none';
    stepSuccess.style.display = 'none';
    stepError.style.display = 'none';
    modal.style.display = 'flex';

    if (window.lucide) window.lucide.createIcons();

    let referenceId = null;
    let transactionId = null;

    if (activePollInterval) clearInterval(activePollInterval);

    const closeModal = () => {
      if (activePollInterval) clearInterval(activePollInterval);
      iframe.src = 'about:blank';
      modal.style.display = 'none';
      onCancel();
    };

    document.getElementById('kouri-pay-btn-close').onclick = closeModal;

    try {
      // 1. Create order on Backend
      const res = await fetch('/api/payment/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          method: isNatcash ? 'natcash' : 'moncash',
          ride_id,
          user_id,
          phone
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Erè nan kreyasyon peman an.');
      }

      referenceId = data.reference_id;
      transactionId = data.transaction_id;

      document.getElementById('kouri-pay-ref-code').textContent = referenceId;
      document.getElementById('kouri-pay-tx-code').textContent = transactionId;

      // 2. Set In-App Proxy URL to embed MonCash directly inside the app
      const proxyUrl = `/api/payment?action=proxy&url=${encodeURIComponent(data.url)}`;
      iframe.src = proxyUrl;

      // External link fallback
      document.getElementById('kouri-pay-btn-external').href = data.url;

      stepInit.style.display = 'none';
      stepReady.style.display = 'flex';
      if (window.lucide) window.lucide.createIcons();

      // 3. Automated In-App Verification Polling every 2.5s
      const checkVerification = async () => {
        try {
          const vRes = await fetch(`/api/payment/verify?reference_id=${encodeURIComponent(referenceId)}&ride_id=${ride_id || ''}`);
          const vData = await vRes.json();
          if (vData.paid) {
            if (activePollInterval) clearInterval(activePollInterval);
            iframe.src = 'about:blank';
            stepReady.style.display = 'none';
            stepSuccess.style.display = 'block';
            if (window.lucide) window.lucide.createIcons();

            document.getElementById('kouri-pay-btn-done').onclick = () => {
              modal.style.display = 'none';
              onSuccess({
                reference_id: referenceId,
                transaction_id: transactionId,
                method: isNatcash ? 'natcash' : 'moncash',
                amount
              });
            };
          }
        } catch (e) {
          console.warn('[KOURI Pay Polling Notice]', e);
        }
      };

      activePollInterval = setInterval(checkVerification, 2500);

      document.getElementById('kouri-pay-btn-check-now').onclick = async () => {
        document.getElementById('kouri-pay-status-msg').textContent = 'N ap verifye kounye a...';
        await checkVerification();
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
