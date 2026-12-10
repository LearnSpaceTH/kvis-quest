(function () {
  'use strict';

  var SESSION_KEY = 'kvis_quest_v4';
  var MAX_SESSION_BYTES = 50000;
  var MAX_SESSION_CHARS = 50000;
  var MAX_ATTEMPT_KEYS = 200;
  var MAX_BOOKMARKS = 100;

  var ALIAS_LIST = [
    { a: 'นักวิจัยรุ่นเยาว์', v: '🧑‍🔬' },
    { a: 'นักคิดสายวิทย์', v: '🔬' },
    { a: 'นักสำรวจตัวเลข', v: '📐' },
    { a: 'นักล่าคำตอบ', v: '💡' }
  ];

  var APP = {
    page: 'hub',
    alias: ALIAS_LIST[0].a,
    avatar: ALIAS_LIST[0].v,
    subj: 'all',
    qIdx: 0,
    picked: null,
    shown: false,
    rIdx: 0,
    rPicked: null,
    rShown: false,
    attempts: Object.create(null),
    bookmarks: [],
    mockList: null,
    mockIdx: 0,
    mockAns: Object.create(null),
    mockSec: 0,
    mockDone: false,
    mockScore: 0,
    mockTimer: null,
    storageNotice: ''
  };

  var SUBJ_INFO = {
    math: { name: 'คณิตศาสตร์', icon: '📐', desc: 'พีชคณิต เรขาคณิตพื้นที่ การนับ และตรรกะ' },
    physics: { name: 'ฟิสิกส์', icon: '⚛️', desc: 'แรงและการเคลื่อนที่ พลังงาน และไฟฟ้า' },
    chemistry: { name: 'เคมี', icon: '🧪', desc: 'ปริมาณสารสัมพันธ์ โครงสร้างอะตอม และสารละลาย' },
    biology: { name: 'ชีววิทยา', icon: '🧬', desc: 'เซลล์และการลำเลียงสาร พันธุศาสตร์ และสรีรวิทยา' },
    earth: { name: 'โลกและดาราศาสตร์', icon: '🪐', desc: 'ธรณีแปรสัณฐาน ฤดูกาล และบรรยากาศ' }
  };

  var BANK = [
    { id: 'q1', s: 'math', t: 'พีชคณิต', q: 'ถ้า x + 1/x = 4 แล้ว x³ + 1/x³ เท่ากับเท่าใด', c: ['48', '52', '60', '64'], a: 1, exp: '(x + 1/x)³ = x³ + 3(x + 1/x) + 1/x³ → 64 = x³ + 12 + 1/x³ → ได้ 52' },
    { id: 'q2', s: 'math', t: 'เรขาคณิต', q: 'สามเหลี่ยม ABC พื้นที่ 60 ตร.หน่วย จุด D บน BC โดย BD:DC = 2:3 และ E เป็นจุดกึ่งกลาง AD พื้นที่สามเหลี่ยม BDE เท่ากับเท่าใด', c: ['10 ตร.หน่วย', '12 ตร.หน่วย', '15 ตร.หน่วย', '18 ตร.หน่วย'], a: 1, exp: 'พื้นที่ ABD = (2/5) × 60 = 24 และ E แบ่งครึ่ง AD จึงได้พื้นที่ BDE = 12 ตร.หน่วย' },
    { id: 'q3', s: 'physics', t: 'กฎนิวตัน', q: 'กล่อง 4 kg และ 6 kg วางชิดกันบนพื้นลื่น ผลักกล่อง 4 kg ด้วยแรง 50 N แรงระหว่างกล่องทั้งสองเป็นเท่าใด', c: ['20 N', '25 N', '30 N', '50 N'], a: 2, exp: 'ความเร่ง a = 50 / (4+6) = 5 m/s² แรงผลักกล่อง 6 kg คือ 6 × 5 = 30 N' },
    { id: 'q4', s: 'physics', t: 'ไฟฟ้า', q: 'ลวดต้านทาน 12 Ω รีดให้ยาวเป็น 2 เท่าโดยปริมาตรคงที่ ความต้านทานใหม่เป็นเท่าใด', c: ['6 Ω', '24 Ω', '36 Ω', '48 Ω'], a: 3, exp: 'ความยาวเพิ่ม 2 เท่า พื้นที่หน้าตัดลดลงครึ่งหนึ่ง ความต้านทานจึงเป็น 4 × 12 = 48 Ω' },
    { id: 'q5', s: 'chemistry', t: 'ปริมาณสารสัมพันธ์', q: 'เผา CH₄ 32 g กับ O₂ 96 g สมบูรณ์ จะเกิด CO₂ กี่กรัม (C=12, H=1, O=16)', c: ['44 g', '66 g', '88 g', '132 g'], a: 1, exp: 'CH₄ = 2 mol, O₂ = 3 mol (สารกำหนดปริมาณ) เกิด CO₂ = 1.5 mol × 44 = 66 g' },
    { id: 'q6', s: 'chemistry', t: 'โครงสร้างอะตอม', q: 'ไอออน X²⁺ มีอิเล็กตรอน 2, 8, 8 และนิวตรอน 20 ตัว เลขมวลของอะตอม X คือเท่าใด', c: ['38', '40', '42', '44'], a: 1, exp: 'อะตอม X มีโปรตอน 18 + 2 = 20 รวมนิวตรอน 20 ได้เลขมวล 40' },
    { id: 'q7', s: 'biology', t: 'เซลล์และการลำเลียง', q: 'หากยับยั้งการสร้าง ATP ในรากพืช กระบวนการใดกระทบโดยตรงที่สุด', c: ['การแพร่ O₂', 'การออสโมซิสของน้ำ', 'Active Transport แร่ธาตุ', 'การซึมผ่านผนังเซลล์'], a: 2, exp: 'Active Transport ต้องใช้พลังงาน ATP ในการลำเลียงสารต้านความเข้มข้น' },
    { id: 'q8', s: 'biology', t: 'พันธุศาสตร์', q: 'ผสม GgRr กับ Ggrr (G=ฝักเขียวเด่น, R=เมล็ดกลมเด่น) โอกาสได้ฝักเขียวเมล็ดขรุขระเป็นเท่าใด', c: ['1/8', '3/8', '1/2', '3/4'], a: 1, exp: 'โอกาสได้ G_ เท่ากับ 3/4 และ rr เท่ากับ 1/2 คูณกันได้ 3/8' },
    { id: 'q9', s: 'earth', t: 'ธรณีแปรสัณฐาน', q: 'เทือกเขาหิมาลัยเกิดจากการเคลื่อนที่ของแผ่นธรณีแบบใดเป็นหลัก', c: ['มหาสมุทรมุดทวีป', 'ทวีปชนทวีป', 'แยกออกจากกัน', 'ไถลผ่านกัน'], a: 1, exp: 'แผ่นทวีปชนกันมีความหนาแน่นใกล้เคียงกัน จึงยกตัวเป็นเทือกเขาสูง' },
    { id: 'q10', s: 'earth', t: 'ดาราศาสตร์', q: 'สาเหตุหลักที่ทำให้เกิดฤดูกาลบนโลกคือข้อใด', c: ['ระยะห่างจากดวงอาทิตย์', 'แกนโลกเอียงประมาณ 23.5°', 'ความเร็วหมุนรอบตัวเอง', 'แรงดึงดูดดวงจันทร์'], a: 1, exp: 'แกนโลกเอียง 23.5° ทำให้มุมตกกระทบของแสงอาทิตย์เปลี่ยนไปตลอดรอบปี' }
  ];

  var LABS = [
    {
      title: 'กรณีศึกษา 1: ความเข้มแสงกับการสังเคราะห์ด้วยแสง',
      ctx: 'วางสาหร่ายหางกระรอกในสารละลายโซเดียมไบคาร์บอเนต 0.5% อุณหภูมิคงที่ แล้วเปลี่ยนความเข้มแสงและนับฟองแก๊สต่อนาที',
      ind: 'ความเข้มแสง',
      dep: 'จำนวนฟองแก๊สต่อนาที',
      ctrl: 'ชนิดสาหร่าย ความเข้มข้นสารละลาย และอุณหภูมิ',
      vals: [1, 8, 22, 34, 35],
      lbls: ['มืด', 'น้อย', 'กลาง', 'สูง', 'อิ่มตัว'],
      q: 'ข้อสรุปใดถูกต้องที่สุดจากผลการทดลองนี้',
      c: ['อัตราเพิ่มตามแสงจนถึงจุดอิ่มตัว', 'ฟองแก๊สคือไนโตรเจนล้วน', 'เพิ่มแสงเท่าไรฟองแก๊สก็ไม่ตัน', 'อุณหภูมิไม่มีผลต่อพืช'],
      a: 0,
      exp: 'เมื่อถึงจุดอิ่มตัวแสง อัตราการสังเคราะห์ด้วยแสงจะเริ่มคงที่แม้เพิ่มความเข้มแสง'
    },
    {
      title: 'กรณีศึกษา 2: ค่า pH กับการทำงานของเอนไซม์คาตาเลส',
      ctx: 'เติมเอนไซม์คาตาเลสลงใน H₂O₂ ที่ระดับ pH ต่าง ๆ แล้ววัดปริมาตรแก๊สที่เกิดขึ้นใน 1 นาที',
      ind: 'ค่า pH ของระบบ',
      dep: 'ปริมาตรแก๊สใน 1 นาที (cm³)',
      ctrl: 'ความเข้มข้น H₂O₂ ปริมาณเอนไซม์ และอุณหภูมิ',
      vals: [4, 16, 38, 14, 2],
      lbls: ['pH 3', 'pH 5', 'pH 7', 'pH 9', 'pH 11'],
      q: 'เหตุใดที่ pH 3 และ pH 11 จึงเกิดแก๊สน้อยกว่า pH 7',
      c: ['โครงสร้างเอนไซม์เสียสภาพในกรด/เบสจัด', 'H₂O₂ กลายเป็นน้ำแข็ง', 'เอนไซม์ชอบกรดแก่ที่สุด', 'แก๊สละลายหมดในกรด'],
      a: 0,
      exp: 'เอนไซม์มีช่วง pH ที่เหมาะสม หากกรดหรือเบสจัดเกินไปโครงสร้างบริเวณเร่งจะเปลี่ยน'
    }
  ];

  var VALID_ITEM_IDS = Object.create(null);
  for (var bi = 0; bi < BANK.length; bi++) {
    VALID_ITEM_IDS[BANK[bi].id] = true;
  }
  for (var li = 0; li < LABS.length; li++) {
    VALID_ITEM_IDS['lab_' + li] = true;
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      var ks = Object.keys(attrs);
      for (var i = 0; i < ks.length; i++) {
        var k = ks[i];
        var v = attrs[k];
        if (v === null || v === undefined) continue;
        if (k === 'className') node.className = v;
        else if (k === 'text') node.textContent = String(v);
        else if (k === 'onClick' && typeof v === 'function') node.addEventListener('click', v);
        else if (k === 'style' && typeof v === 'object') {
          var sk = Object.keys(v);
          for (var j = 0; j < sk.length; j++) node.style[sk[j]] = v[sk[j]];
        } else {
          node.setAttribute(k, String(v));
        }
      }
    }
    if (children !== undefined && children !== null) {
      var arr = Array.isArray(children) ? children : [children];
      for (var c = 0; c < arr.length; c++) {
        var child = arr[c];
        if (child === null || child === undefined || child === false) continue;
        if (typeof child === 'string' || typeof child === 'number') {
          node.appendChild(document.createTextNode(String(child)));
        } else {
          node.appendChild(child);
        }
      }
    }
    return node;
  }

  function getUtf8ByteLength(str) {
    if (typeof str !== 'string') return 0;
    if (typeof TextEncoder === 'function') {
      return new TextEncoder().encode(str).length;
    }
    return str.length * 3;
  }

  function isForbiddenKey(key) {
    return key === '__proto__' || key === 'constructor' || key === 'prototype';
  }

  function isPlainObject(val) {
    if (val === null || typeof val !== 'object' || Array.isArray(val)) return false;
    var proto = Object.getPrototypeOf(val);
    return proto === Object.prototype || proto === null;
  }

  function isValidItemId(id) {
    return typeof id === 'string' && !isForbiddenKey(id) && Boolean(VALID_ITEM_IDS[id]);
  }

  function sanitizeAttempts(raw) {
    var clean = Object.create(null);
    if (!isPlainObject(raw)) return clean;
    var keys = Object.keys(raw);
    var count = 0;
    for (var i = 0; i < keys.length && count < MAX_ATTEMPT_KEYS; i++) {
      var key = keys[i];
      if (!Object.prototype.hasOwnProperty.call(raw, key)) continue;
      if (!isValidItemId(key)) continue;
      var item = raw[key];
      if (!isPlainObject(item)) continue;
      var n = typeof item.n === 'number' && Number.isInteger(item.n) && item.n >= 0 && item.n <= 10000 ? item.n : 0;
      var c = typeof item.c === 'number' && Number.isInteger(item.c) && item.c >= 0 && item.c <= n ? item.c : 0;
      var ok = typeof item.ok === 'boolean' ? item.ok : false;
      clean[key] = { n: n, c: c, ok: ok };
      count += 1;
    }
    return clean;
  }

  function sanitizeBookmarks(raw) {
    if (!Array.isArray(raw)) return [];
    var out = [];
    for (var i = 0; i < raw.length && out.length < MAX_BOOKMARKS; i++) {
      if (isValidItemId(raw[i]) && out.indexOf(raw[i]) === -1) {
        out.push(raw[i]);
      }
    }
    return out;
  }

  function sanitizeAlias(val) {
    if (typeof val !== 'string') return ALIAS_LIST[0].a;
    for (var i = 0; i < ALIAS_LIST.length; i++) {
      if (ALIAS_LIST[i].a === val) return val;
    }
    return ALIAS_LIST[0].a;
  }

  function sanitizeAvatar(val) {
    if (typeof val !== 'string') return ALIAS_LIST[0].v;
    for (var i = 0; i < ALIAS_LIST.length; i++) {
      if (ALIAS_LIST[i].v === val) return val;
    }
    return ALIAS_LIST[0].v;
  }

  function resetSessionToDefaults() {
    APP.alias = ALIAS_LIST[0].a;
    APP.avatar = ALIAS_LIST[0].v;
    APP.attempts = Object.create(null);
    APP.bookmarks = [];
  }

  function setStorageNotice(msg) {
    APP.storageNotice = typeof msg === 'string' ? msg : '';
    renderStorageNotice();
  }

  function renderStorageNotice() {
    var box = document.getElementById('storageNotice');
    if (!box) return;
    if (!APP.storageNotice) {
      box.className = 'hidden max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4';
      box.replaceChildren();
      return;
    }
    box.className = 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4';
    box.replaceChildren(
      el('div', { className: 'bg-amber-500/15 border border-amber-400/40 rounded-2xl px-4 py-3 text-xs sm:text-sm text-amber-200 flex items-center justify-between gap-3' }, [
        el('span', { text: APP.storageNotice }),
        el('button', {
          type: 'button',
          className: 'px-3 py-1 rounded-xl bg-slate-900/80 text-slate-200 text-xs font-heading shrink-0',
          text: 'รับทราบ',
          onClick: function () { setStorageNotice(''); }
        })
      ])
    );
  }

  function getSafeSessionStorage() {
    try {
      if (typeof window === 'undefined' || !window.sessionStorage) return null;
      return window.sessionStorage;
    } catch (e) {
      return null;
    }
  }

  function clearCorruptedStorage(storage) {
    try {
      if (storage && typeof storage.removeItem === 'function') {
        storage.removeItem(SESSION_KEY);
      }
    } catch (e) {
      // Ignore storage cleanup errors without exposing internal details
    }
  }

  function safeJsonParse(raw) {
    if (typeof raw !== 'string' || !raw) return null;
    if (raw.length > MAX_SESSION_CHARS || getUtf8ByteLength(raw) > MAX_SESSION_BYTES) {
      return null;
    }
    var parsed = JSON.parse(raw, function (key, value) {
      if (isForbiddenKey(key)) return undefined;
      return value;
    });
    if (!isPlainObject(parsed)) return null;
    var allowedTopKeys = { alias: true, avatar: true, attempts: true, bookmarks: true };
    var topKeys = Object.keys(parsed);
    for (var i = 0; i < topKeys.length; i++) {
      var k = topKeys[i];
      if (!Object.prototype.hasOwnProperty.call(allowedTopKeys, k)) {
        return null;
      }
    }
    return parsed;
  }

  function saveSession() {
    var storage = getSafeSessionStorage();
    if (!storage) {
      setStorageNotice('เบราว์เซอร์ไม่ได้เปิดใช้งาน Session Storage คุณยังฝึกทำโจทย์ได้ตามปกติ แต่สถิติจะไม่ถูกบันทึกไว้');
      return false;
    }
    try {
      var cleanAttempts = sanitizeAttempts(APP.attempts);
      var serializableAttempts = {};
      var keys = Object.keys(cleanAttempts);
      for (var i = 0; i < keys.length; i++) {
        serializableAttempts[keys[i]] = cleanAttempts[keys[i]];
      }
      var payload = {
        alias: sanitizeAlias(APP.alias),
        avatar: sanitizeAvatar(APP.avatar),
        attempts: serializableAttempts,
        bookmarks: sanitizeBookmarks(APP.bookmarks)
      };
      var serialized = JSON.stringify(payload);
      if (typeof serialized !== 'string' || serialized.length > MAX_SESSION_CHARS || getUtf8ByteLength(serialized) > MAX_SESSION_BYTES) {
        setStorageNotice('ข้อมูลเซสชันมีขนาดเกินกำหนด จึงไม่สามารถบันทึกเพิ่มเติมได้');
        return false;
      }
      storage.setItem(SESSION_KEY, serialized);
      return true;
    } catch (e) {
      setStorageNotice('ไม่สามารถบันทึกข้อมูลลงในเบราว์เซอร์ได้ (อาจปิดการใช้งาน Storage หรือพื้นที่เต็ม) คุณยังใช้งานต่อได้ตามปกติ');
      return false;
    }
  }

  function loadSession() {
    var storage = getSafeSessionStorage();
    if (!storage) {
      resetSessionToDefaults();
      setStorageNotice('เบราว์เซอร์ไม่ได้เปิดใช้งาน Session Storage ระบบจะทำงานในโหมดชั่วคราวโดยไม่บันทึกสถิติ');
      return;
    }
    try {
      var raw = storage.getItem(SESSION_KEY);
      if (!raw) {
        resetSessionToDefaults();
        return;
      }
      var d = safeJsonParse(raw);
      if (!d) {
        resetSessionToDefaults();
        clearCorruptedStorage(storage);
        setStorageNotice('ข้อมูลเซสชันเดิมไม่ถูกต้องหรือมีขนาดเกินกำหนด ระบบได้รีเซ็ตเป็นค่าเริ่มต้นที่ปลอดภัยแล้ว');
        return;
      }
      APP.alias = sanitizeAlias(d.alias);
      APP.avatar = sanitizeAvatar(d.avatar);
      APP.attempts = sanitizeAttempts(d.attempts);
      APP.bookmarks = sanitizeBookmarks(d.bookmarks);
    } catch (e) {
      resetSessionToDefaults();
      clearCorruptedStorage(storage);
      setStorageNotice('ไม่สามารถอ่านข้อมูลเซสชันเดิมได้ ระบบได้ตั้งค่าเริ่มต้นที่ปลอดภัยให้แล้ว');
    }
  }

  function syncNav() {
    var a = document.getElementById('uiAlias');
    var av = document.getElementById('uiAvatar');
    if (a) a.textContent = APP.alias;
    if (av) av.textContent = APP.avatar;

    var tops = document.querySelectorAll('.nav-top');
    for (var i = 0; i < tops.length; i++) {
      var on = tops[i].getAttribute('data-nav') === APP.page;
      tops[i].className = 'nav-top px-3 py-2 rounded-xl text-sm font-heading ' + (on ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40' : 'text-slate-400 hover:text-white');
    }
    var bots = document.querySelectorAll('.nav-bot');
    for (var j = 0; j < bots.length; j++) {
      var bon = bots[j].getAttribute('data-nav') === APP.page;
      bots[j].className = 'nav-bot flex flex-col items-center justify-center py-1.5 rounded-xl ' + (bon ? 'bg-sky-500/20 text-sky-300' : 'text-slate-400');
    }
  }

  function pickAlias() {
    var idx = 0;
    for (var i = 0; i < ALIAS_LIST.length; i++) {
      if (ALIAS_LIST[i].a === APP.alias) idx = (i + 1) % ALIAS_LIST.length;
    }
    APP.alias = ALIAS_LIST[idx].a;
    APP.avatar = ALIAS_LIST[idx].v;
    saveSession();
    syncNav();
  }

  function logAns(id, ok) {
    if (!isValidItemId(id)) return;
    var hasPrev = Object.prototype.hasOwnProperty.call(APP.attempts, id);
    var prev = hasPrev ? APP.attempts[id] : { n: 0, c: 0, ok: false };
    var nextN = Math.min(10000, prev.n + 1);
    var nextC = Math.min(nextN, prev.c + (ok ? 1 : 0));
    APP.attempts[id] = { n: nextN, c: nextC, ok: Boolean(ok) };
    if (!ok && APP.bookmarks.indexOf(id) === -1 && APP.bookmarks.length < MAX_BOOKMARKS) {
      APP.bookmarks.push(id);
    }
    if (ok) {
      APP.bookmarks = APP.bookmarks.filter(function (x) { return x !== id; });
    }
    saveSession();
  }

  function getRandomInt(maxExclusive) {
    if (maxExclusive <= 1) return 0;
    if (typeof window !== 'undefined' && window.crypto && typeof window.crypto.getRandomValues === 'function') {
      var arr = new Uint32Array(1);
      var limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
      var val = 0;
      do {
        window.crypto.getRandomValues(arr);
        val = arr[0];
      } while (val >= limit);
      return val % maxExclusive;
    }
    return Math.floor(Math.random() * maxExclusive);
  }

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = getRandomInt(i + 1);
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function viewHub() {
    var keys = ['math', 'physics', 'chemistry', 'biology', 'earth'];
    var cards = [];
    for (var i = 0; i < keys.length; i++) {
      (function (k) {
        var info = SUBJ_INFO[k];
        cards.push(
          el('button', {
            type: 'button',
            className: 'glass-card rounded-2xl p-4 text-left hover:border-sky-400/40 transition-all',
            onClick: function () { openSubj(k); }
          }, [
            el('div', { className: 'text-2xl mb-1.5', text: info.icon }),
            el('div', { className: 'font-heading font-semibold text-white', text: info.name }),
            el('div', { className: 'text-xs text-slate-400 mt-1', text: info.desc })
          ])
        );
      })(keys[i]);
    }

    return el('div', { className: 'space-y-6' }, [
      el('section', { className: 'glass-card rounded-3xl p-5 sm:p-7 border border-sky-500/20 space-y-4' }, [
        el('div', { className: 'inline-block text-xs font-heading px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-400/30', text: 'KVIS Quest • เตรียมสอบเข้า ม.4' }),
        el('h1', { className: 'font-heading text-2xl sm:text-4xl font-bold text-white leading-tight' }, [
          'เตรียมความพร้อมสอบเข้าโรงเรียนกำเนิดวิทย์',
          el('br'),
          el('span', { className: 'text-sky-300', text: 'เข้าใจง่าย ทันเวลา แม้มีเวลาอ่านน้อย' })
        ]),
        el('p', { className: 'text-xs sm:text-base text-slate-300 leading-relaxed max-w-3xl', text: 'รวมคู่มือแนวข้อสอบ จำนวนข้อโดยประมาณ แผนติวเร่งรัด คลังโจทย์แยกวิชา กรณีศึกษาทักษะวิจัย และสนามสอบจำลองจับเวลา' }),
        el('div', { className: 'flex flex-wrap gap-3 pt-1' }, [
          el('button', { type: 'button', className: 'tap-btn px-5 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-heading font-bold text-sm', text: '📖 คู่มือและแนวสอบ', onClick: function () { goPage('guide'); } }),
          el('button', { type: 'button', className: 'tap-btn px-5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-heading text-sm', text: '📚 เริ่มฝึกโจทย์', onClick: function () { goPage('practice'); } }),
          el('button', { type: 'button', className: 'tap-btn px-5 py-2.5 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300 font-heading text-sm', text: '⏱️ จำลองสนามสอบ', onClick: function () { goPage('mock'); } })
        ])
      ]),
      el('section', { className: 'space-y-3' }, [
        el('h2', { className: 'font-heading text-lg sm:text-xl font-bold text-white', text: 'รายวิชาหลักที่ออกสอบ' }),
        el('div', { className: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' }, cards)
      ])
    ]);
  }

  function viewGuide() {
    return el('div', { className: 'space-y-5' }, [
      el('div', { className: 'glass-card rounded-3xl p-5 sm:p-6 space-y-2' }, [
        el('h1', { className: 'font-heading text-2xl sm:text-3xl font-bold text-white', text: 'คู่มือและโครงสร้างการเตรียมสอบเข้า KVIS' }),
        el('p', { className: 'text-xs sm:text-sm text-slate-300', text: 'ภาพรวมแนวทางข้อสอบ จำนวนข้อโดยประมาณ และแผนติว 3 ขั้นตอนสำหรับคนมีเวลาน้อย (อ้างอิงตามประกาศรับสมัครของแต่ละปีการศึกษา)' })
      ]),
      el('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-4' }, [
        el('div', { className: 'glass-card rounded-2xl p-5 space-y-2' }, [
          el('div', { className: 'text-xs font-heading text-sky-300', text: 'รอบที่ 1 • ช่วงเช้า' }),
          el('h2', { className: 'font-heading text-lg font-bold text-white', text: 'คณิตศาสตร์' }),
          el('p', { className: 'text-xs text-emerald-300', text: 'จำนวนข้อโดยประมาณ: ~15–25 ข้อ (เวลา ~2–2.5 ชม.)' }),
          el('p', { className: 'text-xs text-slate-300 leading-relaxed', text: 'เน้นการให้เหตุผล แสดงวิธีทำ และแก้ปัญหาเชิงวิเคราะห์มากกว่าการจำสูตรลัด' })
        ]),
        el('div', { className: 'glass-card rounded-2xl p-5 space-y-2' }, [
          el('div', { className: 'text-xs font-heading text-indigo-300', text: 'รอบที่ 1 • ช่วงบ่าย' }),
          el('h2', { className: 'font-heading text-lg font-bold text-white', text: 'วิทยาศาสตร์' }),
          el('p', { className: 'text-xs text-emerald-300', text: 'จำนวนข้อโดยประมาณ: ~20–30 ข้อ (เวลา ~2–2.5 ชม.)' }),
          el('p', { className: 'text-xs text-slate-300 leading-relaxed', text: 'เน้นโจทย์สถานการณ์ การอ่านกราฟ ตาราง การควบคุมตัวแปร และการเชื่อมโยงหลายวิชา' })
        ]),
        el('div', { className: 'glass-card rounded-2xl p-5 space-y-2' }, [
          el('div', { className: 'text-xs font-heading text-amber-300', text: 'รอบที่ 1 • เอกสารแนะนำตัว' }),
          el('h2', { className: 'font-heading text-lg font-bold text-white', text: 'เรียงความ / แนะนำตัว' }),
          el('p', { className: 'text-xs text-emerald-300', text: 'เวลาโดยประมาณ: ~1 ชม.' }),
          el('p', { className: 'text-xs text-slate-300 leading-relaxed', text: 'เล่าความสนใจด้านวิทย์–คณิต ประสบการณ์การเรียนรู้ และเป้าหมายอย่างเป็นตัวของตัวเอง' })
        ])
      ]),
      el('div', { className: 'glass-card rounded-3xl p-5 sm:p-6 space-y-3' }, [
        el('h2', { className: 'font-heading text-lg font-bold text-white', text: 'แผนติวเร่งรัด 3 ขั้นตอนสำหรับคนเวลาน้อย' }),
        el('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm text-slate-300' }, [
          el('div', { className: 'bg-slate-900/80 p-4 rounded-2xl border border-slate-800' }, [
            el('strong', { className: 'font-heading text-sky-300 block mb-1', text: '1. เก็บแก่นแท้' }),
            'ทบทวนคอนเซปต์หลัก ม.ต้น ที่ออกบ่อยก่อน อย่าเพิ่งจมกับหัวข้อซอกหลืบ'
          ]),
          el('div', { className: 'bg-slate-900/80 p-4 rounded-2xl border border-slate-800' }, [
            el('strong', { className: 'font-heading text-emerald-300 block mb-1', text: '2. ฝึกอ่านโจทย์ยาวและกราฟ' }),
            'ฝึกวันละ 3–5 ข้อ แล้วอ่านเฉลยเพื่อดูวิธีคิดของคนออกโจทย์'
          ]),
          el('div', { className: 'bg-slate-900/80 p-4 rounded-2xl border border-slate-800' }, [
            el('strong', { className: 'font-heading text-amber-300 block mb-1', text: '3. จับเวลาและทำข้อที่ได้ก่อน' }),
            'คัดข้อที่มั่นใจให้ได้คะแนนเต็มก่อน แล้วค่อยทุ่มเวลาให้ข้อซับซ้อน'
          ])
        ])
      ])
    ]);
  }

  function filteredQs() {
    if (APP.subj === 'all') return BANK;
    return BANK.filter(function (x) { return x.s === APP.subj; });
  }

  function viewPractice() {
    var list = filteredQs();
    if (!list.length) {
      APP.subj = 'all';
      list = BANK;
    }
    if (APP.qIdx < 0 || APP.qIdx >= list.length) APP.qIdx = 0;
    var q = list[APP.qIdx];
    var info = SUBJ_INFO[q.s] || SUBJ_INFO.math;
    var tabs = [{ id: 'all', label: 'ทั้งหมด' }];
    var ks = ['math', 'physics', 'chemistry', 'biology', 'earth'];
    for (var i = 0; i < ks.length; i++) {
      tabs.push({ id: ks[i], label: SUBJ_INFO[ks[i]].icon + ' ' + SUBJ_INFO[ks[i]].name });
    }

    var tabNodes = [];
    for (var t = 0; t < tabs.length; t++) {
      (function (tab) {
        var act = APP.subj === tab.id;
        tabNodes.push(
          el('button', {
            type: 'button',
            className: 'tap-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-heading ' + (act ? 'bg-sky-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-300 border border-slate-800'),
            text: tab.label,
            onClick: function () { setSubj(tab.id); }
          })
        );
      })(tabs[t]);
    }

    var letters = ['ก', 'ข', 'ค', 'ง'];
    var chNodes = [];
    for (var c = 0; c < q.c.length; c++) {
      (function (idx) {
        var cls = 'bg-slate-900/90 border-slate-700 text-slate-200';
        if (APP.shown) {
          if (idx === q.a) cls = 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-semibold';
          else if (idx === APP.picked) cls = 'bg-rose-500/20 border-rose-400 text-rose-200';
        } else if (APP.picked === idx) {
          cls = 'bg-sky-500/20 border-sky-400 text-white';
        }
        chNodes.push(
          el('button', {
            type: 'button',
            className: 'tap-btn w-full p-3.5 rounded-2xl border text-left flex items-center gap-3 ' + cls,
            onClick: function () { pickChoice(idx); }
          }, [
            el('span', { className: 'w-7 h-7 rounded-lg bg-slate-950/70 flex items-center justify-center font-heading text-xs font-bold shrink-0', text: letters[idx] || '' }),
            el('span', { className: 'text-sm', text: q.c[idx] })
          ])
        );
      })(c);
    }

    var expNode = APP.shown ? el('div', { className: 'mt-4 p-4 rounded-2xl bg-slate-900 border border-sky-400/30 text-xs sm:text-sm text-slate-200' }, [
      el('strong', { className: 'font-heading text-sky-300 block mb-1', text: 'เฉลยและแนวคิด:' }),
      q.exp
    ]) : null;

    return el('div', { className: 'space-y-4' }, [
      el('div', { className: 'flex flex-wrap gap-2' }, tabNodes),
      el('div', { className: 'glass-card rounded-3xl p-5 sm:p-7 space-y-4' }, [
        el('div', { className: 'flex items-center justify-between text-xs font-heading text-sky-300' }, [
          el('span', { text: info.icon + ' ' + info.name + ' • ' + q.t }),
          el('span', { text: 'ข้อที่ ' + (APP.qIdx + 1) + ' / ' + list.length })
        ]),
        el('h2', { className: 'font-heading text-lg sm:text-xl font-semibold text-white leading-relaxed', text: q.q }),
        el('div', { className: 'space-y-2.5' }, chNodes),
        expNode,
        el('div', { className: 'pt-3 border-t border-slate-800 flex flex-wrap justify-between gap-2' }, [
          el('button', { type: 'button', className: 'tap-btn px-4 py-2 rounded-xl bg-slate-800 text-xs sm:text-sm font-heading text-slate-200', text: '← ก่อนหน้า', onClick: prevQ }),
          el('div', { className: 'flex gap-2' }, [
            !APP.shown ? el('button', { type: 'button', className: 'tap-btn px-5 py-2 rounded-xl bg-sky-500 text-slate-950 font-heading font-bold text-xs sm:text-sm', text: 'ตรวจคำตอบ', onClick: checkQ }) : null,
            el('button', { type: 'button', className: 'tap-btn px-4 py-2 rounded-xl bg-slate-800 text-xs sm:text-sm font-heading text-white', text: 'ข้อถัดไป →', onClick: nextQ })
          ])
        ])
      ])
    ]);
  }

  function viewResearch() {
    var item = LABS[APP.rIdx] || LABS[0];
    var maxV = 1;
    for (var m = 0; m < item.vals.length; m++) if (item.vals[m] > maxV) maxV = item.vals[m];

    var barNodes = [];
    for (var i = 0; i < item.vals.length; i++) {
      var h = Math.max(8, Math.round((item.vals[i] / maxV) * 120));
      barNodes.push(
        el('div', { className: 'flex-1 flex flex-col items-center justify-end gap-1' }, [
          el('span', { className: 'text-[11px] font-heading text-sky-300', text: String(item.vals[i]) }),
          el('div', { className: 'w-full max-w-[38px] rounded-t-lg bg-sky-400', style: { height: h + 'px' } }),
          el('span', { className: 'text-[11px] text-slate-300 text-center', text: item.lbls[i] })
        ])
      );
    }

    var letters = ['ก', 'ข', 'ค', 'ง'];
    var chNodes = [];
    for (var c = 0; c < item.c.length; c++) {
      (function (idx) {
        var cls = 'bg-slate-900/90 border-slate-700 text-slate-200';
        if (APP.rShown) {
          if (idx === item.a) cls = 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-semibold';
          else if (idx === APP.rPicked) cls = 'bg-rose-500/20 border-rose-400 text-rose-200';
        } else if (APP.rPicked === idx) {
          cls = 'bg-cyan-500/20 border-cyan-400 text-white';
        }
        chNodes.push(
          el('button', {
            type: 'button',
            className: 'tap-btn w-full p-3.5 rounded-2xl border text-left flex items-center gap-3 ' + cls,
            onClick: function () { pickLab(idx); }
          }, [
            el('span', { className: 'w-7 h-7 rounded-lg bg-slate-950/70 flex items-center justify-center font-heading text-xs font-bold shrink-0', text: letters[idx] || '' }),
            el('span', { className: 'text-sm', text: item.c[idx] })
          ])
        );
      })(c);
    }

    return el('div', { className: 'space-y-5' }, [
      el('div', { className: 'flex gap-2' }, [
        el('button', { type: 'button', className: 'tap-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-heading ' + (APP.rIdx === 0 ? 'bg-cyan-400 text-slate-950 font-bold' : 'bg-slate-900 text-slate-300 border border-slate-800'), text: 'กรณีศึกษา 1', onClick: function () { setLab(0); } }),
        el('button', { type: 'button', className: 'tap-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-heading ' + (APP.rIdx === 1 ? 'bg-cyan-400 text-slate-950 font-bold' : 'bg-slate-900 text-slate-300 border border-slate-800'), text: 'กรณีศึกษา 2', onClick: function () { setLab(1); } })
      ]),
      el('div', { className: 'grid grid-cols-1 lg:grid-cols-2 gap-5' }, [
        el('div', { className: 'glass-card rounded-3xl p-5 space-y-4' }, [
          el('h2', { className: 'font-heading text-lg font-bold text-cyan-200', text: item.title }),
          el('p', { className: 'text-xs sm:text-sm text-slate-300', text: item.ctx }),
          el('div', { className: 'bg-slate-950/70 p-4 rounded-2xl border border-slate-800 text-xs sm:text-sm space-y-1' }, [
            el('div', null, [el('strong', { className: 'text-sky-300', text: 'ตัวแปรต้น: ' }), item.ind]),
            el('div', null, [el('strong', { className: 'text-emerald-300', text: 'ตัวแปรตาม: ' }), item.dep]),
            el('div', null, [el('strong', { className: 'text-amber-300', text: 'ตัวแปรควบคุม: ' }), item.ctrl])
          ]),
          el('div', { className: 'bg-slate-950/60 p-4 rounded-2xl border border-slate-800' }, [
            el('div', { className: 'text-xs font-heading text-slate-400 mb-3', text: item.dep }),
            el('div', { className: 'h-[150px] flex items-end gap-2' }, barNodes)
          ])
        ]),
        el('div', { className: 'glass-card rounded-3xl p-5 flex flex-col justify-between space-y-4' }, [
          el('div', null, [
            el('h3', { className: 'font-heading text-lg font-semibold text-white mb-3', text: item.q }),
            el('div', { className: 'space-y-2.5' }, chNodes),
            APP.rShown ? el('div', { className: 'mt-4 p-4 rounded-2xl bg-slate-900 border border-sky-400/30 text-xs sm:text-sm text-slate-200', text: item.exp }) : null
          ]),
          el('button', { type: 'button', className: 'tap-btn w-full py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-heading font-bold text-sm', text: 'ตรวจคำตอบ', onClick: checkLab })
        ])
      ])
    ]);
  }

  function fmtTime(s) {
    var safe = typeof s === 'number' && Number.isFinite(s) ? Math.max(0, Math.floor(s)) : 0;
    var m = Math.floor(safe / 60);
    var sec = safe % 60;
    return (m < 10 ? '0' : '') + m + ':' + (sec < 10 ? '0' : '') + sec;
  }

  function stopMockTimer() {
    if (APP.mockTimer) {
      clearInterval(APP.mockTimer);
      APP.mockTimer = null;
    }
  }

  function startMock(n, mins) {
    stopMockTimer();
    var safeN = Number.isInteger(n) && n > 0 && n <= BANK.length ? n : 5;
    var safeMins = typeof mins === 'number' && Number.isFinite(mins) && mins > 0 && mins <= 180 ? mins : 8;
    var shuffled = shuffleArray(BANK);
    APP.mockList = shuffled.slice(0, Math.min(safeN, shuffled.length));
    APP.mockIdx = 0;
    APP.mockAns = Object.create(null);
    APP.mockSec = Math.round(safeMins * 60);
    APP.mockDone = false;
    APP.mockScore = 0;
    APP.mockTimer = setInterval(function () {
      if (!APP.mockList || APP.mockDone) {
        stopMockTimer();
        return;
      }
      APP.mockSec -= 1;
      var clock = document.getElementById('mockClock');
      if (clock) clock.textContent = fmtTime(APP.mockSec);
      if (APP.mockSec <= 0) finishMock();
    }, 1000);
    render();
  }

  function finishMock() {
    if (!APP.mockList || APP.mockDone) return;
    stopMockTimer();
    APP.mockDone = true;
    var sc = 0;
    for (var i = 0; i < APP.mockList.length; i++) {
      var q = APP.mockList[i];
      var ans = Object.prototype.hasOwnProperty.call(APP.mockAns, q.id) ? APP.mockAns[q.id] : undefined;
      var ok = ans === q.a;
      if (ok) sc += 1;
      if (typeof ans === 'number') logAns(q.id, ok);
    }
    APP.mockScore = sc;
    render();
  }

  function viewMock() {
    if (!APP.mockList) {
      return el('div', { className: 'glass-card rounded-3xl p-6 space-y-4' }, [
        el('h1', { className: 'font-heading text-2xl font-bold text-white', text: 'จำลองสนามสอบจับเวลา' }),
        el('p', { className: 'text-xs sm:text-sm text-slate-300', text: 'ฝึกบริหารเวลาทำโจทย์คละวิชา' }),
        el('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2' }, [
          el('button', { type: 'button', className: 'tap-btn p-4 rounded-2xl bg-sky-500 text-slate-950 font-heading font-bold text-sm', text: 'ชุดไว 5 ข้อ • 8 นาที', onClick: function () { startMock(5, 8); } }),
          el('button', { type: 'button', className: 'tap-btn p-4 rounded-2xl bg-indigo-500 text-white font-heading font-bold text-sm', text: 'ชุดเต็ม 10 ข้อ • 15 นาที', onClick: function () { startMock(10, 15); } })
        ])
      ]);
    }

    if (APP.mockDone) {
      return el('div', { className: 'glass-card rounded-3xl p-6 text-center space-y-4' }, [
        el('div', { className: 'text-sm font-heading text-sky-300', text: 'ผลคะแนนจำลองสนามสอบ' }),
        el('div', { className: 'text-4xl font-heading font-bold text-white', text: APP.mockScore + ' / ' + APP.mockList.length }),
        el('p', { className: 'text-xs sm:text-sm text-slate-300', text: 'ข้อที่ตอบผิดถูกเก็บไว้ในหน้าสถิติให้ทบทวนต่อแล้ว' }),
        el('button', {
          type: 'button',
          className: 'tap-btn px-5 py-2.5 rounded-xl bg-sky-500 text-slate-950 font-heading font-bold text-sm',
          text: 'กลับไปเลือกชุดสอบ',
          onClick: function () { APP.mockList = null; render(); }
        })
      ]);
    }

    if (APP.mockIdx < 0 || APP.mockIdx >= APP.mockList.length) APP.mockIdx = 0;
    var q = APP.mockList[APP.mockIdx];
    var chosen = Object.prototype.hasOwnProperty.call(APP.mockAns, q.id) ? APP.mockAns[q.id] : undefined;
    var letters = ['ก', 'ข', 'ค', 'ง'];
    var chNodes = [];
    for (var c = 0; c < q.c.length; c++) {
      (function (idx) {
        chNodes.push(
          el('button', {
            type: 'button',
            className: 'tap-btn w-full p-3.5 rounded-2xl border text-left flex items-center gap-3 ' + (chosen === idx ? 'bg-sky-500/20 border-sky-400 text-white' : 'bg-slate-900 border-slate-700 text-slate-200'),
            onClick: function () { APP.mockAns[q.id] = idx; render(); }
          }, [
            el('span', { className: 'w-7 h-7 rounded-lg bg-slate-950/70 flex items-center justify-center font-heading text-xs font-bold', text: letters[idx] || '' }),
            el('span', { className: 'text-sm', text: q.c[idx] })
          ])
        );
      })(c);
    }

    return el('div', { className: 'glass-card rounded-3xl p-5 sm:p-7 space-y-4' }, [
      el('div', { className: 'flex items-center justify-between gap-2' }, [
        el('span', { className: 'text-xs sm:text-sm font-heading text-slate-300', text: 'ข้อ ' + (APP.mockIdx + 1) + ' / ' + APP.mockList.length }),
        el('span', { id: 'mockClock', className: 'px-3 py-1 rounded-xl bg-amber-500/20 text-amber-300 font-heading font-bold text-sm', text: fmtTime(APP.mockSec) }),
        el('button', { type: 'button', className: 'tap-btn px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-heading font-bold text-xs sm:text-sm', text: 'ส่งข้อสอบ', onClick: finishMock })
      ]),
      el('h2', { className: 'font-heading text-lg sm:text-xl font-semibold text-white', text: q.q }),
      el('div', { className: 'space-y-2.5' }, chNodes),
      el('div', { className: 'pt-3 border-t border-slate-800 flex justify-between' }, [
        el('button', { type: 'button', className: 'tap-btn px-4 py-2 rounded-xl bg-slate-800 text-xs sm:text-sm font-heading', text: '← ก่อนหน้า', onClick: function () { APP.mockIdx = Math.max(0, APP.mockIdx - 1); render(); } }),
        el('button', { type: 'button', className: 'tap-btn px-4 py-2 rounded-xl bg-slate-800 text-xs sm:text-sm font-heading', text: 'ถัดไป →', onClick: function () { APP.mockIdx = Math.min(APP.mockList.length - 1, APP.mockIdx + 1); render(); } })
      ])
    ]);
  }

  function viewStats() {
    var tried = 0;
    var right = 0;
    var ks = Object.keys(APP.attempts);
    for (var i = 0; i < ks.length; i++) {
      var key = ks[i];
      if (!Object.prototype.hasOwnProperty.call(APP.attempts, key)) continue;
      var it = APP.attempts[key];
      tried += it.n || 0;
      right += it.c || 0;
    }
    var acc = tried > 0 ? Math.round((right / tried) * 100) : 0;

    return el('div', { className: 'glass-card rounded-3xl p-5 sm:p-7 space-y-4' }, [
      el('div', { className: 'flex items-center justify-between' }, [
        el('h1', { className: 'font-heading text-2xl font-bold text-white', text: 'สถิติในเซสชันนี้' }),
        el('button', {
          type: 'button',
          className: 'tap-btn px-3.5 py-2 rounded-xl bg-rose-500/20 text-rose-200 text-xs font-heading',
          text: 'ล้างข้อมูล',
          onClick: function () {
            APP.attempts = Object.create(null);
            APP.bookmarks = [];
            saveSession();
            render();
          }
        })
      ]),
      el('div', { className: 'grid grid-cols-3 gap-3 text-center' }, [
        el('div', { className: 'bg-slate-900 p-4 rounded-2xl' }, [
          el('div', { className: 'text-2xl font-heading font-bold text-sky-300', text: String(tried) }),
          el('div', { className: 'text-xs text-slate-400', text: 'ครั้งที่ทำ' })
        ]),
        el('div', { className: 'bg-slate-900 p-4 rounded-2xl' }, [
          el('div', { className: 'text-2xl font-heading font-bold text-emerald-300', text: acc + '%' }),
          el('div', { className: 'text-xs text-slate-400', text: 'ความแม่นยำ' })
        ]),
        el('div', { className: 'bg-slate-900 p-4 rounded-2xl' }, [
          el('div', { className: 'text-2xl font-heading font-bold text-amber-300', text: String(APP.bookmarks.length) }),
          el('div', { className: 'text-xs text-slate-400', text: 'ข้อควรทบทวน' })
        ])
      ]),
      el('p', {
        className: 'text-[11px] text-slate-400',
        text: 'หมายเหตุ: สถิติและผลคะแนนนี้เก็บใน sessionStorage ฝั่งผู้ใช้เท่านั้น สามารถแก้ไขได้จากเบราว์เซอร์ จึงไม่สามารถใช้เป็นหลักฐานยืนยันผลอย่างเป็นทางการ'
      })
    ]);
  }

  function render() {
    syncNav();
    renderStorageNotice();
    var box = document.getElementById('mainContent');
    if (!box) return;
    var node = null;
    if (APP.page === 'hub') node = viewHub();
    else if (APP.page === 'guide') node = viewGuide();
    else if (APP.page === 'practice') node = viewPractice();
    else if (APP.page === 'research') node = viewResearch();
    else if (APP.page === 'mock') node = viewMock();
    else if (APP.page === 'stats') node = viewStats();
    if (node) box.replaceChildren(node);
  }

  function goPage(p) {
    var allowed = { hub: true, guide: true, practice: true, research: true, mock: true, stats: true };
    if (!Object.prototype.hasOwnProperty.call(allowed, p)) return;
    APP.page = p;
    render();
    window.scrollTo(0, 0);
  }

  function openSubj(s) {
    if (!Object.prototype.hasOwnProperty.call(SUBJ_INFO, s)) return;
    APP.subj = s;
    APP.qIdx = 0;
    APP.picked = null;
    APP.shown = false;
    APP.page = 'practice';
    render();
  }

  function setSubj(s) {
    if (s !== 'all' && !Object.prototype.hasOwnProperty.call(SUBJ_INFO, s)) return;
    APP.subj = s;
    APP.qIdx = 0;
    APP.picked = null;
    APP.shown = false;
    render();
  }

  function pickChoice(i) {
    if (!APP.shown && Number.isInteger(i) && i >= 0 && i < 4) {
      APP.picked = i;
      render();
    }
  }

  function checkQ() {
    var list = filteredQs();
    var q = list[APP.qIdx];
    if (!q || typeof APP.picked !== 'number') return;
    APP.shown = true;
    logAns(q.id, APP.picked === q.a);
    render();
  }

  function nextQ() {
    var list = filteredQs();
    if (!list.length) return;
    APP.qIdx = (APP.qIdx + 1) % list.length;
    APP.picked = null;
    APP.shown = false;
    render();
  }

  function prevQ() {
    var list = filteredQs();
    if (!list.length) return;
    APP.qIdx = (APP.qIdx - 1 + list.length) % list.length;
    APP.picked = null;
    APP.shown = false;
    render();
  }

  function setLab(i) {
    if (!Number.isInteger(i) || i < 0 || i >= LABS.length) return;
    APP.rIdx = i;
    APP.rPicked = null;
    APP.rShown = false;
    render();
  }

  function pickLab(i) {
    if (!APP.rShown && Number.isInteger(i) && i >= 0 && i < 4) {
      APP.rPicked = i;
      render();
    }
  }

  function checkLab() {
    var item = LABS[APP.rIdx];
    if (!item || typeof APP.rPicked !== 'number') return;
    APP.rShown = true;
    logAns('lab_' + APP.rIdx, APP.rPicked === item.a);
    render();
  }

  document.addEventListener('click', function (e) {
    var target = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
    if (!target) return;
    var action = target.getAttribute('data-action');
    var arg = target.getAttribute('data-arg') || '';
    if (action === 'go-page') goPage(arg);
    else if (action === 'open-subj') openSubj(arg);
    else if (action === 'pick-alias') pickAlias();
  });

  loadSession();
  syncNav();
})();
