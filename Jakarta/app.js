/* =========================================================
   2. 工具
   ========================================================= */
const STORE = 'jkt2026.plan.v1';
const SEED_VERSION = 39;   // 修改 SEED 行程後 +1，手機上舊的行程會自動換成新版
const RATE_KEY = 'jkt2026.rate';
const FALLBACK_RATE = 530;              // 1 TWD ≈ 530 IDR（離線時用）
const PRI = {
  anchor:  { label:'固定', hint:'時間不動',   color:'#a8803f' },
  core:    { label:'必去', hint:'可縮短',     color:'#2f6b4a' },
  flex:    { label:'彈性', hint:'可縮短/略過', color:'#5f7a70' },
  optional:{ label:'加分', hint:'優先略過',   color:'#a39886' },
};
const MODES = {
  grab:{ label:'Grab',          ic:'car',   gm:'driving' },
  mrt: { label:'MRT',           ic:'train', gm:'transit' },
  krl: { label:'KRL 通勤電車',   ic:'train', gm:'transit' },
  tj:  { label:'TransJakarta',  ic:'bus',   gm:'transit' },
  walk:{ label:'步行',           ic:'walk',  gm:'walking' },
};
const TRAFFIC = [ {v:0, label:'依時段'}, {v:1, label:'順暢'}, {v:1.3, label:'一般'}, {v:1.7, label:'塞爆'} ];
const WEEK = ['日','一','二','三','四','五','六'];

