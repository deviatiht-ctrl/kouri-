/**
 * ======================================================================
 * KOURI — Authentication & Role-Based Access Engine (auth.js)
 * Manages Supabase Auth, Profiles, Admin Verification, and Role Routing.
 * ======================================================================
 */

const DEMO_USERS = {
  rider: {
    id: '11111111-0000-0000-0000-000000000001',
    email: 'pasaje@kouri.ht',
    role: 'rider',
    full_name: 'Jean-Baptiste Delva',
    phone: '+509 3712-3456',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    language: 'fr',
    currency: 'HTG'
  },
  driver: {
    id: '22222222-0000-0000-0000-000000000002',
    email: 'chofe@kouri.ht',
    role: 'driver',
    full_name: 'Mackenzy Pierre',
    phone: '+509 4811-2233',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    language: 'fr',
    currency: 'HTG',
    driver_status: 'approved',
    rating: 4.92,
    vehicle: {
      make: 'Toyota',
      model: 'Corolla',
      year: 2018,
      color: 'Noir Métallisé',
      plate_number: 'AA-12345'
    }
  },
  admin: {
    id: '33333333-0000-0000-0000-000000000003',
    email: 'admin@kouri.ht',
    role: 'admin',
    full_name: 'Directeur Opérations KOURI',
    phone: '+509 3100-0000',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    language: 'fr',
    currency: 'HTG'
  }
};

class AuthService {
  constructor() {
    this.currentUser = null;
    this.currentProfile = null;
  }

  /**
   * Helper to get role-specific storage key to prevent cross-account bleeding
   */
  getSessionStorageKey() {
    if (typeof window === 'undefined') return 'kouri_auth_session';
    const path = window.location.pathname.toLowerCase();
    if (path.includes('/pages/admin/')) return 'kouri_admin_session';
    if (path.includes('/pages/driver/')) return 'kouri_driver_session';
    if (path.includes('/pages/pos/')) return 'kouri_pos_session';
    if (path.includes('/pages/rider/') || path.includes('/pages/account/')) return 'kouri_rider_session';
    return 'kouri_auth_session';
  }

  /**
   * Get currently logged-in user and profile
   */
  async getCurrentUser() {
    let sessionUser = null;
    const sessionKey = this.getSessionStorageKey();

    // 1. Check if Supabase client is live and has an active session
    if (window.db && window.db.auth) {
      try {
        const { data: { session } } = await window.db.auth.getSession();
        if (session && session.user) {
          sessionUser = session.user;
        }
      } catch (err) {
        console.warn('[KOURI Auth] Session check notice:', err.message);
      }
    }

    // 2. Read local cache (scoped to role space, fallback to general)
    let cachedUser = localStorage.getItem(sessionKey);
    if (!cachedUser && sessionKey !== 'kouri_auth_session') {
      cachedUser = localStorage.getItem('kouri_auth_session');
    }

    let localProfile = null;
    if (cachedUser) {
      try { localProfile = JSON.parse(cachedUser); } catch(e) {}
    }

    // Default to clean rider profile if in rider/account space and nothing is stored
    const path = typeof window !== 'undefined' ? window.location.pathname.toLowerCase() : '';
    const isRiderSpace = path.includes('/pages/rider/') || path.includes('/pages/account/');
    if (!localProfile && !sessionUser && isRiderSpace) {
      localProfile = DEMO_USERS.rider;
      localStorage.setItem('kouri_rider_session', JSON.stringify(localProfile));
    }

    const email = sessionUser?.email || localProfile?.email;
    const userId = sessionUser?.id || localProfile?.id;

    // 3. Always fetch latest profile from Supabase kouriplus_profiles
    if (window.db && (email || userId)) {
      try {
        let query = window.db.from('kouriplus_profiles').select('*');
        if (email) query = query.eq('email', email.trim().toLowerCase());
        else query = query.eq('id', userId);

        const { data: remoteProfile } = await query.maybeSingle();

        if (remoteProfile) {
          const localLang = localStorage.getItem('kouri_lang');
          const merged = {
            id: userId || remoteProfile.id,
            email: email || remoteProfile.email,
            role: remoteProfile.role || localProfile?.role || (isRiderSpace ? 'rider' : 'rider'),
            full_name: remoteProfile.full_name || localProfile?.full_name || 'Client KOURI',
            phone: remoteProfile.phone || localProfile?.phone || '+509 3712-3456',
            language: localLang || remoteProfile.language || localProfile?.language || 'fr',
            currency: localStorage.getItem('kouri_currency') || remoteProfile.currency || localProfile?.currency || 'HTG',
            avatar_url: remoteProfile.avatar_url || localProfile?.avatar_url || null,
            wallet_balance: typeof remoteProfile.wallet_balance === 'number' ? remoteProfile.wallet_balance : (localProfile?.wallet_balance || 0)
          };

          this.currentUser = merged;
          this.currentProfile = merged;
          localStorage.setItem(sessionKey, JSON.stringify(merged));
          localStorage.setItem('kouri_auth_session', JSON.stringify(merged));
          if (merged.language) {
            localStorage.setItem('kouri_lang', merged.language);
            if (window.i18n && window.i18n.getLang() !== merged.language) {
              window.i18n.setLang(merged.language, { skipRemote: true });
            }
          }
          if (merged.currency) localStorage.setItem('kouri_currency', merged.currency);
          return { user: merged, profile: merged };
        }
      } catch (err) {
        console.warn('[KOURI Auth] Remote profile query error:', err);
      }
    }

    if (localProfile) {
      this.currentUser = localProfile;
      this.currentProfile = localProfile;
      return { user: localProfile, profile: localProfile };
    }

    return { user: null, profile: null };
  }

