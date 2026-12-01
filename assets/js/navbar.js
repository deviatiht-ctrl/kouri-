/**
 * ======================================================================
 * KOURI + — Unified Navigation Component (navbar.js)
 * Injects Desktop Glassmorphic Pill and Mobile Bottom Bar.
 * Dynamically reacts to user authentication state & admin privilege.
 * ======================================================================
 */

class NavigationBar {
  constructor() {
    this.currentUser = null;
    this.currentProfile = null;
    this.isAdmin = false;
    this.init();
  }

  async init() {
    // 1. Check role-scoped cached session first for instant flicker-free render
    const sessionKey = window.authService?.getSessionStorageKey ? window.authService.getSessionStorageKey() : 'kouri_auth_session';
    const spaceRole = window.authService?._getSpaceRole ? window.authService._getSpaceRole() : null;
    let cached = localStorage.getItem(sessionKey);
    if (!cached && sessionKey !== 'kouri_auth_session') {
      const shared = localStorage.getItem('kouri_auth_session');
      if (shared) {
        try {
          const parsedShared = JSON.parse(shared);
          if (!spaceRole || parsedShared.role === spaceRole) {
            cached = shared;
          }
        } catch (e) {}
      }
    }

    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed.full_name && parsed.full_name.includes('Direktè')) {
          parsed.full_name = parsed.full_name.replace('Direktè', 'Directeur');
          localStorage.setItem(sessionKey, JSON.stringify(parsed));
        }
        this.currentUser = parsed;
        this.currentProfile = parsed;
        const cleanEmail = (parsed.email || '').trim().toLowerCase();
        this.isAdmin = cleanEmail.includes('admin') || 
                       cleanEmail === 'laurorejeanclarens0@gmail.com' || 
                       cleanEmail === 'laurorejeanclarens9@gmail.com' || 
                       cleanEmail === 'cvisual@kouri.ht' || 
                       parsed.role === 'admin';
        this.renderAll();
      } catch (e) {}
    }

    // 2. Perform live async verification with authService
    if (window.authService) {
      try {
        const { user, profile } = await window.authService.getCurrentUser();
        this.currentUser = user;
        this.currentProfile = profile;
        if (user) {
          this.isAdmin = (await window.authService.isAdminEmail(user.email)) || profile?.role === 'admin';
        } else {
          this.isAdmin = false;
        }
        this.renderAll();
      } catch (err) {
        console.warn('Navbar auth check notice:', err);
      }
    }

    // 3. Listen to Supabase Auth State changes safely through authService
    if (window.db && window.db.auth) {
      try {
        window.db.auth.onAuthStateChange(async (event) => {
          if (event === 'SIGNED_OUT') {
            if (window.authService) {
              await this.refresh();
            } else {
              this.currentUser = null;
              this.currentProfile = null;
              this.isAdmin = false;
              this.renderAll();
            }
            return;
          }
          await this.refresh();
        });
      } catch (e) {}
    }

    // 4. Listen to custom auth events & language/currency
    window.addEventListener('kouri:auth-changed', () => this.refresh());
    window.addEventListener('kouri:language-changed', () => this.renderAll());
    window.addEventListener('kouri:currency-changed', () => this.renderAll());
  }

  async refresh() {
    if (window.authService) {
      const { user, profile } = await window.authService.getCurrentUser();
      this.currentUser = user;
      this.currentProfile = profile;
      if (user) {
        this.isAdmin = (await window.authService.isAdminEmail(user.email)) || profile?.role === 'admin';
      } else {
        this.isAdmin = false;
      }
      this.renderAll();
    }
  }

  renderAll() {
    this.renderDesktopNav(this.currentUser, this.currentProfile, this.isAdmin);
    this.renderMobileBottomNav(this.currentUser, this.currentProfile, this.isAdmin);

    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  renderDesktopNav(user, profile, isAdmin) {
    const navPlaceholder = document.getElementById('kouri-navbar');
    if (!navPlaceholder) return;

    const currentPath = window.location.pathname;
    const isDriverPortal = currentPath.includes('/driver/') || profile?.role === 'driver';

    let links = '';
    if (isDriverPortal) {
      // Driver Portal Navigation
      links = `
        <a href="/pages/driver/home.html" class="navbar-link ${currentPath.includes('/driver/home') ? 'active' : ''}" data-i18n="nav_driver_trips">Courses</a>
        <a href="/pages/driver/earnings.html" class="navbar-link ${currentPath.includes('/driver/earnings') ? 'active' : ''}" data-i18n="nav_earnings">Revenus</a>
        <a href="/pages/driver/documents.html" class="navbar-link ${currentPath.includes('/driver/documents') ? 'active' : ''}" data-i18n="nav_documents">Documents</a>
        <a href="/pages/driver/subscribers.html" class="navbar-link ${currentPath.includes('/driver/subscribers') ? 'active' : ''}" data-i18n="nav_subscription">Abonnés</a>
        <a href="/pages/driver/ratings.html" class="navbar-link ${currentPath.includes('/driver/ratings') ? 'active' : ''}">Avis</a>
        <a href="/pages/driver/account.html" class="navbar-link ${currentPath.includes('/driver/account') ? 'active' : ''}" data-i18n="nav_account">Compte</a>
      `;
    } else if (!user) {
      // Visitor / Not logged in
      links = `
        <a href="/" class="navbar-link ${currentPath === '/' || currentPath === '/index.html' ? 'active' : ''}" data-i18n="nav_home">Accueil</a>
        <a href="/pages/rider/home.html" class="navbar-link ${currentPath.includes('/rider/home') ? 'active' : ''}" data-i18n="nav_order">Commander</a>
        <a href="/pages/rider/subscription.html" class="navbar-link ${currentPath.includes('/rider/subscription') ? 'active' : ''}" data-i18n="nav_subscription">Abonnements</a>
        <a href="/pages/driver/home.html" class="navbar-link ${currentPath.includes('/driver/home') ? 'active' : ''}" data-i18n="nav_driver_portal">Espace Chauffeur</a>
      `;
    } else {
      // Rider logged in
      links = `
        <a href="/" class="navbar-link ${currentPath === '/' || currentPath === '/index.html' ? 'active' : ''}" data-i18n="nav_home">Accueil</a>
        <a href="/pages/rider/home.html" class="navbar-link ${currentPath.includes('/rider/home') ? 'active' : ''}" data-i18n="nav_order">Commander</a>
        <a href="/pages/rider/subscription.html" class="navbar-link ${currentPath.includes('/rider/subscription') ? 'active' : ''}" data-i18n="nav_subscription">Abonnements</a>
        <a href="/pages/account/trips.html" class="navbar-link ${currentPath.includes('/account/trips') ? 'active' : ''}" data-i18n="nav_trips">Mes courses</a>
        <a href="/pages/account/wallet.html" class="navbar-link ${currentPath.includes('/account/wallet') ? 'active' : ''}" data-i18n="nav_wallet">Portefeuille</a>
        <a href="/pages/account/profile.html" class="navbar-link ${currentPath.includes('/account/profile') || currentPath.includes('/account/settings') ? 'active' : ''}" data-i18n="nav_account">Compte</a>
      `;
    }

    if (isAdmin) {
      links += `
        <a href="/pages/admin/dashboard.html" class="navbar-link ${currentPath.includes('/admin/') ? 'active' : ''}" style="color:var(--accent); font-weight:700;" data-i18n="nav_admin">
          <i data-lucide="shield" style="width:14px; height:14px;"></i> Admin
        </a>
      `;
    }

    const currentLang = window.i18n ? window.i18n.getLang() : 'ht';
    const currentCur = window.i18n ? window.i18n.getCurrency() : 'HTG';

    let displayName = profile?.full_name ? profile.full_name.split(' ')[0] : (user?.email ? user.email.split('@')[0] : (currentLang === 'fr' ? 'Compte' : 'Kont'));
    if (displayName === 'Direktè') displayName = 'Directeur';
    const avatarUrl = profile?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80';

    let drawerLinks = '';
    if (isDriverPortal) {
      drawerLinks = `
        <a href="/pages/driver/home.html" class="drawer-link ${currentPath.includes('/driver/home') ? 'active' : ''}">
          <span class="drawer-link-left"><i data-lucide="navigation"></i> <span>Courses (Carte)</span></span>
          <i data-lucide="chevron-right" style="width:14px; height:14px; color:var(--text-muted);"></i>
        </a>
        <a href="/pages/driver/earnings.html" class="drawer-link ${currentPath.includes('/driver/earnings') ? 'active' : ''}">
          <span class="drawer-link-left"><i data-lucide="trending-up"></i> <span>Revenus & Retraits</span></span>
          <i data-lucide="chevron-right" style="width:14px; height:14px; color:var(--text-muted);"></i>
        </a>
        <a href="/pages/driver/subscribers.html" class="drawer-link ${currentPath.includes('/driver/subscribers') ? 'active' : ''}">
          <span class="drawer-link-left"><i data-lucide="users"></i> <span>Abonnés Dédiés</span></span>
          <i data-lucide="chevron-right" style="width:14px; height:14px; color:var(--text-muted);"></i>
        </a>
        <a href="/pages/driver/ratings.html" class="drawer-link ${currentPath.includes('/driver/ratings') ? 'active' : ''}">
          <span class="drawer-link-left"><i data-lucide="star"></i> <span>Avis & Évaluations</span></span>
          <i data-lucide="chevron-right" style="width:14px; height:14px; color:var(--text-muted);"></i>
        </a>
        <a href="/pages/driver/trips.html" class="drawer-link ${currentPath.includes('/driver/trips') ? 'active' : ''}">
          <span class="drawer-link-left"><i data-lucide="clock"></i> <span>Historique des courses</span></span>
          <i data-lucide="chevron-right" style="width:14px; height:14px; color:var(--text-muted);"></i>
        </a>
        <a href="/pages/driver/documents.html" class="drawer-link ${currentPath.includes('/driver/documents') ? 'active' : ''}">
          <span class="drawer-link-left"><i data-lucide="file-check"></i> <span>Documents Légaux</span></span>
          <i data-lucide="chevron-right" style="width:14px; height:14px; color:var(--text-muted);"></i>
        </a>
        <a href="/pages/driver/account.html" class="drawer-link ${currentPath.includes('/driver/account') ? 'active' : ''}">
          <span class="drawer-link-left"><i data-lucide="user"></i> <span>Mon Compte & Profil</span></span>
          <i data-lucide="chevron-right" style="width:14px; height:14px; color:var(--text-muted);"></i>
        </a>
      `;
    } else {
      drawerLinks = `
        <a href="/pages/rider/home.html" class="drawer-link ${currentPath.includes('/rider/home') || currentPath === '/' ? 'active' : ''}">
          <span class="drawer-link-left"><i data-lucide="navigation"></i> <span>Commander une course</span></span>
          <i data-lucide="chevron-right" style="width:14px; height:14px; color:var(--text-muted);"></i>
        </a>
        <a href="/pages/rider/subscription.html" class="drawer-link ${currentPath.includes('/rider/subscription') ? 'active' : ''}">
          <span class="drawer-link-left"><i data-lucide="crown"></i> <span>Abonnements & Pass</span></span>
          <span class="badge badge-accent" style="font-size:10px;">Pass</span>
        </a>
        <a href="/pages/account/trips.html" class="drawer-link ${currentPath.includes('/account/trips') ? 'active' : ''}">
          <span class="drawer-link-left"><i data-lucide="clock"></i> <span>Mes Courses</span></span>
          <i data-lucide="chevron-right" style="width:14px; height:14px; color:var(--text-muted);"></i>
        </a>
        <a href="/pages/account/wallet.html" class="drawer-link ${currentPath.includes('/account/wallet') ? 'active' : ''}">
          <span class="drawer-link-left"><i data-lucide="wallet"></i> <span>Portefeuille & Recharge</span></span>
          <i data-lucide="chevron-right" style="width:14px; height:14px; color:var(--text-muted);"></i>
        </a>
        <a href="/pages/account/profile.html" class="drawer-link ${currentPath.includes('/account/profile') ? 'active' : ''}">
          <span class="drawer-link-left"><i data-lucide="user"></i> <span>Mon Compte & Lieux</span></span>
          <i data-lucide="chevron-right" style="width:14px; height:14px; color:var(--text-muted);"></i>
        </a>
        <a href="/pages/driver/home.html" class="drawer-link ${currentPath.includes('/driver/') ? 'active' : ''}">
          <span class="drawer-link-left"><i data-lucide="car"></i> <span>Espace Chauffeur</span></span>
          <span class="badge badge-accent" style="font-size:10px;">Accès</span>
        </a>
      `;
    }

    if (isAdmin) {
      drawerLinks += `
        <a href="/pages/admin/dashboard.html" class="drawer-link ${currentPath.includes('/admin/') ? 'active' : ''}" style="color:var(--accent);">
          <span class="drawer-link-left"><i data-lucide="shield" style="color:var(--accent);"></i> <span>Administration KOURI</span></span>
          <span class="badge badge-primary" style="font-size:10px;">Admin</span>
        </a>
      `;
    }

    navPlaceholder.innerHTML = `
      <div class="navbar-desktop-wrapper">
        <header class="navbar-pill">
          <div style="display:flex; align-items:center;">
            <button type="button" class="navbar-mobile-menu-btn" id="btn-navbar-menu" aria-label="Menu Principal">
              <i data-lucide="menu"></i>
            </button>
            <div data-kouri-logo data-logo-height="34" class="navbar-brand">
              <a href="/" style="display:flex; align-items:center; text-decoration:none;">
                <img src="/assets/logo-circle.png" alt="KOURI +" style="height:34px; width:34px; border-radius:50%; object-fit:contain; background:#FFFFFF; border:1px solid rgba(11,15,26,0.1);">
              </a>
            </div>
          </div>
          <nav class="navbar-links">
            ${links}
          </nav>
          <div class="navbar-actions">
            <!-- Language Switcher -->
            <div class="nav-dropdown">
              <button type="button" class="nav-dropdown-btn" id="btn-lang-drop" title="Lang">
                <i data-lucide="globe" style="width:14px; height:14px;"></i>
                <span id="label-cur-lang">${currentLang.toUpperCase()}</span>
              </button>
              <div class="nav-dropdown-menu" id="menu-lang">
                <button type="button" class="nav-dropdown-item ${currentLang === 'fr' ? 'active' : ''}" data-set-lang="fr">Français</button>
                <button type="button" class="nav-dropdown-item ${currentLang === 'ht' ? 'active' : ''}" data-set-lang="ht">Kreyòl Ayisyen</button>
                <button type="button" class="nav-dropdown-item ${currentLang === 'en' ? 'active' : ''}" data-set-lang="en">English</button>
              </div>
            </div>

            <!-- Currency Toggle -->
            <button type="button" class="nav-dropdown-btn" id="btn-currency-toggle" title="Changer Devise">
              ${currentCur}
            </button>

            <!-- User Status or Login -->
            ${user ? `
              <div style="display:flex; align-items:center; gap:4px;">
                <a href="${isDriverPortal ? '/pages/driver/account.html' : '/pages/account/profile.html'}" class="nav-user-pill" style="text-decoration:none;" title="Gérer le compte">
                  <img src="${avatarUrl}" class="nav-user-avatar" alt="Avatar">
                  <span style="max-width:90px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${displayName}</span>
                </a>
                <button type="button" id="btn-nav-logout" class="nav-dropdown-btn" title="Se déconnecter" style="padding:6px; color:var(--text-muted);">
                  <i data-lucide="log-out" style="width:15px; height:15px;"></i>
                </button>
              </div>
            ` : `
              <a href="/login.html" class="btn btn-primary btn-sm btn-pill" data-i18n="nav_login">
                <i data-lucide="log-in" style="width:14px; height:14px;"></i>
                <span>Connexion</span>
              </a>
            `}
          </div>
        </header>
      </div>

      <!-- Mobile Slide-out Drawer -->
      <div class="mobile-nav-drawer-backdrop" id="drawer-backdrop"></div>
      <div class="mobile-nav-drawer" id="mobile-drawer">
        <div class="drawer-header">
          <div class="drawer-user-info">
            <img src="${avatarUrl}" class="drawer-avatar" alt="Avatar">
            <div>
              <div style="font-weight:700; font-size:1rem; color:var(--ink); line-height:1.2;">${displayName}</div>
              <div style="display:flex; align-items:center; gap:6px; margin-top:3px;">
                <span class="badge ${isDriverPortal ? 'badge-accent' : 'badge-primary'}" style="font-size:10px; padding:2px 6px;">
                  ${isDriverPortal ? 'Espace Chauffeur' : 'Passager KOURI'}
                </span>
              </div>
            </div>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" id="btn-close-drawer" style="padding:6px; border-radius:50%;">
            <i data-lucide="x" style="width:20px; height:20px;"></i>
          </button>
        </div>

        <div class="drawer-links">
          <div style="font-size:0.75rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; padding:6px 12px 2px;">
            ${isDriverPortal ? 'Navigation Chauffeur' : 'Menu Principal'}
          </div>
          ${drawerLinks}
        </div>

        <div class="drawer-footer">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:0.8rem; font-weight:600; color:var(--text-muted);">Langue :</span>
            <div style="display:flex; gap:4px;">
              <button type="button" class="btn btn-xs ${currentLang === 'fr' ? 'btn-primary' : 'btn-outline'}" data-set-lang="fr">FR</button>
              <button type="button" class="btn btn-xs ${currentLang === 'ht' ? 'btn-primary' : 'btn-outline'}" data-set-lang="ht">HT</button>
              <button type="button" class="btn btn-xs ${currentLang === 'en' ? 'btn-primary' : 'btn-outline'}" data-set-lang="en">EN</button>
            </div>
          </div>
          <button type="button" class="btn btn-danger btn-block btn-sm" id="btn-drawer-logout" style="margin-top:6px;">
            <i data-lucide="log-out"></i> Se déconnecter
          </button>
        </div>
      </div>
    `;

    // Drawer open / close listeners
    const menuBtn = navPlaceholder.querySelector('#btn-navbar-menu');
    const drawer = navPlaceholder.querySelector('#mobile-drawer');
    const backdrop = navPlaceholder.querySelector('#drawer-backdrop');
    const closeDrawerBtn = navPlaceholder.querySelector('#btn-close-drawer');

    const openDrawer = () => {
      drawer?.classList.add('active');
      backdrop?.classList.add('active');
      document.body.style.overflow = 'hidden';
      if (window.lucide) window.lucide.createIcons();
    };
    const closeDrawer = () => {
      drawer?.classList.remove('active');
      backdrop?.classList.remove('active');
      document.body.style.overflow = '';
    };

    menuBtn?.addEventListener('click', openDrawer);
    closeDrawerBtn?.addEventListener('click', closeDrawer);
    backdrop?.addEventListener('click', closeDrawer);

    // Drawer logout
    navPlaceholder.querySelector('#btn-drawer-logout')?.addEventListener('click', () => {
      if (confirm('Voulez-vous vous déconnecter ?')) {
        window.authService?.signOut();
      }
    });

    // Dropdown listeners
    const dropBtn = navPlaceholder.querySelector('#btn-lang-drop');
    const dropMenu = navPlaceholder.querySelector('#menu-lang');
    dropBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      dropMenu?.classList.toggle('active');
    });

    document.addEventListener('click', () => dropMenu?.classList.remove('active'));

    navPlaceholder.querySelectorAll('[data-set-lang]').forEach(b => {
      b.addEventListener('click', () => {
        const lang = b.getAttribute('data-set-lang');
        window.i18n?.setLang(lang);
        const lbl = document.getElementById('label-cur-lang');
        if (lbl) lbl.textContent = lang.toUpperCase();
        dropMenu?.classList.remove('active');
        closeDrawer();
      });
    });

    // Currency toggle listener
    const curBtn = navPlaceholder.querySelector('#btn-currency-toggle');
    curBtn?.addEventListener('click', () => {
      const nextCur = window.i18n?.getCurrency() === 'HTG' ? 'USD' : 'HTG';
      window.i18n?.setCurrency(nextCur);
      curBtn.textContent = nextCur;
    });

    // Logout listener
    const logoutBtn = navPlaceholder.querySelector('#btn-nav-logout');
    logoutBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('Voulez-vous vous déconnecter ?')) {
        window.authService?.signOut();
      }
    });

    if (window.i18n) window.i18n.translateDOM(navPlaceholder);
    if (window.logoManager) window.logoManager.renderAll(navPlaceholder);
  }

  renderMobileBottomNav(user, profile, isAdmin) {
    const mobilePlaceholder = document.getElementById('kouri-mobile-nav');
    if (!mobilePlaceholder) return;

    const path = window.location.pathname;

    let tabs = '';
    if (path.includes('/driver/') || profile?.role === 'driver') {
      tabs = `
        <a href="/pages/driver/home.html" class="mobile-nav-item ${path.includes('/driver/home') ? 'active' : ''}">
          <i data-lucide="navigation"></i>
          <span class="mobile-nav-label" data-i18n="nav_driver_trips">Courses</span>
        </a>
        <a href="/pages/driver/earnings.html" class="mobile-nav-item ${path.includes('/driver/earnings') ? 'active' : ''}">
          <i data-lucide="trending-up"></i>
          <span class="mobile-nav-label" data-i18n="nav_earnings">Revenus</span>
        </a>
        <a href="/pages/driver/subscribers.html" class="mobile-nav-item ${path.includes('/driver/subscribers') ? 'active' : ''}">
          <i data-lucide="users"></i>
          <span class="mobile-nav-label" data-i18n="nav_subscribers">Abonnés</span>
        </a>
        <a href="/pages/driver/documents.html" class="mobile-nav-item ${path.includes('/driver/documents') ? 'active' : ''}">
          <i data-lucide="file-text"></i>
          <span class="mobile-nav-label" data-i18n="nav_documents">Documents</span>
        </a>
        <a href="/pages/driver/account.html" class="mobile-nav-item ${path.includes('/driver/account') || path.includes('/driver/ratings') || path.includes('/driver/trips') ? 'active' : ''}">
          <i data-lucide="user"></i>
          <span class="mobile-nav-label" data-i18n="nav_account_short">Compte</span>
        </a>
      `;
    } else if (user) {
      // Logged in Rider - Clean 5-tab liquid dock including Abonnement
      tabs = `
        <a href="/pages/rider/home.html" class="mobile-nav-item ${path.includes('/rider/home') || path === '/' ? 'active' : ''}">
          <i data-lucide="navigation"></i>
          <span class="mobile-nav-label" data-i18n="nav_order">Commander</span>
        </a>
        <a href="/pages/account/trips.html" class="mobile-nav-item ${path.includes('/account/trips') ? 'active' : ''}">
          <i data-lucide="clock"></i>
          <span class="mobile-nav-label" data-i18n="nav_driver_trips">Courses</span>
        </a>
        <a href="/pages/rider/subscription.html" class="mobile-nav-item ${path.includes('/rider/subscription') ? 'active' : ''}">
          <i data-lucide="crown"></i>
          <span class="mobile-nav-label" data-i18n="nav_subscription">Abonnement</span>
        </a>
        <a href="/pages/account/wallet.html" class="mobile-nav-item ${path.includes('/account/wallet') || path.includes('/rider/wallet') ? 'active' : ''}">
          <i data-lucide="wallet"></i>
          <span class="mobile-nav-label" data-i18n="nav_wallet">Portefeuille</span>
        </a>
        <a href="/pages/account/profile.html" class="mobile-nav-item ${path.includes('/account/profile') || path.includes('/account/settings') ? 'active' : ''}">
          <i data-lucide="user"></i>
          <span class="mobile-nav-label" data-i18n="nav_account_short">Compte</span>
        </a>
      `;
    } else {
      // Visitor / Not logged in - Clean 4-tab liquid dock
      tabs = `
        <a href="/pages/rider/home.html" class="mobile-nav-item ${path.includes('/rider/home') || path === '/' ? 'active' : ''}">
          <i data-lucide="navigation"></i>
          <span class="mobile-nav-label" data-i18n="nav_order">Commander</span>
        </a>
        <a href="/pages/rider/subscription.html" class="mobile-nav-item ${path.includes('/rider/subscription') ? 'active' : ''}">
          <i data-lucide="crown"></i>
          <span class="mobile-nav-label" data-i18n="nav_subscription">Abonnement</span>
        </a>
        <a href="/pages/driver/home.html" class="mobile-nav-item ${path.includes('/driver/home') ? 'active' : ''}">
          <i data-lucide="car"></i>
          <span class="mobile-nav-label" data-i18n="nav_driver_portal">Chauffeur</span>
        </a>
        <a href="/login.html" class="mobile-nav-item ${path.includes('login') ? 'active' : ''}">
          <i data-lucide="user"></i>
          <span class="mobile-nav-label" data-i18n="nav_login">Connexion</span>
        </a>
      `;
    }

    // Only append admin shortcut on home or admin pages, not inside rider booking sheet or driver app
    if (isAdmin && !path.includes('/rider/home') && !path.includes('/driver/')) {
      tabs += `
        <a href="/pages/admin/dashboard.html" class="mobile-nav-item ${path.includes('/admin/') ? 'active' : ''}">
          <i data-lucide="shield" style="color:var(--accent);"></i>
          <span class="mobile-nav-label" style="color:var(--accent);" data-i18n="nav_admin">Admin</span>
        </a>
      `;
    }

    mobilePlaceholder.innerHTML = `
      <div class="mobile-bottom-bar">
        ${tabs}
      </div>
    `;

    if (window.i18n) window.i18n.translateDOM(mobilePlaceholder);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.navigationBar = new NavigationBar();

  // Instant Cache Invalidation: Ensure Service Worker checks for fresh code immediately
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
      .then(reg => {
        reg.update();
      })
      .catch(e => console.debug('SW reg note:', e.message));
  }
});