const ICONS = {
  check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  pin:'<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  car:'<path d="M3 16v-3l2-5a2 2 0 0 1 1.9-1.3h10.2A2 2 0 0 1 19 8l2 5v3"/><path d="M3 16h18v2h-3v-2M6 16v2H3v-2"/><circle cx="7.5" cy="12.8" r=".8"/><circle cx="16.5" cy="12.8" r=".8"/>',
  train:'<rect x="6" y="3" width="12" height="14" rx="3"/><path d="M6 11h12M9 21l1.5-4M15 21l-1.5-4"/><circle cx="9.5" cy="14" r=".6"/><circle cx="14.5" cy="14" r=".6"/>',
  bus:'<rect x="5" y="3" width="14" height="15" rx="2"/><path d="M5 11h14M8 21v-3M16 21v-3"/>',
  walk:'<circle cx="13" cy="4.5" r="1.8"/><path d="M10 21l2.5-6.5L15 17v4M8.5 12l2.5-4h3l2 3.5 2 .5M11 8l1.5 6.5"/>',
  rain:'<path d="M7 14.5a4 4 0 0 1-.6-7.9A5.5 5.5 0 0 1 17 7a3.8 3.8 0 0 1 .5 7.5z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  sliders:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  spark:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>',
  fx:'<circle cx="9" cy="9" r="6"/><path d="M14.8 10.2A6 6 0 1 1 10.2 14.8"/><path d="M9 6.5v5M7.3 8h2.6a1 1 0 0 1 0 2H7.3"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8h.01"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  up:'<path d="M6 15l6-6 6 6"/>', down:'<path d="M6 9l6 6 6-6"/>',
  swap:'<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  skip:'<path d="M6 6l12 12M18 6L6 18"/>',
  receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
};
const ic = (n, s=16, w=1.7) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]||''}</svg>`;
const $ = (s, el=document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toMin = t => { if (!t) return null; const [h,m] = String(t).split(':').map(Number); return isNaN(h) ? null : h*60 + (m||0); };
const pad = n => String(n).padStart(2,'0');
const fmt = m => { m = Math.round(m); const over = m >= 1440; m = ((m % 1440) + 1440) % 1440; return `${pad(Math.floor(m/60))}:${pad(m%60)}${over ? '⁺¹' : ''}`; };
const hm = m => { m = Math.round(m); if (m < 60) return `${m} 分`; const h = Math.floor(m/60), r = m % 60; return r ? `${h} 小時 ${r} 分` : `${h} 小時`; };
const uid = () => 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
const idrShort = v => { if (!v) return ''; if (v >= 1e6) return `Rp ${+(v/1e6).toFixed(1)}jt`; if (v >= 1e3) return `Rp ${Math.round(v/1e3)}rb`; return `Rp ${v}`; };
const twd = v => `NT$ ${Math.round(v / rate).toLocaleString()}`;
const mapSearch = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const mapDir = (a, b, mode) => `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(a)}&destination=${encodeURIComponent(b)}&travelmode=${(MODES[mode]||MODES.grab).gm}`;

/* =========================================================
   3. 狀態（存在 localStorage）
   ========================================================= */
function freshState(){
  return { v:1, seed:SEED_VERSION, days: JSON.parse(JSON.stringify(SEED)), traffic:0, rain:{}, done:{}, skip:{}, cut:{}, pins:{}, choice:{}, auto:{ skip:{}, cut:{} }, keep:{}, autoplan:true, sim:null, active:null, vat:[] };
}
// 不換版本也能修正地點：把舊存檔裡的地點換成 SEED 的新地點（保留今天的勾選）
const PLACE_FIX = { 'August Restaurant, Jakarta': 'August, Sequis Tower, Jl. Jenderal Sudirman Kav. 71, Jakarta' };
function patchPlaces(days){
  const seedOpt = {}; SEED.forEach(d => d.items.forEach(it => (it.options || []).forEach(o => { if (o.place) seedOpt[o.place] = o; })));
  days.forEach(d => (d.items || []).forEach(it => [it, ...(it.options || [])].forEach(o => {
    const np = PLACE_FIX[o.place]; if (!np) return; const so = seedOpt[np];
    o.place = np; if (so) { o.hours = so.hours; o.hoursSrc = so.hoursSrc; o.note = so.note; o.money = so.money; }
  })));
}
function load(){
  try {
    const s = JSON.parse(localStorage.getItem(STORE));
    if (s && s.v === 1 && Array.isArray(s.days)) {
      if (s.seed !== SEED_VERSION) {   // 行程有新版：換成新行程，保留交通／天氣設定
        const f = freshState(); f.traffic = s.seed >= 32 ? (s.traffic ?? 0) : 0; f.rain = s.rain || {}; f.vat = s.vat || [];
        setTimeout(() => toast('行程已更新為最新版本', false), 600);
        return f;
      }
      patchPlaces(s.days);
      return Object.assign(freshState(), s);
    }
  } catch(e) {}
  return freshState();
}
let state = load();
let rate = FALLBACK_RATE, rateLive = false;
const undoStack = [];
function save(){ try { localStorage.setItem(STORE, JSON.stringify(state)); } catch(e) {} }
function snapshot(){ undoStack.push(JSON.stringify(state)); if (undoStack.length > 40) undoStack.shift(); }
function commit(msg, undoable = true){
  const auto = autoOptimize();
  save(); render();
  const text = [msg, auto].filter(Boolean).join('。');
  if (text) toast(text, undoable);
}
/* 自動最佳化：每次有變動、時間經過、打開頁面時，都把每天排成「做得到」的版本 */
function autoOptimize(){
  if (state.autoplan === false) return '';
  state.auto = state.auto || { skip:{}, cut:{} }; state.keep = state.keep || {};
  const notes = [];
  state.days.forEach(day => {
    const p = planRescue(day.id);
    if (!p.changes.length) return;
    state = p.draft;
    const lab = { skip:'略過', restore:'加回', choose:'換成', cut:'縮短', longer:'延長', move:'調整順序' };
    notes.push(p.changes.slice(0, 3).map(c => `${lab[c.type] || ''}${shortT(c.title)}`).join('、') + (p.changes.length > 3 ? ' 等' : ''));
  });
  return notes.length ? '已自動調整：' + notes.join('；') : '';
}

/* =========================================================
   4. 時間
   ========================================================= */
function zoneNow(tz){
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone:tz, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23' })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  return { date:`${p.year}-${p.month}-${p.day}`, min: (+p.hour % 24) * 60 + +p.minute };
}
function nowInfo(){
  if (state.sim && state.sim.date) return { date:state.sim.date, min: toMin(state.sim.time) ?? 540, sim:true };
  return { ...zoneNow('Asia/Jakarta'), sim:false };
}
const dayById = id => state.days.find(d => d.id === id);
function curDay(){ return dayById(state.active) || state.days[0]; }
function dow(date){ const [y,m,d] = date.split('-').map(Number); return WEEK[new Date(y, m-1, d).getDay()]; }

/* =========================================================
   5. 排程引擎：依序推算每一站的開始／結束
   ========================================================= */
function view(it, day, st = state, pick){
  if (it.options && it.options.length) {
    const k = Math.min(pick ?? (st.choice || {})[it.id] ?? 0, it.options.length - 1), o = it.options[k];
    return { title: o.title, place: o.place || it.place, note: [o.note, it.note].filter(Boolean).join(' '), isAlt: false,
      wetWarn: !!(o.outdoor && st.rain[day.id]), pick: k, hours: o.hours || null, hoursSrc: o.hoursSrc, money: o.money || it.money || null };
  }
  if (st.rain[day.id] && it.outdoor && it.alt && it.alt.title)
    return { title: it.alt.title, place: it.alt.place || it.place, note: it.alt.note || it.note, isAlt: true, hours: it.alt.hours || null, hoursSrc: it.alt.hoursSrc };
  return { title: it.title, place: it.place, note: it.note, isAlt: false, hours: it.hours || null, hoursSrc: it.hoursSrc, money: it.money || null };
}

/* ---------- 營業時間 ----------
   格式：「10:00-22:00；五六 10:00-24:00；一 休」
   ；分段，前面加星期（日一二三四五六）= 那幾天特別規定，休 = 公休，跨夜寫 18:00-02:00 */
const WD = '日一二三四五六';
const MAX_WAIT = 120;   // 到了還沒開門，等 2 小時內就自動延後到開門；更久視為打烊
function dowNum(date){ const [y,m,d] = date.split('-').map(Number); return new Date(y, m-1, d).getDay(); }
function parseHours(str){
  if (!str || !String(str).trim()) return null;
  const def = [], spec = {};
  String(str).split(/[;；\n]/).forEach(seg => {
    seg = seg.trim(); if (!seg) return;
    const m = seg.match(/^([日一二三四五六]+)\s*(.*)$/);
    const days = m ? [...m[1]].map(c => WD.indexOf(c)) : null, body = m ? m[2] : seg;
    const ranges = /休|closed/i.test(body) ? [] : [...body.matchAll(/(\d{1,2})[:：](\d{2})\s*[-–~～到]\s*(\d{1,2})[:：](\d{2})/g)].map(x => {
      const a = +x[1] * 60 + +x[2]; let b = +x[3] * 60 + +x[4]; if (b <= a) b += 1440; return [a, b]; });
    if (days) days.forEach(d => spec[d] = ranges); else def.push(...ranges);
  });
  return d => spec[d] ?? def;
}
const fmtC = m => m === 1440 ? '24:00' : fmt(m);
const fmtRanges = rs => rs.length ? rs.map(([a, b]) => `${fmt(a)}–${fmtC(b)}`).join('、') : '公休';
function checkHours(hstr, date, s, e, minDur){
  const f = parseHours(hstr); if (!f) return null;
  const dw = dowNum(date), today = f(dw);
  const wins = [...f((dw + 6) % 7).map(([a, b]) => [a - 1440, b - 1440]), ...today, ...f((dw + 1) % 7).map(([a, b]) => [a + 1440, b + 1440])]
    .sort((x, y) => x[0] - y[0]);
  const open = wins.find(([a, b]) => s >= a && s < b);
  if (open) {
    const close = open[1];
    const deadline = close - minDur;          // 最晚抵達時間
    if (s > deadline) return { k:'tight', close, deadline, left: close - s, today };
    if (e > close) return { k:'overrun', close, deadline, over: e - close, today };
    return { k:'ok', close, deadline, today };
  }
  const next = wins.find(([a]) => a > s);
  const prev = [...wins].reverse().find(([, b]) => b <= s);
  if (next && next[0] - s <= MAX_WAIT) return { k:'before', open: next[0], close: next[1], today };
  return { k:'closed', dayoff: !today.length, prevClose: prev && s - prev[1] < 720 ? prev[1] : null, nextOpen: next ? next[0] : null, today };
}
const effDur = (it, st = state) => st.cut[it.id] ?? it.dur;
const effMode = it => (it.mode === 'walk' && (+it.move || 0) >= 10) ? 'grab' : (it.mode || 'grab');   // 超過 800m（走路約 10 分）改搭 Grab
/* 雅加達車況：依出發時間估車程倍數（move 是順暢時的車程） */
function trafficAt(min, date){
  const t = (((min % 1440) + 1440) % 1440) / 60, fri = date && dowNum(date) === 5, wk = date && [0, 6].includes(dowNum(date));
  if (t >= 23 || t < 5)    return { f:1,   lab:'深夜順暢' };
  if (t >= 6.5 && t < 9.5) return wk ? { f:1.2, lab:'週末早上' } : { f:1.5, lab:'早上尖峰' };
  if (t >= 16 && t < 20)   return fri ? { f:1.8, lab:'週五晚尖峰' } : wk ? { f:1.4, lab:'週末傍晚' } : { f:1.6, lab:'下班尖峰' };
  if (t >= 11 && t < 14)   return { f:1.25, lab:'午餐車多' };
  return { f:1.2, lab:'離峰' };
}
const trafOf = (min, date, st = state) => st.traffic ? { f: st.traffic, lab: TRAFFIC.find(t => t.v === st.traffic).label } : trafficAt(min, date);
function travelOf(it, st = state, dep = null, date = null){
  const base = +it.move || 0;
  if (effMode(it) !== 'grab') return base;
  const drive = it.mode === 'walk' ? Math.max(6, Math.round(base * 0.45)) : base;   // 原本步行的路段：換算成車程（含等車）
  return Math.round(drive * (dep == null ? (st.traffic || 1.3) : trafOf(dep, date, st).f));
}
/* 車資：'Rp 20–35k' → [20, 35]（千盧比）；深夜（23:00–05:00）車少、可能加價 */
const parseFare = f => { const m = /([\d.]+)\s*[–-]\s*([\d.]+)\s*k/i.exec(f || ''); return m ? [+m[1], +m[2]] : null; };
const isLate = min => { const t = ((min % 1440) + 1440) % 1440; return t >= 23 * 60 || t < 5 * 60; };
const kIDR = k => idrShort(k * 1000);
const kRange = ([a, b]) => {
  if (a === b) return kIDR(a);
  const A = kIDR(a), B = kIDR(b).replace('Rp ', ''), ua = A.replace(/[\d.\sRp]/g, ''), ub = B.replace(/[\d.]/g, '');
  return ua === ub ? `${A.replace(ua, '')}–${B}` : `${A}–${B}`;
};
const kTWD = ([a, b]) => { const A = Math.round(a * 1000 / rate).toLocaleString(), B = Math.round(b * 1000 / rate).toLocaleString(); return A === B ? `NT$ ${A}` : `NT$ ${A}–${B}`; };
function fareOf(r){   // 這一站「出發到下一站」的車資（千盧比），尖峰／深夜上限調高
  const grab = effMode(r.it) === 'grab', conv = grab && r.it.mode === 'walk';
  const f = parseFare(r.it.fare) || (conv ? [15, 30] : null); if (!f || !(r.travel > 0)) return null;
  const late = grab && isLate(r.e), tr = grab ? trafOf(r.e, r.date) : null, peak = !late && !!tr && tr.f >= 1.5;
  return { lo: f[0], hi: late ? Math.round(f[1] * 2) : peak ? Math.round(f[1] * 1.3) : f[1], late, peak, conv };
}
function legBits(r){
  const mode = effMode(r.it), m = MODES[mode] || MODES.grab, f = fareOf(r), grab = mode === 'grab';
  const tr = grab ? trafOf(r.e, r.date) : null;
  return { m, f, tr, conv: grab && r.it.mode === 'walk',
    money: f ? `${kRange([f.lo, f.hi])} ≈ ${kTWD([f.lo, f.hi])}` : '',
    why: tr ? `${fmt(r.e)} 出發・${tr.lab}${tr.f !== 1 ? ' ×' + tr.f : ''}` : '' };
}
/* 付款方式：查＝有資料；估＝依店型推測 */
const PAYS = [
  [/幽玄|Yuugen|月亮印尼|Remboelan|小紅點|Little Red Dot/i, 'card', '查'],
  [/Money Changer|換匯/i, 'usd', ''],
  [/一條線|Yi Tiao Xian|小村莊|法塔西拉|Fatahillah|早晚巴東|Pagi Sore/i, 'cash', '估'],
  [/./, 'card', '估'],
];
const PAYLAB = { card:{ '查':'可刷卡', '估':'通常可刷卡' }, cash:{ '估':'備現金' }, usd:{ '':'付美金現鈔' } };
function payOf(r){
  const v = r.v, m = v.money; if (!((m && (m.p2 || m.gain)) || +r.it.cost)) return null;
  const p = PAYS.find(([re]) => re.test(v.title + ' ' + (v.place || ''))); return { k: p[1], src: p[2], lab: PAYLAB[p[1]][p[2]] };
}
const payChip = r => { const p = payOf(r); return p ? `<i class="pay p-${p.k}">${p.lab}${p.src ? `<em>${p.src}</em>` : ''}</i>` : ''; };
const PAYNOTE = { card:'可以刷 Visa／Master；小店建議也帶點現金', cash:'沒查到能不能刷卡，帶夠現金（Rp 50k、100k 鈔）', usd:'帶美金現鈔換，不刷卡' };
/* 一天的開銷：Grab、吃喝、按摩、門票、購物（2 人、千盧比） */
const CATS = { grab:'Grab', food:'吃喝', massage:'按摩', ticket:'門票', shop:'購物' };
const catOf = r => r.it.cat || (/按摩|Massage|Spa|Reflexology/i.test(r.v.title) ? 'massage' : /門票|廣場|博物館|Museum|Fatahillah/i.test(r.v.title) ? 'ticket' : /買|伴手禮|超市|百貨|購物/.test(r.v.title) ? 'shop' : 'food');
function spendOf(rows){
  const c = {}; let n = 0;
  const add = (k, a, b) => { c[k] = c[k] || [0, 0]; c[k][0] += a; c[k][1] += b; n++; };
  rows.filter(r => !r.skipped).forEach(r => {
    const f = fareOf(r); if (f) add('grab', f.lo, f.hi);
    const m = r.v.money;
    if (m && m.p2) add(catOf(r), m.p2[0], m.p2[1]); else if (+r.it.cost) add(catOf(r), r.it.cost / 1000, r.it.cost / 1000);
  });
  const tot = Object.values(c).reduce((a, x) => [a[0] + x[0], a[1] + x[1]], [0, 0]);
  return { c, tot, n };
}
const spendGrid = sp => `<div class="hd-spend">${Object.keys(CATS).filter(k => sp.c[k]).map(k => `<span><i>${CATS[k]}</i><b>${kRange(sp.c[k].map(Math.round))}</b><small>${kTWD(sp.c[k])}</small></span>`).join('')}</div>`;
/* 所有「Rp 金額」旁邊補上台幣（已經有 NT$ 的地方不重複） */
const RP_RE = /Rp\s?(\d[\d.,]*)\s*(jt|rb|k)?(?:\s*[–-]\s*(?:Rp\s?)?(\d[\d.,]*)\s*(jt|rb|k)?)?/gi;
const rpVal = (n, u) => { u = (u || '').toLowerCase(); if (!u) return +n.replace(/[.,]/g, ''); return +n.replace(',', '.') * (u === 'jt' ? 1e6 : 1e3); };
function annotateRp(root){
  if (!root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
  while (w.nextNode()) if (/Rp\s?\d/.test(w.currentNode.nodeValue)) list.push(w.currentNode);
  list.forEach(t => {
    const p = t.parentElement; if (!p || p.closest('script,style,.ntd,[data-norp]')) return;
    const box = /^(B|I|EM|STRONG|SMALL|A)$/.test(p.tagName) && p.parentElement ? p.parentElement : p;
    if (box.textContent.includes('NT$')) return;
    const txt = t.nodeValue, frag = document.createDocumentFragment(); let last = 0, hit = false;
    txt.replace(RP_RE, (m, a, ua, b, ub, off) => {
      const u1 = ua || (b ? ub : ''), lo = rpVal(a, u1), hi = b ? rpVal(b, ub || ua) : lo;
      if (!(lo >= 1000)) return m;
      frag.append(txt.slice(last, off + m.length));
      const sp = document.createElement('span'); sp.className = 'ntd';
      sp.textContent = ` ≈NT$ ${Math.round(lo / rate).toLocaleString()}${hi !== lo ? '–' + Math.round(hi / rate).toLocaleString() : ''}`;
      frag.append(sp); last = off + m.length; hit = true; return m;
    });
    if (!hit) return;
    frag.append(txt.slice(last)); t.replaceWith(frag);
  });
}
const branchOf = (day, st = state) => day.branch ? (((st.branch || {})[day.id]) || day.branch.def || 'a') : null;
function compute(day, st = state){
  let cur = toMin(day.start) ?? 480;
  const br = branchOf(day, st);
  return day.items.map(it => {
    let v = view(it, day, st);
    if (it.br && br && !it.br.includes(br)) return { it, v, skipped:true, off:true };   // 另一個方案的行程：不顯示
    if (st.skip[it.id]) return { it, v, skipped:true };
    const arrive = cur; let s, late = 0, gap = 0, pinned = false, waitOpen = 0, viable = null, autoPick = false;
    const fx = toMin(it.fixed), isAnchor = it.pri === 'anchor' && fx != null;
    const dur = effDur(it, st), minD = Math.min(it.minDur ?? dur, dur);
    const need = Math.max(minD, +it.lastIn || 0);   // 打烊前至少要留多少時間（最晚抵達 = 打烊 − need）
    if (isAnchor) { s = fx; if (arrive > fx) late = arrive - fx; else gap = fx - arrive; }
    else if (st.pins[it.id] != null) { s = st.pins[it.id]; pinned = true; if (s > arrive) gap = s - arrive; }
    else if (fx != null) { s = Math.max(arrive, fx); gap = s - arrive; }  // 非固定行程的時間 = 不早於
    else s = arrive;
    const fits = h => !h || !(h.k === 'tight' || h.k === 'closed');
    if (it.options && it.options.length) {   // 多選一：到達時已打烊／來不及的店隱藏，原選擇不行就自動換
      viable = it.options.map((o, k) => { const h = checkHours(o.hours, day.date, s, s + it.dur, Math.max(it.dur, +it.lastIn || 0)); const ok = !h || h.k === 'ok' || (h.k === 'before' && checkHours(o.hours, day.date, h.open, h.open + it.dur, Math.max(it.dur, +it.lastIn || 0)).k === 'ok'); return ok ? k : -1; }).filter(k => k >= 0);   // 到達＋整段用餐時間都要在營業時間內
      if (viable.length && !viable.includes(v.pick)) { v = view(it, day, st, viable[0]); autoPick = true; }
    }
    let hours = checkHours(v.hours, day.date, s, s + dur, need);
    if (hours && hours.k === 'before' && !isAnchor && !pinned) {   // 早到：自動等到開門
      waitOpen = hours.open - s; gap += waitOpen; s = hours.open;
      hours = checkHours(v.hours, day.date, s, s + dur, need);
    }
    // 彈性／加分的行程：到達時已打烊或來不及 → 自動隱藏，後面往前遞補
    if (!fits(hours) && !it.options && (it.pri === 'flex' || it.pri === 'optional') && !isAnchor && !pinned && !st.done[it.id])
      return { it, v, skipped:true, autoHidden:true, hours };
    const e = s + dur, travel = travelOf(it, st, e, day.date);
    cur = e + travel;
    return { it, v, s, e, dur, minD, need, late, gap, waitOpen, pinned, travel, hours, viable, autoPick, date: day.date, skipped:false };
  });
}

/* 這一站有沒有問題：遲到（固定行程）、快打烊、停留超過打烊、已打烊／公休 */
function issueOf(r){
  if (!r || r.skipped) return null;
  if (r.late > 0) return { k:'late', over: r.late };
  const h = r.hours; if (!h) return null;
  if (h.k === 'tight') return { k:'tight', over: r.s - h.deadline };
  if (h.k === 'closed') return { k:'closed', over: h.prevClose != null ? r.s + (r.need ?? r.minD) - h.prevClose : Infinity };
  if (h.k === 'overrun') return { k:'overrun', over: h.over };
  if (h.k === 'before') return { k:'notopen', over: h.open - r.s };
  return null;
}
function issueText(r, i = issueOf(r)){
  if (!i) return '';
  const h = r.hours;
  if (i.k === 'late') return `會晚 ${hm(r.late)} 抵達（固定 ${r.it.fixed}）`;
  if (i.k === 'tight') return `最晚 ${fmt(h.deadline)} 要到（${fmtC(h.close)} 打烊），照目前 ${fmt(r.s)} 才到，晚了 ${hm(r.s - h.deadline)}`;
  if (i.k === 'overrun') return `${fmtC(h.close)} 打烊，排定停留會超過 ${hm(h.over)}`;
  if (i.k === 'closed') return h.dayoff ? '當天公休' : `${fmt(r.s)} 到達時已打烊（營業 ${fmtRanges(h.today)}）`;
  if (i.k === 'notopen') return `${fmt(r.s)} 還沒開門（${fmt(h.open)} 開）`;
  return '';
}
const isProblem = i => i && i.k !== 'notopen';

/* =========================================================
   智慧調整：依「現在」的實際狀況，找出最好的安排
   - 已完成、已經過去的行程不動
   - 之前智慧調整縮短／略過的先還原再重算（提早的話就能加回來）
   - 嘗試：換店、縮短、略過、換順序；趕不上的行程（連必去）建議略過
   - 用分數挑最好的：問題最少 → 少略過重要的 → 少縮短 → 不必要不換順序
   ========================================================= */
const PEN = { problem:1000, skip:{ core:300, flex:100, optional:30 }, move:25 };
const clone = o => JSON.parse(JSON.stringify(o));
const probCount = (day, st) => compute(day, st).filter(r => isProblem(issueOf(r))).length;

function greedyFix(d, day, locked){
  const why = {};
  const rowOf = id => compute(day, d).find(r => r.it.id === id);
  const prob = id => { const i = issueOf(rowOf(id)); return isProblem(i) ? i : null; };
  const cutTo = (it, nd) => { const curD = d.cut[it.id] ?? it.dur; if (nd >= curD) return; d.cut[it.id] = nd; d.auto.cut[it.id] = true; };
  const skip = (it, reason) => { if (d.keep && d.keep[it.id]) return; d.skip[it.id] = true; d.auto.skip[it.id] = true; if (reason) why[it.id] = reason; };
  const handled = new Set();
  for (let guard = 0; guard < 40; guard++) {
    const rows = compute(day, d);
    const ci = rows.findIndex(r => isProblem(issueOf(r)) && !handled.has(r.it.id) && !locked.has(r.it.id));
    if (ci < 0) break;
    const tgt = rows[ci].it; handled.add(tgt.id);
    if (tgt.options && tgt.options.length > 1) {
      const orig = d.choice[tgt.id] ?? 0; let best = orig, bestOver = prob(tgt.id)?.over ?? 0;
      tgt.options.forEach((o, k) => { if (k === orig) return; d.choice[tgt.id] = k; const i = prob(tgt.id), ov = i ? i.over : 0; if (ov < bestOver) { best = k; bestOver = ov; } });
      d.choice[tgt.id] = best;
      if (!prob(tgt.id)) continue;
    }
    const fixOverrun = () => { const i = prob(tgt.id); if (!i || i.k !== 'overrun' || tgt.pri === 'anchor') return; const r = rowOf(tgt.id); cutTo(tgt, Math.max(r.minD, r.hours.close - r.s)); };
    fixOverrun();
    let i = prob(tgt.id);
    if (i && i.k !== 'overrun' && isFinite(i.over) && i.over > 0) {
      const seg = rows.slice(0, ci).filter(r => !r.skipped && r.it.pri !== 'anchor' && !locked.has(r.it.id) && !d.done[r.it.id]).reverse();
      const by = p => seg.filter(r => r.it.pri === p);
      const steps = [
        ...by('flex').map(r => ['cut', r.it]), ...by('optional').map(r => ['cut', r.it]),
        ...by('optional').map(r => ['skip', r.it]), ...by('core').map(r => ['cut', r.it]),
        ...by('flex').map(r => ['skip', r.it]),
      ];
      for (const [type, it] of steps) {
        const cur = prob(tgt.id);
        if (!cur || cur.k === 'overrun' || !isFinite(cur.over) || cur.over <= 0) break;
        if (d.skip[it.id]) continue;
        if (type === 'cut') { const curD = d.cut[it.id] ?? it.dur, min = it.minDur ?? Math.round(it.dur / 2); if (curD - min > 0) cutTo(it, curD - Math.min(curD - min, cur.over)); }
        else skip(it, 'make-room');
      }
      fixOverrun();
    }
    i = prob(tgt.id);
    if (i && tgt.pri !== 'anchor') skip(tgt, i.k === 'late' ? 'late' : 'impossible');   // 照現在的時間已經趕不上 → 略過，後面往前遞補
  }
  // 放鬆：不需要的略過／縮短就恢復（提早或前面空出時間時）
  let pc = probCount(day, d);
  for (const id of Object.keys(d.auto.skip)) {
    if (locked.has(id) || !day.items.some(x => x.id === id)) continue;
    delete d.skip[id];
    if (probCount(day, d) > pc) d.skip[id] = true; else { delete d.auto.skip[id]; delete why[id]; }
  }
  for (const id of Object.keys(d.auto.cut)) {
    if (locked.has(id) || !day.items.some(x => x.id === id)) continue;
    const keep = d.cut[id]; delete d.cut[id];
    if (probCount(day, d) > pc) d.cut[id] = keep; else delete d.auto.cut[id];
  }
  return why;
}

function scoreOf(d, day, baseGone, moved, ctx){
  const rows = compute(day, d);
  let sc = rows.filter(r => isProblem(issueOf(r))).length * PEN.problem;
  if (ctx.live) rows.forEach(r => { if (!r.skipped && !ctx.locked.has(r.it.id) && !d.done[r.it.id] && r.s < ctx.now - 1) sc += PEN.problem; });   // 不能排到「現在」之前
  rows.forEach(r => { if (r.skipped && !baseGone.has(r.it.id)) sc += PEN.skip[r.it.pri] || 100; });   // 略過或因打烊被隱藏都算
  day.items.forEach(it => {
    const c = d.cut[it.id]; if (c != null && c < it.dur) sc += it.dur - c;
  });
  return sc + (moved ? PEN.move : 0);
}

function planRescue(dayId){
  const base = clone(state);
  base.choice = base.choice || {}; base.auto = base.auto || { skip:{}, cut:{} };
  const di = base.days.findIndex(x => x.id === dayId);
  const n = nowInfo(), live = n.date === base.days[di].date;
  const rows0 = compute(base.days[di], base);
  const locked = new Set(rows0.filter(r => base.done[r.it.id] || (live && !r.skipped && r.s <= n.min)).map(r => r.it.id));
  const items0 = base.days[di].items;
  let lastLock = -1; items0.forEach((it, i) => { if (locked.has(it.id)) lastLock = i; });
  items0.forEach(it => {   // 之前智慧調整的結果先還原
    if (locked.has(it.id)) return;
    if (base.auto.skip[it.id]) { delete base.skip[it.id]; delete base.auto.skip[it.id]; }
    if (base.auto.cut[it.id]) { delete base.cut[it.id]; delete base.auto.cut[it.id]; }
  });
  // 候選順序：原本順序 ＋ 把有問題的行程移到其他位置
  const idx = items0.map((_, i) => i);
  let lastFix = -1; items0.forEach((it, i) => { if (it.fixOrder) lastFix = i; });   // 順序固定的站（例如機場上車點）之前不能插入別站
  const movable = idx.filter(i => i > Math.max(lastLock, lastFix) && items0[i].pri !== 'anchor' && !items0[i].fixOrder && !items0[i].br && !items0[i].split);
  const probs = compute(base.days[di], base).map((r, i) => isProblem(issueOf(r)) ? i : -1).filter(i => movable.includes(i));
  const cands = [{ ord: idx, moved: null }];
  probs.forEach(i => movable.forEach(j => {
    if (j === i) return;
    const o = idx.filter(k => k !== i); const at = o.indexOf(j);
    o.splice(j > i ? at + 1 : at, 0, i);
    cands.push({ ord: o, moved: { id: items0[i].id, after: o.indexOf(i) > 0 ? items0[o[o.indexOf(i) - 1]].id : null } });
  }));
  const baseGone = new Set(compute(base.days[di], base).filter(r => r.skipped).map(r => r.it.id));
  let best = null;
  for (const c of cands) {
    const d = clone(base);
    d.days[di].items = c.ord.map(k => clone(items0[k]));
    const why = greedyFix(d, d.days[di], locked);
    const sc = scoreOf(d, d.days[di], baseGone, c.moved, { live, now: n.min, locked });
    if (!best || sc < best.sc) best = { d, sc, why, moved: c.moved };
  }
  // 跟目前的狀態比，列出改了什麼
  const d = best.d, day = d.days[di], oldDay = state.days[di];
  const oldRows = compute(oldDay, state), newRows = compute(day, d);
  const changes = [];
  if (best.moved) {
    const it = day.items.find(x => x.id === best.moved.id), af = best.moved.after && day.items.find(x => x.id === best.moved.after);
    changes.push({ type:'move', title: view(it, day, d).title, after: af ? view(af, day, d).title : null });
  }
  day.items.forEach(it => {
    const o = oldRows.find(r => r.it.id === it.id), nw = newRows.find(r => r.it.id === it.id);
    const title = (nw && nw.v.title) || it.title;
    if (nw.skipped && !(o && o.skipped)) return changes.push({ type:'skip', title, why: best.why[it.id] || (nw.autoHidden ? 'impossible' : '') });
    if (!nw.skipped && o && o.skipped) return changes.push({ type:'restore', title });
    if (nw.skipped || !o || o.skipped) return;
    if (it.options && o.v.title !== nw.v.title) changes.push({ type:'choose', title: nw.v.title, from: o.v.title });
    if (nw.dur < o.dur) changes.push({ type:'cut', title, from: o.dur, to: nw.dur });
    else if (nw.dur > o.dur) changes.push({ type:'longer', title, from: o.dur, to: nw.dur });
  });
  const remaining = newRows.filter(r => isProblem(issueOf(r)));
  return { draft: d, changes, remaining, preview: newRows.filter(r => !r.skipped), live, now: n };
}

/* =========================================================
   6. 畫面
   ========================================================= */
function render(){
  const home = screen === 'home', sum = screen === 'sum';
  document.body.classList.toggle('dayscreen', !home);
  document.body.classList.toggle('homescreen', home);
  $('#tabs').innerHTML = home || sum ? '' : renderTabs();
  $('#day').innerHTML = home ? renderHome() : sum ? renderSummary() : renderDay(curDay());
  if (!sum) annotateRp($('#day'));
  document.body.classList.toggle('docked', !!$('.factions.dock'));
  document.body.classList.toggle('focusmode', !home && !sum && (state.view || 'focus') === 'focus');
  { const d = curDay(); $('#abDay').textContent = sum ? '旅程總結' : `Day ${state.days.indexOf(d) + 1}・${d.title}`; }
  tickClocks();
  keepAwake();
}
/* ---------- 總覽（landing）：每天一列，點進去才看當天 ---------- */
const homeName = r => {
  const o = r.it.options && r.it.options[r.v.pick];
  let t = (o && o.short) || r.v.title.split(/[・（(]/)[0].trim();
  if (/^[一-鿿]/.test(t) && t.includes(' ')) t = t.split(' ')[0];
  return t;
};
function renderHome(){
  const n = nowInfo();
  const list = state.days.map((d, i) => {
    const rows = compute(d), act = rows.filter(r => !r.skipped);
    const [, m, dd] = d.date.split('-');
    const stops = rows.filter(r => !r.off && (!state.skip[r.it.id] || (state.auto && state.auto.skip[r.it.id])) && r.it.pri !== 'anchor' && !/飯店|酒店|出發|休息|上車點|櫃台上車|抵達/.test(r.v.title)).map(homeName);
    const cost = act.reduce((a, r) => a + (+r.it.cost || 0), 0);
    const sp = spendOf(rows);
    const today = d.date === n.date, past = d.date < n.date;
    const doneN = act.filter(r => state.done[r.it.id]).length;
    return `<button class="hday ${today ? 'today' : ''} ${past ? 'past' : ''}" data-act="open-day" data-day="${d.id}">
      <div class="hd-date"><b>${+m}.${dd}</b><small>週${dow(d.date)}</small></div>
      <div class="hd-main">
        <div class="hd-k">DAY ${pad(i + 1)}${today ? '<span class="hd-now">今天</span>' : ''}${past ? '<span class="hd-past">已結束</span>' : ''}</div>
        <h3>${esc(d.title)}</h3>
        <p>${esc(stops.slice(0, 4).join(' / '))}${stops.length > 4 ? ' …' : ''}</p>
        <div class="hd-meta">${act.length ? `<span>${fmt(act[0].s)} – ${fmt(act[act.length - 1].e)}</span>` : ''}<span>${act.length} 站${today && doneN ? `・完成 ${doneN}` : ''}</span>${sp.n ? `<span class="hd-cost">今日開銷 2 人約 ${kRange(sp.tot.map(Math.round))} ≈ ${kTWD(sp.tot)}</span>` : ''}</div>
        ${sp.n ? spendGrid(sp) : ''}
      </div>
      <span class="hd-go">${ic('arrow', 16)}</span>
    </button>`;
  }).join('');
  const all = { c:{}, tot:[0, 0], n:0 };   // 全程總計：每天依目前選的方案
  state.days.forEach(d => { const sp = spendOf(compute(d)); all.n += sp.n; all.tot[0] += sp.tot[0]; all.tot[1] += sp.tot[1];
    Object.entries(sp.c).forEach(([k, v]) => { all.c[k] = all.c[k] || [0, 0]; all.c[k][0] += v[0]; all.c[k][1] += v[1]; }); });
  const totBox = all.n ? `<section class="tripsum"><div class="home-k">行前預估・${state.days.length} 天</div>
      <div class="ts-big"><span>2 人約</span><b>${kRange(all.tot.map(Math.round))}</b><small>≈ ${kTWD(all.tot)}</small></div>
      ${spendGrid(all)}
      <p class="ts-note">含 Grab、吃喝、按摩、門票、購物；分頭的日子照目前選的方案算。不含機票、住宿。</p></section>` : '';
  const vs = vatSum(), shop = all.c.shop;
  const vatBox = `<button class="vatcard" data-act="open-vat">
      <span class="vc-l"><span class="home-k">退稅</span>${vs.rows.length
        ? (vs.refund ? `<b>可退 Rp ${comma(vs.refund)}</b><small>≈ NT$ ${comma(vs.refund / rate)}・已記 ${vs.rows.length} 張發票</small>`
                     : `<b>還差稅額 Rp ${comma(vs.need)}</b><small>約再買 Rp ${comma(vs.needBuy)} ≈ NT$ ${comma(vs.needBuy / rate)}・已記 ${vs.rows.length} 張</small>`)
        : `<b>目前會退 Rp 0</b><small>合計最低要買 Rp ${comma(buyFor(VAT_MIN_TOTAL))} ≈ NT$ ${comma(buyFor(VAT_MIN_TOTAL) / rate)}</small>`}</span>
      <span class="mb-r">計算 ${ic('arrow', 14)}</span></button>`;
  const sumBox = `<button class="vatcard sumcard" data-act="open-sum"><span class="vc-l"><span class="home-k">旅程總結</span>
      <b>實際花費 ${ntd(SUMMARY.total)}</b><small>2 人・含機票住宿・實際走的行程</small></span><span class="mb-r">打開 ${ic('arrow', 14)}</span></button>`;
  return `${sumBox}<section class="home"><div class="home-k">原訂行程</div>${list}</section>${totBox}${vatBox}
    <p class="tail">Selamat jalan · 一路順風</p>`;
}
/* ---------- 旅程總結：實際行程與花費（資料在 summary.js） ---------- */
const ntd = v => `NT$ ${Math.round(v).toLocaleString('en-US')}`;
const CUR = { IDR:'Rp', HKD:'HK$', TWD:'NT$' };
// 原始幣種；全部都是台幣付的就不重複列
const origOf = o => { const k = Object.keys(o); return k.length === 1 && k[0] === 'TWD' ? '' : k.map(c => `<span>${CUR[c]} ${o[c].toLocaleString('en-US')}</span>`).join(' '); };
const PLAN_TAG = { '同':['same','照原訂'], '改':['chg','改成'], '加':['add','多去了'], '無':['none','沒有紀錄'] };
function renderSummary(){
  const T = SUMMARY.total;
  const cats = SUMMARY.cats.map(([k, sub, v, o]) => `<tr><th scope="row">${esc(k)}${sub ? `<small>${esc(sub)}</small>` : ''}${origOf(o) ? `<em class="orig">${origOf(o)}</em>` : ''}</th><td>${Math.round(v).toLocaleString('en-US')}</td><td>${(v / T * 100).toFixed(1)}%</td></tr>`).join('');
  const days = SUMMARY.days.map((d, i) => {
    const [, m, dd] = d.date.split('-');
    const plan = d.plan.map(([k, t]) => `<li><i class="pt ${PLAN_TAG[k][0]}">${PLAN_TAG[k][1]}</i><span>${esc(t)}</span></li>`).join('');
    const stops = d.stops.map(s => `<li class="${s.g ? 'ride' : ''}"><time>${s.t || '—'}</time><span>${s.g ? `${ic('car', 14)}<span class="sr">Grab：</span>` : ''}${esc(s.n)}${s.x ? `<small>${esc(s.x)}</small>` : ''}</span><b>${ntd(s.v)}${origOf(s.o) ? `<em class="orig">${origOf(s.o)}</em>` : ''}</b></li>`).join('');
    return `<section class="sday"><div class="sd-h"><div class="hd-k">DAY ${pad(i + 1)}・${+m}.${dd} 週${dow(d.date)}</div><h3>${esc(d.title)}</h3><b class="sd-t">${ntd(d.total)}</b><em class="orig">${origOf(d.o)}</em></div>
      <ul class="splan">${plan}</ul>
      <details><summary>當天明細・${d.stops.length} 筆</summary><ul class="sstops">${stops}</ul></details></section>`;
  }).join('');
  return `<section class="sumhead"><div class="home-k">旅程總結</div><h2>${ntd(T)}</h2><p>2 人 5 天，平均每人 ${ntd(T / 2)}</p></section>
    <table class="scat"><caption>花費分類</caption><thead><tr><th scope="col">項目</th><th scope="col">台幣</th><th scope="col">占比</th></tr></thead><tbody>${cats}</tbody></table>
    <div class="home-k sk">實際走的行程</div>${days}
    <p class="ts-note snote">時間是收據或叫車紀錄的時間，和實際到達可能差幾分鐘；過了午夜的消費算在隔天。每天的金額不含機票和住宿。「沒有紀錄」表示記帳檔裡找不到這一站的消費。<br>台幣是依記帳檔的匯率換算：Rp 1,000 約 NT$ 1.8，HK$ 1 約 NT$ 4.24。台幣付款的就只列台幣。<br>往返雅加達機場的車資、簽證費、網卡、保險沒有記到，不在總額裡。</p>
    <p class="sback"><button class="pill" data-act="home">回到總覽</button></p>`;
}
function renderTabs(){
  const n = nowInfo();
  return state.days.map((d, i) => {
    const [, m, dd] = d.date.split('-');
    return `<button class="tab ${d.id === curDay().id ? 'on' : ''} ${d.date === n.date ? 'today' : ''}" data-act="tab" data-day="${d.id}" aria-label="Day ${i+1}">
      <div class="d">${+m}.${dd}</div><div class="w">週${dow(d.date)}</div><span class="pip"></span></button>`;
  }).join('');
}

function renderDay(day){
  const idx = state.days.indexOf(day);
  const rows = compute(day);
  const act = rows.filter(r => !r.skipped);
  const n = nowInfo(), live = n.date === day.date;
  const cost = act.reduce((a, r) => a + (+r.it.cost || 0), 0);
  const conflicts = act.filter(r => isProblem(issueOf(r)));
  const adjusted = day.items.some(it => state.done[it.id] || state.skip[it.id] || state.cut[it.id] != null || state.pins[it.id] != null);
  const rain = !!state.rain[day.id];
  const focus = (state.view || 'focus') === 'focus';
  const nowId = live ? (act.find(r => r.s <= n.min && n.min < r.e) || {}).it?.id : null;
  const nextActive = i => { for (let j = i + 1; j < rows.length; j++) if (!rows[j].skipped) return rows[j]; return null; };

  let h = `<section class="dayhead">
    ${focus ? '' : `<div class="dayk">Day ${pad(idx+1)} · 週${dow(day.date)}</div>
    <div class="daytitle"><h2>${esc(day.title)}</h2><button data-act="edit-day" aria-label="編輯這一天">${ic('edit',16)}</button></div>`}
    ${focus ? '' : `<p class="area">${esc(day.area || '')}</p>`}
    <div class="stats ${focus ? 'hide' : ''}">
      ${act.length ? `<span>時段 <b>${fmt(act[0].s)} – ${fmt(act[act.length-1].e)}</b></span>` : ''}
      <span>行程 <b>${act.length}</b> 站${rows.filter(r => !r.off).length > act.length ? `（略過 ${rows.filter(r => !r.off).length - act.length}）` : ''}</span>
      ${(() => { const sp = spendOf(rows); return sp.n ? `<span>今日開銷 2 人 <b>${kRange(sp.tot.map(Math.round))}</b> ≈ ${kTWD(sp.tot)}</span>${spendGrid(sp)}` : ''; })()}
    </div>
    <div class="controls">
      <div class="seg view" role="group" aria-label="顯示方式">
        <button class="${focus ? 'on' : ''}" data-act="view" data-v="focus">${ic('clock',14)}現在</button>
        <button class="${focus ? '' : 'on'}" data-act="view" data-v="list">${ic('sliders',14)}全部</button>
      </div>
      ${branchSeg(day)}
      ${focus ? `<button class="pill ghost" data-act="ctrl">${ic('sliders',14)}${ctrlOpen ? '收起' : '天氣・交通'}</button>` : ''}
      <div class="ctrl-more ${focus && !ctrlOpen ? 'hide' : ''}">
      <div class="seg rain" role="group" aria-label="天氣">
        <button class="${rain ? '' : 'on'}" data-act="rain" data-v="0">${ic('sun',14)}晴天</button>
        <button class="${rain ? 'on' : ''}" data-act="rain" data-v="1">${ic('rain',14)}雨天備案</button>
      </div>
      <div class="seg" role="group" aria-label="交通狀況">
        ${TRAFFIC.map(t => `<button class="${state.traffic === t.v ? 'on' : ''}" data-act="traffic" data-v="${t.v}">${t.v === 0 ? ic('clock',14) : ''}${t.label}</button>`).join('')}
      </div>
      <button class="pill gold" data-act="rescue">${ic('spark',14)}智慧調整</button>
      ${adjusted ? `<button class="pill ghost" data-act="reset-day">${ic('undo',14)}清除今日調整</button>` : ''}
      </div>
    </div>
  </section>`;

  if (focus) {}
  else if (live) h += nowCard(day, rows, n);
  else if (idx === 0 || n.date < state.days[0].date) h += `<div class="hint">${ic('clock',16)}<div>出發當天，這裡會出現「現在該做什麼」：一鍵完成、延後 15／30 分，或從現在重新排，後面的行程會自動順延。想先試用，可到右上角設定開啟「模擬時間」。</div></div>`;

  if (conflicts.length) {
    const c = conflicts[0];
    h += `<div class="alert"><div><b>照目前安排：${esc(c.v.title)}</b><small>${esc(issueText(c))}${conflicts.length > 1 ? `・另有 ${conflicts.length - 1} 個行程也有時間問題` : ''}</small></div><button data-act="rescue">${ic('spark',14)}智慧調整</button></div>`;
  }

  if (focus) {
    h += focusHTML(day, rows, n, live);
    h += `<p class="tail">${idx === state.days.length - 1 ? 'Sampai jumpa lagi, Jakarta.' : 'Selamat jalan · 一路順風'}</p>`;
    return h;
  }
  h += `<div class="legend">${Object.entries(PRI).map(([k, p]) => `<span><i style="background:${p.color}${k === 'optional' ? ';background:transparent;border:1px dashed ' + p.color : ''}"></i>${p.label}<small style="color:var(--faint)">${p.hint}</small></span>`).join('')}</div>`;

  h += `<section class="timeline">`;
  rows.forEach((r, i) => {
    if (!r.skipped && r.gap >= 10 && i > 0) h += `<div class="leg gap"><div></div><div class="rail"></div><div class="leg-in">${ic('clock',13)}空檔 ${hm(r.gap)}${r.waitOpen ? `・等 ${fmt(r.s)} 開門` : ''}</div></div>`;
    h += rowHTML(r, day, r.it.id === nowId);
    const nx = r.skipped ? null : nextActive(i);
    if (nx && r.travel > 0) {
      const L = legBits(r), m = L.m;
      h += `<div class="leg"><div></div><div class="rail"></div><div class="leg-in">${ic(m.ic,14)}${m.label} 約 ${hm(r.travel)}${L.money ? `・${L.money}` : ''}${L.why ? `<span class="x">${L.why}</span>` : ''}${L.conv ? '<span class="x">超過 800m 改搭</span>' : ''}${L.f && L.f.late ? '<span class="x">深夜加價</span>' : L.f && L.f.peak ? '<span class="x">尖峰可能加價</span>' : ''}
        <a href="${mapDir(r.v.place, nx.v.place, effMode(r.it))}" target="_blank" rel="noopener">${ic('arrow',12)}路線</a></div></div>`;
    }
  });
  h += `<div class="addrow"><div></div><div></div><button class="addbtn" data-act="add">${ic('plus',16)}新增行程</button></div></section>`;
  h += `<p class="tail">${idx === state.days.length - 1 ? 'Sampai jumpa lagi, Jakarta.' : 'Selamat jalan · 一路順風'}</p>`;
  return h;
}

function lanesHTML(sp){
  if (!sp) return '';
  const L = (k, n) => sp[k] ? `<div class="lane l-${k}"><span class="who">${n}</span><b>${esc(sp[k].t)}</b>${sp[k].d ? `<small>${esc(sp[k].d)}</small>` : ''}</div>` : '';
  return `<div class="lanes">${L('en', 'En')}${L('sky', 'Sky')}</div>`;
}
function branchSeg(day){
  if (!day.branch) return '';
  const b = branchOf(day), B = day.branch;
  return `<div class="seg brseg" role="group" aria-label="${esc(B.q)}"><span class="brk">${esc(B.q)}</span>
    ${(B.order || 'ab').split('').map(k => `<button class="${b === k ? 'on' : ''}" data-act="branch" data-v="${k}">${esc(B[k])}</button>`).join('')}</div>`;
}
function rowHTML(r, day, isNow){
  const it = r.it, v = r.v;
  if (r.off) return '';
  if (r.autoHidden) return `<div class="row skipped p-${it.pri}"><div class="time">—</div><div class="rail"><span class="dot"></span></div>
    <div class="card"><span class="t">${esc(v.title)}</span><span class="hidnote">${r.hours && r.hours.dayoff ? '當天公休' : '到達時已打烊'}・自動隱藏</span></div></div>`;
  if (r.skipped) return `<div class="row skipped p-${it.pri}"><div class="time">—</div><div class="rail"><span class="dot"></span></div>
    <div class="card"><span class="t">${esc(v.title)}</span>${state.auto && state.auto.skip[it.id] ? '<span class="hidnote">趕不上・已自動略過</span>' : ''}<button class="mini" data-act="unskip" data-id="${it.id}">恢復</button></div></div>`;
  const done = !!state.done[it.id];
  const cut = state.cut[it.id];
  const iss = issueOf(r);
  const tags = [`<span class="tag t-${it.pri}">${it.pri === 'anchor' ? ic('lock',11,2) : ''}${PRI[it.pri].label}${it.pri === 'anchor' && it.fixed ? ' ' + esc(it.fixed) : ''}</span>`];
  if (isNow) tags.unshift(`<span class="tag t-now">NOW</span>`);
  if (iss && !done) {
    const lab = { late:`會晚 ${hm(r.late)}`, tight:`過最晚抵達 ${fmt(r.hours.deadline)}`, closed: r.hours.dayoff ? '當天公休' : '到達時已打烊',
                  overrun:`${fmtC(r.hours.close)} 打烊`, notopen:`${fmt(r.hours.open)} 才開門` }[iss.k];
    tags.push(`<span class="tag ${iss.k === 'overrun' || iss.k === 'notopen' ? 't-adj' : 't-late'}">${ic('clock',11,2)}${lab}</span>`);
  }
  if (r.autoPick) tags.push(`<span class="tag t-adj">原選擇來不及・已自動換</span>`);
  if (v.wetWarn) tags.push(`<span class="tag t-late">${ic('rain',11,2)}露天・下雨建議換</span>`);
  if (v.isAlt) tags.push(`<span class="tag t-rain">${ic('rain',11,2)}雨天備案</span>`);
  if (cut != null && cut !== it.dur) tags.push(`<span class="tag t-adj">${cut < it.dur ? `縮短 ${it.dur}→${cut} 分` : `延長 ${cut - it.dur} 分`}</span>`);
  if (r.pinned) tags.push(`<span class="tag t-adj">已重排</span>`);
  if (it.fixed && it.pri !== 'anchor') tags.push(`<span class="tag">${esc(it.fixed)} 後</span>`);
  { const pc = payChip(r); if (pc) tags.push(pc); }
  const pf = parseHours(v.hours);
  const hoursLine = pf ? `<span class="hrs">營業 ${fmtRanges(pf(dowNum(day.date)))}${r.hours && r.hours.deadline != null ? `・<b class="dl">最晚 ${fmt(r.hours.deadline)} 到</b>` : ''}<i>${({ official:'官網', ref:'參考', user:'自填' })[v.hoursSrc] || ''}</i></span>` : '';
  const optChip = (o, k) => {
    const h = checkHours(o.hours, day.date, r.s, r.s + it.dur, Math.max(it.dur, +it.lastIn || 0));
    const st = !h ? '' : h.k === 'ok' ? `最晚 ${fmt(h.deadline)} 到` : h.k === 'overrun' ? `${fmtC(h.close)} 打烊` : h.k === 'tight' ? `剩 ${h.left} 分` : h.k === 'before' ? `${fmt(h.open)} 開` : (h.dayoff ? '公休' : '已打烊');
    const bad = h && (h.k === 'tight' || h.k === 'closed');
    return `<button class="opt ${k === v.pick ? 'on' : ''} ${bad ? 'bad' : ''}" data-act="choose" data-id="${it.id}" data-k="${k}">${k === v.pick ? ic('check',12,2.4) : ''}${esc(o.short || o.title)}${st ? `<small>${st}</small>` : ''}</button>`;
  };
  return `<div class="row p-${it.pri} ${done ? 'is-done' : ''} ${isNow ? 'is-now' : ''} ${isProblem(iss) && !done ? 'is-late' : ''}">
    <div class="time"><b style="${it.pri === 'anchor' ? 'color:var(--gold)' : ''}">${fmt(r.s)}</b><span>${fmt(r.e)}</span></div>
    <div class="rail"><button class="dot" data-act="done" data-id="${it.id}" aria-label="${done ? '標記為未完成' : '標記為完成'}">${ic('check',13,2.4)}</button></div>
    <article class="card" data-act="edit" data-id="${it.id}">
      <div class="tags">${tags.join('')}</div>
      <h3>${esc(v.title)}</h3>
      ${lanesHTML(it.split)}
      ${v.place ? `<p class="place">${ic('pin',12)}${esc(v.place)}</p>` : ''}
      ${it.options ? (() => {
        const show = r.viable && r.viable.length ? r.viable : it.options.map((_, k) => k);
        const hid = it.options.length - show.length;
        return `<div class="opts">${show.map(k => optChip(it.options[k], k)).join('')}</div><p class="optnote">${fmt(r.s)} 到達時還能去的 ${show.length} 間${hid ? `・已隱藏 ${hid} 間（打烊或來不及）` : ''}</p>`;
      })() : ''}
      ${isProblem(iss) && !done && iss.k !== 'late' ? `<p class="warnline">${esc(issueText(r, iss))}</p>` : ''}
      ${v.note ? `<p class="note">${esc(v.note)}</p>` : ''}
      <div class="foot">
        <span>${ic('clock',12)}</span><span>${hm(r.dur)}</span>
        ${it.cost ? `<span>${idrShort(+it.cost)} ≈ ${twd(+it.cost)}</span>` : ''}
        ${hoursLine}
        <span class="sp"></span>
        ${v.place ? `<a href="${mapSearch(v.place)}" target="_blank" rel="noopener">${ic('pin',12)}地圖</a>` : ''}
        ${it.pri !== 'anchor' ? `<button class="skip" data-act="skip" data-id="${it.id}">略過</button>` : ''}
      </div>
    </article></div>`;
}

/* 目前這一站：第一個「沒完成、而且還沒結束」的行程；
   手動調整過（從現在開始／再 15 分）的行程即使超時也會留著，提醒按完成 */
const shortT = t => t.split(/[・（(]/)[0].slice(0, 14);
function currentRow(day, rows, n){
  return rows.find(r => !r.skipped && !state.done[r.it.id] &&
    (r.e > n.min || state.pins[r.it.id] != null || state.cut[r.it.id] != null)) || null;
}
/* =========================================================
   「現在」模式：一條整天的進度軌道 ＋ 只講現在這一站
   ========================================================= */
let peekId = null, ctrlOpen = false, screen = 'home';   // 點軌道預覽的那一站（不存檔）
function ringSVG(frac, tone){
  const R = 54, C = 2 * Math.PI * R, f = Math.max(0, Math.min(1, frac || 0));
  return `<svg viewBox="0 0 132 132" width="132" height="132" aria-hidden="true">
    <circle cx="66" cy="66" r="${R}" fill="none" stroke="var(--paper-2)" stroke-width="8"/>
    <circle cx="66" cy="66" r="${R}" fill="none" stroke="${tone}" stroke-width="8" stroke-linecap="round"
      stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 66 66)"/></svg>`;
}
function focusHTML(day, rows, n, live){
  const act = rows.filter(r => !r.skipped);
  if (!act.length) return `<p class="muted" style="margin:30px 0">這一天還沒有行程。</p>`;
  const cur = live ? currentRow(day, rows, n) : null;
  const sel = act.find(r => r.it.id === peekId) || cur || act.find(r => !state.done[r.it.id]) || act[0];
  const isCur = !!cur && sel.it.id === cur.it.id;
  const i = act.indexOf(sel), prev = act[i - 1], next = act[i + 1];
  const done = !!state.done[sel.it.id], iss = issueOf(sel);

  /* 軌道 */
  const t0 = act[0].s, t1 = Math.max(act[act.length - 1].e, t0 + 60), span = t1 - t0;
  const pct = m => ((m - t0) / span * 100).toFixed(2);
  const segs = act.map(r => {
    const cls = [state.done[r.it.id] ? 'done' : '', r === sel ? 'sel' : '', isProblem(issueOf(r)) ? 'bad' : '', r.it.pri === 'anchor' ? 'anchor' : '', r.it.pri === 'optional' ? 'opt' : ''].join(' ');
    return `<button class="seg2 ${cls}" style="left:${pct(r.s)}%;width:max(10px,${((r.e - r.s) / span * 100).toFixed(2)}%)" data-act="peek" data-id="${r.it.id}" aria-label="${esc(r.v.title)} ${fmt(r.s)}"></button>`;
  }).join('');
  const ticks = []; for (let h = Math.ceil(t0 / 60) * 60; h <= t1; h += (span > 600 ? 180 : span > 300 ? 120 : 60)) ticks.push(`<span style="left:${pct(h)}%">${fmt(h).slice(0, 2)}</span>`);
  const needle = live && n.min >= t0 - 20 && n.min <= t1 + 20 ? `<i class="needle" style="left:${pct(Math.max(t0, Math.min(t1, n.min)))}%" data-t="${fmt(n.min)}"></i>` : '';
  const selLabel = `<div class="rail-label" style="left:clamp(0%, ${pct(sel.s)}%, 70%)">${fmt(sel.s)} · ${esc(shortT(sel.v.title))}</div>`;

  /* 狀態與倒數環 */
  let status, big, small, frac = 0, tone = 'var(--emerald-2)', btns = '';
  const movingFromPrev = prev && (state.done[prev.it.id] || n.min >= prev.e);
  if (done) { status = '已完成'; big = '✓'; small = `${fmt(sel.s)}–${fmt(sel.e)}`; frac = 1; }
  else if (isCur && n.min < sel.s) {
    status = movingFromPrev ? '前往中' : '下一站';
    big = String(sel.s - n.min); small = '分鐘後開始';
    const from = prev ? prev.e : sel.s - 60; frac = 1 - (sel.s - n.min) / Math.max(1, sel.s - from);
    btns = movingFromPrev
      ? `<button class="fb primary" data-act="live-start">${ic('pin',18)}抵達了</button><button class="fb" data-act="live-plus" data-min="15">晚 15 分</button><button class="fb" data-act="live-plus" data-min="30">晚 30 分</button>`
      : `<button class="fb primary" data-act="live-done">${esc(shortT(prev ? prev.v.title : ''))} 完成・出發</button><button class="fb" data-act="live-plus" data-min="15">晚 15 分</button><button class="fb" data-act="live-start">已抵達</button>`;
  } else if (isCur && n.min < sel.e) {
    status = '進行中'; big = String(sel.e - n.min); small = `分鐘剩餘<br>${fmt(sel.e)} 結束`; frac = (n.min - sel.s) / Math.max(1, sel.e - sel.s); tone = 'var(--gold)';
    btns = `<button class="fb primary" data-act="live-done">${ic('check',18,2.2)}完成</button><button class="fb" data-act="live-plus" data-min="15">再 15 分</button><button class="fb" data-act="live-plus" data-min="30">再 30 分</button>`;
  } else if (isCur) {
    status = '超過預定時間'; big = '+' + (n.min - sel.e); small = '分鐘'; frac = 1; tone = 'var(--red)';
    btns = `<button class="fb primary" data-act="live-done">${ic('check',18,2.2)}完成</button><button class="fb" data-act="live-plus" data-min="15">再 15 分</button><button class="fb" data-act="live-plus" data-min="30">再 30 分</button>`;
  } else {
    status = live ? (sel.s > n.min ? '稍後・預覽' : '較早・預覽') : '預覽';
    big = fmt(sel.s); small = `${hm(sel.dur)}<br>到 ${fmt(sel.e)}`; frac = 0;
  }
  if (!btns) btns = `<button class="fb" data-act="edit" data-id="${sel.it.id}">${ic('edit',16)}編輯</button>${sel.it.pri !== 'anchor' ? `<button class="fb" data-act="skip" data-id="${sel.it.id}">略過</button>` : ''}${live && cur && !isCur ? `<button class="fb primary" data-act="peek-now">回到現在</button>` : ''}`;
  else btns += `<button class="fb ghost" data-act="edit" data-id="${sel.it.id}" aria-label="編輯">${ic('edit',16)}</button>`;

  /* 重點資訊 */
  const facts = [];
  facts.push(`<li><span>時段</span><b>${fmt(sel.s)} – ${fmt(sel.e)}</b><em>${hm(sel.dur)}</em></li>`);
  if (prev && prev.travel > 0) {
    const L = legBits(prev), m = L.m, f = L.f;
    facts.push(`<li><span>前往</span><b>${m.label} ${hm(prev.travel)}${f ? `・${kRange([f.lo, f.hi])}` : ''}</b><em>${f ? `≈ ${kTWD([f.lo, f.hi])}・` : ''}${L.why ? esc(L.why) + ' ' : ''}${L.conv ? '超過 800m 改搭 ' : ''}${f && f.late ? '<i class="late">深夜車少、可能加價，提早叫車</i> ' : f && f.peak ? '<i class="late">尖峰可能加價</i> ' : ''}<a href="${mapDir(prev.v.place, sel.v.place, effMode(prev.it))}" target="_blank" rel="noopener">路線</a></em></li>`);
  }
  if (sel.hours) facts.push(`<li><span>營業</span><b>${fmtRanges(sel.hours.today || [])}</b><em>${sel.hours.deadline != null ? `最晚 ${fmt(sel.hours.deadline)} 到` : ''}</em></li>`);
  if (sel.it.pri === 'anchor' && sel.it.fixed) facts.push(`<li><span>固定</span><b>${esc(sel.it.fixed)}</b><em>時間不動</em></li>`);
  if (sel.it.cost && !sel.v.money) facts.push(`<li><span>預估</span><b>${idrShort(+sel.it.cost)}</b><em>≈ ${twd(+sel.it.cost)} ${payChip(sel)}</em></li>`);
  const mo = sel.v.money;
  const moneyBar = mo ? `<button class="moneybar" data-act="money" data-id="${sel.it.id}">
      <span class="mb-l"><span class="mk">${mo.k ? esc(mo.k) : mo.p2 ? '2 人約' : mo.gain ? '換到' : '花費'}${mo.p2 ? `<i class="src ${mo.src}">${mo.src === 'est' ? '估' : '查'}</i>` : ''}${payChip(sel)}</span>
        <b>${mo.big ? esc(mo.big) : mo.p2 ? kRange(mo.p2) : mo.gain ? esc(mo.gain.split('（')[0].replace('USD 200 ≈ ', '')) : '自由花費'}</b>
        ${mo.p2 ? `<small>≈ ${kTWD(mo.p2)}</small>` : ''}</span>
      <span class="mb-r">${mo.go ? esc(mo.go) : mo.must && mo.must.length ? '必點・價目表' : '詳情'} ${ic('arrow', 14)}</span></button>` : '';

  /* 多選一 */
  let opts = '';
  if (sel.it.options) {
    const show = sel.viable && sel.viable.length ? sel.viable : sel.it.options.map((_, k) => k);
    const hid = sel.it.options.length - show.length;
    opts = `<div class="opts">${show.map(k => `<button class="opt ${k === sel.v.pick ? 'on' : ''}" data-act="choose" data-id="${sel.it.id}" data-k="${k}">${k === sel.v.pick ? ic('check',12,2.4) : ''}${esc(sel.it.options[k].short || sel.it.options[k].title)}</button>`).join('')}</div>${hid ? `<p class="optnote">已隱藏 ${hid} 間（到達時打烊或來不及）</p>` : ''}`;
  }
  const later = act.slice(i + 2);
  const skipped = rows.length - act.length;

  return `<section class="focus">
    <div class="rail2">${selLabel}<div class="track"></div>${segs}${needle}<div class="ticks">${ticks.join('')}</div></div>
    <div class="fhead">
      <button class="fstep" data-act="peek" data-id="${prev ? prev.it.id : ''}" ${prev ? '' : 'disabled'} aria-label="上一站">${ic('up',20)}</button>
      <div class="fstatus ${isCur ? 'live' : ''}">${isCur ? '<span class="dotlive"></span>' : ''}${status}${n.sim && live ? '<span class="sim2">模擬</span>' : ''}</div>
      <button class="fstep" data-act="peek" data-id="${next ? next.it.id : ''}" ${next ? '' : 'disabled'} aria-label="下一站">${ic('down',20)}</button>
    </div>
    <h2 class="ftitle">${esc(sel.v.title)}</h2>
    ${sel.v.place ? `<p class="fplace">${ic('pin',13)}<a href="${mapSearch(sel.v.place)}" target="_blank" rel="noopener">${esc(sel.v.place)}</a></p>` : ''}
    ${isProblem(iss) && !done ? `<p class="warnline">${esc(issueText(sel, iss))}</p>` : ''}
    <div class="fbody">
      <div class="ring">${ringSVG(frac, tone)}<div class="ring-c"><b style="color:${tone}">${big}</b><small>${small}</small></div></div>
      <ul class="facts">${facts.join('')}</ul>
    </div>
    ${lanesHTML(sel.it.split)}
    ${moneyBar}
    ${sel.it.route ? `<button class="moneybar routebar" data-act="route" data-id="${sel.it.id}">
      <span class="mb-l"><span class="mk">怎麼走到上車點</span><b>${sel.it.route.steps.length} 個步驟</b><small>${esc(sel.it.route.steps[sel.it.route.steps.length - 2][0])}</small></span>
      <span class="mb-r">看路線 ${ic('arrow', 14)}</span></button>` : ''}
    ${opts}
    <div class="factions dock">${btns}</div>
    ${sel.v.note ? `<details class="fnote"><summary>備註</summary><p>${esc(sel.v.note)}</p></details>` : ''}
    <div class="fspacer"></div>
    ${next ? `<div class="next2" data-act="peek" data-id="${next.it.id}"><span class="k">接著</span><b>${fmt(next.s)}</b><span class="t">${esc(next.v.title)}</span>${sel.travel > 0 ? (() => { const f = fareOf(sel); return `<span class="m">${(MODES[effMode(sel.it)] || MODES.grab).label} ${hm(sel.travel)}${f ? `・${kRange([f.lo, f.hi])} ≈ ${kTWD([f.lo, f.hi])}` : ''}${f && f.late ? '<i class="late2">深夜加價</i>' : ''}</span>`; })() : ''}</div>` : '<div class="next2 end"><span class="k">今天最後一站</span></div>'}
    ${later.length ? `<div class="later">${later.slice(0, 3).map(r => `<button data-act="peek" data-id="${r.it.id}" class="${state.done[r.it.id] ? 'done' : ''}"><b>${fmt(r.s)}</b>${esc(r.v.title)}</button>`).join('')}</div>` : ''}
    ${false && skipped ? `<p class="optnote" style="margin-top:12px">另有 ${skipped} 站略過或因打烊隱藏，切到「全部」可以看到。</p>` : ''}
  </section>`;
}

