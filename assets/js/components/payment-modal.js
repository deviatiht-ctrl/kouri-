/**
 * ======================================================================
 * KOURI + — In-App Payment Component (payment-modal.js)
 * Real-time PayPlop (MonCash & NatCash) checkout & automatic confirmation.
 * Stores dispute audit keys (reference_id, transaction_id) in-app.
 * ======================================================================
 */

(function() {
  let activePollInterval = null;

  function createModalHtml() {
    return `
      <div id="kouri-pay-modal" style="display:none; position:fixed; inset:0; z-index:9999; background:rgba(11, 15, 26, 0.65); backdrop-filter:blur(8px); align-items:center; justify-content:center; padding:16px;">
        <div class="card" style="max-width:440px; width:100%; padding:24px; box-shadow:var(--shadow-float); border-radius:var(--radius-xl); position:relative; background:#FFFFFF;">
          
          <!-- Close button -->
          <button type="button" id="kouri-pay-btn-close" style="position:absolute; top:16px; right:16px; background:none; border:none; cursor:pointer; color:var(--text-muted); padding:4px;" title="Fèmen">
            <i data-lucide="x" style="width:20px; height:20px;"></i>
          </button>

          <!-- Top Brand & Method Logo -->
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:16px;">
            <div id="kouri-pay-badge-logo" style="width:40px; height:40px; border-radius:50%; background:var(--surface-alt); display:flex; align-items:center; justify-content:center; font-weight:800; font-size:14px;">
              KP
            </div>
            <div>
              <h3 style="font-size:1.15rem; margin:0;" id="kouri-pay-title">Peman Sekirize KOURI +</h3>
              <div style="font-size:0.75rem; color:var(--text-muted);" id="kouri-pay-subtitle">MonCash & NatCash Gateway</div>
            </div>
          </div>

          <!-- Amount Banner -->
          <div style="background:var(--surface-alt); border-radius:var(--radius-lg); padding:16px; text-align:center; margin-bottom:18px;">
            <div style="font-size:0.8rem; text-transform:uppercase; letter-spacing:0.5px; color:var(--text-muted); margin-bottom:4px;">Montan pou Peye</div>
            <div style="font-size:2rem; font-weight:800; font-family:var(--font-heading); color:var(--ink);" id="kouri-pay-amount-label">0 HTG</div>
          </div>

          <!-- Step 1: Loading / Gateway Initialization -->
          <div id="kouri-pay-step-init" style="text-align:center; padding:20px 0;">
            <div class="spinner" style="width:36px; height:36px; border:3px solid var(--border); border-top-color:var(--accent); border-radius:50%; animation:spin 0.8s linear infinite; margin:0 auto 12px auto;"></div>
            <div style="font-size:0.9rem; font-weight:600;">Koneksyon ak pasrèl peman an...</div>
            <div style="font-size:0.8rem; color:var(--text-muted); margin-top:4px;">N ap jenere kòd tranzaksyon ou a.</div>
          </div>

          <!-- Step 2: Pay Ready (Redirect Button & Waiting Radar) -->
          <div id="kouri-pay-step-ready" style="display:none;">
            <!-- Dispute Details for Audit -->
            <div style="border:1px dashed var(--border); border-radius:var(--radius-md); padding:10px 12px; margin-bottom:16px; font-size:0.8rem; background:rgba(37,99,235,0.03);">
              <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                <span style="color:var(--text-muted);">Referans Tranzaksyon:</span>
                <code style="font-weight:700;" id="kouri-pay-ref-code">...</code>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <span style="color:var(--text-muted);">Idantifyan Pasrèl (ID):</span>
                <code style="font-weight:700;" id="kouri-pay-tx-code">...</code>
              </div>
            </div>

            <a id="kouri-pay-btn-checkout" href="#" target="_blank" class="btn btn-primary btn-block btn-lg" style="margin-bottom:12px; text-decoration:none; display:flex; align-items:center; justify-content:center; gap:8px;">
              <i data-lucide="external-link" style="width:18px; height:18px;"></i>
              <span id="kouri-pay-checkout-text">Ouvri Paj MonCash</span>
            </a>

            <!-- Live Polling Indicator -->
            <div style="display:flex; align-items:center; justify-content:center; gap:8px; padding:10px; background:var(--surface-alt); border-radius:var(--radius-md); margin-bottom:12px;">
              <div style="width:10px; height:10px; border-radius:50%; background:var(--accent); animation:pulse 1.4s infinite;"></div>
              <span style="font-size:0.8rem; font-weight:600; color:var(--text-muted);">N ap verifye peman an otomatikman...</span>
            </div>

            <button type="button" id="kouri-pay-btn-check-now" class="btn btn-outline btn-block btn-sm">
              <i data-lucide="refresh-cw" style="width:14px; height:14px;"></i>
              <span>Mwen Fin Peye (Verifye Kounye a)</span>
            </button>
          </div>

          <!-- Step 3: Success Confirmation -->
          <div id="kouri-pay-step-success" style="display:none; text-align:center; padding:16px 0;">
            <div style="width:60px; height:60px; border-radius:50%; background:var(--success-subtle); color:var(--success); display:flex; align-items:center; justify-content:center; margin:0 auto 16px auto;">
              <i data-lucide="check" style="width:32px; height:32px;"></i>
            </div>
            <h3 style="font-size:1.3rem; margin-bottom:4px; color:var(--success);">Peman Konfime!</h3>
            <p style="font-size:0.875rem; color:var(--text-muted); margin-bottom:16px;">
              Tranzaksyon an valide avèk siksè. Kòd referans ou anrejistre pou sekirite ou.
            </p>
            <button type="button" id="kouri-pay-btn-done" class="btn btn-primary btn-block btn-lg">
              Kontinye
            </button>
          </div>

          <!-- Step 4: Error State -->
          <div id="kouri-pay-step-error" style="display:none; text-align:center; padding:16px 0;">
            <div style="width:52px; height:52px; border-radius:50%; background:var(--danger-subtle); color:var(--danger); display:flex; align-items:center; justify-content:center; margin:0 auto 14px auto;">
              <i data-lucide="alert-triangle" style="width:26px; height:26px;"></i>
            </div>
            <h3 style="font-size:1.15rem; margin-bottom:6px; color:var(--danger);">Echèk Peman</h3>
            <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:16px;" id="kouri-pay-error-msg">
              Nou pa t ka verifye peman an. Tanpri reeseye oswa chwazi yon lòt mwayen.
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

    const isNatcash = method.toLowerCase().includes('nat');
    const methodName = isNatcash ? 'NatCash' : 'MonCash';
    const methodColor = isNatcash ? '#2563EB' : '#DC2626';

    document.getElementById('kouri-pay-title').textContent = `Peman ${methodName}`;
    document.getElementById('kouri-pay-subtitle').textContent = isNatcash ? 'Natcom NatCash Mobile Money' : 'Digicel MonCash Mobile Money';
    document.getElementById('kouri-pay-amount-label').textContent = `${Number(amount).toLocaleString()} HTG`;

    const badgeLogo = document.getElementById('kouri-pay-badge-logo');
    badgeLogo.textContent = isNatcash ? 'NC' : 'MC';
    badgeLogo.style.color = '#FFFFFF';
    badgeLogo.style.background = methodColor;

    // Reset steps
    stepInit.style.display = 'block';
    stepReady.style.display = 'none';
    stepSuccess.style.display = 'none';
    stepError.style.display = 'none';
    modal.style.display = 'flex';

    if (window.lucide) window.lucide.createIcons();

    let referenceId = null;
    let transactionId = null;

    if (activePollInterval) clearInterval(activePollInterval);

    // Close logic
    const closeModal = () => {
      if (activePollInterval) clearInterval(activePollInterval);
      modal.style.display = 'none';
      onCancel();
    };

    document.getElementById('kouri-pay-btn-close').onclick = closeModal;

    try {
      // 1. Call Backend Payment Serverless Route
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
        throw new Error(data.error || 'Erè nan ouvèti tranzaksyon an.');
      }

      referenceId = data.reference_id;
      transactionId = data.transaction_id;

      // Update UI with IDs
      document.getElementById('kouri-pay-ref-code').textContent = referenceId;
      document.getElementById('kouri-pay-tx-code').textContent = transactionId;
      
      const checkoutBtn = document.getElementById('kouri-pay-btn-checkout');
      checkoutBtn.href = data.url;
      checkoutBtn.style.background = methodColor;
      checkoutBtn.style.borderColor = methodColor;
      document.getElementById('kouri-pay-checkout-text').textContent = `Peye sou ${methodName}`;

      stepInit.style.display = 'none';
      stepReady.style.display = 'block';
      if (window.lucide) window.lucide.createIcons();

      // Function to check payment verification
      const checkVerification = async () => {
        try {
          const vRes = await fetch(`/api/payment/verify?reference_id=${encodeURIComponent(referenceId)}&ride_id=${ride_id || ''}`);
          const vData = await vRes.json();
          if (vData.paid) {
            if (activePollInterval) clearInterval(activePollInterval);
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
          console.warn('[KOURI Payment Polling Notice]', e);
        }
      };

      // Poll every 3 seconds
      activePollInterval = setInterval(checkVerification, 3000);

      // Manual Check Now button
      document.getElementById('kouri-pay-btn-check-now').onclick = async () => {
        const btn = document.getElementById('kouri-pay-btn-check-now');
        btn.disabled = true;
        btn.textContent = 'Verifikasyon ankou...';
        await checkVerification();
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="refresh-cw" style="width:14px; height:14px;"></i><span>Mwen Fin Peye (Verifye Kounye a)</span>`;
        if (window.lucide) window.lucide.createIcons();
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
