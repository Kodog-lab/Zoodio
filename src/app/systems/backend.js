  // ===== ระบบ: เชื่อมต่อ server — ตรวจว่ามี /api, โหลดข้อมูลสมาชิก, ลิงก์เข้าสู่ระบบ/เช็คอินใน URL, ข้อมูลสดทุก 30 วิ =====
  // ไฟล์นี้เป็นส่วนหนึ่งของ class Component — รวมเป็นไฟล์เดียวด้วย scripts/build.mjs (ดู src/app/component.js)

  errText(e) {
    const c = (e && e.code) || '';
    let s = this.L10(this.ERR[c] || this.ERR[c === 'invalid_session' || c === 'expired_session' ? 'unauthorized' : 'generic']);
    if (c === 'otp_wrong' && e.data && e.data.triesLeft != null) s += ' (' + e.data.triesLeft + ')';
    if (c === 'rate_limited' && e.data && e.data.retryAfterSec) s += ' (' + Math.ceil(e.data.retryAfterSec / 60) + ' min)';
    if (!this.ERR[c] && c && c !== 'invalid_session' && c !== 'expired_session') s += ' [' + c + ']';
    return s;
  }

  async initBackend() {
    const A = window.ZoodioApi;
    if (!A || this.isEmbed() || /[?&]demo=1/.test(location.search) || location.protocol === 'file:') return;
    const live = await A.probe();
    if (!live) return;
    this.setState({ api: true, live, auth: live.auth || {}, guest: true, points: 0, visits: 0, checkins: [], checkinAt: {}, phone: '' });
    try { this.pendingCode = sessionStorage.getItem('zoodio.pendingCheckin') || null; } catch (e) {}
    this.readHash(true);
    window.addEventListener('hashchange', this.onHash);
    if (A.getToken()) await this.loadMe(this.justLoggedIn);
    else this.flushPending();
    this.livePoll = setInterval(() => this.refreshLive(), 30000);
  }

  onHash = () => this.readHash(false);

  clearHash() { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }

  readHash(initial) {
    const h = location.hash || '';
    let m;
    if ((m = /^#login=([^&]+)/.exec(h))) {
      window.ZoodioApi.setToken(decodeURIComponent(m[1])); this.clearHash();
      if (initial) this.justLoggedIn = true; else this.loadMe(true);
    } else if ((m = /^#login_error=([^&]+)/.exec(h))) {
      this.clearHash();
      this.toast('⚠️', this.L10(this.S4.loginFail), this.errText({ code: decodeURIComponent(m[1]) }));
    } else if ((m = /^#c=([^&]+)/.exec(h))) {
      this.pendingCode = decodeURIComponent(m[1]); this.clearHash();
      try { sessionStorage.setItem('zoodio.pendingCheckin', this.pendingCode); } catch (e) {}
      if (!initial) this.flushPending();
    }
  }

  flushPending() {
    const code = this.pendingCode;
    if (!code) return;
    if (!this.state.user) {
      this.setState({ screen: 'landing' });
      this.toast('🔐', this.L10(this.S.needLogin), this.L10(this.S4.loginToCheckin));
      return;
    }
    this.pendingCode = null;
    try { sessionStorage.removeItem('zoodio.pendingCheckin'); } catch (e) {}
    this.setState({ screen: 'checkin', sel: null });
    this.apiCheckin(code);
  }

  async refreshLive() {
    if (document.hidden || !this.state.api) return;
    const d = await window.ZoodioApi.probe();
    if (d) this.setState({ live: d, auth: d.auth || {} });
  }

  applyUser(u, today) {
    const s = { user: u, guest: false, points: u.points, visits: u.visits };
    if (today) {
      s.today = today;
      s.checkins = today.spots.map(x => x.id);
      s.checkinAt = {}; today.spots.forEach(x => { s.checkinAt[x.id] = x.at; });
    }
    this.setState(s);
  }

  async loadMe(announce) {
    const A = window.ZoodioApi, L = k => this.L10(this.S[k]);
    try {
      const d = await A.call('GET', '/api/me');
      this.applyUser(d.user, d.today);
      if (this.state.screen === 'landing' || this.state.screen === 'otp') this.setState({ screen: 'home', sel: null });
      if (announce) this.toast('✅', L('loggedIn'), L('loggedInSub'));
      this.flushPending();
    } catch (e) {
      if (e.status === 401) { A.setToken(''); this.setState({ user: null, guest: true }); }
      if (announce || e.status !== 401) this.toast('⚠️', this.L10(this.S4.loginFail), this.errText(e));
      if (e.status === 401) this.flushPending();
    }
  }