/* 用「現在」的時間判斷營業狀況 */
function liveHours(r, day, n){
  if (!r.v.hours) return '';
  const h = checkHours(r.v.hours, day.date, n.min, n.min, 0);
  if (!h) return '';
  let t, bad = false;
  if (h.k === 'ok' || h.k === 'overrun' || h.k === 'tight') { t = `現在營業中・${fmtC(h.close)} 打烊（還有 ${hm(h.close - n.min)}）`; bad = h.close - n.min < 45; }
  else if (h.k === 'before') t = `現在還沒開門・${fmt(h.open)} 開`;
  else { t = h.dayoff ? '今天公休' : `現在已打烊${h.nextOpen != null ? `・下次 ${fmt(h.nextOpen)} 開` : ''}`; bad = true; }
  if (n.min < r.s && r.hours && r.hours.deadline != null) {   // 還沒到：倒數最晚抵達時間
    const left = r.hours.deadline - n.min;
    t += left >= 0 ? `<br>最晚 ${fmt(r.hours.deadline)} 要到（還有 ${hm(left)}）` : `<br>已過最晚抵達時間 ${fmt(r.hours.deadline)}`;
    if (left < 15) bad = true;
  }
  return `<p class="openline ${bad ? 'bad' : ''}">${ic('clock',13)}${t}</p>`;
}
function nowCard(day, rows, n){
  const act = rows.filter(r => !r.skipped);
  const cur = currentRow(day, rows, n);
  const sim = n.sim ? `<span class="sim">模擬時間</span>` : '';
  if (!cur) return `<section class="now"><div class="now-k"><span class="live"></span>NOW ${fmt(n.min)} ${sim}</div><h3>今天的行程都完成了</h3><p>好好休息，明天見。</p></section>`;
  const nx = act[act.indexOf(cur) + 1];
  let head, sub, warn = false;
  if (n.min < cur.s) { head = `下一站 · ${fmt(cur.s)}`; sub = `還有 ${hm(cur.s - n.min)}${act.indexOf(cur) > 0 ? '' : ' 開始今天的行程'}`; }
  else if (n.min < cur.e) { head = '進行中'; sub = `預計 ${fmt(cur.e)} 結束 · 還剩 ${hm(cur.e - n.min)}`; }
  else { head = '超過預定時間'; sub = `原定 ${fmt(cur.e)} 結束，已超過 ${hm(n.min - cur.e)}。完成了就按「完成」，後面會自動從現在重排。`; warn = true; }
  const anchor = cur.it.pri === 'anchor';
  const pi = act.indexOf(cur), prevOpen = pi > 0 && !state.done[act[pi - 1].it.id] ? act[pi - 1] : null;
  const live = liveHours(cur, day, n);
  const nxIss = nx ? issueOf(nx) : null;
  return `<section class="now ${warn ? 'warn' : ''}">
    <div class="now-k"><span class="live"></span>NOW ${fmt(n.min)} · ${head} ${sim}</div>
    <h3>${esc(cur.v.title)}</h3><p>${sub}</p>${live}
    <div class="now-actions">
      <button class="primary" data-act="live-done">${n.min < cur.s && prevOpen ? `${esc(shortT(prevOpen.v.title))} 完成・出發` : '完成'}</button>
      <button data-act="live-plus" data-min="15">${n.min < cur.s ? '晚 15 分' : '再 15 分'}</button>
      <button data-act="live-plus" data-min="30">${n.min < cur.s ? '晚 30 分' : '再 30 分'}</button>
      ${anchor ? '' : `<button data-act="live-start">從現在開始</button>`}
    </div>
    ${nx ? `<div class="next">接著：${esc(nx.v.title)} · ${fmt(nx.s)}${nx.hours && nx.hours.deadline != null && !isProblem(nxIss) ? `・最晚 ${fmt(nx.hours.deadline)} 要到` : ''}${isProblem(nxIss) ? `<br><b style="color:#ffcfb8">${esc(issueText(nx, nxIss))}</b>` : ''}</div>` : ''}
  </section>`;
}

