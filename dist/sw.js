const cacheId = 'cet4-sprint-v5';
const assets = ['./','index.html','style.css?v=5','manifest.webmanifest','icon-192.png','icon-512.png',
  ...['bank','legacy-details','extra-vocab','extra-writing','extra-listening','extra-reading','extra-matching','reading-focus','questions','import','coach','exam-format','exam-catalog','exam-study-notes','exam','app'].map(name=>name+'.js?v=5'),
  'vendor/pdf.min.mjs','vendor/pdf.worker.min.mjs',
  ...Array.from({length:5},(_,i)=>`audio/l${i}.mp3`),
  ...Array.from({length:60},(_,i)=>`audio/v${i}.mp3`),
  ...Array.from({length:20},(_,i)=>`audio/lx${String(i+1).padStart(2,'0')}.mp3`)];
self.addEventListener('install', event=>{
  event.waitUntil(caches.open(cacheId).then(cache=>cache.addAll(assets.map(file=>new Request(file,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('cet4-sprint-')&&key!==cacheId).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin) return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheId);
    const stored=await cache.match(event.request) || (event.request.mode==='navigate' ? await cache.match('index.html') : null);
    if(!stored) return fetch(event.request);
    const range=event.request.headers.get('Range');
    if(!range) return stored;
    const match=/^bytes=(\d*)-(\d*)$/.exec(range);
    const data=await stored.arrayBuffer();
    const size=data.byteLength;
    const start=match?.[1] ? Number(match[1]) : Math.max(0,size-Number(match?.[2]));
    const end=match?.[1] && match[2] ? Math.min(size-1,Number(match[2])) : size-1;
    if(!match || !match[1]&&!match[2] || start>end || start>=size) return new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}});
    return new Response(data.slice(start,end+1),{status:206,headers:{
      'Content-Type':stored.headers.get('Content-Type')||'audio/mpeg',
      'Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':String(end-start+1)
    }});
  })());
});
