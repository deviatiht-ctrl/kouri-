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

const STAFF_ROLES = ['admin', 'comptable', 'manager', 'gestionnaire_afflux', 'controleur', 'responsable_plaintes'];

class AuthService {
  constructor() {
    this.currentUser = null;
    this.currentProfile = null;
    this.STAFF_ROLES = STAFF_ROLES;
  }

  isStaffRole(role) {
    return STAFF_ROLES.includes(role);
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
   * Helper to get expected role for the current URL space
   */
  _getSpaceRole() {
    if (typeof window === 'undefined') return null;
    const path = window.location.pathname.toLowerCase();
    if (path.includes('/pages/admin/')) return 'admin';
    if (path.includes('/pages/driver/')) return 'driver';
    if (path.includes('/pages/pos/')) return 'pos';
    if (path.includes('/pages/rider/') || path.includes('/pages/account/')) return 'rider';
    return null;
  }

  /**
   * Helper to check if an ID looks like a valid UUID
   */
  _isUuid(val) {
    return typeof val === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
  }

  /**
   * Get currently logged-in user and profile
   */
  async getCurrentUser() {
    let sessionUser = null;
    const sessionKey = this.getSessionStorageKey();
    const spaceRole = this._getSpaceRole();

    // 1. Read local cache (strictly scoped to role space, fallback to general only if role matches or shared page)
    let localProfile = null;
    const scopedRaw = localStorage.getItem(sessionKey);
    if (scopedRaw) {
      try { localProfile = JSON.parse(scopedRaw); } catch (e) {}
    }

    if (!localProfile && sessionKey !== 'kouri_auth_session') {
      const sharedRaw = localStorage.getItem('kouri_auth_session');
      if (sharedRaw) {
        try {
          const parsedShared = JSON.parse(sharedRaw);
          if (!spaceRole || parsedShared.role === spaceRole || (spaceRole === 'admin' && this.isStaffRole(parsedShared.role))) {
            localProfile = parsedShared;
          }
        } catch (e) {}
      }
    }

    // 2. Check if Supabase client has an active Auth session
    if (window.db && window.db.auth) {
      try {
        const { data: { session } } = await window.db.auth.getSession();
        if (session && session.user) {
          const authEmail = (session.user.email || '').trim().toLowerCase();
          const localEmail = (localProfile?.email || '').trim().toLowerCase();
          // Only adopt Supabase Auth session if there is no conflicting role-scoped local session
          if (!localProfile || !spaceRole || authEmail === localEmail) {
            sessionUser = session.user;
          }
        }
      } catch (err) {
        console.warn('[KOURI Auth] Session check notice:', err.message);
      }
    }

    // Default to clean rider profile ONLY if in rider/account space and nothing is stored
    const isRiderSpace = spaceRole === 'rider';
    if (!localProfile && !sessionUser && isRiderSpace) {
      localProfile = DEMO_USERS.rider;
      localStorage.setItem('kouri_rider_session', JSON.stringify(localProfile));
    }

    const email = (localProfile?.email && spaceRole ? localProfile.email : (sessionUser?.email || localProfile?.email)) || null;
    const cleanEmail = email ? email.trim().toLowerCase() : null;
    const userId = (localProfile?.id && spaceRole ? localProfile.id : (sessionUser?.id || localProfile?.id)) || null;

    // 3. Fetch latest profile from Supabase kouriplus_profiles
    if (window.db && (cleanEmail || this._isUuid(userId))) {
      try {
        let query = window.db.from('kouriplus_profiles').select('*');
        if (cleanEmail) query = query.ilike('email', cleanEmail);
        else query = query.eq('id', userId);

        const { data: remoteProfile } = await query.maybeSingle();

        if (remoteProfile) {
          const localLang = localStorage.getItem('kouri_lang');
          const merged = {
            ...localProfile,
            id: remoteProfile.id || userId,
            email: (remoteProfile.email || cleanEmail || '').trim().toLowerCase(),
            role: remoteProfile.role || localProfile?.role || spaceRole || 'rider',
            full_name: remoteProfile.full_name || localProfile?.full_name || 'Utilisateur KOURI',
            phone: remoteProfile.phone || localProfile?.phone || '',
            language: localLang || remoteProfile.language || localProfile?.language || 'fr',
            currency: localStorage.getItem('kouri_currency') || remoteProfile.currency || localProfile?.currency || 'HTG',
            avatar_url: remoteProfile.avatar_url || localProfile?.avatar_url || null,
            nif_cin: remoteProfile.nif_cin || localProfile?.nif_cin || null,
            address: remoteProfile.address || localProfile?.address || null,
            wallet_balance: typeof remoteProfile.wallet_balance === 'number' ? remoteProfile.wallet_balance : (localProfile?.wallet_balance || 0)
          };

          this.currentUser = merged;
          this.currentProfile = merged;
          localStorage.setItem(sessionKey, JSON.stringify(merged));
          if (!spaceRole || sessionKey === 'kouri_auth_session') {
            localStorage.setItem('kouri_auth_session', JSON.stringify(merged));
          }
          if (merged.language) {
            localStorage.setItem('kouri_lang', merged.language);
            if (window.i18n && window.i18n.getLang() !== merged.language) {
              window.i18n.setLang(merged.language, { skipRemote: true });
            }
          }
          if (merged.currency) localStorage.setItem('kouri_currency', merged.currency);
          return { user: merged, profile: merged };
        }

        // If in driver space and kouriplus_profiles is absent, resolve from kouriplus_drivers
        if ((spaceRole === 'driver' || localProfile?.role === 'driver') && cleanEmail) {
          const { data: remoteDriver } = await window.db
            .from('kouriplus_drivers')
            .select('*')
            .ilike('email', cleanEmail)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          if (remoteDriver) {
            const merged = {
              id: remoteDriver.user_id || remoteDriver.id,
              email: (remoteDriver.email || cleanEmail).trim().toLowerCase(),
              role: 'driver',
              full_name: remoteDriver.full_name || localProfile?.full_name || 'Chauffeur KOURI',
              phone: remoteDriver.phone || localProfile?.phone || '',
              language: localStorage.getItem('kouri_lang') || 'fr',
              currency: localStorage.getItem('kouri_currency') || 'HTG',
              avatar_url: remoteDriver.avatar_url || localProfile?.avatar_url || null,
              nif_cin: remoteDriver.nif_cin || null,
              address: remoteDriver.address || null,
              verification_status: remoteDriver.verification_status || remoteDriver.status || 'pending'
            };
            this.currentUser = merged;
            this.currentProfile = merged;
            localStorage.setItem(sessionKey, JSON.stringify(merged));
            return { user: merged, profile: merged };
          }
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
   * Fetch the authenticated driver's exact kouriplus_drivers row (never falls back to demo/another driver)
   */
  async getCurrentDriver() {
    const session = await this.getCurrentUser();
    const user = session?.profile || session?.user;
    if (!user) return { user: null, driver: null };

    let drv = null;
    if (window.db) {
      try {
        if (user.email) {
          const { data } = await window.db
            .from('kouriplus_drivers')
            .select('*')
            .ilike('email', user.email.trim().toLowerCase())
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();
          drv = data;
        }
        if (!drv && this._isUuid(user.id)) {
          const { data } = await window.db
            .from('kouriplus_drivers')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();
          drv = data;
        }
        if (!drv && user.phone) {
          const { data } = await window.db
            .from('kouriplus_drivers')
            .select('*')
            .eq('phone', user.phone)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();
          drv = data;
        }
      } catch (err) {
        console.warn('[KOURI Auth] getCurrentDriver query notice:', err.message);
      }
    }

    return { user, driver: drv };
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
          .maybeSingle();
        if (data) return true;
      } catch (e) {}
    }
    return false;
  }

  async hashPassword(password) {
    const str = String(password || '');
    try {
      if (window.crypto && window.crypto.subtle) {
        const buf = new TextEncoder().encode(str);
        const hashBuffer = await window.crypto.subtle.digest('SHA-256', buf);
        return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) {}
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fb_' + (h >>> 0).toString(16);
  }

  async compressImageFile(file, maxDim = 900, quality = 0.78) {
    return new Promise((resolve, reject) => {
      if (!file) return resolve(null);
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Impossible de lire le fichier image.'));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error('Fichier image invalide.'));
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
          canvas.width = Math.max(1, Math.round(img.width * ratio));
          canvas.height = Math.max(1, Math.round(img.height * ratio));
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  _persistRoleSession(sessionData) {
    if (!sessionData) return;
    localStorage.setItem('kouri_auth_session', JSON.stringify(sessionData));
    const role = sessionData.staff_role || sessionData.role || 'rider';
    if (this.isStaffRole(role)) {
      localStorage.setItem('kouri_admin_session', JSON.stringify(sessionData));
    } else if (role === 'driver') {
      localStorage.setItem('kouri_driver_session', JSON.stringify(sessionData));
    } else {
      localStorage.setItem('kouri_rider_session', JSON.stringify(sessionData));
    }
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
            .ilike('email', cleanEmail)
            .maybeSingle();
          kpProfile = remoteKp;
        } catch (e) {}

        // Also check if user exists in kouriplus_drivers when profile role is missing or driver
        let kpDriver = null;
        if (!kpProfile || kpProfile.role === 'driver') {
          try {
            const { data: remoteDrv } = await window.db
              .from('kouriplus_drivers')
              .select('id, user_id, email, full_name, phone, avatar_url, nif_cin, address, verification_status, status')
              .ilike('email', cleanEmail)
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle();
            kpDriver = remoteDrv;
          } catch (e) {}
        }

        const role = kpProfile?.role || (kpDriver ? 'driver' : null) || data.user.user_metadata?.role || 'rider';
        const sessionData = {
          id: kpProfile?.id || kpDriver?.user_id || data.user.id,
          email: cleanEmail,
          role,
          full_name: kpProfile?.full_name || kpDriver?.full_name || data.user.user_metadata?.full_name || 'Utilisateur KOURI',
          phone: kpProfile?.phone || kpDriver?.phone || data.user.user_metadata?.phone || '',
          language: kpProfile?.language || 'fr',
          currency: kpProfile?.currency || 'HTG',
          avatar_url: kpProfile?.avatar_url || kpDriver?.avatar_url || null,
          nif_cin: kpProfile?.nif_cin || kpDriver?.nif_cin || null,
          address: kpProfile?.address || kpDriver?.address || null
        };

        this._persistRoleSession(sessionData);
        if (sessionData.language) {
          localStorage.setItem('kouri_lang', sessionData.language);
          if (window.i18n) window.i18n.setLang(sessionData.language);
        }
        this.redirectByRole(role);
        return data;
      } catch (authErr) {
        // If Supabase auth fails or email unconfirmed, check kouriplus_profiles / kouriplus_drivers fallback
        console.warn('[KOURI Auth] Live auth notice:', authErr.message);
      }
    }

    // 2. Check kouriplus_staff (Employés & Rôles Admin) then kouriplus_profiles
    if (window.db) {
      let staffUser = null;
      try {
        const { data } = await window.db
          .from('kouriplus_staff')
          .select('*')
          .ilike('email', cleanEmail)
          .maybeSingle();
        staffUser = data;
      } catch (e) {}

      if (staffUser) {
        if (!staffUser.is_active) {
          throw new Error('Ce compte employé est désactivé. Contactez l\'administrateur.');
        }
        if (staffUser.password_hash) {
          const inputHash = await this.hashPassword(password);
          if (inputHash !== staffUser.password_hash) {
            throw new Error('Mot de passe incorrect.');
          }
        }
        if (window.db && window.db.auth) {
          try { await window.db.auth.signOut({ scope: 'local' }); } catch (e) {}
        }
        const staffSession = {
          id: staffUser.id,
          email: cleanEmail,
          role: staffUser.role,
          staff_role: staffUser.role,
          full_name: staffUser.full_name,
          phone: staffUser.phone || '',
          language: 'fr',
          currency: 'HTG'
        };
        this._persistRoleSession(staffSession);
        this.redirectByRole(staffUser.role);
        return { user: staffSession };
      }

      let dbUser = null;
      try {
        const { data } = await window.db
          .from('kouriplus_profiles')
          .select('*')
          .ilike('email', cleanEmail)
          .maybeSingle();
        dbUser = data;
      } catch (e) {}

      if (dbUser) {
        if (dbUser.password_hash) {
          const inputHash = await this.hashPassword(password);
          if (inputHash !== dbUser.password_hash) {
            throw new Error('Mot de passe incorrect.');
          }
        }

        // Clear any stale Supabase Auth session so an earlier user never hijacks this login
        if (window.db && window.db.auth) {
          try { await window.db.auth.signOut({ scope: 'local' }); } catch (e) {}
        }
        if (dbUser.role === 'driver') {
          localStorage.removeItem('kouri_driver_session');
        }

        const effectiveRole = dbUser.staff_role || dbUser.role || 'rider';
        const cleanUser = { ...dbUser, email: cleanEmail, role: effectiveRole };
        this._persistRoleSession(cleanUser);
        if (cleanUser.language) {
          localStorage.setItem('kouri_lang', cleanUser.language);
          if (window.i18n) window.i18n.setLang(cleanUser.language);
        }
        this.redirectByRole(effectiveRole);
        return { user: cleanUser };
      }

      // Fallback check: driver row exists directly in kouriplus_drivers without kouriplus_profiles row
      let dbDriver = null;
      try {
        const { data: drvRow } = await window.db
          .from('kouriplus_drivers')
          .select('*')
          .ilike('email', cleanEmail)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        dbDriver = drvRow;
      } catch (e) {}

      if (dbDriver) {
        if (window.db && window.db.auth) {
          try { await window.db.auth.signOut({ scope: 'local' }); } catch (e) {}
        }
        localStorage.removeItem('kouri_driver_session');
        const driverSession = {
          id: dbDriver.user_id || dbDriver.id,
          email: cleanEmail,
          role: 'driver',
          full_name: dbDriver.full_name || 'Chauffeur KOURI',
          phone: dbDriver.phone || '',
          language: 'fr',
          currency: 'HTG',
          avatar_url: dbDriver.avatar_url || null,
          nif_cin: dbDriver.nif_cin || null,
          address: dbDriver.address || null,
          verification_status: dbDriver.verification_status || dbDriver.status || 'pending'
        };
        this._persistRoleSession(driverSession);
        this.redirectByRole('driver');
        return { user: driverSession };
      }
    }

    // 3. Fallback Sign In — ONLY for explicit demo / admin test accounts
    const knownDemoEmails = [
      'pasaje@kouri.ht',
      'chofe@kouri.ht',
      'chauffeur@kouri.ht',
      'admin@kouri.ht',
      'cvisual@kouri.ht',
      'laurorejeanclarens0@gmail.com',
      'laurorejeanclarens9@gmail.com'
    ];
    if (!knownDemoEmails.includes(cleanEmail)) {
      throw new Error('Aucun compte trouvé avec cette adresse e-mail. Vérifiez vos identifiants.');
    }

    if (window.db && window.db.auth) {
      try { await window.db.auth.signOut({ scope: 'local' }); } catch (e) {}
    }

    let role = 'rider';
    if (cleanEmail.includes('admin') || cleanEmail === 'cvisual@kouri.ht' || cleanEmail === 'laurorejeanclarens0@gmail.com' || cleanEmail === 'laurorejeanclarens9@gmail.com') role = 'admin';
    else if (cleanEmail.includes('chofe') || cleanEmail.includes('chauffeur')) role = 'driver';

    const demoData = DEMO_USERS[role] || DEMO_USERS.rider;
    const sessionData = { ...demoData, email: cleanEmail };
    this._persistRoleSession(sessionData);
    this.redirectByRole(role);
    return { user: sessionData };
  }

  /**
   * Sign Up with Email, Password, Name, Phone, Identity & Role ('rider' or 'driver')
   */
  async signUp(email, password, { full_name, phone, role = 'rider', nif_cin = '', address = '', avatar_url = null, vehicle = null, documents = null }) {
    const cleanEmail = email.trim().toLowerCase();
    const lang = localStorage.getItem('kouri_lang') || 'fr';
    const password_hash = await this.hashPassword(password);
    let savedProfile = null;

    // 1. Insert directly into kouriplus_profiles in Supabase
    if (window.db) {
      try {
        const profilePayload = {
          email: cleanEmail,
          full_name,
          phone,
          role,
          language: lang,
          currency: 'HTG',
          password_hash,
          nif_cin: nif_cin || null,
          address: address || null
        };
        if (avatar_url) profilePayload.avatar_url = avatar_url;

        const { data: profData, error: profErr } = await window.db
          .from('kouriplus_profiles')
          .upsert(profilePayload, { onConflict: 'email' })
          .select()
          .maybeSingle();
        if (profErr) console.warn('kouriplus_profiles save warning:', profErr.message);
        savedProfile = profData;

        // If driver, register full dossier in kouriplus_drivers (status pending until Admin validates)
        if (role === 'driver') {
          const { error: drvErr } = await window.db.from('kouriplus_drivers').insert({
            user_id: savedProfile?.id || null,
            email: cleanEmail,
            full_name,
            phone,
            nif_cin: nif_cin || null,
            address: address || null,
            avatar_url: avatar_url || null,
            vehicle_make: vehicle?.make || 'Toyota',
            vehicle_model: vehicle?.model || 'Corolla',
            vehicle_year: vehicle?.year ? parseInt(vehicle.year, 10) : null,
            vehicle_plate: vehicle?.plate || 'EN-ATTENTE',
            vehicle_color: vehicle?.color || 'Standard',
            category: vehicle?.category || 'standard',
            license_number: vehicle?.license_number || null,
            doc_id_photo: documents?.id_photo || null,
            doc_license_photo: documents?.license_photo || null,
            doc_vehicle_photo: documents?.vehicle_photo || null,
            doc_plate_photo: documents?.plate_photo || null,
            doc_registration_photo: documents?.registration_photo || null,
            status: 'pending',
            verification_status: 'pending',
            rating: 5.0,
            total_rides: 0
          });
          if (drvErr) console.warn('kouriplus_drivers save warning:', drvErr.message);
        }
      } catch(e) {
        console.warn('kouriplus_profiles save notice:', e);
      }
    }

    const sendWelcomeBeforeRedirect = async () => {
      if (window.whatsappClient && phone) {
        const vehText = vehicle ? `${vehicle.make || ''} ${vehicle.model || ''}`.trim() : '';
        await Promise.race([
          window.whatsappClient.notifyWelcome({
            phone,
            full_name,
            role,
            email: cleanEmail,
            status: role === 'driver' ? 'pending' : 'approved',
            vehicle: vehText,
            plate: vehicle?.plate || ''
          }),
          new Promise(r => setTimeout(r, 1500))
        ]);
      }
    };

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
            nif_cin,
            address,
            avatar_url,
            verification_status: role === 'driver' ? 'pending' : 'approved',
            vehicle
          };
          this._persistRoleSession(sessionData);
          await sendWelcomeBeforeRedirect();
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
      nif_cin,
      address,
      avatar_url,
      verification_status: role === 'driver' ? 'pending' : 'approved',
      vehicle
    };
    this._persistRoleSession(sessionData);
    await sendWelcomeBeforeRedirect();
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
    const sessionKey = this.getSessionStorageKey();
    const currentSession = JSON.parse(localStorage.getItem(sessionKey) || localStorage.getItem('kouri_auth_session') || '{}');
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
    this._persistRoleSession(updated);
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

  _clearAllSessions() {
    ['kouri_auth_session', 'kouri_driver_session', 'kouri_rider_session', 'kouri_admin_session', 'kouri_pos_session'].forEach(k => {
      localStorage.removeItem(k);
    });
    this.currentUser = null;
    this.currentProfile = null;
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
    this._clearAllSessions();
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
    this._clearAllSessions();
    window.location.href = '/login.html';
  }

  /**
   * Redirect to target page based on role
   */
  redirectByRole(role) {
    if (role === 'comptable') {
      window.location.href = '/pages/admin/accounting.html';
    } else if (role === 'responsable_plaintes') {
      window.location.href = '/pages/admin/support.html';
    } else if (role === 'gestionnaire_afflux') {
      window.location.href = '/pages/admin/pricing.html';
    } else if (role === 'controleur') {
      window.location.href = '/pages/admin/drivers.html';
    } else if (role === 'admin' || role === 'manager') {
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
   * Page guard: Staff & Admin access check (supports admin, comptable, manager, gestionnaire_afflux, controleur)
   */
  async requireAdmin() {
    let { user, profile } = await this.getCurrentUser();
    if (!user) {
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

    let staffRole = profile?.staff_role || (this.isStaffRole(profile?.role) ? profile.role : null);
    if (!staffRole && window.db && user?.email) {
      try {
        const { data: st } = await window.db
          .from('kouriplus_staff')
          .select('role, is_active')
          .ilike('email', user.email.trim().toLowerCase())
          .maybeSingle();
        if (st && st.is_active) {
          staffRole = st.role;
        } else if (st && !st.is_active) {
          window.location.href = '/login.html';
          return false;
        }
      } catch (e) {}
    }

    const isAllowed = Boolean(staffRole) || (await this.isAdminEmail(user.email));
    if (!isAllowed) {
      window.location.href = '/pages/rider/home.html';
      return false;
    }

    return { user, profile, staffRole: staffRole || 'admin' };
  }
}

window.authService = new AuthService();
window.compressImageFile = (file, maxDim = 900, quality = 0.78) => window.authService.compressImageFile(file, maxDim, quality);