function tickClocks(){
  const j = zoneNow('Asia/Jakarta'), t = zoneNow('Asia/Taipei');
  $('#clkJ').textContent = fmt(j.min); $('#clkT').textContent = fmt(t.min); $('#clkJ2').textContent = fmt(j.min);
  const n = nowInfo(), first = state.days[0].date, last = state.days[state.days.length - 1].date;
  const diff = Math.round((Date.parse(first) - Date.parse(n.date)) / 864e5);
  let c;
  if (diff > 0) c = `<span>距離出發</span><b>${diff} 天</b>`;
  else if (n.date <= last) c = `<span>旅程進行中</span><b>Day ${state.days.findIndex(d => d.date === n.date) + 1}</b>`;
  else c = `<span>旅程結束</span><b>Terima kasih</b>`;
  $('#countdown').innerHTML = c;
}

/* =========================================================
   7. 動作
   ========================================================= */
function liveCurrent(){
  const day = curDay(), rows = compute(day);
  const act = rows.filter(r => !r.skipped), n = nowInfo();
  return { day, rows, act, cur: currentRow(day, rows, n), n };
}
function markDone(id){
  const day = curDay(), rows = compute(day), n = nowInfo();
  const act = rows.filter(r => !r.skipped);
  const i = act.findIndex(r => r.it.id === id);
  const firstOpen = currentRow(day, rows, n);
  snapshot();
  state.done[id] = true;
  // 當天且是「目前這一站」：下一站從「現在＋移動時間」開始
  if (n.date === day.date && firstOpen && firstOpen.it.id === id) {
    const nx = act[i + 1];
    if (nx && nx.it.pri !== 'anchor' && !state.done[nx.it.id]) state.pins[nx.it.id] = n.min + act[i].travel;
    commit('完成！後面的行程已依現在時間重排');
  } else commit('已標記完成');
}

