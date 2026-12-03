  // ===== ระบบ: รถราง — ดึงตำแหน่งรถทุก 5 วิ, คำนวณป้ายถัดไป/เวลาถึง, หน้าคนขับ (#driver) ส่ง GPS =====
  // ไฟล์นี้เป็นส่วนหนึ่งของ class Component — รวมเป็นไฟล์เดียวด้วย scripts/build.mjs (ดู src/app/component.js)

  // ===== รถราง: ดึงตำแหน่งจริงจาก /api/tram ทุก 5 วินาที =====
  // ถ้าไม่มี API (เปิดไฟล์ในเครื่อง / ยังไม่ได้ deploy function) หรือเปิดด้วย ?demo=1 → ใช้รถจำลอง
  TRAM_API = '/api/tram';

  startTramFeed() {
    const Z = window.ZoodioTram;
    if (!Z) return;
    // ยังไม่มีพิกัดป้ายครบทุกป้าย → คำนวณตำแหน่งบนเส้นทางไม่ได้ ปิดการติดตามไว้ก่อน
    if (!this.hasTramGeo()) { this.tramGeo = null; this.setState({ tramFeed: { status: 'nomap', positions: [] } }); return; }
    const path = this.GEO.tramPath && this.GEO.tramPath.length > 1 ? this.GEO.tramPath : undefined;
    this.tramGeo = Z.buildRoute(this.TRAM, path);
    this.tramHints = new Map();
    const forceDemo = /[?&]demo=1/.test(location.search) || this.isEmbed();
    let everOk = false, lastPositions = [];
    const poll = async () => {
      clearTimeout(this.tramPoll);
      this.tramPoll = setTimeout(poll, 5000);
      if (document.hidden) return;
      if (forceDemo) return this.setState({ tramFeed: { status: 'demo', positions: [] } });
      if (this.tramAbort) this.tramAbort.abort();
      const ctrl = this.tramAbort = new AbortController();
      try {
        const res = await fetch(this.TRAM_API, { cache: 'no-store', signal: ctrl.signal });
        const type = res.headers.get('content-type') || '';
        if (!res.ok || type.indexOf('json') < 0) throw new Error('no api');
        const data = await res.json();
        const skew = Date.now() - data.now; // นาฬิกาเครื่องผู้ใช้ไม่ตรงกับ server
        lastPositions = (data.trams || []).map(t => Object.assign({}, t, { ts: t.ts + skew }));
        everOk = true;
        const status = lastPositions.length ? 'live' : (Z.serviceState() === 'open' ? 'nosignal' : 'closed');
        this.setState({ tramFeed: { status, positions: lastPositions } });
      } catch (e) {
        if (e.name === 'AbortError') return;
        this.setState({ tramFeed: everOk ? { status: 'offline', positions: lastPositions } : { status: 'demo', positions: [] } });
      }
    };
    this.onTramVisible = () => { if (!document.hidden) poll(); };
    document.addEventListener('visibilitychange', this.onTramVisible);
    poll();
  }

  // ===== หน้าคนขับ (#driver): ส่ง GPS ไปที่ /api/tram ทุก 5 วินาที =====
  setDrv(patch) { this.setState(s => ({ drv: Object.assign({}, s.drv, patch) })); }

  drvStart = () => {
    const token = (this.state.drv.token || '').trim();
    if (!token) return this.setDrv({ err: 'ใส่รหัสคนขับก่อน' });
    if (!('geolocation' in navigator)) return this.setDrv({ err: 'มือถือเครื่องนี้ไม่รองรับ GPS' });
    try { localStorage.setItem('zoodio.tram.driverToken', token); } catch (e) {}
    this.setDrv({ running: true, err: '', sentAt: 0, fix: null, tramId: '' });
    this.drvWatch = navigator.geolocation.watchPosition(p => {
      this.drvFix = { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy, speed: p.coords.speed, heading: p.coords.heading, ts: p.timestamp };
      this.setDrv({ fix: this.drvFix });
      if (this.drvSentTs == null && this.drvSend) this.drvSend(); // ส่งตำแหน่งแรกทันที
    }, e => this.setDrv({ err: e.code === 1 ? 'ไม่ได้อนุญาตให้ใช้ตำแหน่ง — เปิดสิทธิ์ Location ให้เบราว์เซอร์' : 'หาสัญญาณ GPS ไม่เจอ' }),
    { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
    const send = async () => {
      const f = this.drvFix;
      if (!f || f.ts === this.drvSentTs) return;
      try {
        const res = await fetch(this.TRAM_API, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify(f) });
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) { this.drvCleanup(); return this.setDrv({ running: false, err: 'รหัสคนขับไม่ถูกต้อง' }); }
        if (!res.ok) return this.setDrv({ err: data.error === 'outside zoo' ? 'ตำแหน่งอยู่นอกสวนสัตว์ (ยังไม่ส่ง)' : data.error === 'gps too inaccurate' ? 'GPS ยังไม่แม่น รอสักครู่…' : 'ส่งไม่สำเร็จ (' + res.status + ')' });
        this.drvSentTs = f.ts;
        this.setDrv({ sentAt: Date.now(), tramId: data.tramId || '', err: '' });
      } catch (e) { this.setDrv({ err: 'ไม่มีอินเทอร์เน็ต — จะลองส่งใหม่อัตโนมัติ' }); }
    };
    this.drvSend = send;
    this.drvTimer = setInterval(send, 5000);
    send();
    const lock = async () => { try { this.drvLock = navigator.wakeLock ? await navigator.wakeLock.request('screen') : null; } catch (e) {} };
    this.drvOnVis = () => { if (!document.hidden) lock(); };
    document.addEventListener('visibilitychange', this.drvOnVis);
    lock();
  };

  drvStop = () => {
    const token = (this.state.drv.token || '').trim();
    this.drvCleanup();
    this.setDrv({ running: false, sentAt: 0, fix: null, err: '' });
    fetch(this.TRAM_API, { method: 'DELETE', headers: { authorization: 'Bearer ' + token } }).catch(() => {});
  };

  drvCleanup() {
    if (this.drvWatch != null && navigator.geolocation) navigator.geolocation.clearWatch(this.drvWatch);
    this.drvWatch = null;
    clearInterval(this.drvTimer);
    if (this.drvOnVis) document.removeEventListener('visibilitychange', this.drvOnVis);
    if (this.drvLock && this.drvLock.release) this.drvLock.release().catch(() => {});
    this.drvLock = null; this.drvFix = null; this.drvSentTs = null; this.drvSend = null;
  }

  // สถานะรถรางที่ใช้ทั้งแอป (หน้า tram, หน้าแรก, แผนที่, นำทาง)
  // { none, status, i: ป้ายที่เพิ่งผ่าน/จอดอยู่, f: ความคืบหน้าไปป้ายถัดไป, from, to, ll, atStop, etaSec: [วินาทีถึงแต่ละป้าย], count, ageSec }
  tramState() {
    const Z = window.ZoodioTram, feed = this.state.tramFeed, n = this.TRAM.length;
    const empty = { none: true, status: feed.status, i: 0, f: 0, from: this.TRAM[0], to: this.TRAM[1 % n], ll: this.TRAM[0].ll ? this.TRAM[0].ll.slice() : null, atStop: -1, etaSec: null, count: 0, ageSec: null };
    if (!Z || !this.tramGeo) return Object.assign(empty, { status: feed.status === 'nomap' ? 'nomap' : 'loading' });
    const now = Date.now();
    const positions = feed.status === 'demo' ? Z.simulatePositions(this.tramGeo, now, 2) : feed.positions;
    const r = Z.computeTramState(this.tramGeo, positions, now, this.tramHints);
    if (!r.trams.length) return Object.assign(empty, { status: feed.status === 'live' || feed.status === 'offline' ? 'nosignal' : feed.status });
    const p = r.trams.slice().sort((a, b) => a.ageSec - b.ageSec)[0]; // คันที่ข้อมูลสดสุด
    const at = p.atStop >= 0;
    return {
      none: false, status: feed.status,
      i: at ? p.atStop : p.prev, f: at ? 0 : p.progress,
      from: this.TRAM[at ? p.atStop : p.prev], to: this.TRAM[p.next],
      ll: Z.pointAt(this.tramGeo, p.s), atStop: p.atStop,
      nextEta: p.etaSec[p.next],
      etaSec: r.perStop.map(x => x.etaSec), count: r.trams.length,
      here: r.trams.map(t => ({ i: t.atStop >= 0 ? t.atStop : t.prev, at: t.atStop >= 0 })),
      ageSec: Math.min.apply(null, r.trams.map(t => t.ageSec))
    };
  }

  tramMin(sec) { return Math.max(1, Math.round(sec / 60)); }

  drvView() {
    const d = this.state.drv, Z = window.ZoodioTram;
    const ago = d.sentAt ? Math.round((Date.now() - d.sentAt) / 1000) : null;
    const healthy = d.running && ago != null && ago < 20;
    let where = '–', whereLabel = 'กำลังหา GPS…';
    if (d.fix && Z && this.tramGeo) {
      const t = Z.computeTramState(this.tramGeo, [Object.assign({ id: 'me' }, d.fix, { ts: Date.now() })], Date.now(), this.drvHints || (this.drvHints = new Map())).trams[0];
      if (t) { whereLabel = t.atStop >= 0 ? 'จอดอยู่ที่' : 'กำลังไป'; where = this.TRAM[t.atStop >= 0 ? t.atStop : t.next].n.th; }
    }
    return {
      drvDot: d.err ? '#EE1C79' : healthy ? '#0FA24C' : 'rgba(36,56,44,.3)',
      drvStatus: healthy ? 'กำลังส่งตำแหน่ง' + (d.tramId ? ' · ' + d.tramId : '') : 'กำลังเชื่อมต่อ…',
      drvWhere: where, drvWhereLabel: whereLabel,
      drvInfo: (ago != null ? 'ส่งล่าสุด ' + ago + ' วินาทีที่แล้ว' : 'ยังไม่ได้ส่ง') + (d.fix ? ' · GPS แม่นยำ ±' + Math.round(d.fix.accuracy) + ' ม.' : '')
    };
  }
