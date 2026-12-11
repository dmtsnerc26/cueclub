// CueClub service worker: lets the app open without internet.
const V='cueclub-v11';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png',
 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.hostname.endsWith('supabase.co'))return;           // database calls always go to the network
  if(r.mode==='navigate'){                                 // the app page: newest version if online, saved copy if not
    e.respondWith(
      Promise.race([fetch(r),new Promise((_,no)=>setTimeout(no,5000))])
        .then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put('index.html',cp));return res})
        .catch(()=>caches.match('index.html').then(m=>m||fetch(r))));
    return;
  }
  if(u.origin===location.origin||['fonts.googleapis.com','fonts.gstatic.com','cdn.jsdelivr.net'].includes(u.hostname)){
    e.respondWith(caches.open(V).then(c=>c.match(r).then(hit=>{
      const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>hit);
      return hit||net;
    })));
  }
});
