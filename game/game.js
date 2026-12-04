// Yousif & Malika — Autumn Journey. 2D co-op platformer, online via PeerJS (WebRTC).
{
'use strict';
const T = 32, GRAV = 0.6, MAXFALL = 12, JUMP = 11.5, JUMP2 = 10.5, SPRING = 16.5;
const $ = id => document.getElementById(id);
const cv = $('c'), cx = cv.getContext('2d');
const IMG = { y: new Image(), m: new Image() }; IMG.y.src = 'yousif.jpg'; IMG.m.src = 'malika.jpg';
const NAMES = { get y() { return t('y'); }, get m() { return t('m'); } };
const other = k => (k === 'y' ? 'm' : 'y');
const GATES = new Set(['P', 'Q', 'L', 'O', 'J']);
const STATIC = new Set(['#', 'I']);
const KCOL = { p: '#e0812b', q: '#2fa59c', l: '#9b59b6', j: '#d94f70' };
// ---------- save ----------
let save = { unlocked: 1, leaves: {}, sound: true };
try { Object.assign(save, JSON.parse(localStorage.getItem('ym_save') || '{}')); } catch (e) {}
const persist = () => { try { localStorage.setItem('ym_save', JSON.stringify(save)); } catch (e) {} };

// ---------- languages ----------
let lang = save.lang === 'ru' ? 'ru' : 'ar';
const STR = {
  ar: { title: 'يوسف ومليكة', y: 'يوسف', m: 'مليكة', sub: 'رحلة الخريف — مغامرة لشخصين', online: 'العب أونلاين معاً', solo: 'العب وحدك',
    menuNote: 'أدر الهاتف بالعرض. في اللعب الفردي بدّل بين يوسف ومليكة بالزر الدائري.', onlineTitle: 'اللعب أونلاين', who: 'من ستكون؟',
    host: 'أنشئ غرفة', codeNote: 'أرسل هذا الرمز لرفيقك:', joinNote: 'أو ادخل رمز غرفة رفيقك:', join: 'انضم', back: 'رجوع',
    levels: 'المراحل', mainMenu: 'القائمة الرئيسية', pause: 'استراحة', resume: 'تابع', restart: 'أعد المرحلة', next: 'المرحلة التالية',
    rot: 'أدر الهاتف', rotSub: 'اللعبة تعمل بالعرض', more: 'اضغط للمتابعة',
    worlds: ['غابة الخريف', 'قمم الثلج', 'مدينة الفوانيس', 'العودة إلى البيت'],
    ending: ['وصلنا... الكوخ الدافئ! والفانوس يضيء من جديد.', 'كل ورقة ذهبية جمعناها صارت نوراً فيه.', 'شكراً لأنك لم تتركني خلفك ولا مرة.', 'وشكراً لأنك كنتِ جناحي حين لم أستطع الطيران.', 'إلى المغامرة القادمة... معاً.'],
    lever: 'اضغط زر القوة لتشغيل الرافعة', key: 'حصلتما على مفتاح!', conn: n => 'متصل مع ' + n, noconn: n => 'غير متصل — ' + n,
    power: 'قوة', use: 'شغّل', guestWait: 'رفيقك يختار المرحلة... انتظر قليلاً', playingAs: (a, b) => 'أنت تلعب بدور ' + a + ' مع ' + b, pick: 'اختر مرحلة',
    end: 'النهاية — وصلتما إلى البيت!', well: 'أحسنتما!', got: n => 'جمعتما ' + n + ' من 3 أوراق ذهبية', waitNext: 'بانتظار رفيقك ليبدأ المرحلة التالية...',
    contOnline: ' — (اللعبة مستمرة عند رفيقك)', sound: on => 'الصوت: ' + (on ? 'يعمل' : 'مطفأ'),
    eUnavail: 'لم أجد هذه الغرفة. تأكد من الرمز وأن رفيقك ما زال في شاشة الغرفة.', eNet: 'تعذر الاتصال بخادم اللعب. تأكد من الإنترنت وحاول مرة أخرى.',
    eBrowser: 'هذا المتصفح لا يدعم اللعب أونلاين. جرّب Chrome أو Safari.', eDef: 'حدث خطأ في الاتصال، حاول مرة أخرى.',
    eLib: 'تعذر تحميل مكتبة الاتصال. تأكد من الإنترنت ثم أعد فتح الصفحة.', creating: 'جارٍ إنشاء الغرفة...', waitJoin: n => 'بانتظار انضمام ' + n + '...',
    code4: 'الرمز من 4 خانات.', connecting: 'جارٍ الاتصال...', slow: 'الاتصال بطيء أو لم ينجح... تأكد من الرمز، أو جرّبا شبكة Wi-Fi.',
    connected: n => 'اتصلت مع ' + n + '!', discPlay: 'انقطع الاتصال — أكمِل وحدك وبدّل بين الشخصيتين', disc: 'انقطع الاتصال' },
  ru: { title: 'Юсиф и Малика', y: 'Юсиф', m: 'Малика', sub: 'Осеннее путешествие — приключение для двоих', online: 'Играть онлайн вдвоём', solo: 'Играть одному',
    menuNote: 'Поверните телефон горизонтально. В одиночной игре переключайтесь между Юсифом и Маликой круглой кнопкой.', onlineTitle: 'Игра онлайн', who: 'Кем ты будешь?',
    host: 'Создать комнату', codeNote: 'Отправь этот код другу:', joinNote: 'Или введи код комнаты друга:', join: 'Войти', back: 'Назад',
    levels: 'Уровни', mainMenu: 'Главное меню', pause: 'Пауза', resume: 'Продолжить', restart: 'Заново', next: 'Следующий уровень',
    rot: 'Поверните телефон', rotSub: 'Игра работает в горизонтальном режиме', more: 'Нажми, чтобы продолжить',
    worlds: ['Осенний лес', 'Снежные вершины', 'Город фонарей', 'Возвращение домой'],
    ending: ['Мы дошли... тёплый домик! И фонарь снова светит.', 'Каждый золотой лист, что мы собрали, стал в нём светом.', 'Спасибо, что ни разу не оставил меня позади.', 'А тебе спасибо, что была моими крыльями, когда я не мог летать.', 'До следующего приключения... вместе.'],
    lever: 'Нажми кнопку силы, чтобы включить рычаг', key: 'Вы нашли ключ!', conn: n => 'На связи: ' + n, noconn: n => 'Нет связи — ' + n,
    power: 'Сила', use: 'Рычаг', guestWait: 'Друг выбирает уровень... подожди немного', playingAs: (a, b) => 'Ты играешь за: ' + a + '. Вместе с тобой: ' + b, pick: 'Выбери уровень',
    end: 'Конец — вы дома!', well: 'Молодцы!', got: n => 'Собрано ' + n + ' из 3 золотых листьев', waitNext: 'Ждём, пока друг начнёт следующий уровень...',
    contOnline: ' — (у друга игра продолжается)', sound: on => 'Звук: ' + (on ? 'вкл' : 'выкл'),
    eUnavail: 'Комната не найдена. Проверь код и что друг всё ещё на экране комнаты.', eNet: 'Не удалось подключиться к игровому серверу. Проверь интернет и попробуй снова.',
    eBrowser: 'Этот браузер не поддерживает игру онлайн. Попробуй Chrome или Safari.', eDef: 'Ошибка соединения, попробуй ещё раз.',
    eLib: 'Не удалось загрузить модуль связи. Проверь интернет и открой страницу заново.', creating: 'Создаём комнату...', waitJoin: n => 'Ждём, когда войдёт ' + n + '...',
    code4: 'Код состоит из 4 символов.', connecting: 'Подключение...', slow: 'Соединение медленное или не удалось... Проверь код или попробуйте Wi-Fi.',
    connected: n => 'Вы подключены: ' + n + '!', discPlay: 'Связь потеряна — продолжай один и переключайся между героями', disc: 'Связь потеряна' } };
const t = (k, ...a) => { const v = STR[lang][k] ?? STR.ar[k]; return typeof v === 'function' ? v(...a) : v; };
const loc = (d, k) => (lang === 'ru' && d.ru ? d.ru[k] : d[k]);
const introOf = d => (lang === 'ru' && d.ru ? d.intro.map((x, i) => [x[0], d.ru.intro[i]]) : d.intro);
const ENDING_WHO = ['m', 'y', 'm', 'y', 'm'];

// ---------- sound ----------
let ac = null;
function tone(f, d, type = 'square', v = 0.05, f2 = 0, at = 0) {
  const t0 = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
  g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + d + 0.02);
}
function sfx(n) {
  if (!save.sound) return;
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    switch (n) {
      case 'jump': tone(330, 0.12, 'square', 0.035, 620); break;
      case 'jump2': tone(520, 0.14, 'triangle', 0.05, 980); break;
      case 'leaf': [880, 1175, 1568].forEach((f, i) => tone(f, 0.12, 'triangle', 0.06, 0, i * 0.07)); break;
      case 'key': [660, 990].forEach((f, i) => tone(f, 0.15, 'triangle', 0.06, 0, i * 0.08)); break;
      case 'die': tone(400, 0.4, 'sawtooth', 0.04, 80); break;
      case 'gate': tone(180, 0.12, 'triangle', 0.06, 120); break;
      case 'break': tone(140, 0.25, 'sawtooth', 0.06, 50); tone(90, 0.3, 'square', 0.03, 40); break;
      case 'spring': tone(200, 0.25, 'sine', 0.08, 900); break;
      case 'stomp': tone(250, 0.12, 'square', 0.05, 90); break;
      case 'lever': tone(300, 0.08, 'square', 0.04); tone(450, 0.08, 'square', 0.04, 0, 0.06); break;
      case 'cp': [523, 659, 784].forEach((f, i) => tone(f, 0.1, 'triangle', 0.05, 0, i * 0.06)); break;
      case 'win': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.18, 'triangle', 0.06, 0, i * 0.11)); break;
      case 'tap': tone(700, 0.05, 'triangle', 0.03); break;
    }
  } catch (e) {}
}

