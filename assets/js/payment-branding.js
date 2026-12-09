/**
 * ======================================================================
 * KOURI — Payment Branding & Custom Logos Manager
 * Supports admin upload for MonCash, NatCash, and KOURI Wallet logos.
 * Syncs seamlessly across Admin, Rider App, and Wallet.
 * ======================================================================
 */

(function() {
  const DEFAULT_LOGOS = {
    moncash: '/assets/img/moncash-logo.svg',
    natcash: '/assets/img/natcash-logo.svg',
    wallet: '/assets/img/logo-white-trimmed.png'
  };

  window.getPaymentLogos = function() {
    try {
      const saved = JSON.parse(localStorage.getItem('kouri_payment_logos') || '{}');
      return { ...DEFAULT_LOGOS, ...saved };
    } catch (e) {
      return DEFAULT_LOGOS;
    }
  };

  window.savePaymentLogos = async function(logos) {
    if (!logos || typeof logos !== 'object') return false;
    const current = window.getPaymentLogos();
    const merged = { ...current, ...logos };
    try {
      localStorage.setItem('kouri_payment_logos', JSON.stringify(merged));
    } catch (e) {
      console.warn('[KOURI Branding] Could not save to localStorage:', e);
    }

    // Also persist to Supabase app_settings
    if (window.db) {
      try {
        await window.db.from('app_settings').upsert({
          key: 'payment_logos',
          value: merged,
          updated_at: new Date().toISOString()
        }, { onConflict: 'key' });
      } catch (err) {
        console.warn('[KOURI Branding] Could not sync logos to Supabase:', err);
      }
    }

    window.applyPaymentLogosDOM();
    return true;
  };

  window.applyPaymentLogosDOM = function() {
    const logos = window.getPaymentLogos();

    // 1. MonCash logos
    document.querySelectorAll('.pay-logo-moncash, #pay-logo-moncash, [data-pay-logo="moncash"]').forEach(img => {
      if (img.tagName === 'IMG') img.src = logos.moncash || DEFAULT_LOGOS.moncash;
    });

    // 2. NatCash logos
    document.querySelectorAll('.pay-logo-natcash, #pay-logo-natcash, [data-pay-logo="natcash"]').forEach(img => {
      if (img.tagName === 'IMG') img.src = logos.natcash || DEFAULT_LOGOS.natcash;
    });

    // 3. Wallet / Bous logos
    document.querySelectorAll('.pay-logo-wallet, #pay-logo-wallet, [data-pay-logo="wallet"]').forEach(img => {
      if (img.tagName === 'IMG') img.src = logos.wallet || DEFAULT_LOGOS.wallet;
    });
  };

  // Sync on load
  document.addEventListener('DOMContentLoaded', async () => {
    window.applyPaymentLogosDOM();

    // Fetch latest remote logos from Supabase app_settings if available
    if (window.db) {
      try {
        const { data } = await window.db.from('app_settings').select('value').eq('key', 'payment_logos').maybeSingle();
        if (data && data.value) {
          localStorage.setItem('kouri_payment_logos', JSON.stringify(data.value));
          window.applyPaymentLogosDOM();
        }
      } catch (e) {}
    }
  });
})();
