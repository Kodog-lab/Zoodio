  // ===== ระบบ: เช็คอินด้วย QR และคูปอง — กล้องสแกน, เช็คอิน, แลกคูปอง, QR สมาชิก/คูปอง =====
  // ไฟล์นี้เป็นส่วนหนึ่งของ class Component — รวมเป็นไฟล์เดียวด้วย scripts/build.mjs (ดู src/app/component.js)

  setScanVideo = el => {
    if (this.scanStop) { this.scanStop(); this.scanStop = null; }
    if (!el) return;
    this.scanStop = window.ZoodioApi.startScanner(el,
      text => { this.scanStop = null; this.setState({ scanOn: false }); this.apiCheckin(text); },
      err => { this.scanStop = null; this.setState({ scanOn: false, scanErr: this.errText(err) }); });
  };

  async apiCheckin(text) {
    const st = this.state, L = o => this.L10(o);
    if (!st.user) { this.pendingCode = text; return this.flushPending(); }
    if (this.checkinBusy) return;
    this.checkinBusy = true;
    this.setState({ scanErr: '' });
    const body = { code: String(text || '').trim() };
    if (st.locMode === 'gps') { body.lat = st.you[0]; body.lng = st.you[1]; }
    try {
      const d = await window.ZoodioApi.call('POST', '/api/checkin', body);
      this.applyUser(d.user, d.today);
      const p = this.getPlace(d.placeId), name = p ? L(p.n) : d.placeId, n = d.today.spots.length;
      if (d.status === 'already') this.toast('ℹ️', L(this.S4.already), name);
      else if (d.gainedPoint) this.toast('⭐', L({ th: 'ครบ 3 จุดแล้ว รับ 1 แต้ม!', en: '3 spots done — 1 point earned!', zh: '完成3点，获得1积分！' }), L({ th: 'มาครบ 3 ครั้งเมื่อไหร่ รับส่วนลดค่าเข้า 10%', en: 'Visit 3 times to unlock 10% off entry', zh: '到访满3次可享门票9折' }));
      else this.toast('✅', L({ th: 'เช็คอินสำเร็จ: ', en: 'Checked in: ', zh: '打卡成功：' }) + name, d.today.points >= 1 ? L(this.S4.maxToday) : L({ th: 'อีก ' + (3 - n) + ' จุดได้ 1 แต้ม', en: (3 - n) + ' more spots for a point', zh: '再打卡' + (3 - n) + '个点得1分' }));
    } catch (e) {
      this.setState({ scanErr: this.errText(e) });
      this.toast('⚠️', L(this.S4.checkinFail), this.errText(e));
    }
    this.checkinBusy = false;
  }

  async apiRedeem(c) {
    const L = o => this.L10(o);
    if (!this.state.user) return this.toast('🔐', L(this.S.needLogin), L(this.S.needLoginSub));
    if (this.redeemBusy) return;
    if (!window.confirm(L(this.S4.redeemConfirm) + '\n' + L(c.n) + ' · ' + this.F('cost', { n: c.cost }))) return;
    this.redeemBusy = true;
    try {
      const d = await window.ZoodioApi.call('POST', '/api/redeem', { couponId: c.id });
      this.applyUser(d.user, null);
      this.setState({ couponOpen: d.coupon.code });
      this.toast('🎉', L({ th: 'แลกคูปองแล้ว', en: 'Coupon redeemed', zh: '兑换成功' }), L(c.n));
    } catch (e) { this.toast('⚠️', L(this.S4.redeemFail), this.errText(e)); }
    this.redeemBusy = false;
  }

  // วาด QR จริง (โหลดไลบรารีครั้งเดียว ถ้าโหลดไม่ได้ก็ไม่ลองซ้ำทุกวินาที)
  paintQr(canvas, text, color) {
    const A = window.ZoodioApi;
    if (!canvas || !text || !A) return false;
    if (canvas.getAttribute('data-qr') === text) return true;
    if (window.qrcode) return A.drawQr(canvas, text, color);
    if (!this.qrLoading && !this.qrFailed) {
      this.qrLoading = true;
      A.loadQr().then(() => { this.qrLoading = false; this.forceUpdate(); }).catch(() => { this.qrLoading = false; this.qrFailed = true; });
    }
    return false;
  }

  setCouponQr = el => { this.couponQrEl = el; this.drawCouponQr(); };

  drawCouponQr() {
    const el = this.couponQrEl, code = this.state.couponOpen;
    if (el && code) this.paintQr(el, code, '#A80F52');
  }

  drawQr() {
    const c = this.qrEl; if (!c) return;
    const u = this.state.user;
    if (u && u.memberQr && this.paintQr(c, u.memberQr)) return; // QR สมาชิกจริง (พนักงานสแกนได้)
    if (!c.getAttribute('data-qr') && c.getAttribute('data-demo')) return;
    c.removeAttribute('data-qr'); c.setAttribute('data-demo', '1');
    const x = c.getContext('2d'), n = 21, s = c.width / n;
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#24382C';
    let seed = 7;
    const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (rnd() > 0.5) x.fillRect(a * s, b * s, s, s);
    const eye = (ox, oy) => {
      x.fillStyle = '#fff'; x.fillRect(ox * s, oy * s, 7 * s, 7 * s);
      x.fillStyle = '#24382C'; x.fillRect(ox * s, oy * s, 7 * s, 7 * s);
      x.fillStyle = '#fff'; x.fillRect((ox + 1) * s, (oy + 1) * s, 5 * s, 5 * s);
      x.fillStyle = '#24382C'; x.fillRect((ox + 2) * s, (oy + 2) * s, 3 * s, 3 * s);
    };
    eye(0, 0); eye(14, 0); eye(0, 14);
  }

  setQr = el => { this.qrEl = el; if (el) this.drawQr(); };

  doScan = () => {
    if (this.state.guest) { this.toast('🔐', this.L10(this.S.needLogin), this.L10(this.S.needLoginSub)); return; }
    if (this.state.api) return this.setState(s => ({ scanOn: !s.scanOn, scanErr: '' }));
    const done = this.state.checkins;
    const next = this.PLACES.filter(p => p.zone < 3 && done.indexOf(p.id) < 0)[0];
    if (!next) return;
    const list = done.concat([next.id]);
    const gained = list.length === 3;
    this.setState(s => ({ checkins: list, points: gained ? s.points + 1 : s.points }));
    if (gained) this.toast('⭐', this.L10({ th: 'ครบ 3 จุดแล้ว รับ 1 แต้ม!', en: '3 spots done — 1 point earned!', zh: '完成3点，获得1积分！' }), this.L10({ th: 'มาครบ 3 ครั้งเมื่อไหร่ รับส่วนลดค่าเข้า 10%', en: 'Visit 3 times to unlock 10% off entry', zh: '到访满3次可享门票9折' }));
    else this.toast('✅', this.L10({ th: 'เช็คอินสำเร็จ: ', en: 'Checked in: ', zh: '打卡成功：' }) + this.L10(next.n), this.L10({ th: 'อีก ' + (3 - list.length) + ' จุดได้ 1 แต้ม', en: (3 - list.length) + ' more spots for a point', zh: '再打卡' + (3 - list.length) + '个点得1分' }));
  };

  redeem = c => () => {
    if (this.state.guest) { this.toast('🔐', this.L10(this.S.needLogin), this.L10(this.S.needLoginSub)); return; }
    if (this.state.api) return this.apiRedeem(c);
    if (this.state.points < c.cost) return;
    this.setState(s => ({ points: s.points - c.cost }));
    this.toast('🎉', this.L10({ th: 'แลกคูปองแล้ว', en: 'Coupon redeemed', zh: '兑换成功' }), this.L10(c.n) + ' · ' + this.L10({ th: 'แสดง QR สมาชิกที่หน้าร้าน', en: 'Show your member QR at the counter', zh: '在柜台出示会员码' }));
  };
