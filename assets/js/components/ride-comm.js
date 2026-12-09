/**
 * ======================================================================
 * KOURI + — In-App Voice Call (WebRTC) & Real-Time Chat (ride-comm.js)
 * WhatsApp-style in-app voice calling & messaging over Supabase Realtime
 * Broadcast + persistent public.ride_messages history.
 * ======================================================================
 */

(function () {
  class KouriRideComm {
    constructor() {
      this.rideId = null;
      this.role = 'rider'; // 'rider' | 'driver'
      this.selfName = 'Utilisateur KOURI';
      this.selfAvatar = '';
      this.peerName = 'Chauffeur KOURI';
      this.peerAvatar = '';
      this.peerRoleLabel = 'KOURI +';
      this.channel = null;
      this.messages = [];
      this.unreadCount = 0;
      this.onBadgeUpdate = null;
      this.onDelayReceived = null;

      // WebRTC Call State
      this.pc = null;
      this.localStream = null;
      this.remoteAudio = null;
      this.callState = 'idle'; // 'idle' | 'calling' | 'ringing' | 'connected'
      this.isMuted = false;
      this.callTimerInterval = null;
      this.callSeconds = 0;
      this.pendingOffer = null;
      this.pendingIce = [];
      this.ringInterval = null;
      this.audioCtx = null;

      this._uiInjected = false;
    }

    _ensureUI() {
      if (this._uiInjected) return;
      this._uiInjected = true;

      const wrap = document.createElement('div');
      wrap.id = 'kouri-comm-root';
      wrap.innerHTML = `
        <!-- In-App Chat Modal -->
        <div id="kouri-chat-modal" style="display:none; position:fixed; inset:0; z-index:10020; background:rgba(0,0,0,0.78); backdrop-filter:blur(8px); align-items:center; justify-content:center; padding:12px;">
          <div style="width:100%; max-width:440px; height:min(620px, 88dvh); background:#0A0A0A; border:1px solid rgba(252,93,0,0.4); border-radius:24px; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 24px 60px rgba(0,0,0,0.85);">
            <!-- Chat Header -->
            <div style="padding:14px 16px; background:linear-gradient(135deg, #FC5D00 0%, #9E3800 100%); color:#FFFFFF; display:flex; align-items:center; justify-content:space-between; gap:10px;">
              <div style="display:flex; align-items:center; gap:10px; min-width:0;">
                <div style="width:40px; height:40px; border-radius:50%; background:rgba(0,0,0,0.35); border:1.5px solid rgba(255,255,255,0.45); display:flex; align-items:center; justify-content:center; font-weight:800; flex-shrink:0; overflow:hidden; position:relative;" id="kouri-chat-avatar">
                  <span id="kouri-chat-avatar-txt">K</span>
                  <img id="kouri-chat-avatar-img" src="" alt="" style="display:none; width:100%; height:100%; object-fit:cover;">
                </div>
                <div style="min-width:0;">
                  <div style="font-weight:800; font-size:0.95rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" id="kouri-chat-peer">KOURI +</div>
                  <div style="font-size:0.72rem; opacity:0.9;" id="kouri-chat-sub">Messagerie directe • En ligne</div>
                </div>
              </div>
              <div style="display:flex; align-items:center; gap:6px;">
                <button type="button" id="kouri-chat-call-btn" title="Appel vocal KOURI +" style="width:36px; height:36px; border-radius:50%; border:1px solid rgba(255,255,255,0.35); background:rgba(0,0,0,0.35); color:#FFFFFF; display:flex; align-items:center; justify-content:center; cursor:pointer;">
                  <i data-lucide="phone" style="width:16px; height:16px;"></i>
                </button>
                <button type="button" id="kouri-chat-close-btn" title="Fermer" style="width:36px; height:36px; border-radius:50%; border:none; background:rgba(0,0,0,0.28); color:#FFFFFF; display:flex; align-items:center; justify-content:center; cursor:pointer;">
                  <i data-lucide="x" style="width:18px; height:18px;"></i>
                </button>
              </div>
            </div>

            <!-- Messages List -->
            <div id="kouri-chat-messages" style="flex:1; overflow-y:auto; padding:14px; display:flex; flex-direction:column; gap:10px; background:#050505;"></div>

            <!-- Quick Reply Chips -->
            <div id="kouri-chat-quick" style="padding:8px 12px 4px; display:flex; gap:6px; overflow-x:auto; background:#0A0A0A; border-top:1px solid rgba(255,255,255,0.08);">
              <button type="button" class="kouri-quick-chip" data-msg="J'arrive dans 2 minutes" style="white-space:nowrap; padding:5px 10px; border-radius:9999px; border:1px solid rgba(252,93,0,0.4); background:rgba(252,93,0,0.12); color:#FFFFFF; font-size:0.74rem; cursor:pointer;">J'arrive dans 2 min</button>
              <button type="button" class="kouri-quick-chip" data-msg="Je suis devant l'entrée" style="white-space:nowrap; padding:5px 10px; border-radius:9999px; border:1px solid rgba(252,93,0,0.4); background:rgba(252,93,0,0.12); color:#FFFFFF; font-size:0.74rem; cursor:pointer;">Devant l'entrée</button>
              <button type="button" class="kouri-quick-chip" data-msg="D'accord, merci !" style="white-space:nowrap; padding:5px 10px; border-radius:9999px; border:1px solid rgba(252,93,0,0.4); background:rgba(252,93,0,0.12); color:#FFFFFF; font-size:0.74rem; cursor:pointer;">OK merci !</button>
            </div>

            <!-- Input Bar -->
            <form id="kouri-chat-form" style="padding:10px 12px 12px; background:#0A0A0A; display:flex; gap:8px; align-items:center;">
              <input type="text" id="kouri-chat-input" class="form-input" placeholder="Écrire un message..." autocomplete="off" style="flex:1; min-height:42px; border-radius:9999px; padding:8px 16px;">
              <button type="submit" style="width:42px; height:42px; border-radius:50%; border:none; background:var(--primary, #FC5D00); color:#FFFFFF; display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0;">
                <i data-lucide="send" style="width:17px; height:17px;"></i>
              </button>
            </form>
          </div>
        </div>

        <!-- In-App Voice Call Overlay (WhatsApp Style with KOURI+ Logo & Profile) -->
        <div id="kouri-call-overlay" style="display:none; position:fixed; inset:0; z-index:10040; background:linear-gradient(180deg, #FC5D00 0%, #5A2100 18%, #120600 42%, #000000 100%); align-items:center; justify-content:center; padding:24px;">
          <div style="width:100%; max-width:360px; text-align:center; color:#FFFFFF;">
            <div style="display:flex; flex-direction:column; align-items:center; gap:6px; margin-bottom:26px;">
              <img src="/assets/img/logo-white-trimmed.png" alt="KOURI +" style="height:44px; width:auto; object-fit:contain; filter:drop-shadow(0 4px 12px rgba(0,0,0,0.35));">
              <div style="font-size:0.72rem; font-weight:700; letter-spacing:1.2px; text-transform:uppercase; color:rgba(255,255,255,0.88);">
                Appel Audio Sécurisé
              </div>
            </div>
            <div style="width:116px; height:116px; border-radius:50%; background:rgba(0,0,0,0.55); border:3px solid #FC5D00; display:flex; align-items:center; justify-content:center; margin:0 auto 16px; font-size:2.4rem; font-weight:800; box-shadow:0 0 40px rgba(252,93,0,0.45); overflow:hidden; position:relative;" id="kouri-call-avatar">
              <span id="kouri-call-avatar-txt">K</span>
              <img id="kouri-call-avatar-img" src="" alt="" style="display:none; width:100%; height:100%; object-fit:cover;">
            </div>
            <h2 style="font-size:1.55rem; font-weight:800; margin:0 0 4px; color:#FFFFFF;" id="kouri-call-peer">Chauffeur KOURI</h2>
            <div style="font-size:0.8rem; font-weight:600; color:#FCD34D; margin-bottom:8px;" id="kouri-call-sub">KOURI +</div>
            <div style="font-size:0.95rem; color:#D4D4D8; margin-bottom:42px;" id="kouri-call-status">Appel en cours...</div>

            <!-- Outgoing / Connected Controls -->
            <div id="kouri-call-active-controls" style="display:flex; justify-content:center; gap:24px; align-items:center;">
              <button type="button" id="kouri-call-mute-btn" style="width:58px; height:58px; border-radius:50%; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.1); color:#FFFFFF; display:flex; align-items:center; justify-content:center; cursor:pointer;" title="Couper le micro">
                <i data-lucide="mic" style="width:22px; height:22px;"></i>
              </button>
              <button type="button" id="kouri-call-hangup-btn" style="width:68px; height:68px; border-radius:50%; border:none; background:#EF4444; color:#FFFFFF; display:flex; align-items:center; justify-content:center; cursor:pointer; box-shadow:0 10px 28px rgba(239,68,68,0.45);" title="Raccrocher">
                <i data-lucide="phone-off" style="width:26px; height:26px;"></i>
              </button>
            </div>

            <!-- Incoming Call Controls -->
            <div id="kouri-call-incoming-controls" style="display:none; justify-content:center; gap:32px; align-items:center;">
              <button type="button" id="kouri-call-reject-btn" style="width:66px; height:66px; border-radius:50%; border:none; background:#EF4444; color:#FFFFFF; display:flex; align-items:center; justify-content:center; cursor:pointer; box-shadow:0 10px 28px rgba(239,68,68,0.45);" title="Refuser">
                <i data-lucide="phone-off" style="width:26px; height:26px;"></i>
              </button>
              <button type="button" id="kouri-call-accept-btn" style="width:66px; height:66px; border-radius:50%; border:none; background:#10B981; color:#FFFFFF; display:flex; align-items:center; justify-content:center; cursor:pointer; box-shadow:0 10px 28px rgba(16,185,129,0.45);" title="Répondre">
                <i data-lucide="phone" style="width:26px; height:26px;"></i>
              </button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(wrap);

      this.remoteAudio = document.createElement('audio');
      this.remoteAudio.autoplay = true;
      this.remoteAudio.playsInline = true;
      document.body.appendChild(this.remoteAudio);

      document.getElementById('kouri-chat-close-btn')?.addEventListener('click', () => this.closeChat());
      document.getElementById('kouri-chat-call-btn')?.addEventListener('click', () => {
        this.closeChat();
        this.startCall();
      });

      document.querySelectorAll('.kouri-quick-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          const msg = btn.getAttribute('data-msg');
          if (msg) this.sendMessage(msg);
        });
      });

      document.getElementById('kouri-chat-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = document.getElementById('kouri-chat-input');
        const txt = inp?.value.trim();
        if (!txt) return;
        inp.value = '';
        this.sendMessage(txt);
      });

      document.getElementById('kouri-call-hangup-btn')?.addEventListener('click', () => this.hangupCall(true));
      document.getElementById('kouri-call-reject-btn')?.addEventListener('click', () => this.rejectCall());
      document.getElementById('kouri-call-accept-btn')?.addEventListener('click', () => this.acceptCall());
      document.getElementById('kouri-call-mute-btn')?.addEventListener('click', () => this.toggleMute());

      if (window.lucide) window.lucide.createIcons();
    }

    async attachRide({ rideId, role, selfName, selfAvatar = '', peerName, peerAvatar = '', peerRoleLabel = '', onBadgeUpdate, onDelayReceived }) {
      this._ensureUI();
      if (!rideId) return;

      const sameRide = this.rideId === rideId;
      this.rideId = rideId;
      this.role = role || this.role;
      this.selfName = selfName || this.selfName;
      if (selfAvatar) this.selfAvatar = selfAvatar;
      this.peerName = peerName || this.peerName;
      if (peerAvatar) this.peerAvatar = peerAvatar;
      if (peerRoleLabel) this.peerRoleLabel = peerRoleLabel;
      if (onBadgeUpdate) this.onBadgeUpdate = onBadgeUpdate;
      if (onDelayReceived) this.onDelayReceived = onDelayReceived;

      this._updatePeerLabels();
      if (sameRide && this.channel) return;

      this.detach();
      this.rideId = rideId;
      this.messages = [];
      this.unreadCount = 0;
      this._emitBadge();

      // Load persistent chat history from Supabase if real ride
      const isSim = String(rideId).startsWith('sim_ride_');
      if (!isSim && window.db) {
        try {
          const { data } = await window.db
            .from('ride_messages')
            .select('*')
            .eq('ride_id', rideId)
            .order('created_at', { ascending: true });
          if (Array.isArray(data)) {
            this.messages = data;
            this._renderMessages();
          }
        } catch (_) {}
      }

      if (window.db && !isSim) {
        this.channel = window.db
          .channel(`ride_comm_${rideId}`, { config: { broadcast: { self: false } } })
          .on('broadcast', { event: 'chat_msg' }, ({ payload }) => {
            if (!payload || payload.sender_role === this.role) return;
            this._handleIncomingMessage(payload);
          })
          .on('broadcast', { event: 'delay_alert' }, ({ payload }) => {
            if (!payload || payload.sender_role === this.role) return;
            this._handleIncomingDelay(payload);
          })
          .on('broadcast', { event: 'call_offer' }, ({ payload }) => {
            if (!payload || payload.from === this.role) return;
            this._onIncomingCallOffer(payload);
          })
          .on('broadcast', { event: 'call_answer' }, ({ payload }) => {
            if (!payload || payload.from === this.role) return;
            this._onCallAnswer(payload);
          })
          .on('broadcast', { event: 'call_ice' }, ({ payload }) => {
            if (!payload || payload.from === this.role) return;
            this._onCallIce(payload);
          })
          .on('broadcast', { event: 'call_hangup' }, ({ payload }) => {
            if (!payload || payload.from === this.role) return;
            this._onRemoteHangup();
          })
          .on('broadcast', { event: 'call_reject' }, ({ payload }) => {
            if (!payload || payload.from === this.role) return;
            this._onRemoteReject();
          })
          .subscribe();
      }
    }

    detach() {
      if (this.channel && window.db) {
        try { window.db.removeChannel(this.channel); } catch (_) {}
      }
      this.channel = null;
      this.hangupCall(false);
    }

    updatePeer({ peerName, peerAvatar, peerRoleLabel }) {
      if (peerName) this.peerName = peerName;
      if (peerAvatar) this.peerAvatar = peerAvatar;
      if (peerRoleLabel) this.peerRoleLabel = peerRoleLabel;
      this._updatePeerLabels();
    }

    _updatePeerLabels() {
      const initial = (this.peerName || 'K').trim().charAt(0).toUpperCase();
      const cp = document.getElementById('kouri-chat-peer');
      const cs = document.getElementById('kouri-chat-sub');
      const caTxt = document.getElementById('kouri-chat-avatar-txt');
      const caImg = document.getElementById('kouri-chat-avatar-img');
      const kp = document.getElementById('kouri-call-peer');
      const ks = document.getElementById('kouri-call-sub');
      const kaTxt = document.getElementById('kouri-call-avatar-txt');
      const kaImg = document.getElementById('kouri-call-avatar-img');

      if (cp) cp.textContent = this.peerName;
      if (cs) cs.textContent = `${this.peerRoleLabel || 'KOURI +'} • En ligne`;
      if (kp) kp.textContent = this.peerName;
      if (ks) ks.textContent = this.peerRoleLabel || (this.role === 'rider' ? 'Chauffeur KOURI +' : 'Passager KOURI +');

      if (caTxt) caTxt.textContent = initial;
      if (kaTxt) kaTxt.textContent = initial;

      const applyImg = (imgEl, txtEl) => {
        if (!imgEl || !txtEl) return;
        if (this.peerAvatar) {
          imgEl.src = this.peerAvatar;
          imgEl.style.display = 'block';
          txtEl.style.display = 'none';
          imgEl.onerror = () => {
            imgEl.style.display = 'none';
            txtEl.style.display = 'inline';
          };
        } else {
          imgEl.style.display = 'none';
          txtEl.style.display = 'inline';
        }
      };
      applyImg(caImg, caTxt);
      applyImg(kaImg, kaTxt);
    }

    _emitBadge() {
      if (typeof this.onBadgeUpdate === 'function') {
        this.onBadgeUpdate(this.unreadCount);
      }
    }

    openChat() {
      this._ensureUI();
      this._updatePeerLabels();
      this.unreadCount = 0;
      this._emitBadge();
      this._renderMessages();
      const modal = document.getElementById('kouri-chat-modal');
      if (modal) modal.style.display = 'flex';
      if (window.lucide) window.lucide.createIcons();
      setTimeout(() => document.getElementById('kouri-chat-input')?.focus(), 80);
    }

    closeChat() {
      const modal = document.getElementById('kouri-chat-modal');
      if (modal) modal.style.display = 'none';
    }

    _renderMessages() {
      const box = document.getElementById('kouri-chat-messages');
      if (!box) return;
      if (!this.messages.length) {
        box.innerHTML = `<div style="margin:auto; text-align:center; color:#71717A; font-size:0.82rem; padding:24px;">Aucun message pour le moment.<br>Envoyez un message direct à ${this.peerName}.</div>`;
        return;
      }

      box.innerHTML = this.messages.map(m => {
        const isMe = m.sender_role === this.role;
        const isDelay = m.msg_type === 'delay';
        const timeStr = new Date(m.created_at || Date.now()).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        if (isDelay) {
          return `
            <div style="align-self:center; max-width:90%; background:rgba(245,158,11,0.16); border:1px solid rgba(245,158,11,0.45); color:#FCD34D; padding:8px 12px; border-radius:12px; font-size:0.8rem; text-align:center;">
              <strong>⚠️ Retard signalé :</strong> ${this._esc(m.message)}
              <div style="font-size:0.65rem; opacity:0.75; margin-top:2px;">${timeStr}</div>
            </div>
          `;
        }
        return `
          <div style="align-self:${isMe ? 'flex-end' : 'flex-start'}; max-width:80%; background:${isMe ? '#FC5D00' : '#1A1A1A'}; color:#FFFFFF; padding:9px 13px; border-radius:${isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px'}; border:${isMe ? 'none' : '1px solid rgba(255,255,255,0.1)'}; font-size:0.86rem; line-height:1.4;">
            <div>${this._esc(m.message)}</div>
            <div style="font-size:0.64rem; opacity:0.75; text-align:right; margin-top:3px;">${timeStr}</div>
          </div>
        `;
      }).join('');
      box.scrollTop = box.scrollHeight;
    }

    _esc(s) {
      return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    async sendMessage(text, msgType = 'text') {
      if (!this.rideId || !text) return;
      const msgObj = {
        ride_id: this.rideId,
        sender_role: this.role,
        sender_name: this.selfName,
        message: text,
        msg_type: msgType,
        created_at: new Date().toISOString()
      };
      this.messages.push(msgObj);
      this._renderMessages();

      const isSim = String(this.rideId).startsWith('sim_ride_');
      if (!isSim && window.db) {
        try { await window.db.from('ride_messages').insert(msgObj); } catch (_) {}
      }
      if (this.channel) {
        try { await this.channel.send({ type: 'broadcast', event: 'chat_msg', payload: msgObj }); } catch (_) {}
      }
    }

    async sendDelayNotice(reason) {
      if (!reason) return;
      await this.sendMessage(reason, 'delay');
      if (this.channel) {
        try {
          await this.channel.send({
            type: 'broadcast',
            event: 'delay_alert',
            payload: { sender_role: this.role, reason, created_at: new Date().toISOString() }
          });
        } catch (_) {}
      }
    }

    _handleIncomingMessage(payload) {
      this.messages.push(payload);
      const modal = document.getElementById('kouri-chat-modal');
      const isOpen = modal && modal.style.display === 'flex';
      if (isOpen) {
        this._renderMessages();
      } else {
        this.unreadCount++;
        this._emitBadge();
        if (window.showToast) {
          window.showToast('info', `Message de ${this.peerName}`, payload.message);
        }
      }
      if (payload.msg_type === 'delay' && typeof this.onDelayReceived === 'function') {
        this.onDelayReceived(payload.message);
      }
    }

    _handleIncomingDelay(payload) {
      if (typeof this.onDelayReceived === 'function') {
        this.onDelayReceived(payload.reason);
      }
      if (window.showToast) {
        window.showToast('warning', 'Retard signalé', `${this.peerName} : ${payload.reason}`);
      }
    }

    // ------------------------------------------------------------------
    // WebRTC In-App Audio Calling (WhatsApp-style)
    // ------------------------------------------------------------------
    _playTone(freq = 440, durMs = 450) {
      try {
        if (!this.audioCtx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) this.audioCtx = new AC();
        }
        if (!this.audioCtx) return;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.06, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + durMs / 1000);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start();
        osc.stop(this.audioCtx.currentTime + durMs / 1000);
      } catch (_) {}
    }

    _startRingtone(isIncoming = false) {
      this._stopRingtone();
      this._playTone(isIncoming ? 523 : 440, 420);
      this.ringInterval = setInterval(() => {
        this._playTone(isIncoming ? 587 : 440, 420);
      }, 1800);
    }

    _stopRingtone() {
      if (this.ringInterval) {
        clearInterval(this.ringInterval);
        this.ringInterval = null;
      }
    }

    _showCallOverlay(mode, statusText) {
      this._ensureUI();
      this._updatePeerLabels();
      const overlay = document.getElementById('kouri-call-overlay');
      const statusEl = document.getElementById('kouri-call-status');
      const activeCtrl = document.getElementById('kouri-call-active-controls');
      const incCtrl = document.getElementById('kouri-call-incoming-controls');
      if (statusEl) statusEl.textContent = statusText;
      if (activeCtrl) activeCtrl.style.display = mode === 'incoming' ? 'none' : 'flex';
      if (incCtrl) incCtrl.style.display = mode === 'incoming' ? 'flex' : 'none';
      if (overlay) overlay.style.display = 'flex';
      if (window.lucide) window.lucide.createIcons();
    }

    _createPeerConnection() {
      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      });
      pc.onicecandidate = (ev) => {
        if (ev.candidate && this.channel) {
          this.channel.send({
            type: 'broadcast',
            event: 'call_ice',
            payload: { from: this.role, candidate: ev.candidate }
          });
        }
      };
      pc.ontrack = (ev) => {
        if (this.remoteAudio && ev.streams && ev.streams[0]) {
          this.remoteAudio.srcObject = ev.streams[0];
        }
      };
      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') {
          this._stopRingtone();
          this.callState = 'connected';
          this._startCallTimer();
        } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed' || pc.connectionState === 'closed') {
          this.hangupCall(false);
        }
      };
      return pc;
    }

    async startCall() {
      if (!this.rideId) {
        if (window.showToast) window.showToast('info', 'Appel KOURI +', 'Acceptez ou démarrez une course pour appeler.');
        return;
      }
      this._ensureUI();
      this.callState = 'calling';
      this.isMuted = false;
      this.pendingIce = [];
      this._showCallOverlay('outgoing', `Appel de ${this.peerName}...`);
      this._startRingtone(false);

      const isSim = String(this.rideId).startsWith('sim_ride_');
      if (isSim) {
        // Simulation preview mode
        setTimeout(() => {
          if (this.callState === 'calling') {
            this._stopRingtone();
            this.callState = 'connected';
            this._startCallTimer();
          }
        }, 2500);
        return;
      }

      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Microphone non supporté sur cet appareil.');
        }
        this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        this.pc = this._createPeerConnection();
        this.localStream.getTracks().forEach(t => this.pc.addTrack(t, this.localStream));

        const offer = await this.pc.createOffer();
        await this.pc.setLocalDescription(offer);

        if (this.channel) {
          await this.channel.send({
            type: 'broadcast',
            event: 'call_offer',
            payload: { from: this.role, callerName: this.selfName, callerAvatar: this.selfAvatar, sdp: offer }
          });
        }
      } catch (err) {
        this.hangupCall(true);
        if (window.showToast) {
          window.showToast('error', 'Appel impossible', err.message || 'Activez le microphone ou utilisez le chat intégré.');
        }
      }
    }

    _onIncomingCallOffer(payload) {
      if (this.callState !== 'idle') return;
      this.pendingOffer = payload.sdp;
      this.pendingIce = [];
      if (payload.callerName) {
        this.peerName = payload.callerName;
      }
      if (payload.callerAvatar) {
        this.peerAvatar = payload.callerAvatar;
      }
      this.callState = 'ringing';
      this._showCallOverlay('incoming', 'Appel audio entrant KOURI +...');
      this._startRingtone(true);
    }

    async acceptCall() {
      this._stopRingtone();
      if (!this.pendingOffer) {
        this.hangupCall(true);
        return;
      }
      this._showCallOverlay('outgoing', 'Connexion audio...');
      try {
        this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        this.pc = this._createPeerConnection();
        this.localStream.getTracks().forEach(t => this.pc.addTrack(t, this.localStream));

        await this.pc.setRemoteDescription(new RTCSessionDescription(this.pendingOffer));
        for (const ice of this.pendingIce) {
          try { await this.pc.addIceCandidate(new RTCIceCandidate(ice)); } catch (_) {}
        }
        this.pendingIce = [];

        const answer = await this.pc.createAnswer();
        await this.pc.setLocalDescription(answer);

        if (this.channel) {
          await this.channel.send({
            type: 'broadcast',
            event: 'call_answer',
            payload: { from: this.role, sdp: answer }
          });
        }
        this.callState = 'connected';
        this._startCallTimer();
      } catch (err) {
        this.hangupCall(true);
        if (window.showToast) window.showToast('error', 'Erreur audio', err.message || 'Microphone non disponible.');
      }
    }

    async _onCallAnswer(payload) {
      if (!this.pc || !payload.sdp) return;
      this._stopRingtone();
      try {
        await this.pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
        for (const ice of this.pendingIce) {
          try { await this.pc.addIceCandidate(new RTCIceCandidate(ice)); } catch (_) {}
        }
        this.pendingIce = [];
        this.callState = 'connected';
        this._startCallTimer();
      } catch (_) {}
    }

    async _onCallIce(payload) {
      if (!payload.candidate) return;
      if (this.pc && this.pc.remoteDescription) {
        try { await this.pc.addIceCandidate(new RTCIceCandidate(payload.candidate)); } catch (_) {}
      } else {
        this.pendingIce.push(payload.candidate);
      }
    }

    rejectCall() {
      if (this.channel) {
        try { this.channel.send({ type: 'broadcast', event: 'call_reject', payload: { from: this.role } }); } catch (_) {}
      }
      this.hangupCall(false);
    }

    _onRemoteReject() {
      this.hangupCall(false);
      if (window.showToast) window.showToast('info', 'Appel refusé', `${this.peerName} n'a pas pu répondre.`);
    }

    _onRemoteHangup() {
      this.hangupCall(false);
      if (window.showToast) window.showToast('info', 'Appel terminé', `Fin de l'appel avec ${this.peerName}.`);
    }

    toggleMute() {
      this.isMuted = !this.isMuted;
      if (this.localStream) {
        this.localStream.getAudioTracks().forEach(t => { t.enabled = !this.isMuted; });
      }
      const btn = document.getElementById('kouri-call-mute-btn');
      if (btn) {
        btn.style.background = this.isMuted ? '#FC5D00' : 'rgba(255,255,255,0.1)';
        btn.innerHTML = `<i data-lucide="${this.isMuted ? 'mic-off' : 'mic'}" style="width:22px; height:22px;"></i>`;
        if (window.lucide) window.lucide.createIcons();
      }
    }

    _startCallTimer() {
      if (this.callTimerInterval) clearInterval(this.callTimerInterval);
      this.callSeconds = 0;
      const el = document.getElementById('kouri-call-status');
      if (el) el.textContent = 'Connecté • 00:00';
      this.callTimerInterval = setInterval(() => {
        this.callSeconds++;
        const m = String(Math.floor(this.callSeconds / 60)).padStart(2, '0');
        const s = String(this.callSeconds % 60).padStart(2, '0');
        if (el) el.textContent = `Connecté • ${m}:${s}`;
      }, 1000);
    }

    hangupCall(notifyPeer = true) {
      this._stopRingtone();
      if (this.callTimerInterval) {
        clearInterval(this.callTimerInterval);
        this.callTimerInterval = null;
      }
      if (notifyPeer && this.channel && this.callState !== 'idle') {
        try { this.channel.send({ type: 'broadcast', event: 'call_hangup', payload: { from: this.role } }); } catch (_) {}
      }
      if (this.pc) {
        try { this.pc.close(); } catch (_) {}
        this.pc = null;
      }
      if (this.localStream) {
        this.localStream.getTracks().forEach(t => t.stop());
        this.localStream = null;
      }
      this.pendingOffer = null;
      this.pendingIce = [];
      this.callState = 'idle';
      const overlay = document.getElementById('kouri-call-overlay');
      if (overlay) overlay.style.display = 'none';
    }
  }

  window.kouriComm = new KouriRideComm();
})();
