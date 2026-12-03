
class Component extends DCLogic {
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

  S = {
    zooName: { th: 'สวนสัตว์เปิดเขาเขียว', en: 'Khao Kheow Open Zoo', zh: '考翠开放动物园' },
    scanOk: { th: 'สแกน QR สำเร็จ', en: 'QR scanned', zh: '扫码成功' },
    welcome: { th: 'ยินดีต้อนรับสู่', en: 'Welcome to', zh: '欢迎来到' },
    landingSub: { th: 'เพื่อนเที่ยวสวนสัตว์ ใช้ผ่านเบราว์เซอร์ ไม่ต้องโหลดแอป', en: 'Your zoo companion — right in the browser, no app to install', zh: '您的动物园向导，无需下载应用' },
    f1t: { th: 'แผนที่แบบเรียลไทม์', en: 'Live park map', zh: '实时园区地图' },
    f1s: { th: 'ดูว่าจุดไหนคนเยอะ จุดไหนว่าง', en: 'See which spots are busy right now', zh: '查看各点人流密度' },
    f2t: { th: 'สัตว์ตื่นรึยัง + รอบโชว์', en: 'Awake now + show times', zh: '动物醒了吗 + 表演时间' },
    f2s: { th: 'ไปให้ถูกเวลา ไม่พลาดรอบสำคัญ', en: 'Never miss the feeding or parade', zh: '不错过每一场表演' },
    f3t: { th: 'เช็คอินสะสมแต้ม', en: 'Check in, earn points', zh: '打卡集分' },
    f3s: { th: 'มาครบ 3 ครั้ง รับส่วนลด 10%', en: '3 visits = 10% off next ticket', zh: '来满3次享9折' },
    loginPhone: { th: 'เข้าสู่ระบบด้วยเบอร์โทร', en: 'Sign in with phone', zh: '手机号登录' },
    guestBtn: { th: 'เข้าดูก่อน ไม่ล็อกอิน', en: 'Continue as guest', zh: '先逛逛（不登录）' },
    guestNote: { th: 'สะสมแต้มและรับคูปองได้เมื่อเข้าสู่ระบบ', en: 'Points and coupons need an account', zh: '登录后才能集分兑券' },
    otpTitle: { th: 'ใส่เบอร์เพื่อเก็บแต้ม', en: 'Your phone number', zh: '输入手机号' },
    otpSub: { th: 'ใช้เบอร์เดิมทุกครั้งที่มา แต้มจะสะสมต่อเนื่อง', en: 'Use the same number each visit to keep your points', zh: '每次使用同一号码即可累积积分' },
    phoneLabel: { th: 'เบอร์โทรศัพท์', en: 'Phone number', zh: '手机号码' },
    otpDemo: { th: 'เดโม: กรอกรหัสไว้ให้แล้ว กดยืนยันได้เลย', en: 'Demo: code pre-filled, just confirm', zh: '演示：验证码已填好，直接确认' },
    confirm: { th: 'ยืนยันและเริ่มใช้งาน', en: 'Confirm & start', zh: '确认并开始' },
    member: { th: 'สมาชิก ZOODIO', en: 'ZOODIO member', zh: 'ZOODIO 会员' },
    points: { th: 'แต้ม', en: 'points', zh: '积分' },
    visitProgress: { th: 'ความคืบหน้าส่วนลดค่าเข้า', en: 'Progress to your discount', zh: '门票折扣进度' },
    memberQr: { th: 'QR สมาชิกของคุณ', en: 'Your member QR', zh: '您的会员码' },
    memberQrSub: { th: 'ยื่นให้พนักงานตอนซื้อบัตรหรือแลกคูปอง', en: 'Show at the ticket booth or when redeeming', zh: '购票或兑换时出示' },
    qCheckin: { th: 'เช็คอินจุดนี้', en: 'Check in', zh: '打卡' },
    qTram: { th: 'รถรางอยู่ไหน', en: 'Where is the tram', zh: '游览车在哪' },
    qRoutes: { th: 'โปรแกรมท่องเที่ยว', en: 'Tour routes', zh: '游览路线' },
    qRoutesSub: { th: 'เส้นทางแนะนำตามเวลาที่มี', en: 'Routes that fit your time', zh: '按时间推荐路线' },
    qAwake: { th: 'สัตว์ตื่นรึยัง', en: 'Who is awake', zh: '动物醒了吗' },
    nextShow: { th: 'รอบถัดไปวันนี้', en: 'Up next today', zh: '今日下一场' },
    live: { th: 'อัปเดตสด', en: 'Live', zh: '实时' },
    crowdNow: { th: 'ตอนนี้คนเยอะที่ไหน', en: 'Crowd right now', zh: '当前人流' },
    openMap: { th: 'เปิดแผนที่', en: 'Open map', zh: '打开地图' },
    updatedAt: { th: 'อัปเดตล่าสุด', en: 'Updated', zh: '更新于' },
    density: { th: 'ความหนาแน่นแต่ละจุด', en: 'Crowd by spot', zh: '各点人流' },
    liveEvery: { th: 'อัปเดตทุก 2 วินาที', en: 'Every 2 seconds', zh: '每2秒更新' },
    cLow: { th: 'คนน้อย', en: 'Quiet', zh: '人少' },
    cMid: { th: 'ปานกลาง', en: 'Moderate', zh: '一般' },
    cHigh: { th: 'คนแน่น', en: 'Busy', zh: '拥挤' },
    tapPin: { th: 'แตะหมุดบนแผนที่เพื่อดูรายละเอียดและเช็คอิน', en: 'Tap a pin for details and check-in', zh: '点击地图图钉查看详情' },
    checkinHere: { th: 'เช็คอินที่นี่', en: 'Check in here', zh: '在此打卡' },
    schedule: { th: 'รอบโชว์', en: 'Shows', zh: '表演' },
    tabSchedule: { th: 'รอบโชว์วันนี้', en: 'Today\u2019s shows', zh: '今日表演' },
    tabAwake: { th: 'สัตว์ตื่นรึยัง', en: 'Who is awake', zh: '动物醒了吗' },
    moreShows: { th: 'รอบกิจกรรมอื่น ๆ\nรอข้อมูลอย่างเป็นทางการจากสวนสัตว์', en: 'Other activity times\nawaiting official zoo data', zh: '其他活动时间\n等待园方提供' },
    awakeTitle: { th: 'ตอนนี้ใครตื่นอยู่บ้าง', en: 'Who is awake right now', zh: '现在谁醒着' },
    awakeSubtitle: { th: 'ข้อมูลจำลองจากพฤติกรรมปกติของสัตว์ รอเชื่อมกับเจ้าหน้าที่ดูแล', en: 'Simulated from typical behaviour — to be confirmed by keepers', zh: '基于常见作息模拟，待饲养员确认' },
    scanHint: { th: 'เล็งกล้องไปที่ QR บนป้ายหน้าคอกสัตว์', en: 'Point at the QR on the enclosure sign', zh: '对准展区牌上的二维码' },
    simScan: { th: 'จำลองการสแกนป้าย', en: 'Simulate a sign scan', zh: '模拟扫描' },
    todayCheckin: { th: 'เช็คอินวันนี้', en: 'Today\u2019s check-ins', zh: '今日打卡' },
    rule3: { th: 'เช็คอินครบ 3 จุด = ได้ 1 แต้ม (1 ครั้งที่มา ได้สูงสุด 1 แต้ม)', en: '3 spots = 1 point (max 1 point per visit)', zh: '打卡3个点＝1积分（每次到访上限1分）' },
    nearbyPoints: { th: 'จุดเช็คอินใกล้คุณ', en: 'Check-in spots near you', zh: '附近打卡点' },
    notYet: { th: 'ยังไม่เช็คอิน', en: 'Not yet', zh: '未打卡' },
    myPoints: { th: 'แต้มสะสมของฉัน', en: 'My points', zh: '我的积分' },
    couponTitle: { th: 'คูปองแลกได้', en: 'Rewards', zh: '可兑换奖励' },
    redeem: { th: 'แลกเลย', en: 'Redeem', zh: '兑换' },
    locked: { th: 'แต้มไม่พอ', en: 'Locked', zh: '积分不足' },
    howTitle: { th: 'สะสมแต้มยังไง', en: 'How points work', zh: '积分规则' },
    tramTitle: { th: 'ติดตามรถราง', en: 'Tram tracker', zh: '游览车追踪' },
    tramNext: { th: 'คันถัดไปกำลังไป', en: 'Next tram heading to', zh: '下一班开往' },
    minutes: { th: 'นาที', en: 'min', zh: '分钟' },
    tramRoute: { th: 'จุดจอดตลอดสาย', en: 'All stops', zh: '全部站点' },
    tramEvery: { th: 'ออกทุก ๆ ประมาณ 15 นาที · 08.00–16.30 น.', en: 'About every 15 min · 08:00–16:30', zh: '约每15分钟一班 · 08:00–16:30' },
    tramHere: { th: 'รถรางอยู่ตรงนี้', en: 'Tram is here', zh: '游览车在此' },
    tramNote: { th: 'ตำแหน่งรถรางในเดโมนี้เป็นข้อมูลจำลอง', en: 'Tram position is simulated in this demo', zh: '本演示中车辆位置为模拟数据' },
    tramStLoading: { th: 'กำลังหารถราง…', en: 'Finding trams…', zh: '正在查找游览车…', ru: 'Ищем трамвай…', ar: 'جارٍ البحث عن الترام…' },
    tramStNoSignal: { th: 'ยังไม่มีรถรางส่งตำแหน่งตอนนี้ ลองใหม่อีกสักครู่', en: 'No tram is sending its location right now. Try again shortly.', zh: '目前没有游览车回传位置，请稍后再试。', ru: 'Сейчас ни один трамвай не передаёт местоположение. Попробуйте позже.', ar: 'لا يرسل أي ترام موقعه الآن. حاول بعد قليل.' },
    tramStOffline: { th: 'เชื่อมต่อไม่ได้ ข้อมูลอาจไม่เป็นปัจจุบัน', en: 'Can’t connect. Info may be out of date.', zh: '无法连接，信息可能不是最新。', ru: 'Нет связи. Данные могут быть устаревшими.', ar: 'تعذّر الاتصال. قد تكون المعلومات قديمة.' },
    tramStClosed: { th: 'รถรางปิดให้บริการแล้ว · เปิด 08.00–16.30 น.', en: 'The tram is not running now · 08:00–16:30', zh: '游览车目前未运行 · 08:00–16:30', ru: 'Трамвай сейчас не ходит · 08:00–16:30', ar: 'الترام لا يعمل الآن · 08:00–16:30' },
    tramAtStop: { th: 'คันถัดไปจอดอยู่ที่', en: 'Next tram is now at', zh: '下一班正停靠在', ru: 'Следующий трамвай сейчас на', ar: 'الترام التالي الآن في' },
    tramArriving: { th: 'กำลังเข้าป้าย', en: 'Arriving', zh: '即将到站', ru: 'Прибывает', ar: 'يصل الآن' },
    tramJustLeft: { th: 'เพิ่งออก', en: 'Just left', zh: '刚离开', ru: 'Только что ушёл', ar: 'غادر للتو' },
    routesTitle: { th: 'โปรแกรมท่องเที่ยว', en: 'Tour routes', zh: '游览路线' },
    routesSub: { th: 'เลือกตามเวลาที่มีและอายุของเด็ก แอปจะเรียงลำดับจุดให้ตรงกับรอบโชว์', en: 'Pick by time and kids\u2019 age — stops are ordered around show times', zh: '按时间与孩子年龄选择，路线会配合表演时段' },
    useRoute: { th: 'ใช้เส้นทางนี้', en: 'Use this route', zh: '使用此路线' },
    planTitle: { th: 'วางแผนทริปให้ฉัน', en: 'Plan my visit', zh: '帮我规划行程' },
    planSub: { th: 'บอกเวลาที่มีและตัวที่อยากเจอ แล้วแอปจะจัดลำดับจุดเดินให้จากตำแหน่งปัจจุบัน', en: 'Tell us your time and must-see animal — we order the stops from where you stand.', zh: '告诉我们时间与最想看的动物，从当前位置排好路线。' },
    planTime: { th: 'มีเวลากี่นาที', en: 'How much time', zh: '有多少时间' },
    planWho: { th: 'อยากเจอใครที่สุด', en: 'Must-see today', zh: '最想看谁' },
    planWalk: { th: 'เดิน', en: 'Walk', zh: '步行' },
    planStay: { th: 'อยู่ดู', en: 'Stay', zh: '停留' },
    planMinUnit: { th: 'นาที', en: 'min', zh: '分钟' },
    planResult: { th: 'แผนทริปของคุณ', en: 'Your plan', zh: '您的行程' },
    planTotal: { th: 'ใช้เวลารวม', en: 'Total', zh: '共计' },
    planDist: { th: 'ระยะเดิน', en: 'Walking', zh: '步行距离' },
    planEnd: { th: 'จบทริปประมาณ', en: 'Ends around', zh: '约结束于' },
    planOnMap: { th: 'ดูเส้นทางบนแผนที่', en: 'Show route on map', zh: '在地图查看路线' },
    planBack: { th: 'เดินกลับทางออกอีกประมาณ', en: 'Back to the exit is about', zh: '走回出口约' },
    planTight: { th: 'เวลาน้อยไปหน่อยสำหรับระยะนี้ — แนะนำนั่งรถรางช่วงข้ามโซน แล้วเดินเฉพาะช่วงสุดท้าย', en: 'That is tight for this distance — take the tram between zones and walk only the last stretch.', zh: '这段距离时间偏紧，建议跨区乘游览车，最后一段再步行。' },
    planShowTip: { th: 'มีรอบโชว์พอดีระหว่างทริปนี้', en: 'A show falls inside this window', zh: '行程内有一场表演' },
    presetTitle: { th: 'หรือเลือกเส้นทางสำเร็จรูป', en: 'Or pick a ready-made route', zh: '或选择现成路线' },
    tabHome: { th: 'สมาชิก', en: 'Member', zh: '会员' },
    tabMap: { th: 'แผนที่', en: 'Map', zh: '地图' },
    tabShow: { th: 'รอบโชว์', en: 'Shows', zh: '表演' },
    tabCheck: { th: 'เช็คอิน', en: 'Check in', zh: '打卡' },
    tabGift: { th: 'รางวัล', en: 'Rewards', zh: '奖励' }
  };

  // พิกัดทั้งหมดอยู่ใน assets/app/zoo-geo.js — ข้อมูลด้านล่างมีแต่ชื่อ/ไอคอน/โซน แล้วเติม ll จากไฟล์นั้น
  // จุดที่ยังไม่มีพิกัด ll = null: ไม่แสดงหมุด ไม่คำนวณระยะ ไม่นำทาง
  GEO = window.ZOODIO_GEO || { places: {}, zones: {}, themeZones: {}, tramStops: {}, services: {}, paths: { nodes: [], edges: [] } };
  geoLL(group, id) { const v = (this.GEO[group] || {})[id]; return Array.isArray(v) && v.length === 2 && isFinite(v[0]) && isFinite(v[1]) ? v.slice() : null; }
  withLL(list, group) { return list.map(p => Object.assign(p, { ll: this.geoLL(group, p.id) })); }

