// Portée restreinte à Miam, y compris sur un domaine Pages partagé.
const prefix='miam:'+self.registration.scope+':'
const cacheId=prefix+'v22'
const files=['./','index.html','manifest.webmanifest','style.css','ciqual.js','aliments.js','nutrition.js','ecole.js','app.js','realisations.js','import.js','catalogue.js','espace.js','decouverte.js','noxecho.js','config.js','images/miam-192.png','images/miam-512.png','images/plats-1.webp','images/plats-2.webp','monde.js',...Array.from({length:13},(_,i)=>'images/aliments-'+i+'.webp'),...Array.from({length:7},(_,i)=>'images/world-'+i+'.webp')]
const urls=files.map(f=>new URL(f,self.registration.scope).href)
self.addEventListener('install',event=>event.waitUntil(
 caches.open(cacheId).then(c=>c.addAll(urls.map(url=>new Request(url,{cache:'reload'}))))
))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==cacheId)await caches.delete(id)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 url.search=''
 if(!urls.includes(url.href))return
 event.respondWith(caches.open(cacheId).then(async c=>(await c.match(url.href))||fetch(req)))
})
