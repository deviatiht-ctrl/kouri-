/**
 * ======================================================================
 * KOURI — Logo Component (logo.js)
 * Renders logo from settings.logo_url with fallback to logo-placeholder.svg.
 * Handles dynamic branding updates (colors, logos, app name).
 * ======================================================================
 */

const DEFAULT_LOGO_URL = '/assets/img/logo-white-trimmed.png';
const DEFAULT_OFFICIAL_LOGO_URL = '/assets/img/logo-official-trimmed.png';
const DEFAULT_ICON_URL = '/assets/icons/apple-touch-icon.png';
const DEFAULT_CIRCLE_LOGO_URL = '/assets/icons/apple-touch-icon.png';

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
    const custom = this.cachedSettings && this.cachedSettings.logo_url;
    if (custom && !custom.includes('logo-circle.png') && !custom.includes('logo-placeholder')) {
      return custom;
    }
    return DEFAULT_LOGO_URL;
  }

  getIconUrl() {
    const custom = this.cachedSettings && this.cachedSettings.icon_url;
    if (custom && !custom.includes('logo-circle.png') && !custom.includes('icon-placeholder')) {
      return custom;
    }
    return DEFAULT_ICON_URL;
  }

  renderLogoHTML(options = {}) {
    const { variant = 'full', height = 36, className = '', linkToHome = true, theme = 'dark' } = options;
    const appName = (this.cachedSettings && this.cachedSettings.app_name) || 'KOURI +';

    let content = '';
    if (variant === 'icon' || variant === 'circle' || variant === 'round') {
      const iconUrl = this.getIconUrl();
      content = `<img src="${iconUrl}" alt="${appName}" class="kouri-logo-icon ${className}" style="height:${height}px; width:${height}px; border-radius:22%; object-fit:contain; background:#FFFFFF; border:1px solid rgba(255,255,255,0.18); box-shadow:0 2px 8px rgba(0,0,0,0.35); display:block;" onerror="this.onerror=null;this.src='/assets/img/logo-official-trimmed.png';">`;
    } else {
      const logoUrl = theme === 'light' ? DEFAULT_OFFICIAL_LOGO_URL : this.getLogoUrl();
      const imgHeight = Math.max(26, height);
      content = `<img src="${logoUrl}" alt="${appName}" class="kouri-logo-img ${className}" style="height:${imgHeight}px; width:auto; max-width:100%; object-fit:contain; display:block;" onerror="this.onerror=null;this.src='${DEFAULT_LOGO_URL}';">`;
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
      const theme = el.getAttribute('data-logo-theme') || 'dark';
      const link = el.getAttribute('data-logo-link') !== 'false';
      el.innerHTML = this.renderLogoHTML({ variant, height, linkToHome: link, theme });
    });
  }
}

window.logoManager = new LogoComponent();
window.renderLogo = (opts) => window.logoManager.renderLogoHTML(opts);

document.addEventListener('DOMContentLoaded', () => {
  window.logoManager.renderAll();
});
