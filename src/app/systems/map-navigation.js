  // ===== ระบบ: แผนที่ GPS นำทาง โปรแกรมเที่ยว — ตำแหน่งผู้ใช้, เส้นทางเดิน/รถราง, ป๊อปอัปเข้าโซน, วาดแผนที่ Leaflet =====
  // ไฟล์นี้เป็นส่วนหนึ่งของ class Component — รวมเป็นไฟล์เดียวด้วย scripts/build.mjs (ดู src/app/component.js)

  // ทางเดินสำหรับนำทาง (มาจาก zoo-geo.js — ว่าง = นำทางเป็นเส้นตรง)
  NODES = ((window.ZOODIO_GEO || {}).paths || {}).nodes || [];

  EDGES = ((window.ZOODIO_GEO || {}).paths || {}).edges || [];

  nearestNode(ll) {
    let b = 0, bd = 1e9;
    this.NODES.forEach((n, i) => { const d = this.dist(ll, n); if (d < bd) { bd = d; b = i; } });
    return b;
  }

  dijkstra(s, t, pen) {
    const n = this.NODES.length, D = Array(n).fill(1e12), P = Array(n).fill(-1), done = Array(n).fill(false);
    D[s] = 0;
    for (let it = 0; it < n; it++) {
      let u = -1;
      for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || D[i] < D[u])) u = i;
      if (u < 0 || D[u] >= 1e12) break;
      done[u] = true;
      this.EDGES.forEach(e => {
        if (e[0] !== u && e[1] !== u) return;
        const v = e[0] === u ? e[1] : e[0];
        const w = this.dist(this.NODES[u], this.NODES[v]) * (pen[Math.min(u, v) + '-' + Math.max(u, v)] || 1);
        if (D[u] + w < D[v]) { D[v] = D[u] + w; P[v] = u; }
      });
    }
    const seq = []; let c = t;
    while (c >= 0) { seq.unshift(c); if (c === s) break; c = P[c]; }
    return seq;
  }

  polyLen(pts) { let d = 0; for (let i = 1; i < pts.length; i++) d += this.dist(pts[i - 1], pts[i]); return d; }

  bearing(a, b) { return Math.atan2((b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180), b[0] - a[0]) * 180 / Math.PI; }

  nearPlace(ll, excl) {
    let b = null, bd = 85;
    this.PLACES.forEach(p => { if (p.id === excl || !p.ll) return; const d = this.dist(ll, p.ll); if (d < bd) { bd = d; b = p; } });
    return b;
  }

  walkSteps(pts, dest) {
    const steps = []; let acc = 0, cum = 0;
    for (let i = 1; i < pts.length; i++) {
      const seg = this.dist(pts[i - 1], pts[i]); acc += seg; cum += seg;
      if (i < pts.length - 1) {
        let t = this.bearing(pts[i], pts[i + 1]) - this.bearing(pts[i - 1], pts[i]);
        while (t > 180) t -= 360; while (t < -180) t += 360;
        if (Math.abs(t) > 35 && acc > 15) {
          const np = this.nearPlace(pts[i], dest.id);
          steps.push({ kind: t > 0 ? 'right' : 'left', at: cum, seg: acc, p: np ? this.L10(np.n) : '' });
          acc = 0;
        }
      }
    }
    steps.push({ kind: 'arrive', at: cum, seg: acc, p: this.L10(dest.n) });
    return steps;
  }

  walkRoute(from, dest, pen) {
    // ยังไม่มีข้อมูลทางเดิน → นำทางเป็นเส้นตรง
    const seq = this.NODES.length > 1 ? this.dijkstra(this.nearestNode(from), this.nearestNode(dest.ll), pen || {}) : [];
    const pts = [from.slice()].concat(seq.map(i => this.NODES[i].slice()), [dest.ll.slice()]);
    const dist = this.polyLen(pts);
    return { seq, pts, dist, walk: dist, min: Math.max(1, Math.ceil(dist / this.WALK_SPEED)), steps: this.walkSteps(pts, dest) };
  }

  tramRoute(from, dest) {
    if (!this.hasTramGeo()) return null;
    const near = ll => { let b = 0, bd = 1e9; this.TRAM.forEach((t, i) => { const d = this.dist(ll, t.ll); if (d < bd) { bd = d; b = i; } }); return b; };
    const A = near(from), B = near(dest.ll), n = this.TRAM.length;
    if (A === B) return null;
    const idx = []; for (let i = A; ; i = (i + 1) % n) { idx.push(i); if (i === B) break; }
    const w1 = this.dist(from, this.TRAM[A].ll), w2 = this.dist(this.TRAM[B].ll, dest.ll);
    const pts = [from.slice()].concat(idx.map(i => this.TRAM[i].ll.slice()), [dest.ll.slice()]);
    const ts = this.tramState();
    const wait = ts.none ? (window.ZoodioTram ? window.ZoodioTram.CONFIG.headwayMin : 15) : this.tramMin(ts.etaSec[A]);
    const ride = (idx.length - 1) * 3.5;
    const min = Math.ceil(w1 / this.WALK_SPEED + wait + ride + w2 / this.WALK_SPEED);
    const rideLen = this.polyLen(pts.slice(1, -1));
    return {
      kind: 'tram', pts, dist: this.polyLen(pts), walk: Math.round(w1 + w2), min, wait,
      steps: [
        { kind: 'tramWalk', at: w1, seg: w1, p: this.L10(this.TRAM[A].n) },
        { kind: 'tramRide', at: w1 + rideLen, seg: rideLen, k: idx.length - 1, p: this.L10(this.TRAM[B].n) },
        { kind: 'arrive', at: w1 + rideLen + w2, seg: w2, p: this.L10(dest.n) }
      ]
    };
  }

  navRoutes() {
    const st = this.state, dest = this.getPlace(st.navDest);
    // ต้องมีทั้งตำแหน่ง GPS ของผู้ใช้และพิกัดจุดหมาย — ระหว่างนำทางใช้จุดเริ่มที่ล็อกไว้ เส้นทางจะได้ไม่เปลี่ยนทุกครั้งที่ GPS ขยับ
    const from = st.navFrom || st.you;
    if (!dest || !dest.ll || !from) return [];
    const key = st.navDest + '|' + from.join() + '|' + Math.floor(Date.now() / 10000); // อัปเดตเวลารอรถรางทุก 10 วิ
    if (this._navCache && this._navCache.key === key) return this._navCache.routes;
    const a = this.walkRoute(from, dest); a.kind = 'fast';
    const out = [a], pen = {};
    for (let i = 1; i < a.seq.length; i++) { const u = a.seq[i - 1], v = a.seq[i]; pen[Math.min(u, v) + '-' + Math.max(u, v)] = 2.4; }
    const b = a.seq.length > 1 ? this.walkRoute(from, dest, pen) : null;
    if (b && b.seq.join() !== a.seq.join() && b.dist < a.dist * 1.7) { b.kind = 'alt'; out.push(b); }
    const c = this.tramRoute(from, dest);
    if (c && a.dist > 250) out.push(c);
    this._navCache = { key, routes: out };
    return out;
  }

  // ระยะที่เดินไปแล้วตามเส้นทาง = จุดบนเส้นที่ใกล้ตำแหน่ง GPS ที่สุด (เมตรจากต้นทาง)
  progressAlong(pts, ll) {
    let best = 1e12, at = 0, cum = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], seg = this.dist(a, b);
      const kx = 111320 * Math.cos(a[0] * Math.PI / 180), ky = 111320;
      const bx = (b[1] - a[1]) * kx, by = (b[0] - a[0]) * ky, px = (ll[1] - a[1]) * kx, py = (ll[0] - a[0]) * ky;
      const t = seg ? Math.max(0, Math.min(1, (px * bx + py * by) / (bx * bx + by * by))) : 0;
      const d = Math.hypot(px - t * bx, py - t * by);
      if (d < best) { best = d; at = cum + t * seg; }
      cum += seg;
    }
    return at;
  }

  curRoute() { const r = this.navRoutes(); return r.length ? r[Math.min(this.state.navRoute, r.length - 1)] : null; }

  posAlong(pts, d) {
    for (let i = 1; i < pts.length; i++) {
      const s = this.dist(pts[i - 1], pts[i]);
      if (d <= s) { const f = s ? d / s : 0; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]; }
      d -= s;
    }
    return pts[pts.length - 1].slice();
  }

  youLL() { return this.state.you; } // ตำแหน่งจริงจาก GPS เท่านั้น (null = ยังไม่รู้)

  stepText(s, n) {
    n = Math.max(0, Math.round(n));
    if (s.kind === 'right' || s.kind === 'left') return this.F(s.kind === 'right' ? 'navRight' : 'navLeft', { n }) + (s.p ? this.F('navNear', { p: s.p }) : '');
    if (s.kind === 'tramWalk') return this.F('navTramWalk', { n, p: s.p });
    if (s.kind === 'tramRide') return this.F('navTramRide', { n: s.k, p: s.p });
    return this.F('navArrive', { n, p: s.p });
  }

  stepIcon(k) { return { right: '↱', left: '↰', arrive: '🏁', tramWalk: '🚶', tramRide: '🚋' }[k] || '⬆'; }

  // ===== ตำแหน่งผู้ใช้: GPS จริงเท่านั้น (ไม่มีตำแหน่งจำลองแล้ว) =====
  // เริ่มติดตามเองเมื่อเปิดแผนที่/โปรแกรมเที่ยว หรือเมื่อกดปุ่ม 📍 (userAsked = แจ้งผลเป็นข้อความ)
  startGps(userAsked) {
    const S = k => this.L10(this.S[k]), S4 = k => this.L10(this.S4[k]);
    if (!navigator.geolocation) { if (userAsked) this.toast('📍', S('locDenied'), S4('gpsHow')); this.setState({ locMode: 'denied' }); return; }
    if (this.geoWatch != null) {
      if (userAsked && this.state.you && this.map) this.map.setView(this.state.you, 17);
      if (userAsked && !this.state.you) this.toast('📍', S4('gpsWaiting'), '');
      return;
    }
    this.gpsAsked = !!userAsked;
    this.setState({ locMode: this.state.you ? this.state.locMode : 'waiting' });
    this.geoWatch = navigator.geolocation.watchPosition(pos => {
      const ll = [pos.coords.latitude, pos.coords.longitude], first = !this.state.you;
      const upd = { you: ll, locMode: 'gps', locAcc: Math.round(pos.coords.accuracy || 0) };
      const st = this.state;
      if (st.navActive) { const r = this.curRoute(); if (r) upd.navProg = this.progressAlong(r.pts, ll); }
      this.setState(upd);
      if (first) {
        if (!this.insideZoo(ll)) this.toast('📍', S('locOut'), S4('locOutReal'));
        else if (this.gpsAsked) this.toast('📍', S('locOk'), '');
        if (this.map && (this.gpsAsked || !this.BOUNDS)) this.map.setView(ll, 17);
      }
    }, err => {
      navigator.geolocation.clearWatch(this.geoWatch); this.geoWatch = null;
      this.setState({ locMode: err && err.code === 1 ? 'denied' : 'none' });
      if (this.gpsAsked || err.code === 1) this.toast('📍', S('locDenied'), S4('gpsHow'));
    }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
  }

  useMyLoc = () => this.startGps(true);

  zoneAt(ll) { return ll ? this.THEME_ZONES.find(z => z.c && this.dist(ll, z.c) <= z.r) || null : null; }

  navToPlace(id, talk) {
    const p = this.getPlace(id), S4 = k => this.L10(this.S4[k]);
    if (!p || !p.ll) { this.toast('🧭', S4('navNoGeoTitle'), S4('navNoGeo')); if (talk) this.speak(S4('navNoGeo'), true); return; }
    if (!this.state.you) { this.startGps(true); this.toast('🧭', S4('navNoGeoTitle'), S4('needGps')); if (talk) this.speak(S4('needGps'), true); return; }
    this.setState({ screen: 'map', navDest: id, navRoute: 0, navFrom: this.state.you.slice(), sel: null, showPlan: false, navActive: false, navProg: 0, voiceSheet: false, zonePop: null }, () => {
      if (!talk) return;
      const r = this.curRoute(), p = this.getPlace(id);
      if (r && p) this.speak(this.F('navTo', { p: this.L10(p.n), n: r.min }) + '. ' + this.stepText(r.steps[0], r.steps[0].seg), true);
    });
  }

  navNearest(type, talk) {
    const you = this.state.you, S4 = k => this.L10(this.S4[k]);
    const list = this.SERVICES.filter(s => s.type === type && s.ll);
    if (!list.length) { this.toast('🧭', S4('navNoGeoTitle'), S4('navNoGeo')); if (talk) this.speak(S4('navNoGeo'), true); return; }
    if (!you) { this.startGps(true); this.toast('🧭', S4('navNoGeoTitle'), S4('needGps')); if (talk) this.speak(S4('needGps'), true); return; }
    const best = list.sort((a, b) => this.dist(you, a.ll) - this.dist(you, b.ll))[0];
    this.navToPlace(best.id, talk);
  }

  dist(a, b) {
    const k = 111320, dy = (b[0] - a[0]) * k, dx = (b[1] - a[1]) * k * Math.cos(a[0] * Math.PI / 180);
    return Math.sqrt(dx * dx + dy * dy);
  }

  // ระยะเดินจากตำแหน่ง GPS ของผู้ใช้ — ไม่มีพิกัดจุดหมาย หรือยังไม่มี GPS ก็บอกตรง ๆ
  walkLabel(ll) {
    if (!ll) return this.L10(this.S4.noGeo);
    if (!this.state.you) return this.L10(this.S4.needGps);
    const d = this.dist(this.state.you, ll) * 1.25;
    return this.F('walkMin', { n: Math.max(1, Math.round(d / this.WALK_SPEED)) }) + ' · ' + this.F('m', { n: Math.round(d) });
  }

  insideZoo(ll) { const B = this.BOUNDS; return !B || (ll[0] >= B[0][0] && ll[0] <= B[1][0] && ll[1] >= B[0][1] && ll[1] <= B[1][1]); }

  buildPlan() {
    const st = this.state, sp = this.WALK_SPEED, budget = st.planMin;
    const target = this.PLACES.find(p => p.id === st.planTarget) || this.PLACES[0];
    // ต้องมีตำแหน่ง GPS ผู้ใช้ และพิกัดของตัวที่อยากเจอ ถึงจะจัดเส้นทางได้
    if (!st.you || !target.ll) return { rows: [], used: 0, walked: 0, tight: false, back: 0, path: [], target: target, noGeo: true };
    let cur = st.you.slice(), used = 0, walked = 0;
    const rows = [], path = [st.you.slice()], seen = {};
    const add = (p, dwell) => {
      const d = this.dist(cur, p.ll), wt = Math.max(1, Math.round(d / sp));
      if (used + wt + dwell > budget) return false;
      used += wt; walked += d;
      rows.push({ walk: true, min: wt, m: Math.round(d) });
      rows.push({ stop: true, p: p, dwell: dwell, at: used });
      used += dwell; cur = p.ll.slice(); path.push(p.ll.slice()); seen[p.id] = 1;
      return true;
    };
    const mainDwell = Math.min(14, Math.max(6, Math.round(budget * 0.28)));
    const ok = add(target, mainDwell);
    if (ok) {
      for (let i = 0; i < 6; i++) {
        const rest = this.PLACES.filter(p => p.zone < 3 && p.ll && !seen[p.id])
          .sort((a, b) => this.dist(cur, a.ll) - this.dist(cur, b.ll));
        let added = false;
        for (let j = 0; j < rest.length; j++) {
          if (add(rest[j], budget > 90 ? 8 : 6)) { added = true; break; }
        }
        if (!added) break;
      }
    }
    const exit = this.PLACES.find(p => p.id === 'ticket');
    const back = exit && exit.ll ? Math.max(1, Math.round(this.dist(cur, exit.ll) / sp)) : 0;
    return { rows: rows, used: used, walked: Math.round(walked), tight: !ok, back: back, path: path, target: target, noGeo: false };
  }

  navVals(T, now, pad) {
    const st = this.state, clock = m => pad(Math.floor(m / 60) % 24) + ':' + pad(Math.round(m) % 60);
    const off = { navPreview: false, navActive: false, navRoutesView: [], navStepsView: [], navDestName: '', navDestIcon: '', navYouLabel: '', navEta: '', navNowIcon: '', navNowText: '', navNextText: '', hasNavNext: false, navRemainMin: '', navRemainDist: '', navEtaClock: '', startNav: () => {}, endNav: () => {} };
    const dest = this.getPlace(st.navDest);
    const routes = dest ? this.navRoutes() : [];
    if (!dest || !routes.length) return off;
    const si = Math.min(st.navRoute, routes.length - 1), r = routes[si];
    const meta = { fast: ['🚶', T.rFast, T.rFastNote], alt: ['🌳', T.rAlt, T.rAltNote], tram: ['🚋', T.rTram, T.rTramNote] };
    const prog = st.navProg;
    let ci = r.steps.findIndex(s => s.at > prog); if (ci < 0) ci = r.steps.length - 1;
    const cur = r.steps[ci], nxt = r.steps[ci + 1];
    const remain = Math.max(0, r.dist - prog), remMin = Math.max(1, Math.ceil(r.min * remain / Math.max(1, r.dist)));
    return {
      navPreview: !st.navActive, navActive: st.navActive,
      navRoutesView: routes.map((x, i) => ({
        icon: meta[x.kind][0], label: meta[x.kind][1],
        note: x.kind === 'tram' ? meta.tram[2] + ' · ' + this.F('navWait', { n: x.wait }) : meta[x.kind][2],
        time: this.F('min', { n: x.min }), distLabel: T.walkingDist + ' ' + this.F('m', { n: Math.round(x.walk) }),
        on: i === si, off: i !== si, pick: () => this.setState({ navRoute: i })
      })),
      navStepsView: r.steps.map(s => ({ icon: this.stepIcon(s.kind), text: this.stepText(s, s.seg) })),
      navDestName: this.L10(dest.n), navDestIcon: dest.icon,
      navYouLabel: T.yourLoc + ' · ' + (st.locMode === 'gps' ? 'GPS' + (st.locAcc ? ' ±' + st.locAcc + ' m' : '') : this.L10(this.S4.locNone)),
      navEta: this.F('eta', { p: clock(now + r.min) }),
      navNowIcon: this.stepIcon(cur.kind), navNowText: this.stepText(cur, cur.at - prog),
      hasNavNext: !!nxt, navNextText: nxt ? T.then + ': ' + this.stepText(nxt, nxt.seg) : '',
      navRemainMin: this.F('min', { n: remMin }), navRemainDist: this.F('m', { n: Math.round(remain) }),
      navEtaClock: this.F('eta', { p: clock(now + remMin) }),
      startNav: () => { const prog = st.you ? this.progressAlong(r.pts, st.you) : 0; this.setState({ navActive: true, navProg: prog, navFrom: st.navFrom || st.you }); },
      endNav: () => this.setState({ navActive: false, navDest: null, navProg: 0, navFrom: null })
    };
  }

  setMapEl = el => {
    this.mapEl = el;
    if (!el) { if (this.map) { this.map.remove(); this.map = null; } this.planLine = null; this.routeLayer = null; this.routeKey = null; return; }
    if (window.L) this.initMap(el);
  };

  initMap(el) {
    if (this.map) return;
    const L = window.L;
    this.map = L.map(el, { zoomControl: false, attributionControl: true });
    this.fitStartView();
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap contributors' }).addTo(this.map);
    this.zoneLayers = {};
    this.ZONE_POLYS.forEach(z => {
      if (z.pts) this.zoneLayers[z.z] = L.polygon(z.pts, { color: z.c, weight: 3, fillColor: z.c, fillOpacity: 0.22, lineJoin: 'round' }).addTo(this.map);
    });
    if (this.hasTramGeo()) this.tramLine = L.polyline(this.TRAM.map(t => t.ll).concat([this.TRAM[0].ll]), { color: '#24382C', weight: 3, dashArray: '2 8', opacity: .6 }).addTo(this.map);
    this.markers = {};
    this.PLACES.forEach(p => {
      if (!p.ll) return;
      const m = L.marker(p.ll, { icon: this.pinIcon(p) }).addTo(this.map);
      m.on('click', () => this.setState({ sel: p.id }));
      this.markers[p.id] = m;
    });
    this.svcLayers = { toilet: L.layerGroup(), shop: L.layerGroup(), tram: L.layerGroup() };
    this.SERVICES.forEach(s => {
      if (!s.ll) return;
      const m = L.marker(s.ll, { icon: L.divIcon({ className: '', html: '<div style="width:30px;height:30px;border-radius:10px;background:#fff;border:2px solid #24382C;box-shadow:0 2px 6px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;font-size:15px">' + s.icon + '</div>', iconSize: [30, 30], iconAnchor: [15, 15] }) });
      m.on('click', () => this.setState({ sel: s.id }));
      this.svcLayers[s.type].addLayer(m);
    });
    Object.keys(this.svcLayers).forEach(k => this.svcLayers[k].addTo(this.map));
    if (this.hasTramGeo()) this.tramMarker = L.marker(this.TRAM[0].ll, {
      icon: L.divIcon({ className: '', html: '<div style="width:38px;height:38px;border-radius:50%;background:#29A9E0;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;font-size:19px">🚋</div>', iconSize: [38, 38], iconAnchor: [19, 19] }), opacity: 0
    }).addTo(this.map);
    this.youMarker = null; // สร้างเมื่อได้ตำแหน่ง GPS ครั้งแรก (ใน syncMap)
    setTimeout(() => this.map && this.map.invalidateSize(), 60);
  }

  // มุมมองเริ่มต้น: กรอบสวนสัตว์ → ทุกจุดที่มีพิกัด → ตำแหน่งผู้ใช้ → ทั้งประเทศไทย
  fitStartView() {
    if (!this.map) return;
    const L = window.L;
    if (this.BOUNDS) return this.map.fitBounds(this.BOUNDS, { padding: [14, 14] });
    const pts = [].concat(this.PLACES, this.SERVICES, this.TRAM).map(p => p.ll).filter(Boolean);
    this.ZONE_POLYS.forEach(z => { if (z.pts) pts.push.apply(pts, z.pts); });
    if (pts.length > 1) return this.map.fitBounds(L.latLngBounds(pts), { padding: [30, 30], maxZoom: 17 });
    if (pts.length === 1) return this.map.setView(pts[0], 17);
    if (this.state.you) return this.map.setView(this.state.you, 17);
    this.map.setView([13.4, 101.0], 6);
  }

  pinIcon(p) {
    const v = this.crowd(p), k = v == null ? 'none' : this.lvlKey(v), c = v == null ? '#8E9C93' : this.lvlColor(k);
    const on = this.state.sel === p.id;
    const sz = on ? 50 : 42;
    return window.L.divIcon({
      className: '',
      html: '<div style="width:' + sz + 'px;height:' + sz + 'px;border-radius:50%;background:#fff;border:3px solid ' + c + ';box-shadow:0 3px 9px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;font-size:' + (on ? 24 : 20) + 'px;position:relative"><span>' + p.icon + '</span><span style="position:absolute;bottom:-5px;right:-5px;background:' + c + ';color:#fff;font:700 9px/1 sans-serif;padding:3px 5px;border-radius:8px;border:2px solid #fff">' + (v == null ? '–' : v) + '</span></div>',
      iconSize: [sz, sz], iconAnchor: [sz / 2, sz / 2]
    });
  }

  syncMap() {
    if (!this.map) return;
    const L = window.L, st = this.state;
    if (this.svcLayers) Object.keys(this.svcLayers).forEach(k => { const g = this.svcLayers[k], off = st.svcOff[k]; if (off && this.map.hasLayer(g)) this.map.removeLayer(g); if (!off && !this.map.hasLayer(g)) g.addTo(this.map); });
    const youLL = this.youLL();
    if (youLL && !this.youMarker) {
      this.youMarker = L.marker(youLL, {
        icon: L.divIcon({ className: '', html: '<div style="position:relative;width:22px;height:22px"><div style="position:absolute;inset:0;border-radius:50%;background:#2B7FFF;animation:zdpulse 1.8s ease-out infinite"></div><div style="position:absolute;inset:4px;border-radius:50%;background:#2B7FFF;border:2px solid #fff"></div></div>', iconSize: [22, 22], iconAnchor: [11, 11] })
      }).addTo(this.map);
    } else if (youLL && this.youMarker) this.youMarker.setLatLng(youLL);
    else if (!youLL && this.youMarker) { this.map.removeLayer(this.youMarker); this.youMarker = null; }
    const from = st.navFrom || st.you;
    const rk = st.navDest && from ? st.navDest + '|' + st.navRoute + '|' + from.join() : '';
    if (rk !== this.routeKey) {
      this.routeKey = rk;
      if (this.routeLayer) { this.map.removeLayer(this.routeLayer); this.routeLayer = null; }
      const routes = rk ? this.navRoutes() : [];
      if (routes.length) {
        const si = Math.min(st.navRoute, routes.length - 1), g = L.layerGroup();
        routes.forEach((r, i) => {
          if (i === si) return;
          const pl = L.polyline(r.pts, { color: '#8E9C93', weight: 7, opacity: .85, lineCap: 'round', lineJoin: 'round', dashArray: r.kind === 'tram' ? '1 11' : null });
          pl.on('click', () => this.setState({ navRoute: i }));
          g.addLayer(pl);
        });
        const sr = routes[si];
        g.addLayer(L.polyline(sr.pts, { color: '#fff', weight: 12, opacity: 1, lineCap: 'round', lineJoin: 'round' }));
        g.addLayer(L.polyline(sr.pts, { color: '#2B7FFF', weight: 7, opacity: 1, lineCap: 'round', lineJoin: 'round', dashArray: sr.kind === 'tram' ? '1 11' : null }));
        g.addTo(this.map);
        this.routeLayer = g;
        if (!st.navActive) this.map.fitBounds(L.latLngBounds(sr.pts), { paddingTopLeft: [30, 130], paddingBottomRight: [30, 420], maxZoom: 18 });
      }
    }
    if (st.navActive && youLL) {
      if (!this.navZoomed) { this.navZoomed = true; this.map.setView(youLL, 18); }
      else if (!this._lastPan || this._lastPan !== youLL.join()) { this._lastPan = youLL.join(); this.map.panTo(youLL, { animate: true, duration: 1.4 }); }
    } else this.navZoomed = false;
    const path = this.state.showPlan ? this.buildPlan().path : [];
    if (path.length > 1) {
      if (!this.planLine) this.planLine = L.polyline(path, { color: '#EE1C79', weight: 6, opacity: .92, lineCap: 'round', lineJoin: 'round' }).addTo(this.map);
      else this.planLine.setLatLngs(path);
    } else if (this.planLine) { this.map.removeLayer(this.planLine); this.planLine = null; }
    this.PLACES.forEach(p => { const m = this.markers[p.id]; if (m) m.setIcon(this.pinIcon(p)); });
    if (this.tramMarker) { const ts = this.tramState(); if (ts.ll) this.tramMarker.setLatLng(ts.ll); this.tramMarker.setOpacity(ts.none || !ts.ll ? 0 : 1); }
    this.ZONE_POLYS.forEach(z => {
      const lay = this.zoneLayers[z.z]; if (!lay) return;
      const off = this.state.zonesOff[z.z];
      if (off && this.map.hasLayer(lay)) this.map.removeLayer(lay);
      if (!off && !this.map.hasLayer(lay)) lay.addTo(this.map);
    });
  }

  startRoute = r => () => {
    this.setState({ screen: 'map', sel: r.stops[0] });
    this.toast('🧭', this.L10(r.n), this.L10({ th: 'ปักหมุดจุดแรกให้แล้วบนแผนที่', en: 'First stop pinned on the map', zh: '已在地图标出第一站' }));
  };