const actions = {
  tab(el){ peekId = null; state.active = el.dataset.day; save(); render(); window.scrollTo({ top: $('.tabs').offsetTop, behavior:'smooth' }); },
  rain(el){ snapshot(); state.rain[curDay().id] = el.dataset.v === '1'; commit(el.dataset.v === '1' ? '已換成雨天備案（戶外行程改室內）' : '已換回晴天行程'); },
  traffic(el){ snapshot(); state.traffic = +el.dataset.v; commit(`交通狀況：${TRAFFIC.find(t => t.v === state.traffic).label}，Grab 車程已重算`); },
  done(el){
    const id = el.dataset.id;
    if (state.done[id]) { snapshot(); delete state.done[id]; commit('已取消完成'); }
    else markDone(id);
  },
  unskip(el){
    const id = el.dataset.id; snapshot();
    delete state.skip[id];
    if (state.auto && state.auto.skip[id]) { delete state.auto.skip[id]; state.keep = state.keep || {}; state.keep[id] = true; }
    commit('已恢復（之後不會再自動略過）');
  },
  skip(el){ snapshot(); state.skip[el.dataset.id] = true; delete state.pins[el.dataset.id]; if (state.keep) delete state.keep[el.dataset.id]; commit('已略過，後面行程往前遞補'); },
  edit(el){ openEdit(el.dataset.id); },
  view(el){ state.view = el.dataset.v; peekId = null; save(); render(); },
  branch(el){ const day = curDay(); snapshot(); state.branch = state.branch || {}; state.branch[day.id] = el.dataset.v; peekId = null; commit(`${day.branch.q}：${day.branch[el.dataset.v]}`); },
  peek(el){ if (!el.dataset.id) return; peekId = el.dataset.id; render(); },
  'peek-now'(){ peekId = null; render(); },
  ctrl(){ ctrlOpen = !ctrlOpen; render(); },
  money(el){ openMoney(el.dataset.id); },
  route(el){ openRoute(el.dataset.id); },
  home(){ screen = 'home'; peekId = null; ctrlOpen = false; render(); window.scrollTo(0, 0); },
  'open-sum'(){ screen = 'sum'; peekId = null; render(); window.scrollTo(0, 0); },
  'open-day'(el){ state.active = el.dataset.day; peekId = null; screen = 'day'; save(); render(); window.scrollTo(0, 0); },
  choose(el){ snapshot(); state.choice = state.choice || {}; state.choice[el.dataset.id] = +el.dataset.k; commit('晚餐改成：' + curDay().items.find(x => x.id === el.dataset.id).options[+el.dataset.k].title); },
  add(){ openEdit(null, null); },
  'edit-day'(){ openDay(); },
  'reset-day'(){
    snapshot(); curDay().items.forEach(it => { delete state.done[it.id]; delete state.skip[it.id]; delete state.cut[it.id]; delete state.pins[it.id]; });
    commit('已清除今天的調整，回到原始行程');
  },
  'live-done'(){
    const { cur, act, n } = liveCurrent(); if (!cur) return;
    const i = act.indexOf(cur), prev = i > 0 ? act[i - 1] : null;
    if (n.min < cur.s && prev && !state.done[prev.it.id]) {   // 下一站還沒開始 → 是「上一站」剛結束
      snapshot(); state.done[prev.it.id] = true;
      if (cur.it.pri !== 'anchor') state.pins[cur.it.id] = n.min + prev.travel;
      return commit(`${prev.v.title} 完成，${cur.v.title} 改成 ${fmt(n.min + prev.travel)} 到`);
    }
    markDone(cur.it.id);
  },
  'live-plus'(el){
    const { cur, n } = liveCurrent(); if (!cur) return;
    const m = +el.dataset.min;
    if (n.min < cur.s) {
      if (cur.it.pri === 'anchor') return toast('固定行程的時間不能延後，可以點卡片修改時間', false);
      snapshot(); state.pins[cur.it.id] = cur.s + m; commit(`${cur.v.title} 延後 ${m} 分，後面自動順延`);
    } else { snapshot(); state.cut[cur.it.id] = cur.dur + m; commit(`${cur.v.title} 多待 ${m} 分，後面自動順延`); }
  },
  'live-start'(){
    const { cur, n } = liveCurrent(); if (!cur || cur.it.pri === 'anchor') return;
    snapshot(); state.pins[cur.it.id] = n.min; commit(`${cur.v.title} 從 ${fmt(n.min)} 開始，已重新排程`);
  },
  rescue(){ openRescue(); },
  undo(){
    const s = undoStack.pop(); if (!s) return;
    state = JSON.parse(s); save(); render(); toast('已復原', false);
  },
  close(){ closeSheet(); },
  'open-fx'(){ openFx(); }, 'open-vat'(){ openVat(); }, 'open-info'(){ openInfo(); }, 'open-settings'(){ openSettings(); },
};