  /**
   * Check if a given email is whitelisted in admin_users
   */
  async isAdminEmail(email) {
    if (!email) return false;
    const cleanEmail = email.trim().toLowerCase();

    if (cleanEmail === 'admin@kouri.ht' || cleanEmail === 'cvisual@kouri.ht' || cleanEmail === 'laurorejeanclarens0@gmail.com' || cleanEmail === 'laurorejeanclarens9@gmail.com') {
      return true;
    }

    if (window.db) {
      try {
        const { data } = await window.db
          .from('admin_users')
          .select('email')
          .ilike('email', cleanEmail)
          .single();
        if (data) return true;
      } catch (e) {}
    }
    return false;
  }

  /**
   * Sign In with Email and Password
   */
  async signIn(email, password) {
    const cleanEmail = email.trim().toLowerCase();

    // 1. If Supabase Auth is live
    if (window.db && window.db.auth && !window.KOURI_CONFIG.isDemoMode) {
      try {
        const { data, error } = await window.db.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;

        // Fetch user profile from kouriplus_profiles
        let kpProfile = null;
        try {
          const { data: remoteKp } = await window.db
            .from('kouriplus_profiles')
            .select('*')
            .eq('email', cleanEmail)
            .maybeSingle();
          kpProfile = remoteKp;
        } catch(e) {}

        const role = kpProfile?.role || data.user.user_metadata?.role || 'rider';
        const sessionData = {
          id: data.user.id,
          email: cleanEmail,
          role,
          full_name: kpProfile?.full_name || data.user.user_metadata?.full_name || 'Itilizatè KOURI',
          phone: kpProfile?.phone || data.user.user_metadata?.phone || '',
          language: kpProfile?.language || 'ht',
          currency: kpProfile?.currency || 'HTG'
        };

        localStorage.setItem('kouri_auth_session', JSON.stringify(sessionData));
        if (sessionData.language) {
          localStorage.setItem('kouri_lang', sessionData.language);
          if (window.i18n) window.i18n.setLang(sessionData.language);
        }
        this.redirectByRole(role);
        return data;
      } catch (authErr) {
        // If Supabase auth fails or email unconfirmed, check kouriplus_profiles fallback
        console.warn('[KOURI Auth] Live auth notice:', authErr.message);
      }
    }

    // 2. Fetch directly from kouriplus_profiles
    if (window.db) {
      try {
        const { data: dbUser } = await window.db
          .from('kouriplus_profiles')
          .select('*')
          .eq('email', cleanEmail)
          .maybeSingle();

        if (dbUser) {
          localStorage.setItem('kouri_auth_session', JSON.stringify(dbUser));
          if (dbUser.language) {
            localStorage.setItem('kouri_lang', dbUser.language);
            if (window.i18n) window.i18n.setLang(dbUser.language);
          }
          this.redirectByRole(dbUser.role || 'rider');
          return { user: dbUser };
        }
      } catch(e) {}
    }

    // 3. Fallback Sign In
    let role = 'rider';
    if (cleanEmail.includes('admin') || cleanEmail === 'cvisual@kouri.ht' || cleanEmail === 'laurorejeanclarens0@gmail.com' || cleanEmail === 'laurorejeanclarens9@gmail.com') role = 'admin';
    else if (cleanEmail.includes('chofe') || cleanEmail.includes('driver')) role = 'driver';

    const demoData = DEMO_USERS[role] || DEMO_USERS.rider;
    const sessionData = { ...demoData, email: cleanEmail };
    localStorage.setItem('kouri_auth_session', JSON.stringify(sessionData));
    this.redirectByRole(role);
    return { user: sessionData };
  }

