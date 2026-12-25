/* 華川大作戰 車干製 */
(() => {
'use strict';
const D = window.DATA, $ = s => document.querySelector(s), view = $('#view');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const LS = {
  get(k, d) { try { const v = localStorage.getItem('hc_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('hc_' + k, JSON.stringify(v)); } catch { } }
};
const fmt = n => Math.round(n).toLocaleString('en-US');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const M = Object.fromEntries(D.crew.map(c => [c.id, c]));
const face = id => `img/crew/${M[id].pic || id}.webp`;
const spotImg = n => `img/spot/${n}.${['plane', 'strawberry', 'icefish', 'ski', 'sauna', 'castle'].includes(n) ? 'webp' : 'svg'}`;
const nav = q => 'https://map.naver.com/p/search/' + encodeURIComponent(q);
const ICON = {
  home: 'img/ic_home.webp', plan: 'img/ic_plan.webp', ice: 'img/ic_ice.webp', guide: 'img/ic_guide.svg', food: 'img/ic_food.svg', ko: 'img/ic_ko.webp',
  money: 'img/ic_money.svg', ledger: 'img/ic_ledger.svg', shop: 'img/ic_shop.svg', flight: 'img/ic_plane.webp', hotel: 'img/ic_hotel.svg', map: 'img/ic_map.webp',
  pack: 'img/ic_pack.webp', know: 'img/ic_know.svg', weather: 'img/ic_weather.webp', roll: 'img/ic_roll.webp', mission: 'img/ic_mission.webp', shoot: 'img/ic_camera.svg',
  song: 'img/ic_song.svg', sos: 'img/ic_sos.webp', extra: 'img/ic_ski.webp', all: 'img/ic_grid.webp'
};
const spk = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/></svg>';

/* ---------- 時間（韓國時間）；網址加 ?now=2027-01-22T10:00 可以預覽旅行當天 ---------- */
const fake = new URLSearchParams(location.search).get('now');
const shift = fake && !isNaN(Date.parse(fake + ':00+09:00')) ? Date.parse(fake + ':00+09:00') - Date.now() : 0;
const now = () => Date.now() + shift;
const kst = (t = now()) => new Date(t + 9 * 3600e3).toISOString();
const START = Date.parse('2027-01-21T18:10:00+08:00'), END = Date.parse('2027-01-26T00:35:00+08:00');
const today = () => { const s = kst().slice(0, 10); return D.days.find(x => x.date === s) || null; };
const during = () => !!today() || (now() >= START && now() <= END);

/* ---------- 提示、彈窗 ---------- */
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2400); };
let lastFocus = null;
function modal(title, body) {
  const m = $('#modal'); lastFocus = document.activeElement;
  m.innerHTML = `<div class="mbox" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="mh"><span>${esc(title)}</span><button data-a="close" aria-label="關閉">✕</button></div><div class="mb">${body}</div></div>`;
  m.hidden = false; document.body.style.overflow = 'hidden'; m.querySelector('.mh button').focus();
}
const closeModal = () => { $('#modal').hidden = true; $('#modal').innerHTML = ''; document.body.style.overflow = ''; hush(); lastFocus?.focus?.(); };

/* ---------- 朗讀 ---------- */
let voices = []; const loadV = () => { try { voices = speechSynthesis.getVoices(); } catch { } }; loadV();
try { speechSynthesis.onvoiceschanged = loadV; } catch { }
/* 韓語是錄好的聲音檔（audio/ko.json），手機沒裝韓語語音也能唸；沒錄到的句子才用手機語音 */
const clip = new Audio(); let clips = null;
const loadK = () => clips || (clips = fetch('audio/ko.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => (loadK.d = j)).catch(() => { clips = null; }));
const hush = () => { clip.pause(); speak.n++; try { speechSynthesis.cancel(); } catch { } document.querySelectorAll('.rd.on').forEach(b => b.classList.remove('on')); };
function speak(text, lang, btn, rate = .85) {
  const was = btn?.classList.contains('on'); hush(); if (was) return;
  if (lang === 'ko') {
    const n = speak.n, play = () => { const c = loadK.d?.[text]; if (!c) return false; btn?.classList.add('on'); Mu.duck(); clip.onended = clip.onerror = () => btn?.classList.remove('on'); clip.src = 'data:audio/mpeg;base64,' + c; clip.play().catch(() => btn?.classList.remove('on')); return true; };
    if (loadK.d) { if (play()) return; } else { loadK().then(() => { if (n === speak.n && !play()) say(text, lang, btn, rate); }); return; }
  }
  say(text, lang, btn, rate);
}
speak.n = 0;
function say(text, lang, btn, rate) {
  if (!('speechSynthesis' in window)) return toast('這支手機不支援朗讀，請直接給對方看大字卡');
  const v = voices.find(x => x.lang.replace('_', '-').toLowerCase().startsWith(lang.toLowerCase())) || voices.find(x => x.lang.slice(0, 2) === lang.slice(0, 2));
  if (voices.length && !v) return toast(lang === 'ko' ? '這句現在唸不出來，請直接給對方看大字卡' : '手機沒有中文語音');
  const u = new SpeechSynthesisUtterance(text.replace(/\//g, ', ')); u.lang = lang === 'ko' ? 'ko-KR' : 'zh-TW'; if (v) u.voice = v; u.rate = rate;
  btn?.classList.add('on'); u.onend = u.onerror = () => btn?.classList.remove('on'); Mu.duck(); speechSynthesis.speak(u);
}

/* ---------- 複製、分享 ---------- */
async function copy(t, ok = '已複製') { try { await navigator.clipboard.writeText(t); toast(ok); } catch { modal('長按全選複製', `<textarea rows="12" readonly>${esc(t)}</textarea>`); } }
async function share(text, url) { const d = { title: D.site.name, text }; if (url) d.url = url; if (navigator.share) { try { await navigator.share(d); return; } catch (e) { if (e.name === 'AbortError') return; } } copy(text + (url ? '\n' + url : ''), '已複製，貼到 LINE 就可以'); }

/* ---------- 共用資料：先存手機；加入「同步」後，兩家人看到同一份 ---------- */
const FBC = { apiKey: 'AIzaSyA-TKddLQ02CfdF0qWDDguUVLwBJK539ww', authDomain: 'family-locator-ffaae.firebaseapp.com', projectId: 'family-locator-ffaae', storageBucket: 'family-locator-ffaae.firebasestorage.app', messagingSenderId: '1035976261843', appId: '1:1035976261843:web:d886b1ed9b9500ae2cd426' };
const merge = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? merge(o[k] && typeof o[k] === 'object' ? o[k] : {}, b[k]) : b[k]; return o; };
const KEYS = ['sched', 'hotel1', 'fish', 'roll', 'fund'];
const Sync = {
  st: 'off', msg: '', people: [], F: null, db: null, id: null, me: null, un: [],
  get(k) { return LS.get('sh_' + k, {}); },
  put(k, patch) { LS.set('sh_' + k, merge(this.get(k), patch)); if (this.st === 'on') this.F.setDoc(this.F.doc(this.db, 'trips', this.id, 'meta', k), patch, { merge: true }).catch(e => this.fail(e)); },
  exps() { return LS.get('exp', []); },
  saveExp(x) { const l = this.exps().filter(e => e.id !== x.id); if (this.st !== 'on') x._p = 1; else delete x._p; l.push(x); LS.set('exp', l); if (this.st === 'on') this.F.setDoc(this.F.doc(this.db, 'trips', this.id, 'expenses', x.id), x).catch(e => this.fail(e)); },
  delExp(id) { LS.set('exp', this.exps().filter(e => e.id !== id)); if (this.st !== 'on') LS.set('delp', [...LS.get('delp', []), id]); if (this.st === 'on') this.F.deleteDoc(this.F.doc(this.db, 'trips', this.id, 'expenses', id)).catch(e => this.fail(e)); },
  fail(e) {
    const c = e?.code || ''; this.st = 'err';
    this.msg = /permission/.test(c) ? '資料庫沒有開放這本帳，請軒宇檢查 Firebase 規則' : /operation-not|admin-restricted/.test(c) ? 'Firebase 沒有開啟匿名登入' : /network|unavailable/.test(c) || !navigator.onLine ? '現在沒有網路，資料先存在這支手機' : '同步暫時連不上，資料先存在這支手機';
    console.warn('sync', e); refresh(['ledger', 'roll', 'mission', 'home', 'hotel']);
  },
  async join(code) {
    code = String(code).trim(); if (code.length < 6) return toast('通行碼至少 6 個字');
    this.leave(true); this.st = 'joining'; this.msg = ''; LS.set('code', code); refresh(['ledger']);
    try {
      const F = this.F = this.F || await import('./vendor/firebase.js');
      const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hwacheon2027|' + code));
      this.id = 'hc-' + [...new Uint8Array(h)].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
      if (!this.db) {
        const app = F.initializeApp(FBC, 'hwacheon'); this.auth = F.getAuth(app);
        this.db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
      }
      await new Promise((ok, no) => { const u = F.onAuthStateChanged(this.auth, x => { if (x) { this.me = x.uid; u(); ok(); } else F.signInAnonymously(this.auth).catch(e => { u(); no(e); }); }); });
      const p = (...a) => F.doc(this.db, 'trips', this.id, ...a);
      const mine = { name: M[me()]?.name || '旅伴', t: Date.now() };
      if (navigator.onLine) await F.setDoc(p('members', this.me), mine); else F.setDoc(p('members', this.me), mine).catch(() => { });
      const col = n => F.collection(this.db, 'trips', this.id, n), bad = e => this.fail(e);
      this.st = 'on';
      this.un.push(F.onSnapshot(col('members'), s => { this.people = s.docs.map(d => d.data().name); refresh(['ledger']); }, bad));
      let first = true;
      this.un.push(F.onSnapshot(col('expenses'), { includeMetadataChanges: true }, s => {
        if (first && s.metadata.fromCache) return;
        let cloud = s.docs.map(d => d.data());
        if (first) {
          first = false; const gone = LS.get('delp', []); LS.set('delp', []);
          gone.forEach(id => F.deleteDoc(p('expenses', id)).catch(bad)); cloud = cloud.filter(x => !gone.includes(x.id));
          this.exps().filter(x => x._p).forEach(({ _p, ...x }) => { cloud = [...cloud.filter(e => e.id !== x.id), x]; F.setDoc(p('expenses', x.id), x).catch(bad); });
        }
        if (JSON.stringify(cloud) === JSON.stringify(this.exps())) return;
        LS.set('exp', cloud); refresh(['ledger']);
      }, bad));
      const seen = {};
      for (const k of KEYS) this.un.push(F.onSnapshot(p('meta', k), s => {
        if (s.exists()) { LS.set('sh_' + k, s.data()); refresh({ sched: ['home', 'plan'], hotel1: ['home', 'hotel'], fish: ['mission'], roll: ['roll', 'home'], fund: ['ledger'] }[k]); }
        else if (!s.metadata.fromCache && Object.keys(this.get(k)).length) { if (seen[k]) { LS.set('sh_' + k, {}); refresh(['home', 'plan', 'hotel', 'mission', 'roll', 'ledger']); } else F.setDoc(p('meta', k), this.get(k), { merge: true }).catch(bad); }
        seen[k] = 1;
      }, bad));
      refresh(['ledger', 'home']); toast('同步成功，兩家人看到同一份');
    } catch (e) { this.fail(e); }
  },
  leave(keep) {
    if (!keep && this.st === 'on') { this.F.deleteDoc(this.F.doc(this.db, 'trips', this.id, 'members', this.me)).catch(() => { }); LS.set('exp', []); KEYS.forEach(k => LS.set('sh_' + k, {})); }
    this.un.forEach(u => u()); this.un = []; this.st = 'off'; this.people = []; if (!keep) { LS.set('code', ''); refresh(['ledger']); }
  },
  wipe() {
    if (this.st === 'on') { const d = (...a) => this.F.deleteDoc(this.F.doc(this.db, 'trips', this.id, ...a)).catch(e => this.fail(e)); this.exps().forEach(x => d('expenses', x.id)); KEYS.forEach(k => d('meta', k)); }
    LS.set('exp', []); LS.set('delp', []); KEYS.forEach(k => LS.set('sh_' + k, {}));
  }
};
const syncTag = () => ({ on: '<span class="tag ok">已同步</span>', joining: '<span class="tag y">連線中</span>', err: '<span class="tag r">未同步</span>', off: '<span class="tag">只存這支手機</span>' })[Sync.st];
const syncHint = () => Sync.st === 'on' ? '' : `<a class="btn s w" href="#/ledger">到「記帳」輸入通行碼，讓兩家同步</a>`;

/* ---------- 我是誰 ---------- */
const me = () => LS.get('me', '');
const drawMe = () => { $('#me').innerHTML = me() ? `<img src="${face(me())}" alt="${esc(M[me()].name)}">` : '我是？'; $('#me').style.fontSize = me() ? '' : '13px'; };
const pickMe = () => modal('我是誰？', `<p class="sub">選好之後，打包清單、任務、記帳都會用你的名字。</p><div class="roll">${D.crew.map(c => `<button data-a="me" data-v="${c.id}" class="on"><img src="${face(c.id)}" alt=""><span>${c.name}</span></button>`).join('')}</div>`);

/* ---------- 匯率 ---------- */
const RATE0 = 0.0247;
const rate = () => { const r = LS.get('rate', null); return r?.own || r?.live || RATE0; };
async function pullRate() {
  const r = LS.get('rate', {}) || {}; if (r.t && Date.now() - r.t < 6 * 3600e3) return;
  try { const j = await (await fetch('https://open.er-api.com/v6/latest/KRW')).json(); if (j?.rates?.TWD > .01 && j.rates.TWD < .06) { LS.set('rate', { ...r, live: +j.rates.TWD.toFixed(5), t: Date.now() }); refresh(['money', 'extra']); } } catch { }
}
/* ---------- 天氣 ---------- */
const wxDesc = c => c === 0 ? ['晴', 'sun'] : c <= 2 ? ['晴時多雲', 'sun'] : c <= 48 ? [c > 3 ? '有霧' : '陰', 'cloud'] : c >= 71 && c <= 77 || c === 85 || c === 86 ? ['下雪', 'snow'] : c >= 95 ? ['雷雨', 'rain'] : c === 56 || c === 57 || c === 66 || c === 67 ? ['凍雨', 'rain'] : ['有雨', 'rain'];
const wxIcon = k => { const cl = '<path d="M14 34C4 34 5 21 15 22C17 11 32 10 34 21C45 19 46 34 36 34Z" fill="#fff" stroke="#2b1d14" stroke-width="3"/>'; return `<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">${{ sun: '<circle cx="24" cy="24" r="10" fill="#ffc93c" stroke="#2b1d14" stroke-width="3"/><path d="M24 4v5M24 39v5M4 24h5M39 24h5M10 10l3 3M35 35l3 3M38 10l-3 3M13 35l-3 3" stroke="#2b1d14" stroke-width="3" stroke-linecap="round"/>', cloud: cl, rain: cl + '<path d="M16 39l-2 5M25 39l-2 5M34 39l-2 5" stroke="#2f7ed8" stroke-width="3.500" stroke-linecap="round"/>', snow: cl + '<g fill="#5cc3e8" stroke="#2b1d14" stroke-width="1.500"><circle cx="15" cy="42" r="3"/><circle cx="25" cy="42" r="3"/><circle cx="35" cy="42" r="3"/></g>' }[k]}</svg>`; };
async function pullWx(force) {
  const w = LS.get('wx', {}); if (!force && w.t && Date.now() - w.t < 1200e3) return true;
  const K = Object.keys(D.places), q = f => K.map(k => D.places[k][f]).join(',');
  try {
    const j = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${q('lat')}&longitude=${q('lon')}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=Asia%2FSeoul&forecast_days=16`)).json();
    if (Array.isArray(j)) { LS.set('wx', { t: Date.now(), d: Object.fromEntries(K.map((k, i) => [k, { c: j[i].current, y: j[i].daily }])) }); refresh(['home', 'weather', 'plan']); return true; }
  } catch { }
  return false;
}
function wxDay(k, date) { const y = LS.get('wx', {}).d?.[k]?.y, i = y ? y.time.indexOf(date) : -1; if (i < 0 || y.temperature_2m_max[i] == null) return null; const [t, ic] = wxDesc(y.weather_code[i]); return { t, ic, hi: Math.round(y.temperature_2m_max[i]), lo: Math.round(y.temperature_2m_min[i]), p: y.precipitation_probability_max[i], w: Math.round(y.wind_speed_10m_max[i]) }; }
const wxAt = t => new Date(t).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
const wxRow = (k, date, label) => {
  const p = D.places[k], w = wxDay(k, date), W = LS.get('wx', {}), x = W.d?.[k]?.c, md = +date.slice(5, 7) + '/' + +date.slice(8), n = x && wxDesc(x.weather_code), old = x && Date.now() - W.t > 7200e3;
  return `<div class="wxr"><div class="wxh">${label}・${p.name}</div><div class="wx2"><div class="now"><span class="tag">${old ? '上次抓到' : '現在'}</span>${x ? `<div class="r">${wxIcon(n[1])}<b>${Math.round(x.temperature_2m)}°</b></div><div class="sub">${n[0]}，體感 ${Math.round(x.apparent_temperature)}°${old ? '<br>' + wxAt(W.t) : ''}</div>` : '<div class="sub">有網路才抓得到</div>'}</div><div><span class="tag ${w ? 'y' : ''}">${w ? md + ' 預報' : '一月平均'}</span><div class="r">${w ? wxIcon(w.ic) : ''}<b>${w ? w.hi : p.hi}°<i>／${w ? w.lo : p.lo}°</i></b></div><div class="sub">${w ? w.t + (w.p != null ? `，降雨雪 ${w.p}%` : '') : (p.about ? '約略值，' : '') + wxOpen(date)}</div></div></div></div>`;
};
const wxOpen = date => { const o = new Date(Date.parse(date + 'T00:00:00Z') - 15 * 864e5); return Date.now() < +o ? `${o.getUTCMonth() + 1}/${o.getUTCDate()} 起換成預報` : '連上網路會換成預報'; };

/* ---------- 小元件 ---------- */
const li = (a, c = '') => `<ul class="list ${c}">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
const ck = (k, i, t, on) => `<button class="ck ${on ? 'on' : ''}" data-a="${k}" data-v="${esc(i)}" aria-pressed="${!!on}"><i></i><span>${esc(t)}</span></button>`;
const bar = (n, t) => `<div class="bar" role="img" aria-label="${n}／${t}"><i style="width:${t ? n / t * 100 : 0}%;${n ? '' : 'border:0'}"></i></div>`;
const meal = m => { const f = D.foods.find(x => x.id === m[2]); return `<${f ? `a href="#/food/${f.id}"` : 'div'} class="meal" ${f ? '' : 'style="grid-template-columns:1fr"'}>${f ? `<img src="img/food/${f.img}.svg" alt="">` : ''}<span><small>${m[0]}</small>${esc(m[1])}</span></${f ? 'a' : 'div'}>`; };
const hotelName = id => { if (id === 'day1') return Sync.get('hotel1').name || '仁川／金浦一帶，出發前通知'; return D.hotels.find(h => h.id === id)?.name || '回台灣'; };
const times = d => { const s = Sync.get('sched')['d' + d] || {}; return `<div class="times">${[['w', '起床'], ['b', '早餐'], ['g', '出發']].map(([k, n]) => `<label>${n}<input type="time" data-c="sched" data-d="${d}" data-k="${k}" value="${esc(s[k] || '')}"></label>`).join('')}</div>`; };
const phrase = (p, i) => `<div class="phr"><button class="t" data-a="show" data-v="${i}"><div class="z">${esc(p[3])}</div><div class="k" lang="ko">${esc(p[0])}</div><div class="r">${esc(p[2])}<br>${esc(p[1])}</div></button><button class="rd" data-a="say" data-v="${i}" aria-label="唸：${esc(p[3])}">${spk}</button></div>`;
const PH = D.ko.flatMap(g => g.l), link = (h, t, c = '') => `<a class="btn s ${c}" href="${h}">${t}</a>`, ext = (h, t, c = '') => `<a class="btn s ${c}" href="${h}" target="_blank" rel="noopener">${t}</a>`;

/* ---------- 頁面 ---------- */
let foodF = 0, koC = 0, koQ = '', ledT = LS.get('ledT', 'pub'), shotM = 'ly', packW = null;
const P = {
home: ['今日勤務', () => {
  const t = today(), d = t || (now() < START ? D.days[0] : D.days[4]), left = Math.max(0, START - now()), over = now() > END;
  const idx = d.d - 1 + LS.get('dutyShift', 0), here = Sync.get('roll').m || {}, n = D.crew.filter(c => here[c.id]).length;
  return `<div class="cover"><img src="img/cover.webp" width="1200" height="900" alt="兩家八口在冰上釣山鱒魚"></div>
  ${fake ? '<div class="note">預覽模式：現在顯示的是 ' + esc(fake.replace('T', ' ')) + ' 的畫面。</div>' : ''}
  ${over ? '<section class="card yel"><h2>任務完成，全員平安返隊</h2><p>照片記得丟相簿，帳記得結清。</p></section>' : left ? `<section class="card yel"><h2>距離起飛</h2><div class="count" id="count"></div><p class="sub">2027/1/21（四）18:10　桃園 → 仁川　TR872</p></section>` : ''}
  <nav class="quick" aria-label="常用功能">${[['roll', '集合點名'], ['ko', '韓語'], ['ice', '冰釣攻略'], ['sos', '緊急'], ['ledger', '記帳'], ['money', '換匯'], ['food', '伙食'], ['song', '主題曲']].map(([k, n]) => `<a href="#/${k}"><img src="${ICON[k]}" alt="">${n}</a>`).join('')}</nav>
  <section class="card"><h2><img src="img/ic_plan.webp" alt="">${t ? '今天' : over ? '最後一天' : '第一天'}：${d.title}</h2><p class="sub">第 ${d.d} 天・${+d.date.slice(5, 7)}/${+d.date.slice(8)}（${d.wd}）・${d.sub}</p>
   <h3>集合時間 ${syncTag()}</h3>${times(d.d)}<p class="sub">領隊公布後填在這裡。${Sync.st === 'on' ? '填一次，兩家手機都會更新。' : ''}</p>
   ${d.items.map((x, i) => `<div>${i + 1}. ${esc(x.t)}<span class="sub">　${esc(x.s)}</span></div>`).join('')}
   <p><span class="tag y">今晚住</span>　${esc(d.hotel ? hotelName(d.hotel) : '自己家')}</p>
   <div class="btns">${link('#/plan/' + d.d, '看完整行程')}${n && n < 8 ? link('#/roll', `還有 ${8 - n} 個人沒到`, 'red') : ''}</div></section>
  <section class="card"><h2><img src="img/ic_weather.webp" alt="">${t ? '今天' : over ? '最後一天' : '第一天'}的天氣</h2>${wxRow(d.wx, d.date, +d.date.slice(5, 7) + '/' + +d.date.slice(8))}<div class="btns">${link('#/weather', '五天天氣', 'w')}${link('#/pack', '打包清單', 'w')}</div></section>
  <section class="card"><h2><img src="${ICON.roll}" alt="">今日班表</h2><p class="sub">八個人每天輪一種工作，隔天自動換班。不滿意就重抽。</p><div class="duty">${D.duties.map((u, i) => { const c = D.crew[(i * 5 + idx * 3) % 8]; return `<div><img src="${face(c.id)}" alt=""><span><b>${c.name}</b><span class="tag y">${u[0]}</span></span><small>${u[1]}</small></div>`; }).join('')}</div><div class="btns"><button class="btn s w" data-a="duty">重抽班表</button></div></section>
  <section class="card ice"><h2>裝到手機桌面</h2><p>裝好之後沒網路也能看。</p><div class="btns"><button class="btn" data-a="install">安裝到桌面</button><button class="btn w" data-a="shareApp">傳給旅伴</button></div></section>`;
}],
plan: ['行程勤務表', a => {
  const open = +a || today()?.d || 1, done = LS.get('done', {});
  return `<div class="note">順序照旅行社行程表。除了航班，行程表沒有寫幾點，每天的時間以領隊公布為準，現場也可能前後調整。</div>` + D.days.map(d => `<section class="card" id="d${d.d}"><button class="dayhead" data-a="day" data-v="${d.d}" aria-expanded="${open === d.d}"><span class="pic"><img src="${spotImg(d.img)}" alt=""></span><span><span class="tag" style="background:${d.color}">第 ${d.d} 天・${+d.date.slice(5, 7)}/${+d.date.slice(8)}（${d.wd}）</span><h2>${d.title}</h2><span class="sub">${d.sub}</span></span></button>
  ${open !== d.d ? '' : `<div class="steps" style="margin-top:6px">${d.items.map((x, i) => { const k = d.d + '-' + i; return `<div class="step ${done[k] ? 'done' : ''}"><button class="no" data-a="done" data-v="${k}" aria-label="標記完成：${esc(x.t)}">${done[k] ? '✓' : i + 1}</button><div><h3>${esc(x.t)}</h3><div class="sub">${esc(x.s)}</div><p>${esc(x.d)}</p><div class="btns" style="margin-top:6px">${x.spot ? link('#/guide/' + x.spot, '景點介紹') : ''}${x.food ? link('#/food/' + x.food, '怎麼吃') : ''}${x.go ? link('#/' + x.go, { flight: '航班行李', know: '入境須知', hotel: '飯店', ice: '冰釣攻略', extra: '雪衣試算', pack: '打包清單', shop: '採買清單' }[x.go], 'w') : ''}</div></div></div>`; }).join('')}</div>
  <h3>集合時間</h3>${times(d.d)}<h3>伙食</h3>${d.meals.map(meal).join('')}<p><span class="tag y">住宿</span>　${esc(d.hotel ? hotelName(d.hotel) : '回台灣')}</p>${wxRow(d.wx, d.date, '天氣')}`}</section>`).join('');
}],
ice: ['冰釣攻略', () => {
  const I = D.ice;
  return `<div class="pic-big"><img src="img/spot/icefish.webp" alt="冰釣示意"></div>
  <section class="card ice"><h2>華川山鱒魚慶典　<span lang="ko" class="name-ko">화천산천어축제</span></h2><table>${I.facts.map(f => `<tr><td class="sub">${f[0]}</td><td>${f[1]}</td></tr>`).join('')}</table><p>我們去的日子：<b>1/22（五）</b>，是平日，人會比週末少。</p><div class="btns">${ext(nav('화천산천어축제'), 'NAVER 地圖')}${link('#/guide/hwacheon', '慶典故事', 'w')}</div></section>
  <section class="card"><h2>怎麼釣</h2><ol class="num">${I.steps.map(s => `<li><h3>${s[0]}</h3>${s[1]}</li>`).join('')}</ol></section>
  <section class="card"><h2>慶典裡有什麼</h2><p class="sub">各區位置以現場地圖為準。行程含冰釣、烤魚、冰上雪橇和冰雕。</p><div class="grid">${I.zones.map(z => `<div class="tile"><img src="${z[2] === 'trout' ? 'img/food/trout.svg' : spotImg(z[2])}" alt=""><div><b>${z[0]}</b><small>${z[1]}</small></div></div>`).join('')}</div></section>
  <section class="card"><h2>穿什麼上冰</h2><table>${I.wear.map(f => `<tr><td style="white-space:nowrap"><span class="tag i">${f[0]}</span></td><td>${f[1]}</td></tr>`).join('')}</table></section>
  <section class="card yel"><h2>老手提醒</h2>${li(I.tips)}</section>
  <section class="card"><h2>午餐錢怎麼花</h2><p>${I.money}</p></section>
  <section class="card"><h2>現場用得到的韓語</h2><div>${D.ko[1].l.map(p => phrase(p, PH.indexOf(p))).join('')}</div></section>
  <div class="btns">${link('#/mission', '去漁獲榜登記')}</div>`;
}],
guide: ['景點導覽', a => {
  const s = D.spots.find(x => x.id === a);
  if (!s) return `<p class="sub">照行程順序排，每一個都有介紹、故事和注意事項，也可以按喇叭唸給小孩聽。</p><div class="grid">${D.spots.map(x => `<a class="tile" href="#/guide/${x.id}"><img src="${spotImg(x.img)}" alt="" loading="lazy"><div><b>${x.name}</b><small>第 ${x.d} 天　<span lang="ko">${x.ko}</span></small></div></a>`).join('')}</div>`;
  const i = D.spots.indexOf(s), pv = D.spots[i - 1], nx = D.spots[i + 1];
  return `<div class="pic-big"><img src="${spotImg(s.img)}" alt=""></div>
  <section class="card"><h2>${s.name}</h2><div class="name-ko" lang="ko">${s.ko}</div><div class="tags"><span class="tag y">第 ${s.d} 天</span><span class="tag ok" style="white-space:normal">${s.inc}</span></div><p>${esc(s.intro)}</p><div class="btns"><button class="btn s" data-a="read" data-v="${s.id}">唸給我聽</button><button class="btn s w" data-a="bigko" data-v="${esc(s.ko)}" data-z="${esc(s.name)}">韓文大字卡</button>${s.q ? ext(nav(s.q), 'NAVER 地圖', 'i') : ''}</div></section>
  <section class="card yel"><h2>背後的故事</h2><p>${esc(s.story)}</p></section>
  <section class="card"><h2>一定要玩</h2>${li(s.play, 'ice')}</section>
  ${s.how ? `<section class="card ice"><h2>${s.how[0]}</h2><ol class="num">${s.how.slice(1).map(x => `<li>${x}</li>`).join('')}</ol></section>` : ''}
  <section class="card"><h2>注意</h2>${li(s.tips, 'red')}</section>
  ${s.id === 'hwacheon' ? `<div class="btns">${link('#/ice', '完整冰釣攻略')}</div>` : ''}${s.id === 'ski' ? `<div class="btns">${link('#/extra', '雪衣租借試算')}</div>` : ''}
  <div class="btns">${pv ? link('#/guide/' + pv.id, '‹ ' + pv.name, 'w') : ''}${nx ? link('#/guide/' + nx.id, nx.name + ' ›', 'w') : ''}</div>`;
}],
food: ['伙食', a => {
  const f = D.foods.find(x => x.id === a), hot = n => n ? `<span class="tag r">${['', '微辣', '會辣'][n]}</span>` : '<span class="tag ok">不辣</span>';
  if (!f) return `<p class="sub">這趟會吃到的都在這裡。點進去看怎麼吃、怎麼跟店員說。</p><div class="grid">${D.foods.map(x => `<a class="tile" href="#/food/${x.id}"><img src="img/food/${x.img}.svg" alt="" loading="lazy" style="aspect-ratio:4/3"><div><b>${x.name}</b><small>${x.d ? '第 ' + x.d + ' 天・' : ''}${x.meal}</small></div></a>`).join('')}</div>
  <section class="card"><h2>點餐救命句</h2><div>${[...D.ko[3].l.slice(0, 5), ...D.ko[4].l.slice(0, 1)].map(p => phrase(p, PH.indexOf(p))).join('')}</div></section>`;
  return `<div class="pic-big"><img src="img/food/${f.img}.svg" alt=""></div>
  <section class="card"><h2>${f.name}</h2><div class="name-ko" lang="ko">${f.ko}</div><div class="sub">${f.say}　${f.rom}</div><div class="tags"><span class="tag y">${f.d ? '第 ' + f.d + ' 天・' : ''}${f.meal}</span>${hot(f.hot)}<span class="tag">${f.price}</span></div><p>${esc(f.what)}</p><div class="btns"><button class="btn s" data-a="sayko" data-v="${esc(f.ko)}">聽韓文</button><button class="btn s w" data-a="bigko" data-v="${esc(f.ko)}" data-z="${esc(f.name)}">韓文大字卡</button>${f.id === 'street' ? ext(nav('명동 칼국수'), '明洞刀削麵', 'i') + ext(nav('명동 삼계탕'), '明洞參雞湯', 'i') : ''}</div></section>
  <section class="card yel"><h2>怎麼來的</h2><p>${esc(f.story)}</p></section>
  <section class="card"><h2>怎麼吃</h2><ol class="num">${f.eat.map(x => `<li>${esc(x)}</li>`).join('')}</ol></section>
  ${f.id === 'street' ? '<div class="note">地圖連結是 NAVER 搜尋結果。去之前先看有沒有營業、最近的留言。</div>' : ''}
  <div class="btns">${link('#/food', '看全部伙食', 'w')}</div>`;
}],
ko: ['韓語大字卡', () => {
  const fav = LS.get('fav', []), q = koQ.trim(), g = q ? PH.map((p, i) => [p, i]).filter(([p]) => p.join(' ').toLowerCase().includes(q.toLowerCase())) : koC === -1 ? fav.map(i => [PH[i], i]).filter(x => x[0]) : D.ko[koC].l.map(p => [p, PH.indexOf(p)]);
  return `<input type="search" id="koq" placeholder="找句子，例如：廁所、不辣" value="${esc(koQ)}" aria-label="搜尋韓語"><div class="chips"><button class="chip ${koC === -1 && !q ? 'on' : ''}" data-a="koc" data-v="-1">我的最愛</button>${D.ko.map((x, i) => `<button class="chip ${koC === i && !q ? 'on' : ''}" data-a="koc" data-v="${i}">${x.c}</button>`).join('')}</div>
  <section class="card"><div>${g.length ? g.map(([p, i]) => phrase(p, i)).join('') : `<div class="empty">${q ? '找不到，換個說法試試' : '打開大字卡，按「加到最愛」就會出現在這裡'}</div>`}</div></section><p class="sub">點句子會放大給店員看，點喇叭會唸出來。注音是台灣人好記的近似音。</p>`;
}],
money: ['換匯計算', () => {
  const r = rate(), s = LS.get('rate', {}) || {};
  return `<section class="card yel"><h2>韓元 ⇄ 台幣</h2><label class="f">韓元 ₩<input class="big-in" type="number" inputmode="numeric" id="krw" value="10000"></label><label class="f">台幣 NT$<input class="big-in" type="number" inputmode="decimal" id="twd" value="${Math.round(10000 * r)}"></label><p class="sub">${s.own ? '用你自己設定的匯率' : s.live ? '即時中間價，' + new Date(s.t).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' 更新' : '還沒連上網，先用 2026/12/22 的中間價'}：1 韓元 = ${r} 台幣</p></section>
  <section class="card"><h2>速查</h2><table><tr><th>韓元</th><th class="n">約台幣</th></tr>${[1000, 5000, 10000, 15000, 20000, 30000, 50000, 100000].map(k => `<tr><td>${fmt(k)}</td><td class="n">${fmt(k * r)}</td></tr>`).join('')}</table></section>
  <section class="card"><h2>用自己的匯率</h2><p>換現鈔會比中間價貴。例如 2026/12/22 台灣銀行賣出現鈔是 0.02694，中間價約 0.0247。把你真正換到的匯率填進來，記帳也會照這個算。</p><label class="f">1 韓元等於多少台幣<input type="number" step="0.0001" inputmode="decimal" id="own" value="${s.own || ''}" placeholder="例如 0.0269"></label><div class="btns"><button class="btn s" data-a="own">套用</button><button class="btn s w" data-a="ownx">改回即時匯率</button></div></section>
  <section class="card"><h2>刷卡還是現金</h2>${li(['刷卡時機器問幣別，選「韓元 KRW」。', '慶典、路邊攤、傳統小店準備現金。', '換多了再換回來會虧一成多，剛好就好。'])}</section>`;
}],
ledger: ['記帳', () => {
  const seg = `<div class="seg"><button class="${ledT === 'pub' ? 'on' : ''}" data-a="led" data-v="pub">公帳</button><button class="${ledT === 'own' ? 'on' : ''}" data-a="led" data-v="own">個人</button></div>`;
  if (ledT === 'own') {
    const l = LS.get('mine', []), sum = l.reduce((a, x) => a + tw(x), 0);
    return seg + `<section class="card yel"><h2>我花了 NT$${fmt(sum)}</h2><p class="sub">只存在這支手機，別人看不到。</p><div class="btns"><button class="btn" data-a="addOwn">記一筆</button></div></section><section class="card"><h2>明細</h2>${l.length ? `<table>${[...l].reverse().map(x => row(x, 1)).join('')}</table>` : '<div class="empty">還沒有記帳</div>'}</section>`;
  }
  const l = Sync.exps(), S = settle(l, Sync.get('fund')), code = LS.get('code', '');
  return seg + `<section class="card ${S.txt ? 'yel' : ''}"><h2>結算 ${syncTag()}</h2>${l.length ? `<h3>${S.txt}</h3><table><tr><th>家</th><th class="n">該分攤</th><th class="n">已付</th><th class="n">差額</th></tr>${S.fam.map(f => `<tr><td>${f.name}</td><td class="n">${fmt(f.share)}</td><td class="n">${fmt(f.paid)}</td><td class="n">${f.net >= 0 ? '+' : '−'}${fmt(Math.abs(f.net))}</td></tr>`).join('')}</table><p class="sub">單位台幣。總共 NT$${fmt(S.total)}。韓元用記帳當下的匯率換算。</p><details><summary>每個人分攤多少</summary><table>${D.crew.map(c => `<tr><td>${c.name}</td><td class="n">${fmt(S.per[c.id] || 0)}</td></tr>`).join('')}</table></details>` : '<div class="empty">還沒有公帳，按下面記第一筆</div>'}<div class="btns"><button class="btn" data-a="addPub">記一筆公帳</button>${l.length ? '<button class="btn w" data-a="settleShare">傳結算到 LINE</button>' : ''}</div></section>
  <section class="card"><h2>明細</h2>${l.length ? `<table>${[...l].sort((a, b) => b.t - a.t).map(x => row(x)).join('')}</table>` : '<div class="empty">空的</div>'}</section>
  <section class="card"><h2>公積金</h2><p class="sub">兩家先各出一筆放在同一個人身上才需要填。</p><div class="two">${D.fams.map(f => `<label class="f">${f.name}繳了（台幣）<input type="number" inputmode="numeric" data-c="fund" data-k="${f.id}" value="${S.F[f.id] || ''}" placeholder="0"></label>`).join('')}</div><label class="f">錢放在誰家<select data-c="fund" data-k="hold">${D.fams.map(f => `<option value="${f.id}" ${S.hold === f.id ? 'selected' : ''}>${f.name}</option>`).join('')}</select></label></section>
  <section class="card ice"><h2>兩家同步</h2>${Sync.st === 'on' ? `<p>已連線，${Sync.people.length} 支手機在這一組：${esc([...new Set(Sync.people)].join('、'))}</p><p class="sub">公帳、集合時間、點名、漁獲榜都會一起更新。沒網路時照記，連上後自動補傳。</p><div class="btns"><button class="btn s" data-a="invite">傳邀請連結</button><button class="btn s w" data-a="leave">離開這一組</button></div>` : `<p>第一個人自己取一組通行碼，再傳邀請連結給其他人。輸入同一組的人會看到同一本帳。</p><label class="f">通行碼（6 個字以上）<input type="text" id="code" value="${esc(code)}" autocomplete="off" autocapitalize="off"></label>${Sync.st === 'err' ? `<div class="warn">${esc(Sync.msg)}</div>` : ''}<div class="btns"><button class="btn" data-a="join" ${Sync.st === 'joining' ? 'disabled' : ''}>${Sync.st === 'joining' ? '連線中' : '開始同步'}</button></div><p class="sub">不要用 123456 這種太好猜的。不同步也能記，只是只存在這支手機。</p>`}</section><div class="btns"><button class="btn s w" data-a="wipeAsk">清空重來（測試完用）</button></div>`;
}],
extra: ['費用總覽', () => {
  const g = LS.get('gear', D.gear.map(x => x[2])), sum = D.gear.reduce((a, x, i) => a + x[1] * g[i], 0);
  return `<section class="card"><h2>團費有包含</h2>${li(D.inc, 'ice')}</section><section class="card"><h2>要自己付</h2>${li(D.exc, 'red')}</section>
  <section class="card yel"><h2>雪衣租借試算</h2><p class="sub">價格照行程表，上面註明是 2023 年更新，實際以現場為準。</p>${D.gear.map((x, i) => `<div style="display:grid;grid-template-columns:1fr 44px 40px 44px;gap:8px;align-items:center"><span>${x[0]}<br><span class="sub">${fmt(x[1])} 韓元</span></span><button class="rb w" data-a="gear" data-v="${i}" data-n="-1" aria-label="${x[0]}減一">−</button><b style="text-align:center;font-weight:normal;font-size:23px">${g[i]}</b><button class="rb" data-a="gear" data-v="${i}" data-n="1" aria-label="${x[0]}加一">＋</button></div>`).join('')}<h3>合計 ${fmt(sum)} 韓元，約 NT$${fmt(sum * rate())}</h3><p class="sub">安全帽和護目鏡建議每個人都租。手套要自己帶，現場只賣不租。</p></section>
  <section class="card"><h2>酷航加購（開票前）</h2><p class="sub">單程每人，開票後就不能加。</p><table>${[['5 公斤', 350], ['10 公斤', 650], ['15 公斤', 800], ['20 公斤', 1050], ['機上標準餐', 500]].map(x => `<tr><td>${x[0]}</td><td class="n">NT$${fmt(x[1])}</td></tr>`).join('')}</table></section>`;
}],
shop: ['採買清單', () => {
  const l = LS.get('shop', null) || D.shop.map(t => ({ id: uid(), t })); LS.set('shop', l); const n = l.filter(x => x.ok).length;
  return `<section class="card yel"><h2>買到 ${n}／${l.length}</h2>${bar(n, l.length)}<div style="display:grid;grid-template-columns:1fr auto;gap:9px"><input type="text" id="shopT" placeholder="再加一樣，例如：幫同事買海苔" aria-label="新增品項"><button class="btn s" data-a="shopAdd">加入</button></div></section>
  <section class="card"><div>${l.map(x => `<div style="display:grid;grid-template-columns:1fr 44px;align-items:center">${ck('shop', x.id, x.t, x.ok)}<button class="rb w" data-a="shopDel" data-v="${x.id}" aria-label="刪除 ${esc(x.t)}" style="font-size:16px">✕</button></div>`).join('')}</div></section>
  <section class="card"><h2>最後一站是樂天超市</h2>${li(['滿 15,000 韓元拿護照結帳，現場扣稅。', '肉乾、香腸、含肉塊的泡麵不能帶回台灣。', '醬料、泡菜、麻油放托運，用塑膠袋包兩層。', '每人托運 20 公斤，裝箱前先量。'], 'red')}</section>`;
}],
flight: ['航班與行李', () => {
  const tk = (h, no, a, at, b, bt, dt, n) => `<section class="card"><h2><img src="${ICON.flight}" alt="">${h}　酷航 ${no}</h2><div style="display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;text-align:center"><div><div style="font-size:36px;line-height:1.1">${at}</div>${a}</div><div class="sub">2 小時 35 分<br>→</div><div><div style="font-size:36px;line-height:1.1">${bt}</div>${b}</div></div><p class="sub">${dt}　${n}</p></section>`;
  return tk('去程', 'TR872', '桃園', '18:10', '仁川', '21:45', '1/21（四）', '時間都是當地時間，韓國快 1 小時') + tk('回程', 'TR873', '仁川', '23:00', '桃園', '00:35', '1/25（一）起飛', '到桃園是 1/26（二）凌晨') + `<div class="note">行程表寫的是「參考航班」，出發前再對一次機票。</div>
  <section class="card yel"><h2>行李限制（每人）</h2><table><tr><td>托運</td><td class="n">20 公斤</td></tr><tr><td>手提行李</td><td class="n">7 公斤</td></tr><tr><td>手提電腦</td><td class="n">3 公斤</td></tr></table><p>酷航抓超重很嚴，超過要現場補錢。</p></section>
  <section class="card"><h2>行動電源</h2>${li(D.know[1].l, 'red')}</section>
  <section class="card"><h2>機上</h2>${li(['波音 787，座位 3-3-3。', '不含餐和飲料，也不能帶外食飲料上去，登機前先吃飽。', '同行的座位不一定連在一起，由航空公司安排。', '冬天機上很冷，帶一件外套。', '降落前把電子入境卡的畫面截圖存好。'])}</section>`;
}],
hotel: ['住宿', () => D.hotels.map(h => `<section class="card"><div class="pic-big" style="box-shadow:none"><img src="${spotImg(h.img)}" alt="" style="max-height:170px"></div><span class="tag y" style="align-self:flex-start">${h.night}</span><h2>${h.name}</h2>${h.ko ? `<div class="name-ko" lang="ko">${h.ko}</div><div lang="ko">${h.addr}</div>` : `<label class="f">確定是哪一間<select data-c="hotel1"><option value="">還沒通知</option>${h.list.map(x => `<option ${Sync.get('hotel1').name === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`}${li(h.tips)}${h.ko ? `<div class="btns"><button class="btn s" data-a="taxi" data-v="${h.id}">給計程車司機看</button>${ext(nav(h.q), 'NAVER 地圖', 'i')}</div>` : ''}</section>`).join('') + `<div class="note">金浦的飯店有兩間連在一起。上面的地址是同一個區域，最後以房卡上寫的那一間為準。</div>`],
map: ['地圖', () => mapSvg() + `<section class="card"><h2>用 NAVER 導航</h2><p class="sub">韓國人都用 NAVER，營業狀況和留言比較準。</p><div>${D.map.map(p => `<div class="phr"><div><div class="z">${p[0]}</div><div class="sub" lang="ko">${p[3]}</div></div>${ext(nav(p[3]), '打開')}</div>`).join('')}</div></section><div class="note">滑雪場、草莓園、汗蒸幕是哪一間，行程表沒有寫，所以沒有標在地圖上。直線只是示意，不是實際道路。</div>`],
pack: ['打包清單', () => {
  const w = packW || me() || 'xuanyu', all = LS.get('pack', {}), s = all[w] || {}, T = D.pack.reduce((a, c) => a + c.l.length, 0), n = Object.values(s).filter(Boolean).length;
  return `<div class="who">${D.crew.map(c => `<button class="${c.id === w ? 'on' : ''}" data-a="packw" data-v="${c.id}"><img src="${face(c.id)}" alt="">${c.name}</button>`).join('')}</div><section class="card yel"><h2>${M[w].name}：${n}／${T}</h2>${bar(n, T)}</section>${D.pack.map((c, i) => `<section class="card"><h2>${c.c}</h2><div>${c.l.map((t, j) => ck('pack', i + '-' + j, t, s[i + '-' + j])).join('')}</div></section>`).join('')}<div class="btns"><button class="btn s w" data-a="packx">清空 ${M[w].name} 的勾選</button></div>`;
}],
know: ['出發須知', () => D.know.map(k => `<section class="card"><h2>${k.t}</h2>${li(k.l)}${k.link ? `<div class="btns">${ext(k.link[1], k.link[0])}</div>` : ''}</section>`).join('') + '<p class="sub">入境、行動電源、退稅的規定是 2026/12/24 查的，出發前一週再確認一次。</p>'],
weather: ['天氣', () => {
  const w = LS.get('wx', {});
  return `<section class="card ice"><h2>五天天氣</h2><div>${D.days.map(d => wxRow(d.wx, d.date, +d.date.slice(5, 7) + '/' + +d.date.slice(8) + '（' + d.wd + '）')).join('')}</div></section>
  <section class="card"><p class="sub">左邊是現在的溫度，右邊是那天的最高／最低溫。資料來自 Open-Meteo 氣象模型，跟現場溫度計會差一點。${w.t ? '<br>上次更新：' + wxAt(w.t) : ''}</p><div class="btns"><button class="btn s" data-a="wxNow">馬上更新溫度</button></div></section>
  <section class="card"><h2>怎麼穿</h2>${li(['零度以上：發熱衣＋毛衣＋羽絨外套。', '零下：再加毛帽、脖圍、手套，褲子裡穿發熱褲。', '零下十度：雪衣雪褲、雪靴、兩雙襪子、臉也要包。', '室內暖氣很強，每一層都要好脫。'])}</section>`;
}],
roll: ['集合點名', () => {
  const m = Sync.get('roll').m || {}, n = D.crew.filter(c => m[c.id]).length;
  return `<section class="card ${n === 8 ? 'green' : 'yel'}"><h2>${n === 8 ? '全員到齊，出發！' : `到了 ${n} 個，還差 ${8 - n} 個`} ${syncTag()}</h2>${bar(n, 8)}${n && n < 8 ? `<p>還沒到：${D.crew.filter(c => !m[c.id]).map(c => c.name).join('、')}</p>` : ''}</section>
  <div class="roll">${D.crew.map(c => `<button class="${m[c.id] ? 'on' : ''}" data-a="roll" data-v="${c.id}" aria-pressed="${!!m[c.id]}"><span class="lamp"></span><img src="${face(c.id)}" alt="">${c.name}</button>`).join('')}</div>
  <div class="btns"><button class="btn red" data-a="rollx">重新點名</button><button class="btn w" data-a="rollAll">全部到齊</button></div>${syncHint()}`;
}],
mission: ['任務與漁獲', () => {
  const who = me() || 'xuanyu', s = (LS.get('mis', {})[who]) || {}, n = Object.values(s).filter(Boolean).length, F = Sync.get('fish').n || {};
  const rk = [...D.crew].sort((a, b) => (F[b.id] || 0) - (F[a.id] || 0)), tot = rk.reduce((a, c) => a + (F[c.id] || 0), 0), top = F[rk[0].id] || 0;
  return `<section class="card ice"><h2><img src="${ICON.ice}" alt="">漁獲榜：全隊 ${tot} 條 ${syncTag()}</h2><p>${top ? `目前最強：${rk.filter(c => (F[c.id] || 0) === top).map(c => c.name).join('、')}` : '還沒有人開張。釣到就按加號。'}</p><div>${rk.map(c => `<div class="fishrow"><img src="${face(c.id)}" alt=""><span>${c.name}</span><button class="rb w" data-a="fish" data-v="${c.id}" data-n="-1" aria-label="${c.name}減一條">−</button><b>${F[c.id] || 0}</b><button class="rb" data-a="fish" data-v="${c.id}" data-n="1" aria-label="${c.name}加一條">＋</button></div>`).join('')}</div>${syncHint()}</section>
  <section class="card yel"><h2>${M[who].name}的任務章 ${n}／${D.missions.length}</h2>${bar(n, D.missions.length)}<p class="sub">做到就點一下蓋章。右上角可以換人。</p></section>
  ${[1, 2, 3, 4, 5].map(d => `<section class="card"><h2>第 ${d} 天</h2><div class="stamps">${D.missions.map((x, i) => [x, i]).filter(([x]) => x[0] === d).map(([x, i]) => `<button class="stamp ${s[i] ? 'on' : ''}" data-a="mis" data-v="${i}" aria-pressed="${!!s[i]}">${x[1]}</button>`).join('')}</div></section>`).join('')}`;
}],
shoot: ['拍攝分鏡', () => {
  const s = LS.get('shot2', {}), n = D.shots.filter((_, i) => s[i]).length, L = D.shots.map((x, i) => [x, i]); if (shotM === 'day') L.sort((a, b) => (a[0][0] || 9) - (b[0][0] || 9));
  let last = null;
  return `<section class="card yel"><h2>已拍 ${n}／${D.shots.length}</h2>${bar(n, D.shots.length)}<p class="sub">跟主題曲〈${D.song.title}〉對好的鏡頭。全部拍直式，每個鏡頭多錄 3 秒。</p><div class="seg"><button class="${shotM === 'ly' ? 'on' : ''}" data-a="shotm" data-v="ly">照歌詞</button><button class="${shotM === 'day' ? 'on' : ''}" data-a="shotm" data-v="day">照天數</button></div></section>
  ${L.map(([x, i]) => { const h = shotM === 'day' && x[0] !== last ? `<h2 style="font-size:22px">${x[0] ? '第 ' + x[0] + ' 天' : '每天都拍'}</h2>` : ''; last = x[0]; return h + `<section class="card ${s[i] ? 'green' : ''}" style="padding-block:10px"><button class="ck ${s[i] ? 'on' : ''}" data-a="shot" data-v="${i}" aria-pressed="${!!s[i]}" style="padding:2px 0;align-items:flex-start"><i></i><span style="text-decoration:none;color:var(--ink)"><b style="font-weight:normal;font-size:20px">${esc(x[1])}</b><br><span class="tag i">${x[0] ? '第 ' + x[0] + ' 天' : '每天'}・${x[2]}</span><br>${esc(x[3])}</span></button></section>`; }).join('')}`;
}],
song: ['主題曲', () => {
  const S = D.song; let n = 0;
  return `<div class="cover"><img src="img/cover.webp" alt="" style="aspect-ratio:5/2;object-position:50% 100%"></div><section class="card yel"><h2><img src="${ICON.song}" alt="">〈${S.title}〉</h2><p>${S.why}</p><div class="sbar"><i id="sBar"></i></div><div class="btns"><button class="btn red" id="sPlay" data-a="sPlay">播放</button><button class="btn w" data-a="cpLy">複製歌詞</button>${link('#/shoot', '拍攝分鏡', 'w')}</div><p class="sub">點歌詞可以跳到那一句。</p></section>
  <section class="card"><div class="ly">${S.ly.split('\n\n').map(v => `<div style="margin-bottom:22px">${v.split('\n').map(x => `<div data-a="sSeek" data-v="${n}" data-i="${n++}">${esc(x)}</div>`).join('')}</div>`).join('')}</div></section>`;
}],
sos: ['緊急聯絡', () => {
  const c = LS.get('sos', {}), t = (n, a, b) => `<a class="sosn${n.length > 5 ? ' long' : ''}" href="tel:${n.replace(/[^\d+]/g, '')}"><b>${n}</b><span>${a}<br><small>${b}</small></span></a>`;
  return t('119', '火警、救護車', '可以要求中文通譯') + t('112', '警察', '遺失、走失、被騙') + t('1330', '韓國旅遊諮詢', '有中文，不會講韓語就打這支') + t('010-9080-2761', '駐韓國台北代表部 急難專線', '護照遺失、重大事故才打') + t('02-6329-6000', '駐韓國台北代表部 辦公室', '週一到週五 09:00–18:00')+
  `<section class="card"><h2>我們自己的電話</h2><p class="sub">只存在這支手機。填好後按一下就能打。</p>${[['lead', '領隊'], ['guide', '導遊'], ['p1', '軒宇家'], ['p2', '老吳家']].map(([k, n]) => `<div style="display:grid;grid-template-columns:1fr auto;gap:9px;align-items:end"><label class="f">${n}<input type="tel" data-c="sos" data-k="${k}" value="${esc(c[k] || '')}" placeholder="+886 9xx…"></label>${c[k] ? `<a class="btn s g" href="tel:${esc(c[k].replace(/[^\d+]/g, ''))}" style="min-height:50px">打</a>` : ''}</div>`).join('')}</section>
  <section class="card yel"><h2>小孩走失卡</h2><p>先填上面的電話。小孩找不到大人時，打開這張給穿制服的人看。</p><div class="btns"><button class="btn" data-a="lost">打開走失卡</button></div></section>
  <section class="card"><h2>求救韓語</h2><div>${D.ko.find(g => g.c === '求救').l.map(p => phrase(p, PH.indexOf(p))).join('')}</div></section>
  <section class="card"><h2>雪地常見狀況</h2>${li(['手腳發白、沒感覺：進室內，用溫水泡，不要搓、不要用暖暖包直接貼。', '一直發抖、講話不清楚：馬上換掉濕衣服，裹毛毯，打 119。', '跌倒後頭痛、想吐：不要再滑，找醫護站。', '走散：留在原地不要動，打電話或找穿制服的人。'], 'red')}</section>`;
}],
all: ['全部功能', () => `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(100px,1fr))">${ORDER.map(k => `<a class="tile" href="#/${k}" style="align-items:center;padding:10px 4px 8px;gap:5px;text-align:center"><img src="${ICON[k]}" alt="" style="width:56px;height:56px;border:0;aspect-ratio:auto;object-fit:contain"><b style="font-weight:normal;font-size:17px;line-height:1.2">${SHORT[k]}</b></a>`).join('')}</div><section class="card"><h2>${D.site.name}　<span class="tag y">${D.ver}</span></h2><p>兩家八口：${D.crew.map(c => c.name).join('、')}</p><div class="btns"><button class="btn s" data-a="install">安裝到桌面</button><button class="btn s w" data-a="shareApp">傳給旅伴</button><button class="btn s w" data-a="who">換人</button></div></section>`]
};
const SHORT = { home: '今日勤務', plan: '行程', ice: '冰釣攻略', guide: '景點導覽', food: '伙食', ko: '韓語', roll: '集合點名', mission: '任務漁獲', ledger: '記帳', money: '換匯', extra: '費用總覽', shop: '採買清單', flight: '航班行李', hotel: '住宿', map: '地圖', weather: '天氣', pack: '打包', know: '出發須知', shoot: '拍攝分鏡', song: '主題曲', sos: '緊急聯絡' };
const ORDER = Object.keys(SHORT);

/* ---------- 記帳計算 ---------- */
const tw = x => x.cur === 'KRW' ? x.amt * (x.rate || RATE0) : x.amt;
function settle(l, F = {}) {
  const per = {}, paid = {}, hold = F.hold || 'A'; let total = 0, fund = 0; D.fams.forEach(f => paid[f.id] = 0);
  for (const x of l) { const v = tw(x), w = x.who?.length ? x.who : D.crew.map(c => c.id); total += v; w.forEach(i => per[i] = (per[i] || 0) + v / w.length); if (x.payer === 'fund') fund += v; else if (M[x.payer]) paid[M[x.payer].fam] += v; }
  const inn = D.fams.reduce((a, f) => a + (+F[f.id] || 0), 0);
  const fam = D.fams.map(f => { const share = D.crew.filter(c => c.fam === f.id).reduce((a, c) => a + (per[c.id] || 0), 0), p = paid[f.id] + (+F[f.id] || 0); return { id: f.id, name: f.name, share, paid: p, net: p - share - (f.id === hold ? inn - fund : 0) }; });
  const [a, b] = fam, v = Math.round(Math.abs(a.net));
  return { per, total, fam, F, hold, fund, left: inn - fund, txt: v < 1 ? '兩家剛好打平' : a.net > 0 ? `${b.name} 要給 ${a.name} NT$${fmt(v)}` : `${a.name} 要給 ${b.name} NT$${fmt(v)}` };
}
const row = (x, own) => `<tr><td><button data-a="${own ? 'edOwn' : 'edPub'}" data-v="${x.id}" style="border:0;background:none;text-align:left;padding:0;width:100%">${esc(x.item)}<br><span class="sub">${x.day ? '第 ' + x.day + ' 天' : '出發前'}${own ? '' : `・${x.payer === 'fund' ? '公積金' : esc(M[x.payer]?.name) + '付'}・${x.who.length === 8 ? '八人分' : x.who.map(i => M[i]?.name).join('、')}`}</span></button></td><td class="n">${x.cur === 'KRW' ? '₩' : 'NT$'}${fmt(x.amt)}${x.cur === 'KRW' ? `<br><span class="sub">NT$${fmt(tw(x))}</span>` : ''}</td></tr>`;
let ed = null;
function expForm(own, x) {
  ed = x ? { ...x, who: [...(x.who || [])] } : { id: uid(), item: '', amt: '', cur: 'KRW', day: today()?.d || 0, payer: me() || 'xuanyu', who: D.crew.map(c => c.id), own: !!own }; ed.own = !!own; ed.isNew = !x;
  modal(x ? '修改這一筆' : own ? '記個人花費' : '記一筆公帳', `<label class="f">買了什麼<input type="text" id="eI" value="${esc(ed.item)}" placeholder="例如：雪衣八套、宵夜"></label><div class="two"><label class="f">金額<input type="number" inputmode="decimal" id="eA" value="${ed.amt}"></label><label class="f">幣別<select id="eC"><option value="KRW" ${ed.cur === 'KRW' ? 'selected' : ''}>韓元</option><option value="TWD" ${ed.cur === 'TWD' ? 'selected' : ''}>台幣</option></select></label></div><label class="f">哪一天<select id="eD"><option value="0">出發前</option>${D.days.map(d => `<option value="${d.d}" ${ed.day === d.d ? 'selected' : ''}>第 ${d.d} 天 ${d.title}</option>`).join('')}</select></label>
  ${own ? '' : `<label class="f">誰先付的<select id="eP">${D.crew.map(c => `<option value="${c.id}" ${ed.payer === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}<option value="fund" ${ed.payer === 'fund' ? 'selected' : ''}>公積金</option></select></label><div class="f">算在誰頭上（點掉沒參加的人）</div><div class="who">${D.crew.map(c => `<button class="${ed.who.includes(c.id) ? 'on' : ''}" data-a="eW" data-v="${c.id}" aria-pressed="${ed.who.includes(c.id)}"><img src="${face(c.id)}" alt="">${c.name}</button>`).join('')}</div>`}
  <div class="btns"><button class="btn" data-a="eS">存起來</button>${x ? '<button class="btn w" data-a="eX">刪除</button>' : ''}</div>`);
}

/* ---------- 地圖 ---------- */
function mapSvg() {
  const X = l => (l - 126.3) / 1.62 * 720, Y = l => (38.42 - l) / 1.02 * 574, pt = id => { const p = D.map.find(x => x[4] === id); return [X(p[2]), Y(p[1])]; };
  const line = (ids, c, w = 9) => { const p = ids.map(i => (Array.isArray(i) ? i : pt(i)).map(n => n.toFixed(1)).join(',')).join(' '); return `<polyline points="${p}" fill="none" stroke="#2b1d14" stroke-width="${w + 5}" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${p}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`; };
  const lab = (id, t, dx, dy, c = '#ffc93c') => { const [x, y] = pt(id), w = t.length * 25 + 24; return `<circle cx="${x}" cy="${y}" r="11" fill="#e8432e" stroke="#2b1d14" stroke-width="5"/><rect x="${x + dx - w / 2}" y="${y + dy - 21}" width="${w}" height="42" rx="13" fill="${c}" stroke="#2b1d14" stroke-width="4"/><text x="${x + dx}" y="${y + dy + 9}" text-anchor="middle" font-size="25">${t}</text>`; };
  const mt = (x, y, k = 1) => `<g transform="translate(${x},${y}) scale(${k})"><path d="M-34 24L0-28L34 24Z" fill="#8fb98a" stroke="#2b1d14" stroke-width="4" stroke-linejoin="round"/><path d="M0-26L13-6L5 0L0-6L-7 1L-13-6Z" fill="#fff"/></g>`;
  const z = { wat: [150, 90], myd: [300, 145], mrt: [225, 215], lot: [560, 250] };
  const zl = (id, t, dx, dy) => { const [x, y] = z[id], w = t.length * 25 + 24; return `<circle cx="${x}" cy="${y}" r="12" fill="#e8432e" stroke="#2b1d14" stroke-width="5"/><rect x="${x + dx - w / 2}" y="${y + dy - 21}" width="${w}" height="42" rx="13" fill="#fff" stroke="#2b1d14" stroke-width="4"/><text x="${x + dx}" y="${y + dy + 9}" text-anchor="middle" font-size="25">${t}</text>`; };
  return `<section class="card" style="padding:0;overflow:hidden"><svg class="map" viewBox="0 0 720 574" role="img" aria-label="五天路線示意圖" font-family="Huninn,sans-serif" fill="#2b1d14"><rect width="720" height="574" fill="#d9f0cf"/><path d="M0 0H150C120 60 170 130 130 200C90 270 140 330 120 400C100 470 130 520 110 574H0Z" fill="#8fd0f2" stroke="#2b1d14" stroke-width="4"/><path d="M130 430C180 400 220 470 280 460C330 452 370 500 430 480C480 460 500 400 560 380C610 360 600 300 616 240" fill="none" stroke="#8fd0f2" stroke-width="14" stroke-linecap="round"/>
  ${mt(420, 250, .9)}${mt(500, 180, 1.1)}${mt(660, 390, 1)}${mt(450, 330, .8)}${mt(540, 70, .8)}${mt(560, 520, .9)}${mt(420, 110, .7)}
  <path d="M${X(126.67)} ${Y(37.84)}L${X(126.68)} ${Y(37.95)}L${X(126.9)} ${Y(38.1)}L${X(127.1)} ${Y(38.24)}L${X(127.5)} ${Y(38.32)}L720 ${Y(38.33)}" fill="none" stroke="#a3200f" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/><text x="560" y="36" text-anchor="middle" font-size="22" fill="#a3200f">南北韓邊界（約略）</text>
  ${line(['icn', [330, 330], 'hwa', 'leg'], '#5cc3e8')}${line(['leg', [480, 400], 'gim'], '#ff9f43')}${line(['gim', 'myd'], '#ff8fab')}${line(['gim', [320, 540], 'lot', 'myd', [190, 540], 'icn'], '#a98be0')}
  ${lab('icn', '仁川機場', 16, -44)}${lab('hwa', '華川慶典', 0, -42, '#cfeeff')}${lab('leg', '樂高飯店', 8, 44)}${lab('gim', '金浦飯店', -20, -42)}${lab('myd', '首爾', 0, -42, '#ffd9e4')}${lab('lot', '樂天世界', 78, 2, '#e6dbfa')}</svg></section>
  <div class="tags"><span class="tag" style="background:#5cc3e8">第 2 天</span><span class="tag" style="background:#ff9f43">第 3 天</span><span class="tag" style="background:#ff8fab">第 4 天</span><span class="tag" style="background:#c9b3f3">第 5 天</span></div>
  <section class="card" style="padding:0;overflow:hidden"><svg class="map" viewBox="0 0 720 360" role="img" aria-label="首爾市區放大示意圖" font-family="Huninn,sans-serif" fill="#2b1d14"><rect width="720" height="360" fill="#ffe9d0"/><path d="M-10 250C90 220 160 330 280 320C400 312 420 230 520 200C600 176 660 190 730 160V200C660 232 610 214 540 240C440 280 420 356 280 362C150 366 90 268 -10 300Z" fill="#8fd0f2" stroke="#2b1d14" stroke-width="4"/><text x="26" y="42" font-size="27">首爾市區放大</text><text x="96" y="286" font-size="23" fill="#1b5bb5">漢江</text>${zl('wat', '瀑布咖啡廳', 20, 42)}${zl('myd', '明洞', 66, -2)}${zl('mrt', '樂天超市 首爾站', 132, 34)}${zl('lot', '樂天世界・樂天塔', -10, 48)}</svg></section>`;
}

/* ---------- 路由 ---------- */
let cur = 'home', arg = '';
function render(keep) {
  const h = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  if (h[0] === 'join' && h[1]) { const c = h[1]; history.replaceState(null, '', '#/ledger'); if (!me()) { LS.set('pend', c); render(); pickMe(); return; } Sync.join(c); return render(); }
  const prev = cur + '/' + arg; cur = P[h[0]] ? h[0] : 'home'; arg = h[1] || '';
  const y = keep ? scroller().scrollTop : 0;
  view.innerHTML = P[cur][1](arg); $('#title').textContent = P[cur][0];
  $('#back').hidden = cur === 'home' || (cur === 'all');
  document.querySelectorAll('#tabs a,#menu a').forEach(a => { const on = a.dataset.k === cur || (a.parentNode.id === 'tabs' && a.dataset.k === 'all' && !['home', 'plan', 'guide', 'ko'].includes(cur)); a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  if (keep) scroller().scrollTop = y; else if (prev !== cur + '/' + arg || !keep) { scroller().scrollTop = 0; hush(); }
  if (cur === 'plan' && arg && !keep) document.getElementById('d' + arg)?.scrollIntoView();
  if (cur === 'song') { Mu.draw(); Mu.mark(true); }
  tick();
}
const scroller = () => innerWidth >= 900 ? $('#main') : document.scrollingElement;
function refresh(pages) { if (pages.includes(cur) && $('#modal').hidden && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) render(true); }
function tick() {
  $('#clock').textContent = kst().slice(11, 16); const c = $('#count'); if (!c) return;
  const s = Math.max(0, Math.floor((START - now()) / 1000)); c.innerHTML = [[Math.floor(s / 86400), '天'], [Math.floor(s / 3600) % 24, '時'], [Math.floor(s / 60) % 60, '分'], [s % 60, '秒']].map(([v, u]) => `<div>${v}<small>${u}</small></div>`).join('');
}
const lyText = () => D.song.title + '\n\n' + D.song.ly;
const base = () => location.origin + location.pathname;

/* ---------- 事件 ---------- */
let bip = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); bip = e; });
const tog = (k, i) => { const o = LS.get(k, {}); o[i] = !o[i]; LS.set(k, o); render(true); };
const showCard = (k, z, r, i) => { const f = LS.get('fav', []); modal('給對方看', `<div class="show-ko" lang="ko">${esc(k)}</div><p style="text-align:center;font-size:21px">${esc(z)}</p>${r ? `<p class="sub" style="text-align:center">${esc(r)}</p>` : ''}<div class="btns" style="justify-content:center"><button class="btn red" data-a="sayko" data-v="${esc(k)}">唸出來</button>${i != null ? `<button class="btn w" data-a="fav" data-v="${i}">${f.includes(i) ? '從最愛移除' : '加到最愛'}</button>` : ''}</div>`); };
const A = {
  sPlay: () => Mu.play(), sSeek: v => Mu.seek(v),
  close: closeModal, me: v => { LS.set('me', v); packW = null; drawMe(); closeModal(); const c = LS.get('pend', ''); if (c) { LS.set('pend', ''); Sync.join(c); } render(true); toast(M[v].name + '，報到！'); }, who: pickMe,
  duty: () => { LS.set('dutyShift', LS.get('dutyShift', 0) + 1); render(true); },
  install: () => { if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return toast('已經裝好了'); if (bip) { bip.prompt(); bip = null; return; } const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); modal('安裝到桌面', ios ? '<ol class="num"><li>用 Safari 打開這個網站。</li><li>按下方中間的「分享」。</li><li>往下滑，選「加入主畫面」。</li></ol>' : '<ol class="num"><li>用 Chrome 打開這個網站（從 LINE 打開的話，先選「用瀏覽器開啟」）。</li><li>按右上角的三個點。</li><li>選「加到主畫面」或「安裝應用程式」。</li></ol>'); },
  shareApp: () => share('華川大作戰：1/21–1/25 韓國五天的行程、韓語、記帳都在這裡', base()),
  day: v => { const o = +v === (+arg || today()?.d || 1) ? '9' : v; history.replaceState(null, '', '#/plan/' + o); arg = o; render(true); },
  done: v => tog('done', v),
  read: (v, b) => { const s = D.spots.find(x => x.id === v); speak(s.name + '。' + s.intro + s.story, 'zh', b, 1); },
  say: (v, b) => speak(PH[v][0], 'ko', b), sayko: (v, b) => speak(v, 'ko', b), show: v => { const p = PH[v]; showCard(p[0], p[3], p[2], +v); }, bigko: (v, b) => showCard(v, b.dataset.z),
  fav: v => { v = +v; const f = LS.get('fav', []); LS.set('fav', f.includes(v) ? f.filter(x => x !== v) : [...f, v]); closeModal(); render(true); toast(f.includes(v) ? '已移除' : '已加到最愛'); },
  koc: v => { koC = +v; koQ = ''; render(true); document.querySelector('.chip.on')?.scrollIntoView({ inline: 'center', block: 'nearest' }); },
  own: () => { const v = +$('#own').value; if (!(v > .01 && v < .06)) return toast('匯率大約是 0.025 左右，再檢查一下'); LS.set('rate', { ...LS.get('rate', {}), own: v }); render(true); toast('已套用'); }, ownx: () => { const r = LS.get('rate', {}) || {}; delete r.own; LS.set('rate', r); render(true); },
  led: v => { ledT = v; LS.set('ledT', v); render(); }, addPub: () => expForm(0), addOwn: () => expForm(1), edPub: v => expForm(0, Sync.exps().find(x => x.id === v)), edOwn: v => expForm(1, LS.get('mine', []).find(x => x.id === v)),
  eW: (v, b) => { const i = ed.who.indexOf(v); i < 0 ? ed.who.push(v) : ed.who.splice(i, 1); b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', i < 0); },
  eS: () => { const item = $('#eI').value.trim(), amt = +$('#eA').value; if (!item) return toast('寫一下買了什麼'); if (!(amt > 0)) return toast('金額要大於 0'); if (!ed.own && !ed.who.length) return toast('至少選一個人分攤'); const cr = $('#eC').value, x = { id: ed.id, item, amt, cur: cr, rate: cr === 'KRW' ? (ed.isNew || ed.cur !== 'KRW' ? rate() : ed.rate || rate()) : 1, day: +$('#eD').value, t: ed.t || Date.now(), by: ed.by || M[me()]?.name || '' }; if (ed.own) LS.set('mine', [...LS.get('mine', []).filter(e => e.id !== x.id), x]); else { x.payer = $('#eP').value; x.who = D.crew.map(c => c.id).filter(i => ed.who.includes(i)); Sync.saveExp(x); } closeModal(); render(true); toast('記好了'); },
  eX: (v, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '再按一次刪除'; b.classList.replace('w', 'red'); return; } if (ed.own) LS.set('mine', LS.get('mine', []).filter(e => e.id !== ed.id)); else Sync.delExp(ed.id); closeModal(); render(true); toast('已刪除'); },
  settleShare: () => { const l = Sync.exps(), S = settle(l, Sync.get('fund')); share(`【華川大作戰 結算】\n${S.txt}\n總花費 NT$${fmt(S.total)}\n${S.fam.map(f => `${f.name}：該分攤 ${fmt(f.share)}，已付 ${fmt(f.paid)}`).join('\n')}\n\n明細\n${[...l].sort((a, b) => a.day - b.day || a.t - b.t).map(x => `${x.day ? 'D' + x.day : '行前'} ${x.item} ${x.cur === 'KRW' ? '₩' : 'NT$'}${fmt(x.amt)}（${x.payer === 'fund' ? '公積金' : M[x.payer]?.name + '付'}，${x.who.length} 人分）`).join('\n')}`); },
  join: () => { if (!me()) { LS.set('pend', $('#code').value.trim()); return pickMe(); } Sync.join($('#code').value); }, leave: () => { if (!navigator.onLine) return toast('有網路的時候再離開，帳才不會漏傳'); Sync.leave(); toast('已離開。輸入同一組通行碼就能回來'); },
  wipeAsk: () => modal('清空重來', `<div class="warn">公帳、點名、漁獲、集合時間會全部清掉${Sync.st === 'on' ? '，同一組的每支手機都會清空' : ''}，救不回來。</div><label class="f">確定的話，輸入「清空」兩個字<input type="text" id="wz" autocomplete="off"></label><div class="btns"><button class="btn red" data-a="wipe">全部清空</button><button class="btn w" data-a="close">不要</button></div>`),
  wipe: () => { if ($('#wz').value.trim() !== '清空') return toast('要先輸入「清空」'); Sync.wipe(); closeModal(); render(true); toast('已清空，重新開始'); },
  invite: () => share('加入華川大作戰的同步，公帳、點名、集合時間會一起更新', base() + '#/join/' + encodeURIComponent(LS.get('code', ''))),
  gear: (v, b) => { const g = LS.get('gear', D.gear.map(x => x[2])); g[v] = Math.max(0, Math.min(20, g[v] + +b.dataset.n)); LS.set('gear', g); render(true); },
  shop: v => { const l = LS.get('shop', []); const x = l.find(e => e.id === v); x.ok = !x.ok; LS.set('shop', l); render(true); }, shopDel: v => { LS.set('shop', LS.get('shop', []).filter(e => e.id !== v)); render(true); }, shopAdd: () => { const t = $('#shopT').value.trim(); if (!t) return toast('先寫要買什麼'); LS.set('shop', [{ id: uid(), t }, ...LS.get('shop', [])]); render(true); },
  taxi: v => { const h = D.hotels.find(x => x.id === v); modal('給計程車司機看', `<p style="text-align:center" lang="ko">이 호텔로 가 주세요</p><div class="show-ko" lang="ko" style="padding:2px 0">${h.ko}</div><p style="text-align:center;font-size:20px" lang="ko">${h.addr}</p><p class="sub" style="text-align:center">請載我們到這間飯店：${h.name}</p><div class="btns" style="justify-content:center"><button class="btn red" data-a="sayko" data-v="이 호텔로 가 주세요. ${h.ko}">唸出來</button></div>`); },
  packw: v => { packW = v; render(true); }, pack: v => { const w = packW || me() || 'xuanyu', a = LS.get('pack', {}); a[w] = a[w] || {}; a[w][v] = !a[w][v]; LS.set('pack', a); render(true); }, packx: (v, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '再按一次就清空'; return; } const w = packW || me() || 'xuanyu', a = LS.get('pack', {}); a[w] = {}; LS.set('pack', a); render(true); },
  roll: v => { const m = Sync.get('roll').m || {}; Sync.put('roll', { m: { [v]: !m[v] } }); try { navigator.vibrate?.(30); } catch { } render(true); if (D.crew.every(c => (Sync.get('roll').m || {})[c.id])) toast('全員到齊，出發！'); }, rollx: () => { Sync.put('roll', { m: Object.fromEntries(D.crew.map(c => [c.id, false])) }); render(true); }, rollAll: () => { Sync.put('roll', { m: Object.fromEntries(D.crew.map(c => [c.id, true])) }); render(true); toast('全員到齊，出發！'); },
  fish: (v, b) => { const n = Sync.get('fish').n || {}; Sync.put('fish', { n: { [v]: Math.max(0, (n[v] || 0) + +b.dataset.n) } }); render(true); },
  mis: v => { const w = me() || 'xuanyu', a = LS.get('mis', {}); a[w] = a[w] || {}; a[w][v] = !a[w][v]; LS.set('mis', a); render(true); if (a[w][v]) toast('任務達成！'); }, shot: v => tog('shot2', v), shotm: v => { shotM = v; render(true); },
  wxNow: async () => { toast(await pullWx(true) ? '溫度已更新' : '抓不到，等有網路再試'); },
  cpLy: () => copy(lyText(), '歌詞已複製'),
  lost: () => { const c = LS.get('sos', {}), w = M[me()]; modal('走失卡', `<div class="show-ko" lang="ko" style="font-size:clamp(26px,8vw,38px);padding:2px 0">저는 대만에서 왔어요.<br>길을 잃었어요.<br>전화해 주세요!</div><p style="text-align:center">我從台灣來，我走失了，請幫我打電話。</p>${w ? `<div style="display:flex;align-items:center;justify-content:center;gap:12px"><img src="${face(w.id)}" alt="" width="74" style="border:3px solid var(--ink);border-radius:15px"><span style="font-size:28px">${w.name}</span></div>` : ''}${[['p1', '軒宇家'], ['p2', '老吳家'], ['lead', '領隊']].filter(x => c[x[0]]).map(x => `<a class="btn red full" style="font-size:24px" href="tel:${esc(c[x[0]].replace(/[^\d+]/g, ''))}">${x[1]} ${esc(c[x[0]])}</a>`).join('') || '<div class="warn">還沒填電話。關掉這張，先在「我們自己的電話」填好。</div>'}<p class="sub">不要亂跑，留在原地，找穿制服的人或店員。</p>`); }
};
document.addEventListener('click', e => { if (e.target.id === 'modal') return closeModal(); const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) A[b.dataset.a](b.dataset.v, b); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); if (e.key === 'Enter' && e.target.id === 'shopT') A.shopAdd(); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'krw') $('#twd').value = t.value ? Math.round(t.value * rate()) : ''; if (t.id === 'twd') $('#krw').value = t.value ? Math.round(t.value / rate()) : '';
  if (t.id === 'koq') { koQ = t.value; const p = t.selectionStart; render(true); const q = $('#koq'); q.focus(); try { q.setSelectionRange(p, p); } catch { } }
});
document.addEventListener('change', e => {
  const t = e.target, c = t.dataset?.c; if (!c) return;
  if (c === 'sched') Sync.put('sched', { ['d' + t.dataset.d]: { [t.dataset.k]: t.value } });
  if (c === 'hotel1') { Sync.put('hotel1', { name: t.value }); toast(t.value ? '首頁會顯示這一間' : '已清除'); }
  if (c === 'fund') { Sync.put('fund', { [t.dataset.k]: t.dataset.k === 'hold' ? t.value : +t.value || 0 }); t.blur(); render(true); }
  if (c === 'sos') { LS.set('sos', { ...LS.get('sos', {}), [t.dataset.k]: t.value.trim() }); t.blur(); render(true); }
});
$('#back').onclick = () => { if (history.length > 1 && document.referrer !== 'x') history.back(); else location.hash = '#/home'; };
$('#me').onclick = pickMe; addEventListener('hashchange', () => { closeModal(); render(); });
addEventListener('online', () => { pullWx(); pullRate(); const c = LS.get('code', ''); if (c && Sync.st === 'err') Sync.join(c); });
setInterval(() => { if (!document.hidden) pullWx(); }, 300e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); pullWx(); pullRate(); } });

/* ---------- 背景音樂：打開就播，手機擋自動播放時，第一次點畫面才開始；抓不到歌也不影響其他功能 ---------- */
const Mu = (() => {
  const au = new Audio(); au.loop = true; au.preload = 'auto'; let ready = false, talk = false, line = -1, held = 0;
  const on = () => LS.get('bgm', 1) !== 0;
  const go = () => { if (ready && on() && !talk && !document.hidden && au.paused) au.play().then(draw).catch(() => { }); };
  const load = () => { if (ready || load.b) return; load.b = 1; fetch(D.song.file).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { au.src = URL.createObjectURL(b.type.startsWith('audio') ? b : new Blob([b], { type: 'audio/mp4' })); ready = true; go(); }).catch(() => { load.b = 0; }); };
  const draw = () => {
    const b = $('#bgm'), o = on(); b.classList.toggle('off', !o); b.setAttribute('aria-pressed', o); b.setAttribute('aria-label', o ? '關掉背景音樂' : '打開背景音樂');
    const p = $('#sPlay'); if (p) p.textContent = au.paused ? '播放' : '暫停';
  };
  const mark = force => {
    if (cur !== 'song') return; const bar = $('#sBar'); if (!bar) return; const t = au.currentTime, d = au.duration || 1; bar.style.width = t / d * 100 + '%';
    let k = -1; for (const [s, i] of D.song.cue) { if (s > t) break; k = i; } if (k === line && !force) return; line = k;
    document.querySelectorAll('.ly .now').forEach(x => x.classList.remove('now')); const el = document.querySelector(`.ly [data-i="${k}"]`); if (!el) return; el.classList.add('now');
    if (!au.paused && Date.now() - held > 5000) { const r = el.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight * .7) { const s = scroller(); s.scrollTo({ top: s.scrollTop + r.top - innerHeight * .38, behavior: 'smooth' }); } }
  };
  const set = v => { LS.set('bgm', v ? 1 : 0); if (v) { load(); go(); } else au.pause(); draw(); };
  ['touchmove', 'wheel'].forEach(e => addEventListener(e, () => { held = Date.now(); }, { passive: true }));
  ['click', 'touchend', 'keydown'].forEach(e => document.addEventListener(e, ev => { if (ev.target.closest?.('#bgm,#sPlay')) return; if (on()) { load(); go(); } }, true));
  setInterval(() => { if (cur === 'song' && !au.paused) mark(); }, 80); au.onpause = au.onplay = draw;
  document.addEventListener('visibilitychange', () => { document.hidden ? au.pause() : go(); });
  addEventListener('pagehide', () => au.pause());
  /* 韓語發音、景點朗讀時音樂先停，唸完再接著播 */
  setInterval(() => { let s = !clip.paused && !clip.ended; try { s = s || speechSynthesis.speaking || speechSynthesis.pending; } catch { } if (s && !talk) { talk = true; au.pause(); } else if (!s && talk) { talk = false; go(); } }, 400);
  return { load, draw, mark, set, duck: () => { talk = true; au.pause(); }, flip: () => set(!on()), play: () => set(au.paused), seek: k => { const c = D.song.cue.find(x => x[1] === +k); if (!c || !ready) return; au.currentTime = c[0]; held = 0; set(1); mark(true); } };
})();

/* ---------- 啟動 ---------- */
$('#ver').textContent = D.ver;
$('#menu').innerHTML = ORDER.map(k => `<a href="#/${k}" data-k="${k}"><img src="${ICON[k]}" alt="">${SHORT[k]}</a>`).join('');
$('#tabs').innerHTML = [['home', '今天'], ['plan', '行程'], ['guide', '導覽'], ['ko', '韓語'], ['all', '全部']].map(([k, n]) => `<a href="#/${k}" data-k="${k}"><img src="${ICON[k]}" alt="">${n}</a>`).join('');
$('#bgm').onclick = Mu.flip; Mu.draw();
drawMe(); render(); setInterval(tick, 1000); if (LS.get('bgm', 1) !== 0) Mu.load();
loadK(); pullWx(); pullRate();
if (LS.get('code', '') && Sync.st === 'off') Sync.join(LS.get('code', ''));
if (!me() && !LS.get('hi', 0)) { LS.set('hi', 1); if (!location.hash.startsWith('#/join')) pickMe(); }
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
window.HC = { settle, Sync, lyText };
})();