// ---------- input ----------
const inp = { l: false, r: false, j: false, a: false };
let prevJ = false, prevA = false, swapReq = false;
const KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'j', KeyW: 'j', Space: 'j', KeyX: 'a', KeyE: 'a', KeyK: 'a', ShiftLeft: 'a' };
addEventListener('keydown', e => {
  if (KEYS[e.code]) { inp[KEYS[e.code]] = true; if (state === 'play') e.preventDefault(); }
  if (e.code === 'KeyQ' || e.code === 'Tab') { swapReq = true; e.preventDefault(); }
  if ((e.code === 'Enter' || e.code === 'Space') && dialog) { advanceDialog(); e.preventDefault(); }
  if (e.code === 'Escape' && state === 'play') togglePause();
});
addEventListener('keyup', e => { if (KEYS[e.code]) inp[KEYS[e.code]] = false; });
function bindPad(id, key) {
  const el = $(id), ids = new Set();
  const set = () => { const on = ids.size > 0; if (key === 's') { if (on && !inp.s) swapReq = true; inp.s = on; } else inp[key] = on; el.classList.toggle('on', on); };
  el.addEventListener('pointerdown', e => { e.preventDefault(); ids.add(e.pointerId); try { el.setPointerCapture(e.pointerId); } catch (_) {} set(); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(ev, e => { ids.delete(e.pointerId); set(); });
}
bindPad('bL', 'l'); bindPad('bR', 'r'); bindPad('bJ', 'j'); bindPad('bA', 'a'); bindPad('bS', 's');
addEventListener('blur', () => { inp.l = inp.r = inp.j = inp.a = false; });

// ---------- game state ----------
let state = 'demo';            // demo | play | win
let mode = 'solo';             // solo | online
let net = null;                // { peer, conn, host, me, open }
let L = null, lt = 0, active = 'y', paused = false, dialog = null;
let P = {};                    // players by key
let parts = [], amb = [];
const cam = { x: 0, y: 0, s: 1, vw: 0, vh: 0 };
let staticCv = null, hintText = '';

const isLocal = k => mode !== 'online' || (net && net.me === k);
const crateOwner = () => mode !== 'online' || (net && net.me === 'y');
const me = () => (mode === 'online' && net ? net.me : active);

const pp = t => { const f = ((t % 2) + 2) % 2; return f < 1 ? f : 2 - f; };
const ov = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const ovTile = (a, c, r) => a.x < (c + 1) * T - 0.01 && a.x + a.w > c * T + 0.01 && a.y < (r + 1) * T - 0.01 && a.y + a.h > r * T + 0.01;
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

function tileAt(c, r) {
  if (c < 0 || c >= L.W) return '#';
  if (r < 0 || r >= L.H) return '.';
  return L.grid[r][c];
}
function solidCh(ch) {
  switch (ch) {
    case '#': case 'I': case 'X': case 'D': case 'B': return true;
    case 'P': return !L.pressed.p;
    case 'Q': return !L.pressed.q;
    case 'L': return !L.lev.l;
    case 'O': return L.lev.l;
    case 'J': return !L.lev.j;
  }
  return false;
}
const blocks = (ch, c, r, pre) => solidCh(ch) && !(GATES.has(ch) && ovTile(pre, c, r));

// ---------- level loading ----------
function loadLevel(n) {
  const d = LEVELS[n];
  const grid = d.rows.map(r => r.split(''));
  const lv = { n, d, W: d.w, H: d.h, grid, world: d.world, crates: [], enemies: [], movers: [], leaves: [], keys: [], cps: [], signs: [], levers: [], plates: [],
    exit: null, spawn: {}, lev: { l: false, j: false }, keyN: 0, got: new Set(), keyGot: new Set(), cp: -1, won: false, pressed: { p: false, q: false }, springT: {} };
  const rawSolid = ch => '#IXDPQLJB'.includes(ch);
  let si = 0;
  for (let r = 0; r < d.h; r++) for (let c = 0; c < d.w; c++) {
    const ch = grid[r][c], cxp = c * T + T / 2, foot = (r + 1) * T;
    let clear = true;
    switch (ch) {
      case '1': lv.spawn.y = { x: cxp, y: foot }; break;
      case '2': lv.spawn.m = { x: cxp, y: foot }; break;
      case 'C': lv.crates.push({ id: lv.crates.length, x: c * T, y: r * T, w: T, h: T, vx: 0, vy: 0, x0: c * T, y0: r * T, ddx: 0 }); break;
      case 'e': {
        let a = c, b = c;
        while (a > c - 4 && !rawSolid(grid[r][a - 1] || '#') && rawSolid((grid[r + 1] || [])[a - 1] || '.')) a--;
        while (b < c + 4 && !rawSolid(grid[r][b + 1] || '#') && rawSolid((grid[r + 1] || [])[b + 1] || '.')) b++;
        lv.enemies.push({ id: lv.enemies.length, x0: a * T + 3, x1: (b + 1) * T - 3 - 26, x: cxp, y: foot - 20, w: 26, h: 20, dead: false, face: 1, ph: hash(c, r) * 2 });
        break;
      }
      case 'M': {
        let e = c + 1; while (e < d.w && grid[r][e] !== '|') e++;
        lv.movers.push({ x0: c * T, y0: r * T, dx: (e - c) * T, dy: 0, x: c * T, y: r * T, w: 2 * T, h: 12, ddx: 0, ddy: 0, isMover: true });
        break;
      }
      case 'm': {
        let e = r - 1; while (e > 0 && grid[e][c] !== '|') e--;
        lv.movers.push({ x0: c * T, y0: r * T, dx: 0, dy: (e - r) * T, x: c * T, y: r * T, w: 2 * T, h: 12, ddx: 0, ddy: 0, isMover: true });
        break;
      }
      case '*': lv.leaves.push({ id: lv.leaves.length, x: cxp, y: r * T + T / 2 }); break;
      case 'K': lv.keys.push({ id: lv.keys.length, x: cxp, y: r * T + T / 2 }); break;
      case 'S': lv.cps.push({ id: lv.cps.length, x: cxp, y: foot }); break;
      case 'E': lv.exit = { x: cxp, y: foot }; break;
      case '?': lv.signs.push({ x: cxp, y: foot, i: si++ }); break;
      case 'l': case 'j': lv.levers.push({ x: cxp, y: foot, k: ch }); break;
      case 'p': case 'q': lv.plates.push({ x: c * T + 2, y: foot - 5, w: T - 4, h: 5, k: ch, down: false }); break;
      default: clear = false;
    }
    if (clear) grid[r][c] = '.';
  }
  for (const row of grid) for (let c = 0; c < row.length; c++) if (row[c] === '|') row[c] = '.';
  return lv;
}

function mkPlayer(k) {
  const s = L.spawn[k], w = k === 'y' ? 22 : 20;
  return { k, w, h: 38, x: s.x - w / 2, y: s.y - 38, vx: 0, vy: 0, face: 1, ground: false, stand: null, jumps: 0, coyote: 0, jbuf: 0,
    dead: 0, inv: 60, anim: 0, push: false, glide: false, spring: false, punch: 0, ddx: 0, px: 0, isP: true, rx: s.x - w / 2, ry: s.y - 38, tx: 0, ty: 0 };
}

function startLevel(n, opts = {}) {
  L = loadLevel(n); lt = 0; parts = [];
  P = { y: mkPlayer('y'), m: mkPlayer('m') };
  for (const k in P) { P[k].tx = P[k].x; P[k].ty = P[k].y; }
  buildStatic(); initAmbient();
  const f = P[me()]; cam.x = f.x - cam.vw / 2; cam.y = f.y - cam.vh * 0.55; clampCam();
  state = opts.demo ? 'demo' : 'play';
  if (opts.demo) return;
  document.body.classList.add('playing');
  showScreen(null); paused = false;
  $('hud').classList.remove('hide'); $('pad').classList.remove('hide');
  $('bS').classList.toggle('hide', mode === 'online');
  $('hName').textContent = (n + 1) + ' · ' + loc(L.d, 'name');
  $('hKeys').classList.toggle('hide', L.keys.length === 0);
  updHud(); updPadLabels();
  if (mode === 'online' && net && !opts.remote) send({ t: 'go', n });
  showDialog(introOf(L.d), () => toast(loc(L.d, 'mission'), 2600));
}

function respawn(p) {
  const cp = L.cp >= 0 ? L.cps[L.cp] : null;
  const base = cp ? { x: cp.x + (p.k === 'y' ? -14 : 14), y: cp.y } : L.spawn[p.k];
  p.x = base.x - p.w / 2; p.y = base.y - p.h; p.vx = p.vy = 0; p.inv = 90; p.stand = null; p.ground = false;
}
function die(p) {
  if (p.dead || p.inv > 0) return;
  p.dead = 50; sfx('die'); burst(p.x + p.w / 2, p.y + p.h / 2, p.k === 'y' ? '#3b3f4d' : '#f6f2ea', 16, 3);
}

// ---------- collision ----------
function platforms(e) {
  const out = L.movers.slice();
  for (const cr of L.crates) if (cr !== e) out.push(cr);
  if (e.isP) { const o = P[other(e.k)]; if (o && !o.dead) out.push(o); }
  return out;
}
function moveX(e, dx) {
  if (!dx) return null;
  const pre = { x: e.x, y: e.y, w: e.w, h: e.h };
  e.x += dx;
  let hit = null;
  const r0 = Math.floor((e.y + 0.01) / T), r1 = Math.floor((e.y + e.h - 0.01) / T);
  const c = dx > 0 ? Math.floor((e.x + e.w - 0.01) / T) : Math.floor(e.x / T);
  for (let r = r0; r <= r1; r++) {
    const ch = tileAt(c, r);
    if (blocks(ch, c, r, pre)) { e.x = dx > 0 ? c * T - e.w : (c + 1) * T; hit = { ch, c, r }; break; }
  }
  for (const cr of L.crates) {
    if (cr === e || !ov(e, cr) || ov(pre, cr)) continue;
    if (e.isP && e.k === 'y' && crateOwner() && e.ground && !(cr.lock > 0)) {
      const need = dx > 0 ? e.x + e.w - cr.x : e.x - (cr.x + cr.w), c0 = cr.x + cr.w / 2;
      moveX(cr, need); cr.pushed = 3; e.push = true;
      const c1 = cr.x + cr.w / 2;
      for (const pl of L.plates) {   // crates click into place on a plate
        const pc = pl.x + pl.w / 2;
        if (Math.abs(cr.y + cr.h - (pl.y + pl.h)) < 6 && (c0 - pc) * (c1 - pc) <= 0 && c0 !== c1) { moveX(cr, pc - c1); cr.lock = 45; sfx('gate'); }
      }
    }
    if (ov(e, cr)) { e.x = dx > 0 ? cr.x - e.w : cr.x + cr.w; hit = hit || { crate: cr }; }
  }
  return hit;
}
function moveY(e, dy) {
  const pre = { x: e.x, y: e.y, w: e.w, h: e.h };
  e.y += dy;
  let res = null;
  const c0 = Math.floor((e.x + 0.01) / T), c1 = Math.floor((e.x + e.w - 0.01) / T);
  if (dy > 0) {
    const r = Math.floor((e.y + e.h - 0.01) / T);
    for (let c = c0; c <= c1; c++) {
      const ch = tileAt(c, r);
      if (blocks(ch, c, r, pre) || (ch === '=' && pre.y + pre.h <= r * T + 0.5)) { e.y = r * T - e.h; res = { land: true, ch, c, r }; break; }
    }
  } else if (dy < 0) {
    const r = Math.floor(e.y / T);
    for (let c = c0; c <= c1; c++) if (blocks(tileAt(c, r), c, r, pre)) { e.y = (r + 1) * T; res = { head: true }; break; }
  }
  if (dy >= 0) {
    for (const pl of platforms(e)) {
      const top = pl.y;
      if (e.x + e.w > pl.x + 1 && e.x < pl.x + pl.w - 1 && pre.y + pre.h <= top + 1 && e.y + e.h >= top) { e.y = top - e.h; res = { land: true, on: pl }; }
    }
  } else {
    for (const cr of L.crates) if (cr !== e && ov(e, cr) && pre.y >= cr.y + cr.h - 1) { e.y = cr.y + cr.h; res = { head: true }; }
  }
  return res;
}

// ---------- update ----------
function ctlFor(k) {
  if (dialog || paused || state !== 'play') return null;
  if (mode === 'online' ? net.me !== k : active !== k) return null;
  return { l: inp.l, r: inp.r, j: inp.j, a: inp.a, jE: inp.j && !prevJ, aE: inp.a && !prevA };
}

function updatePlayer(p, ctl) {
  p.px = p.x;
  if (p.dead) { if (--p.dead === 0) respawn(p); return; }
  if (p.inv > 0) p.inv--;
  if (p.punch > 0) p.punch--;
  const s = p.stand;
  if (s) { if (s.isMover) { p.y = s.y - p.h; moveX(p, s.ddx); } else if (s.ddx) moveX(p, s.ddx); }
  const under = p.ground ? tileAt(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h + 2) / T)) : '';
  const ice = under === 'I';
  const max = p.push ? 1.8 : 3.2, acc = ice ? 0.12 : p.ground ? 0.7 : 0.5, fr = ice ? 0.035 : p.ground ? 0.8 : 0.3;
  const dir = ctl ? (ctl.r ? 1 : 0) - (ctl.l ? 1 : 0) : 0;
  if (dir) { if (Math.abs(p.vx) > max && Math.sign(p.vx) === dir) p.vx = dir * Math.max(max, Math.abs(p.vx) - 0.3); else { p.vx += dir * acc; if (Math.abs(p.vx) > max) p.vx = Math.sign(p.vx) * max; } p.face = dir; }
  else if (Math.abs(p.vx) <= fr) p.vx = 0; else p.vx -= Math.sign(p.vx) * fr;

  if (p.ground) { p.coyote = 6; p.jumps = 0; p.spring = false; } else if (p.coyote > 0) p.coyote--;
  if (ctl && ctl.jE) p.jbuf = 7; else if (p.jbuf > 0) p.jbuf--;
  if (p.jbuf > 0 && p.coyote > 0) {
    p.vy = -JUMP; p.coyote = 0; p.jbuf = 0; p.ground = false; p.stand = null; sfx('jump');
  } else if (ctl && ctl.jE && p.k === 'm' && !p.ground && p.jumps < 1) {
    p.vy = -JUMP2; p.jumps++; p.jbuf = 0; p.spring = false; sfx('jump2');
    burst(p.x + p.w / 2, p.y + p.h, '#ffffff', 8, 2);
  }
  if (ctl && !ctl.j && p.vy < -4 && !p.spring) p.vy = -4;
  p.vy += GRAV;
  p.glide = p.k === 'm' && !!ctl && ctl.j && p.vy > 1.4 && !p.ground;
  if (p.glide) p.vy = Math.min(p.vy, 1.4);
  if (p.vy > MAXFALL) p.vy = MAXFALL;

  p.push = false;
  const hx = moveX(p, p.vx);
  if (hx) {
    if (hx.ch === 'D' && L.keyN > 0) emit({ t: 'door', cells: flood(hx.c, hx.r, 'D') });
    if (!p.push) p.vx = 0;
  }
  const vyIn = p.vy;
  p.ground = false; p.stand = null;
  const hy = moveY(p, p.vy);
  if (hy && hy.land) {
    p.ground = true; p.stand = hy.on || null; p.vy = 0;
    if (vyIn > 7) burst(p.x + p.w / 2, p.y + p.h, '#d8c2a0', 6, 1.5);
    if (hy.ch === 'B') { p.vy = -SPRING; p.spring = true; p.ground = false; p.stand = null; L.springT[hy.c + ',' + hy.r] = lt; sfx('spring'); }
  } else if (hy && hy.head) p.vy = 0;
  p.anim += p.ground ? Math.abs(p.vx) * 0.16 : 0.1;

  // actions
  if (ctl && ctl.aE) {
    const lv = L.levers.find(v => Math.abs(v.x - (p.x + p.w / 2)) < 26 && Math.abs(v.y - (p.y + p.h)) < 20);
    if (lv) emit({ t: 'lever', k: lv.k, v: !L.lev[lv.k] });
    else if (p.k === 'y') {
      p.punch = 12;
      const c = Math.floor((p.face > 0 ? p.x + p.w + 8 : p.x - 8) / T);
      for (let r = Math.floor(p.y / T); r <= Math.floor((p.y + p.h - 1) / T); r++)
        if (tileAt(c, r) === 'X') { emit({ t: 'break', cells: flood(c, r, 'X') }); break; }
    }
  }
  hazards(p);
}

