  // ===== ระบบ: ภาษา — เลือกภาษา แปลข้อความ แปลทั้งแอปเป็นภาษาเพิ่มเติม (ผ่าน /api/translate) =====
  // ไฟล์นี้เป็นส่วนหนึ่งของ class Component — รวมเป็นไฟล์เดียวด้วย scripts/build.mjs (ดู src/app/component.js)

  MORE_LANGS = [['ja', '日本語', 'Japanese', 'ja-JP'], ['ko', '한국어', 'Korean', 'ko-KR'], ['vi', 'Tiếng Việt', 'Vietnamese', 'vi-VN'], ['lo', 'ລາວ', 'Lao', 'lo-LA'], ['km', 'ខ្មែរ', 'Khmer', 'km-KH'], ['my', 'မြန်မာ', 'Burmese', 'my-MM'], ['ms', 'Melayu', 'Malay', 'ms-MY'], ['id', 'Indonesia', 'Indonesian', 'id-ID'], ['hi', 'हिन्दी', 'Hindi', 'hi-IN'], ['fr', 'Français', 'French', 'fr-FR'], ['de', 'Deutsch', 'German', 'de-DE'], ['es', 'Español', 'Spanish', 'es-ES'], ['it', 'Italiano', 'Italian', 'it-IT'], ['pt', 'Português', 'Portuguese', 'pt-PT'], ['tr', 'Türkçe', 'Turkish', 'tr-TR'], ['he', 'עברית', 'Hebrew', 'he-IL']];

  xmeta = {};

  builtinLang(v) {
    const s = (v || '').trim().toLowerCase();
    const m = { th: ['th', 'thai', 'ไทย', 'ภาษาไทย'], en: ['en', 'english', 'eng', 'อังกฤษ', 'ภาษาอังกฤษ', '英语', '英文'], zh: ['zh', 'chinese', 'mandarin', 'จีน', 'ภาษาจีน', '中文', '汉语', '简体中文'], ru: ['ru', 'russian', 'รัสเซีย', 'ภาษารัสเซีย', 'русский'], ar: ['ar', 'arabic', 'อาหรับ', 'ภาษาอาหรับ', 'العربية', 'عربي'] };
    return Object.keys(m).find(k => m[k].indexOf(s) >= 0) || null;
  }

  isRtl() { const l = this.state.lang; if (l === 'ar') return true; const m = this.xmeta[l]; return !!(m && /arab|hebrew|urdu|persian|farsi|pashto|yiddish|עברית|اردو|فارسی/i.test(m.english + ' ' + m.label)); }

  langShort() { const l = this.state.lang; return { th: 'ไทย', en: 'EN', zh: '中文', ru: 'RU', ar: 'عربي' }[l] || (this.xmeta[l] ? this.xmeta[l].label : l); }

  langEnglish() { const l = this.state.lang; return { th: 'Thai', en: 'English', zh: 'Simplified Chinese', ru: 'Russian', ar: 'Arabic' }[l] || (this.xmeta[l] ? this.xmeta[l].english : 'English'); }

  bcp() { const l = this.state.lang; return { th: 'th-TH', en: 'en-US', zh: 'zh-CN', ru: 'ru-RU', ar: 'ar-SA' }[l] || (this.xmeta[l] && this.xmeta[l].bcp) || 'en-US'; }

  allEn() {
    const set = new Set(), add = o => { if (o && o.en) set.add(o.en); };
    Object.values(this.S).forEach(add); Object.values(this.TPL).forEach(add); Object.values(this.S4).forEach(add);
    this.PLACES.concat(this.SERVICES, this.TRAM).forEach(p => add(p.n));
    this.SERVICES.forEach(s => add(s.info));
    this.SHOWS.forEach(s => { add(s.n); add(s.note); });
    this.COUPONS.forEach(c => { add(c.n); add(c.cond); });
    this.ROUTES.forEach(r => { add(r.n); add(r.meta); add(r.why); });
    this.THEME_ZONES.forEach(z => { add(z.n); add(z.sub); });
    Object.keys(this.TRX.ru).forEach(k => set.add(k));
    return Array.from(set);
  }

  async translateTo(code, english, label, bcp) {
    const bl = this.builtinLang(english) || this.builtinLang(label) || this.builtinLang(code);
    if (bl) { this.setState({ lang: bl, langOpen: false, customLang: '' }); return; }
    const key = 'x:' + code;
    this.xmeta[key] = { english, label, bcp };
    if (this.state.xl[key]) { this.setState({ lang: key, langOpen: false }); return; }
    // แปลผ่าน Claude ในหน้า artifact ถ้ามี ไม่งั้นผ่าน server (/api/translate ซึ่งเก็บผลแปลไว้ให้คนต่อไป)
    const ai = this.ai(), viaApi = !ai && this.state.api;
    if (!ai && !viaApi) { this.toast('⚠️', this.L10(this.S.translateFail), this.L10(this.S.translateOffline)); return; }
    this.setState({ xLoading: label });
    const all = this.allEn(), chunks = [];
    for (let i = 0; i < all.length; i += 25) chunks.push(all.slice(i, i + 25));
    const parse = txt => { const s = txt.indexOf('['), e = txt.lastIndexOf(']'); if (s < 0 || e < s) throw new Error('no json'); return JSON.parse(txt.slice(s, e + 1)); };
    const ask = c => viaApi
      ? window.ZoodioApi.call('POST', '/api/translate', { lang: english, strings: c }).then(d => d.strings)
      : ai.complete({ max_tokens: 4000, messages: [{ role: 'user', content: 'Translate every item of this JSON array from English into ' + english + ' for the interface of a family-friendly zoo app (Khao Kheow Open Zoo, Thailand). Keep placeholders such as {n} {p} {a} {b} exactly; keep emoji, numbers and times; keep ZOODIO, QR, GPS, LINE, Google, WeChat and Flying Parade unchanged. Reply with ONLY a JSON array of exactly ' + c.length + ' strings in the same order, no markdown.\n\n' + JSON.stringify(c) }] }).then(parse);
    const map = {}; let ok = 0, unsupported = false;
    // ส่งทีละ 4 ชุดพร้อมกัน ไม่ยิงทั้งหมดในครั้งเดียว
    for (let i = 0; i < chunks.length && !unsupported; i += 4) {
      await Promise.all(chunks.slice(i, i + 4).map(async c => {
        for (let t = 0; t < 2; t++) {
          try { const arr = await ask(c); c.forEach((en, j) => { if (typeof arr[j] === 'string' && arr[j].trim()) { map[en] = arr[j]; ok++; } }); return; }
          catch (e) { if (e && e.code === 'bad_lang') { unsupported = true; return; } if (e && (e.code === 'rate_limited' || e.code === 'ai_not_configured')) return; }
        }
      }));
    }
    if (unsupported) { this.setState({ xLoading: null }); this.toast('⚠️', this.L10(this.S4.langUnsupported), english); return; }
    if (!ok) { this.setState({ xLoading: null }); this.toast('⚠️', this.L10(this.S.translateFail), ''); return; }
    this.setState(s => ({ xl: Object.assign({}, s.xl, { [key]: map }), lang: key, xLoading: null, langOpen: false, customLang: '' }));
  }

  L10(o) { if (!o) return ''; const l = this.state.lang; if (o[l]) return o[l]; if (l.indexOf('x:') === 0) { const m = this.state.xl[l]; return (m && o.en && m[o.en]) || o.en || o.th || ''; } const x = this.TRX[l] && o.en && this.TRX[l][o.en]; return x || o.en || o.th || ''; }

  F(key, v) { const o = this.TPL[key], l = this.state.lang; let s = o[l] || (l.indexOf('x:') === 0 && this.state.xl[l] && this.state.xl[l][o.en]) || o.en; Object.keys(v || {}).forEach(k => { s = s.split('{' + k + '}').join(v[k]); }); return s; }

  setLang = l => () => this.setState({ lang: l });