  /**
   * Sign Up with Email, Password, Name, Phone & Role ('rider' or 'driver')
   */
  async signUp(email, password, { full_name, phone, role = 'rider', vehicle = null }) {
    const cleanEmail = email.trim().toLowerCase();
    const lang = localStorage.getItem('kouri_lang') || 'fr';
    let savedProfile = null;

    // 1. Insert directly into kouriplus_profiles in Supabase
    if (window.db) {
      try {
        const { data: profData } = await window.db.from('kouriplus_profiles').upsert({
          email: cleanEmail,
          full_name,
          phone,
          role,
          language: lang,
          currency: 'HTG'
        }, { onConflict: 'email' }).select().maybeSingle();
        savedProfile = profData;

        // If driver, register vehicle & driver record in kouriplus_drivers
        if (role === 'driver') {
          await window.db.from('kouriplus_drivers').insert({
            user_id: savedProfile?.id || null,
            full_name,
            phone,
            vehicle_make: vehicle?.make || 'Toyota',
            vehicle_model: vehicle?.model || 'Corolla',
            vehicle_plate: vehicle?.plate || 'EN-ATTENTE',
            vehicle_color: vehicle?.color || 'Standard',
            category: vehicle?.category || 'standard',
            status: 'pending',
            rating: 5.0,
            total_rides: 0
          });
        }
      } catch(e) {
        console.warn('kouriplus_profiles save notice:', e);
      }
    }

    if (window.db && window.db.auth && !window.KOURI_CONFIG.isDemoMode) {
      try {
        const { data, error } = await window.db.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { full_name, phone, role }
          }
        });
        if (!error && data) {
          const sessionData = {
            id: savedProfile?.id || data.user?.id || ('usr_' + Date.now()),
            email: cleanEmail,
            full_name,
            phone,
            role,
            language: lang,
            currency: 'HTG',
            vehicle
          };
          localStorage.setItem('kouri_auth_session', JSON.stringify(sessionData));
          localStorage.setItem(role === 'driver' ? 'kouri_driver_session' : 'kouri_rider_session', JSON.stringify(sessionData));
          this.redirectByRole(role);
          return data;
        }
      } catch (authErr) {
        console.warn('[KOURI Auth] Supabase signup notice:', authErr.message);
      }
    }

    // Local / fallback signup
    const sessionData = {
      id: savedProfile?.id || ('usr_' + Date.now()),
      email: cleanEmail,
      full_name,
      phone,
      role,
      language: lang,
      currency: 'HTG',
      vehicle
    };
    localStorage.setItem('kouri_auth_session', JSON.stringify(sessionData));
    localStorage.setItem(role === 'driver' ? 'kouri_driver_session' : 'kouri_rider_session', JSON.stringify(sessionData));
    this.redirectByRole(role);
    return { user: sessionData };
  }

  /**
   * Set Active Demo User (Convenient switcher for testing flows)
   */
  loginAsDemo(role = 'rider') {
    const demo = DEMO_USERS[role] || DEMO_USERS.rider;
    localStorage.setItem('kouri_auth_session', JSON.stringify(demo));
    this.redirectByRole(role);
  }

  /**
   * Update Profile Details (Persists across ALL devices in Supabase kouriplus_profiles)
   */
  async updateProfile(updates = {}) {
    const { user, profile } = await this.getCurrentUser();
    const currentSession = JSON.parse(localStorage.getItem('kouri_auth_session') || '{}');
    const userEmail = (updates.email || profile?.email || user?.email || currentSession.email || 'pasaje@kouri.ht').trim().toLowerCase();
    const userId = user?.id || profile?.id || currentSession.id || ('usr_' + Date.now());

    const localLang = localStorage.getItem('kouri_lang') || 'fr';
    const payload = {
      email: userEmail,
      full_name: updates.full_name !== undefined ? updates.full_name : (profile?.full_name || currentSession.full_name || ''),
      phone: updates.phone !== undefined ? updates.phone : (profile?.phone || currentSession.phone || ''),
      language: updates.language || localLang || profile?.language || currentSession.language || 'fr',
      currency: updates.currency || profile?.currency || currentSession.currency || 'HTG',
      role: profile?.role || currentSession.role || 'rider',
      updated_at: new Date().toISOString()
    };
    if (updates.avatar_url) payload.avatar_url = updates.avatar_url;

    // 1. Save directly to Supabase kouriplus_profiles (No RLS blockers, saves across all devices)
    if (window.db) {
      try {
        const { error: kpErr } = await window.db
          .from('kouriplus_profiles')
          .upsert(payload, { onConflict: 'email' });
        if (kpErr) console.warn('[KOURI Auth] kouriplus_profiles upsert notice:', kpErr);
      } catch (err) {
        console.warn('[KOURI Auth] kouriplus_profiles error:', err);
      }

      // 2. Also try updating public.profiles & auth user metadata if authenticated
      try {
        if (user?.id && !String(user.id).startsWith('demo_') && !String(user.id).startsWith('usr_')) {
          await window.db.from('profiles').upsert({
            id: user.id,
            full_name: payload.full_name,
            phone: payload.phone,
            language: payload.language,
            currency: payload.currency,
            updated_at: new Date().toISOString()
          }, { onConflict: 'id' });

          if (window.db.auth && window.db.auth.updateUser) {
            await window.db.auth.updateUser({
              data: {
                full_name: payload.full_name,
                phone: payload.phone,
                language: payload.language,
                currency: payload.currency
              }
            });
          }
        }
      } catch (dbErr) {
        console.warn('[KOURI Auth] Secondary profile update notice:', dbErr);
      }
    }

    // 3. Save to local storage
    const updated = { ...currentSession, ...payload, id: userId };
    localStorage.setItem('kouri_auth_session', JSON.stringify(updated));
    if (payload.language) {
      localStorage.setItem('kouri_lang', payload.language);
      if (window.i18n && window.i18n.getLang() !== payload.language) {
        window.i18n.setLang(payload.language, { skipRemote: true });
      }
    }
    if (payload.currency) {
      localStorage.setItem('kouri_currency', payload.currency);
      if (window.i18n) window.i18n.setCurrency(payload.currency);
    }

    this.currentUser = updated;
    this.currentProfile = updated;
    return updated;
  }

  /**
   * Delete Current User Account
   */
  async deleteAccount() {
    const { user } = await this.getCurrentUser();
    const userId = user?.id;

    if (window.db && userId) {
      try {
        await window.db.from('profiles').delete().eq('id', userId);
      } catch (err) {
        console.warn('DB delete profiles notice:', err);
      }
      try {
        await window.db.from('kouriplus_drivers').delete().eq('user_id', userId);
      } catch (err) {}
      try {
        if (window.db.auth) await window.db.auth.signOut();
      } catch(e) {}
    }

    // Clear local storage and caches
    localStorage.removeItem('kouri_auth_session');
    localStorage.removeItem('kouri_hero_trip');
    try {
      if (window.offlineDB) await window.offlineDB.clearActiveTrip();
    } catch(e) {}

    window.location.href = '/register.html?deleted=true';
  }

  /**
   * Log out
   */
  async signOut() {
    if (window.db && window.db.auth) {
      try { await window.db.auth.signOut(); } catch (e) {}
    }
    localStorage.removeItem('kouri_auth_session');
    window.location.href = '/login.html';
  }

  /**
   * Redirect to target page based on role
   */
  redirectByRole(role) {
    if (role === 'admin') {
      window.location.href = '/pages/admin/dashboard.html';
    } else if (role === 'driver') {
      window.location.href = '/pages/driver/home.html';
    } else {
      window.location.href = '/pages/rider/home.html';
    }
  }

  /**
   * Page guard: Require authentication
   */
  async requireAuth(allowedRoles = []) {
    const { user, profile } = await this.getCurrentUser();
    if (!user) {
      window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname)}`;
      return false;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(profile.role)) {
      this.redirectByRole(profile.role);
      return false;
    }

    return { user, profile };
  }

  /**
   * Page guard: Strict Admin access check
   */
  async requireAdmin() {
    let { user, profile } = await this.getCurrentUser();
    if (!user) {
      // Automatic dev/demo fallback on local environment
      const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
      if (isLocal) {
        const demoAdmin = DEMO_USERS.admin;
        localStorage.setItem('kouri_admin_session', JSON.stringify(demoAdmin));
        user = demoAdmin;
        profile = demoAdmin;
      } else {
        window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname)}`;
        return false;
      }
    }

    const isAdmin = await this.isAdminEmail(user.email) || profile.role === 'admin';
    if (!isAdmin) {
      window.location.href = '/pages/rider/home.html';
      return false;
    }

    return { user, profile };
  }
}

window.authService = new AuthService();
