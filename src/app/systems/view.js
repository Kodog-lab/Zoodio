  // ===== ระบบ: ตัวกลางส่งข้อมูลให้หน้าตา (renderVals) และวงจรชีวิตของแอป (เริ่ม/อัปเดต/ปิด) — จุดเชื่อมกับ src/ui =====
  // ไฟล์นี้เป็นส่วนหนึ่งของ class Component — รวมเป็นไฟล์เดียวด้วย scripts/build.mjs (ดู src/app/component.js)

  apiVals(T, byId) {
    const st = this.state, L = o => this.L10(o), api = st.api, u = st.user;
    const pad = n => (n < 10 ? '0' + n : '' + n);
    const fmtDate = iso => { const d = new Date(iso); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); };
    const now = Date.now();
    const cpById = {}; this.COUPONS.forEach(c => { cpById[c.id] = c; });
    const mine = u ? u.coupons.slice().reverse().map(c => {
      const def = cpById[c.couponId] || { icon: '🎟️', n: { th: c.couponId, en: c.couponId } };
      const expired = !c.usedAt && Date.parse(c.expiresAt) <= now;
      return {
        icon: def.icon, name: L(def.n), code: c.code,
        state: c.usedAt ? L(this.S4.cUsed) : expired ? L(this.S4.cExpired) : this.t4('cUnused', { d: fmtDate(c.expiresAt) }),
        usable: !c.usedAt && !expired, opacity: !c.usedAt && !expired ? '1' : '.55',
        open: () => this.setState({ couponOpen: c.code })
      };
    }) : [];
    const oc = u && st.couponOpen ? u.coupons.find(c => c.code === st.couponOpen) : null;
    const ocDef = oc ? (cpById[oc.couponId] || { icon: '🎟️', n: { th: oc.couponId, en: oc.couponId } }) : null;
    const otpPhone = !api || st.otpStep === 'phone';
    const out = {
      apiOn: api, hasUser: api && !!u, noUser: api && !u,
      consentAria: st.consent ? 'true' : 'false', consentTick: st.consent ? '✓' : '',
      consentBoxBg: st.consent ? '#0FA24C' : '#fff', consentBoxBgLanding: st.consent ? '#fff' : 'transparent',
      toggleConsent: this.toggleConsent,
      otpDemoMode: !api, otpPhoneStep: otpPhone, otpApiPhone: api && st.otpStep === 'phone', otpApiCode: api && st.otpStep === 'code',
      otpSendLabel: st.otpBusy ? L(this.S4.sending) : L(this.S4.sendCode), otpBtnOpacity: st.otpBusy ? '.6' : '1',
      otpHasErr: !!st.otpErr, otpErr: st.otpErr,
      otpSentText: this.t4('codeSent', { p: st.phone }), otpCode: st.otpCode,
      onOtpCode: e => this.setState({ otpCode: e.target.value.replace(/\D/g, '').slice(0, 6), otpErr: '' }),
      otpHasDev: !!st.otpDev, otpDevText: this.t4('devCode', { c: st.otpDev }),
      sendOtp: this.sendOtp, verifyOtp: this.verifyOtp,
      otpBack: () => this.setState({ otpStep: 'phone', otpCode: '', otpErr: '', otpDev: '' }),
      accountLine: u ? (u.memberId + ' · ' + (u.provider === 'phone' ? '📱 ***' + (u.phoneLast4 || '') : u.provider === 'line' ? 'LINE' : 'Google') + (u.name ? ' · ' + u.name : '')) : '',
      logout: this.logout, deleteAccount: this.deleteAccount,
      hasNotice: !!(st.live && st.live.notice && st.live.notice.text), noticeText: st.live && st.live.notice ? st.live.notice.text : '',
      scanOn: api && st.scanOn, setScanVideo: this.setScanVideo,
      scanBtnLabel: !api ? T.simScan : st.scanOn ? L(this.S4.stopCamera) : L(this.S4.openCamera),
      scanHasErr: api && !!st.scanErr, scanErr: st.scanErr,
      manualCode: st.manualCode, onManualCode: e => this.setState({ manualCode: e.target.value }),
      submitManualCode: () => { const v = st.manualCode.trim(); if (!v) return; this.setState({ manualCode: '' }); this.apiCheckin(v); },
      hasMyCoupons: mine.length > 0, myCoupons: mine,
      hasOpenCoupon: !!oc, setCouponQr: this.setCouponQr, closeCoupon: () => this.setState({ couponOpen: null }),
      openCoupon: oc ? { icon: ocDef.icon, name: L(ocDef.n), code: oc.code, meta: oc.usedAt ? L(this.S4.cUsed) : this.t4('cUnused', { d: fmtDate(oc.expiresAt) }) } : { icon: '', name: '', code: '', meta: '' }
    };
    if (!api) return out;
    // ทับค่าของโหมดเดโมด้วยข้อมูลจริง
    out.isGuest = !u; out.isMember = !!u;
    out.memberName = u ? (u.name || L({ th: 'สมาชิก ZOODIO', en: 'ZOODIO member', zh: 'ZOODIO 会员' })) : '';
    out.memberId = u ? u.memberId : '';
    out.checkinList = st.checkins.map(id => {
      const at = st.checkinAt[id] ? new Date(st.checkinAt[id]) : null, tm = at ? pad(at.getHours()) + ':' + pad(at.getMinutes()) : '';
      return { icon: byId[id] ? byId[id].icon : '📍', name: byId[id] ? byId[id].name : id, time: L({ th: 'เช็คอินเมื่อ ' + tm + ' น.', en: 'at ' + tm, zh: tm + ' 打卡' }) };
    });
    out.checkinCount = Math.min(st.checkins.length, 3) + ' / 3';
    out.coupons = this.COUPONS.map(c => {
      const needV = c.id === 'c1' && st.visits < 3, ok = !!u && st.points >= c.cost && !needV;
      return {
        icon: c.icon, off: c.off, name: L(c.n), cond: L(c.cond), costLabel: this.F('cost', { n: c.cost }),
        ready: ok, locked: !ok, lockLabel: needV && st.points >= c.cost ? L(this.S4.needVisits) : T.locked, redeem: this.redeem(c)
      };
    });
    return out;
  }

  isEmbed() { return /embed/.test(location.search) || !!window.__ZOODIO_EMBED; }

  confetti(z) {
    const cols = z.night ? ['#FFE36E', '#B9A3FF', '#7FD6FF', '#fff'] : ['#F7A81B', '#EE1C79', '#0FA24C', '#29A9E0', '#FFE36E'];
    const ems = z.night ? ['🌙', '⭐', '🦉', '✨'] : z.emojis ? Array.from(z.emojis.matchAll(/\p{Extended_Pictographic}/gu)).map(m => m[0]) : [];
    return Array.from({ length: 26 }, (_, i) => {
      const isE = i % 4 === 0 && ems.length;
      return { left: ((i * 41 + 7) % 98) + '%', w: isE ? 'auto' : (6 + (i % 3) * 3) + 'px', h: isE ? 'auto' : (10 + (i % 4) * 3) + 'px', color: isE ? 'transparent' : cols[i % cols.length], e: isE ? ems[i % ems.length] : '', dur: (1.6 + (i % 5) * 0.35) + 's', delay: ((i % 9) * 0.08) + 's' };
    });
  }

  extraVals(T, byId) {
    const st = this.state, L = this.L10.bind(this);
    const zpz = this.THEME_ZONES.find(z => z.id === st.zonePop);
    const sp = st.storyId ? this.getPlace(st.storyId) : null;
    const msgs = st.storyId ? (st.storyMsgs[st.storyId + '|' + st.lang] || []) : [];
    return {
      isWechat: st.wechat && !st.lineOa, notWechat: !st.wechat && !st.lineOa, isLineOa: st.lineOa,
      dataOn: st.dataShare, dataOff: !st.dataShare, toggleData: () => this.setState(s => ({ dataShare: !s.dataShare })),
      dataItems: ['dz', 'dr', 'dt', 'dl', 'dc'].map(k => ({ label: T[k] })), loginWechat: this.login('wechat'),
      goSettings: this.go('settings'), isSettings: st.screen === 'settings', isStory: st.screen === 'story',
      settingsRows: [
        { icon: '🟩', label: T.lineMode, sub: T.lineSub, on: st.lineOa, off: !st.lineOa, toggle: () => this.setState(s => ({ lineOa: !s.lineOa, wechat: false })) },
        { icon: '💬', label: T.wechatMode, sub: T.wechatSub, on: st.wechat, off: !st.wechat, toggle: () => this.setState(s => ({ wechat: !s.wechat, lineOa: false, lang: !s.wechat ? 'zh' : s.lang })) },
        { icon: '🔊', label: T.voiceMode, sub: T.voiceSub, on: st.voice, off: !st.voice, toggle: () => { const v = !st.voice; this.setState({ voice: v }); if (v) this.speak(L(this.S.voiceOnMsg), true); else if (window.speechSynthesis) window.speechSynthesis.cancel(); } },
        { icon: '🧏', label: T.deafMode, sub: T.deafSub, on: st.deaf, off: !st.deaf, toggle: () => { const v = !st.deaf; this.setState({ deaf: v }); if (v) this.flash(L(this.S.deafOnMsg)); } },
        { icon: '🎉', label: T.zonePopMode, sub: T.zonePopSub, on: st.zonePopOn, off: !st.zonePopOn, toggle: () => this.setState(s => ({ zonePopOn: !s.zonePopOn })) }
      ],
      moreLangs: this.MORE_LANGS.map(m => ({ label: m[1], on: st.lang === 'x:' + m[0], off: st.lang !== 'x:' + m[0], pick: () => this.translateTo(m[0], m[2], m[1], m[3]) })),
      customLang: st.customLang, onCustomLang: e => this.setState({ customLang: e.target.value }),
      pickCustomLang: () => { const v = st.customLang.trim(); if (!v) return; const m = this.MORE_LANGS.find(x => x[2].toLowerCase() === v.toLowerCase() || x[1].toLowerCase() === v.toLowerCase()); if (m) return this.translateTo(m[0], m[2], m[1], m[3]); this.translateTo('c-' + v.toLowerCase().replace(/\s+/g, '-'), v, v); },
      xLoading: !!st.xLoading, xLoadingText: T.translating + ' ' + (st.xLoading || '') + '…',
      hasZonePop: !!zpz,
      zp: zpz ? { hasBadge: !!zpz.badge, badge: zpz.badge ? L(zpz.badge) : '', emojiList: Array.from(zpz.emojis.matchAll(/\p{Extended_Pictographic}\uFE0F?/gu)).map((m, i) => ({ e: m[0], delay: (i * 0.18) + 's' })), confetti: this.confetti(zpz), stars: zpz.night ? Array.from({ length: 14 }, (_, i) => ({ left: ((i * 37) % 96) + '%', top: ((i * 53) % 88) + '%', size: (10 + (i % 4) * 5) + 'px', dur: (1.2 + (i % 5) * 0.4) + 's', delay: (i * 0.17) + 's' })) : [], bg: zpz.bg, emojis: zpz.emojis, name: L(zpz.n), sub: L(zpz.sub), hasStory: !!zpz.story && !this.isEmbed(), story: zpz.story ? this.openStory(zpz.story) : () => this.setState({ zonePop: null }), animals: zpz.animals.map(id => ({ icon: byId[id].icon, name: byId[id].name, open: this.STORIES[id] && !this.isEmbed() ? this.openStory(id) : () => this.setState({ zonePop: null, screen: 'map', sel: id }) })) } : { hasStory: false, hasBadge: false, badge: '', emojiList: [], confetti: [], stars: [], bg: '#0FA24C', emojis: '', name: '', sub: '', story: () => {}, animals: [] },
      closeZonePop: () => this.setState({ zonePop: null }),
      flashOn: !!st.flashAt, deafCaption: st.deaf && !!st.caption, captionText: st.caption,
      voiceOn: st.voice, voiceSheet: st.voiceSheet, startListen: this.startListen,
      closeVoice: () => this.setState({ voiceSheet: false, listening: false }),
      voiceStatus: st.listening ? T.listening : st.noMic ? T.noMic : T.voiceMode,
      hasHeard: !!st.heard, heard: st.heard,
      voiceCmds: ['cmd1', 'cmd2', 'cmd3', 'cmd4', 'cmd5'].map(k => ({ label: T[k], run: () => { this.setState({ heard: T[k] }); this.runCommand(T[k] + ' ' + this.S[k].en); } })),
      svcChips: [['toilet', '🚻', T.svcToilet], ['shop', '🛍️', T.svcShop], ['tram', '🚏', T.svcTram]].map(x => ({ icon: x[1], label: x[2], on: !st.svcOff[x[0]], off: !!st.svcOff[x[0]], toggle: () => this.setState(s => ({ svcOff: Object.assign({}, s.svcOff, { [x[0]]: !s.svcOff[x[0]] }) })) })),
      navToilet: () => this.navNearest('toilet', st.voice),
      storyStrip: Object.keys(this.STORIES).map(id => ({ icon: byId[id].icon, name: byId[id].name.split('(')[0].trim(), open: this.openStory(id) })),
      storyIcon: sp ? sp.icon : '', storyName: sp ? L(sp.n) : '', storyPlace: st.storyId && byId[st.storyId] ? byId[st.storyId].zoneLabel + ' · ' + byId[st.storyId].awakeLabel : '',
      storyMsgsView: msgs.map(m => ({ a: m.who === 'a', me: m.who === 'me', text: m.text })),
      storyLoading: st.storyLoading,
      storyQs: ['q1', 'q2', 'q3', 'q4'].map(k => ({ label: T[k], ask: () => this.askStory(T[k]) })),
      storyInput: st.storyInput, onStoryInput: e => this.setState({ storyInput: e.target.value }),
      sendStory: () => this.askStory(st.storyInput),
      speakStory: () => this.speak(msgs.filter(m => m.who === 'a').map(m => m.text).join(' '), true, this.ANIMAL_VOICE[st.storyId]),
      storyBack: () => this.setState({ screen: st.prevScreen || 'home' })
    };
  }

  componentDidMount() {
    if (this.isEmbed()) this.setState({ screen: 'home' });
    if (/\bLine\//i.test(navigator.userAgent)) this.setState({ lineOa: true });
    if (/MicroMessenger/i.test(navigator.userAgent)) this.setState({ wechat: true, lang: 'zh' });
    this.timer = setInterval(() => this.setState(s => ({ tick: s.tick + 1 })), 2000);
    this.lf = setInterval(() => {
      if (window.L) { clearInterval(this.lf); this.setState({ mapReady: true }); if (this.mapEl) this.initMap(this.mapEl); }
    }, 120);
    this.drawQr();
    this.startTramFeed();
    this.initBackend();
    if (location.hash === '#driver') {
      let token = '';
      try { token = localStorage.getItem('zoodio.tram.driverToken') || ''; } catch (e) {}
      this.setState(s => ({ screen: 'driver', drv: Object.assign({}, s.drv, { token }) }));
    }
  }

  componentDidUpdate() {
    // เปิดแผนที่/โปรแกรมเที่ยว/นำทาง → เริ่มติดตาม GPS (ถามสิทธิ์ครั้งเดียว ถ้าปฏิเสธจะไม่ถามซ้ำจนกว่าจะกด 📍)
    if (['map', 'routes', 'checkin'].indexOf(this.state.screen) >= 0 && this.geoWatch == null && this.state.locMode === 'none' && !this.gpsTried) { this.gpsTried = true; this.startGps(false); }
    if (this.state.navActive) {
      const r = this.curRoute(), d = this.getPlace(this.state.navDest), you = this.state.you;
      // ถึงแล้ว = อยู่ห่างจุดหมายไม่เกิน 20 ม. (หรือความคลาดเคลื่อน GPS ถ้ามากกว่า) หรือเดินถึงปลายเส้นทาง
      if (r && d && d.ll && you && (this.dist(you, d.ll) <= Math.max(20, Math.min(40, this.state.locAcc || 0)) || this.state.navProg >= r.dist - 5)) {
        this.setState({ navActive: false, navDest: null, navProg: 0, navFrom: null, sel: d.id });
        this.toast('🏁', this.L10(this.S.arrived) + ' ' + this.L10(d.n), this.L10(this.S.arrivedSub));
        return;
      }
    }
    const st = this.state;
    const z = this.zoneAt(this.youLL()), zid = z ? z.id : null;
    if (zid !== this.lastZone) {
      this.lastZone = zid;
      if (z && st.zonePopOn && !st.zonePop) { this.setState({ zonePop: zid }); if (st.deaf) this.flash(this.L10(this.S.welcomeZone) + ' ' + this.L10(z.n)); this.speak(this.L10(this.S.welcomeZone) + ' ' + this.L10(z.n) + '. ' + this.L10(z.sub)); }
    }
    if ((st.voice || st.deaf) && st.navActive) {
      const r = this.curRoute();
      if (r) { let ci = r.steps.findIndex(s => s.at > st.navProg); if (ci < 0) ci = r.steps.length - 1; if (ci !== this.lastSpokenStep) { this.lastSpokenStep = ci; const tx = this.stepText(r.steps[ci], r.steps[ci].at - st.navProg); this.speak(tx); if (st.deaf) this.flash(tx); } }
    } else this.lastSpokenStep = -1;
    if (st.screen === 'story' && st.storyId && !st.storyLoading && !st.storyMsgs[st.storyId + '|' + st.lang] && this.storyReq !== st.storyId + '|' + st.lang) this.ensureStory(st.storyId);
    this.drawQr(); this.drawCouponQr(); this.syncMap();
  }

  componentWillUnmount() {
    clearInterval(this.timer); clearInterval(this.lf); clearInterval(this.livePoll);
    if (this.geoWatch != null && navigator.geolocation) navigator.geolocation.clearWatch(this.geoWatch);
    window.removeEventListener('hashchange', this.onHash);
    if (this.scanStop) this.scanStop();
    clearTimeout(this.tramPoll); if (this.tramAbort) this.tramAbort.abort();
    document.removeEventListener('visibilitychange', this.onTramVisible);
    this.drvCleanup();
  }

  go = s => () => { this.setState({ screen: s, sel: null, prevScreen: this.state.screen, scanOn: false }); this.announce(s); };

  toast(icon, title, body) {
    this.setState({ toast: { icon, title, body } });
    if (this.state.voice) this.speak(title + '. ' + (body || ''));
    if (this.state.deaf) this.flash(title);
    clearTimeout(this.tt); this.tt = setTimeout(() => this.setState({ toast: null }), 4200);
  }

  renderVals() {
    const st = this.state, T = {};
    Object.keys(this.S).forEach(k => { T[k] = this.L10(this.S[k]); });
    Object.keys(this.S4).forEach(k => { if (!(k in T)) T[k] = this.L10(this.S4[k]); });
    if (st.api) T.awakeSubtitle = this.L10(this.S4.awakeLiveSubtitle); // เว็บจริงไม่ใช่ข้อมูลจำลองแล้ว
    const d = this.simDate();
    const pad = n => (n < 10 ? '0' + n : '' + n);
    const clockText = pad(d.getHours()) + ':' + pad(d.getMinutes());
    const now = this.mins();
    const weekend = this.isWeekend();

    const places = this.PLACES.map(p => {
      const v = this.crowd(p), k = v == null ? 'none' : this.lvlKey(v), a = this.awakeOf(p);
      const zl = { 1: { th: 'โซน 1', en: 'Zone 1', zh: '1区' }, 2: { th: 'โซน 2', en: 'Zone 2', zh: '2区' }, 3: { th: 'พื้นที่บริการ', en: 'Services', zh: '服务区' }, 4: { th: 'พื้นที่อนุรักษ์', en: 'Conservation', zh: '保育区' } }[p.zone];
      return {
        id: p.id, icon: p.icon, name: this.L10(p.n), zoneLabel: this.L10(zl), v,
        low: k === 'low', mid: k === 'mid', high: k === 'high', noCrowd: k === 'none', crowdLabel: k === 'none' ? this.L10(this.S4.crowdNone) : this.lvlLabel(k),
        awakeLabel: this.awakeLabel(a), awake: a === 'awake', napping: a === 'napping', inside: a === 'inside', noAwake: a === 'unknown',
        walk: this.walkLabel(p.ll),
        best: this.F('best', { a: pad(p.wake[0]) + ':00', b: pad(p.wake[1]) + ':00' }),
        tip: this.L10(a === 'unknown' ? this.S4.awakeNoneTip : a === 'awake' ? { th: 'ตอนนี้เห็นตัวชัด เหมาะกับการถ่ายรูปมาก', en: 'Out and visible right now — good time for photos.', zh: '现在露面清楚，适合拍照。' } : a === 'napping' ? { th: 'กำลังงีบอยู่ ลองแวะจุดใกล้ ๆ ก่อนแล้วค่อยวนกลับ', en: 'Napping now — try a nearby stop and swing back.', zh: '正在午睡，可先逛附近再回来。' } : { th: 'ยังไม่ปล่อยออกส่วนแสดง เช็กรอบอีกครั้งภายหลัง', en: 'Not on exhibit yet — check again later.', zh: '尚未放出展区，请稍后再看。' })
      };
    });
    const byId = {}; places.forEach(p => { byId[p.id] = p; p.hasStory = !!this.STORIES[p.id] && !this.isEmbed(); p.storyLabel = this.F('storyBtn', { p: p.name }); p.openStory = this.openStory(p.id); });
    const svcName = { toilet: T.svcToilet, shop: T.svcShop, tram: T.svcTram };
    this.SERVICES.forEach(s => { byId[s.id] = { id: s.id, icon: s.icon, name: this.L10(s.n), zoneLabel: svcName[s.type], walk: this.walkLabel(s.ll), low: false, mid: false, high: false, crowdLabel: '', awakeLabel: T.openHours, tip: this.L10(s.info), hasStory: false, storyLabel: '', openStory: () => {} }; });

    const cnt = { low: 0, mid: 0, high: 0 };
    places.forEach(p => { if (!p.noCrowd) cnt[p.low ? 'low' : p.mid ? 'mid' : 'high']++; });
    const crowdKnown = places.filter(p => !p.noCrowd);

    const liveShows = (st.live && st.live.shows) || {};
    const schedule = this.SHOWS.map(s => {
      const times = weekend ? s.we : s.wk;
      const list = times.length ? times : [];
      const ls = liveShows[s.id], off = !!(ls && ls.cancelled);
      const nextIdx = off ? -1 : list.findIndex(x => (+x.split(':')[0]) * 60 + (+x.split(':')[1]) > now);
      return {
        icon: s.icon, name: this.L10(s.n), place: this.L10(this.PLACES.find(p => p.id === s.place).n),
        hasNote: true, note: off ? this.L10(this.S4.cancelledToday) + (ls.note ? ' · ' + ls.note : '') : ls && ls.note ? ls.note : this.L10(s.note),
        slots: list.map((x, i) => {
          if (off) return { time: x, next: false, past: true, later: false, status: this.L10(this.S4.cancelled) };
          const m = (+x.split(':')[0]) * 60 + (+x.split(':')[1]);
          const isNext = i === nextIdx;
          const past = m <= now;
          return {
            time: x, next: isNext, past: past && !isNext, later: !past && !isNext,
            status: isNext ? this.F('inMin', { n: m - now }) : past ? this.F('done') : this.F('later')
          };
        })
      };
    }).filter(s => s.slots.length);

    const upcoming = [];
    this.SHOWS.forEach(s => {
      const times = weekend ? s.we : s.wk;
      if (liveShows[s.id] && liveShows[s.id].cancelled) return;
      times.forEach(x => {
        const m = (+x.split(':')[0]) * 60 + (+x.split(':')[1]);
        if (m > now) upcoming.push({ m, time: x, icon: s.icon, name: this.L10(s.n), place: this.L10(this.PLACES.find(p => p.id === s.place).n) });
      });
    });
    upcoming.sort((a, b) => a.m - b.m);
    const up = upcoming.slice(0, 2).map(u => ({
      icon: u.icon, name: u.name, place: u.place, time: u.time,
      countdown: this.F('inMin', { n: u.m - now }),
      open: this.go('shows')
    }));

    const plan = this.buildPlan();
    const ts = this.tramState();
    const tramStops = this.TRAM.map((s, i) => {
      const h = ts.none ? null : ts.here.find(x => x.i === i), cur = !!h, sec = ts.etaSec ? ts.etaSec[i] : null;
      return {
        name: this.L10(s.n), current: cur, other: !cur, notLast: i < this.TRAM.length - 1,
        eta: ts.none ? '' : h && h.at ? this.F('here') : sec < 45 ? T.tramArriving : h ? T.tramJustLeft : this.F('min', { n: this.tramMin(sec) })
      };
    });
    const tramStatusText = { loading: T.tramStLoading, nosignal: T.tramStNoSignal, offline: T.tramStOffline, closed: T.tramStClosed, nomap: T.tramNoMap }[ts.status] || T.tramStNoSignal;
    const tramFootNote = ts.none ? tramStatusText
      : ts.status === 'demo' ? this.F('tramDemo', { n: ts.count })
      : (ts.status === 'offline' ? T.tramStOffline + ' · ' : '') + this.F('tramLive', { n: ts.count, s: Math.round(ts.ageSec) });
    const tramNextMin = ts.none ? '–' : ts.atStop >= 0 ? 0 : this.tramMin(ts.nextEta);

    const done = st.checkins;
    const visitDots = [0, 1, 2].map(i => ({
      done: i < st.visits, todo: i >= st.visits,
      label: this.F('visit', { n: i + 1 })
    }));

    const zoneNames = { 1: { th: 'โซน 1', en: 'Zone 1', zh: '1区' }, 2: { th: 'โซน 2', en: 'Zone 2', zh: '2区' }, 3: { th: 'บริการ', en: 'Services', zh: '服务' }, 4: { th: 'อนุรักษ์', en: 'Conservation', zh: '保育' } };

    const tabs = [
      { k: 'home', icon: '🏠', label: T.tabHome },
      { k: 'map', icon: '🗺️', label: T.tabMap },
      { k: 'shows', icon: '⏰', label: T.tabShow },
      { k: 'checkin', icon: '📷', label: T.tabCheck },
      { k: 'rewards', icon: '🎁', label: T.tabGift }
    ].map(x => ({ icon: x.icon, label: x.label, active: st.screen === x.k, idle: st.screen !== x.k, go: this.go(x.k) }));

    return {
      t: T, clockText, points: st.points, phone: st.phone,
      memberName: this.L10({ th: 'คุณผู้ปกครอง', en: 'Zoo visitor', zh: '游客' }),
      memberId: 'KK-' + st.phone.slice(-4) + '-2026',
      isTh: st.lang === 'th', notTh: st.lang !== 'th', isEn: st.lang === 'en', notEn: st.lang !== 'en', isZh: st.lang === 'zh', notZh: st.lang !== 'zh',
      setTh: this.setLang('th'), setEn: this.setLang('en'), setZh: this.setLang('zh'),
      isLanding: st.screen === 'landing', isOtp: st.screen === 'otp', isHome: st.screen === 'home',
      isMap: st.screen === 'map', isShows: st.screen === 'shows', isCheckin: st.screen === 'checkin',
      isRewards: st.screen === 'rewards', isTram: st.screen === 'tram', isRoutes: st.screen === 'routes',
      showTabbar: st.screen !== 'landing' && st.screen !== 'otp' && st.screen !== 'driver',
      goLanding: this.go('landing'), goOtp: this.go('otp'), goHome: this.go('home'), goMap: this.go('map'),
      goShows: this.go('shows'), goCheckin: this.go('checkin'), goRewards: this.go('rewards'),
      goTram: this.go('tram'), goRoutes: this.go('routes'),
      onPhone: e => this.setState({ phone: e.target.value }),
      otpCells: ['4', '2', '8', '1', '0', '6'].map(v => ({ v })),
      setQr: this.setQr, setMapEl: this.setMapEl,
      visitDots, visitText: this.F('visitText', { n: st.visits }),
      rewardHint: st.visits >= 3
        ? this.L10({ th: 'ครบ 3 ครั้งแล้ว! แลกส่วนลดค่าเข้า 10% ได้ที่หน้ารางวัล', en: 'Three visits done — claim 10% off in Rewards.', zh: '已满3次，可在奖励页兑换9折。' })
        : this.F('rewardMore', { n: 3 - st.visits }),
      checkinSub: this.F('checkinSub', { n: done.length }),
      tramSub: ts.none ? tramStatusText : ts.atStop >= 0 ? T.tramAtStop + ' ' + this.L10(ts.from.n) : this.F('tramSub', { n: tramNextMin, p: this.L10(ts.to.n) }),
      awakeSub: places.every(p => p.noAwake) ? this.L10(this.S4.awakeSubNone) : this.F('awakeSub', { n: places.filter(p => p.awake).length }),
      upcoming: up,
      topCrowd: crowdKnown.slice().sort((a, b) => b.v - a.v).slice(0, 4),
      hasCrowdData: crowdKnown.length > 0, noCrowdData: crowdKnown.length === 0,
      cntLow: cnt.low, cntMid: cnt.mid, cntHigh: cnt.high,
      zoneChips: [1, 2, 3, 4].map(z => ({
        label: this.L10(zoneNames[z]), color: this.ZONE_POLYS.find(p => p.z === z).c,
        on: !st.zonesOff[z], off: !!st.zonesOff[z],
        toggle: () => this.setState(s => { const o = Object.assign({}, s.zonesOff); o[z] = !o[z]; return { zonesOff: o }; })
      })),
      noSelection: !st.sel && !st.navDest, hasSelection: !!st.sel && !st.navDest, sel: st.sel ? byId[st.sel] : null, showChips: !st.navDest,
      clearSel: () => this.setState({ sel: null }),
      recenter: () => this.fitStartView(),
      showTabA: st.showTab === 'a', showTabAoff: st.showTab !== 'a', showTabB: st.showTab === 'b', showTabBoff: st.showTab !== 'b',
      setShowTabA: () => this.setState({ showTab: 'a' }), setShowTabB: () => this.setState({ showTab: 'b' }),
      todayLabel: this.F('today', { p: clockText }),
      dayTypeLabel: this.L10(weekend ? { th: 'วันหยุด · มีรอบพิเศษ', en: 'Weekend · extra rounds', zh: '周末 · 加场' } : { th: 'วันธรรมดา', en: 'Weekday', zh: '平日' }),
      schedule,
      animals: places.filter(p => p.id !== 'ticket' && p.id !== 'food' && p.id !== 'service' && p.id !== 'hospital'),
      doScan: this.doScan,
      checkinCount: done.length + ' / 3',
      slotDots: [0, 1, 2].map(i => ({ done: !!done[i], todo: !done[i], icon: done[i] ? (this.PLACES.find(p => p.id === done[i]) || {}).icon : '' })),
      checkinList: done.map((id, i) => ({ icon: byId[id].icon, name: byId[id].name, time: this.L10({ th: 'เช็คอินเมื่อ ' + pad(9 + i) + ':' + pad(12 + i * 7) + ' น.', en: 'at ' + pad(9 + i) + ':' + pad(12 + i * 7), zh: pad(9 + i) + ':' + pad(12 + i * 7) + ' 打卡' }) })),
      nearby: places.filter(p => p.zone < 3 && done.indexOf(p.id) < 0).slice(0, 3),
      coupons: this.COUPONS.map(c => ({
        icon: c.icon, off: c.off, name: this.L10(c.n), cond: this.L10(c.cond),
        costLabel: this.F('cost', { n: c.cost }),
        ready: st.points >= c.cost, locked: st.points < c.cost, redeem: this.redeem(c)
      })),
      howSteps: [
        { n: '1', text: this.L10({ th: 'สแกน QR ที่ป้ายหน้าคอกสัตว์เพื่อเช็คอิน', en: 'Scan the QR on an enclosure sign to check in', zh: '扫描展区牌上的二维码打卡' }) },
        { n: '2', text: this.L10({ th: 'เช็คอินครบ 3 จุดในหนึ่งวัน = ได้ 1 แต้ม', en: 'Three spots in one day = 1 point', zh: '一天打卡3点＝1积分' }) },
        { n: '3', text: this.L10({ th: 'มาครบ 3 ครั้ง รับส่วนลดค่าเข้า 10% ครั้งถัดไป', en: 'Three visits = 10% off your next entry ticket', zh: '到访3次＝下次门票9折' }) }
      ],
      tramStops, tramEta: tramNextMin,
      tramPct: Math.round(ts.f * 100) + '%',
      tramNextStop: ts.none ? tramStatusText : this.L10(ts.atStop >= 0 ? ts.from.n : ts.to.n),
      tramFromStop: this.L10(ts.from.n), tramToStop: this.L10(ts.to.n),
      tramHasData: !ts.none, tramNoData: ts.none, tramShowEta: !ts.none && ts.atStop < 0,
      tramHeadLabel: ts.atStop >= 0 ? T.tramAtStop : T.tramNext,
      tramNote: tramStatusText, tramFootNote,
      isDriver: st.screen === 'driver',
      drvIdle: !st.drv.running, drvRunning: st.drv.running,
      drvToken: st.drv.token, onDrvToken: e => this.setDrv({ token: e.target.value }),
      drvStart: this.drvStart, drvStop: this.drvStop,
      drvHasErr: !!st.drv.err, drvErr: st.drv.err,
      ...this.drvView(),
      routes: this.ROUTES.map(r => ({
        icon: r.icon, name: this.L10(r.n), meta: this.L10(r.meta), why: this.L10(r.why),
        stops: r.stops.map(id => ({ label: byId[id].icon + '  ' + byId[id].name })),
        start: this.startRoute(r)
      })),
      startLabel: this.L10({ th: 'เริ่มจากตำแหน่งของคุณตอนนี้', en: 'Start from where you are now', zh: '从您当前位置出发' }),
      timeChips: [30, 40, 60, 90, 180].map(m => ({
        label: m + ' ' + T.planMinUnit, on: st.planMin === m, off: st.planMin !== m,
        pick: () => this.setState({ planMin: m })
      })),
      whoChips: ['moodeng', 'penguin', 'elephant', 'tiger', 'africa', 'flying', 'orangutan'].map(id => ({
        icon: byId[id].icon, label: byId[id].name, on: st.planTarget === id, off: st.planTarget !== id,
        pick: () => this.setState({ planTarget: id })
      })),
      planRows: plan.rows.map(r => r.walk
        ? { isWalk: true, isStop: false, text: T.planWalk + ' ' + this.F('min', { n: r.min }) + ' · ' + this.F('m', { n: r.m }) }
        : {
          isWalk: false, isStop: true, icon: r.p.icon, name: byId[r.p.id].name,
          clock: pad(Math.floor((now + r.at) / 60) % 24) + ':' + pad((now + r.at) % 60),
          dwellLabel: T.planStay + ' ' + r.dwell + ' ' + T.planMinUnit,
          crowdLabel: byId[r.p.id].crowdLabel, low: byId[r.p.id].low, mid: byId[r.p.id].mid, high: byId[r.p.id].high, noCrowd: byId[r.p.id].noCrowd,
          awakeLabel: byId[r.p.id].awakeLabel
        }),
      planTight: plan.tight, planOk: !plan.tight && !plan.noGeo, planNoGeo: !!plan.noGeo,
      planUsed: plan.used + ' ' + T.planMinUnit,
      planWalked: this.F('m', { n: plan.walked }),
      planEndTime: pad(Math.floor((now + plan.used) / 60) % 24) + ':' + pad((now + plan.used) % 60),
      planBackLabel: T.planBack + ' ' + plan.back + ' ' + T.planMinUnit,
      planShow: this.showInWindow(now, plan.used),
      hasPlanShow: !!this.showInWindow(now, plan.used),
      openPlanMap: () => { this.setState({ screen: 'map', sel: null, showPlan: true }); },
      ...this.navVals(T, now, pad),
      ...this.extraVals(T, byId),
      dir: this.isRtl() ? 'rtl' : 'ltr',
      langName: this.langShort(),
      langOpen: st.langOpen, toggleLang: () => this.setState(s => ({ langOpen: !s.langOpen })),
      langs: [['th', 'ไทย'], ['en', 'English'], ['zh', '中文'], ['ru', 'Русский'], ['ar', 'العربية']].map(l => ({
        code: l[0].toUpperCase(), name: l[1], on: st.lang === l[0], off: st.lang !== l[0],
        pick: () => this.setState({ lang: l[0], langOpen: false })
      })),
      isGuest: st.guest, isMember: !st.guest,
      goGuestMap: () => this.setState({ guest: true, screen: 'map', sel: null }),
      loginGoogle: this.login('google'), loginLine: this.login('line'), loginPhoneDone: this.login('phone'),
      useMyLoc: this.useMyLoc,
      navToSel: () => this.navToPlace(st.sel, false),
      notEmbed: !this.isEmbed(),
      tabs,
      hasToast: !!st.toast, toast: st.toast || { icon: '', title: '', body: '' },
      clearToast: () => this.setState({ toast: null }),
      ...this.apiVals(T, byId)
    };
  }
