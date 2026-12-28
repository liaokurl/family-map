/* 離線快取：文字內容先抓最新，沒網路才用存好的；圖片字型直接用存好的 */
const V='hwacheon-b392adb9a5';
const FILES=["app.js", "audio/ko.json", "audio/song-v2.m4a", "data.js", "fonts/huninn-a.woff2", "fonts/jua.woff2", "img/cover.webp", "img/crew/laowu.webp", "img/crew/miqing.webp", "img/crew/peiyi.webp", "img/crew/qiao-blue.webp", "img/crew/qing-purple.webp", "img/crew/wudibao.webp", "img/crew/xianmie.webp", "img/crew/xuanyu.webp", "img/food/breakfast.svg", "img/food/cvs.svg", "img/food/dakgalbi.svg", "img/food/dakhanmari.svg", "img/food/galbi.svg", "img/food/gamjatang.svg", "img/food/jogae.svg", "img/food/street.svg", "img/food/trout.svg", "img/ic_camera.svg", "img/ic_food.svg", "img/ic_grid.webp", "img/ic_guide.svg", "img/ic_home.webp", "img/ic_hotel.svg", "img/ic_ice.webp", "img/ic_know.svg", "img/ic_ko.webp", "img/ic_ledger.svg", "img/ic_map.webp", "img/ic_mission.webp", "img/ic_money.svg", "img/ic_pack.webp", "img/ic_plan.webp", "img/ic_plane.webp", "img/ic_roll.webp", "img/ic_shop.svg", "img/ic_ski.webp", "img/ic_song.svg", "img/ic_sos.webp", "img/ic_weather.webp", "img/icon-180.png", "img/icon-192.png", "img/icon-512.png", "img/logo.webp", "img/og.jpg", "img/spot/beauty.svg", "img/spot/brick.svg", "img/spot/castle.webp", "img/spot/icefish.webp", "img/spot/marina.svg", "img/spot/mart.svg", "img/spot/myeongdong.svg", "img/spot/painters.svg", "img/spot/plane.webp", "img/spot/sauna.webp", "img/spot/sculpt.svg", "img/spot/ski.webp", "img/spot/sled.svg", "img/spot/strawberry.webp", "img/spot/tower.svg", "img/spot/waterfall.svg", "index.html", "manifest.webmanifest", "style.css", "vendor/firebase.js"];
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