function flood(c, r, ch) {
  const out = [], seen = new Set(), st = [[c, r]];
  while (st.length) {
    const [a, b] = st.pop(), k = a + ',' + b;
    if (seen.has(k) || tileAt(a, b) !== ch || a < 0 || a >= L.W) continue;
    seen.add(k); out.push([a, b]);
    st.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]);
  }
  return out;
}

function hazards(p) {
  if (p.dead) return;
  const fy = p.y + p.h - 3, r = Math.floor(fy / T);
  for (const fx of [p.x + 5, p.x + p.w - 5]) {
    if (tileAt(Math.floor(fx / T), r) === '^' && fy - r * T > 14) return die(p);
  }
  const wx = p.x + p.w / 2, wy = p.y + p.h - 10, wr = Math.floor(wy / T);
  if (tileAt(Math.floor(wx / T), wr) === '~' && wy - wr * T > 6) { burst(wx, wr * T + 8, '#7cc4e8', 14, 3); p.inv = 0; return die(p); }
  if (p.y > L.H * T + 40) { p.inv = 0; die(p); }
}

function interact(p) {
  if (p.dead) return;
  const cxp = p.x + p.w / 2, cyp = p.y + p.h / 2;
  for (const lf of L.leaves) if (!L.got.has(lf.id) && Math.abs(lf.x - cxp) < 22 && Math.abs(lf.y - cyp) < 28) emit({ t: 'leaf', id: lf.id });
  for (const k of L.keys) if (!L.keyGot.has(k.id) && Math.abs(k.x - cxp) < 22 && Math.abs(k.y - cyp) < 28) emit({ t: 'key', id: k.id });
  for (const c of L.cps) if (L.cp !== c.id && Math.abs(c.x - cxp) < 20 && Math.abs(c.y - (p.y + p.h)) < 40) emit({ t: 'cp', id: c.id });
  for (const en of L.enemies) {
    if (en.dead) continue;
    const box = { x: en.x + 3, y: en.y + 4, w: en.w - 6, h: en.h - 4 };
    if (!ov(p, box)) continue;
    if (p.vy > 0 && p.y + p.h - p.vy <= en.y + 12) { p.vy = -9; p.spring = true; emit({ t: 'kill', id: en.id }); }
    else die(p);
  }
}

function signHint() {
  const p = P[me()]; let tx = '';
  if (p && !p.dead) {
    const cxp = p.x + p.w / 2;
    for (const s of L.signs) if (Math.abs(s.x - cxp) < 40 && Math.abs(s.y - (p.y + p.h)) < 50) tx = loc(L.d, 'signs')[s.i] || '';
    if (!tx) for (const v of L.levers) if (Math.abs(v.x - cxp) < 30 && Math.abs(v.y - (p.y + p.h)) < 24) tx = t('lever');
  }
  if (tx !== hintText) { hintText = tx; $('hint').textContent = tx; $('hint').classList.toggle('hide', !tx); }
}

