const CACHE='tasahel-shell-v6';
const SHELL=['/','/index.html','/manifest.json','/icon.svg','/logo.jpg','/satellite-monitoring.js','/university-admissions.js'];
// A missing optional asset must not prevent the app shell from installing.
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL).catch(()=>{})));self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))));self.clients.claim()});
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/'))return;
  event.respondWith(fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy))}return response}).catch(()=>caches.match(event.request).then(cached=>cached||caches.match('/'))));
});
self.addEventListener('push',event=>{let data={};try{data=event.data?.json()||{}}catch(_){data={body:event.data?.text()||''}}event.waitUntil(self.registration.showNotification(data.title||'Tasahel Pro Max',{body:data.body||'لديك إشعار جديد',icon:'/logo.jpg',badge:'/logo.jpg',data:{url:data.url||'/'},tag:'tasahel-'+Date.now()}))});
self.addEventListener('notificationclick',event=>{event.notification.close();const target=event.notification.data?.url||'/';event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{for(const client of list){if('focus' in client)return client.navigate(target).then(c=>c&&c.focus())}return clients.openWindow(target)}))});
