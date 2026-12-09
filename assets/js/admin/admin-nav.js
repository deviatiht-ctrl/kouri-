/**
 * ======================================================================
 * KOURI + — Shared Admin Navigation & Strict Role-Based Access (admin-nav.js)
 * Supports roles: admin, comptable, manager (read-only), gestionnaire_afflux, controleur
 * Clean French navigation & read-only enforcement for managers.
 * ======================================================================
 */

const ADMIN_PAGES = [
  { group: 'Opérations', items: [
    { label: 'Tableau de bord', href: '/pages/admin/dashboard.html', icon: 'layout-dashboard' },
    { label: 'Comptabilité & Finance', href: '/pages/admin/accounting.html', icon: 'landmark' },
    { label: 'Rapports Globaux', href: '/pages/admin/reports.html', icon: 'file-text' },
    { label: 'Carte en Direct', href: '/pages/admin/live-map.html', icon: 'map' },
    { label: 'Courses', href: '/pages/admin/rides.html', icon: 'navigation' },
    { label: 'Assurance Trajets', href: '/pages/admin/insurance.html', icon: 'shield-plus' },
    { label: 'Plaintes, Appels & Avis', href: '/pages/admin/support.html', icon: 'headset' },
    { label: 'WhatsApp Gateway', href: '/pages/admin/whatsapp.html', icon: 'message-circle' }
  ]},
  { group: 'Utilisateurs & Équipe', items: [
    { label: 'Chauffeurs', href: '/pages/admin/drivers.html', icon: 'car' },
    { label: 'Passagers', href: '/pages/admin/riders.html', icon: 'users' },
    { label: 'Abonnements & Packs', href: '/pages/admin/subscriptions.html', icon: 'calendar' },
    { label: 'Employés & Rôles', href: '/pages/admin/staff.html', icon: 'user-cog' }
  ]},
  { group: 'Finances & Tarification', items: [
    { label: 'Points de Vente (POS)', href: '/pages/admin/pos.html', icon: 'store' },
    { label: 'Validation Paiements', href: '/pages/admin/payments.html', icon: 'credit-card' },
    { label: 'Tarifs & Affluence', href: '/pages/admin/pricing.html', icon: 'calculator' },
    { label: 'Zones & Tarifs Fixes', href: '/pages/admin/zones.html', icon: 'map-pin' },
    { label: 'Codes Promo', href: '/pages/admin/promotions.html', icon: 'ticket' }
  ]},
  { group: 'Système', items: [
    { label: 'Paramètres & Marque', href: '/pages/admin/settings.html', icon: 'settings' }
  ]}
];

const ROLE_ALLOWED_PATHS = {
  admin: null, // All pages allowed
  manager: null, // All pages allowed in strict READ-ONLY mode
  comptable: ['/pages/admin/accounting.html'],
  responsable_plaintes: ['/pages/admin/support.html'],
  gestionnaire_afflux: [
    '/pages/admin/pricing.html',
    '/pages/admin/zones.html',
    '/pages/admin/live-map.html'
  ],
  controleur: [
    '/pages/admin/drivers.html',
    '/pages/admin/rides.html',
    '/pages/admin/live-map.html',
    '/pages/admin/support.html',
    '/pages/admin/insurance.html'
  ]
};

const ROLE_LABELS_FR = {
  admin: 'Super Admin',
  comptable: 'Comptable',
  manager: 'Manager (Lecture seule)',
  responsable_plaintes: 'Responsable Plaintes & Appels',
  gestionnaire_afflux: "Gestionnaire d'Afflux",
  controleur: 'Contrôleur'
};

class AdminNav {
  constructor() {
    this.currentUser = null;
    this.staffRole = 'admin';
    this.init();
  }

  canAccessPath(role, path) {
    const allowed = ROLE_ALLOWED_PATHS[role];
    if (!allowed) return true; // admin & manager
    const clean = (path || '').toLowerCase();
    return allowed.some(p => clean.includes(p));
  }

  getDefaultHome(role) {
    if (role === 'comptable') return '/pages/admin/accounting.html';
    if (role === 'responsable_plaintes') return '/pages/admin/support.html';
    if (role === 'gestionnaire_afflux') return '/pages/admin/pricing.html';
    if (role === 'controleur') return '/pages/admin/drivers.html';
    return '/pages/admin/dashboard.html';
  }