document.addEventListener('click', e => {
  if (e.target.closest('a[href]')) return;
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = actions[el.dataset.act];
  if (fn) { e.preventDefault(); fn(el); }
});

/* ---------- 單手操作：左右滑換站、震動回饋、螢幕常亮 ---------- */
let swipe = null;
document.addEventListener('touchstart', e => {
  const f = e.target.closest('.focus');
  if (!f || e.target.closest('.rail2,.opts,.dock,a,details') || e.touches.length > 1) { swipe = null; return; }
  swipe = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
}, { passive: true });
document.addEventListener('touchend', e => {
  if (!swipe) return;
  const t = e.changedTouches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y;
  const ok = Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6 && Date.now() - swipe.t < 600;
  swipe = null; if (!ok) return;
  const btn = document.querySelector(`.fhead .fstep[aria-label="${dx < 0 ? '下一站' : '上一站'}"]`);
  if (btn && !btn.disabled) { buzz(); btn.click(); }
}, { passive: true });
const buzz = (ms = 12) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (_) {} };
document.addEventListener('click', e => { if (e.target.closest('.fb.primary,.fb[data-act^="live"]')) buzz(18); }, true);

let wakeLock = null;
async function keepAwake(){
  const want = (state.view || 'focus') === 'focus' && nowInfo().date === curDay().date && !nowInfo().sim && document.visibilityState === 'visible';
  try {
    if (want && !wakeLock && 'wakeLock' in navigator) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); }
    else if (!want && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (_) { wakeLock = null; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { render(); } });

/* ---------- sheet ---------- */
function openSheet(html, onMount){
  $('#sheetBody').innerHTML = html;
  if (!html.includes('id="fxI"')) annotateRp($('#sheetBody'));
  $('#sheet').hidden = false;
  document.body.style.overflow = 'hidden';
  onMount && onMount($('#sheetBody'));
}
function closeSheet(){ const wasVat = !!$('#vtA'); $('#sheet').hidden = true; document.body.style.overflow = ''; if (wasVat) render(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });

/* 編輯行程 */
function openEdit(id, insertAfter){
  const day = curDay();
  const isNew = !id;
  const it = isNew ? { id: uid(), title:'', place:'', pri:'flex', dur:60, minDur:30, move:15, mode:'grab', cost:0, note:'' } : day.items.find(x => x.id === id);
  if (!it) return;
  const i = day.items.indexOf(it);
  const alt = it.alt || {};
  openSheet(`
    <div class="sh-k">${isNew ? '新增行程' : 'Day ' + (state.days.indexOf(day) + 1) + ' · 編輯'}</div>
    <h3>${isNew ? '加一站' : esc(it.title)}</h3>
    <form id="fEdit" autocomplete="off">
      <label class="field"><span>名稱</span><input name="title" value="${esc(it.title)}" placeholder="例如：Kota Tua 咖啡廳" required></label>
      <label class="field"><span>地點（用來開 Google 地圖）</span><input name="place" value="${esc(it.place)}" placeholder="例如：Cafe Batavia, Jakarta"></label>
      <span class="field"><span>優先程度</span></span>
      <div class="prisel">${Object.entries(PRI).map(([k, p]) => `<input type="radio" name="pri" id="pri_${k}" value="${k}" ${it.pri === k ? 'checked' : ''}><label for="pri_${k}">${p.label}<small>${p.hint}</small></label>`).join('')}</div>
      <div class="grid3">
        <label class="field"><span>指定時間</span><input name="fixed" type="time" value="${esc(it.fixed || '')}"></label>
        <label class="field"><span>停留（分）</span><input name="dur" type="number" inputmode="numeric" min="0" step="5" value="${it.dur}"></label>
        <label class="field"><span>最短（分）</span><input name="minDur" type="number" inputmode="numeric" min="0" step="5" value="${it.minDur ?? ''}"></label>
      </div>
      <small class="muted" style="display:block;margin:-6px 0 12px">「固定」＋指定時間 = 訂位／航班，時間不會動；其他類別填了指定時間 = 不早於這個時間開始（例如開門時間）。</small>
      <div class="grid2">
        <label class="field"><span>到下一站的方式</span><select name="mode">${Object.entries(MODES).map(([k, m]) => `<option value="${k}" ${it.mode === k ? 'selected' : ''}>${m.label}</option>`).join('')}</select></label>
        <label class="field"><span>移動時間（分）</span><input name="move" type="number" inputmode="numeric" min="0" step="5" value="${it.move ?? 0}"></label>
      </div>
      <label class="field"><span>預估花費（IDR，兩人）</span><input name="cost" type="number" inputmode="numeric" min="0" step="10000" value="${it.cost || ''}" placeholder="例如 300000"><small id="costTwd"></small></label>
      <label class="field"><span>營業時間</span><input name="hours" value="${esc(it.hours || '')}" placeholder="10:00-22:00；五六 10:00-24:00；一 休"><small>${it.options ? '三選一的店家營業時間已內建，這欄可留空。' : '用「；」分段，前面加星期（日一二三四五六）代表那幾天不同；「休」= 公休；跨夜寫 18:00-02:00。填了就會自動檢查到達時有沒有開。'}</small></label>
      <label class="field"><span>最晚抵達：打烊前幾分鐘要到</span><input name="lastIn" type="number" inputmode="numeric" min="0" step="15" value="${it.lastIn ?? ''}" placeholder="留空 = 打烊前做得完就好"><small>例如按摩 1 小時、店家要求打烊前 1.5 小時入場 → 填 90。</small></label>
      <label class="field"><span>備註</span><textarea name="note" placeholder="訂位代號、推薦菜色、注意事項…">${esc(it.note || '')}</textarea></label>
      <label class="check"><input type="checkbox" name="outdoor" ${it.outdoor ? 'checked' : ''}>戶外行程（下雨時換成備案）</label>
      <fieldset><legend>雨天備案</legend>
        <label class="field"><span>備案名稱</span><input name="altTitle" value="${esc(alt.title || '')}" placeholder="例如：Museum Bank Indonesia"></label>
        <label class="field"><span>備案地點</span><input name="altPlace" value="${esc(alt.place || '')}"></label>
      </fieldset>
      <div class="btnrow">
        <button type="submit" class="btn primary grow">${ic('check',16,2)}儲存</button>
      </div>
      ${isNew ? '' : `<div class="btnrow">
        <button type="button" class="btn" data-ed="up" ${i === 0 ? 'disabled' : ''}>${ic('up',16)}上移</button>
        <button type="button" class="btn" data-ed="down" ${i === day.items.length - 1 ? 'disabled' : ''}>${ic('down',16)}下移</button>
        <button type="button" class="btn" data-ed="after">${ic('plus',16)}在後面插入</button>
        <button type="button" class="btn danger" data-ed="del">刪除</button>
      </div>`}
    </form>`, body => {
      const f = $('#fEdit', body);
      const updCost = () => { const v = +f.cost.value; $('#costTwd', body).textContent = v ? `≈ ${twd(v)}（匯率 1 TWD = ${rate.toFixed(0)} IDR）` : ''; };
      f.cost.addEventListener('input', updCost); updCost();
      if (isNew) setTimeout(() => f.title.focus(), 250);
      f.addEventListener('submit', e => {
        e.preventDefault();
        const num = (v, d) => v === '' || isNaN(+v) ? d : Math.max(0, Math.round(+v));
        snapshot();
        const nx = {
          ...it,
          title: f.title.value.trim() || '未命名行程', place: f.place.value.trim(),
          pri: f.pri.value, fixed: f.fixed.value || null,
          dur: num(f.dur.value, 60), minDur: num(f.minDur.value, undefined),
          mode: f.mode.value, move: num(f.move.value, 0), cost: num(f.cost.value, 0),
          hours: f.hours.value.trim() || null, lastIn: num(f.lastIn.value, undefined), hoursSrc: f.hours.value.trim() === (it.hours || '') ? it.hoursSrc : 'user',
          note: f.note.value.trim(), outdoor: f.outdoor.checked,
          alt: f.altTitle.value.trim() ? { ...(it.alt || {}), title: f.altTitle.value.trim(), place: f.altPlace.value.trim() } : null,
        };
        if (nx.pri === 'anchor') nx.minDur = nx.dur;
        if (nx.pri === 'anchor' && !nx.fixed) { undoStack.pop(); return alert('「固定」行程需要填指定時間（例如航班或訂位時間）'); }
        if (isNew) {
          const at = insertAfter ? day.items.findIndex(x => x.id === insertAfter) + 1 : day.items.length;
          day.items.splice(at, 0, nx);
        } else {
          day.items[i] = nx;
          if (nx.dur !== it.dur) delete state.cut[it.id];   // 改了停留時間就以新的為準
        }
        closeSheet(); commit(isNew ? '已新增行程' : '已儲存，時間表自動重算');
      });
      body.querySelectorAll('[data-ed]').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.ed;
        if (k === 'after') return openEdit(null, it.id);
        snapshot();
        if (k === 'del') { day.items.splice(i, 1); closeSheet(); return commit('已刪除'); }
        const j = k === 'up' ? i - 1 : i + 1;
        if (j < 0 || j >= day.items.length) { undoStack.pop(); return; }
        [day.items[i], day.items[j]] = [day.items[j], day.items[i]];
        closeSheet(); commit(k === 'up' ? '已上移' : '已下移');
      }));
  });
}

/* 編輯這一天 */
function openDay(){
  const day = curDay();
  openSheet(`<div class="sh-k">Day ${state.days.indexOf(day) + 1} · ${day.date}</div><h3>這一天</h3>
    <form id="fDay">
      <label class="field"><span>主題</span><input name="title" value="${esc(day.title)}"></label>
      <label class="field"><span>區域</span><input name="area" value="${esc(day.area || '')}"></label>
      <label class="field"><span>出門時間（第一站開始）</span><input name="start" type="time" value="${esc(day.start)}" required></label>
      <div class="btnrow"><button class="btn primary grow" type="submit">${ic('check',16,2)}儲存</button></div>
    </form>`, body => {
      $('#fDay', body).addEventListener('submit', e => {
        e.preventDefault(); const f = e.target; snapshot();
        Object.assign(day, { title: f.title.value.trim() || day.title, area: f.area.value.trim(), start: f.start.value || day.start });
        closeSheet(); commit('已更新');
      });
  });
}

