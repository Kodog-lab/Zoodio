  // ===== ระบบ: สถานะของแอป (state) — ค่าที่หน้าจอใช้และเปลี่ยนระหว่างใช้งาน =====
  // ไฟล์นี้เป็นส่วนหนึ่งของ class Component — รวมเป็นไฟล์เดียวด้วย scripts/build.mjs (ดู src/app/component.js)

  state = {
    lang: 'th', screen: 'landing', prevTab: 'home',
    phone: '0812345678',
    points: 4, visits: 2,
    checkins: ['penguin', 'elephant'],
    sel: null, showTab: 'a',
    planMin: 40, planTarget: 'moodeng', showPlan: false, you: null, locMode: 'none', navFrom: null, guest: false, langOpen: false, navDest: null, navRoute: 0, navActive: false, navProg: 0, wechat: false, lineOa: false, dataShare: true, voice: false, deaf: false, flashAt: 0, caption: '', zonePopOn: true, zonePop: null, svcOff: {}, storyId: null, storyMsgs: {}, storyLoading: false, storyInput: '', xl: {}, xLoading: null, customLang: '', voiceSheet: false, heard: '', listening: false, noMic: false, prevScreen: 'home',
    zonesOff: {}, toast: null, tick: 0, mapReady: false,
    tramFeed: { status: 'loading', positions: [] },
    drv: { token: '', running: false, sentAt: 0, fix: null, err: '', tramId: '' },
    // ===== backend (มีเมื่อเปิดผ่าน server ที่มี /api) =====
    api: false, auth: {}, live: null, user: null, today: null, checkinAt: {},
    consent: false, otpStep: 'phone', otpCode: '', otpBusy: false, otpErr: '', otpDev: '',
    scanOn: false, scanErr: '', manualCode: '', busy: false, couponOpen: null
  };

  YOU = null;

  WALK_SPEED = 58;