  async init() {
    const authResult = await window.authService.requireAdmin();
    if (!authResult) return;

    this.currentUser = authResult.user;
    this.staffRole = authResult.staffRole || authResult.profile?.staff_role || authResult.profile?.role || 'admin';

    // Strict RBAC Page Guard
    const currentPath = window.location.pathname.toLowerCase();
    if (!this.canAccessPath(this.staffRole, currentPath)) {
      window.location.href = this.getDefaultHome(this.staffRole);
      return;
    }

    if (window.i18n) {
      document.documentElement.lang = window.i18n.getLang() || 'fr';
    }

    this.createDrawerOverlay();
    this.renderSidebar();
    this.renderHeader(this.currentUser);

    this.ready = true;
    window.dispatchEvent(new CustomEvent('kouri:admin-nav-ready', {
      detail: { staffRole: this.staffRole, user: this.currentUser }
    }));

    if (this.staffRole === 'manager') {
      this.enforceReadOnlyManager();
    }
    if (this.staffRole === 'responsable_plaintes') {
      const accessNotice = document.getElementById('support-access-notice');
      if (accessNotice) accessNotice.style.display = 'flex';
    }

    if (window.lucide) window.lucide.createIcons();

    window.addEventListener('kouri:language-changed', () => {
      this.renderSidebar();
      this.renderHeader(this.currentUser);
      if (window.lucide) window.lucide.createIcons();
    });
  }