/* 智慧調整 */
function openRescue(){
  const day = curDay();
  const { draft, changes, remaining, preview, live, now } = planRescue(day.id);
  if (!changes.length && !remaining.length) return toast(live ? `照 ${fmt(now.min)} 的狀況，目前的安排已經是最好的 ✦` : '時間都排得進去，店家到的時候也都有開 ✦', false);
  const whyText = { impossible:'照現在的時間已經趕不上（打烊或過了最晚抵達時間），先略過，後面的行程往前遞補。', late:'照現在的時間會趕不上，先略過。', 'make-room':'為了讓後面重要的行程趕得上。' };
  const li = (tag, cls, title, sub) => `<li><em class="${cls}">${tag}</em><div><b>${esc(title)}</b>${sub ? `<br><span class="muted">${sub}</span>` : ''}</div></li>`;
  const rows = changes.map(c => ({
    move:   () => li('換順序', 'c-cut', c.title, c.after ? `移到「${esc(c.after)}」之後` : '移到最前面'),
    skip:   () => li('略過', 'c-skip', c.title, (whyText[c.why] || '') + '之後想去可以按「恢復」。'),
    restore:() => li('加回來', 'c-ok', c.title, '時間夠了，恢復這一站。'),
    choose: () => li('換店', 'c-ok', c.title, `原本：${esc(c.from)}（那時候打烊或來不及）`),
    cut:    () => li('縮短', 'c-cut', c.title, `${c.from} 分 → ${c.to} 分`),
    longer: () => li('延長', 'c-ok', c.title, `時間夠了，${c.from} 分 → ${c.to} 分`),
  }[c.type] || (() => ''))()).join('');
  const rem = remaining.map(r => li('仍有問題', 'c-bad', r.v.title, `${esc(issueText(r))}。建議改訂位或換時段。`)).join('');
  const pv = preview.map(r => `<li><span>${fmt(r.s)}</span>${esc(r.v.title)}</li>`).join('');
  openSheet(`<div class="sh-k">Smart Re-plan${live ? ` · 依現在 ${fmt(now.min)}` : ''}</div><h3>${live ? '照現在的狀況，最好的安排是' : '建議這樣調整'}</h3>
    <ul class="changes">${rows}${rem}</ul>
    <details class="pv" open><summary>調整後的時間表</summary><ul>${pv}</ul></details>
    <p class="muted">會比較多種安排（換店、縮短、略過、換順序），挑問題最少、最少犧牲重要行程的那一個。已完成的行程不會動；提早的話，之前被縮短或略過的會自動加回來。</p>
    <div class="btnrow">${changes.length ? `<button class="btn primary grow" id="applyRescue">${ic('spark',16)}套用</button>` : ''}<button class="btn" data-act="close">先不要</button></div>`, body => {
      const b = $('#applyRescue', body);
      b && b.addEventListener('click', () => { snapshot(); state = draft; closeSheet(); commit(`已套用 ${changes.length} 項調整`); });
  });
}

/* 匯率 */
async function fetchRate(){
  try {
    const c = JSON.parse(localStorage.getItem(RATE_KEY) || 'null');
    if (c && Date.now() - c.t < 6 * 3600e3) { rate = c.r; rateLive = true; return; }
  } catch(e) {}
  try {
    const r = await fetch('https://open.er-api.com/v6/latest/TWD');
    const d = await r.json();
    if (d && d.rates && d.rates.IDR) { rate = d.rates.IDR; rateLive = true; localStorage.setItem(RATE_KEY, JSON.stringify({ r: rate, t: Date.now() })); render(); }
  } catch(e) {}
}
/* 機場指示牌示意圖：照現場牌子的文字和箭頭方向畫，要走的那一行亮起來 */
function signPic(p){
  const AR = {
    l:'M30 0 L12 0 M19 -7 L12 0 L19 7',
    u:'M21 9 L21 -9 M14 -2 L21 -9 L28 -2',
    ur:'M14 8 L28 -6 M19 -6 L28 -6 L28 3',
  };
  if (p.k === 'sign') {
    const W = 340, rh = 50, H = p.rows.length * rh + 16;
    const rows = p.rows.map(([d, id, en, hi], i) => {
      const y = 8 + i * rh, cy = y + rh / 2;
      return `<g>
        ${hi ? `<rect x="6" y="${y + 2}" width="${W - 12}" height="${rh - 4}" rx="8" fill="rgba(245,200,76,.22)" stroke="#f5c84c" stroke-width="2"/>` : ''}
        <g transform="translate(14 ${cy})"><path d="${AR[d]}" fill="none" stroke="${hi ? '#f5c84c' : '#cfd6e0'}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>
        <text x="58" y="${cy - 4}" font-size="15" font-weight="700" fill="${hi ? '#f5c84c' : '#e9edf2'}">${esc(id)}</text>
        <text x="58" y="${cy + 15}" font-size="13.5" fill="${hi ? '#fff' : '#aab4c2'}">${esc(en)}</text>
        ${hi ? `<g transform="translate(${W - 62} ${cy - 12})"><rect width="50" height="24" rx="12" fill="#f5c84c"/><text x="25" y="17" text-anchor="middle" font-size="13" font-weight="800" fill="#172131">走這</text></g>` : ''}
      </g>`;
    }).join('');
    return `<svg class="rpic" viewBox="0 0 ${W} ${H}" role="img" aria-label="機場指示牌"><rect width="${W}" height="${H}" rx="12" fill="#172131"/>${rows}</svg>`;
  }
  if (p.k === 'booths') {
    const bs = [['Gojek', '#dfe5dc', '#2f6b3a'], ['電動計程車', '#dfe5dc', '#4a5560'], ['Grab', '#00b14f', '#fff', 1]];
    const bw = 90, gap = 24, x0 = 11;
    const booths = bs.map(([n, bg, fg, hi], i) => {
      const x = x0 + i * (bw + gap);
      return `<g><rect x="${x}" y="22" width="${bw}" height="58" rx="10" fill="${bg}" ${hi ? 'stroke="#f5c84c" stroke-width="3"' : ''}/>
        <text x="${x + bw / 2}" y="57" text-anchor="middle" font-size="${hi ? 19 : 13.5}" font-weight="800" fill="${fg}">${n}</text>
        ${hi ? `<text x="${x + bw / 2}" y="14" text-anchor="middle" font-size="13" font-weight="800" fill="var(--emerald-2)">★ 在這裡</text>` : ''}</g>`;
    }).join('');
    const ax = 'M0 0 L14 0 M8 -6 L14 0 L8 6';
    return `<svg class="rpic" viewBox="0 0 340 150" role="img" aria-label="路邊叫車櫃台的順序">
      <rect x="0" y="0" width="340" height="150" rx="12" fill="var(--paper-2)"/>
      ${booths}
      <g transform="translate(${x0 + bw + 5} 51)"><path d="${ax}" fill="none" stroke="var(--muted)" stroke-width="2.5" stroke-linecap="round"/></g>
      <g transform="translate(${x0 + 2 * bw + gap + 5} 51)"><path d="${ax}" fill="none" stroke="var(--muted)" stroke-width="2.5" stroke-linecap="round"/></g>
      <rect x="0" y="100" width="340" height="50" fill="#5b6470"/>
      <line x1="12" y1="125" x2="328" y2="125" stroke="#e9edf2" stroke-width="2" stroke-dasharray="14 10"/>
      <text x="16" y="96" font-size="12.5" fill="var(--muted)">↑ 大樓這側</text>
      <text x="324" y="143" text-anchor="end" font-size="12.5" fill="#e9edf2">路邊・車子停這裡</text>
    </svg>`;
  }
  return '';
}
function openRoute(id){
  const day = curDay(), it = day.items.find(x => x.id === id); if (!it || !it.route) return;
  const ro = it.route;
  openSheet(`<div class="ms">
    <p class="ms-k">上車路線</p>
    <h3 class="ms-t">${esc(it.title)}</h3>
    ${ro.pre ? `<p class="rpre">${esc(ro.pre)}</p>` : ''}
    <ol class="rsteps rpics">${ro.steps.map(([t, d, pic], i) => `<li><span class="rn">${i + 1}</span><div><b>${esc(t)}</b>${pic ? signPic(pic) : ''}<small>${esc(d)}</small></div></li>`).join('')}</ol>
    ${it.fare ? `<p class="ms-row"><span>車資</span>Grab 到 Elong PIK 約 ${esc(it.fare.replace('k', 'rb'))}・約 ${hm(+it.move)}</p>` : ''}
    <h4>注意</h4><ul class="ms-avoid">${ro.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <p class="ms-foot">${ro.credit ? esc(ro.credit) + ' ' : ''}上車點以 Grab App 當下顯示的為準，機場有時會調整動線。</p>
    ${ro.srcs ? `<p class="ms-src">資料來源：${ro.srcs.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(n)}</a>`).join('・')}</p>` : ''}
  </div>`);
}
function openMoney(id){
  const day = curDay(), it = day.items.find(x => x.id === id); if (!it) return;
  const r = compute(day).find(x => x.it.id === id), v = r ? r.v : view(it, day), mo = v.money || {};
  const li = a => (a || []).map(t => `<li>${esc(t)}</li>`).join('');
  openSheet(`<div class="ms">
    <p class="ms-k">${mo.p2 ? '2 人花費' : '資訊'}</p>
    <h3 class="ms-t">${esc(v.title)}</h3>
    ${mo.p2 ? `<div class="ms-price"><b>${kRange(mo.p2)}</b><span>≈ ${kTWD(mo.p2)}</span><i class="src ${mo.src}">${mo.src === 'est' ? '估計' : '有來源'}</i></div>` : ''}
    ${mo.gain ? `<div class="ms-price"><b>${esc(mo.gain)}</b></div>` : ''}
    ${mo.basis ? `<p class="ms-basis">${esc(mo.basis)}</p>` : ''}
    ${v.hours ? `<p class="ms-row"><span>營業</span>${esc(v.hours.replace(/；/g, '・'))}</p>` : ''}
    ${r && payOf(r) ? `<p class="ms-row"><span>付款</span>${payChip(r)} ${PAYNOTE[payOf(r).k]}${payOf(r).src === '估' ? '（依店型推測，未查到店家說明）' : ''}</p>` : ''}
    ${mo.must && mo.must.length ? `<h4>${esc(mo.mustH || '必點／怎麼點')}</h4><ul class="ms-must">${li(mo.must)}</ul>` : ''}
    ${mo.avoid && mo.avoid.length ? `<h4>避雷</h4><ul class="ms-avoid">${li(mo.avoid)}</ul>` : ''}
    ${mo.promo ? `<h4>優惠・活動</h4><p class="ms-promo">${esc(mo.promo)}</p>` : ''}
    ${mo.menu && mo.menu.length ? `<h4>${esc(mo.menuH || '價目表')}</h4><table class="ms-menu">${mo.menu.map(([n, pr]) => `<tr><td>${esc(n)}</td><td>${esc(pr)}</td></tr>`).join('')}</table>` : ''}
    <p class="ms-foot">${mo.foot ? esc(mo.foot) : `「++」代表要再加約 21% 稅和服務費。${mo.src === 'est' ? '這間沒有公開的最新價目表，金額是依網路評論與同級餐廳估的，到店以實際菜單為準。' : '價格來自網路公開資料，可能已調整。'}`}</p>
    ${mo.srcs && mo.srcs.length ? `<p class="ms-src">資料來源：${mo.srcs.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(n)}</a>`).join('・')}</p>` : ''}
  </div>`);
}
let fxList = [], fxPP = false;   // 疊加清單（關掉再開還在）、是否加 ++ 21%
const numOf = v => +String(v || '').replace(/[^\d.]/g, '') || 0;
const comma = n => n ? Math.round(n).toLocaleString('en-US') : '';
function openFx(){
  openSheet(`<div class="sh-k">Currency</div><h3>印尼盾 ⇄ 台幣</h3>
    <div class="fx">
      <label class="field"><span>IDR 印尼盾</span><input id="fxI" type="text" inputmode="numeric" autocomplete="off" placeholder="100,000"></label>
      <span class="swap">${ic('swap',20)}</span>
      <label class="field"><span>TWD 台幣</span><input id="fxT" type="text" inputmode="numeric" autocomplete="off" placeholder="0"></label>
    </div>
    <div class="fxkeys">
      <button id="fxAdd" class="pri">${ic('plus',16)}加入合計</button>
      <button id="fxClr">清除</button>
    </div>
    <p class="fxhint">點金額會疊加到上面的數字</p>
    <div class="chips">${[10000, 50000, 100000, 250000, 500000, 1000000].map(v => `<button data-v="${v}">+${idrShort(v).replace('Rp ', '')}</button>`).join('')}</div>
    <div class="fxsum" id="fxSum"></div>
    <p class="muted">${rateLive ? '最新匯率' : '離線預設匯率'}：1 TWD ≈ ${rate.toFixed(1)} IDR・100,000 ≈ ${twd(100000)}<br>小技巧：價目表常省略三個零，「50」通常是 Rp 50,000；餐廳標「++」代表另加約 21% 稅與服務費。</p>`, body => {
      const I = $('#fxI', body), T = $('#fxT', body), S = $('#fxSum', body);
      const setFmt = (el, n) => { el.value = comma(n); };
      const reformat = el => {   // 打字時即時加逗號，游標維持在原本離結尾的位置
        const fromEnd = el.value.length - (el.selectionEnd ?? el.value.length);
        el.value = comma(numOf(el.value));
        const pos = Math.max(0, el.value.length - fromEnd); try { el.setSelectionRange(pos, pos); } catch(e) {}
      };
      const sum = () => {
        const cur = numOf(I.value), base = fxList.reduce((a, b) => a + b, 0), tot = base + cur, mul = fxPP ? 1.21 : 1;
        if (!fxList.length) { S.innerHTML = ''; return; }
        S.innerHTML = `<div class="fs-list">${fxList.map((v, k) => `<button data-k="${k}" aria-label="移除這筆">${comma(v)}<i>×</i></button>`).join('<span>+</span>')}${cur ? `<span>+</span><em>${comma(cur)}</em>` : ''}</div>
          <div class="fs-tot"><span>合計${fxPP ? '（含 ++ 21%）' : ''}</span><b>Rp ${comma(tot * mul)}</b><small>≈ NT$ ${comma(tot * mul / rate)}</small></div>
          <label class="fs-pp"><input type="checkbox" id="fxPP" ${fxPP ? 'checked' : ''}>加上 ++（稅＋服務費約 21%）</label>`;
        S.querySelectorAll('.fs-list button').forEach(b => b.addEventListener('click', () => { fxList.splice(+b.dataset.k, 1); sum(); }));
        $('#fxPP', S).addEventListener('change', e => { fxPP = e.target.checked; sum(); });
      };
      const fromI = () => { const n = numOf(I.value); T.value = n ? comma(n / rate) : ''; sum(); };
      I.addEventListener('input', () => { reformat(I); fromI(); });
      T.addEventListener('input', () => { reformat(T); const n = numOf(T.value); setFmt(I, n * rate); sum(); });
      $('#fxAdd', body).addEventListener('click', () => { const n = numOf(I.value); if (!n) return; fxList.push(n); I.value = T.value = ''; sum(); buzz && buzz(); });
      $('#fxClr', body).addEventListener('click', () => { I.value = T.value = ''; fxList = []; sum(); });
      body.querySelectorAll('.chips button').forEach(b => b.addEventListener('click', () => { setFmt(I, numOf(I.value) + +b.dataset.v); fromI(); }));
      sum();
  });
}

