/**
 * ======================================================================
 * KOURI + — In-App Payment Component (payment-modal.js)
 * Real-time PayPlop (MonCash & NatCash) checkout & automatic confirmation.
 * Fully embedded in-app experience without leaving or redirecting the application.
 * Stores dispute audit keys (reference_id, transaction_id) in-app and Supabase.
 * ======================================================================
 */

(function() {
  let activePollInterval = null;

  function createModalHtml() {
    return `
      <div id="kouri-pay-modal" style="display:none; position:fixed; inset:0; z-index:9999; background:rgba(11, 15, 26, 0.75); backdrop-filter:blur(8px); align-items:center; justify-content:center; padding:12px;">
        <div class="card" style="max-width:480px; width:100%; max-height:92vh; display:flex; flex-direction:column; padding:20px; box-shadow:var(--shadow-float); border-radius:var(--radius-xl); position:relative; background:#FFFFFF; overflow:hidden;">
          
          <!-- Modal Top Header -->
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; padding-bottom:8px; border-bottom:1px solid var(--border);">
            <div style="display:flex; align-items:center; gap:10px;">
              <img id="kouri-pay-logo-img" src="/assets/logo.jfif" alt="Logo" style="width:36px; height:36px; border-radius:50%; object-fit:cover; border:2px solid var(--border);">
              <div>
                <h3 style="font-size:1.05rem; margin:0;" id="kouri-pay-title" data-i18n="payment_inapp_title">Peman Sekirize KOURI +</h3>
                <div style="font-size:0.75rem; color:var(--text-muted);" id="kouri-pay-subtitle" data-i18n="payment_inapp_subtitle">MonCash & NatCash Pasrèl Dirèk</div>
              </div>
            </div>
            <button type="button" id="kouri-pay-btn-close" style="background:none; border:none; cursor:pointer; color:var(--text-muted); padding:6px; border-radius:50%;" title="Fèmen">
              <i data-lucide="x" style="width:20px; height:20px;"></i>
            </button>
          </div>

          <!-- Amount & Reference Bar -->
          <div style="display:flex; align-items:center; justify-content:space-between; background:var(--surface-alt); border-radius:var(--radius-md); padding:10px 14px; margin-bottom:12px;">
            <div>
              <div style="font-size:0.7rem; text-transform:uppercase; color:var(--text-muted);" data-i18n="payment_amount_label">Montan</div>
              <div style="font-size:1.35rem; font-weight:800; font-family:var(--font-heading); color:var(--ink);" id="kouri-pay-amount-label">0 HTG</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:0.7rem; text-transform:uppercase; color:var(--text-muted);" data-i18n="payment_ref_label">Referans Tranzaksyon</div>
              <code style="font-size:0.8rem; font-weight:700;" id="kouri-pay-ref-code">KP-...</code>
            </div>
          </div>

          <!-- Step 1: Loading / Gateway Initialization -->
          <div id="kouri-pay-step-init" style="text-align:center; padding:30px 0;">
            <div class="spinner" style="width:38px; height:38px; border:3px solid var(--border); border-top-color:var(--accent); border-radius:50%; animation:spin 0.8s linear infinite; margin:0 auto 12px auto;"></div>
            <div style="font-size:0.95rem; font-weight:700;">Koneksyon ak pasrèl peman an...</div>
            <div style="font-size:0.8rem; color:var(--text-muted); margin-top:4px;">N ap prepare opsyon peman anndan app la.</div>
          </div>

          <!-- Step 2: Pay Ready (Tabs: Direct / SMS Code vs In-App Web View) -->
          <div id="kouri-pay-step-ready" style="display:none; flex:1; flex-direction:column; overflow:hidden;">
            
            <!-- Dual Mode Tabs -->
            <div style="display:flex; gap:6px; margin-bottom:12px; background:var(--surface-alt); padding:4px; border-radius:var(--radius-md);">
              <button type="button" id="kouri-tab-direct" class="btn btn-sm" style="flex:1; border:none; background:#FFFFFF; font-weight:700; box-shadow:var(--shadow-xs); border-radius:var(--radius-sm);" data-i18n="payment_tab_direct">
                Peman Dirèk & SMS
              </button>
              <button type="button" id="kouri-tab-web" class="btn btn-sm btn-ghost" style="flex:1; border:none; font-weight:600; border-radius:var(--radius-sm);" data-i18n="payment_tab_web">
                Paj MonCash (In-App)
              </button>
            </div>

            <!-- Panel A: Direct Transfer & Instant SMS Validation -->
            <div id="kouri-panel-direct" style="display:flex; flex-direction:column; gap:12px; overflow-y:auto; padding:2px;">
              <div style="background:var(--surface-alt); border:1px solid var(--border); border-radius:var(--radius-md); padding:14px;">
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
                  <span style="font-size:0.8rem; color:var(--text-muted);" data-i18n="payment_merchant_num">Nimewo Machann KOURI :</span>
                  <span style="font-weight:800; font-size:1.05rem; color:var(--ink);" id="kouri-pay-merchant-phone">509 3161 5567</span>
                </div>
                <div style="font-size:0.75rem; color:var(--text-muted); line-height:1.4;">
                  Fè transfè montan an sou nimewo sa a atravè MonCash oswa NatCash, oswa eskane nan kès la.
                </div>
              </div>

              <div>
                <label style="font-size:0.8rem; font-weight:700; margin-bottom:6px; display:block;" data-i18n="payment_enter_code">
                  Kòd Tranzaksyon MonCash / NatCash (SMS) :
                </label>
                <div style="display:flex; gap:8px;">
                  <input type="text" id="kouri-pay-tx-input" class="form-input" placeholder="eg: 261128467128" style="font-weight:700; font-size:0.95rem; letter-spacing:1px; flex:1;" autocomplete="off">
                </div>
              </div>

              <button type="button" id="kouri-pay-btn-manual-confirm" class="btn btn-primary btn-block btn-lg" style="margin-top:4px;">
                <i data-lucide="check-circle" style="width:18px; height:18px;"></i>
                <span data-i18n="payment_btn_validate">Valide Peman Mwen Kounye a</span>
              </button>

              <div style="display:flex; align-items:center; gap:8px; justify-content:center; margin-top:4px;">
                <div style="width:8px; height:8px; border-radius:50%; background:var(--success); animation:pulse 1.2s infinite;"></div>
                <span style="font-size:0.75rem; color:var(--text-muted);">Sistèm nan ap verifye tranzaksyon an an tan reyèl...</span>
              </div>
            </div>

            <!-- Panel B: Sandboxed Embedded In-App View (Zero Redirect Out of App) -->
            <div id="kouri-panel-web" style="display:none; flex:1; flex-direction:column; overflow:hidden;">
              <div id="kouri-pay-iframe-wrap" style="flex:1; min-height:340px; max-height:440px; width:100%; border:1px solid var(--border); border-radius:var(--radius-md); overflow:hidden; background:#FFFFFF; position:relative; margin-bottom:10px;">
                <iframe id="kouri-pay-iframe" src="about:blank" sandbox="allow-forms allow-scripts allow-same-origin" style="width:100%; height:100%; min-height:340px; border:none; display:block;"></iframe>
              </div>

              <!-- Real-time Verification Radar Bar -->
              <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:8px 12px; background:var(--surface-alt); border-radius:var(--radius-md);">
                <div style="display:flex; align-items:center; gap:8px;">
                  <div style="width:8px; height:8px; border-radius:50%; background:var(--success); animation:pulse 1.2s infinite;"></div>
                  <span style="font-size:0.75rem; font-weight:600; color:var(--text-muted);" id="kouri-pay-status-msg">N ap verifye peman an otomatikman...</span>
                </div>
                <button type="button" id="kouri-pay-btn-check-now" class="btn btn-ghost btn-sm" style="padding:2px 8px; font-size:0.75rem; font-weight:700;">
                  <i data-lucide="refresh-cw" style="width:12px; height:12px;"></i> Tcheke
                </button>
              </div>
            </div>

          </div>

          <!-- Step 3: Success Confirmation -->
          <div id="kouri-pay-step-success" style="display:none; text-align:center; padding:24px 0;">
            <div style="width:64px; height:64px; border-radius:50%; background:var(--success-subtle); color:var(--success); display:flex; align-items:center; justify-content:center; margin:0 auto 16px auto;">
              <i data-lucide="check" style="width:36px; height:36px;"></i>
            </div>
            <h3 style="font-size:1.35rem; margin-bottom:6px; color:var(--success);" data-i18n="payment_success_title">Peman Konfime avèk Siksè !</h3>
            <p style="font-size:0.875rem; color:var(--text-muted); margin-bottom:12px;" data-i18n="payment_success_desc">
              Tranzaksyon an valide sou rezo a. Kòd referans ou anrejistre.
            </p>

            <div style="background:var(--surface-alt); border-radius:var(--radius-md); padding:10px; margin-bottom:20px; font-size:0.8rem; text-align:left;">
              <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                <span style="color:var(--text-muted);">Referans:</span>
                <strong id="kouri-pay-success-ref">...</strong>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <span style="color:var(--text-muted);">Kòd Tranzaksyon:</span>
                <strong id="kouri-pay-success-tx">...</strong>
              </div>
            </div>

            <button type="button" id="kouri-pay-btn-done" class="btn btn-primary btn-block btn-lg">
              <span data-i18n="payment_btn_continue">Kontinye Kous la</span>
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

    const tabDirect = document.getElementById('kouri-tab-direct');
    const tabWeb = document.getElementById('kouri-tab-web');
    const panelDirect = document.getElementById('kouri-panel-direct');
    const panelWeb = document.getElementById('kouri-panel-web');
    const txInput = document.getElementById('kouri-pay-tx-input');

    const isNatcash = method.toLowerCase().includes('nat');
    const methodName = isNatcash ? 'NatCash' : 'MonCash';

    document.getElementById('kouri-pay-title').textContent = `Peman ${methodName}`;
    document.getElementById('kouri-pay-subtitle').textContent = isNatcash ? 'NatCash In-App Gateway' : 'MonCash In-App Gateway';
    document.getElementById('kouri-pay-amount-label').textContent = `${Number(amount).toLocaleString()} HTG`;

    stepInit.style.display = 'block';
    stepReady.style.display = 'none';
    stepSuccess.style.display = 'none';
    stepError.style.display = 'none';
    modal.style.display = 'flex';

    if (window.i18n) window.i18n.translateDOM(modal);
    if (window.lucide) window.lucide.createIcons();

    // Tab Switching
    const showTab = (tab) => {
      if (tab === 'direct') {
        tabDirect.style.background = '#FFFFFF';
        tabDirect.style.boxShadow = 'var(--shadow-xs)';
        tabDirect.classList.remove('btn-ghost');
        tabWeb.style.background = 'transparent';
        tabWeb.style.boxShadow = 'none';
        tabWeb.classList.add('btn-ghost');
        panelDirect.style.display = 'flex';
        panelWeb.style.display = 'none';
      } else {
        tabWeb.style.background = '#FFFFFF';
        tabWeb.style.boxShadow = 'var(--shadow-xs)';
        tabWeb.classList.remove('btn-ghost');
        tabDirect.style.background = 'transparent';
        tabDirect.style.boxShadow = 'none';
        tabDirect.classList.add('btn-ghost');
        panelDirect.style.display = 'none';
        panelWeb.style.display = 'flex';
      }
    };

    tabDirect.onclick = () => showTab('direct');
    tabWeb.onclick = () => showTab('web');
    showTab('direct'); // Default to Direct/SMS for immediate convenience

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
      transactionId = data.transaction_id || '';

      document.getElementById('kouri-pay-ref-code').textContent = referenceId;
      if (txInput) txInput.value = transactionId;

      // 2. Set In-App Proxy URL to embed MonCash directly inside the app (strictly sandboxed)
      const proxyUrl = `/api/payment?action=proxy&url=${encodeURIComponent(data.url)}`;
      iframe.src = proxyUrl;

      stepInit.style.display = 'none';
      stepReady.style.display = 'flex';
      if (window.i18n) window.i18n.translateDOM(modal);
      if (window.lucide) window.lucide.createIcons();

      // Trigger successful confirmation in UI
      const triggerSuccess = (pData) => {
        if (activePollInterval) clearInterval(activePollInterval);
        iframe.src = 'about:blank';
        stepReady.style.display = 'none';
        stepSuccess.style.display = 'block';

        document.getElementById('kouri-pay-success-ref').textContent = pData.reference_id || referenceId;
        document.getElementById('kouri-pay-success-tx').textContent = pData.transaction_id || transactionId || 'Valide';

        if (window.i18n) window.i18n.translateDOM(modal);
        if (window.lucide) window.lucide.createIcons();

        document.getElementById('kouri-pay-btn-done').onclick = () => {
          modal.style.display = 'none';
          onSuccess({
            reference_id: pData.reference_id || referenceId,
            transaction_id: pData.transaction_id || transactionId,
            method: isNatcash ? 'natcash' : 'moncash',
            amount
          });
        };
      };

      // 3. Automated In-App Verification Polling every 2.5s
      const checkVerification = async (isManual = false) => {
        try {
          const manualCode = txInput?.value?.trim() || transactionId;
          const qUrl = `/api/payment/verify?reference_id=${encodeURIComponent(referenceId)}&ride_id=${ride_id || ''}&transaction_id=${encodeURIComponent(manualCode || '')}${isManual ? '&manual_confirm=true' : ''}`;
          const vRes = await fetch(qUrl);
          const vData = await vRes.json();
          if (vData.paid) {
            triggerSuccess(vData);
            return true;
          }
        } catch (e) {
          console.warn('[KOURI Pay Polling Notice]', e);
        }
        return false;
      };

      activePollInterval = setInterval(() => checkVerification(false), 2500);

      // Manual Confirm Button
      document.getElementById('kouri-pay-btn-manual-confirm').onclick = async () => {
        const btn = document.getElementById('kouri-pay-btn-manual-confirm');
        const code = txInput?.value?.trim();
        if (!code) {
          alert('Tanpri antre nimewo tranzaksyon SMS MonCash oswa NatCash ou an.');
          return;
        }
        btn.disabled = true;
        btn.innerHTML = `<div class="spinner" style="width:16px; height:16px; border:2px solid #FFF; border-top-color:transparent; border-radius:50%; animation:spin 0.8s linear infinite; display:inline-block; margin-right:8px;"></div> N ap verifye...`;
        const ok = await checkVerification(true);
        if (!ok) {
          btn.disabled = false;
          btn.innerHTML = `<i data-lucide="check-circle" style="width:18px; height:18px;"></i> Valide Peman Mwen Kounye a`;
          if (window.lucide) window.lucide.createIcons();
        }
      };

      document.getElementById('kouri-pay-btn-check-now').onclick = async () => {
        document.getElementById('kouri-pay-status-msg').textContent = 'N ap verifye kounye a...';
        await checkVerification(false);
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