function updateWorld() {
  lt++;
  for (const m of L.movers) {
    const len = Math.abs(m.dx || m.dy), ph = pp(lt * 1.1 / len);
    const nx = m.x0 + m.dx * ph, ny = m.y0 + m.dy * ph;
    m.ddx = nx - m.x; m.ddy = ny - m.y; m.x = nx; m.y = ny;
  }
  for (const en of L.enemies) {
    if (en.dead) continue;
    const len = Math.max(1, en.x1 - en.x0), nx = en.x0 + len * pp(lt * 0.9 / len + en.ph);
    if (nx !== en.x) en.face = nx > en.x ? 1 : -1;
    en.x = nx;
  }
  // plates
  const bodies = [...L.crates];
  for (const k in P) if (!P[k].dead) bodies.push(P[k]);
  const was = { ...L.pressed }; L.pressed.p = L.pressed.q = false;
  for (const pl of L.plates) {
    pl.down = bodies.some(b => b.x + b.w > pl.x + 3 && b.x < pl.x + pl.w - 3 && Math.abs(b.y + b.h - (pl.y + pl.h)) < 6);
    if (pl.down) L.pressed[pl.k] = true;
  }
  if (was.p !== L.pressed.p || was.q !== L.pressed.q) sfx('gate');

  for (const k in P) {
    const p = P[k];
    if (isLocal(k)) updatePlayer(p, ctlFor(k));
    else {
      p.px = p.x; p.x += (p.tx - p.x) * 0.35; p.y += (p.ty - p.y) * 0.35;
      if (Math.abs(p.tx - p.x) > 200 || Math.abs(p.ty - p.y) > 200) { p.x = p.tx; p.y = p.ty; }
      p.anim += Math.abs(p.vx) * 0.16;
    }
    p.ddx = p.x - p.px;
  }
  if (crateOwner()) for (const cr of L.crates) {
    const ox = cr.x;
    cr.vy = Math.min(cr.vy + GRAV, MAXFALL);
    const h = moveY(cr, cr.vy);
    if (h && (h.land || h.head)) { if (h.on && h.on.isMover) moveX(cr, h.on.ddx); cr.vy = 0; }
    if (cr.y > L.H * T + 60) { cr.x = cr.x0; cr.y = cr.y0; cr.vy = 0; }
    if (cr.pushed > 0) cr.pushed--;
    if (cr.lock > 0) cr.lock--;
    cr.ddx = cr.x - ox;
  }
  for (const k in P) if (isLocal(k)) interact(P[k]);

  // exit
  const ex = L.exit;
  if (!L.won && ['y', 'm'].every(k => { const p = P[k]; return !p.dead && Math.abs(p.x + p.w / 2 - ex.x) < 36 && Math.abs(p.y + p.h - ex.y) < 30; })) emit({ t: 'win' });

  if (swapReq) { swapReq = false; if (mode === 'solo' && state === 'play' && !dialog && !paused) { active = other(active); sfx('tap'); updPadLabels(); } }
  prevJ = inp.j; prevA = inp.a;
  signHint();
  if (mode === 'online' && net && net.open && lt % 3 === 0) {
    const p = P[net.me];
    const msg = { t: 'st', n: L.n, x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10, vx: Math.round(p.vx * 10) / 10, f: p.face, d: p.dead ? 1 : 0, g: p.glide ? 1 : 0, gr: p.ground ? 1 : 0, pu: p.punch > 0 ? 1 : 0, lt };
    if (net.me === 'y') msg.cr = L.crates.map(c => [Math.round(c.x), Math.round(c.y)]);
    send(msg);
  }
}

// ---------- events (shared between both players) ----------
function emit(ev) { ev.n = L.n; applyEv(ev); if (mode === 'online' && net && net.open) send({ t: 'ev', ev }); }
function applyEv(ev) {
  if (!L || ev.n !== L.n) return;
  switch (ev.t) {
    case 'leaf': { if (L.got.has(ev.id)) return; L.got.add(ev.id); const l = L.leaves[ev.id]; burst(l.x, l.y, '#f6c35a', 18, 3); sfx('leaf'); break; }
    case 'key': { if (L.keyGot.has(ev.id)) return; L.keyGot.add(ev.id); L.keyN++; const k = L.keys[ev.id]; burst(k.x, k.y, '#f6c35a', 14, 3); sfx('key'); toast(t('key'), 1400); break; }
    case 'door': {
      if (!ev.cells.length || !ev.cells.every(([c, r]) => tileAt(c, r) === 'D')) return;
      for (const [c, r] of ev.cells) { L.grid[r][c] = '.'; burst(c * T + 16, r * T + 16, '#8a8f9c', 4, 2); }
      L.keyN = Math.max(0, L.keyN - 1); sfx('gate'); break;
    }
    case 'lever': if (L.lev[ev.k] === ev.v) return; L.lev[ev.k] = ev.v; sfx('lever'); break;
    case 'break':
      if (!ev.cells.some(([c, r]) => tileAt(c, r) === 'X')) return;
      for (const [c, r] of ev.cells) { L.grid[r][c] = '.'; burst(c * T + 16, r * T + 16, '#9a8a7a', 7, 3.5); }
      sfx('break'); shake = 8; break;
    case 'kill': { const en = L.enemies[ev.id]; if (!en || en.dead) return; en.dead = true; burst(en.x + 13, en.y + 10, '#ffffff', 12, 2.5); sfx('stomp'); break; }
    case 'cp': if (L.cp === ev.id) return; L.cp = ev.id; sfx('cp'); break;
    case 'win': if (L.won) return; L.won = true; finishLevel(); break;
  }
  updHud();
}

function finishLevel() {
  sfx('win'); state = 'win';
  const n = L.n, got = L.got.size;
  save.leaves[n] = Math.max(save.leaves[n] || 0, got);
  save.unlocked = Math.max(save.unlocked, Math.min(n + 2, LEVELS.length)); persist();
  for (let i = 0; i < 40; i++) parts.push({ x: L.exit.x + (Math.random() - .5) * 60, y: L.exit.y - 40, vx: (Math.random() - .5) * 5, vy: -Math.random() * 6 - 2, life: 80, c: ['#f6c35a', '#e0812b', '#c9472b'][i % 3], s: 4, g: 0.12 });
  setTimeout(() => {
    if (n === LEVELS.length - 1) showDialog(ENDING_WHO.map((k, i) => [k, t('ending')[i]]), () => showWin(n, got));
    else showWin(n, got);
  }, 900);
}

// ---------- particles & ambient ----------
let shake = 0;
function burst(x, y, c, n, sp) {
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = Math.random() * sp + 0.5; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 30 + Math.random() * 20, c, s: 2 + Math.random() * 3, g: 0.15 }); }
}
function initAmbient() {
  amb = [];
  const n = L.world === 1 ? 70 : L.world === 2 ? 26 : 30;
  for (let i = 0; i < n; i++) amb.push({ x: Math.random(), y: Math.random(), s: Math.random() * 0.6 + 0.4, ph: Math.random() * 6.28 });
}

// ---------- camera ----------
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
  cam.dpr = dpr; cam.s = Math.min(h / (10.5 * T), w / (9 * T)); cam.vw = w / cam.s; cam.vh = h / cam.s;
}
function clampCam() {
  const W = L.W * T, H = L.H * T;
  cam.x = W <= cam.vw ? (W - cam.vw) / 2 : Math.max(0, Math.min(W - cam.vw, cam.x));
  cam.y = H <= cam.vh ? H - cam.vh : Math.max(0, Math.min(H - cam.vh, cam.y));
}
function updCam() {
  if (state === 'demo') { cam.x = (L.W * T - cam.vw) * (0.5 - 0.5 * Math.cos(lt / 900)); cam.y = L.H * T; clampCam(); return; }
  const p = P[me()];
  const tx = p.x + p.w / 2 - cam.vw / 2 + p.face * 30, ty = p.y + p.h / 2 - cam.vh * 0.55;
  cam.x += (tx - cam.x) * 0.1; cam.y += (ty - cam.y) * 0.1; clampCam();
}

// ---------- drawing: palettes ----------
const PAL = [
  { sky: ['#f2a65a', '#fbe2b0'], far: '#c98a6a', mid: '#a5563a', dirt: '#8a5a3b', dirt2: '#6e4429', top: '#c98a2e', top2: '#e8b04a', spike: '#5b4a3a', water: '#5aa7c8', trees: ['#e0812b', '#c9472b', '#f2b233', '#b8621e'], bug: '#7a4a28' },
  { sky: ['#8dbfe6', '#eaf5fc'], far: '#b8cbe0', mid: '#7f97b3', dirt: '#6b7a90', dirt2: '#55627a', top: '#f4f8ff', top2: '#d4e4f4', spike: '#9fc6dd', water: '#4f8fc0', trees: ['#2f5d50', '#3b6d5e', '#284f45'], bug: '#3f6fa8' },
  { sky: ['#15173a', '#45305e'], far: '#2a2348', mid: '#1d1835', dirt: '#4a4060', dirt2: '#3a3150', top: '#5f7f4f', top2: '#7a9a5f', spike: '#8a86a0', water: '#3a5a9a', trees: ['#ffb347', '#ff8f3a'], bug: '#7a4aa0' },
  { sky: ['#e0704b', '#ffd39a'], far: '#9a5a7a', mid: '#7a3f52', dirt: '#8a5a3b', dirt2: '#6e4429', top: '#c06a2a', top2: '#e08a3a', spike: '#5b4a3a', water: '#5a8ab8', trees: ['#d9602a', '#b8401e', '#f0a030'], bug: '#7a4a28' }];

function buildStatic() {
  staticCv = document.createElement('canvas');
  staticCv.width = L.W * T; staticCv.height = L.H * T;
  const g = staticCv.getContext('2d'), pal = PAL[L.world];
  for (let r = 0; r < L.H; r++) for (let c = 0; c < L.W; c++) {
    const ch = L.grid[r][c], x = c * T, y = r * T;
    if (ch === '#' || ch === 'I') {
      const ice = ch === 'I';
      g.fillStyle = ice ? '#9fd6ee' : pal.dirt; g.fillRect(x, y, T, T);
      if (ice) { g.fillStyle = '#d6f1fb'; g.fillRect(x + 4, y + 6, 12, 3); g.fillRect(x + 18, y + 16, 8, 2); g.fillStyle = '#7fbfdc'; g.fillRect(x, y + T - 3, T, 3); }
      else if (L.world === 2) { g.fillStyle = pal.dirt2; g.fillRect(x, y + 15, T, 2); g.fillRect(x + (r % 2 ? 8 : 22), y, 2, 15); g.fillRect(x + (r % 2 ? 24 : 6), y + 17, 2, 15); }
      else for (let i = 0; i < 3; i++) { g.fillStyle = pal.dirt2; const a = hash(c * 3 + i, r); g.fillRect(x + a * 26 + 2, y + hash(r * 5 + i, c) * 24 + 4, 4, 3); }
      const up = r > 0 ? L.grid[r - 1][c] : '#';
      if (!STATIC.has(up) && !ice) {
        g.fillStyle = pal.top; g.fillRect(x, y, T, 8);
        g.fillStyle = pal.top2; for (let i = 0; i < 4; i++) g.fillRect(x + i * 8 + 1, y + 7, 6, 3 + (hash(c, i) * 4 | 0));
        if (L.world === 0 || L.world === 3) { g.fillStyle = pal.trees[(c + r) % pal.trees.length]; if (hash(c, r) > 0.6) g.fillRect(x + hash(r, c) * 24, y - 2, 5, 3); }
      }
    } else if (ch === '=') {
      g.fillStyle = '#7a4e2c'; g.fillRect(x, y, T, 10); g.fillStyle = '#9c6a3e'; g.fillRect(x, y, T, 3);
      g.fillStyle = '#4a2e18'; g.fillRect(x + 4, y + 4, 2, 2); g.fillRect(x + 26, y + 4, 2, 2); g.fillRect(x + T - 1, y, 1, 10);
    } else if (ch === '^') {
      g.fillStyle = pal.spike;
      for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + i * 10.6, y + T); g.lineTo(x + i * 10.6 + 5.3, y + 12); g.lineTo(x + i * 10.6 + 10.6, y + T); g.fill(); }
      g.fillStyle = '#ffffff66'; for (let i = 0; i < 3; i++) g.fillRect(x + i * 10.6 + 4.5, y + 15, 1.5, 6);
    }
  }
}

