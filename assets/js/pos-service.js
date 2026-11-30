/**
 * ======================================================================
 * KOURI — Point de Vente (POS / Agent Cash Recharge) Service
 * Manages physical cash recharge points, agent commissions,
 * direct client deposits, PIN validation, and wallet balance updates.
 * ======================================================================
 */

class PosService {
  constructor() {
    this.cachedAgents = null;
    this.cachedRecharges = null;
  }

  /**
   * Fetch all POS Agents from Supabase kouriplus_settings
   */
  async getAgents() {
    if (window.db) {
      try {
        const { data, error } = await window.db
          .from('kouriplus_settings')
          .select('value')
          .eq('key', 'pos_agents')
          .maybeSingle();

        if (data && Array.isArray(data.value)) {
          this.cachedAgents = data.value;
          localStorage.setItem('kouri_pos_agents_cache', JSON.stringify(data.value));
          return data.value;
        }
      } catch (err) {
        console.warn('[POS] Failed to fetch agents from DB:', err.message);
      }
    }

    const local = localStorage.getItem('kouri_pos_agents_cache');
    if (local) {
      try { return JSON.parse(local); } catch (e) {}
    }
    return [];
  }

  /**
   * Save / Update full list of POS Agents
   */
  async saveAgents(agentsList) {
    this.cachedAgents = agentsList;
    localStorage.setItem('kouri_pos_agents_cache', JSON.stringify(agentsList));

    if (window.db) {
      try {
        await window.db
          .from('kouriplus_settings')
          .upsert({
            key: 'pos_agents',
            value: agentsList,
            updated_at: new Date().toISOString()
          }, { onConflict: 'key' });
      } catch (err) {
        console.error('[POS] Failed to persist agents to DB:', err);
      }
    }
    return agentsList;
  }

  /**
   * Add a new POS Agent
   */
  async addAgent(agentData) {
    const agents = await this.getAgents();
    const newAgent = {
      id: 'pos_' + Date.now(),
      code: (agentData.code || 'POS-' + Math.floor(1000 + Math.random() * 9000)).toUpperCase(),
      name: agentData.name || 'Nouveau Point de Vente',
      phone: agentData.phone || '',
      email: agentData.email || '',
      pin: agentData.pin || '1234',
      location: agentData.location || 'Port-au-Prince, Haïti',
      balance: parseFloat(agentData.balance) || 50000,
      total_recharged: 0,
      recharge_count: 0,
      commission_rate: parseFloat(agentData.commission_rate) || 0.03,
      commission_earned: 0,
      status: 'active',
      created_at: new Date().toISOString()
    };
    agents.unshift(newAgent);
    await this.saveAgents(agents);
    return newAgent;
  }

  /**
   * Update a POS Agent's status or details
   */
  async updateAgent(agentId, updates) {
    const agents = await this.getAgents();
    const idx = agents.findIndex(a => a.id === agentId);
    if (idx !== -1) {
      agents[idx] = { ...agents[idx], ...updates, updated_at: new Date().toISOString() };
      await this.saveAgents(agents);
      return agents[idx];
    }
    return null;
  }

  /**
   * Authenticate POS Agent by Code/Email and PIN
   */
  async loginAgent(identifier, pin) {
    const cleanId = String(identifier).trim().toUpperCase();
    const cleanEmail = String(identifier).trim().toLowerCase();
    const agents = await this.getAgents();

    const agent = agents.find(a => 
      (a.code.toUpperCase() === cleanId || a.email.toLowerCase() === cleanEmail || a.phone.replace(/\D/g, '') === cleanId.replace(/\D/g, ''))
      && String(a.pin) === String(pin)
    );

    if (agent) {
      if (agent.status !== 'active') {
        throw new Error('Ce Point de Vente est actuellement suspendu. Contactez le support administrateur.');
      }
      localStorage.setItem('kouri_pos_session', JSON.stringify(agent));
      return agent;
    }
    throw new Error('Code Agent ou code PIN incorrect.');
  }

