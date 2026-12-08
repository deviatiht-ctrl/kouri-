/**
 * ======================================================================
 * KOURI — Logo Component (logo.js)
 * Renders logo from settings.logo_url with fallback to logo-placeholder.svg.
 * Handles dynamic branding updates (colors, logos, app name).
 * ======================================================================
 */

const DEFAULT_LOGO_URL = '/assets/logo-circle.png';
const DEFAULT_ICON_URL = '/assets/logo-circle.png';
const DEFAULT_CIRCLE_LOGO_URL = '/assets/logo-circle.png';

class LogoComponent {
  constructor() {
    this.cachedSettings = null;
    this.init();
  }

  async init() {
    // 1. Check local cache first for instant render
    const cached = localStorage.getItem('kouri_branding_settings');
    if (cached) {
      try {
        this.cachedSettings = JSON.parse(cached);
        this.applyBranding(this.cachedSettings);
      } catch (e) {
        console.warn('Failed parsing cached branding', e);
      }
    }

    // 2. Fetch fresh settings from Supabase if online
    if (window.db) {
      try {
        const { data, error } = await window.db
          .from('app_settings')
          .select('value')
          .eq('key', 'branding')
          .single();

        if (data && data.value) {
          this.cachedSettings = data.value;
          localStorage.setItem('kouri_branding_settings', JSON.stringify(data.value));
          this.applyBranding(data.value);
        }
      } catch (err) {
        // Silent fallback to default/cached settings
      }
    }

    // 3. Render all logo elements in document
    this.renderAll();
  }

  applyBranding(settings) {
    if (!settings) return;

    // Never override --ink with dark colors on the black theme;
    // only apply non-legacy accent/primary overrides.
    const isLegacyPrimary = !settings.primary_color || settings.primary_color.toUpperCase() === '#0B0F1A';
    const isLegacyAccent = !settings.accent_color || settings.accent_color.toUpperCase() === '#2563EB';

    if (!isLegacyPrimary) {
      document.documentElement.style.setProperty('--primary', settings.primary_color);
    }
    if (!isLegacyAccent) {
      document.documentElement.style.setProperty('--accent', settings.accent_color);
    }

    // Update document title if app_name exists
    if (settings.app_name) {
      window.KOURI_APP_NAME = settings.app_name;
    }

    // Update favicon
    if (settings.favicon_url) {
      const fav = document.querySelector("link[rel*='icon']");
      if (fav) fav.href = settings.favicon_url;
    }
  }

  getLogoUrl() {
    return (this.cachedSettings && this.cachedSettings.logo_url) || DEFAULT_LOGO_URL;
  }

  getIconUrl() {
    return (this.cachedSettings && this.cachedSettings.icon_url) || DEFAULT_ICON_URL;
  }

  renderLogoHTML(options = {}) {
    const { variant = 'full', height = 36, className = '', linkToHome = true } = options;
    const url = (variant === 'icon' || variant === 'circle' || variant === 'round') ? this.getIconUrl() : this.getLogoUrl();
    const appName = (this.cachedSettings && this.cachedSettings.app_name) || 'KOURI +';

    // Round circular styling with clean inner breathing room
    const pad = Math.max(2, Math.round(height * 0.08));
    const roundImgTag = `<span class="kouri-logo-circle ${className}" style="height:${height}px; width:${height}px; min-width:${height}px; border-radius:50%; background:#FFFFFF; display:inline-flex; align-items:center; justify-content:center; overflow:hidden; padding:${pad}px; border:1.5px solid rgba(11,15,26,0.1); box-shadow:0 1px 3px rgba(0,0,0,0.08); vertical-align:middle; box-sizing:border-box;"><img src="${url}" alt="${appName}" class="kouri-logo-img" style="width:100%; height:100%; object-fit:contain; display:block;" onerror="this.onerror=null;this.src='/assets/logo.jfif';"></span>`;

    let content = '';
    if (variant === 'icon' || variant === 'circle' || variant === 'round') {
      content = roundImgTag;
    } else {
      // Full lockup: Round circle emblem + bold 'KOURI' wordmark + '+' badge
      content = `
        <div style="display:inline-flex; align-items:center; gap:8px; white-space:nowrap;">
          ${roundImgTag}
          <span style="font-family:'Plus Jakarta Sans','Inter',sans-serif; font-size:${Math.max(16, height * 0.55)}px; font-weight:800; letter-spacing:-0.5px; color:var(--text-main, #FFFFFF); line-height:1; display:inline-flex; align-items:center; white-space:nowrap;">
            KOURI <span style="display:inline-flex; align-items:center; justify-content:center; background:var(--primary, #FC5D00); color:#FFFFFF; width:${Math.max(16, height * 0.48)}px; height:${Math.max(16, height * 0.48)}px; border-radius:6px; font-size:${Math.max(11, height * 0.35)}px; font-weight:900; vertical-align:middle; margin-left:4px; flex-shrink:0; box-shadow:0 2px 8px rgba(252,93,0,0.45);">+</span>
          </span>
        </div>
      `;
    }

    if (linkToHome) {
      return `<a href="/" class="kouri-logo-link" style="display:inline-flex; align-items:center; text-decoration:none;">${content}</a>`;
    }
    return content;
  }

  renderAll(container = document) {
    const logoContainers = container.querySelectorAll('[data-kouri-logo]');
    logoContainers.forEach(el => {
      const variant = el.getAttribute('data-logo-variant') || 'full';
      const height = parseInt(el.getAttribute('data-logo-height') || '36', 10);
      const link = el.getAttribute('data-logo-link') !== 'false';
      el.innerHTML = this.renderLogoHTML({ variant, height, linkToHome: link });
    });
  }
}

window.logoManager = new LogoComponent();
window.renderLogo = (opts) => window.logoManager.renderLogoHTML(opts);

document.addEventListener('DOMContentLoaded', () => {
  window.logoManager.renderAll();
});
