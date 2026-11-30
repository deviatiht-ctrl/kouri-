/**
 * ======================================================================
 * KOURI — Shared Admin Navigation & Auth Gatekeeper (admin-nav.js)
 * Checks admin access on every page, provides collapsible sidebar,
 * mobile drawer toggle with backdrop overlay, branding logo,
 * language switcher (Français / Kreyòl / English), and header.
 * ======================================================================
 */

const ADMIN_PAGES = [
  { group: 'Operasyon', items: [
    { label: 'Tablodbò', href: '/pages/admin/dashboard.html', icon: 'layout-dashboard' },
    { label: 'Rapports Globaux', href: '/pages/admin/reports.html', icon: 'file-text' },
    { label: 'Kat an Dirèk', href: '/pages/admin/live-map.html', icon: 'map' },
    { label: 'Kous yo', href: '/pages/admin/rides.html', icon: 'navigation' },
    { label: 'Alèt SOS & Tikè', href: '/pages/admin/support.html', icon: 'alert-octagon' },
    { label: 'WhatsApp Gateway', href: '/pages/admin/whatsapp.html', icon: 'message-circle' }
  ]},
  { group: 'Itilizatè', items: [
    { label: 'Chofè yo', href: '/pages/admin/drivers.html', icon: 'car' },
    { label: 'Pasaje yo', href: '/pages/admin/riders.html', icon: 'users' },
    { label: 'Abònman', href: '/pages/admin/subscriptions.html', icon: 'calendar' }
  ]},
  { group: 'Finans & Règleman', items: [
    { label: 'Points de Vente (POS)', href: '/pages/admin/pos.html', icon: 'store' },
    { label: 'Validasyon Peman', href: '/pages/admin/payments.html', icon: 'credit-card' },
    { label: 'Konfigirasyon Pri', href: '/pages/admin/pricing.html', icon: 'calculator' },
    { label: 'Zòn & Pri Fiks', href: '/pages/admin/zones.html', icon: 'map-pin' },
    { label: 'Kòd Promo', href: '/pages/admin/promotions.html', icon: 'ticket' }
  ]},
  { group: 'Sistèm', items: [
    { label: 'Paramèt & Mak', href: '/pages/admin/settings.html', icon: 'settings' }
  ] }
];

class AdminNav {
  constructor() {
    this.currentUser = null;
    this.init();
  }

  async init() {
    // 1. Strict Auth Gatekeeper with local/demo fallback
    const authResult = await window.authService.requireAdmin();
    if (!authResult) return;

    this.currentUser = authResult.user;

    // Ensure language is set (default 'fr')
    if (window.i18n) {
      const curLang = window.i18n.getLang();
      document.documentElement.lang = curLang;
    }

    this.createDrawerOverlay();
    this.renderSidebar();
    this.renderHeader(this.currentUser);

    // Initial DOM translation
    if (window.i18n) {
      window.i18n.translateDOM();
    }

    if (window.lucide) window.lucide.createIcons();

    // Re-render when language changes
    window.addEventListener('kouri:language-changed', () => {
      this.renderSidebar();
      this.renderHeader(this.currentUser);
      if (window.i18n) window.i18n.translateDOM();
      if (window.lucide) window.lucide.createIcons();
    });
  }

  tr(text) {
    if (!window.i18n) return text;
    const lang = window.i18n.getLang();
    return window.i18n._translatePhrase(text, lang) || text;
  }

  createDrawerOverlay() {
    let overlay = document.getElementById('admin-drawer-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'admin-drawer-overlay';
      overlay.className = 'admin-drawer-overlay';
      document.body.appendChild(overlay);

      overlay.addEventListener('click', () => {
        this.closeDrawer();
      });
    }
  }

  openDrawer() {
    const sidebar = document.getElementById('admin-sidebar');
    const overlay = document.getElementById('admin-drawer-overlay');
    if (sidebar) sidebar.classList.add('drawer-open');
    if (overlay) overlay.classList.add('active');
  }

  closeDrawer() {
    const sidebar = document.getElementById('admin-sidebar');
    const overlay = document.getElementById('admin-drawer-overlay');
    if (sidebar) sidebar.classList.remove('drawer-open');
    if (overlay) overlay.classList.remove('active');
  }