  PLACES = this.withLL([
    { id: 'moodeng', icon: '🦛', zone: 1, base: 94, wake: [8, 16], n: { th: 'หมูเด้ง (ฮิปโปแคระ)', en: 'Moo Deng (pygmy hippo)', zh: '摸摸豆（倭河马）' } },
    { id: 'penguin', icon: '🐧', zone: 1, base: 78, wake: [8, 17], n: { th: 'เพนกวิน', en: 'Penguin', zh: '企鹅' } },
    { id: 'hippo', icon: '🦛', zone: 1, base: 41, wake: [9, 16], n: { th: 'ฮิปโปโปเตมัส', en: 'Hippopotamus', zh: '河马' } },
    { id: 'africa', icon: '🦒', zone: 1, base: 52, wake: [8, 16], n: { th: 'โซนแอฟริกา (ยีราฟ · แรด)', en: 'Africa zone', zh: '非洲区' } },
    { id: 'lemur', icon: '🐒', zone: 1, base: 34, wake: [8, 15], n: { th: 'เกาะลีเมอร์', en: 'Lemur Land', zh: '狐猴岛' } },
    { id: 'bear', icon: '🐻', zone: 1, base: 26, wake: [8, 11], n: { th: 'บ่อหมี', en: 'Bear pond', zh: '熊池' } },
    { id: 'aviary', icon: '🦜', zone: 1, base: 30, wake: [8, 17], n: { th: 'กรงนกใหญ่', en: 'Bird aviary', zh: '大鸟笼' } },
    { id: 'elephant', icon: '🐘', zone: 2, base: 84, wake: [8, 17], n: { th: 'ช้าง', en: 'Elephant', zh: '大象' } },
    { id: 'flying', icon: '🕊️', zone: 2, base: 58, wake: [9, 16], n: { th: 'Flying Parade', en: 'Flying Parade', zh: '飞行表演场' } },
    { id: 'australia', icon: '🦘', zone: 2, base: 38, wake: [8, 15], n: { th: 'โซนออสเตรเลีย', en: 'Australia zone', zh: '澳洲区' } },
    { id: 'orangutan', icon: '🦧', zone: 2, base: 33, wake: [9, 16], n: { th: 'อุรังอุตัง', en: 'Orangutan', zh: '红毛猩猩' } },
    { id: 'stork', icon: '🦩', zone: 2, base: 21, wake: [8, 17], n: { th: 'นกกาบบัว', en: 'Painted stork', zh: '彩鹳' } },
    { id: 'tiger', icon: '🐆', zone: 2, base: 44, wake: [7, 10], n: { th: 'หุบเสือป่า', en: 'Tiger Valley', zh: '虎谷' } },
    { id: 'ticket', icon: '🎟️', zone: 3, base: 66, wake: [8, 17], n: { th: 'จุดจำหน่ายบัตร P1', en: 'Ticket booth P1', zh: '售票处 P1' } },
    { id: 'food', icon: '🍜', zone: 3, base: 71, wake: [8, 17], n: { th: 'ศูนย์อาหาร · ร้านสะดวกซื้อ', en: 'Food court & store', zh: '美食广场' } },
    { id: 'service', icon: 'ℹ️', zone: 3, base: 29, wake: [8, 17], n: { th: 'ศูนย์บริการนักท่องเที่ยว', en: 'Visitor centre', zh: '游客中心' } },
    { id: 'hospital', icon: '🏥', zone: 4, base: 8, wake: [8, 17], n: { th: 'โรงพยาบาลสัตว์', en: 'Animal hospital', zh: '动物医院' } },
    { id: 'breeding', icon: '🐅', zone: 4, base: 12, wake: [8, 14], n: { th: 'ศูนย์เพาะขยายพันธุ์เสือลายเมฆ', en: 'Clouded leopard centre', zh: '云豹繁育中心' } }
  ], 'places');

  ZONE_POLYS = [
    { z: 1, c: '#0FA24C' },
    { z: 2, c: '#EE1C79' },
    { z: 3, c: '#F7A81B' },
    { z: 4, c: '#29A9E0' }
  ].map(z => { const p = (this.GEO.zones || {})[z.z]; return Object.assign(z, { pts: Array.isArray(p) && p.length >= 3 ? p : null }); });

  TRAM = this.withLL([
    { id: 't1', n: { th: 'ทางเข้า / P1', en: 'Entrance / P1', zh: '入口 / P1' } },
    { id: 't2', n: { th: 'ศูนย์อาหาร', en: 'Food court', zh: '美食广场' } },
    { id: 't3', n: { th: 'ฮิปโป · แอฟริกา', en: 'Hippo · Africa', zh: '河马·非洲区' } },
    { id: 't4', n: { th: 'เพนกวิน', en: 'Penguin', zh: '企鹅' } },
    { id: 't5', n: { th: 'ช้าง', en: 'Elephant', zh: '大象' } },
    { id: 't6', n: { th: 'Flying Parade', en: 'Flying Parade', zh: '飞行表演场' } },
    { id: 't7', n: { th: 'หุบเสือป่า', en: 'Tiger Valley', zh: '虎谷' } }
  ], 'tramStops');
  hasTramGeo() { return this.TRAM.every(t => t.ll); }

  BOUNDS = (window.ZOODIO_GEO || {}).bounds || null;

  SHOWS = [
    { id: 'pen', icon: '🐧', place: 'penguin', wk: ['10:00', '14:00'], we: ['10:00', '14:00', '15:30'],
      n: { th: 'พาเหรดเพนกวิน', en: 'Penguin Parade', zh: '企鹅巡游' },
      note: { th: 'เสาร์–อาทิตย์ และวันหยุดนักขัตฤกษ์ เพิ่มรอบ 15.30 น.', en: 'Weekends and public holidays add a 15:30 show.', zh: '周末及公众假期加演 15:30 场。' } },
    { id: 'ele', icon: '🐘', place: 'elephant', wk: ['11:00', '14:30'], we: ['11:00', '12:30', '14:30'],
      n: { th: 'ช้างว่ายน้ำ', en: 'Elephant Swim', zh: '大象戏水' },
      note: { th: 'บางช่วงประกาศเป็นรอบ 11.30 / 12.30 น. โปรดเช็กประกาศหน้างาน', en: 'Some periods run 11:30 / 12:30 instead — check on-site notices.', zh: '部分时段改为 11:30 / 12:30，请留意现场公告。' } },
    { id: 'night', icon: '🌙', place: 'flying', wk: [], we: ['18:30'],
      n: { th: 'Khao Kheow Night Safari', en: 'Khao Kheow Night Safari', zh: '考翠夜间动物园' },
      note: { th: 'เปิดเฉพาะวันศุกร์ เสาร์ และอาทิตย์ วันละ 1 รอบ (ต้องซื้อบัตรแยก)', en: 'Fridays, Saturdays and Sundays only — one round per day, separate ticket.', zh: '仅周五、六、日各一场，需另购票。' } }
  ];

  COUPONS = [
    { id: 'c1', icon: '🎟️', off: '10%', cost: 3, n: { th: 'ส่วนลดค่าเข้าครั้งถัดไป', en: '10% off next entry ticket', zh: '下次门票9折' }, cond: { th: 'เมื่อมาครบ 3 ครั้ง · ใช้ได้ที่จุดจำหน่ายบัตร', en: 'After 3 visits · use at the ticket booth', zh: '到访满3次 · 售票处使用' } },
    { id: 'c2', icon: '🥤', off: '10%', cost: 2, n: { th: 'ลดค่าอาหารในศูนย์อาหาร', en: '10% off at the food court', zh: '美食广场9折' }, cond: { th: 'ยอด 150 บาทขึ้นไป · 1 สิทธิ์ต่อวัน', en: 'Min. 150 THB · once per day', zh: '满150泰铢 · 每日一次' } },
    { id: 'c3', icon: '🥕', off: '20฿', cost: 2, n: { th: 'ลดค่าอาหารสัตว์', en: '20 THB off animal feed', zh: '动物饲料立减20泰铢' }, cond: { th: 'ใช้ที่จุดขายอาหารสัตว์ในโซน 1 และ 2', en: 'At feed stalls in Zone 1 and 2', zh: '1区与2区饲料点使用' } },
    { id: 'c4', icon: '🚋', off: 'ฟรี', cost: 5, n: { th: 'นั่งรถรางฟรี 1 เที่ยว', en: 'One free tram ride', zh: '免费搭乘游览车一次' }, cond: { th: 'ใช้กับรถรางนำชมรอบปกติ', en: 'Standard sightseeing tram', zh: '常规观光车' } }
  ];

  ROUTES = [
    { id: 'r1', icon: '🧸', stops: ['penguin', 'hippo', 'food', 'aviary'],
      n: { th: 'ครึ่งวันกับเด็กเล็ก', en: 'Half-day with little kids', zh: '幼儿半日游' },
      meta: { th: '2 ชั่วโมง · เดินน้อย · มีห้องน้ำทุกจุด', en: '2 hours · little walking · toilets at every stop', zh: '2小时 · 步行少 · 每站有洗手间' },
      why: { th: 'เริ่มที่พาเหรดเพนกวินรอบ 10.00 น. แล้วค่อยแวะกินข้าวก่อนเด็กงอแง', en: 'Starts at the 10:00 penguin parade, then lunch before the meltdown.', zh: '先看10:00企鹅巡游，再吃饭。' } },
    { id: 'r2', icon: '⭐', stops: ['penguin', 'elephant', 'flying', 'africa', 'australia'],
      n: { th: 'ไฮไลต์ครบทั้งสองโซน', en: 'All the highlights', zh: '两区精华' },
      meta: { th: '4 ชั่วโมง · ใช้รถรางช่วงข้ามโซน', en: '4 hours · tram between zones', zh: '4小时 · 跨区乘游览车' },
      why: { th: 'จัดลำดับให้ทันทั้งพาเหรดเพนกวินและช้างว่ายน้ำในวันเดียว', en: 'Ordered to catch both the penguin parade and the elephant swim.', zh: '安排可同日观看企鹅巡游与大象戏水。' } },
    { id: 'r3', icon: '📷', stops: ['tiger', 'bear', 'africa', 'lemur'],
      n: { th: 'สายถ่ายรูป มาเช้าหน่อย', en: 'Early-bird photo route', zh: '清晨摄影路线' },
      meta: { th: '3 ชั่วโมง · เริ่ม 08.00 น. · แสงสวยและสัตว์ตื่น', en: '3 hours · from 08:00 · good light, animals awake', zh: '3小时 · 08:00出发 · 光线好、动物活跃' },
      why: { th: 'เสือและหมีจะตื่นตัวที่สุดก่อน 10 โมง หลังจากนั้นมักเข้าร่ม', en: 'Tigers and bears are most active before 10am, then move into the shade.', zh: '虎与熊在10点前最活跃。' } }
  ];

  S2 = {
    guestMap: { th: 'ใช้แผนที่เลย ไม่ต้องล็อกอิน', en: 'Open the map — no sign-in', zh: '直接看地图（免登录）', ru: 'Открыть карту без входа', ar: 'افتح الخريطة دون تسجيل' },
    orLogin: { th: 'หรือเข้าสู่ระบบเพื่อสะสมแต้ม', en: 'Or sign in to collect points', zh: '或登录以累积积分', ru: 'Или войдите, чтобы копить баллы', ar: 'أو سجّل الدخول لجمع النقاط' },
    guestTitle: { th: 'ยังไม่ได้เข้าสู่ระบบ', en: 'You are browsing as a guest', zh: '您正以访客身份浏览', ru: 'Вы вошли как гость', ar: 'أنت تتصفح كضيف' },
    guestSub: { th: 'แผนที่ รอบโชว์ และรถรางใช้ได้ทันที เข้าสู่ระบบเมื่ออยากเช็คอินสะสมแต้มและรับส่วนลด 10%', en: 'Map, shows and tram work right away. Sign in to check in, earn points and get 10% off.', zh: '地图、表演、游览车均可直接使用。登录后可打卡集分并享9折。', ru: 'Карта, шоу и трамвай доступны сразу. Войдите, чтобы отмечаться, копить баллы и получить скидку 10%.', ar: 'الخريطة والعروض والترام متاحة فورًا. سجّل الدخول لتسجيل الوصول وجمع النقاط والحصول على خصم 10%.' },
    needLogin: { th: 'เข้าสู่ระบบก่อนนะ', en: 'Please sign in first', zh: '请先登录', ru: 'Сначала войдите', ar: 'سجّل الدخول أولًا' },
    needLoginSub: { th: 'กด Google หรือ LINE ที่แท็บสมาชิก ใช้เวลาไม่ถึงนาที', en: 'Use Google or LINE on the Member tab — under a minute.', zh: '在会员页用 Google 或 LINE 登录，不到一分钟。', ru: 'Войдите через Google или LINE на вкладке «Участник».', ar: 'استخدم Google أو LINE في تبويب العضوية.' },
    loggedIn: { th: 'เข้าสู่ระบบแล้ว', en: 'Signed in', zh: '已登录', ru: 'Вход выполнен', ar: 'تم تسجيل الدخول' },
    loggedInSub: { th: 'แต้มจะสะสมกับบัญชีนี้ทุกครั้งที่มา', en: 'Points now save to this account on every visit.', zh: '每次到访的积分都会存入此账号。', ru: 'Баллы сохраняются в этом аккаунте.', ar: 'ستُحفظ النقاط في هذا الحساب في كل زيارة.' },
    navigate: { th: 'นำทาง', en: 'Directions', zh: '导航', ru: 'Маршрут', ar: 'الاتجاهات' },
    yourLoc: { th: 'ตำแหน่งของคุณ', en: 'Your location', zh: '您的位置', ru: 'Вы здесь', ar: 'موقعك' },
    locSimTag: { th: 'จำลอง', en: 'simulated', zh: '模拟', ru: 'симуляция', ar: 'محاكاة' },
    chooseRoute: { th: 'เลือกเส้นทาง', en: 'Choose a route', zh: '选择路线', ru: 'Выберите маршрут', ar: 'اختر مسارًا' },
    rFast: { th: 'เร็วที่สุด', en: 'Fastest', zh: '最快', ru: 'Быстрее всего', ar: 'الأسرع' },
    rFastNote: { th: 'ทางเดินหลัก', en: 'Main walkway', zh: '主步道', ru: 'Главная аллея', ar: 'الممر الرئيسي' },
    rAlt: { th: 'ทางเลี่ยง คนน้อยกว่า', en: 'Quieter path', zh: '人少的路线', ru: 'Менее людный путь', ar: 'مسار أهدأ' },
    rAltNote: { th: 'อ้อมนิดหน่อย ผ่านจุดที่คนไม่แน่น', en: 'Slightly longer, avoids busy spots', zh: '稍远，避开拥挤点', ru: 'Чуть длиннее, в обход толп', ar: 'أطول قليلًا ويتجنب الزحام' },
    rTram: { th: 'นั่งรถราง', en: 'By tram', zh: '乘游览车', ru: 'На трамвае', ar: 'بالترام' },
    rTramNote: { th: 'เดินน้อย เหมาะกับเด็กเล็ก', en: 'Less walking, good with small kids', zh: '少走路，适合幼儿', ru: 'Меньше ходьбы, удобно с детьми', ar: 'مشي أقل، مناسب للأطفال' },
    steps: { th: 'ขั้นตอนการเดิน', en: 'Steps', zh: '步骤', ru: 'Шаги', ar: 'الخطوات' },
    startNav: { th: 'เริ่มนำทาง', en: 'Start', zh: '开始导航', ru: 'Начать', ar: 'ابدأ' },
    endNav: { th: 'จบ', en: 'Exit', zh: '结束', ru: 'Выход', ar: 'إنهاء' },
    then: { th: 'จากนั้น', en: 'Then', zh: '然后', ru: 'Затем', ar: 'ثم' },
    walkingDist: { th: 'เดิน', en: 'walk', zh: '步行', ru: 'пешком', ar: 'مشي' },
    navApprox: { th: 'ทางเดินในเดโมเป็นเส้นทางโดยประมาณ และตำแหน่งจะขยับเองเพื่อสาธิต', en: 'Walkways are approximate in this demo; your position moves automatically to demonstrate.', zh: '演示中的步道为近似值，位置会自动移动。', ru: 'В демо дорожки приблизительны, позиция движется автоматически.', ar: 'الممرات تقريبية في هذا العرض، ويتحرك موقعك تلقائيًا للتوضيح.' },
    arrived: { th: 'ถึงแล้ว!', en: 'You have arrived!', zh: '已到达！', ru: 'Вы на месте!', ar: 'لقد وصلت!' },
    arrivedSub: { th: 'อย่าลืมสแกน QR ที่ป้ายหน้าคอกเพื่อเช็คอิน', en: 'Scan the QR on the sign to check in.', zh: '记得扫描展区牌二维码打卡。', ru: 'Отсканируйте QR на табличке, чтобы отметиться.', ar: 'امسح رمز QR على اللوحة لتسجيل الوصول.' },
    locOk: { th: 'ใช้ตำแหน่งปัจจุบันแล้ว', en: 'Using your current location', zh: '已使用当前位置', ru: 'Используем ваше местоположение', ar: 'يتم استخدام موقعك الحالي' },
    locOut: { th: 'คุณยังไม่อยู่ในสวนสัตว์', en: 'You are not inside the zoo yet', zh: '您尚未在园区内', ru: 'Вы пока не в зоопарке', ar: 'أنت لست داخل الحديقة بعد' },
    locOutSub: { th: 'แผนที่จะแสดงตำแหน่งจริงของคุณ', en: 'The map shows your real position.', zh: '地图显示您的真实位置。', ru: 'Карта показывает ваше реальное местоположение.', ar: 'تعرض الخريطة موقعك الحقيقي.' },
    locDenied: { th: 'ไม่ได้รับสิทธิ์เข้าถึงตำแหน่ง', en: 'Location permission was not granted', zh: '未获得定位权限', ru: 'Доступ к геолокации не предоставлен', ar: 'لم يتم منح إذن الموقع' }
  };

