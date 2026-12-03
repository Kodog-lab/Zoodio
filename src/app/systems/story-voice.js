  // ===== ระบบ: สัตว์เล่าเรื่องและเสียง — เรื่องเล่า/ถาม AI, เสียงของสัตว์แต่ละตัว, อ่านออกเสียง, สั่งงานด้วยเสียง, โหมดคนหูหนวก =====
  // ไฟล์นี้เป็นส่วนหนึ่งของ class Component — รวมเป็นไฟล์เดียวด้วย scripts/build.mjs (ดู src/app/component.js)

  ai() {
    try { if (window.claude && window.claude.complete) return window.claude; } catch (e) {}
    try { if (window.parent && window.parent !== window && window.parent.claude && window.parent.claude.complete) return window.parent.claude; } catch (e) {}
    try { if (window.top && window.top !== window && window.top.claude && window.top.claude.complete) return window.top.claude; } catch (e) {}
    return null;
  }

  pickVoice(cute) {
    const ss = window.speechSynthesis; if (!ss) return null;
    const vs = ss.getVoices() || []; if (!vs.length) return null;
    const want = this.bcp().toLowerCase(), base = want.split('-')[0];
    const norm = x => (x.lang || '').toLowerCase().replace('_', '-');
    // โหมดสัตว์เล่าเรื่อง: เลือกเสียงที่ใสกว่า (เสียงผู้หญิง/เด็ก/เสียงคุณภาพสูง) ถ้าเครื่องมีให้เลือก
    const score = x => cute ? (/female|woman|girl|child|kid|premwadee|achara|kanya|narisa|xiaoxiao|xiaoyi|jenny|aria|ana\b|zira|samantha|google/i.test(x.name) ? 2 : 0) + (/natural|online|neural|enhanced|premium/i.test(x.name) ? 1 : 0) - (/\bmale\b|pattara|\bman\b|guy|david|mark|yunxi|yunyang/i.test(x.name) ? 2 : 0) : 0;
    const best = list => list.slice().sort((a, b) => score(b) - score(a))[0];
    let v = best(vs.filter(x => norm(x) === want)) || best(vs.filter(x => norm(x).split('-')[0] === base));
    if (!v && this.state.lang.indexOf('x:') === 0 && this.xmeta[this.state.lang]) {
      const eng = (this.xmeta[this.state.lang].english || '').toLowerCase();
      let dn = null; try { dn = new Intl.DisplayNames(['en'], { type: 'language' }); } catch (e) {}
      if (dn && eng) v = vs.find(x => { try { const n = (dn.of(x.lang.split('-')[0]) || '').toLowerCase(); return n && (eng.indexOf(n) >= 0 || n.indexOf(eng) >= 0); } catch (e) { return false; } });
    }
    return v || null;
  }

  // เสียงของสัตว์แต่ละตัวในโหมดเล่าเรื่อง: pitch (0–2) / rate และเสียงเอฟเฟกต์สั้น ๆ ก่อนพูด
  ANIMAL_VOICE = {
    moodeng: { pitch: 1.7, rate: 1.02, cue: 'bloop' },   // ฮิปโปเด็ก เสียงใส เด้ง ๆ
    penguin: { pitch: 1.55, rate: 1.1, cue: 'peep' },    // เพนกวิน เร็ว ร่าเริง
    elephant: { pitch: 1.15, rate: 0.9, cue: 'toot' },   // ช้าง ใจดี ช้า ๆ
    tiger: { pitch: 1.3, rate: 0.95, cue: 'purr' },      // เสือน้อย ทำเสียงขู่แต่ไม่น่ากลัว
    lemur: { pitch: 1.8, rate: 1.15, cue: 'chirp' },     // ลีเมอร์ ซน เสียงเล็ก
    africa: { pitch: 1.4, rate: 0.92, cue: 'boing' }     // ยีราฟ อ่อนโยน
  };

  // เสียงเอฟเฟกต์สังเคราะห์ด้วย Web Audio (ไม่ต้องโหลดไฟล์เสียง)
  playCue(kind) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC || !kind) return 0;
      const ac = this._ac || (this._ac = new AC()); if (ac.state === 'suspended') ac.resume();
      const t0 = ac.currentTime + 0.02;
      const tone = (type, f0, f1, start, dur, vol, wobble) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.setValueAtTime(f0, t0 + start); o.frequency.exponentialRampToValueAtTime(f1, t0 + start + dur);
        if (wobble) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = wobble; lg.gain.value = f0 * 0.25; l.connect(lg); lg.connect(o.frequency); l.start(t0 + start); l.stop(t0 + start + dur); }
        g.gain.setValueAtTime(0.0001, t0 + start); g.gain.exponentialRampToValueAtTime(vol, t0 + start + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dur);
        o.connect(g); g.connect(ac.destination); o.start(t0 + start); o.stop(t0 + start + dur + 0.02);
      };
      const cues = {
        bloop: () => { tone('sine', 260, 620, 0, 0.16, 0.18); tone('sine', 330, 760, 0.18, 0.14, 0.14); return 340; },
        peep: () => { tone('triangle', 1300, 1500, 0, 0.08, 0.1); tone('triangle', 1500, 1700, 0.12, 0.08, 0.1); return 230; },
        toot: () => { tone('triangle', 220, 330, 0, 0.32, 0.16, 7); return 360; },
        purr: () => { tone('sawtooth', 95, 80, 0, 0.38, 0.05, 22); return 400; },
        chirp: () => { tone('sine', 1500, 2600, 0, 0.07, 0.09); tone('sine', 1600, 2800, 0.1, 0.07, 0.09); tone('sine', 1700, 3000, 0.2, 0.07, 0.08); return 300; },
        boing: () => { tone('sine', 180, 520, 0, 0.12, 0.16); tone('sine', 520, 260, 0.12, 0.2, 0.12, 12); return 340; }
      };
      return cues[kind] ? cues[kind]() : 0;
    } catch (e) { return 0; }
  }

  // prof = เสียงของสัตว์ (ANIMAL_VOICE) — ไม่ส่งมา = เสียงปกติของแอป
  speak(text, force, prof) {
    const ss = window.speechSynthesis;
    if (!(this.state.voice || force) || !ss || !text) return;
    if (!this._vInit) { this._vInit = true; ss.getVoices(); if ('onvoiceschanged' in ss) ss.addEventListener('voiceschanged', () => { this._voicesReady = true; }); }
    ss.cancel();
    const voice = this.pickVoice(!!prof);
    const parts = String(text).replace(/\s+/g, ' ').match(/[^.!?。！？\n]{1,180}[.!?。！？]?/g) || [text];
    clearTimeout(this._spT);
    const lead = prof ? this.playCue(prof.cue) : 0;
    this._spT = setTimeout(() => {
      parts.forEach(p => {
        const u = new SpeechSynthesisUtterance(p.trim());
        if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = this.bcp();
        u.rate = prof ? prof.rate : 0.95;
        u.pitch = prof ? prof.pitch : 1;
        ss.speak(u);
      });
      if (ss.paused) ss.resume();
    }, 80 + lead);
    if (!voice && (ss.getVoices() || []).length && this._noVoiceWarned !== this.state.lang) {
      this._noVoiceWarned = this.state.lang;
      this.setState({ toast: { icon: '🔇', title: this.L10(this.S.noVoiceTitle), body: this.L10(this.S.noVoiceBody) } });
      clearTimeout(this.tt); this.tt = setTimeout(() => this.setState({ toast: null }), 5000);
    }
  }

  announce(s) {
    if (!this.state.voice) return;
    const k = { home: 'tabHome', map: 'tabMap', shows: 'tabSchedule', checkin: 'tabCheck', rewards: 'tabGift', tram: 'tramTitle', routes: 'routesTitle', settings: 'settings', story: 'storyMode' }[s];
    let t = k ? this.L10(this.S[k]) : '';
    if (s === 'home' && !this.state.guest) t += '. ' + this.state.points + ' ' + this.L10(this.S.points);
    if (s === 'map') t += '. ' + this.L10(this.S.voiceMapHint);
    this.speak(t);
  }

  readScreen() {
    const v = this.renderVals(), T = v.t, s = this.state.screen;
    let txt;
    if (s === 'home') txt = T.points + ' ' + v.points + '. ' + v.rewardHint + '. ' + T.nextShow + ': ' + v.upcoming.map(u => u.name + ' ' + u.time + ', ' + u.countdown).join('. ');
    else if (s === 'shows') txt = v.schedule.map(x => x.name + ': ' + x.slots.map(r => r.time + ' ' + r.status).join(', ')).join('. ');
    else if (s === 'tram') txt = v.tramSub;
    else if (s === 'rewards') txt = T.myPoints + ' ' + v.points + '. ' + v.coupons.filter(c => c.ready).map(c => c.name).join(', ');
    else if (s === 'story') txt = v.storyMsgsView.map(m => m.text).join(' ');
    else if (s === 'map' && this.state.navActive) txt = v.navNowText + '. ' + v.navRemainMin;
    else txt = v.topCrowd.length ? T.crowdNow + ': ' + v.topCrowd.map(p => p.name + ' ' + p.crowdLabel).join(', ') : this.L10(this.S4.crowdNoneAll);
    this.speak(txt, true);
  }

  flash(text) {
    try { if (navigator.vibrate) navigator.vibrate([180, 90, 180, 90, 300]); } catch (e) {}
    this.setState({ flashAt: Date.now(), caption: text || this.state.caption });
    clearTimeout(this.ft); this.ft = setTimeout(() => this.setState({ flashAt: 0 }), 1500);
    clearTimeout(this.ct); this.ct = setTimeout(() => this.setState({ caption: '' }), 4500);
  }

  startListen = () => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (!R) { this.setState({ voiceSheet: true, listening: false, noMic: true, heard: '' }); this.speak(this.L10(this.S.noMic), true); return; }
    this.setState({ voiceSheet: true, listening: true, noMic: false, heard: '' });
    const rec = new R(); rec.lang = this.bcp(); rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onresult = e => { const txt = e.results[0][0].transcript; this.setState({ heard: txt, listening: false }); this.runCommand(txt); };
    rec.onerror = () => this.setState({ listening: false });
    rec.onend = () => this.setState({ listening: false });
    try { rec.start(); } catch (e) { this.setState({ listening: false }); }
  };

  runCommand(txt) {
    const s = (txt || '').toLowerCase(), has = a => a.some(w => s.indexOf(w) >= 0);
    const v = () => this.renderVals();
    if (has(['ห้องน้ำ', 'toilet', 'restroom', 'bathroom', '厕所', '洗手间', 'туалет', 'حمام', 'دورة مياه', 'トイレ', '화장실'])) return this.navNearest('toilet', true);
    if (has(['อ่าน', 'read', '朗读', 'прочитай', 'اقرأ'])) { this.setState({ voiceSheet: false }); return this.readScreen(); }
    if (has(['รถราง', 'tram', '游览车', 'трамвай', 'ترام'])) { const x = v(); this.setState({ screen: 'tram', voiceSheet: false }); return this.speak(x.tramSub, true); }
    if (has(['ตื่น', 'awake', '醒', 'не спит', 'مستيقظ'])) { const x = v(); this.setState({ voiceSheet: false }); return this.speak(x.animals.filter(a => a.awake).map(a => a.name).join(', '), true); }
    if (has(['โชว์', 'show', '表演', 'шоу', 'عرض'])) { const x = v(); this.setState({ voiceSheet: false }); return this.speak(x.upcoming.map(u => u.name + ' ' + u.time + ', ' + u.countdown).join('. '), true); }
    const story = has(['เล่าเรื่อง', 'story', '故事', 'истори', 'قصة']);
    const hit = this.PLACES.concat(this.SERVICES).find(p => {
      const names = [p.n.th, p.n.en, p.n.zh, p.n.ru, p.n.ar, this.L10(p.n)].filter(Boolean).map(n => n.split('(')[0].split('·')[0].trim().toLowerCase()).concat(this.ALIAS[p.id] || []);
      return names.some(n => n && s.indexOf(n) >= 0);
    });
    if (hit) { if (story && this.STORIES[hit.id]) { this.setState({ voiceSheet: false }); return this.openStory(hit.id)(); } return this.navToPlace(hit.id, true); }
    this.speak(this.L10(this.S.noUnderstand), true);
  }

  setMsgs(key, arr) { this.setState(s => ({ storyMsgs: Object.assign({}, s.storyMsgs, { [key]: arr }) })); }

  ensureStory(id) {
    const lang = this.state.lang, key = id + '|' + lang, base = this.STORIES[id];
    if (!base || this.state.storyMsgs[key]) return;
    this.storyReq = key;
    if (base[lang]) return this.setMsgs(key, base[lang].map(t => ({ who: 'a', text: t })));
    const fallback = () => this.setMsgs(key, base.en.map(t => ({ who: 'a', text: t })));
    if (!this.ai()) {
      if (!this.state.api) return fallback();
      this.setState({ storyLoading: true });
      window.ZoodioApi.call('POST', '/api/story', { mode: 'translate', placeId: id, lang: this.langEnglish(), paragraphs: base.en })
        .then(d => this.setMsgs(key, d.paragraphs.map(t => ({ who: 'a', text: t }))))
        .catch(fallback).finally(() => this.setState({ storyLoading: false }));
      return;
    }
    this.setState({ storyLoading: true });
    this.ai().complete({ max_tokens: 2000, messages: [{ role: 'user', content: 'Translate these 4 short first-person paragraphs, told by a zoo animal to a young child, into ' + this.langEnglish() + '. Keep them warm, simple and accurate. Reply with ONLY a JSON array of 4 strings.\n' + JSON.stringify(base.en) }] })
      .then(txt => { const a = JSON.parse(txt.slice(txt.indexOf('['), txt.lastIndexOf(']') + 1)); this.setMsgs(key, a.map(t => ({ who: 'a', text: t }))); })
      .catch(fallback).finally(() => this.setState({ storyLoading: false }));
  }

  openStory = id => () => {
    this.setState({ screen: 'story', storyId: id, prevScreen: this.state.screen === 'story' ? this.state.prevScreen : this.state.screen, zonePop: null, sel: null }, () => this.ensureStory(id));
    this.announce('story');
  };

  askStory(q) {
    const st = this.state, id = st.storyId, key = id + '|' + st.lang, p = this.getPlace(id);
    if (!q || !q.trim() || !p) return;
    const prev = st.storyMsgs[key] || [], cur = prev.concat([{ who: 'me', text: q.trim() }]);
    this.setMsgs(key, cur); this.setState({ storyInput: '' });
    if (!this.ai() && !this.state.api) return;
    this.setState({ storyLoading: true });
    const intro = cur.filter((m, i) => m.who === 'a' && cur.slice(0, i).every(x => x.who === 'a')).map(m => m.text).join('\n\n');
    const rest = cur.slice(cur.findIndex(m => m.who === 'me'));
    const msgs = [{ role: 'user', content: 'Please tell me about yourself.' }, { role: 'assistant', content: intro || '...' }].concat(rest.map(m => ({ role: m.who === 'me' ? 'user' : 'assistant', content: m.text })));
    if (!this.ai()) {
      window.ZoodioApi.call('POST', '/api/story', { mode: 'chat', placeId: id, lang: this.langEnglish(), messages: msgs.map(m => ({ role: m.role, content: m.content.slice(0, 600) })) })
        .then(d => { this.setMsgs(key, cur.concat([{ who: 'a', text: d.text.trim() }])); this.speak(d.text, false, this.ANIMAL_VOICE[id]); })
        .catch(e => this.toast('⚠️', this.L10(this.S4.storyFail), this.errText(e)))
        .finally(() => this.setState({ storyLoading: false }));
      return;
    }
    this.ai().complete({ max_tokens: 400, system: 'You are ' + p.n.en + ', an animal living at Khao Kheow Open Zoo in Chonburi, Thailand. Talk in the first person to a child aged 5-10. Answer in ' + this.langEnglish() + ' in 2-3 short, warm, simple sentences. Stay factual about your species; if you are not sure, say so kindly. Use at most one emoji.', messages: msgs })
      .then(ans => { this.setMsgs(key, cur.concat([{ who: 'a', text: ans.trim() }])); this.speak(ans, false, this.ANIMAL_VOICE[id]); })
      .catch(() => {}).finally(() => this.setState({ storyLoading: false }));
  }