function drawBg(W, H) {
  const pal = PAL[L.world];
  const gr = cx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, pal.sky[0]); gr.addColorStop(1, pal.sky[1]);
  cx.fillStyle = gr; cx.fillRect(0, 0, W, H);
  const s = cam.s, t = lt / 60;
  if (L.world === 2) {
    for (let i = 0; i < 60; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * H * 0.6; cx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t + i)); cx.fillStyle = '#fff'; cx.fillRect(x, y, 2, 2); }
    cx.globalAlpha = 1; cx.fillStyle = '#fff6d8'; cx.beginPath(); cx.arc(W * 0.8, H * 0.18, 30 * s, 0, 7); cx.fill();
  } else if (L.world !== 1) { cx.fillStyle = '#fff3c4aa'; cx.beginPath(); cx.arc(W * 0.78, H * 0.2, 40 * s, 0, 7); cx.fill(); }
  // far hills
  const base = H * 0.62 - (cam.y - (L.H * T - cam.vh)) * s * 0.1;
  cx.fillStyle = pal.far;
  cx.beginPath(); cx.moveTo(0, H);
  for (let x = 0; x <= W + 20; x += 20) { const wx = x / s + cam.x * 0.15; cx.lineTo(x, base - (Math.sin(wx / 90) * 40 + Math.sin(wx / 37) * 18 + 60) * s); }
  cx.lineTo(W, H); cx.fill();
  if (L.world === 1) { // snow caps
    cx.fillStyle = '#ffffffaa';
    for (let x = 0; x <= W; x += 20) { const wx = x / s + cam.x * 0.15, hh = (Math.sin(wx / 90) * 40 + Math.sin(wx / 37) * 18 + 60); if (hh > 85) cx.fillRect(x, base - hh * s, 20, 10 * s); }
  }
  // mid layer
  const par = 0.4, step = 70, off = cam.x * par, i0 = Math.floor(off / step) - 1, i1 = i0 + Math.ceil(cam.vw / step) + 3;
  const mbase = H * 0.8 - (cam.y - (L.H * T - cam.vh)) * s * 0.3;
  for (let i = i0; i < i1; i++) {
    const x = (i * step - off + hash(i, 7) * 30) * s, hh = (60 + hash(i, 3) * 70) * s;
    if (L.world === 1) {
      cx.fillStyle = pal.trees[i & 1 ? 1 : 0];
      for (let k = 0; k < 3; k++) { cx.beginPath(); cx.moveTo(x - (22 - k * 5) * s, mbase - k * hh / 3.2); cx.lineTo(x, mbase - hh - k * 6 * s); cx.lineTo(x + (22 - k * 5) * s, mbase - k * hh / 3.2); cx.fill(); }
      cx.fillStyle = '#ffffffcc'; cx.beginPath(); cx.moveTo(x - 8 * s, mbase - hh * 0.8); cx.lineTo(x, mbase - hh - 4 * s); cx.lineTo(x + 8 * s, mbase - hh * 0.8); cx.fill();
    } else if (L.world === 2) {
      cx.fillStyle = pal.mid; const w = (40 + hash(i, 4) * 30) * s;
      cx.fillRect(x - w / 2, mbase - hh, w, hh + 400 * s);
      cx.beginPath(); cx.moveTo(x - w / 2 - 6 * s, mbase - hh); cx.lineTo(x, mbase - hh - 26 * s); cx.lineTo(x + w / 2 + 6 * s, mbase - hh); cx.fill();
      cx.fillStyle = '#ffcf6a'; if (hash(i, 9) > 0.3) cx.fillRect(x - 6 * s, mbase - hh * 0.6, 8 * s, 10 * s);
      cx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 2 + i); cx.fillStyle = '#ffb347'; cx.beginPath(); cx.arc(x + w / 2, mbase - hh + 14 * s, 14 * s, 0, 7); cx.fill(); cx.globalAlpha = 1;
      cx.fillStyle = '#ff9a3a'; cx.fillRect(x + w / 2 - 3 * s, mbase - hh + 8 * s, 6 * s, 10 * s);
    } else {
      cx.fillStyle = '#4a2e1c'; cx.fillRect(x - 4 * s, mbase - hh * 0.6, 8 * s, hh * 0.6 + 300 * s);
      cx.fillStyle = pal.trees[(i % pal.trees.length + pal.trees.length) % pal.trees.length];
      cx.beginPath(); cx.arc(x, mbase - hh * 0.75, 26 * s, 0, 7); cx.arc(x - 18 * s, mbase - hh * 0.55, 20 * s, 0, 7); cx.arc(x + 18 * s, mbase - hh * 0.58, 21 * s, 0, 7); cx.fill();
    }
  }
}

function drawAmbient(W, H) {
  const t = lt / 60;
  for (const a of amb) {
    if (L.world === 1) {
      a.y += 0.0012 * a.s; a.x += Math.sin(t + a.ph) * 0.0004; if (a.y > 1) a.y = 0;
      cx.fillStyle = '#ffffffcc'; cx.fillRect(((a.x * W - cam.x * cam.s * 0.6) % W + W) % W, a.y * H, 3 * a.s, 3 * a.s);
    } else if (L.world === 2) {
      cx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + a.ph)); cx.fillStyle = '#ffe27a';
      const x = ((a.x * W + Math.sin(t * 0.5 + a.ph) * 30 - cam.x * cam.s * 0.8) % W + W) % W;
      cx.beginPath(); cx.arc(x, a.y * H + Math.cos(t + a.ph) * 20, 2.5 * a.s, 0, 7); cx.fill(); cx.globalAlpha = 1;
    } else {
      a.y += 0.0008 * a.s; if (a.y > 1) { a.y = -0.05; a.x = Math.random(); }
      const x = ((a.x * W + Math.sin(t + a.ph) * 40 - cam.x * cam.s * 0.7) % W + W) % W;
      cx.save(); cx.translate(x, a.y * H); cx.rotate(t * a.s + a.ph); cx.fillStyle = PAL[L.world].trees[Math.floor(a.ph) % 3];
      cx.beginPath(); cx.ellipse(0, 0, 6 * a.s * cam.s, 3 * a.s * cam.s, 0, 0, 7); cx.fill(); cx.restore();
    }
  }
}

function leafPath(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath();
}

function drawDynamicTiles() {
  const pal = PAL[L.world], c0 = Math.max(0, Math.floor(cam.x / T)), c1 = Math.min(L.W - 1, Math.ceil((cam.x + cam.vw) / T));
  const r0 = Math.max(0, Math.floor(cam.y / T)), r1 = Math.min(L.H - 1, Math.ceil((cam.y + cam.vh) / T));
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    const ch = L.grid[r][c], x = c * T, y = r * T;
    switch (ch) {
      case '~': {
        const top = L.grid[r - 1] && L.grid[r - 1][c] !== '~';
        cx.fillStyle = pal.water + 'cc'; cx.fillRect(x, y + (top ? 8 : 0), T, T - (top ? 8 : 0));
        if (top) { cx.fillStyle = '#ffffffaa'; const w = Math.sin(lt / 15 + c) * 2; cx.fillRect(x, y + 8 + w, T, 2); }
        break;
      }
      case 'X':
        cx.fillStyle = '#9a8a7a'; cx.fillRect(x, y, T, T); cx.fillStyle = '#7a6a5c'; cx.fillRect(x, y + T - 4, T, 4); cx.fillRect(x + T - 3, y, 3, T);
        cx.strokeStyle = '#3e322a'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(x + 6, y + 4); cx.lineTo(x + 14, y + 14); cx.lineTo(x + 10, y + 22); cx.lineTo(x + 18, y + 30);
        cx.moveTo(x + 14, y + 14); cx.lineTo(x + 26, y + 10); cx.stroke(); break;
      case 'D':
        cx.fillStyle = '#6b7080'; cx.fillRect(x, y, T, T); cx.fillStyle = '#8a8f9c'; cx.fillRect(x + 3, y + 3, T - 6, T - 6);
        cx.fillStyle = '#4a4e5a'; cx.fillRect(x + 3, y + 14, T - 6, 3);
        if (L.grid[r + 1] && L.grid[r + 1][c] !== 'D') { cx.fillStyle = '#f6c35a'; cx.beginPath(); cx.arc(x + 16, y + 10, 4, 0, 7); cx.fill(); cx.fillRect(x + 14, y + 12, 4, 8); }
        break;
      case 'P': case 'Q': case 'L': case 'J': case 'O': {
        const k = ch === 'O' ? 'l' : ch.toLowerCase(), solid = solidCh(ch), col = KCOL[k];
        if (ch === 'O') {
          if (solid) { cx.fillStyle = '#8a5a32'; cx.fillRect(x, y, T, 10); cx.fillStyle = col; cx.fillRect(x, y, T, 3); cx.fillStyle = '#5a3a1e'; cx.fillRect(x + 15, y, 2, 10); }
          else { cx.strokeStyle = col + '88'; cx.setLineDash([4, 4]); cx.strokeRect(x + 1, y + 1, T - 2, 8); cx.setLineDash([]); }
        } else if (solid) {
          cx.fillStyle = '#5a3a22'; cx.fillRect(x + 2, y, T - 4, T);
          cx.fillStyle = col; for (let i = 0; i < 3; i++) cx.fillRect(x + 4 + i * 9, y, 6, T);
          cx.fillStyle = '#0003'; cx.fillRect(x + 2, y + 12, T - 4, 4);
        } else { cx.strokeStyle = col + '66'; cx.setLineDash([3, 5]); cx.strokeRect(x + 4, y + 1, T - 8, T - 2); cx.setLineDash([]); }
        break;
      }
      case 'B': {
        const sq = Math.max(0, 1 - (lt - (L.springT[c + ',' + r] ?? -99)) / 12);
        cx.fillStyle = '#efe4cf'; cx.fillRect(x + 11, y + 18 + sq * 4, 10, 14 - sq * 4);
        cx.fillStyle = L.world === 1 ? '#3a8fd0' : '#d9432b';
        cx.beginPath(); cx.ellipse(x + 16, y + 18 + sq * 6, 16, 12 - sq * 5, 0, Math.PI, 0); cx.fill();
        cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x + 10, y + 12 + sq * 6, 3, 0, 7); cx.arc(x + 21, y + 10 + sq * 6, 2.5, 0, 7); cx.fill();
        break;
      }
    }
  }
}