  enforceReadOnlyManager() {
    const bodyEl = document.querySelector('.admin-body');
    if (!bodyEl) return;

    // Insert non-intrusive Read-Only Banner
    if (!document.getElementById('manager-readonly-banner')) {
      const banner = document.createElement('div');
      banner.id = 'manager-readonly-banner';
      banner.style.cssText = 'padding:10px 16px; border-radius:12px; background:rgba(37,99,235,0.08); border:1px solid rgba(37,99,235,0.28); color:#1E40AF; font-size:0.84rem; font-weight:700; margin-bottom:18px; display:flex; align-items:center; gap:8px;';
      banner.innerHTML = `<i data-lucide="eye" style="width:16px; height:16px;"></i> <span>Mode Manager (Lecture Seule) — Vous pouvez consulter toutes les données et exporter les rapports, sans pouvoir modifier les configurations.</span>`;
      bodyEl.prepend(banner);
    }

    const isReadButton = (btn) => {
      const txt = (btn.textContent || '').toLowerCase();
      const id = (btn.id || '').toLowerCase();
      return (
        id.includes('filter') ||
        id.includes('refresh') ||
        id.includes('export') ||
        id.includes('tab') ||
        id.includes('close') ||
        txt.includes('actualiser') ||
        txt.includes('exporter') ||
        txt.includes('tous') ||
        txt.includes('dossier') ||
        txt.includes('fermer') ||
        txt.includes('annuler')
      );
    };

    const disableMutationButtons = () => {
      bodyEl.querySelectorAll('button, input[type="submit"]').forEach((btn) => {
        if (!isReadButton(btn)) {
          btn.disabled = true;
          btn.style.opacity = '0.55';
          btn.style.cursor = 'not-allowed';
          btn.title = 'Lecture seule (Mode Manager)';
        }
      });
    };

    disableMutationButtons();
    setTimeout(disableMutationButtons, 500);
    setTimeout(disableMutationButtons, 1400);
    const observer = new MutationObserver(() => disableMutationButtons());
    observer.observe(bodyEl, { childList: true, subtree: true });

    // Intercept form submissions inside admin-body
    bodyEl.addEventListener('submit', (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (window.showToast) {
        window.showToast('warning', 'Lecture seule', 'Le rôle Manager ne permet pas de modifier les données.');
      }
    }, true);

    // Block mutation button clicks while permitting filters, tabs, refreshes, exports & navigation
    bodyEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (!isReadButton(btn)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (window.showToast) {
          window.showToast('warning', 'Lecture seule', 'Action désactivée en mode Manager (consultation uniquement).');
        }
      }
    }, true);
  }

  tr(text) {
    return text;
  }

  createDrawerOverlay() {
    let overlay = document.getElementById('admin-drawer-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'admin-drawer-overlay';
      overlay.className = 'admin-drawer-overlay';
      document.body.appendChild(overlay);
      overlay.addEventListener('click', () => this.closeDrawer());
    }
  }

  openDrawer() {
    document.getElementById('admin-sidebar')?.classList.add('drawer-open');
    document.getElementById('admin-drawer-overlay')?.classList.add('active');
  }

  closeDrawer() {
    document.getElementById('admin-sidebar')?.classList.remove('drawer-open');
    document.getElementById('admin-drawer-overlay')?.classList.remove('active');
  }

  renderSidebar() {
    const sidebar = document.getElementById('admin-sidebar');
    if (!sidebar) return;

    const currentPath = window.location.pathname;
    let navHtml = '';

    ADMIN_PAGES.forEach(grp => {
      const visibleItems = grp.items.filter(item => this.canAccessPath(this.staffRole, item.href));
      if (visibleItems.length === 0) return;

      navHtml += `<div class="admin-nav-group-title">${grp.group}</div>`;
      visibleItems.forEach(item => {
        const isActive = currentPath.includes(item.href);
        navHtml += `
          <a href="${item.href}" class="admin-nav-item ${isActive ? 'active' : ''}">
            <i data-lucide="${item.icon}"></i>
            <span>${item.label}</span>
          </a>
        `;
      });
    });

    const isRestrictedRole = ['responsable_plaintes', 'comptable', 'gestionnaire_afflux', 'controleur'].includes(this.staffRole);
    const roleLabel = ROLE_LABELS_FR[this.staffRole] || 'Employé';
    const footerHtml = isRestrictedRole
      ? `
        <div style="font-size:0.74rem; font-weight:700; color:var(--text-muted); padding:8px 10px; border-radius:10px; background:var(--surface-alt); border:1px solid var(--border); margin-bottom:8px; display:flex; align-items:center; gap:6px;">
          <i data-lucide="lock" style="width:14px; height:14px; flex-shrink:0;"></i>
          <span>Accès strictement réservé : ${roleLabel}</span>
        </div>
        <button type="button" class="btn btn-outline btn-block btn-sm" id="btn-sidebar-logout">
          <i data-lucide="log-out"></i> <span>Se déconnecter</span>
        </button>
      `
      : `
        <a href="/pages/rider/home.html" class="btn btn-outline btn-block btn-sm">
          <i data-lucide="external-link"></i> <span>Voir l'App Passager</span>
        </a>
      `;

    sidebar.innerHTML = `
      <div class="admin-sidebar-header">
        <div data-kouri-logo data-logo-height="42">
          <img src="/assets/img/logo-white-trimmed.png" alt="KOURI +" style="height:30px; width:30px; border-radius:50%; object-fit:contain; background:#FFFFFF;">
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-close-drawer" aria-label="Fermer le menu">
          <i data-lucide="x"></i>
        </button>
      </div>

      <nav class="admin-sidebar-nav">
        ${navHtml}
      </nav>

      <div class="admin-sidebar-footer">
        ${footerHtml}
      </div>
    `;

    sidebar.querySelector('#btn-close-drawer')?.addEventListener('click', () => this.closeDrawer());
    sidebar.querySelector('#btn-sidebar-logout')?.addEventListener('click', () => {
      if (window.authService) window.authService.signOut();
    });
    sidebar.querySelectorAll('.admin-nav-item').forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 900) this.closeDrawer();
      });
    });
    if (window.logoManager) window.logoManager.renderAll(sidebar);
  }

  renderHeader(user) {
    const header = document.getElementById('admin-header');
    if (!header) return;

    const rawTitle = document.querySelector('meta[name="admin-page-title"]')?.content || 'Administration KOURI +';
    const currentLang = window.i18n ? window.i18n.getLang() : 'fr';
    const roleLabel = ROLE_LABELS_FR[this.staffRole] || 'Admin';

    header.innerHTML = `
      <div class="admin-header-left">
        <button type="button" class="btn btn-outline btn-sm admin-menu-toggle" id="btn-toggle-drawer" aria-label="Menu">
          <i data-lucide="menu"></i>
        </button>
        <h1 class="admin-header-title">${rawTitle}</h1>
      </div>

      <div class="admin-header-actions">
        <span class="badge ${this.staffRole === 'admin' ? 'badge-primary' : 'badge-accent'}" style="font-size:0.75rem;">
          ${roleLabel}
        </span>

        <div class="admin-lang-picker">
          <i data-lucide="globe" class="admin-lang-icon"></i>
          <select id="admin-lang-select" class="admin-lang-select" aria-label="Changer de langue">
            <option value="fr" ${currentLang === 'fr' ? 'selected' : ''}>FR - Français</option>
            <option value="ht" ${currentLang === 'ht' ? 'selected' : ''}>HT - Kreyòl</option>
            <option value="en" ${currentLang === 'en' ? 'selected' : ''}>EN - English</option>
          </select>
        </div>

        <span class="badge badge-success admin-sync-badge" id="admin-sync-indicator">
          <i data-lucide="wifi"></i> <span class="sync-text">Système en Ligne</span>
        </span>

        <div class="admin-user-pill">
          <span class="admin-user-email" title="${user.email}">${user.email}</span>
          <button type="button" class="btn btn-ghost btn-sm btn-icon" id="btn-admin-logout" title="Se déconnecter">
            <i data-lucide="log-out"></i>
          </button>
        </div>
      </div>
    `;

    header.querySelector('#admin-lang-select')?.addEventListener('change', (e) => {
      if (window.i18n) window.i18n.setLang(e.target.value);
    });
    header.querySelector('#btn-admin-logout')?.addEventListener('click', () => {
      if (window.authService) window.authService.signOut();
    });
    header.querySelector('#btn-toggle-drawer')?.addEventListener('click', () => this.openDrawer());

    this.updateResponsiveVisibility();
  }

  updateResponsiveVisibility() {
    const btnToggle = document.getElementById('btn-toggle-drawer');
    const btnClose = document.getElementById('btn-close-drawer');
    const isMobile = window.innerWidth <= 900;

    if (btnToggle) btnToggle.style.display = isMobile ? 'inline-flex' : 'none';
    if (btnClose) btnClose.style.display = isMobile ? 'inline-flex' : 'none';
    if (!isMobile) this.closeDrawer();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.adminNav = new AdminNav();
  window.addEventListener('resize', () => {
    window.adminNav?.updateResponsiveVisibility();
  });
});