  getActiveAgent() {
    try {
      const data = localStorage.getItem('kouri_pos_session');
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  }

  logoutAgent() {
    localStorage.removeItem('kouri_pos_session');
    window.location.href = '/pages/pos/login.html';
  }

  /**
   * Get all POS Recharges
   */
  async getRecharges() {
    if (window.db) {
      try {
        const { data, error } = await window.db
          .from('kouriplus_settings')
          .select('value')
          .eq('key', 'pos_recharges')
          .maybeSingle();

        if (data && Array.isArray(data.value)) {
          this.cachedRecharges = data.value;
          localStorage.setItem('kouri_pos_recharges_cache', JSON.stringify(data.value));
          return data.value;
        }
      } catch (err) {
        console.warn('[POS] Failed to fetch recharges from DB:', err.message);
      }
    }

    const local = localStorage.getItem('kouri_pos_recharges_cache');
    if (local) {
      try { return JSON.parse(local); } catch (e) {}
    }
    return [];
  }

  async saveRecharges(rechargesList) {
    this.cachedRecharges = rechargesList;
    localStorage.setItem('kouri_pos_recharges_cache', JSON.stringify(rechargesList));

    if (window.db) {
      try {
        await window.db
          .from('kouriplus_settings')
          .upsert({
            key: 'pos_recharges',
            value: rechargesList,
            updated_at: new Date().toISOString()
          }, { onConflict: 'key' });
      } catch (err) {
        console.error('[POS] Failed to persist recharges to DB:', err);
      }
    }
    return rechargesList;
  }

  /**
   * Direct Cash Recharge performed by POS Agent
   */
  async executeDirectRecharge({ posId, clientPhone, clientName, amount }) {
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) throw new Error('Montant invalide.');
    if (!clientPhone) throw new Error('Numéro de téléphone client requis.');

    const agents = await this.getAgents();
    const agent = agents.find(a => a.id === posId || a.code === posId);
    if (!agent) throw new Error('Point de Vente non trouvé.');

    const cleanPhone = clientPhone.trim();
    const cleanPhoneDigits = cleanPhone.replace(/\D/g, '');

    // 1. Credit the client's wallet in kouriplus_profiles
    let creditedUser = null;
    if (window.db) {
      try {
        // Find profile by phone or email
        const { data: profiles } = await window.db
          .from('kouriplus_profiles')
          .select('*');

        const target = (profiles || []).find(p => {
          const pDigits = (p.phone || '').replace(/\D/g, '');
          return pDigits.includes(cleanPhoneDigits) || (cleanPhoneDigits.length >= 8 && pDigits.endsWith(cleanPhoneDigits.slice(-8)));
        });

        if (target) {
          const newBal = (parseFloat(target.wallet_balance) || 0) + numAmount;
          await window.db
            .from('kouriplus_profiles')
            .update({ wallet_balance: newBal, updated_at: new Date().toISOString() })
            .eq('id', target.id);
          creditedUser = target;
        }
      } catch (e) {
        console.warn('[POS] Profile update notice:', e.message);
      }
    }

    // 2. Calculate agent commission
    const commission = Math.round(numAmount * (agent.commission_rate || 0.03));
    agent.total_recharged = (agent.total_recharged || 0) + numAmount;
    agent.recharge_count = (agent.recharge_count || 0) + 1;
    agent.commission_earned = (agent.commission_earned || 0) + commission;
    agent.balance = Math.max(0, (agent.balance || 0) - numAmount);
    await this.saveAgents(agents);

    // 3. Log recharge record
    const recharges = await this.getRecharges();
    const txId = 'POS-TX-' + Math.floor(100000 + Math.random() * 900000);
    const newTx = {
      id: txId,
      pos_id: agent.id,
      pos_code: agent.code,
      pos_name: agent.name,
      rider_phone: cleanPhone,
      rider_name: clientName || creditedUser?.full_name || 'Client KOURI',
      amount: numAmount,
      commission_amount: commission,
      status: 'completed',
      method: 'direct_cash',
      created_at: new Date().toISOString(),
      validated_at: new Date().toISOString()
    };
    recharges.unshift(newTx);
    await this.saveRecharges(recharges);

    // 4. Record into kouriplus_payments for central audit
    if (window.db) {
      try {
        await window.db.from('kouriplus_payments').insert({
          amount: numAmount,
          currency: 'HTG',
          method: 'pos_cash',
          reference_id: txId,
          transaction_id: 'CASH-' + Date.now(),
          payer_phone: cleanPhone,
          status: 'completed',
          purpose: 'topup',
          credited: true
        });
      } catch (e) {}
    }

    return newTx;
  }

  /**
   * Client-initiated Recharge Request (creates pending PIN)
   */
  async createClientRechargeRequest({ clientPhone, clientName, amount, posCode = null }) {
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) throw new Error('Montant invalide.');
    if (!clientPhone) throw new Error('Numéro de téléphone requis.');

    const pin = String(Math.floor(100000 + Math.random() * 900000));
    const recharges = await this.getRecharges();
    const txId = 'PIN-' + Math.floor(10000 + Math.random() * 90000);

    const pendingTx = {
      id: txId,
      pos_code: posCode || 'ANY',
      rider_phone: clientPhone.trim(),
      rider_name: clientName || 'Client KOURI',
      amount: numAmount,
      pin_code: pin,
      status: 'pending',
      method: 'client_pin_request',
      created_at: new Date().toISOString()
    };
    recharges.unshift(pendingTx);
    await this.saveRecharges(recharges);
    return pendingTx;
  }

  /**
   * POS Agent Validates Client's 6-digit PIN
   */
  async validateClientPin({ posId, pinCode }) {
    const cleanPin = String(pinCode).trim().replace(/\s+/g, '');
    const recharges = await this.getRecharges();
    const tx = recharges.find(r => r.status === 'pending' && r.pin_code === cleanPin);

    if (!tx) {
      throw new Error('Code PIN introuvable ou déjà validé.');
    }

    // Execute direct recharge
    const result = await this.executeDirectRecharge({
      posId,
      clientPhone: tx.rider_phone,
      clientName: tx.rider_name,
      amount: tx.amount
    });

    tx.status = 'completed';
    tx.validated_at = new Date().toISOString();
    tx.pos_id = posId;
    await this.saveRecharges(recharges);

    return result;
  }
}

window.posService = new PosService();
