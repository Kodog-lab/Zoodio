  // ===== ระบบ: ข้อมูลสวนสัตว์ — จุดต่าง ๆ รอบโชว์ คูปอง โปรแกรมเที่ยว รถราง เรื่องเล่า โซนธีม ห้องน้ำ/ร้าน (พิกัดมาจาก assets/app/zoo-geo.js) =====
  // ไฟล์นี้เป็นส่วนหนึ่งของ class Component — รวมเป็นไฟล์เดียวด้วย scripts/build.mjs (ดู src/app/component.js)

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

  ALIAS = { moodeng: ['หมูเด้ง', 'moo deng', 'moodeng', '摸摸豆', 'му денг', 'مو دينغ'], tiger: ['เสือ', 'tiger', '老虎', '虎', 'тигр', 'نمر'], africa: ['ยีราฟ', 'giraffe', '长颈鹿', 'แอฟริกา', 'africa', 'жираф', 'زراف'], lemur: ['ลีเมอร์', 'lemur', '狐猴', 'лемур', 'ليمور'], hippo: ['ฮิปโป', 'hippo', '河马', 'бегемот', 'فرس النهر'], penguin: ['เพนกวิน', 'penguin', '企鹅', 'пингвин', 'بطريق'], elephant: ['ช้าง', 'elephant', '大象', 'слон', 'فيل'], aviary: ['นก', 'bird', '鸟', 'птиц', 'طيور'], australia: ['จิงโจ้', 'kangaroo', '袋鼠', 'кенгуру', 'كنغر'], orangutan: ['อุรังอุตัง', 'orangutan', '猩猩', 'орангутан'], food: ['ข้าว', 'อาหาร', 'food', 'eat', '吃饭', 'еда', 'طعام'] };

  getPlace(id) { return this.PLACES.find(p => p.id === id) || this.SERVICES.find(s => s.id === id); }