  TPL = {
    min: { th: '{n} นาที', en: '{n} min', zh: '{n}分钟', ru: '{n} мин', ar: '{n} د' },
    inMin: { th: 'อีก {n} นาที', en: 'in {n} min', zh: '{n}分钟后', ru: 'через {n} мин', ar: 'خلال {n} د' },
    walkMin: { th: 'เดินราว {n} นาที', en: '~{n} min walk', zh: '步行约{n}分钟', ru: '~{n} мин пешком', ar: '~{n} د سيرًا' },
    m: { th: '{n} ม.', en: '{n} m', zh: '{n} 米', ru: '{n} м', ar: '{n} م' },
    done: { th: 'จบแล้ว', en: 'done', zh: '已结束', ru: 'завершено', ar: 'انتهى' },
    later: { th: 'รอบถัดไป', en: 'later', zh: '稍后', ru: 'позже', ar: 'لاحقًا' },
    here: { th: 'อยู่ที่นี่', en: 'here', zh: '当前', ru: 'здесь', ar: 'هنا' },
    visit: { th: 'ครั้งที่ {n}', en: 'Visit {n}', zh: '第{n}次', ru: 'Визит {n}', ar: 'زيارة {n}' },
    visitText: { th: 'มาแล้ว {n} / 3 ครั้ง', en: '{n} of 3 visits', zh: '{n}/3 次', ru: '{n} из 3 визитов', ar: '{n} من 3 زيارات' },
    rewardMore: { th: 'อีก {n} ครั้ง รับส่วนลดค่าเข้า 10% ในครั้งถัดไป', en: '{n} more visit(s) for 10% off your next ticket', zh: '再来{n}次即可享下次门票9折', ru: 'Ещё {n} визит(а) — и скидка 10% на следующий билет', ar: '{n} زيارة أخرى للحصول على خصم 10% على تذكرتك القادمة' },
    checkinSub: { th: 'วันนี้ {n}/3 จุด', en: 'Today {n}/3 spots', zh: '今日 {n}/3 点', ru: 'Сегодня {n}/3 точки', ar: 'اليوم {n}/3 نقاط' },
    tramSub: { th: 'ถึง {p} ใน {n} นาที', en: '{n} min to {p}', zh: '{n}分钟后到{p}', ru: '{n} мин до «{p}»', ar: '{n} د إلى {p}' },
    tramLive: { th: 'ตำแหน่งจริง · รถให้บริการ {n} คัน · อัปเดต {s} วินาทีที่แล้ว', en: 'Live · {n} tram(s) running · updated {s}s ago', zh: '实时位置 · {n} 辆运行中 · {s} 秒前更新', ru: 'Онлайн · трамваев: {n} · обновлено {s} с назад', ar: 'مباشر · {n} ترام · تحديث قبل {s} ث' },
    tramDemo: { th: 'โหมดเดโม · ตำแหน่งรถรางเป็นข้อมูลจำลอง ({n} คัน)', en: 'Demo mode · simulated tram positions ({n})', zh: '演示模式 · 模拟位置（{n} 辆）', ru: 'Демо · положение трамваев смоделировано ({n})', ar: 'وضع العرض · مواقع محاكاة ({n})' },
    awakeSub: { th: '{n} จุดสัตว์กำลังตื่น', en: '{n} awake now', zh: '现有{n}处醒着', ru: 'Сейчас не спят: {n}', ar: '{n} مستيقظة الآن' },
    cost: { th: 'ใช้ {n} แต้ม', en: '{n} points', zh: '{n} 积分', ru: '{n} баллов', ar: '{n} نقاط' },
    best: { th: 'ช่วงที่เจอบ่อย {a}–{b} น.', en: 'Usually visible {a}–{b}', zh: '常见时段 {a}–{b}', ru: 'Обычно видно {a}–{b}', ar: 'يُرى عادة {a}–{b}' },
    today: { th: 'วันนี้ {p} น.', en: 'Today · {p}', zh: '今天 {p}', ru: 'Сегодня · {p}', ar: 'اليوم · {p}' },
    navRight: { th: 'อีก {n} ม. เลี้ยวขวา', en: 'In {n} m, turn right', zh: '{n}米后右转', ru: 'Через {n} м направо', ar: 'بعد {n} م انعطف يمينًا' },
    navLeft: { th: 'อีก {n} ม. เลี้ยวซ้าย', en: 'In {n} m, turn left', zh: '{n}米后左转', ru: 'Через {n} м налево', ar: 'بعد {n} م انعطف يسارًا' },
    navNear: { th: ' ตรง{p}', en: ' at {p}', zh: '（{p}处）', ru: ' у «{p}»', ar: ' عند {p}' },
    navArrive: { th: 'อีก {n} ม. ถึง{p}', en: 'In {n} m, arrive at {p}', zh: '{n}米后到达{p}', ru: 'Через {n} м — {p}', ar: 'بعد {n} م تصل إلى {p}' },
    navTramWalk: { th: 'เดิน {n} ม. ไปป้ายรถราง {p}', en: 'Walk {n} m to tram stop {p}', zh: '步行{n}米到{p}站', ru: 'Пройдите {n} м до остановки «{p}»', ar: 'امشِ {n} م إلى محطة {p}' },
    navTramRide: { th: 'นั่งรถรางไป {p} · {n} ป้าย', en: 'Ride the tram to {p} · {n} stops', zh: '乘车至{p} · {n}站', ru: 'Трамвай до «{p}» · {n} ост.', ar: 'استقل الترام إلى {p} · {n} محطات' },
    navWait: { th: 'รถรางมาใน {n} นาที', en: 'Tram arrives in {n} min', zh: '{n}分钟后到站', ru: 'Трамвай через {n} мин', ar: 'يصل الترام خلال {n} د' },
    eta: { th: 'ถึง {p} น.', en: 'arrive {p}', zh: '{p} 到达', ru: 'прибытие {p}', ar: 'الوصول {p}' }
  };

  S_TR = {
    zooName: ['Зоопарк Кхао Кхео', 'حديقة حيوان خاو خيو المفتوحة'], scanOk: ['QR отсканирован', 'تم مسح الرمز'], welcome: ['Добро пожаловать в', 'مرحبًا بك في'],
    landingSub: ['Ваш гид по зоопарку — прямо в браузере, без установки', 'دليلك في حديقة الحيوان — من المتصفح مباشرة دون تثبيت'],
    f1t: ['Живая карта парка', 'خريطة مباشرة للحديقة'], f1s: ['Где сейчас многолюдно, а где свободно', 'اعرف الأماكن المزدحمة الآن'],
    f2t: ['Кто не спит + шоу', 'من المستيقظ + مواعيد العروض'], f2s: ['Не пропустите кормление и парад', 'لا تفوّت العروض والإطعام'],
    f3t: ['Отмечайтесь и копите баллы', 'سجّل وصولك واجمع النقاط'], f3s: ['3 визита = скидка 10% на билет', '3 زيارات = خصم 10% على التذكرة'],
    loginPhone: ['Войти по номеру телефона', 'الدخول برقم الهاتف'], guestNote: ['Для баллов и купонов нужен вход', 'النقاط والقسائم تتطلب تسجيل الدخول'],
    otpTitle: ['Ваш номер телефона', 'رقم هاتفك'], otpSub: ['Используйте один номер при каждом визите, чтобы сохранить баллы', 'استخدم الرقم نفسه في كل زيارة للاحتفاظ بنقاطك'],
    phoneLabel: ['Номер телефона', 'رقم الهاتف'], otpDemo: ['Демо: код уже введён, просто подтвердите', 'عرض تجريبي: الرمز مُدخل، اضغط تأكيد'], confirm: ['Подтвердить и начать', 'تأكيد والبدء'],
    member: ['Участник ZOODIO', 'عضو ZOODIO'], points: ['баллов', 'نقاط'], visitProgress: ['Прогресс до скидки', 'التقدم نحو الخصم'],
    memberQr: ['Ваш QR участника', 'رمز العضوية'], memberQrSub: ['Покажите на кассе или при обмене купона', 'اعرضه عند شباك التذاكر أو عند الاستبدال'],
    qCheckin: ['Отметиться', 'تسجيل وصول'], qTram: ['Где трамвай', 'أين الترام'], qRoutes: ['Маршруты', 'مسارات الجولة'], qRoutesSub: ['Под ваше время', 'مسارات تناسب وقتك'], qAwake: ['Кто не спит', 'من المستيقظ'],
    nextShow: ['Далее сегодня', 'التالي اليوم'], live: ['Онлайн', 'مباشر'], crowdNow: ['Загруженность сейчас', 'الازدحام الآن'], openMap: ['Открыть карту', 'افتح الخريطة'], updatedAt: ['Обновлено', 'آخر تحديث'],
    density: ['Загруженность по точкам', 'الازدحام حسب الموقع'], liveEvery: ['Каждые 2 секунды', 'كل ثانيتين'], cLow: ['Свободно', 'هادئ'], cMid: ['Средне', 'متوسط'], cHigh: ['Многолюдно', 'مزدحم'],
    tapPin: ['Нажмите на метку — подробности и маршрут', 'اضغط على أي دبوس لعرض التفاصيل والاتجاهات'], checkinHere: ['Отметиться', 'سجّل هنا'], schedule: ['Шоу', 'العروض'],
    tabSchedule: ['Шоу сегодня', 'عروض اليوم'], tabAwake: ['Кто не спит', 'من المستيقظ'], moreShows: ['Другие мероприятия — ждём официальных данных', 'أنشطة أخرى — بانتظار البيانات الرسمية'],
    awakeTitle: ['Кто сейчас не спит', 'من المستيقظ الآن'], awakeSubtitle: ['Смоделировано по обычному распорядку — уточняется смотрителями', 'محاكاة حسب السلوك المعتاد — بانتظار تأكيد الحراس'],
    scanHint: ['Наведите камеру на QR на табличке вольера', 'وجّه الكاميرا إلى رمز QR على لوحة الحظيرة'], simScan: ['Смоделировать сканирование', 'محاكاة المسح'],
    todayCheckin: ['Отметки сегодня', 'تسجيلات اليوم'], rule3: ['3 точки = 1 балл (не более 1 балла за визит)', '3 مواقع = نقطة واحدة (حد أقصى نقطة لكل زيارة)'],
    nearbyPoints: ['Точки рядом с вами', 'مواقع تسجيل قريبة منك'], notYet: ['Ещё нет', 'لم يتم بعد'], myPoints: ['Мои баллы', 'نقاطي'], couponTitle: ['Награды', 'المكافآت'],
    redeem: ['Обменять', 'استبدال'], locked: ['Мало баллов', 'نقاط غير كافية'], howTitle: ['Как работают баллы', 'كيف تعمل النقاط'],
    tramTitle: ['Трамвай онлайн', 'تتبع الترام'], tramNext: ['Следующий трамвай едет к', 'الترام التالي متجه إلى'], minutes: ['мин', 'د'], tramRoute: ['Все остановки', 'كل المحطات'],
    tramEvery: ['Примерно каждые 15 мин · 08:00–16:30', 'كل 15 دقيقة تقريبًا · 08:00–16:30'], tramHere: ['Трамвай здесь', 'الترام هنا'], tramNote: ['В демо положение трамвая смоделировано', 'موقع الترام محاكى في هذا العرض'],
    routesTitle: ['Маршруты', 'مسارات الجولة'], routesSub: ['Выбирайте по времени и возрасту детей — порядок учитывает шоу', 'اختر حسب وقتك وعمر الأطفال — المحطات مرتبة حول مواعيد العروض'], useRoute: ['Выбрать маршрут', 'استخدم هذا المسار'],
    planTitle: ['Спланировать визит', 'خطط زيارتي'], planSub: ['Укажите время и любимое животное — мы выстроим маршрут от вашего места', 'أخبرنا بوقتك والحيوان المفضل — نرتب المحطات من موقعك'],
    planTime: ['Сколько у вас времени', 'كم لديك من الوقت'], planWho: ['Кого хотите увидеть', 'من تريد أن ترى'], planWalk: ['Пешком', 'مشي'], planStay: ['Остаться', 'البقاء'], planMinUnit: ['мин', 'د'],
    planResult: ['Ваш план', 'خطتك'], planTotal: ['Всего', 'المجموع'], planDist: ['Пешком', 'مسافة المشي'], planEnd: ['Окончание около', 'الانتهاء نحو'], planOnMap: ['Показать на карте', 'اعرض المسار على الخريطة'],
    planBack: ['До выхода примерно', 'العودة إلى المخرج نحو'], planTight: ['Для такого расстояния времени мало — поезжайте на трамвае между зонами', 'الوقت ضيق لهذه المسافة — استقل الترام بين المناطق وامشِ الجزء الأخير'],
    planShowTip: ['В это время будет шоу', 'يوجد عرض خلال هذه الفترة'], presetTitle: ['Или выберите готовый маршрут', 'أو اختر مسارًا جاهزًا'],
    tabHome: ['Участник', 'العضوية'], tabMap: ['Карта', 'الخريطة'], tabShow: ['Шоу', 'العروض'], tabCheck: ['Отметка', 'تسجيل'], tabGift: ['Награды', 'المكافآت']
  };