function drawEntities() {
  const t = lt / 60, pal = PAL[L.world];
  for (const pl of L.plates) {
    cx.fillStyle = '#3a2a1a'; cx.fillRect(pl.x - 1, pl.y + 2, pl.w + 2, 4);
    cx.fillStyle = KCOL[pl.k]; cx.fillRect(pl.x + 2, pl.y + (pl.down ? 3 : 0), pl.w - 4, pl.down ? 2 : 5);
  }
  for (const v of L.levers) {
    cx.fillStyle = '#4a3a2a'; cx.fillRect(v.x - 10, v.y - 6, 20, 6);
    const on = L.lev[v.k], a = on ? 0.6 : -0.6;
    cx.save(); cx.translate(v.x, v.y - 5); cx.rotate(a); cx.fillStyle = '#ccc'; cx.fillRect(-2, -20, 4, 20);
    cx.fillStyle = KCOL[v.k]; cx.beginPath(); cx.arc(0, -20, 5, 0, 7); cx.fill(); cx.restore();
  }
  for (const s of L.signs) {
    cx.fillStyle = '#5a3a22'; cx.fillRect(s.x - 2, s.y - 26, 4, 26);
    cx.fillStyle = '#c89a62'; cx.fillRect(s.x - 13, s.y - 34, 26, 18); cx.fillStyle = '#5a3a22';
    cx.font = 'bold 14px sans-serif'; cx.textAlign = 'center'; cx.fillText('?', s.x, s.y - 20);
  }
  for (const c of L.cps) {
    const on = L.cp === c.id;
    cx.fillStyle = '#5a4a3a'; cx.fillRect(c.x - 2, c.y - 44, 3, 44);
    cx.fillStyle = on ? '#f6c35a' : '#b0a49088';
    cx.beginPath(); cx.moveTo(c.x + 1, c.y - 44); cx.lineTo(c.x + 22 + (on ? Math.sin(t * 6) * 3 : 0), c.y - 37); cx.lineTo(c.x + 1, c.y - 30); cx.fill();
  }
  // cabin / exit
  const e = L.exit, arrived = ['y', 'm'].filter(k => Math.abs(P[k].x + P[k].w / 2 - e.x) < 36 && Math.abs(P[k].y + P[k].h - e.y) < 30).length;
  cx.fillStyle = '#6a4228'; cx.fillRect(e.x - 44, e.y - 70, 88, 70);
  cx.fillStyle = '#7d5233'; for (let i = 0; i < 5; i++) cx.fillRect(e.x - 44, e.y - 70 + i * 14, 88, 2);
  cx.fillStyle = '#9b3a22'; cx.beginPath(); cx.moveTo(e.x - 54, e.y - 68); cx.lineTo(e.x, e.y - 108); cx.lineTo(e.x + 54, e.y - 68); cx.fill();
  cx.fillStyle = '#5a1e12'; cx.fillRect(e.x - 54, e.y - 70, 108, 5);
  cx.fillStyle = arrived ? '#ffd97a' : '#3a2416'; cx.fillRect(e.x - 15, e.y - 50, 30, 50);
  cx.fillStyle = '#ffcf6a'; cx.fillRect(e.x + 22, e.y - 54, 14, 14); cx.fillRect(e.x - 36, e.y - 54, 14, 14);
  if (arrived) { cx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 4); cx.fillStyle = '#ffd97a'; cx.beginPath(); cx.arc(e.x, e.y - 30, 50, 0, 7); cx.fill(); cx.globalAlpha = 1; }
  cx.fillStyle = '#fff'; cx.font = 'bold 13px Tajawal,sans-serif'; cx.textAlign = 'center';
  cx.fillText(arrived + ' / 2', e.x, e.y - 112);
  // leaves & keys
  for (const lf of L.leaves) {
    if (L.got.has(lf.id)) continue;
    const by = Math.sin(t * 3 + lf.id) * 3;
    cx.save(); cx.translate(lf.x, lf.y + by); cx.scale(Math.cos(t * 2 + lf.id), 1);
    cx.globalAlpha = 0.35; cx.fillStyle = '#fff3b0'; cx.beginPath(); cx.arc(0, 0, 15, 0, 7); cx.fill(); cx.globalAlpha = 1;
    cx.fillStyle = '#e8a317'; leafPath(cx, 0, 0, 11); cx.fill(); cx.fillStyle = '#f6d36a'; leafPath(cx, 0, -1, 6); cx.fill();
    cx.fillStyle = '#8a5a1a'; cx.fillRect(-1, 4, 2, 8); cx.restore();
  }
  for (const k of L.keys) {
    if (L.keyGot.has(k.id)) continue;
    const by = Math.sin(t * 3) * 3;
    cx.save(); cx.translate(k.x, k.y + by); cx.strokeStyle = '#f6c35a'; cx.lineWidth = 4;
    cx.beginPath(); cx.arc(-6, 0, 6, 0, 7); cx.stroke(); cx.fillStyle = '#f6c35a'; cx.fillRect(0, -2, 14, 4); cx.fillRect(10, 2, 3, 5); cx.fillRect(5, 2, 3, 4); cx.restore();
  }
  for (const m of L.movers) {
    cx.fillStyle = '#7a4e2c'; cx.fillRect(m.x, m.y, m.w, m.h); cx.fillStyle = '#a8763e'; cx.fillRect(m.x, m.y, m.w, 3);
    cx.fillStyle = '#4a2e18'; cx.fillRect(m.x + 4, m.y + 5, 3, 3); cx.fillRect(m.x + m.w - 7, m.y + 5, 3, 3);
    cx.strokeStyle = '#ffffff33'; cx.beginPath(); cx.moveTo(m.x + m.w / 2, m.y + m.h); cx.lineTo(m.x + m.w / 2, m.y + m.h + 6); cx.stroke();
  }
  for (const cr of L.crates) {
    cx.fillStyle = '#a0682f'; cx.fillRect(cr.x, cr.y, T, T); cx.strokeStyle = '#5a3416'; cx.lineWidth = 3; cx.strokeRect(cr.x + 1.5, cr.y + 1.5, T - 3, T - 3);
    cx.beginPath(); cx.moveTo(cr.x + 3, cr.y + 3); cx.lineTo(cr.x + T - 3, cr.y + T - 3); cx.moveTo(cr.x + T - 3, cr.y + 3); cx.lineTo(cr.x + 3, cr.y + T - 3); cx.stroke();
  }
  for (const en of L.enemies) {
    if (en.dead) continue;
    const x = en.x + en.w / 2, y = en.y + en.h, w = Math.sin(lt / 5) * 2;
    cx.fillStyle = '#2a1a10'; for (let i = -1; i <= 1; i++) cx.fillRect(x + i * 7 - 1, y - 5 + (i % 2 ? w : -w) * 0.5, 2, 5);
    cx.fillStyle = pal.bug; cx.beginPath(); cx.ellipse(x, y - 9, 13, 10, 0, Math.PI, 0); cx.fill(); cx.fillRect(x - 13, y - 9, 26, 4);
    cx.fillStyle = '#ffffff44'; cx.beginPath(); cx.ellipse(x - 3, y - 14, 5, 3, -0.4, 0, 7); cx.fill();
    cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x + en.face * 8, y - 10, 3.5, 0, 7); cx.fill();
    cx.fillStyle = '#000'; cx.beginPath(); cx.arc(x + en.face * 9, y - 10, 1.8, 0, 7); cx.fill();
  }
}

