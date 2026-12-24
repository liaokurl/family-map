/* 離線快取：文字內容先抓最新，沒網路才用存好的；圖片字型直接用存好的 */
const V='hwacheon-dd0a70e63d';
const FILES=["app.js", "data.js", "fonts/huninn-a.woff2", "fonts/jua.woff2", "img/cover.webp", "img/crew/laowu.svg", "img/crew/meimei.svg", "img/crew/miqing.svg", "img/crew/peiyi.svg", "img/crew/qiaoqing.svg", "img/crew/wudibao.svg", "img/crew/xianmie.svg", "img/crew/xuanyu.svg", "img/food/breakfast.svg", "img/food/cvs.svg", "img/food/dakgalbi.svg", "img/food/dakhanmari.svg", "img/food/galbi.svg", "img/food/gamjatang.svg", "img/food/jogae.svg", "img/food/street.svg", "img/food/trout.svg", "img/ic_camera.svg", "img/ic_cases.png", "img/ic_ems.png", "img/ic_fish.svg", "img/ic_food.svg", "img/ic_grid.svg", "img/ic_guide.svg", "img/ic_home.svg", "img/ic_hotel.svg", "img/ic_know.svg", "img/ic_ledger.svg", "img/ic_map.svg", "img/ic_money.svg", "img/ic_pack.svg", "img/ic_plane.svg", "img/ic_roll.svg", "img/ic_roster.png", "img/ic_shop.svg", "img/ic_sign.png", "img/ic_ski.svg", "img/ic_song.svg", "img/ic_stamp.svg", "img/ic_today.png", "img/ic_weather.svg", "img/icon-180.png", "img/icon-192.png", "img/icon-512.png", "img/logo.webp", "img/og.jpg", "img/spot/beauty.svg", "img/spot/brick.svg", "img/spot/castle.svg", "img/spot/icefish.svg", "img/spot/marina.svg", "img/spot/mart.svg", "img/spot/myeongdong.svg", "img/spot/painters.svg", "img/spot/plane.svg", "img/spot/sauna.svg", "img/spot/sculpt.svg", "img/spot/ski.svg", "img/spot/sled.svg", "img/spot/strawberry.svg", "img/spot/tower.svg", "img/spot/waterfall.svg", "index.html", "manifest.webmanifest", "style.css", "vendor/firebase.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(['./',...FILES].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hwacheon-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* 同網域的其他網站可能清掉快取，打開時缺什麼就補什麼 */
const refill=async()=>{try{const c=await caches.open(V),h=new Set((await c.keys()).map(k=>k.url));await Promise.all(FILES.map(f=>new URL(f,self.registration.scope).href).filter(u=>!h.has(u)).map(u=>c.add(u).catch(()=>{})));if(!await c.match('./'))await c.add('./');}catch(_){}};
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  const fresh=r.mode==='navigate'||/\.(html|js|css|webmanifest)$/.test(u.pathname)&&!/vendor\//.test(u.pathname);
  const key=r.mode==='navigate'?'./':r;
  const hit=()=>caches.match(key,{ignoreSearch:true});
  if(r.mode==='navigate')e.waitUntil(refill());
  if(!fresh){e.respondWith(hit().then(x=>x||fetch(r)));return;}
  e.respondWith(new Promise(ok=>{
    const t=setTimeout(()=>hit().then(x=>x&&ok(x)),3500);
    fetch(r,{cache:'no-cache'}).then(x=>{clearTimeout(t);if(x.ok){const c=x.clone();caches.open(V).then(b=>b.put(key,c));ok(x);}else hit().then(y=>ok(y||x));}).catch(()=>{clearTimeout(t);hit().then(x=>ok(x||Response.error()));});
  }));
});
