  // ===== ระบบ: เข้าสู่ระบบและบัญชี — OTP เบอร์โทร, LINE/Google, ยินยอม PDPA, ออกจากระบบ, ลบบัญชี =====
  // ไฟล์นี้เป็นส่วนหนึ่งของ class Component — รวมเป็นไฟล์เดียวด้วย scripts/build.mjs (ดู src/app/component.js)

  login = prov => () => {
    if (this.state.api) return this.apiLogin(prov);
    this.setState({ guest: false, screen: 'home', sel: null });
    const P = { line: ['💚', ' · LINE'], google: ['✅', ' · Google'], wechat: ['💬', ' · WeChat'], phone: ['📱', ''] }[prov];
    this.toast(P[0], this.L10(this.S.loggedIn) + P[1], this.L10(this.S.loggedInSub));
  };

  apiLogin(prov) {
    const L = k => this.L10(this.S4[k]);
    if (prov === 'phone') return this.setState({ screen: 'otp' });
    if (!this.state.auth[prov]) return this.toast('⚙️', L('providerOff'), L('providerOffSub'));
    if (!this.state.consent) { this.setState({ screen: 'landing' }); return this.toast('☑️', L('needConsent'), L('needConsentSub')); }
    location.href = '/api/auth/oauth/' + prov + '/start?consent=1';
  }

  toggleConsent = () => this.setState(s => ({ consent: !s.consent, otpErr: '' }));

  sendOtp = async () => {
    const st = this.state;
    if (st.otpBusy) return;
    if (!st.consent) return this.setState({ otpErr: this.L10(this.S4.needConsent) });
    this.setState({ otpBusy: true, otpErr: '' });
    try {
      const d = await window.ZoodioApi.call('POST', '/api/auth/otp/request', { phone: st.phone });
      this.setState({ otpStep: 'code', otpCode: '', otpDev: d.devCode || '' });
    } catch (e) { this.setState({ otpErr: this.errText(e) }); }
    this.setState({ otpBusy: false });
  };

  verifyOtp = async () => {
    const st = this.state, A = window.ZoodioApi;
    if (st.otpBusy) return;
    const code = (st.otpCode || '').replace(/\D/g, '');
    if (code.length !== 6) return this.setState({ otpErr: this.errText({ code: 'bad_input' }) });
    this.setState({ otpBusy: true, otpErr: '' });
    try {
      const d = await A.call('POST', '/api/auth/otp/verify', { phone: st.phone, code, consent: st.consent === true });
      A.setToken(d.token);
      this.applyUser(d.user, null);
      this.setState({ otpStep: 'phone', otpCode: '', otpDev: '', otpBusy: false });
      await this.loadMe(true);
      return;
    } catch (e) { this.setState({ otpErr: this.errText(e) }); }
    this.setState({ otpBusy: false });
  };

  logout = () => {
    window.ZoodioApi.setToken('');
    this.setState({ user: null, today: null, guest: true, points: 0, visits: 0, checkins: [], checkinAt: {}, couponOpen: null, scanOn: false, screen: 'landing', sel: null });
    this.toast('👋', this.L10(this.S4.signedOut), '');
  };

  deleteAccount = async () => {
    if (!window.confirm(this.L10(this.S4.deleteConfirm))) return;
    try {
      await window.ZoodioApi.call('DELETE', '/api/me');
      this.logout();
      this.toast('🗑️', this.L10(this.S4.deleted), '');
    } catch (e) { this.toast('⚠️', this.L10(this.ERR.generic), this.errText(e)); }
  };