/* 退稅計算：價格含稅，一般商品實際稅率 11%（12% × 11/12）
   每張發票稅額 ≥ Rp 50k 才算；合計 ≥ Rp 500k 才能退；現金最多 Rp 5jt，超過匯款 */
const VAT_RATE = 0.11, VAT_MIN_EACH = 50000, VAT_MIN_TOTAL = 500000, VAT_CASH_MAX = 5000000;
const vatOf = amt => Math.round(amt * VAT_RATE / (1 + VAT_RATE));
const buyFor = v => Math.ceil(v * (1 + VAT_RATE) / VAT_RATE / 1000) * 1000;
function vatSum(list = state.vat || []){
  const rows = list.map(x => { const v = vatOf(x.amt); return Object.assign({}, x, { vat: v, ok: v >= VAT_MIN_EACH }); });
  const okVat = rows.filter(r => r.ok).reduce((a, r) => a + r.vat, 0), amt = rows.reduce((a, r) => a + r.amt, 0);
  const refund = okVat >= VAT_MIN_TOTAL ? okVat : 0, need = Math.max(0, VAT_MIN_TOTAL - okVat);
  return { rows, okVat, amt, refund, need, needBuy: need ? buyFor(need) : 0, cash: Math.min(refund, VAT_CASH_MAX), bank: Math.max(0, refund - VAT_CASH_MAX) };
}
function openVat(){
  state.vat = state.vat || [];
  openSheet(`<div class="sh-k">Tax refund</div><h3>退稅計算</h3>
    <p class="muted" style="margin:-4px 0 12px">只記門口貼「Tax Free Shop」的店、有退稅發票的金額（含稅價）。</p>
    <label class="field"><span>發票金額（Rp，含稅）</span><input id="vtA" type="text" inputmode="numeric" autocomplete="off" placeholder="1,000,000" style="font-size:22px;font-weight:700"></label>
    <label class="field"><span>店名（可不填）</span><input id="vtN" type="text" autocomplete="off" placeholder="例如 Sarinah"></label>
    <p class="vt-live" id="vtLive">輸入金額會即時算出這張的稅額</p>
    <div class="fxkeys"><button id="vtAdd" class="pri">${ic('plus',16)}記這張發票</button><button id="vtClr">全部清除</button></div>
    <div id="vtSum"></div>
    <div class="vt-min" data-norp>
      <div><span>單筆最低</span><b>Rp ${comma(buyFor(VAT_MIN_EACH))}</b><small>≈ NT$ ${comma(buyFor(VAT_MIN_EACH) / rate)}</small></div>
      <div><span>合計最低</span><b>Rp ${comma(buyFor(VAT_MIN_TOTAL))}</b><small>≈ NT$ ${comma(buyFor(VAT_MIN_TOTAL) / rate)}</small></div>
    </div>
    <div class="vt-yn" data-norp>
      <div class="y"><b>可以退</b><ul><li>在 Tax Free Shop 買、有退稅發票</li><li>一個月內買、帶出境的商品</li><li>還沒用過、能拿給櫃台看</li></ul></div>
      <div class="n"><b>不能退</b><ul><li>餐廳、按摩、飯店、Grab</li><li>在印尼已經吃掉、用掉的</li><li>一般店、沒有退稅發票</li><li>給櫃台看之前就托運掉的</li><li>不能帶上飛機或禁止出口的</li></ul></div>
    </div>
    <p class="vt-bag" data-norp>櫃台要看<b>護照、登機證、發票和商品實品</b>，所以給櫃台看之前不能先托運。</p>
    <div class="vt-way" data-norp><b>放手提</b><ol class="vt-steps"><li>報到、托運其他行李，拿登機證</li><li>到 VAT Refund 櫃台（Gate 1、2 樓）給看、領完錢</li><li>出境、登機</li></ol></div>
    <div class="vt-way" data-norp><b>要托運（液體、大件）</b><ol class="vt-steps"><li>先用航空公司 App 線上報到，拿電子登機證</li><li>帶著行李先到 VAT Refund 櫃台給看、領完錢</li><li>再去櫃台托運，然後出境、登機</li></ol></div>`, body => {
      const A = $('#vtA', body), N = $('#vtN', body), L = $('#vtLive', body), S = $('#vtSum', body);
      const live = () => {
        const n = numOf(A.value); if (!n) { L.textContent = '輸入金額會即時算出這張的稅額'; L.className = 'vt-live'; return; }
        const v = vatOf(n), ok = v >= VAT_MIN_EACH;
        L.innerHTML = `這張稅額 <b>Rp ${comma(v)}</b> ≈ NT$ ${comma(v / rate)}・${ok ? '可以算進退稅' : `未滿單筆最低 Rp ${comma(buyFor(VAT_MIN_EACH))}，不能算`}`;
        L.className = 'vt-live ' + (ok ? 'ok' : 'bad');
      };
      const draw = () => {
        const s = vatSum();
        if (!s.rows.length) { S.innerHTML = ''; return; }
        S.innerHTML = `<ul class="vt-list">${s.rows.map((r, k) => `<li class="${r.ok ? '' : 'no'}"><span>${esc(r.name || `發票 ${k + 1}`)}</span><b>Rp ${comma(r.amt)}</b><em>稅 Rp ${comma(r.vat)}${r.ok ? '' : '・未滿不算'}</em><button data-k="${k}" aria-label="刪除這張">×</button></li>`).join('')}</ul>
          <div class="vt-tot ${s.refund ? 'ok' : ''}">
            <div><span>已買（含稅）</span><b>Rp ${comma(s.amt)}</b><small>≈ NT$ ${comma(s.amt / rate)}</small></div>
            <div><span>可算的稅額</span><b>Rp ${comma(s.okVat)}</b><small>≈ NT$ ${comma(s.okVat / rate)}</small></div>
            ${s.refund ? `<div class="big"><span>可退</span><b>Rp ${comma(s.refund)}</b><small>≈ NT$ ${comma(s.refund / rate)}${s.bank ? `・現金 Rp ${comma(s.cash)}＋匯款 Rp ${comma(s.bank)}` : '・機場領現金'}</small></div>`
                       : `<div class="big"><span>還差稅額</span><b>Rp ${comma(s.need)}</b><small>約再買 Rp ${comma(s.needBuy)} ≈ NT$ ${comma(s.needBuy / rate)} 就能退</small></div>`}
          </div>`;
        S.querySelectorAll('.vt-list button').forEach(b => b.addEventListener('click', () => { state.vat.splice(+b.dataset.k, 1); save(); draw(); }));
      };
      A.addEventListener('input', () => { const fromEnd = A.value.length - (A.selectionEnd ?? A.value.length); A.value = comma(numOf(A.value)); const pos = Math.max(0, A.value.length - fromEnd); try { A.setSelectionRange(pos, pos); } catch(e) {} live(); });
      $('#vtAdd', body).addEventListener('click', () => { const n = numOf(A.value); if (!n) return; state.vat.push({ amt: n, name: N.value.trim() }); save(); A.value = N.value = ''; live(); draw(); buzz && buzz(); });
      $('#vtClr', body).addEventListener('click', () => { if (!state.vat.length || !confirm('清除所有發票紀錄？')) return; state.vat = []; save(); draw(); });
      draw();
  });
}

/* 實用資訊 */
function openInfo(){
  const items = [
    ['入境', '台灣護照需要落地簽證（VoA），可出發前上印尼移民署官網辦 e-VOA，費用約 Rp 500.000，以官網為準。入境前也要填 All Indonesia 電子入境／海關申報。護照效期需 6 個月以上。'],
    ['時差', '雅加達（WIB, UTC+7）比台灣慢 1 小時。這個頁面的時間都是當地時間。'],
    ['天氣', '12 月是雨季，常見午後雷陣雨。戶外行程盡量排上午，碰到下雨就按「雨天備案」。帶把折傘、防水鞋。'],
    ['交通', 'Grab／Gojek 最方便，上車前核對車牌。尖峰（07–10、16–20）和下雨時塞車嚴重；交通預設「依時段」，會照出發時間自動估車程，碰到大塞車可以切到「塞爆」重算。MRT 南北線乾淨準時，適合 Thamrin ↔ Blok M。'],
    ['退稅', '只有門口貼「Tax Free Shop」的店能退（2026 年稅率 12%，一般商品實際約 11%）。結帳時出示護照、拿退稅發票；每張發票稅額要 Rp 50k 以上，全部加起來稅額要 Rp 500k 以上（約買 Rp 5jt）。可能要先在「VAT Refund for Tourists」App 申請，每次入境只能申請一次。櫃台要看護照、登機證、發票和商品實品，給櫃台看之前不能托運。商品放手提就先報到拿登機證；商品要托運就先線上報到拿電子登機證、帶著行李去。第三航廈 VAT Refund 櫃台在 Gate 1、2 樓（24 小時），領完錢再托運／出境登機；現金最多 Rp 5jt。目前行程的購物預算約 Rp 1–1.3jt，退不到。首頁和右上角的發票圖示可以即時算退稅。'],
    ['付款', '大商場、餐廳可刷卡；路邊攤、小店用現金。餐廳「++」約加 21%（稅 + 服務費），小費隨意。'],
    ['插座', '220–230V，雙圓孔（C／F 型），台灣電器需要轉接頭。'],
    ['禮儀', '參觀清真寺穿過膝、遮肩，女生帶絲巾；用右手遞東西。'],
    ['安全', '不要喝生水，冰塊可以多留意。緊急電話 112；隨身帶護照影本。'],
    ['營業時間', '卡片上會標出營業時間（官網＝官方網站、參考＝一般公開資訊）。系統會自動檢查到達時有沒有開；太早到會自動等開門，到達時已打烊或快打烊會標紅，「智慧調整」會幫忙換店或調整。出發前仍建議在 Google 地圖再確認一次。'],
    ['資料', '行程改動只存在這支手機的瀏覽器。要和旅伴同步，請在設定裡「匯出」後用 LINE 傳檔，對方再「匯入」。'],
  ];
  openSheet(`<div class="sh-k">Good to know</div><h3>雅加達實用資訊</h3><ul class="info">${items.map(([k, v]) => `<li><b>${k}</b>${v}</li>`).join('')}</ul>`);
}

/* 設定 */
function openSettings(){
  const sim = state.sim || { date: state.days[1].date, time:'14:20' };
  openSheet(`<div class="sh-k">Settings</div><h3>設定</h3>
    <label class="check"><input type="checkbox" id="autoplan" ${state.autoplan === false ? '' : 'checked'}>自動排成做得到的時間表（趕不上的自動略過、提早自動加回）</label>
    <fieldset><legend>模擬時間（先試用「當天模式」）</legend>
      <div class="grid2">
        <label class="field"><span>日期</span><select id="simD">${state.days.map((d, i) => `<option value="${d.date}" ${sim.date === d.date ? 'selected' : ''}>Day ${i+1} · ${d.date.slice(5).replace('-', '/')}</option>`).join('')}</select></label>
        <label class="field"><span>時間</span><input id="simT" type="time" value="${sim.time}"></label>
      </div>
      <div class="btnrow" style="margin:0 0 12px"><button class="btn primary" id="simOn">${state.sim ? '更新模擬' : '開始模擬'}</button>${state.sim ? '<button class="btn" id="simOff">回到真實時間</button>' : ''}</div>
    </fieldset>
    <fieldset><legend>同步與備份</legend>
      <p class="muted" style="margin:0 0 10px">改動存在這支手機的瀏覽器裡。匯出檔可以用 LINE 傳給旅伴，對方匯入後兩支手機就一樣了。</p>
      <div class="btnrow" style="margin:0 0 12px">
        <button class="btn" id="exp">匯出行程檔</button>
        <label class="btn" style="cursor:pointer">匯入行程檔<input type="file" id="imp" accept="application/json,.json" hidden></label>
      </div>
    </fieldset>
    <div class="btnrow"><button class="btn danger" id="resetAll">全部重設為原始行程</button></div>`, body => {
      $('#autoplan', body).addEventListener('change', e => { state.autoplan = e.target.checked; commit(e.target.checked ? '已開啟自動調整' : '已關閉自動調整，可以手動按「智慧調整」', false); });
      $('#simOn', body).addEventListener('click', () => {
        const d = $('#simD', body).value;
        state.sim = { date: d, time: $('#simT', body).value || '09:00' };
        state.active = state.days.find(x => x.date === d).id;
        closeSheet(); commit('已開啟模擬時間', false);
      });
      const off = $('#simOff', body);
      off && off.addEventListener('click', () => { state.sim = null; closeSheet(); commit('已回到真實時間', false); });
      $('#exp', body).addEventListener('click', () => {
        const data = JSON.stringify({ ...state, sim: null, exported: new Date().toISOString() }, null, 1);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([data], { type:'application/json' }));
        a.download = `jakarta-2026-plan-${new Date().toISOString().slice(0,10)}.json`;
        a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        toast('已匯出行程檔', false);
      });
      $('#imp', body).addEventListener('change', async e => {
        const file = e.target.files[0]; if (!file) return;
        try {
          const s = JSON.parse(await file.text());
          if (!(s && s.v === 1 && Array.isArray(s.days))) throw 0;
          snapshot(); state = Object.assign(freshState(), s, { sim: state.sim }); closeSheet(); commit('已匯入行程');
        } catch(err) { alert('這不是有效的行程檔'); }
      });
      $('#resetAll', body).addEventListener('click', () => {
        if (!confirm('確定要清除所有修改，回到原始行程嗎？（可以用「復原」救回）')) return;
        snapshot(); state = freshState(); closeSheet(); commit('已重設為原始行程');
      });
  });
}

/* ---------- toast ---------- */
let toastTimer;
function toast(msg, undoable = true){
  $('#toastMsg').textContent = msg;
  $('#toastUndo').hidden = !(undoable && undoStack.length);
  $('#toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), undoable ? 5000 : 2600);
}

/* =========================================================
   8. 啟動
   ========================================================= */
document.querySelectorAll('[data-ic]').forEach(el => el.outerHTML = ic(el.dataset.ic, 18));
(function init(){
  const n = nowInfo();
  const today = state.days.find(d => d.date === n.date);
  if (today) state.active = today.id;
  if (today && !new URLSearchParams(location.search).get('hub')) screen = 'day';
  if (location.hash === '#summary') screen = 'sum';
  if (!dayById(state.active)) state.active = state.days[0].id;
  try { const c = JSON.parse(localStorage.getItem(RATE_KEY) || 'null'); if (c) rate = c.r; } catch(e) {}
  const first = autoOptimize(); save();
  render();
  if (first && screen === 'day') setTimeout(() => toast(first, false), 700);
  fetchRate();
  setInterval(() => {
    if (!$('#sheet').hidden || screen === 'sum') return tickClocks();   // 總結頁不重畫，展開的明細才不會收起來
    const auto = autoOptimize(); if (auto) save();
    render(); if (auto) toast(auto, false);
  }, 30000);
})();
