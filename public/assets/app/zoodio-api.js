// ตัวเชื่อมหน้าเว็บกับ API ของ ZOODIO (netlify/functions/api.mjs)
// - เก็บ session token ไว้ใน localStorage ("zoodio.session")
// - ถ้าเปิดไฟล์ตรง ๆ / ไม่มี backend → probe() คืน null แล้วแอปใช้โหมดเดโมเหมือนเดิม
// - โหลดไลบรารี QR (สร้าง/อ่าน) เฉพาะตอนต้องใช้
(function () {
  var KEY = 'zoodio.session';
  var QR_LIB = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
  var JSQR_LIB = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';

  function getToken() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function setToken(t) { try { if (t) localStorage.setItem(KEY, t); else localStorage.removeItem(KEY); } catch (e) {} }

  function fail(code, status, data) { var e = new Error(code); e.code = code; e.status = status || 0; e.data = data || {}; return e; }

  // opts.token: ใช้ token อื่นแทน session สมาชิก (หน้าพนักงาน)
  async function call(method, path, body, opts) {
    var headers = { accept: 'application/json' };
    var t = opts && opts.token != null ? opts.token : getToken();
    if (t) headers.authorization = 'Bearer ' + t;
    if (body !== undefined) headers['content-type'] = 'application/json';
    var res;
    try {
      res = await fetch(path, { method: method, headers: headers, body: body !== undefined ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
    } catch (e) { throw fail('offline'); }
    var ct = res.headers.get('content-type') || '';
    var data = ct.indexOf('json') >= 0 ? await res.json().catch(function () { return {}; }) : null;
    if (!data) throw fail('no_api', res.status);
    if (!res.ok) throw fail(data.error || 'http_' + res.status, res.status, data);
    return data;
  }

  async function probe() {
    try { var d = await call('GET', '/api/live'); return d && typeof d.now === 'number' ? d : null; } catch (e) { return null; }
  }

  var loading = {};
  function loadScript(src) {
    if (loading[src]) return loading[src];
    loading[src] = new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = function () { ok(); };
      s.onerror = function () { delete loading[src]; no(fail('lib_load')); };
      document.head.appendChild(s);
    });
    return loading[src];
  }

  // วาด QR จริงลง canvas (ต้องโหลด qrcode-generator ก่อน) — คืน false ถ้ายังไม่มีไลบรารี
  function drawQr(canvas, text, color) {
    if (!canvas || !text || !window.qrcode) return false;
    var q = window.qrcode(0, 'M');
    q.addData(text); q.make();
    var n = q.getModuleCount(), quiet = 2, size = canvas.width, cell = size / (n + quiet * 2);
    var x = canvas.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, size, canvas.height);
    x.fillStyle = color || '#24382C';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      if (q.isDark(r, c)) x.fillRect(Math.floor((c + quiet) * cell), Math.floor((r + quiet) * cell), Math.ceil(cell), Math.ceil(cell));
    }
    canvas.setAttribute('data-qr', text);
    return true;
  }
  function loadQr() { return window.qrcode ? Promise.resolve() : loadScript(QR_LIB); }

  // เปิดกล้องหลังแล้วอ่าน QR — ใช้ BarcodeDetector ถ้ามี ไม่งั้นใช้ jsQR
  // คืนฟังก์ชัน stop()
  function startScanner(video, onCode, onError) {
    var stopped = false, stream = null, timer = null, detector = null;
    var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true });
    function stop() {
      stopped = true; clearTimeout(timer);
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      if (video) { try { video.pause(); } catch (e) {} video.srcObject = null; }
    }
    async function tick() {
      if (stopped) return;
      try {
        if (video.readyState >= 2 && video.videoWidth) {
          var text = null;
          if (detector) {
            var codes = await detector.detect(video);
            if (codes && codes.length) text = codes[0].rawValue;
          } else if (window.jsQR) {
            var w = Math.min(640, video.videoWidth), h = Math.round(video.videoHeight * w / video.videoWidth);
            canvas.width = w; canvas.height = h;
            ctx.drawImage(video, 0, 0, w, h);
            var img = ctx.getImageData(0, 0, w, h);
            var r = window.jsQR(img.data, w, h, { inversionAttempts: 'dontInvert' });
            if (r) text = r.data;
          }
          if (text && !stopped) { stop(); onCode(text); return; }
        }
      } catch (e) { /* เฟรมเสีย ลองเฟรมถัดไป */ }
      timer = setTimeout(tick, 250);
    }
    (async function () {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw fail('no_camera');
        if ('BarcodeDetector' in window) {
          try {
            var f = await window.BarcodeDetector.getSupportedFormats();
            if (f.indexOf('qr_code') >= 0) detector = new window.BarcodeDetector({ formats: ['qr_code'] });
          } catch (e) {}
        }
        if (!detector) await loadScript(JSQR_LIB);
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        if (stopped) return stop();
        video.srcObject = stream;
        video.setAttribute('playsinline', '');
        video.muted = true;
        await video.play();
        tick();
      } catch (e) {
        stop();
        onError(e && e.name === 'NotAllowedError' ? fail('camera_denied') : e && e.code ? e : fail('no_camera'));
      }
    })();
    return stop;
  }

  window.ZoodioApi = {
    getToken: getToken, setToken: setToken, call: call, probe: probe,
    loadQr: loadQr, drawQr: drawQr, startScanner: startScanner, loadScript: loadScript,
  };
})();
