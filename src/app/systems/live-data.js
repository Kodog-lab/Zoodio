  // ===== ระบบ: ข้อมูลสด — ความหนาแน่น, สัตว์ตื่นรึยัง, เวลา/วันหยุด, รอบโชว์ (ค่าจำลองเฉพาะโหมดเดโม) =====
  // ไฟล์นี้เป็นส่วนหนึ่งของ class Component — รวมเป็นไฟล์เดียวด้วย scripts/build.mjs (ดู src/app/component.js)

  simDate() {
    const d = new Date();
    if (d.getHours() < 8 || d.getHours() > 17) { d.setHours(10); d.setMinutes(24); }
    return d;
  }

  mins() { const d = this.simDate(); return d.getHours() * 60 + d.getMinutes(); }

  isWeekend() { const g = new Date().getDay(); return g === 0 || g === 5 || g === 6; }

  crowd(p) {
    const lv = this.state.live && this.state.live.crowd && this.state.live.crowd[p.id];
    if (lv) return lv.level; // ค่าจริงจากพนักงาน หรือประมาณจากจำนวนเช็คอิน
    if (this.state.api) return null; // เว็บจริง: ไม่มีข้อมูล = บอกว่าไม่มี (ไม่แสดงตัวเลขจำลอง)
    const t = this.state.tick; // โหมดเดโมเท่านั้น: ตัวเลขจำลอง
    const h = this.mins() / 60;
    const peak = Math.max(0, 1 - Math.abs(h - 12) / 5);
    const jit = ((Math.sin(t * 0.7 + p.base) + Math.sin(t * 0.31 + p.base * 7)) * 11);
    const lvl = Math.round(Math.max(4, Math.min(100, p.base * (0.55 + peak * 0.6) + jit)));
    return lvl;
  }

  lvlKey(v) { return v < 35 ? 'low' : v < 68 ? 'mid' : 'high'; }

  lvlColor(k) { return k === 'low' ? '#0FA24C' : k === 'mid' ? '#F7A81B' : '#EE1C79'; }

  lvlLabel(k) { return this.L10(this.S[k === 'low' ? 'cLow' : k === 'mid' ? 'cMid' : 'cHigh']); }

  awakeOf(p) {
    const la = this.state.live && this.state.live.animals && this.state.live.animals[p.id];
    if (la) return la.status; // สถานะที่เจ้าหน้าที่ดูแลสัตว์ตั้งไว้
    if (this.state.api) return 'unknown'; // เว็บจริง: ยังไม่มีรายงาน
    const h = this.mins() / 60; // โหมดเดโมเท่านั้น: จำลองตามช่วงเวลา
    if (h < p.wake[0] || h > p.wake[1]) return 'inside';
    const nap = Math.sin(h * 1.3 + p.base) > 0.72;
    return nap ? 'napping' : 'awake';
  }

  awakeLabel(k) {
    if (k === 'unknown') return this.L10(this.S4.awakeNone);
    const m = { awake: { th: 'ตื่นแล้ว', en: 'Awake', zh: '醒着' }, napping: { th: 'กำลังงีบ', en: 'Napping', zh: '在午睡' }, inside: { th: 'อยู่ในโรงเรือน', en: 'Indoors', zh: '在室内' } };
    return this.L10(m[k]);
  }

  showInWindow(now, span) {
    const weekend = this.isWeekend();
    let hit = null;
    this.SHOWS.forEach(s => {
      (weekend ? s.we : s.wk).forEach(x => {
        const m = (+x.split(':')[0]) * 60 + (+x.split(':')[1]);
        if (!hit && m >= now && m <= now + span) hit = this.L10(s.n) + ' · ' + x;
      });
    });
    return hit;
  }