  DATA_TR = {
    moodeng: ['Му Денг (карликовый бегемот)', 'مو دينغ (فرس النهر القزم)'], penguin: ['Пингвины', 'البطاريق'], hippo: ['Бегемоты', 'فرس النهر'], africa: ['Африканская зона', 'منطقة أفريقيا'],
    lemur: ['Остров лемуров', 'جزيرة الليمور'], bear: ['Медвежий пруд', 'بركة الدببة'], aviary: ['Большой вольер для птиц', 'قفص الطيور الكبير'], elephant: ['Слоны', 'الفيلة'],
    australia: ['Австралийская зона', 'منطقة أستراليا'], orangutan: ['Орангутаны', 'إنسان الغاب'], stork: ['Расписной аист', 'اللقلق الملون'], tiger: ['Долина тигров', 'وادي النمور'],
    ticket: ['Касса P1', 'شباك التذاكر P1'], food: ['Фуд-корт и магазин', 'ساحة الطعام والمتجر'], service: ['Центр для посетителей', 'مركز الزوار'], hospital: ['Ветеринарная клиника', 'مستشفى الحيوانات'], breeding: ['Центр дымчатых леопардов', 'مركز النمر الملطخ'],
    t1: ['Вход / P1', 'المدخل / P1'], t2: ['Фуд-корт', 'ساحة الطعام'], t3: ['Бегемоты · Африка', 'فرس النهر · أفريقيا'], t4: ['Пингвины', 'البطاريق'], t5: ['Слоны', 'الفيلة'], t7: ['Долина тигров', 'وادي النمور'],
    pen: ['Парад пингвинов', 'موكب البطاريق'], pen_note: ['В выходные и праздники — дополнительное шоу в 15:30.', 'في عطلات نهاية الأسبوع والعطل الرسمية عرض إضافي 15:30.'],
    ele: ['Купание слонов', 'سباحة الفيلة'], ele_note: ['В некоторые периоды — 11:30 / 12:30, смотрите объявления.', 'في بعض الفترات 11:30 / 12:30 — راجع الإعلانات في الموقع.'],
    night: ['Ночное сафари Кхао Кхео', 'سفاري خاو خيو الليلي'], night_note: ['Только пт, сб и вс — один раз в день, отдельный билет.', 'الجمعة والسبت والأحد فقط — جولة واحدة يوميًا بتذكرة منفصلة.'],
    c1: ['Скидка 10% на следующий вход', 'خصم 10% على الدخول القادم'], c1_cond: ['После 3 визитов · на кассе', 'بعد 3 زيارات · عند شباك التذاكر'],
    c2: ['Скидка 10% в фуд-корте', 'خصم 10% في ساحة الطعام'], c2_cond: ['От 150 бат · раз в день', 'من 150 بات · مرة يوميًا'],
    c3: ['Скидка 20 бат на корм для животных', 'خصم 20 بات على طعام الحيوانات'], c3_cond: ['В киосках зон 1 и 2', 'في أكشاك المنطقتين 1 و2'],
    c4: ['Бесплатная поездка на трамвае', 'رحلة ترام مجانية'], c4_cond: ['Обычный экскурсионный трамвай', 'ترام الجولات العادي'],
    r1: ['Полдня с малышами', 'نصف يوم مع الصغار'], r1_meta: ['2 часа · мало ходьбы · туалеты на каждой остановке', 'ساعتان · مشي قليل · دورات مياه في كل محطة'], r1_why: ['Начало с парада пингвинов в 10:00, затем обед.', 'نبدأ بموكب البطاريق 10:00 ثم الغداء.'],
    r2: ['Все главные места', 'أبرز المعالم'], r2_meta: ['4 часа · трамвай между зонами', '4 ساعات · الترام بين المناطق'], r2_why: ['Успеете и на парад пингвинов, и на купание слонов.', 'مرتب لحضور موكب البطاريق وسباحة الفيلة.'],
    r3: ['Ранний фотомаршрут', 'مسار التصوير المبكر'], r3_meta: ['3 часа · с 08:00 · хороший свет', '3 ساعات · من 08:00 · إضاءة جيدة'], r3_why: ['Тигры и медведи активнее всего до 10 утра.', 'النمور والدببة أكثر نشاطًا قبل العاشرة.']
  };

  TRX = (() => {
    const rows = [
      ['Awake', 'Не спит', 'مستيقظ'], ['Napping', 'Дремлет', 'يغفو'], ['Indoors', 'В помещении', 'في الداخل'],
      ['Zone 1', 'Зона 1', 'المنطقة 1'], ['Zone 2', 'Зона 2', 'المنطقة 2'], ['Services', 'Сервис', 'الخدمات'], ['Conservation', 'Охрана природы', 'منطقة الحماية'],
      ['Out and visible right now — good time for photos.', 'Сейчас хорошо видно — отличное время для фото.', 'ظاهر الآن — وقت مناسب للتصوير.'],
      ['Napping now — try a nearby stop and swing back.', 'Сейчас дремлет — загляните рядом и вернитесь.', 'يغفو الآن — زر موقعًا قريبًا ثم عُد.'],
      ['Not on exhibit yet — check again later.', 'Пока не на выставке — загляните позже.', 'ليس في العرض بعد — تحقق لاحقًا.'],
      ['Weekend · extra rounds', 'Выходной · доп. шоу', 'عطلة · عروض إضافية'], ['Weekday', 'Будний день', 'يوم عادي'], ['Zoo visitor', 'Гость зоопарка', 'زائر الحديقة'],
      ['Start from where you are now', 'Старт от вашего места', 'ابدأ من موقعك الحالي'],
      ['Scan the QR on an enclosure sign to check in', 'Сканируйте QR на табличке вольера', 'امسح رمز QR على لوحة الحظيرة'],
      ['Three spots in one day = 1 point', '3 точки за день = 1 балл', '3 مواقع في يوم = نقطة'], ['Three visits = 10% off your next entry ticket', '3 визита = скидка 10% на билет', '3 زيارات = خصم 10% على التذكرة التالية'],
      ['Three visits done — claim 10% off in Rewards.', '3 визита — заберите скидку 10% в наградах.', 'أكملت 3 زيارات — احصل على خصم 10% من المكافآت.'],
      ['3 spots done — 1 point earned!', '3 точки — +1 балл!', '3 مواقع — حصلت على نقطة!'], ['Visit 3 times to unlock 10% off entry', '3 визита — скидка 10% на вход', '3 زيارات تمنحك خصم 10%'],
      ['Coupon redeemed', 'Купон получен', 'تم استبدال القسيمة'], ['Show your member QR at the counter', 'Покажите QR участника на кассе', 'اعرض رمز العضوية عند الشباك'], ['First stop pinned on the map', 'Первая точка отмечена на карте', 'تم تثبيت المحطة الأولى على الخريطة']
    ];
    const o = { ru: {}, ar: {} };
    rows.forEach(r => { o.ru[r[0]] = r[1]; o.ar[r[0]] = r[2]; });
    return o;
  })();

  _tr = this.mergeTr();
  mergeTr() {
    Object.assign(this.S, this.S2);
    Object.keys(this.S_TR).forEach(k => { if (this.S[k]) { this.S[k].ru = this.S_TR[k][0]; this.S[k].ar = this.S_TR[k][1]; } });
    const D = this.DATA_TR, put = (o, k) => { if (o && D[k]) { o.ru = D[k][0]; o.ar = D[k][1]; } };
    this.PLACES.forEach(p => put(p.n, p.id));
    this.TRAM.forEach(t => put(t.n, t.id));
    this.SHOWS.forEach(s => { put(s.n, s.id); put(s.note, s.id + '_note'); });
    this.COUPONS.forEach(c => { put(c.n, c.id); put(c.cond, c.id + '_cond'); });
    this.ROUTES.forEach(r => { put(r.n, r.id); put(r.meta, r.id + '_meta'); put(r.why, r.id + '_why'); });
    return true;
  }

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
  login = prov => () => {
    if (this.state.api) return this.apiLogin(prov);
    this.setState({ guest: false, screen: 'home', sel: null });
    const P = { line: ['💚', ' · LINE'], google: ['✅', ' · Google'], wechat: ['💬', ' · WeChat'], phone: ['📱', ''] }[prov];
    this.toast(P[0], this.L10(this.S.loggedIn) + P[1], this.L10(this.S.loggedInSub));
  };