// ---------- characters ----------
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); }
function drawChar(p, t) {
  if (p.dead && (p.dead > 40 || (p.dead >> 2) % 2)) return;
  if (p.inv > 0 && (p.inv >> 2) % 2 && !p.dead) cx.globalAlpha = 0.5;
  const g = cx, X = p.x + p.w / 2, Y = p.y + p.h;
  const run = p.ground && Math.abs(p.vx) > 0.3, air = !p.ground;
  const sw = run ? Math.sin(p.anim) : 0, bob = run ? Math.abs(Math.cos(p.anim)) * 1.5 : Math.sin(t * 2) * 0.6;
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X, Y, 11, 3, 0, 0, 7); g.fill();
  g.save(); g.translate(X, Y - bob); g.scale(p.face, 1);
  const Y_ = p.k === 'y';
  // legs
  const leg = Y_ ? '#2c3140' : '#cfc6b8', shoe = Y_ ? '#1b1b1f' : '#ffffff';
  const l1 = air ? -4 : sw * 5, l2 = air ? 3 : -sw * 5;
  g.fillStyle = leg; g.fillRect(-6 + l1 * 0.6, -13, 5, 12); g.fillRect(1 + l2 * 0.6, -13, 5, 12);
  g.fillStyle = shoe; g.fillRect(-7 + l1 * 0.6, -3, 7, 3); g.fillRect(0 + l2 * 0.6, -3, 7, 3);
  // back arm
  const arm = p.punch > 0 ? 1 : 0;
  if (Y_) {
    g.fillStyle = '#30333f'; g.save(); g.translate(-6, -25); g.rotate(-sw * 0.6); g.fillRect(-2.5, 0, 5, 12); g.fillStyle = '#d29a6c'; g.fillRect(-2, 11, 4, 3); g.restore();
    g.fillStyle = '#3b3f4d'; rr(g, -10, -27, 20, 16, 4);
    g.fillStyle = '#1d1e26'; g.beginPath(); g.moveTo(-6, -27); g.lineTo(6, -27); g.lineTo(9, -11); g.lineTo(-9, -11); g.fill();
    g.fillStyle = '#4a4e5e'; g.fillRect(-10, -27, 20, 2);
    g.fillStyle = '#d29a6c'; g.fillRect(-3, -29, 6, 3);
    // head
    g.fillStyle = '#d8a274'; rr(g, -8, -45, 16, 17, 5);
    g.fillStyle = '#b07f55'; g.fillRect(-7, -32, 14, 3); g.globalAlpha *= 0.5; g.fillRect(-6, -35, 12, 3); g.globalAlpha = p.inv > 0 && (p.inv >> 2) % 2 ? 0.5 : 1;
    g.fillStyle = '#c48d60'; g.fillRect(-8, -39, 3, 5);
    // hair: dark curls
    g.fillStyle = '#16121c';
    for (const [hx, hy, r] of [[-7, -44, 4], [-3, -47, 4.5], [2, -47, 4.5], [6, -44, 4], [-8, -40, 3], [7, -41, 3], [4, -43, 3.5]]) { g.beginPath(); g.arc(hx, hy, r, 0, 7); g.fill(); }
    g.beginPath(); g.arc(5, -40, 2.4, 0, 7); g.fill();
    // face
    g.fillStyle = '#1b1414'; g.fillRect(1, -39, 6, 1.8); g.fillRect(-4, -39, 3, 1.6);
    g.fillStyle = '#fff'; g.fillRect(2.5, -37, 3, 2.2); g.fillStyle = '#3a2216'; g.fillRect(3.6, -37, 1.9, 2.2);
    g.fillStyle = '#b8805a'; g.fillRect(6, -36, 2, 3);
    g.fillStyle = '#a85a4a'; g.fillRect(1, -31.5, 4, 1.3);
    // front arm
    g.save(); g.translate(5, -25); g.rotate(arm ? -1.5 : sw * 0.6); g.fillStyle = '#3b3f4d'; g.fillRect(-2.5, 0, 5, arm ? 14 : 12); g.fillStyle = '#d8a274'; g.fillRect(-2.5, arm ? 13 : 11, 5, 4); g.restore();
  } else {
    if (p.glide) { // scarf wings
      g.fillStyle = '#fffdf8ee'; const f = Math.sin(t * 14) * 3;
      g.beginPath(); g.moveTo(-4, -30); g.quadraticCurveTo(-26, -40 + f, -30, -18 + f); g.quadraticCurveTo(-16, -22, -4, -20); g.fill();
      g.beginPath(); g.moveTo(4, -30); g.quadraticCurveTo(24, -42 - f, 28, -20 - f); g.quadraticCurveTo(16, -22, 4, -20); g.fill();
    }
    g.fillStyle = '#e9e3d6'; g.save(); g.translate(-6, -25); g.rotate(-sw * 0.6); rr(g, -3.5, 0, 7, 12, 3); g.fillStyle = '#f2d2b4'; g.fillRect(-2, 11, 4, 3); g.restore();
    g.fillStyle = '#f6f2ea'; rr(g, -11, -28, 22, 18, 6);
    g.fillStyle = '#ddd5c6'; g.fillRect(-10, -22, 20, 1.3); g.fillRect(-10, -16, 20, 1.3); g.fillRect(-0.6, -27, 1.2, 16);
    g.fillStyle = '#fbf8f1'; rr(g, -9, -31, 18, 6, 3);
    // hijab
    g.fillStyle = '#fdfcf8'; g.beginPath(); g.ellipse(0, -38, 10, 11, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(-10, -38); g.quadraticCurveTo(-12, -26, -6, -25); g.lineTo(6, -25); g.quadraticCurveTo(10, -30, 9, -36); g.fill();
    g.fillStyle = '#e8e3d8'; g.beginPath(); g.ellipse(-4, -36, 3, 7, 0.2, 0, 7); g.fill();
    // face
    g.fillStyle = '#f2d2b4'; g.beginPath(); g.ellipse(3, -37, 6, 7.5, 0, 0, 7); g.fill();
    g.fillStyle = '#2a1810'; g.fillRect(3.5, -39.5, 3, 2.6); g.fillRect(3, -40.4, 4.5, 0.9);
    g.fillStyle = '#fff'; g.fillRect(5.3, -39.3, 0.9, 0.9);
    g.fillStyle = '#c9a07a'; g.fillRect(2.5, -43, 4.5, 0.9);
    g.fillStyle = '#f0a8a0aa'; g.beginPath(); g.arc(5, -34.5, 1.8, 0, 7); g.fill();
    g.fillStyle = '#d0807a'; g.fillRect(4, -32.3, 3, 1.4);
    g.fillStyle = '#e9e3d6'; g.save(); g.translate(5, -25); g.rotate(sw * 0.6); rr(g, -3.5, 0, 7, 12, 3); g.fillStyle = '#f2d2b4'; g.fillRect(-2, 11, 4, 3); g.restore();
  }
  g.restore(); g.globalAlpha = 1;
}

function drawTags() {
  const both = mode === 'online' || state === 'play';
  if (!both) return;
  cx.font = 'bold 11px Tajawal,sans-serif'; cx.textAlign = 'center';
  for (const k of ['y', 'm']) {
    const p = P[k]; if (p.dead) continue;
    const x = p.x + p.w / 2, y = p.y - 14, mine = me() === k;
    if (mine) { cx.fillStyle = '#f6c35a'; cx.beginPath(); cx.moveTo(x - 6, y - 16); cx.lineTo(x + 6, y - 16); cx.lineTo(x, y - 9); cx.fill(); }
    else if (mode === 'online') { cx.fillStyle = '#2a1a10aa'; rr(cx, x - 22, y - 13, 44, 15, 6); cx.fillStyle = '#fff'; cx.fillText(NAMES[k], x, y - 2); }
  }
}

function render() {
  const W = cv.width, H = cv.height, s = cam.s * cam.dpr;
  cx.setTransform(1, 0, 0, 1, 0, 0);
  if (!L) { cx.fillStyle = '#2a1a10'; cx.fillRect(0, 0, W, H); return; }
  const prevS = cam.s; cam.s = s;
  drawBg(W, H); cam.s = prevS;
  let sx = 0, sy = 0; if (shake > 0) { sx = (Math.random() - .5) * shake; sy = (Math.random() - .5) * shake; shake *= 0.85; if (shake < 0.5) shake = 0; }
  cx.setTransform(s, 0, 0, s, Math.round((-cam.x + sx) * s), Math.round((-cam.y + sy) * s));
  cx.drawImage(staticCv, 0, 0);
  drawDynamicTiles(); drawEntities();
  const t = lt / 60, mk = me();
  drawChar(P[other(mk)], t); drawChar(P[mk], t);
  drawTags();
  for (const q of parts) { cx.globalAlpha = Math.min(1, q.life / 20); cx.fillStyle = q.c; cx.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); }
  cx.globalAlpha = 1;
  cx.setTransform(1, 0, 0, 1, 0, 0);
  const ps = cam.s; cam.s = s; drawAmbient(W, H); cam.s = ps;
  if (L.world === 2) { const v = cx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.75); v.addColorStop(0, '#0000'); v.addColorStop(1, '#0a0820aa'); cx.fillStyle = v; cx.fillRect(0, 0, W, H); }
}

// ---------- main loop ----------
let last = performance.now(), accT = 0;
function frame(now) {
  accT += Math.min(100, now - last); last = now;
  let steps = 0;
  while (accT >= 1000 / 60 && steps < 5) {
    accT -= 1000 / 60; steps++;
    if (L) {
      if (state === 'demo') { lt++; for (const m of L.movers) { const len = Math.abs(m.dx || m.dy), ph = pp(lt * 1.1 / len); m.x = m.x0 + m.dx * ph; m.y = m.y0 + m.dy * ph; } }
      else if (state === 'play' && !(mode === 'solo' && (paused || dialog))) updateWorld();
      else if (state === 'win') lt++;
      for (const q of parts) { q.x += q.vx; q.y += q.vy; q.vy += q.g; q.life--; }
      parts = parts.filter(q => q.life > 0);
      if (state === 'play' && mode === 'online' && net && net.open) { /* remote players are moved in updateWorld */ }
      updCam();
    }
  }
  render();
  requestAnimationFrame(frame);
}

// ---------- UI ----------
const SCREENS = ['sMenu', 'sOnline', 'sLevels', 'sPause', 'sWin'];
function showScreen(id) { for (const s of SCREENS) $(s).classList.toggle('hide', s !== id); }
let toastT = 0;
function toast(msg, ms = 1800) { const el = $('toast'); el.textContent = msg; el.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => { el.style.opacity = 0; }, ms); }
function updHud() {
  if (!L) return;
  $('hLeaves').innerHTML = L.leaves.map(l => '<span class="lf' + (L.got.has(l.id) ? ' on' : '') + '"></span>').join('');
  $('hKeyN').textContent = L.keyN;
  const n = $('hNet');
  if (mode === 'online' && net) { n.classList.remove('hide'); n.textContent = t(net.open ? 'conn' : 'noconn', NAMES[other(net.me)]); }
  else n.classList.add('hide');
}
function updPadLabels() {
  const k = me();
  $('bA').textContent = t(k === 'y' ? 'power' : 'use');
  $('bSimg').src = k === 'y' ? 'malika.jpg' : 'yousif.jpg';
}

function showDialog(lines, done) {
  if (!lines || !lines.length) { done && done(); return; }
  dialog = { lines, i: 0, done };
  $('dlg').classList.remove('hide'); drawDialog();
}
function drawDialog() {
  const [k, text] = dialog.lines[dialog.i];
  $('dImg').src = k === 'y' ? 'yousif.jpg' : 'malika.jpg'; $('dName').textContent = NAMES[k]; $('dText').textContent = text;
}
function advanceDialog() {
  if (!dialog) return; sfx('tap');
  if (++dialog.i >= dialog.lines.length) { const d = dialog.done; dialog = null; $('dlg').classList.add('hide'); d && d(); }
  else drawDialog();
}
$('dlg').addEventListener('pointerdown', e => { e.preventDefault(); advanceDialog(); });

function leafIcons(n, of = 3) { return Array.from({ length: of }, (_, i) => '<span class="lf' + (i < n ? ' on' : '') + '" style="width:40px;height:40px"></span>').join(''); }

function showLevels() {
  state = state === 'play' ? 'demo' : state;
  document.body.classList.remove('playing');
  $('hud').classList.add('hide'); $('pad').classList.add('hide'); $('hint').classList.add('hide');
  const guest = mode === 'online' && net && !net.host;
  $('lSub').textContent = guest ? t('guestWait') : mode === 'online' ? t('playingAs', NAMES[net.me], NAMES[other(net.me)]) : t('pick');
  const groups = {};
  LEVELS.forEach((l, i) => { (groups[l.world] = groups[l.world] || []).push(i); });
  $('lList').innerHTML = Object.keys(groups).map(w => '<div><div class="wname">' + t('worlds')[w] + '</div><div class="lvs">' +
    groups[w].map(i => { const lock = guest || i >= save.unlocked, got = save.leaves[i] || 0;
      return '<button class="lv" data-n="' + i + '"' + (lock ? ' disabled' : '') + '><b>' + (i + 1) + '</b>' + loc(LEVELS[i], 'name') + '<span class="st">' + [0, 1, 2].map(j => '<span class="lf' + (j < got ? ' on' : '') + '"></span>').join('') + '</span></button>'; }).join('') + '</div></div>').join('');
  showScreen('sLevels');
}
$('lList').addEventListener('click', e => { const b = e.target.closest('.lv'); if (!b || b.disabled) return; sfx('tap'); goFull(); startLevel(+b.dataset.n); });
$('lBack').onclick = () => { leaveOnline(); toMenu(); };

