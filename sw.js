// ŞAMPİYON: oyunu internetsiz açan dosya. index.html ile aynı yere yüklenir, değiştirmen gerekmez.
// İnternet varsa her zaman sitedeki son hali açılır; internet yoksa cihazda saklanan son hali.
const CACHE='sampiyon-v1',HOME='./';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.add(new Request(HOME,{cache:'no-cache'}))));});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||r.mode!=='navigate')return;
  const key=r.url.split(/[?#]/)[0],saved=async()=>{const c=await caches.open(CACHE);return await c.match(key)||await c.match(HOME);};
  const net=fetch(key,{cache:'no-cache',redirect:'manual'}).then(async res=>{if(res.ok&&!res.redirected){const c=await caches.open(CACHE);await c.put(key,res.clone());if(/\/index\.html$/.test(key))await c.put(HOME,res.clone());}return res;});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const slow=new Promise(ok=>setTimeout(ok,6000)).then(saved); // bağlantı çok yavaşsa bekletme
    try{const res=await Promise.race([net,slow.then(s=>s||net)]);return res.status>=500?await saved()||res:res;}
    catch(x){return await saved()||new Response('<meta charset="utf-8"><body style="font-family:sans-serif;padding:24px">İnternet yok ve oyun bu cihaza henüz kaydedilmemiş. Bir kez internetle aç.',{headers:{'Content-Type':'text/html; charset=utf-8'}});}
  })());
});