  renderSidebar() {
    const sidebar = document.getElementById('admin-sidebar');
    if (!sidebar) return;

    const currentPath = window.location.pathname;

    let navHtml = '';
    ADMIN_PAGES.forEach(grp => {
      const groupTitle = this.tr(grp.group);
      navHtml += `<div class="admin-nav-group-title">${groupTitle}</div>`;
      grp.items.forEach(item => {
        const isActive = currentPath.includes(item.href);
        const itemLabel = this.tr(item.label);
        navHtml += `
          <a href="${item.href}" class="admin-nav-item ${isActive ? 'active' : ''}">
            <i data-lucide="${item.icon}"></i>
            <span>${itemLabel}</span>
          </a>
        `;
      });
    });

    const riderAppText = this.tr('Wè Aplikasyon Pasaje');

    sidebar.innerHTML = `
      <div class="admin-sidebar-header">
        <div data-kouri-logo data-logo-height="30">
          <img src="/assets/img/logo-placeholder.svg" alt="KOURI" style="height:30px;">
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-close-drawer" aria-label="Fermer le menu">
          <i data-lucide="x"></i>
        </button>
      </div>

      <nav class="admin-sidebar-nav">
        ${navHtml}
      </nav>

      <div class="admin-sidebar-footer">
        <a href="/pages/rider/home.html" class="btn btn-outline btn-block btn-sm">
          <i data-lucide="external-link"></i> <span>${riderAppText}</span>
        </a>
      </div>
    `;

    // Drawer close button
    sidebar.querySelector('#btn-close-drawer')?.addEventListener('click', () => {
      this.closeDrawer();
    });

    // Auto-close drawer on link click when on mobile
    sidebar.querySelectorAll('.admin-nav-item').forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 900) {
          this.closeDrawer();
        }
      });
    });
  }

  renderHeader(user) {
    const header = document.getElementById('admin-header');
    if (!header) return;

    const rawTitle = document.querySelector('meta[name="admin-page-title"]')?.content || 'Administrasyon KOURI';
    const pageTitle = this.tr(rawTitle);
    const syncStatusText = this.tr('Sistèm An Liy');
    const logOutText = this.tr('Dekonekte');

    const currentLang = window.i18n ? window.i18n.getLang() : 'fr';

    header.innerHTML = `
      <div class="admin-header-left">
        <button type="button" class="btn btn-outline btn-sm admin-menu-toggle" id="btn-toggle-drawer" aria-label="Menu">
          <i data-lucide="menu"></i>
        </button>
        <h1 class="admin-header-title">${pageTitle}</h1>
      </div>

      <div class="admin-header-actions">
        <!-- Language Switcher: Français (defaut), Kreyòl, English -->
        <div class="admin-lang-picker">
          <i data-lucide="globe" class="admin-lang-icon"></i>
          <select id="admin-lang-select" class="admin-lang-select" aria-label="Changer de langue">
            <option value="fr" ${currentLang === 'fr' ? 'selected' : ''}>FR - Français</option>
            <option value="ht" ${currentLang === 'ht' ? 'selected' : ''}>HT - Kreyòl</option>
            <option value="en" ${currentLang === 'en' ? 'selected' : ''}>EN - English</option>
          </select>
        </div>

        <!-- Live Sync status badge -->
        <span class="badge badge-success admin-sync-badge" id="admin-sync-indicator">
          <i data-lucide="wifi"></i> <span class="sync-text">${syncStatusText}</span>
        </span>

        <!-- Admin user and sign out -->
        <div class="admin-user-pill">
          <span class="admin-user-email" title="${user.email}">${user.email}</span>
          <button type="button" class="btn btn-ghost btn-sm btn-icon" id="btn-admin-logout" title="${logOutText}">
            <i data-lucide="log-out"></i>
          </button>
        </div>
      </div>
    `;

    // Bind Language Switcher
    const langSelect = header.querySelector('#admin-lang-select');
    langSelect?.addEventListener('change', (e) => {
      const chosen = e.target.value;
      if (window.i18n) {
        window.i18n.setLang(chosen);
      }
    });

    // Bind Logout
    header.querySelector('#btn-admin-logout')?.addEventListener('click', () => {
      if (window.authService) window.authService.signOut();
    });

    // Drawer toggle on mobile
    const btnToggle = header.querySelector('#btn-toggle-drawer');
    btnToggle?.addEventListener('click', () => {
      this.openDrawer();
    });

    this.updateResponsiveVisibility();
  }

  updateResponsiveVisibility() {
    const btnToggle = document.getElementById('btn-toggle-drawer');
    const btnClose = document.getElementById('btn-close-drawer');
    const isMobile = window.innerWidth <= 900;

    if (btnToggle) btnToggle.style.display = isMobile ? 'inline-flex' : 'none';
    if (btnClose) btnClose.style.display = isMobile ? 'inline-flex' : 'none';

    if (!isMobile) {
      this.closeDrawer();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.adminNav = new AdminNav();
  window.addEventListener('resize', () => {
    window.adminNav?.updateResponsiveVisibility();
  });
});