function showWin(n, got) {
  document.body.classList.remove('playing');
  $('hud').classList.add('hide'); $('pad').classList.add('hide'); $('hint').classList.add('hide');
  const lastLv = n === LEVELS.length - 1, guest = mode === 'online' && net && !net.host;
  $('wTitle').textContent = t(lastLv ? 'end' : 'well');
  $('wText').textContent = t('got', got);
  $('wLeaves').innerHTML = leafIcons(got);
  $('wNext').classList.toggle('hide', lastLv || guest);
  $('wLevels').classList.toggle('hide', guest);
  $('wWait').textContent = guest ? t('waitNext') : '';
  showScreen('sWin');
}
$('wNext').onclick = () => { sfx('tap'); startLevel(L.n + 1); };
$('wLevels').onclick = () => { sfx('tap'); if (mode === 'online') send({ t: 'menu' }); showLevels(); };

function togglePause() {
  if (state !== 'play') return;
  paused = !paused;
  if (paused) {
    $('pMission').textContent = loc(L.d, 'mission') + (mode === 'online' ? t('contOnline') : '');
    $('pLevels').classList.toggle('hide', mode === 'online' && net && !net.host);
    $('pSound').textContent = t('sound', save.sound);
    showScreen('sPause');
  } else showScreen(null);
}
$('bPause').onclick = () => { sfx('tap'); togglePause(); };
$('pResume').onclick = () => { sfx('tap'); togglePause(); };
$('pRestart').onclick = () => { sfx('tap'); paused = false; startLevel(L.n); };
$('pLevels').onclick = () => { sfx('tap'); paused = false; if (mode === 'online') send({ t: 'menu' }); showLevels(); };
$('pSound').onclick = () => { save.sound = !save.sound; persist(); $('pSound').textContent = t('sound', save.sound); sfx('tap'); };

function goFull() {
  try {
    const d = document.documentElement;
    if (!document.fullscreenElement && d.requestFullscreen && matchMedia('(pointer:coarse)').matches)
      d.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {});
  } catch (e) {}
}

function toMenu() {
  mode = 'solo'; paused = false; dialog = null; $('dlg').classList.add('hide');
  document.body.classList.remove('playing');
  $('hud').classList.add('hide'); $('pad').classList.add('hide'); $('hint').classList.add('hide');
  startLevel(0, { demo: true }); showScreen('sMenu');
}
$('mSolo').onclick = () => { sfx('tap'); mode = 'solo'; active = 'y'; goFull(); showLevels(); };
$('mOnline').onclick = () => { sfx('tap'); showScreen('sOnline'); selWho(chosen); };

// ---------- online (PeerJS / WebRTC) ----------
const PREFIX = 'yousif-malika-autumn-';
const ICE = { iceServers: [
  { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:global.stun.twilio.com:3478'] },
  { urls: ['turn:openrelay.metered.ca:80', 'turn:openrelay.metered.ca:443', 'turn:openrelay.metered.ca:443?transport=tcp'], username: 'openrelayproject', credential: 'openrelayproject' }] };
let chosen = 'y';
function selWho(k) { chosen = k; document.querySelectorAll('.who').forEach(b => b.classList.toggle('sel', b.dataset.c === k)); }
document.querySelectorAll('.who').forEach(b => b.onclick = () => { sfx('tap'); selWho(b.dataset.c); });
const status = t => { $('oStatus').textContent = t; };
const send = m => { try { if (net && net.conn && net.open) net.conn.send(m); } catch (e) {} };
function genCode() { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 4; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
function errText(err) {
  switch (err && err.type) {
    case 'peer-unavailable': return t('eUnavail');
    case 'network': case 'server-error': case 'socket-error': case 'socket-closed': return t('eNet');
    case 'browser-incompatible': return t('eBrowser');
    default: return t('eDef');
  }
}
function leaveOnline() {
  if (!net) return;
  const n = net; net = null;
  try { n.conn && n.conn.close(); } catch (e) {}
  try { n.peer && n.peer.destroy(); } catch (e) {}
}
function netHost() {
  if (!window.Peer) return status(t('eLib'));
  leaveOnline();
  const code = genCode(), peer = new Peer(PREFIX + code, { config: ICE, debug: 0 });
  net = { peer, host: true, me: chosen, conn: null, open: false, code };
  status(t('creating'));
  peer.on('open', () => { $('oCode').textContent = code; $('oCodeBox').classList.remove('hide'); status(t('waitJoin', NAMES[other(chosen)])); });
  peer.on('connection', conn => { if (!net || net.peer !== peer || net.conn) { conn.close(); return; } setupConn(conn); });
  peer.on('error', err => { if (err.type === 'unavailable-id') { netHost(); } else status(errText(err)); });
  peer.on('disconnected', () => { try { if (net && net.peer === peer && !net.open) peer.reconnect(); } catch (e) {} });
}
function netJoin(code) {
  if (!window.Peer) return status(t('eLib'));
  code = code.trim().toUpperCase();
  if (code.length !== 4) return status(t('code4'));
  leaveOnline();
  const peer = new Peer({ config: ICE, debug: 0 });
  net = { peer, host: false, me: null, conn: null, open: false };
  status(t('connecting'));
  peer.on('open', () => {
    const conn = peer.connect(PREFIX + code, { reliable: true });
    setupConn(conn);
    setTimeout(() => { if (net && net.peer === peer && !net.open) status(t('slow')); }, 15000);
  });
  peer.on('error', err => status(errText(err)));
}
function setupConn(conn) {
  net.conn = conn;
  conn.on('open', () => {
    net.open = true;
    if (net.host) { send({ t: 'cfg', hc: net.me, unlocked: save.unlocked }); onConnected(); }
    else send({ t: 'hi' });
  });
  conn.on('data', onNet);
  conn.on('close', onDisc); conn.on('error', onDisc);
  const watch = () => { const pc = conn.peerConnection; if (!pc) return setTimeout(watch, 300); pc.addEventListener('iceconnectionstatechange', () => { if (pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'closed') onDisc(); }); };
  watch();
}
function onConnected() {
  mode = 'online'; sfx('cp');
  toast(t('connected', NAMES[other(net.me)]), 2000);
  goFull(); showLevels();
}
function onDisc() {
  if (!net || !net.open) return;
  leaveOnline();
  if (mode !== 'online') return;
  mode = 'solo'; active = P.y && P.m ? me() : 'y';
  if (state === 'play') { toast(t('discPlay'), 3200); $('bS').classList.remove('hide'); }
  else toast(t('disc'), 2500);
  if (state !== 'play') toMenu();
  updHud();
}
function onNet(m) {
  if (!m || typeof m !== 'object' || !net) return;
  switch (m.t) {
    case 'hi': break;
    case 'cfg':
      net.me = other(m.hc === 'm' ? 'm' : 'y');
      save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, +m.unlocked || 1));
      onConnected(); break;
    case 'go': { const n = +m.n; if (n >= 0 && n < LEVELS.length) { paused = false; startLevel(n, { remote: true }); } break; }
    case 'menu': paused = false; showLevels(); break;
    case 'st': {
      if (!L || m.n !== L.n || state === 'demo') return;
      const p = P[other(net.me)];
      p.tx = +m.x; p.ty = +m.y; p.vx = +m.vx || 0; p.face = m.f < 0 ? -1 : 1; p.glide = !!m.g; p.ground = !!m.gr; p.punch = m.pu ? 5 : 0;
      if (m.d && !p.dead) p.dead = 40; if (!m.d) p.dead = 0;
      if (Array.isArray(m.cr) && net.me !== 'y') m.cr.forEach((c, i) => { const cr = L.crates[i]; if (cr) { cr.x = +c[0]; cr.y = +c[1]; } });
      if (!net.host && typeof m.lt === 'number') { const d = m.lt - lt; if (Math.abs(d) > 30) lt = m.lt; else lt += Math.sign(d) * Math.min(1, Math.abs(d)) * 0.5; }
      break;
    }
    case 'ev': if (m.ev && typeof m.ev === 'object') applyEv(m.ev); break;
  }
}
$('oHost').onclick = () => { sfx('tap'); netHost(); };
$('oJoin').onclick = () => { sfx('tap'); netJoin($('oIn').value); };
$('oIn').addEventListener('keydown', e => { if (e.key === 'Enter') netJoin($('oIn').value); e.stopPropagation(); });
$('oBack').onclick = () => { sfx('tap'); leaveOnline(); $('oCodeBox').classList.add('hide'); status(''); showScreen('sMenu'); };

// ---------- language switch ----------
function applyLang() {
  const h = document.documentElement;
  h.lang = lang; h.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.title = t('title');
  document.querySelectorAll('[data-i]').forEach(el => { el.textContent = t(el.dataset.i); });
  document.querySelectorAll('.langBtn').forEach(b => { b.textContent = lang === 'ar' ? 'Русский' : 'العربية'; });
  $('pSound').textContent = t('sound', save.sound);
  if (L && state !== 'demo') { $('hName').textContent = (L.n + 1) + ' · ' + loc(L.d, 'name'); updPadLabels(); updHud(); hintText = null; }
  if (paused) $('pMission').textContent = loc(L.d, 'mission') + (mode === 'online' ? t('contOnline') : '');
  if (!$('sLevels').classList.contains('hide')) showLevels();
}
document.querySelectorAll('.langBtn').forEach(b => b.onclick = () => { sfx('tap'); lang = lang === 'ar' ? 'ru' : 'ar'; save.lang = lang; persist(); applyLang(); });

// ---------- boot ----------
applyLang();
addEventListener('resize', resize);
resize();
toMenu();
requestAnimationFrame(frame);
window.YM = { start: n => { mode = 'solo'; startLevel(n); }, get L() { return L; }, get P() { return P; }, skip: () => { while (dialog) advanceDialog(); }, set active(k) { active = k; }, emit, inp };
}