  // ===== Backend: สมาชิกจริง / เช็คอินด้วย QR ป้าย / คูปอง / ข้อมูลสดจากพนักงาน / เรื่องเล่า AI =====
  // ทำงานเมื่อหน้าเว็บเปิดผ่าน server ที่มี /api (Netlify หรือ dev/server.mjs) — ไม่งั้นแอปเป็นโหมดเดโมเหมือนเดิม
  S4 = {
    langUnsupported: { th: 'ยังไม่รองรับภาษานี้ ลองเลือกจากรายการ', en: 'This language isn’t supported yet — pick one from the list', zh: '暂不支持该语言，请从列表中选择' },
    crowdNone: { th: 'ยังไม่มีข้อมูล', en: 'No data yet', zh: '暂无数据' },
    crowdNoneAll: { th: 'ยังไม่มีข้อมูลความหนาแน่นตอนนี้ — จะแสดงเมื่อเจ้าหน้าที่อัปเดตหรือมีคนเช็คอิน', en: 'No crowd data right now — it appears when staff update it or visitors check in', zh: '暂无人流数据——工作人员更新或有游客打卡后显示' },
    awakeNone: { th: 'ยังไม่มีรายงาน', en: 'Not reported yet', zh: '暂无报告' },
    awakeNoneTip: { th: 'เจ้าหน้าที่ยังไม่ได้อัปเดตสถานะตอนนี้ ดูช่วงเวลาที่มักเห็นตัวด้านบนประกอบได้', en: 'Keepers haven’t updated this yet — check the usual viewing hours above.', zh: '饲养员尚未更新状态，可参考上方常见观赏时间。' },
    awakeLiveSubtitle: { th: 'อัปเดตจากเจ้าหน้าที่ดูแลสัตว์ · จุดที่ยังไม่มีรายงานจะขึ้นว่า "ยังไม่มีรายงาน"', en: 'Updated by keepers · spots without a report say "Not reported yet"', zh: '由饲养员更新 · 未报告的点显示“暂无报告”' },
    awakeSubNone: { th: 'ยังไม่มีรายงานสถานะสัตว์ตอนนี้', en: 'No animal status reported yet', zh: '暂无动物状态报告' },
    noGeo: { th: 'ยังไม่มีพิกัดจุดนี้', en: 'No map position yet', zh: '暂无位置信息' },
    needGps: { th: 'เปิดตำแหน่ง (GPS) เพื่อดูระยะทาง', en: 'Turn on location to see distance', zh: '开启定位以查看距离' },
    gpsHow: { th: 'อนุญาตให้เว็บนี้ใช้ตำแหน่งในการตั้งค่าเบราว์เซอร์ แล้วกด 📍 อีกครั้ง', en: 'Allow location for this site in your browser settings, then tap 📍 again', zh: '请在浏览器设置中允许本网站使用定位，然后再点 📍' },
    gpsWaiting: { th: 'กำลังหาตำแหน่ง GPS…', en: 'Finding your GPS position…', zh: '正在获取GPS位置…' },
    locOutReal: { th: 'แผนที่จะแสดงตำแหน่งจริงของคุณ ระยะทางและการนำทางจะแม่นเมื่อเข้ามาในสวนแล้ว', en: 'The map shows where you really are; distances and directions work best once you are inside.', zh: '地图显示您的真实位置，入园后距离和导航会更准确。' },
    locNone: { th: 'ยังไม่มีตำแหน่ง', en: 'location unknown', zh: '位置未知' },
    navNoGeoTitle: { th: 'ยังนำทางไปจุดนี้ไม่ได้', en: 'Can’t give directions yet', zh: '暂时无法导航' },
    navNoGeo: { th: 'จุดนี้ยังไม่มีพิกัดบนแผนที่', en: 'This spot has no map position yet', zh: '该地点暂无地图位置' },
    tramNoMap: { th: 'ยังไม่มีพิกัดป้ายรถราง จึงยังติดตามรถไม่ได้', en: 'Tram stop positions are not set yet, so live tracking is off', zh: '尚未设置站点位置，暂无法追踪' },
    planNoGeo: { th: 'โปรแกรมเที่ยวต้องใช้ตำแหน่ง GPS ของคุณและพิกัดของแต่ละจุด ซึ่งยังไม่ครบ', en: 'The trip planner needs your GPS position and the spots’ map positions, which are not all set yet', zh: '行程规划需要您的GPS位置和各地点坐标，目前尚不完整' },
    consentText: { th: 'ฉันยินยอมให้ ZOODIO เก็บและใช้ข้อมูลบัญชี แต้ม และประวัติเช็คอิน ตามนโยบายความเป็นส่วนตัว', en: 'I agree that ZOODIO may store and use my account, points and check-in history as described in the privacy policy', zh: '我同意 ZOODIO 按隐私政策保存并使用我的账户、积分和打卡记录' },
    privacyLink: { th: 'นโยบายความเป็นส่วนตัว', en: 'Privacy policy', zh: '隐私政策' },
    sendCode: { th: 'ส่งรหัสทาง SMS', en: 'Text me a code', zh: '发送短信验证码' },
    sending: { th: 'กำลังส่ง…', en: 'Sending…', zh: '发送中…' },
    codeLabel: { th: 'รหัส 6 หลักจาก SMS', en: '6-digit code from SMS', zh: '短信中的6位验证码' },
    codeSent: { th: 'ส่งรหัสไปที่ {p} แล้ว (ใช้ได้ 5 นาที)', en: 'Code sent to {p} (valid 5 minutes)', zh: '验证码已发送至 {p}（5分钟内有效）' },
    devCode: { th: 'เบอร์ทดสอบ (ไม่ส่ง SMS): รหัสคือ {c}', en: 'Test number (no SMS sent): the code is {c}', zh: '测试号码（不发送短信）：验证码为 {c}' },
    changeNumber: { th: 'เปลี่ยนเบอร์ / ขอรหัสใหม่', en: 'Change number / resend', zh: '更换号码 / 重新发送' },
    needConsent: { th: 'กรุณาติ๊กยินยอมนโยบายความเป็นส่วนตัวก่อน', en: 'Please accept the privacy policy first', zh: '请先勾选同意隐私政策' },
    needConsentSub: { th: 'ติ๊กช่องยินยอมด้านบนปุ่มเข้าสู่ระบบ', en: 'Tick the box above the sign-in buttons', zh: '勾选登录按钮上方的选项' },
    providerOff: { th: 'ช่องทางนี้ยังไม่เปิดใช้', en: 'This sign-in option is not set up yet', zh: '该登录方式尚未开通' },
    providerOffSub: { th: 'ใช้เบอร์โทรเข้าสู่ระบบแทนได้', en: 'Please sign in with your phone number', zh: '请使用手机号登录' },
    loginFail: { th: 'เข้าสู่ระบบไม่สำเร็จ', en: 'Sign-in failed', zh: '登录失败' },
    loginToCheckin: { th: 'เข้าสู่ระบบแล้วระบบจะเช็คอินป้ายที่สแกนให้อัตโนมัติ', en: 'Sign in and we will check you in at the sign you scanned', zh: '登录后将自动为您打卡' },
    accountTitle: { th: 'บัญชีของฉัน', en: 'My account', zh: '我的账户' },
    signIn: { th: 'เข้าสู่ระบบ', en: 'Sign in', zh: '登录' },
    signOut: { th: 'ออกจากระบบ', en: 'Sign out', zh: '退出登录' },
    signedOut: { th: 'ออกจากระบบแล้ว', en: 'Signed out', zh: '已退出' },
    deleteAccount: { th: 'ลบบัญชีและข้อมูล', en: 'Delete account & data', zh: '删除账户和数据' },
    deleteConfirm: { th: 'ลบบัญชี แต้ม คูปอง และประวัติเช็คอินทั้งหมดถาวร? กู้คืนไม่ได้', en: 'Permanently delete your account, points, coupons and check-in history? This cannot be undone.', zh: '永久删除账户、积分、优惠券和打卡记录？无法恢复。' },
    deleted: { th: 'ลบบัญชีและข้อมูลแล้ว', en: 'Account and data deleted', zh: '账户和数据已删除' },
    openCamera: { th: '📷 เปิดกล้องสแกนป้าย', en: '📷 Scan a sign', zh: '📷 打开相机扫码' },
    stopCamera: { th: 'ปิดกล้อง', en: 'Stop camera', zh: '关闭相机' },
    typeCode: { th: 'หรือพิมพ์รหัสใต้ QR (ZD1.…)', en: 'Or type the code under the QR (ZD1.…)', zh: '或输入二维码下方的代码 (ZD1.…)' },
    checkinBtn: { th: 'เช็คอิน', en: 'Check in', zh: '打卡' },
    checkinFail: { th: 'เช็คอินไม่สำเร็จ', en: 'Check-in failed', zh: '打卡失败' },
    already: { th: 'วันนี้เช็คอินจุดนี้แล้ว', en: 'Already checked in here today', zh: '今天已在此打卡' },
    maxToday: { th: 'วันนี้ได้แต้มครบแล้ว เช็คอินต่อได้เพื่อเก็บความทรงจำ', en: 'Today’s point is already earned — keep exploring!', zh: '今日积分已拿满，继续探索吧！' },
    redeemConfirm: { th: 'ใช้แต้มแลกคูปองนี้?', en: 'Spend points on this coupon?', zh: '使用积分兑换此优惠券？' },
    redeemFail: { th: 'แลกคูปองไม่สำเร็จ', en: 'Could not redeem', zh: '兑换失败' },
    myCoupons: { th: 'คูปองของฉัน', en: 'My coupons', zh: '我的优惠券' },
    showStaff: { th: 'ยื่น QR หรือรหัสนี้ให้พนักงานสแกน', en: 'Show this QR or code to staff', zh: '向工作人员出示此二维码或代码' },
    close: { th: 'ปิด', en: 'Close', zh: '关闭' },
    cUnused: { th: 'ใช้ได้ถึง {d}', en: 'valid until {d}', zh: '有效期至 {d}' },
    cUsed: { th: 'ใช้แล้ว', en: 'used', zh: '已使用' },
    cExpired: { th: 'หมดอายุ', en: 'expired', zh: '已过期' },
    needVisits: { th: 'มาให้ครบ 3 ครั้ง', en: 'Needs 3 visits', zh: '需到访3次' },
    noticeTitle: { th: 'ประกาศจากสวนสัตว์', en: 'Zoo announcement', zh: '园区公告' },
    cancelledToday: { th: '❌ งดแสดงวันนี้', en: '❌ Cancelled today', zh: '❌ 今日取消' },
    cancelled: { th: 'งด', en: 'Off', zh: '取消' },
    storyFail: { th: 'ตอบไม่ได้ตอนนี้', en: 'Can’t answer right now', zh: '暂时无法回答' }
  };
  ERR = {
    offline: { th: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจอินเทอร์เน็ต', en: 'Can’t reach the server — check your connection', zh: '无法连接服务器，请检查网络' },
    bad_phone: { th: 'เบอร์มือถือไม่ถูกต้อง (เช่น 0812345678)', en: 'Invalid Thai mobile number (e.g. 0812345678)', zh: '手机号无效（如 0812345678）' },
    bad_input: { th: 'กรอกรหัส 6 หลักให้ครบ', en: 'Enter the 6-digit code', zh: '请输入6位验证码' },
    consent_required: { th: 'กรุณายินยอมนโยบายความเป็นส่วนตัว', en: 'Please accept the privacy policy', zh: '请同意隐私政策' },
    otp_wrong: { th: 'รหัสไม่ถูกต้อง', en: 'Wrong code', zh: '验证码错误' },
    otp_expired: { th: 'รหัสหมดอายุ ขอรหัสใหม่', en: 'Code expired — request a new one', zh: '验证码已过期，请重新获取' },
    otp_too_many_tries: { th: 'ใส่ผิดหลายครั้ง ขอรหัสใหม่', en: 'Too many tries — request a new code', zh: '错误次数过多，请重新获取' },
    rate_limited: { th: 'ทำรายการถี่เกินไป รอสักครู่แล้วลองใหม่', en: 'Too many attempts — please wait and try again', zh: '操作过于频繁，请稍后再试' },
    unauthorized: { th: 'กรุณาเข้าสู่ระบบใหม่', en: 'Please sign in again', zh: '请重新登录' },
    bad_code: { th: 'QR นี้ไม่ใช่ป้ายเช็คอินของสวนสัตว์', en: 'This QR is not a zoo check-in sign', zh: '这不是园区打卡二维码' },
    too_far: { th: 'อยู่ไกลจากจุดนี้เกินไป ลองเข้าไปใกล้ป้ายอีกนิด', en: 'You are too far from this spot — move closer to the sign', zh: '离该点太远，请靠近展牌' },
    gps_required: { th: 'ต้องเปิดตำแหน่ง (GPS) ก่อนเช็คอิน', en: 'Turn on location before checking in', zh: '打卡前请开启定位' },
    not_enough_points: { th: 'แต้มไม่พอ', en: 'Not enough points', zh: '积分不足' },
    need_more_visits: { th: 'ต้องมาครบ 3 ครั้งก่อน', en: 'Needs 3 visits first', zh: '需先到访3次' },
    daily_limit: { th: 'วันนี้แลกคูปองนี้ครบสิทธิ์แล้ว', en: 'Daily limit reached for this coupon', zh: '今日兑换次数已用完' },
    camera_denied: { th: 'ไม่ได้รับอนุญาตให้ใช้กล้อง เปิดสิทธิ์กล้องในเบราว์เซอร์ หรือพิมพ์รหัสแทน', en: 'Camera permission denied — allow it in the browser or type the code', zh: '未获得相机权限，请在浏览器中允许或输入代码' },
    no_camera: { th: 'เปิดกล้องไม่ได้ ใช้แอปกล้องของมือถือสแกนป้าย หรือพิมพ์รหัสแทน', en: 'Camera unavailable — use your phone’s camera app or type the code', zh: '无法打开相机，请用手机相机扫码或输入代码' },
    lib_load: { th: 'โหลดตัวอ่าน QR ไม่ได้ ตรวจอินเทอร์เน็ต', en: 'Could not load the QR reader', zh: '无法加载扫码组件' },
    ai_not_configured: { th: 'ระบบ AI ยังไม่เปิดใช้', en: 'AI is not set up yet', zh: 'AI 尚未开通' },
    ai_declined: { th: 'ลองถามเรื่องอื่นเกี่ยวกับสัตว์นะ', en: 'Try asking something else about animals', zh: '换个关于动物的问题吧' },
    access_denied: { th: 'ยกเลิกการเข้าสู่ระบบ', en: 'Sign-in was cancelled', zh: '已取消登录' },
    cancelled: { th: 'ยกเลิกการเข้าสู่ระบบ', en: 'Sign-in was cancelled', zh: '已取消登录' },
    bad_state: { th: 'หมดเวลาเข้าสู่ระบบ ลองกดใหม่อีกครั้ง', en: 'Sign-in timed out — please try again', zh: '登录超时，请重试' },
    generic: { th: 'เกิดข้อผิดพลาด ลองใหม่อีกครั้ง', en: 'Something went wrong — please try again', zh: '出错了，请重试' }
  };
  t4(k, v) { let s = this.L10(this.S4[k]); Object.keys(v || {}).forEach(x => { s = s.split('{' + x + '}').join(v[x]); }); return s; }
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

  S3 = {
    settings: { th: 'ตั้งค่า', en: 'Settings', zh: '设置', ru: 'Настройки', ar: 'الإعدادات' },
    wechatMode: { th: 'โหมด WeChat', en: 'WeChat mode', zh: '微信模式', ru: 'Режим WeChat', ar: 'وضع WeChat' },
    wechatSub: { th: 'เปิดในแอป WeChat ได้ ล็อกอินด้วย WeChat และตั้งภาษาจีนให้อัตโนมัติ', en: 'Works inside WeChat, WeChat sign-in, Chinese by default', zh: '可在微信内打开，微信一键登录，默认中文', ru: 'Работает внутри WeChat, вход через WeChat, китайский по умолчанию', ar: 'يعمل داخل WeChat مع تسجيل الدخول عبره والصينية افتراضيًا' },
    wechatLogin: { th: 'เข้าสู่ระบบด้วย WeChat', en: 'Sign in with WeChat', zh: '微信一键登录', ru: 'Войти через WeChat', ar: 'تسجيل الدخول عبر WeChat' },
    voiceMode: { th: 'โหมดเสียง (ผู้พิการทางสายตา)', en: 'Voice mode (blind & low vision)', zh: '语音模式（视障人士）', ru: 'Голосовой режим (для незрячих)', ar: 'الوضع الصوتي (لضعاف البصر)' },
    voiceSub: { th: 'อ่านทุกหน้าออกเสียง บอกทางทีละจุด และสั่งงานด้วยเสียงได้', en: 'Reads screens aloud, speaks every turn and takes voice commands', zh: '朗读页面、逐步语音导航、支持语音指令', ru: 'Озвучивает экраны и повороты, понимает голосовые команды', ar: 'يقرأ الشاشات ويعلن كل منعطف ويقبل الأوامر الصوتية' },
    zonePopMode: { th: 'ป๊อปอัปเมื่อเข้าโซน', en: 'Zone welcome pop-ups', zh: '进入园区弹窗', ru: 'Приветствие в зонах', ar: 'نافذة ترحيب بالمناطق' },
    zonePopSub: { th: 'เด้งการ์ดธีมโซนทุกครั้งที่เดินเข้าโซนใหม่', en: 'Shows a themed card whenever you walk into a new zone', zh: '每次走进新区域时弹出主题卡片', ru: 'Карточка зоны при входе в новую зону', ar: 'بطاقة مميزة عند دخول منطقة جديدة' },
    tryZone: { th: 'ลองจำลองการเดินเข้าโซน', en: 'Try walking into a zone', zh: '模拟走进区域', ru: 'Попробуйте войти в зону', ar: 'جرّب دخول منطقة' },
    moreLangs: { th: 'ภาษาอื่น ๆ ทั่วโลก · แปลอัตโนมัติ', en: 'Any language worldwide · auto-translated', zh: '全球任意语言 · 自动翻译', ru: 'Любой язык мира · автоперевод', ar: 'أي لغة في العالم · ترجمة تلقائية' },
    typeLang: { th: 'พิมพ์ชื่อภาษาอะไรก็ได้', en: 'Type any language', zh: '输入任意语言', ru: 'Введите любой язык', ar: 'اكتب أي لغة' },
    translating: { th: 'กำลังแปลทั้งแอปเป็น', en: 'Translating the app into', zh: '正在将应用翻译为', ru: 'Переводим приложение на', ar: 'جارٍ ترجمة التطبيق إلى' },
    translateFail: { th: 'แปลไม่สำเร็จ ลองใหม่อีกครั้ง', en: 'Translation failed — please try again', zh: '翻译失败，请重试', ru: 'Не удалось перевести, попробуйте ещё раз', ar: 'فشلت الترجمة، حاول مجددًا' },
    go: { th: 'ไป', en: 'Go', zh: '确定', ru: 'OK', ar: 'تم' },
    storyMode: { th: 'สัตว์เล่าเรื่อง', en: 'Animal stories', zh: '动物讲故事', ru: 'Истории животных', ar: 'قصص الحيوانات' },
    storyHome: { th: 'ฟังสัตว์เล่าเรื่องตัวเอง', en: 'Hear the animals tell their own stories', zh: '听动物讲自己的故事', ru: 'Животные рассказывают о себе', ar: 'استمع إلى الحيوانات تحكي قصصها' },
    readAloud: { th: 'อ่านให้ฟัง', en: 'Read aloud', zh: '朗读', ru: 'Прочитать вслух', ar: 'اقرأ بصوت عالٍ' },
    askMe: { th: 'ถามฉันได้เลย…', en: 'Ask me anything…', zh: '问我吧…', ru: 'Спросите меня…', ar: 'اسألني أي شيء…' },
    storyNote: { th: 'เรื่องเล่าเขียนจากข้อมูลทั่วไปของสัตว์ชนิดนี้ คำตอบที่ถามเพิ่มสร้างโดย AI', en: 'Stories use general facts about the species; follow-up answers are AI-generated.', zh: '故事基于该物种的常识，追问的回答由 AI 生成。', ru: 'Истории основаны на общих фактах о виде; ответы генерирует ИИ.', ar: 'القصص مبنية على حقائق عامة عن النوع، والإجابات الإضافية من الذكاء الاصطناعي.' },
    thinking: { th: 'กำลังคิด…', en: 'Thinking…', zh: '思考中…', ru: 'Думаю…', ar: 'أفكر…' },
    q1: { th: 'กินอะไรเป็นอาหาร?', en: 'What do you eat?', zh: '你吃什么？', ru: 'Что ты ешь?', ar: 'ماذا تأكل؟' },
    q2: { th: 'นอนกี่ชั่วโมง?', en: 'How long do you sleep?', zh: '你睡多久？', ru: 'Сколько ты спишь?', ar: 'كم تنام؟' },
    q3: { th: 'ตัวใหญ่แค่ไหน?', en: 'How big are you?', zh: '你有多大？', ru: 'Какой ты большой?', ar: 'ما حجمك؟' },
    q4: { th: 'ฉันช่วยอะไรเธอได้บ้าง?', en: 'How can I help you?', zh: '我能怎么帮助你？', ru: 'Как я могу тебе помочь?', ar: 'كيف أساعدك؟' },
    welcomeZone: { th: 'ยินดีต้อนรับสู่', en: 'Welcome to', zh: '欢迎来到', ru: 'Добро пожаловать в', ar: 'مرحبًا بك في' },
    inThisZone: { th: 'สัตว์ในโซนนี้', en: 'Animals here', zh: '本区动物', ru: 'Животные здесь', ar: 'الحيوانات هنا' },
    continue: { th: 'ไปต่อ', en: 'Continue', zh: '继续', ru: 'Дальше', ar: 'متابعة' },
    listen: { th: 'ฟังเรื่องเล่า', en: 'Hear a story', zh: '听故事', ru: 'Послушать историю', ar: 'استمع لقصة' },
    svcToilet: { th: 'ห้องน้ำ', en: 'Toilets', zh: '洗手间', ru: 'Туалеты', ar: 'دورات المياه' },
    svcShop: { th: 'ร้านค้า', en: 'Shops', zh: '商店', ru: 'Магазины', ar: 'المتاجر' },
    svcTram: { th: 'ป้ายรถราง', en: 'Tram stops', zh: '游览车站', ru: 'Остановки', ar: 'محطات الترام' },
    nearestToilet: { th: 'ห้องน้ำใกล้สุด', en: 'Nearest toilet', zh: '最近的洗手间', ru: 'Ближайший туалет', ar: 'أقرب دورة مياه' },
    openHours: { th: 'เปิด 08:00–17:00', en: 'Open 08:00–17:00', zh: '开放 08:00–17:00', ru: 'Открыто 08:00–17:00', ar: 'مفتوح 08:00–17:00' },
    listening: { th: 'กำลังฟัง… พูดได้เลย', en: 'Listening… go ahead', zh: '正在听…请说', ru: 'Слушаю… говорите', ar: 'أستمع… تفضّل' },
    trySay: { th: 'ลองพูดว่า (หรือแตะ)', en: 'Try saying (or tap)', zh: '试着说（或点击）', ru: 'Скажите (или нажмите)', ar: 'جرّب أن تقول (أو اضغط)' },
    cmd1: { th: 'พาไปหาหมูเด้ง', en: 'Take me to Moo Deng', zh: '带我去看摸摸豆', ru: 'Отведи меня к Му Денг', ar: 'خذني إلى مو دينغ' },
    cmd2: { th: 'ห้องน้ำใกล้สุดอยู่ไหน', en: 'Where is the nearest toilet', zh: '最近的洗手间在哪', ru: 'Где ближайший туалет', ar: 'أين أقرب دورة مياه' },
    cmd3: { th: 'รถรางมาเมื่อไหร่', en: 'When is the tram coming', zh: '游览车什么时候来', ru: 'Когда придёт трамвай', ar: 'متى يصل الترام' },
    cmd4: { th: 'ตอนนี้ใครตื่นอยู่', en: 'Who is awake now', zh: '现在谁醒着', ru: 'Кто сейчас не спит', ar: 'من المستيقظ الآن' },
    cmd5: { th: 'อ่านหน้านี้ให้ฟัง', en: 'Read this screen', zh: '朗读本页', ru: 'Прочитай этот экран', ar: 'اقرأ هذه الشاشة' },
    noUnderstand: { th: 'ขอโทษนะ ไม่เข้าใจคำสั่ง ลองพูดชื่อสัตว์ หรือคำว่า ห้องน้ำ รถราง', en: 'Sorry, I didn\u2019t catch that. Try an animal name, toilet, or tram.', zh: '抱歉没听清，试试说动物名、洗手间或游览车。', ru: 'Не понял. Назовите животное, туалет или трамвай.', ar: 'عذرًا لم أفهم. جرّب اسم حيوان أو دورة مياه أو ترام.' },
    noMic: { th: 'เบราว์เซอร์นี้ยังไม่รองรับการพูดสั่งงาน แตะคำสั่งด้านล่างแทนได้', en: 'Voice input isn\u2019t supported in this browser — tap a command below.', zh: '此浏览器不支持语音输入，请点击下方指令。', ru: 'Браузер не поддерживает голосовой ввод — нажмите команду ниже.', ar: 'المتصفح لا يدعم الإدخال الصوتي — اضغط أمرًا أدناه.' },
    voiceOnMsg: { th: 'เปิดโหมดเสียงแล้ว แตะปุ่มไมค์สีเหลืองมุมขวาล่างเพื่อสั่งงานด้วยเสียง', en: 'Voice mode is on. Tap the yellow microphone at the bottom right to give a command.', zh: '语音模式已开启，点击右下角黄色麦克风即可语音指令。', ru: 'Голосовой режим включён. Нажмите жёлтый микрофон внизу справа.', ar: 'تم تشغيل الوضع الصوتي. اضغط الميكروفون الأصفر أسفل اليمين.' },
    voiceMapHint: { th: 'พูดชื่อสัตว์เพื่อให้นำทาง หรือพูดว่าห้องน้ำ', en: 'Say an animal name for directions, or say toilet', zh: '说出动物名称即可导航，或说洗手间', ru: 'Назовите животное для маршрута или скажите «туалет»', ar: 'قل اسم حيوان للاتجاهات أو قل دورة مياه' }
  };
  _tr2 = Object.assign(this.S, this.S3, {
    translateOffline: { th: 'ภาษาเพิ่มเติมต้องต่ออินเทอร์เน็ตเพื่อแปล ภาษาไทย อังกฤษ จีน รัสเซีย อาหรับ ใช้ได้เลย', en: 'Extra languages need an online connection to translate. Thai, English, Chinese, Russian and Arabic work offline.', zh: '其他语言需要联网翻译；泰、英、中、俄、阿语可直接使用。', ru: 'Другие языки требуют подключения. Тайский, английский, китайский, русский и арабский доступны сразу.', ar: 'اللغات الإضافية تحتاج اتصالًا للترجمة. التايلاندية والإنجليزية والصينية والروسية والعربية متاحة مباشرة.' },
    noVoiceTitle: { th: 'เครื่องนี้ยังไม่มีเสียงอ่านภาษานี้', en: 'No voice for this language on this device', zh: '此设备没有该语言的朗读语音', ru: 'На устройстве нет голоса для этого языка', ar: 'لا يوجد صوت لهذه اللغة على الجهاز' },
    noVoiceBody: { th: 'เพิ่มเสียงได้ที่ ตั้งค่ามือถือ › การช่วยการเข้าถึง › เนื้อหาที่พูด (iPhone) หรือ ตั้งค่า › การแปลงข้อความเป็นเสียง (Android)', en: 'Add one in phone Settings › Accessibility › Spoken Content (iPhone) or Settings › Text-to-speech (Android).', zh: '可在手机 设置 › 辅助功能 › 朗读内容（iPhone）或 设置 › 文字转语音（Android）中添加。', ru: 'Добавьте голос: Настройки › Универсальный доступ › Устный контент (iPhone) или Настройки › Синтез речи (Android).', ar: 'أضِف صوتًا من الإعدادات › تسهيلات الاستخدام › المحتوى المنطوق (iPhone) أو الإعدادات › تحويل النص إلى كلام (Android).' },
    lineMode: { th: 'เปิดผ่าน LINE Official Account', en: 'Open from LINE Official Account', zh: '通过 LINE 官方账号打开', ru: 'Через LINE Official Account', ar: 'عبر حساب LINE الرسمي' },
    lineSub: { th: 'กดจาก Rich Menu ของ LINE สวนสัตว์ ใช้ได้ทันที ไม่ต้องโหลดแอป ล็อกอิน LINE แตะเดียว', en: 'Tap the zoo\u2019s LINE rich menu — no download, one-tap LINE sign-in', zh: '点 LINE 官方账号菜单即可使用，无需下载，一键登录', ru: 'Из меню LINE зоопарка — без загрузки, вход в одно касание', ar: 'من قائمة LINE للحديقة — دون تنزيل وبنقرة واحدة' },
    lineOneTap: { th: 'เข้าใช้ด้วย LINE แตะเดียว', en: 'Continue with LINE', zh: '用 LINE 一键进入', ru: 'Продолжить с LINE', ar: 'المتابعة عبر LINE' },
    dataTitle: { th: 'แบ่งปันข้อมูลการเที่ยวให้สวนสัตว์', en: 'Share visit data with the zoo', zh: '与动物园共享游览数据', ru: 'Делиться данными визита с зоопарком', ar: 'مشاركة بيانات الزيارة مع الحديقة' },
    dataSub: { th: 'ข้อมูลแบบไม่ระบุตัวตน ช่วยสวนสัตว์จัดคน รถราง และรอบโชว์ให้ดีขึ้น ปิดได้ทุกเมื่อ', en: 'Anonymous data that helps the zoo plan crowds, trams and shows. Turn off anytime.', zh: '匿名数据，帮助园方安排人流、游览车与表演，可随时关闭。', ru: 'Анонимные данные помогают планировать потоки, трамваи и шоу. Можно отключить.', ar: 'بيانات مجهولة تساعد الحديقة في تنظيم الزحام والترام والعروض. يمكن الإيقاف.' },
    dz: { th: 'คนในแต่ละโซน', en: 'Crowd per zone', zh: '各区人数', ru: 'Люди по зонам', ar: 'الزحام لكل منطقة' },
    dr: { th: 'เส้นทางยอดนิยม', en: 'Popular routes', zh: '热门路线', ru: 'Популярные маршруты', ar: 'المسارات الشائعة' },
    dt: { th: 'เวลาที่อยู่แต่ละจุด', en: 'Time at each spot', zh: '各点停留时间', ru: 'Время у каждой точки', ar: 'الوقت عند كل موقع' },
    dl: { th: 'ภาษาที่ใช้', en: 'Languages used', zh: '使用语言', ru: 'Языки', ar: 'اللغات المستخدمة' },
    dc: { th: 'เช็คอิน · คูปอง', en: 'Check-ins · coupons', zh: '打卡 · 优惠券', ru: 'Отметки · купоны', ar: 'التسجيلات · القسائم' },
    deafMode: { th: 'โหมดผู้พิการทางการได้ยิน', en: 'Deaf & hard-of-hearing mode', zh: '听障模式', ru: 'Режим для глухих', ar: 'وضع ضعاف السمع' },
    deafSub: { th: 'แจ้งเตือนด้วยจอกระพริบ สั่น และคำบรรยายตัวหนังสือ แทนเสียง', en: 'Flashing screen, vibration and captions instead of sound', zh: '用闪屏、震动和字幕代替声音提醒', ru: 'Вспышка экрана, вибрация и субтитры вместо звука', ar: 'وميض الشاشة والاهتزاز والتعليقات بدل الصوت' },
    deafOnMsg: { th: 'เปิดโหมดผู้พิการทางการได้ยินแล้ว แจ้งเตือนจะเป็นแสงและการสั่น', en: 'Deaf mode on — alerts now flash and vibrate', zh: '听障模式已开启，提醒将以闪光和震动呈现', ru: 'Режим включён — уведомления вспышкой и вибрацией', ar: 'تم التشغيل — التنبيهات بالوميض والاهتزاز' }
  });
  _tr3 = Object.assign(this.TPL, {
    storyBtn: { th: 'ให้{p}เล่าเรื่องตัวเอง', en: 'Hear {p} tell their story', zh: '听{p}讲自己的故事', ru: '{p} рассказывает о себе', ar: 'استمع إلى {p} يحكي قصته' },
    navTo: { th: 'นำทางไป {p} เดินประมาณ {n} นาที', en: 'Directions to {p}, about {n} minutes', zh: '导航到{p}，约{n}分钟', ru: 'Маршрут до «{p}», около {n} мин', ar: 'الاتجاهات إلى {p}، نحو {n} دقيقة' }
  });

  STORIES = {
    moodeng: {
      th: ['ป๊อบ! สวัสดีจ้า หนูชื่อ "หมูเด้ง" เป็นฮิปโปแคระตัวจิ๋ว เกิดที่สวนสัตว์เปิดเขาเขียวเมื่อวันที่ 10 กรกฎาคม 2567 จ้า', 'ชื่อของหนูมาจากเมนูหมูเด้ง เพราะหนูตัวกลมปุ๊ก เด้งดึ๋ง แถมชอบวิ่งกระโดดดุ๊กดิ๊กไปมาด้วยนะ', 'ฮิปโปแคระตัวเล็กกว่าฮิปโปธรรมดาเยอะเลย ญาติ ๆ ของหนูในธรรมชาติอยู่ในป่าและหนองน้ำของแอฟริกาตะวันตกจ้า', 'หนูชอบแช่น้ำจ๋อม ๆ ที่สุด เพราะผิวหนูแห้งง่ายถ้าโดนแดดนาน ๆ มาหาหนูแล้วพูดเบา ๆ อย่าเคาะกระจกนะ หนูจะได้ไม่ตกใจ'],
      en: ['Hi there! I\u2019m Moo Deng, a pygmy hippo. I was born here at Khao Kheow Open Zoo on 10 July 2024.', 'My name comes from a Thai dish, \u201cbouncy pork\u201d, because I\u2019m round, bouncy and love to hop around.', 'Pygmy hippos are much smaller than common hippos. My wild cousins live in the forests and swamps of West Africa.', 'I love soaking in water because my skin dries out in the sun. When you visit, please speak softly and don\u2019t tap the glass so I don\u2019t get scared.']
    },
    penguin: {
      th: ['แปะ แปะ แปะ! สวัสดีจ้า พวกเราคือเพนกวินฮัมโบลต์ ญาติ ๆ ของพวกเราในธรรมชาติอยู่ตามชายฝั่งทะเลของเปรูและชิลีนะ', 'พวกเราบินไม่ได้หรอก แต่ว่ายน้ำปรู๊ดปร๊าดเก่งมาก ปีกของพวกเราพายน้ำได้เหมือนใบพายเลย', 'ของโปรดของพวกเราคือปลาตัวเล็ก ๆ งั่ม ๆ พี่เลี้ยงเอามาให้กินทุกวันเลยจ้า', 'มาดูพาเหรดเพนกวินกันนะ พวกเราจะเดินเตาะแตะ ๆ เป็นแถวผ่านหน้าเธอใกล้ ๆ เลย'],
      en: ['Hello! We\u2019re Humboldt penguins. Our wild relatives live along the coasts of Peru and Chile.', 'We can\u2019t fly, but we\u2019re great swimmers \u2014 our wings work like paddles underwater.', 'Our favourite food is small fish, and our keepers feed us every day.', 'Come and see the Penguin Parade \u2014 we waddle past in a line, really close to you!']
    },
    elephant: {
      th: ['ปู๊น ปู๊น! สวัสดีจ้า ฉันคือช้างเอเชีย สัตว์บกตัวใหญ่ที่สุดในเอเชีย และเป็นสัตว์สัญลักษณ์ของประเทศไทยด้วยนะ', 'งวงของฉันเก่งสุด ๆ ใช้ดมกลิ่น หยิบอาหาร ดูดน้ำ แล้วก็โบกทักทายเพื่อน ๆ ได้ด้วย', 'แต่ละวันฉันกินหญ้า ใบไม้ และผลไม้เยอะมาก ๆ งั่ม ๆ เกือบทั้งวันเลยล่ะ', 'ฉันชอบเล่นน้ำที่สุด มาดูรอบช้างว่ายน้ำกันนะ จะได้เห็นฉันดำน้ำแล้วพ่นน้ำฟู่ว!'],
      en: ['Hello, I\u2019m an Asian elephant \u2014 the biggest land animal in Asia and a symbol of Thailand.', 'My trunk lets me smell, pick up food, suck up water and say hello to friends.', 'I eat lots of grass, leaves and fruit every day \u2014 eating takes up most of my day!', 'Playing in water is my favourite. Come to the Elephant Swim to watch me dive and spray!']
    },
    tiger: {
      th: ['แฮ่! ไม่ต้องกลัวนะ ฉันคือเสือ ลายบนตัวฉันไม่ซ้ำกับเสือตัวไหนในโลกเลย เหมือนลายนิ้วมือของเธอนั่นแหละ', 'ฉันชอบอยู่ตัวเดียวเงียบ ๆ ตอนกลางวันร้อน ๆ ฉันจะไปนอนพักในที่ร่มเย็น ๆ', 'ฉันว่ายน้ำเป็นด้วยนะ เสือหลายตัวชอบลงน้ำจ๋อมคลายร้อน', 'อยากเห็นฉันเดินไปมา มาตอนเช้าก่อนสิบโมงนะ ตอนนั้นฉันกระฉับกระเฉงที่สุดเลย'],
      en: ['Grr! I\u2019m a tiger. No other tiger in the world has the same stripes as me \u2014 just like your fingerprints.', 'I like being on my own, and I rest in the shade when it\u2019s hot in the middle of the day.', 'I can swim too! Lots of tigers like a dip to cool off.', 'Want to see me prowl? Come in the morning before 10 \u2014 that\u2019s when I\u2019m most active.']
    },
    lemur: {
      th: ['หวัดดี หวัดดี! ฉันคือลีเมอร์หางวงแหวน ในธรรมชาติ ลีเมอร์มีอยู่บนเกาะมาดากัสการ์ที่เดียวในโลกนะ', 'หางลายขาวดำของฉันยาวกว่าตัวอีก เวลาเดินฉันชูหางสูง ๆ ให้เพื่อน ๆ เห็นว่าฉันอยู่ตรงนี้', 'ตอนเช้าฉันชอบนั่งกางแขนอาบแดดให้ตัวอุ่น ๆ ดูเหมือนกำลังนั่งสมาธิเลย อุ่นสบายจัง', 'พวกเราอยู่กันเป็นฝูง แล้วก็ส่งเสียงคุยกันจุ๊บจิ๊บตลอดเลย ลองฟังดูนะ'],
      en: ['Hiya! I\u2019m a ring-tailed lemur. In the wild, lemurs live only on the island of Madagascar.', 'My black-and-white tail is longer than my body. I hold it up high so my troop can see me.', 'In the morning I sit with my arms open to sunbathe \u2014 it looks like I\u2019m meditating.', 'We live in groups and chat with each other all the time. Listen closely!']
    },
    africa: {
      th: ['ฮัลโหล จากข้างบนนี้! ฉันคือยีราฟ สัตว์ที่สูงที่สุดในโลกเลยนะ', 'คอฉันยาวมาก ๆ แต่มีกระดูกคอแค่ 7 ชิ้นเท่ากับเธอเลย แค่แต่ละชิ้นยาวกว่าเท่านั้นเอง', 'ลิ้นของฉันยาวและมีสีเข้ม ใช้ม้วนเด็ดใบไม้อร่อย ๆ จากกิ่งสูง ๆ', 'ฉันนอนน้อยมาก วันละไม่กี่ชั่วโมง บางทีก็งีบหลับทั้งที่ยืนอยู่เลยล่ะ'],
      en: ['Hello from up here! I\u2019m a giraffe, the tallest animal in the world.', 'My neck is very long, but it has just 7 bones \u2014 the same as yours, only much longer.', 'My long dark tongue wraps around leaves on high branches.', 'I sleep only a few hours a day, and sometimes I nap standing up.']
    }
  };

  STORY_TR = {
    moodeng: {
      zh: ['你好呀！我叫"摸摸豆"（Moo Deng），是一只倭河马，2024年7月10日出生在考翠开放动物园。', '我的名字来自一道泰国菜"弹弹猪肉"，因为我圆滚滚、弹弹的，还特别爱蹦蹦跳跳。', '倭河马比普通河马小很多。我的野外亲戚生活在西非的森林和沼泽里。', '我最爱泡在水里，因为太阳晒久了皮肤会变干。来看我的时候请小声说话，不要敲玻璃，我才不会被吓到哦。'],
      ru: ['Привет! Я Му Денг, карликовый бегемот. Я родилась здесь, в зоопарке Кхао Кхео, 10 июля 2024 года.', 'Моё имя — это тайское блюдо «прыгучая свинина», потому что я круглая, упругая и люблю прыгать.', 'Карликовые бегемоты гораздо меньше обычных. Мои дикие родственники живут в лесах и болотах Западной Африки.', 'Я обожаю лежать в воде, потому что на солнце моя кожа сохнет. Пожалуйста, говорите тихо и не стучите по стеклу.'],
      ar: ['مرحبًا! أنا مو دينغ، فرس نهر قزم. وُلدت هنا في حديقة خاو خيو المفتوحة في 10 يوليو 2024.', 'اسمي مأخوذ من طبق تايلاندي اسمه «لحم الخنزير المطاطي»، لأنني مستديرة وأحب القفز.', 'فرس النهر القزم أصغر بكثير من فرس النهر العادي. أقاربي في البرية يعيشون في غابات ومستنقعات غرب أفريقيا.', 'أحب النقع في الماء لأن جلدي يجف تحت الشمس. عند زيارتي تحدّث بهدوء ولا تطرق الزجاج.']
    },
    penguin: {
      zh: ['你好！我们是洪堡企鹅。我们的野外亲戚生活在秘鲁和智利的海岸边。', '我们不会飞，但特别会游泳——翅膀在水里就像船桨一样。', '我们最爱吃小鱼，饲养员每天都会喂我们。', '快来看企鹅巡游吧——我们会排成一队，摇摇摆摆地从你身边走过！'],
      ru: ['Привет! Мы — пингвины Гумбольдта. Наши дикие родственники живут на побережье Перу и Чили.', 'Мы не умеем летать, но отлично плаваем — крылья работают под водой как вёсла.', 'Больше всего мы любим маленькую рыбку, и смотрители кормят нас каждый день.', 'Приходите на парад пингвинов — мы проходим строем совсем рядом с вами!'],
      ar: ['مرحبًا! نحن بطاريق همبولت. أقاربنا في البرية يعيشون على سواحل بيرو وتشيلي.', 'لا نستطيع الطيران، لكننا سبّاحون ماهرون — أجنحتنا تعمل كالمجاديف تحت الماء.', 'طعامنا المفضل هو الأسماك الصغيرة، ويطعمنا الحراس كل يوم.', 'تعال لمشاهدة موكب البطاريق — نمشي في صف قريبًا جدًا منك!']
    },
    elephant: {
      zh: ['你好，我是亚洲象——亚洲最大的陆地动物，也是泰国的象征。', '我的鼻子可以闻气味、拿食物、吸水，还能和朋友打招呼。', '我每天要吃很多草、树叶和水果，一天大部分时间都在吃！', '我最爱玩水。快来看大象戏水，看我潜水和喷水！'],
      ru: ['Привет, я азиатский слон — самое большое сухопутное животное Азии и символ Таиланда.', 'Хоботом я нюхаю, беру еду, набираю воду и здороваюсь с друзьями.', 'Каждый день я ем много травы, листьев и фруктов — еда занимает почти весь день!', 'Больше всего я люблю воду. Приходите на купание слонов!'],
      ar: ['مرحبًا، أنا فيل آسيوي — أكبر حيوان بري في آسيا ورمز تايلاند.', 'خرطومي يساعدني على الشم وحمل الطعام وشرب الماء وتحية أصدقائي.', 'آكل الكثير من العشب والأوراق والفاكهة كل يوم — الأكل يأخذ معظم يومي!', 'أحب اللعب في الماء. تعال لمشاهدة عرض سباحة الفيلة!']
    },
    tiger: {
      zh: ['嗷呜！我是老虎。世界上没有第二只老虎和我的条纹一样——就像你的指纹。', '我喜欢独处，天热的中午我会躲在阴凉处休息。', '我还会游泳哦！很多老虎都喜欢下水凉快一下。', '想看我走来走去？早上10点前来吧——那是我最活跃的时候。'],
      ru: ['Рррр! Я тигр. Ни у одного тигра в мире нет таких полосок, как у меня — как твои отпечатки пальцев.', 'Я люблю быть один и в жару отдыхаю в тени.', 'Я умею плавать! Многие тигры любят освежиться в воде.', 'Хотите увидеть, как я хожу? Приходите утром до 10 — тогда я самый активный.'],
      ar: ['غررر! أنا نمر. لا يوجد نمر في العالم يملك خطوطًا مثل خطوطي — مثل بصمات أصابعك.', 'أحب أن أكون وحدي، وأرتاح في الظل عندما يكون الجو حارًا.', 'أستطيع السباحة أيضًا! كثير من النمور تحب الماء لتبرد.', 'تريد أن تراني أتجول؟ تعال صباحًا قبل العاشرة — حينها أكون في أنشط حالاتي.']
    },
    lemur: {
      zh: ['嗨！我是环尾狐猴。在野外，狐猴只生活在马达加斯加岛上。', '我黑白相间的尾巴比身体还长。我会把尾巴高高竖起，让伙伴们看到我。', '早上我喜欢张开双臂晒太阳，看起来像在打坐。', '我们成群生活，一直在互相聊天。仔细听听看！'],
      ru: ['Привет! Я кольцехвостый лемур. В дикой природе лемуры живут только на Мадагаскаре.', 'Мой чёрно-белый хвост длиннее тела. Я держу его высоко, чтобы стая меня видела.', 'По утрам я загораю, раскинув руки, — будто медитирую.', 'Мы живём группами и всё время переговариваемся. Прислушайтесь!'],
      ar: ['أهلًا! أنا ليمور حلقي الذيل. في البرية يعيش الليمور فقط في جزيرة مدغشقر.', 'ذيلي الأبيض والأسود أطول من جسمي، وأرفعه عاليًا ليراني أصدقائي.', 'في الصباح أجلس فاتحًا ذراعيّ لأتشمس، وكأنني أتأمل.', 'نعيش في مجموعات ونتحدث مع بعضنا طوال الوقت. استمع جيدًا!']
    },
    africa: {
      zh: ['从高处向你问好！我是长颈鹿，世界上最高的动物。', '我的脖子很长，但只有7块骨头——和你的一样多，只是长得多。', '我又长又黑的舌头可以卷住高处树枝上的叶子。', '我每天只睡几个小时，有时还会站着打盹。'],
      ru: ['Привет сверху! Я жираф — самое высокое животное в мире.', 'Шея у меня очень длинная, но в ней всего 7 позвонков — столько же, сколько у тебя.', 'Длинным тёмным языком я обхватываю листья на высоких ветках.', 'Я сплю всего несколько часов в день, а иногда дремлю стоя.'],
      ar: ['مرحبًا من الأعلى! أنا زرافة، أطول حيوان في العالم.', 'رقبتي طويلة جدًا لكن فيها 7 عظام فقط — مثل رقبتك تمامًا لكنها أطول.', 'لساني الطويل الداكن يلتف حول الأوراق على الأغصان العالية.', 'أنام بضع ساعات فقط في اليوم، وأحيانًا أغفو وأنا واقفة.']
    }
  };
  _trS = (() => { Object.keys(this.STORY_TR).forEach(k => { if (this.STORIES[k]) Object.assign(this.STORIES[k], this.STORY_TR[k]); }); return true; })();

  THEME_ZONES = [
    { id: 'africa', icon: '🦒', bg: 'linear-gradient(160deg,#FFB627 0%,#F26B1D 60%,#B8380F 100%)', badge: { th: '🌅 ทุ่งสะวันนา', en: '🌅 Savanna', zh: '🌅 稀树草原', ru: '🌅 Саванна', ar: '🌅 السافانا' }, emojis: '🦒🦓🦏', animals: ['africa'], story: 'africa', n: { th: 'โซนแอฟริกา', en: 'Africa Zone', zh: '非洲区', ru: 'Зона Африки', ar: 'منطقة أفريقيا' }, sub: { th: 'ทุ่งสะวันนาของยีราฟ ม้าลาย และแรดขาว', en: 'Savanna home of giraffes, zebras and white rhinos', zh: '长颈鹿、斑马和白犀牛的稀树草原', ru: 'Саванна жирафов, зебр и белых носорогов', ar: 'سافانا الزرافات والحمير الوحشية ووحيد القرن الأبيض' } },
    { id: 'madagascar', icon: '🐒', bg: 'linear-gradient(135deg,#8E6BD8,#5A3FA0)', emojis: '🐒🌴🦎', animals: ['lemur'], story: 'lemur', n: { th: 'โซนมาดากัสการ์', en: 'Madagascar Zone', zh: '马达加斯加区', ru: 'Зона Мадагаскара', ar: 'منطقة مدغشقر' }, sub: { th: 'เกาะของลีเมอร์หางวงแหวน สัตว์ที่มีเฉพาะบนเกาะมาดากัสการ์', en: 'Island of ring-tailed lemurs, found only on Madagascar', zh: '环尾狐猴之岛，它们只生活在马达加斯加', ru: 'Остров кольцехвостых лемуров — они живут только на Мадагаскаре', ar: 'جزيرة الليمور حلقي الذيل الموجود فقط في مدغشقر' } },
    { id: 'hippo', icon: '🦛', bg: 'linear-gradient(135deg,#3FB2E8,#1C6FA8)', emojis: '🦛💦🌿', animals: ['moodeng', 'hippo'], story: 'moodeng', n: { th: 'บ้านหมูเด้ง', en: 'Moo Deng\u2019s Home', zh: '摸摸豆之家', ru: 'Дом Му Денг', ar: 'بيت مو دينغ' }, sub: { th: 'ฮิปโปแคระและฮิปโปโปเตมัส แช่น้ำกันทั้งวัน', en: 'Pygmy hippos and hippos, soaking all day', zh: '倭河马与河马整天泡在水里', ru: 'Карликовые и обычные бегемоты весь день в воде', ar: 'أفراس النهر القزمة والعادية تنقع طوال اليوم' } },
    { id: 'birds', icon: '🦜', bg: 'linear-gradient(135deg,#29A9E0,#0FA24C)', emojis: '🦜🦩🕊️', animals: ['aviary', 'stork'], story: 'penguin', n: { th: 'โลกของนก', en: 'Bird World', zh: '鸟类世界', ru: 'Мир птиц', ar: 'عالم الطيور' }, sub: { th: 'กรงนกใหญ่ที่เดินเข้าไปชมนกได้ใกล้ ๆ', en: 'A big walk-through aviary', zh: '可以走进去近距离看鸟的大鸟笼', ru: 'Большой вольер, по которому можно гулять', ar: 'قفص طيور كبير يمكن التجول داخله' } },
    { id: 'elephant', icon: '🐘', bg: 'linear-gradient(135deg,#A08B66,#5E5039)', emojis: '🐘💧🌾', animals: ['elephant'], story: 'elephant', n: { th: 'ลานช้าง', en: 'Elephant Grounds', zh: '大象园', ru: 'Слоновья поляна', ar: 'ساحة الفيلة' }, sub: { th: 'ช้างเอเชียและรอบช้างว่ายน้ำ', en: 'Asian elephants and the Elephant Swim', zh: '亚洲象与大象戏水', ru: 'Азиатские слоны и их купание', ar: 'الفيلة الآسيوية وعرض السباحة' } },
    { id: 'australia', icon: '🦘', bg: 'linear-gradient(135deg,#F07A3E,#B8441A)', emojis: '🦘🌵☀️', animals: ['australia'], story: null, n: { th: 'โซนออสเตรเลีย', en: 'Australia Zone', zh: '澳洲区', ru: 'Зона Австралии', ar: 'منطقة أستراليا' }, sub: { th: 'จิงโจ้และวอลลาบีกระโดดโลดเต้น', en: 'Kangaroos and wallabies on the hop', zh: '袋鼠和沙袋鼠蹦蹦跳跳', ru: 'Кенгуру и валлаби прыгают вокруг', ar: 'الكنغر والولب يقفزان هنا وهناك' } },
    { id: 'night', icon: '🌙', night: true, bg: 'linear-gradient(160deg,#120A35 0%,#2B1A6B 55%,#4B2A8F 100%)', emojis: '🌙🦉🦁', animals: ['orangutan', 'tiger'], story: 'tiger', badge: { th: '🎟️ เปิด ศ.–ส.–อา. วันละ 1 รอบ', en: '🎟️ Fri–Sun · one round per night', zh: '🎟️ 周五至周日 · 每晚一场', ru: '🎟️ Пт–Вс · один заезд за вечер', ar: '🎟️ الجمعة–الأحد · جولة واحدة' }, n: { th: 'Khao Kheow Night Safari', en: 'Khao Kheow Night Safari', zh: '考翠夜间动物园', ru: 'Ночное сафари Кхао Кхео', ar: 'سفاري خاو خيو الليلي' }, sub: { th: 'นั่งรถชมสัตว์กลางคืน ฟังเสียงป่ายามค่ำ เห็นสัตว์ที่ตื่นตอนกลางคืน', en: 'Ride through the zoo after dark and meet the animals that wake at night', zh: '夜色中乘车游园，看看夜晚才醒来的动物', ru: 'Поездка по ночному зоопарку к животным, которые просыпаются ночью', ar: 'جولة ليلية لرؤية الحيوانات التي تستيقظ ليلًا' } },
    { id: 'tiger', icon: '🐅', bg: 'linear-gradient(135deg,#EE1C79,#A80F52)', emojis: '🐅🌳🍃', animals: ['tiger'], story: 'tiger', n: { th: 'หุบเสือป่า', en: 'Tiger Valley', zh: '虎谷', ru: 'Долина тигров', ar: 'وادي النمور' }, sub: { th: 'ป่าเขียวของเสือ มาช่วงเช้าจะเห็นเดินไปมา', en: 'Forest valley of tigers, most active in the morning', zh: '老虎的森林山谷，清晨最活跃', ru: 'Лесная долина тигров, активнее всего утром', ar: 'وادي غابة النمور، أنشط ما تكون صباحًا' } }
  ].map(z => { const g = (this.GEO.themeZones || {})[z.id] || {}; return Object.assign(z, { c: this.geoLL('themeZones', z.id) || (Array.isArray(g.c) ? g.c.slice() : null), r: Number(g.r) || 100 }); });

  SERVICES = (() => {
    const wcInfo = { th: 'ห้องน้ำสะอาด มีอ่างล้างมือ', en: 'Clean toilets with hand-washing', zh: '干净的洗手间，可洗手' };
    const feedInfo = { th: 'ใช้คูปองลด 20 บาทได้', en: 'Accepts the 20 THB feed coupon', zh: '可用20泰铢饲料券' };
    const list = [
      { id: 'wc1', type: 'toilet', icon: '🚻', n: { th: 'ห้องน้ำ · ศูนย์อาหาร', en: 'Toilets · Food court', zh: '洗手间 · 美食广场' }, info: { th: 'มีห้องน้ำผู้พิการและห้องให้นมลูก', en: 'Accessible toilet and baby-care room', zh: '设无障碍洗手间和母婴室' } },
      { id: 'wc2', type: 'toilet', icon: '🚻', n: { th: 'ห้องน้ำ · โซนฮิปโป', en: 'Toilets · Hippo area', zh: '洗手间 · 河马区' }, info: { th: 'มีห้องน้ำผู้พิการ', en: 'Accessible toilet', zh: '设无障碍洗手间' } },
      { id: 'wc3', type: 'toilet', icon: '🚻', n: { th: 'ห้องน้ำ · กรงนกใหญ่', en: 'Toilets · Aviary', zh: '洗手间 · 大鸟笼' }, info: wcInfo },
      { id: 'wc4', type: 'toilet', icon: '🚻', n: { th: 'ห้องน้ำ · ลานช้าง', en: 'Toilets · Elephant grounds', zh: '洗手间 · 大象园' }, info: wcInfo },
      { id: 'wc5', type: 'toilet', icon: '🚻', n: { th: 'ห้องน้ำ · Flying Parade', en: 'Toilets · Flying Parade', zh: '洗手间 · 飞行表演场' }, info: wcInfo },
      { id: 'wc6', type: 'toilet', icon: '🚻', n: { th: 'ห้องน้ำ · หุบเสือป่า', en: 'Toilets · Tiger Valley', zh: '洗手间 · 虎谷' }, info: wcInfo },
      { id: 'sh1', type: 'shop', icon: '🛍️', n: { th: 'ร้านของที่ระลึก ZOODIO', en: 'ZOODIO souvenir shop', zh: 'ZOODIO 纪念品店' }, info: { th: 'ตุ๊กตาหมูเด้งและของที่ระลึก', en: 'Moo Deng plushies and souvenirs', zh: '摸摸豆玩偶和纪念品' } },
      { id: 'sh2', type: 'shop', icon: '🥕', n: { th: 'ซุ้มอาหารสัตว์ · โซน 1', en: 'Animal feed stall · Zone 1', zh: '动物饲料点 · 1区' }, info: feedInfo },
      { id: 'sh3', type: 'shop', icon: '🍦', n: { th: 'ร้านกาแฟ · ไอศกรีม', en: 'Café & ice cream', zh: '咖啡与冰淇淋' }, info: { th: 'มีน้ำดื่มและของว่าง', en: 'Drinks and snacks', zh: '饮料和小吃' } },
      { id: 'sh4', type: 'shop', icon: '🥕', n: { th: 'ซุ้มอาหารสัตว์ · โซน 2', en: 'Animal feed stall · Zone 2', zh: '动物饲料点 · 2区' }, info: feedInfo }
    ];
    list.forEach(s => { s.ll = this.geoLL('services', s.id); });
    this.TRAM.forEach(t => list.push({ id: 'stop_' + t.id, type: 'tram', icon: '🚏', ll: t.ll, n: { th: 'ป้ายรถราง · ' + t.n.th, en: 'Tram stop · ' + t.n.en, zh: '游览车站 · ' + t.n.zh }, info: { th: 'รถรางออกทุก ๆ ประมาณ 15 นาที', en: 'Trams about every 15 minutes', zh: '约每15分钟一班' } }));
    return list;
  })();

  MORE_LANGS = [['ja', '日本語', 'Japanese', 'ja-JP'], ['ko', '한국어', 'Korean', 'ko-KR'], ['vi', 'Tiếng Việt', 'Vietnamese', 'vi-VN'], ['lo', 'ລາວ', 'Lao', 'lo-LA'], ['km', 'ខ្មែរ', 'Khmer', 'km-KH'], ['my', 'မြန်မာ', 'Burmese', 'my-MM'], ['ms', 'Melayu', 'Malay', 'ms-MY'], ['id', 'Indonesia', 'Indonesian', 'id-ID'], ['hi', 'हिन्दी', 'Hindi', 'hi-IN'], ['fr', 'Français', 'French', 'fr-FR'], ['de', 'Deutsch', 'German', 'de-DE'], ['es', 'Español', 'Spanish', 'es-ES'], ['it', 'Italiano', 'Italian', 'it-IT'], ['pt', 'Português', 'Portuguese', 'pt-PT'], ['tr', 'Türkçe', 'Turkish', 'tr-TR'], ['he', 'עברית', 'Hebrew', 'he-IL']];
  ALIAS = { moodeng: ['หมูเด้ง', 'moo deng', 'moodeng', '摸摸豆', 'му денг', 'مو دينغ'], tiger: ['เสือ', 'tiger', '老虎', '虎', 'тигр', 'نمر'], africa: ['ยีราฟ', 'giraffe', '长颈鹿', 'แอฟริกา', 'africa', 'жираф', 'زراف'], lemur: ['ลีเมอร์', 'lemur', '狐猴', 'лемур', 'ليمور'], hippo: ['ฮิปโป', 'hippo', '河马', 'бегемот', 'فرس النهر'], penguin: ['เพนกวิน', 'penguin', '企鹅', 'пингвин', 'بطريق'], elephant: ['ช้าง', 'elephant', '大象', 'слон', 'فيل'], aviary: ['นก', 'bird', '鸟', 'птиц', 'طيور'], australia: ['จิงโจ้', 'kangaroo', '袋鼠', 'кенгуру', 'كنغر'], orangutan: ['อุรังอุตัง', 'orangutan', '猩猩', 'орангутан'], food: ['ข้าว', 'อาหาร', 'food', 'eat', '吃饭', 'еда', 'طعام'] };
  xmeta = {};

  ai() {
    try { if (window.claude && window.claude.complete) return window.claude; } catch (e) {}
    try { if (window.parent && window.parent !== window && window.parent.claude && window.parent.claude.complete) return window.parent.claude; } catch (e) {}
    try { if (window.top && window.top !== window && window.top.claude && window.top.claude.complete) return window.top.claude; } catch (e) {}
    return null;
  }
  builtinLang(v) {
    const s = (v || '').trim().toLowerCase();
    const m = { th: ['th', 'thai', 'ไทย', 'ภาษาไทย'], en: ['en', 'english', 'eng', 'อังกฤษ', 'ภาษาอังกฤษ', '英语', '英文'], zh: ['zh', 'chinese', 'mandarin', 'จีน', 'ภาษาจีน', '中文', '汉语', '简体中文'], ru: ['ru', 'russian', 'รัสเซีย', 'ภาษารัสเซีย', 'русский'], ar: ['ar', 'arabic', 'อาหรับ', 'ภาษาอาหรับ', 'العربية', 'عربي'] };
    return Object.keys(m).find(k => m[k].indexOf(s) >= 0) || null;
  }
  isEmbed() { return /embed/.test(location.search) || !!window.__ZOODIO_EMBED; }
  getPlace(id) { return this.PLACES.find(p => p.id === id) || this.SERVICES.find(s => s.id === id); }
  isRtl() { const l = this.state.lang; if (l === 'ar') return true; const m = this.xmeta[l]; return !!(m && /arab|hebrew|urdu|persian|farsi|pashto|yiddish|עברית|اردو|فارسی/i.test(m.english + ' ' + m.label)); }
  langShort() { const l = this.state.lang; return { th: 'ไทย', en: 'EN', zh: '中文', ru: 'RU', ar: 'عربي' }[l] || (this.xmeta[l] ? this.xmeta[l].label : l); }
  langEnglish() { const l = this.state.lang; return { th: 'Thai', en: 'English', zh: 'Simplified Chinese', ru: 'Russian', ar: 'Arabic' }[l] || (this.xmeta[l] ? this.xmeta[l].english : 'English'); }
  bcp() { const l = this.state.lang; return { th: 'th-TH', en: 'en-US', zh: 'zh-CN', ru: 'ru-RU', ar: 'ar-SA' }[l] || (this.xmeta[l] && this.xmeta[l].bcp) || 'en-US'; }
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
  confetti(z) {
    const cols = z.night ? ['#FFE36E', '#B9A3FF', '#7FD6FF', '#fff'] : ['#F7A81B', '#EE1C79', '#0FA24C', '#29A9E0', '#FFE36E'];
    const ems = z.night ? ['🌙', '⭐', '🦉', '✨'] : z.emojis ? Array.from(z.emojis.matchAll(/\p{Extended_Pictographic}/gu)).map(m => m[0]) : [];
    return Array.from({ length: 26 }, (_, i) => {
      const isE = i % 4 === 0 && ems.length;
      return { left: ((i * 41 + 7) % 98) + '%', w: isE ? 'auto' : (6 + (i % 3) * 3) + 'px', h: isE ? 'auto' : (10 + (i % 4) * 3) + 'px', color: isE ? 'transparent' : cols[i % cols.length], e: isE ? ems[i % ems.length] : '', dur: (1.6 + (i % 5) * 0.35) + 's', delay: ((i % 9) * 0.08) + 's' };
    });
  }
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

  L10(o) { if (!o) return ''; const l = this.state.lang; if (o[l]) return o[l]; if (l.indexOf('x:') === 0) { const m = this.state.xl[l]; return (m && o.en && m[o.en]) || o.en || o.th || ''; } const x = this.TRX[l] && o.en && this.TRX[l][o.en]; return x || o.en || o.th || ''; }
  F(key, v) { const o = this.TPL[key], l = this.state.lang; let s = o[l] || (l.indexOf('x:') === 0 && this.state.xl[l] && this.state.xl[l][o.en]) || o.en; Object.keys(v || {}).forEach(k => { s = s.split('{' + k + '}').join(v[k]); }); return s; }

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

  go = s => () => { this.setState({ screen: s, sel: null, prevScreen: this.state.screen, scanOn: false }); this.announce(s); };
  setLang = l => () => this.setState({ lang: l });
  toast(icon, title, body) {
    this.setState({ toast: { icon, title, body } });
    if (this.state.voice) this.speak(title + '. ' + (body || ''));
    if (this.state.deaf) this.flash(title);
    clearTimeout(this.tt); this.tt = setTimeout(() => this.setState({ toast: null }), 4200);
  }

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

  startRoute = r => () => {
    this.setState({ screen: 'map', sel: r.stops[0] });
    this.toast('🧭', this.L10(r.n), this.L10({ th: 'ปักหมุดจุดแรกให้แล้วบนแผนที่', en: 'First stop pinned on the map', zh: '已在地图标出第一站' }));
  };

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
}
