(()=> {
'use strict';
const FAV='tasahel_favorites_v1', CMP='tasahel_compare_v1';
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]')}catch{return []}};
let favorites=new Set(read(FAV).map(String)), compare=new Set(read(CMP).map(String)), onlyFav=false, sortMode='default';
const save=()=>{try{localStorage.setItem(FAV,JSON.stringify([...favorites]));localStorage.setItem(CMP,JSON.stringify([...compare]))}catch{}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const idOf=c=>{const m=(c.innerHTML||'').match(/addToCart\((\d+)\)/);return m?.[1]||null};
const priceOf=c=>{const s=c.querySelector('.price')?.textContent||'';return Number(s.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d.]/g,''))||0};
function setup(){
 const filters=document.querySelector('.filters'), root=document.getElementById('products');
 if(!filters||!root)return;
 if(!document.getElementById('smartShopTools')){
  const bar=document.createElement('div');bar.id='smartShopTools';bar.style.cssText='display:flex;gap:9px;flex-wrap:wrap;align-items:center;margin:-8px 0 18px';
  bar.innerHTML='<button type="button" class="soft" id="favFilter">♡ المفضلة (0)</button><label class="muted" style="display:flex;gap:7px;align-items:center">ترتيب المنتجات <select class="field" id="smartSort" style="width:auto;min-width:145px"><option value="default">الترتيب الافتراضي</option><option value="low">السعر: الأقل أولاً</option><option value="high">السعر: الأعلى أولاً</option><option value="name">الاسم: أ-ي</option></select></label><span class="muted" id="compareCount">المقارنة: 0/3</span><button type="button" class="primary" id="showCompare" disabled>قارن المنتجات</button>';
  filters.insertAdjacentElement('afterend',bar);
  const result=document.createElement('div');result.id='smartCompareResult';result.style.cssText='display:none;background:#fff;border:1px solid #e4ebe5;border-radius:14px;padding:14px;margin:12px 0 20px;overflow:auto';bar.insertAdjacentElement('afterend',result);
  document.getElementById('favFilter').onclick=()=>{onlyFav=!onlyFav;refresh()};
  document.getElementById('smartSort').onchange=e=>{sortMode=e.target.value;refresh()};
  document.getElementById('showCompare').onclick=showCompare;
 }
 root.querySelectorAll('.card').forEach(card=>{
  const id=idOf(card);if(!id||card.querySelector('.smart-actions'))return;
  const actions=document.createElement('div');actions.className='smart-actions';actions.style.cssText='display:flex;gap:7px;margin-top:9px';
  actions.innerHTML='<button type="button" class="soft" data-action="fav" data-id="'+id+'" style="flex:1;padding:9px 5px"></button><button type="button" class="soft" data-action="compare" data-id="'+id+'" style="flex:1;padding:9px 5px"></button><button type="button" class="soft" data-action="quick" data-id="'+id+'" style="flex:1;padding:9px 5px">عرض سريع</button><button type="button" class="soft" data-action="share" data-id="'+id+'" style="flex:1;padding:9px 5px">مشاركة</button>';
  card.querySelector('.info')?.append(actions);
 });
 refresh();
}
function refresh(){
 const root=document.getElementById('products');if(!root)return;
 const cards=[...root.querySelectorAll('.card')];
 cards.forEach(c=>{const id=idOf(c);c.style.display=(!onlyFav||favorites.has(id))?'':'none';});
 const visible=cards.filter(c=>c.style.display!=='none');
 visible.sort((a,b)=>sortMode==='low'?priceOf(a)-priceOf(b):sortMode==='high'?priceOf(b)-priceOf(a):sortMode==='name'?(a.querySelector('h3')?.textContent||'').localeCompare(b.querySelector('h3')?.textContent||'','ar'):0);
 cards.forEach(c=>c.style.order=String(visible.indexOf(c)<0?9999:visible.indexOf(c)));
 const fav=document.getElementById('favFilter');if(fav)fav.textContent=(onlyFav?'عرض كل المنتجات':'♡ المفضلة')+' ('+favorites.size+')';
 const count=document.getElementById('compareCount');if(count)count.textContent='المقارنة: '+compare.size+'/3';
 const btn=document.getElementById('showCompare');if(btn)btn.disabled=compare.size<2;
 root.querySelectorAll('[data-action="fav"]').forEach(b=>b.textContent=favorites.has(b.dataset.id)?'♥ محفوظ':'♡ المفضلة');
 root.querySelectorAll('[data-action="compare"]').forEach(b=>b.textContent=compare.has(b.dataset.id)?'✓ للمقارنة':'+ مقارنة');
}
function showCompare(){
 const root=document.getElementById('products'), box=document.getElementById('smartCompareResult');if(!root||!box)return;
 const selected=[...compare].map(id=>[...root.querySelectorAll('.card')].find(c=>idOf(c)===id)).filter(Boolean);
 box.style.display='block';
 box.innerHTML='<div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>مقارنة المنتجات</b><button type="button" class="soft" id="clearCompare">مسح المقارنة</button></div><div style="overflow:auto"><table style="width:100%;border-collapse:collapse;margin-top:10px;text-align:right"><thead><tr><th style="padding:9px">البيان</th>'+selected.map(c=>'<th style="padding:9px">'+esc(c.querySelector('h3')?.textContent||'منتج')+'</th>').join('')+'</tr></thead><tbody><tr><th style="padding:9px">السعر</th>'+selected.map(c=>'<td style="padding:9px">'+esc(c.querySelector('.price')?.textContent||'—')+'</td>').join('')+'</tr><tr><th style="padding:9px">القسم</th>'+selected.map(c=>'<td style="padding:9px">'+esc(c.querySelector('.info .muted')?.textContent||'—')+'</td>').join('')+'</tr></tbody></table></div>';
 document.getElementById('clearCompare').onclick=()=>{compare.clear();save();box.style.display='none';refresh()};
 box.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function findProduct(id){return products.find(p=>String(p.id)===String(id))}
function rememberViewed(id){
 let ids=[];try{ids=JSON.parse(localStorage.getItem('tasahel_recent_v1')||'[]')}catch(_){}
 ids=[String(id),...ids.filter(x=>String(x)!==String(id))].slice(0,8);
 try{localStorage.setItem('tasahel_recent_v1',JSON.stringify(ids))}catch(_){}
 renderRecent();
}
function quickView(id){
 const p=findProduct(id);if(!p)return;
 rememberViewed(id);
 const price=currency()==='USD'?p.price_usd:p.price_sdg;
 const art=p.image_url?'<img src="'+esc(p.image_url)+'" alt="'+esc(p.name)+'" style="width:100%;max-height:260px;object-fit:contain;border-radius:12px">':'<div style="font-size:72px;text-align:center;padding:28px;background:#edf4ef;border-radius:12px">'+esc(p.emoji||'📦')+'</div>';
 openModal('نظرة سريعة على المنتج',art+'<h3>'+esc(p.name)+'</h3><p class="muted">'+esc(p.category||'أخرى')+'</p><div class="price">'+money(price)+'</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="primary" onclick="addToCart('+Number(p.id)+');closeModal()">أضف إلى السلة</button><button class="soft" type="button" data-action="share" data-id="'+esc(p.id)+'">مشاركة المنتج</button></div>');
}
async function shareProduct(id){
 const p=findProduct(id);if(!p)return;
 const url=location.origin+'/#shop';
 const payload={title:p.name,text:'شاهد هذا المنتج في متجر Tasahel Pro Max: '+p.name+' — '+money(currency()==='USD'?p.price_usd:p.price_sdg),url};
 try{if(navigator.share)await navigator.share(payload);else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(payload.text+' '+url);alert('تم نسخ تفاصيل المنتج ورابط المتجر.')}else{prompt('انسخ تفاصيل المنتج:',payload.text+' '+url)}}catch(error){if(error.name!=='AbortError')alert('تعذرت مشاركة المنتج حالياً.')}
}
function renderRecent(){
 const root=document.getElementById('products');if(!root)return;
 let ids=[];try{ids=JSON.parse(localStorage.getItem('tasahel_recent_v1')||'[]')}catch(_){}
 const list=ids.map(findProduct).filter(Boolean);
 let box=document.getElementById('recentlyViewed');
 if(!box){box=document.createElement('section');box.id='recentlyViewed';box.style.cssText='margin:26px 0;padding:16px;background:var(--recent-bg,#fff);border:1px solid var(--line);border-radius:15px';root.insertAdjacentElement('afterend',box)}
 if(!list.length){box.style.display='none';return}
 box.style.display='block';
 box.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><b>🕘 شاهدتها مؤخراً</b><button type="button" class="soft" id="clearRecent">مسح السجل</button></div><div style="display:flex;gap:10px;overflow:auto;padding:12px 0">'+list.map(p=>'<article style="min-width:150px;max-width:180px;border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--recent-card,#fff)">'+(p.image_url?'<img src="'+esc(p.image_url)+'" alt="" style="width:100%;height:80px;object-fit:cover;border-radius:8px">':'<div style="font-size:34px;text-align:center;padding:16px">'+esc(p.emoji||'📦')+'</div>')+'<b style="display:block;margin:7px 0">'+esc(p.name)+'</b><small>'+money(currency()==='USD'?p.price_usd:p.price_sdg)+'</small><button type="button" class="soft" data-action="quick" data-id="'+esc(p.id)+'" style="width:100%;margin-top:8px">عرض المنتج</button></article>').join('')+'</div>';
 document.getElementById('clearRecent').onclick=()=>{localStorage.removeItem('tasahel_recent_v1');renderRecent()};
}
function setTheme(dark){
 document.body.classList.toggle('tasahel-dark',dark);
 try{localStorage.setItem('tasahel_theme',dark?'dark':'light')}catch(_){}
 const btn=document.getElementById('themeToggle');if(btn)btn.textContent=dark?'☀️ الوضع النهاري':'🌙 الوضع الليلي';
}
function addModernTools(){
 if(!document.getElementById('tasahelModernStyle')){
  const style=document.createElement('style');style.id='tasahelModernStyle';style.textContent='body.tasahel-dark{--bg:#101a16;--ink:#edf5ef;--muted:#a6b7ac;--line:#34463b;--white:#18251e;--recent-bg:#18251e;--recent-card:#1d2c24;background:var(--bg);color:var(--ink)}body.tasahel-dark .card,body.tasahel-dark .dialog,body.tasahel-dark .benefits article,body.tasahel-dark .field{background:#1d2c24;color:var(--ink);border-color:var(--line)}body.tasahel-dark .soft{background:#2a4034;color:#e7f2e9}body.tasahel-dark .modal{background:#000b}#tasahelConnection{position:fixed;bottom:12px;left:12px;z-index:30;padding:9px 13px;border-radius:20px;background:#a13b2b;color:white;font-size:12px;display:none;box-shadow:0 3px 12px #0002}#smartShopTools{align-items:center}';document.head.append(style);
 }
 const bar=document.getElementById('smartShopTools');if(bar&&!document.getElementById('themeToggle')){const b=document.createElement('button');b.type='button';b.className='soft';b.id='themeToggle';b.onclick=()=>setTheme(!document.body.classList.contains('tasahel-dark'));bar.append(b)}
 if(!document.getElementById('tasahelConnection')){const n=document.createElement('div');n.id='tasahelConnection';n.textContent='أنت غير متصل بالإنترنت';document.body.append(n)}
 const update=()=>{const n=document.getElementById('tasahelConnection');if(n){n.style.display=navigator.onLine?'none':'block';n.textContent=navigator.onLine?'':'أنت غير متصل بالإنترنت — بعض الخدمات قد لا تعمل'}};window.addEventListener('online',update);window.addEventListener('offline',update);update();
 let dark=false;try{dark=localStorage.getItem('tasahel_theme')==='dark'}catch(_){}setTheme(dark);
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-action]');if(!b)return;
 const id=String(b.dataset.id||'');
 if(b.dataset.action==='fav'){favorites.has(id)?favorites.delete(id):favorites.add(id);save();refresh()}
 else if(b.dataset.action==='compare'){if(compare.has(id))compare.delete(id);else if(compare.size<3)compare.add(id);else{alert('يمكن مقارنة 3 منتجات كحد أقصى.');return}save();refresh()}
 else if(b.dataset.action==='quick'){quickView(id)}
 else if(b.dataset.action==='share'){await shareProduct(id)}
});

const original=window.renderProducts;
if(typeof original==='function')window.renderProducts=function(){const result=original.apply(this,arguments);setup();renderRecent();return result};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{setup();addModernTools();renderRecent()});else{setup();addModernTools();renderRecent()}
})();
// Keep the existing favorites/comparison tools and reflect notification permission in the UI.
window.addEventListener('load',()=>{const notify=document.getElementById('notifyBtn');if(notify&&'Notification' in window&&Notification.permission==='granted')notify.textContent='التنبيهات مفعّلة';});


// Passenger travel and cargo rates directory. Live provider prices are never fabricated.
(()=> {
 'use strict';
 function addTransportHub(){
  if(document.getElementById('transportHub'))return;
  const anchor=document.getElementById('marketInfo')||document.querySelector('.market-panel')||document.querySelector('main');
  if(!anchor)return;
  const section=document.createElement('section');
  section.id='transportHub';
  section.className='market-panel';
  section.innerHTML=
   '<div class="market-card" style="border-color:#e5d6f5">'+
   '<div class="market-top"><div><h2 style="margin:0 0 7px">✈️ أسعار الطيران والبواخر والشحن</h2><p class="muted" style="line-height:1.8;margin:0">خدمات الركاب وشحن البضائع داخل السودان وإلى الوجهات العالمية</p></div><span class="promo-tag">السودان والعالم</span></div>'+
   '<div class="tabs" role="tablist" aria-label="نوع الخدمة"><button type="button" class="primary" id="transportPassengerTab">🎫 تذاكر الركاب</button><button type="button" class="soft" id="transportCargoTab">📦 شحن البضائع</button></div>'+
   '<div id="transportPassenger">'+
    '<div class="form">'+
     '<label>وسيلة السفر<select class="field" id="passengerMode"><option value="air">✈️ طيران</option><option value="sea">🚢 باخرة / عبّارة</option></select></label>'+
     '<label>نوع الرحلة<select class="field" id="passengerTrip"><option value="oneway">ذهاب فقط</option><option value="round">ذهاب وعودة</option></select></label>'+
     '<label>من (مدينة / مطار / ميناء)<input class="field" id="passengerFrom" maxlength="100" placeholder="مثال: بورتسودان أو الخرطوم" required></label>'+
     '<label>إلى (مدينة / مطار / ميناء)<input class="field" id="passengerTo" maxlength="100" placeholder="مثال: جدة أو القاهرة" required></label>'+
     '<label>تاريخ المغادرة<input class="field" id="passengerDate" type="date" required></label>'+
     '<label id="passengerReturnWrap">تاريخ العودة<input class="field" id="passengerReturn" type="date"></label>'+
     '<label>عدد المسافرين<input class="field" id="passengerCount" type="number" min="1" max="9" value="1" required></label>'+
     '<div class="full" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="primary" id="passengerSearch">ابحث عن أسعار التذاكر</button><button type="button" class="soft" id="passengerRequest">اطلب عرض سعر من الإدارة</button></div>'+
    '</div>'+
    '<div class="notice" id="passengerHint">للطيران سنفتح محرك بحث خارجي لمقارنة الأسعار. أسعار البواخر والعبّارات تُطلب من الإدارة حسب الخط وتوفر الرحلات؛ لن نعرض سعراً غير مؤكد.</div>'+
   '</div>'+
   '<div id="transportCargo" style="display:none">'+
    '<div class="form">'+
     '<label>نوع الشحن<select class="field" id="cargoMode"><option value="air">✈️ شحن جوي</option><option value="sea">🚢 شحن بحري / حاويات</option></select></label>'+
     '<label>نوع الشحنة<select class="field" id="cargoType"><option>طرود / كراتين</option><option>بضائع تجارية</option><option>حاوية كاملة</option><option>شحن جزئي LCL</option><option>معدات وأجهزة</option><option>أخرى</option></select></label>'+
     '<label>من (مدينة / مطار / ميناء)<input class="field" id="cargoFrom" maxlength="100" placeholder="بلد ومدينة الإرسال" required></label>'+
     '<label>إلى (مدينة / مطار / ميناء)<input class="field" id="cargoTo" maxlength="100" placeholder="بلد ومدينة الوصول" required></label>'+
     '<label>الوزن بالكيلوغرام<input class="field" id="cargoWeight" type="number" min="0.1" step="0.1" required placeholder="مثال: 25"></label>'+
     '<label>الأبعاد (اختياري)<input class="field" id="cargoDimensions" maxlength="100" placeholder="الطول × العرض × الارتفاع بالسنتيمتر"></label>'+
     '<label>اسم البضاعة ومحتواها<input class="field" id="cargoGoods" maxlength="180" required placeholder="وصف مختصر للشحنة"></label>'+
     '<label>رقم الهاتف / واتساب<input class="field" id="cargoPhone" maxlength="40" required placeholder="رقم للتواصل"></label>'+
     '<div class="full" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="primary" id="cargoRequest">اطلب تسعيرة الشحن</button><a class="soft" href="https://ship.freightos.com/" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;padding:12px 15px;border-radius:12px;text-decoration:none;font-weight:700">قارن أسعار الشحن العالمية</a></div>'+
    '</div>'+
    '<div class="notice">تعتمد تكلفة الشحن على المسار والوزن الحجمي ونوع البضاعة والرسوم والتخليص. رابط Freightos يتيح مقارنة عروض الشحن الجوي والبحري المتاحة ضمن شبكته؛ لا يعني ذلك أن كل خطوط السودان متوفرة.</div>'+
   '</div>'+
   '<p class="market-note">تنبيه: أسعار الطيران والشحن تتغير حسب التاريخ والسعة والوجهة. أي طلب يُرسل للإدارة هو طلب تسعير وليس حجزاً مؤكداً أو سعراً نهائياً. لا تدخل بيانات بطاقات أو كلمات مرور.</p>'+
   '</div>';
  anchor.insertAdjacentElement('afterend',section);
  const $=id=>document.getElementById(id);
  const mail=(subject,body)=>'mailto:Tasahelpromax@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  const value=id=>String($(id)?.value||'').trim();
  $('transportPassengerTab').onclick=()=>{ $('transportPassenger').style.display='';$('transportCargo').style.display='none';$('transportPassengerTab').className='primary';$('transportCargoTab').className='soft'; };
  $('transportCargoTab').onclick=()=>{ $('transportPassenger').style.display='none';$('transportCargo').style.display='';$('transportPassengerTab').className='soft';$('transportCargoTab').className='primary'; };
  $('passengerTrip').onchange=()=>{$('passengerReturnWrap').style.display=value('passengerTrip')==='round'?'':'none'};
  $('passengerMode').onchange=()=>{$('passengerHint').textContent=value('passengerMode')==='air'?'سيتم فتح محرك بحث خارجي لمقارنة أسعار الطيران.':'أسعار البواخر والعبّارات تعتمد على خط الرحلة وتوفر التشغيل؛ أرسل طلباً للإدارة للحصول على عرض مؤكد.';$('passengerSearch').textContent=value('passengerMode')==='air'?'ابحث عن أسعار تذاكر الطيران':'اطلب أسعار البواخر والعبّارات'};
  $('passengerSearch').onclick=()=>{
   const from=value('passengerFrom'),to=value('passengerTo'),date=value('passengerDate'),mode=value('passengerMode');
   if(!from||!to||!date){alert('أدخل مدينة المغادرة والوجهة وتاريخ السفر.');return}
   if(mode==='sea'){requestPassengerQuote();return}
   const q='Flights from '+from+' to '+to+' on '+date+(value('passengerTrip')==='round'&&value('passengerReturn')?' returning '+value('passengerReturn'):'')+' for '+(value('passengerCount')||'1')+' passenger(s)';
   window.open('https://www.google.com/travel/flights?q='+encodeURIComponent(q),'_blank','noopener');
  };
  function requestPassengerQuote(){
   const from=value('passengerFrom'),to=value('passengerTo'),date=value('passengerDate');
   if(!from||!to||!date){alert('أدخل مدينة المغادرة والوجهة وتاريخ السفر.');return}
   const body='طلب تسعير تذكرة ركاب\\nالوسيلة: '+(value('passengerMode')==='sea'?'باخرة / عبّارة':'طيران')+'\\nمن: '+from+'\\nإلى: '+to+'\\nالمغادرة: '+date+'\\nالعودة: '+(value('passengerReturn')||'لا يوجد')+'\\nعدد المسافرين: '+value('passengerCount');
   location.href=mail('طلب أسعار تذاكر ركاب',body);
  }
  $('passengerRequest').onclick=requestPassengerQuote;
  $('cargoRequest').onclick=()=>{
   const from=value('cargoFrom'),to=value('cargoTo'),weight=value('cargoWeight'),goods=value('cargoGoods'),phone=value('cargoPhone');
   if(!from||!to||!weight||!goods||!phone){alert('أكمل بلد الإرسال والوصول والوزن ووصف البضاعة ورقم التواصل.');return}
   const body='طلب تسعير شحن بضائع\\nنوع الشحن: '+(value('cargoMode')==='air'?'جوي':'بحري')+'\\nنوع الشحنة: '+value('cargoType')+'\\nمن: '+from+'\\nإلى: '+to+'\\nالوزن: '+weight+' كجم\\nالأبعاد: '+(value('cargoDimensions')||'غير محددة')+'\\nمحتوى الشحنة: '+goods+'\\nالهاتف / واتساب: '+phone;
   location.href=mail('طلب تسعيرة شحن بضائع',body);
  };
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addTransportHub);else addTransportHub();
})();


// Global crude-oil benchmarks: embedded market charts, with clearly dated last-settlement reference.
(()=> {
 'use strict';
 function addOilPrices(){
  if(document.getElementById('globalOilPrices'))return;
  const anchor=document.getElementById('transportHub')||document.getElementById('marketInfo');
  if(!anchor)return;
  const section=document.createElement('section');
  section.id='globalOilPrices';
  section.className='market-panel';
  section.innerHTML=
   '<div class="market-card">'+
    '<div class="market-top"><div><h2 style="margin:0 0 7px">🛢️ أسعار النفط العالمية</h2><p class="muted" style="margin:0;line-height:1.8">مؤشرات خام برنت وخام غرب تكساس الوسيط (WTI) بالدولار الأمريكي للبرميل</p></div><span class="promo-tag">أسواق الطاقة</span></div>'+
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px;margin-top:16px">'+
     '<article style="border:1px solid var(--line);border-radius:14px;padding:12px;min-width:0"><h3 style="margin:0 0 8px">خام برنت — Brent</h3><iframe title="مخطط أسعار خام برنت العالمي" loading="lazy" style="width:100%;height:300px;border:0;border-radius:10px" src="https://www.tradingview.com/widgetembed/?symbol=TVC%3AUKOIL&amp;interval=D&amp;hidesidetoolbar=1&amp;symboledit=1&amp;saveimage=0&amp;toolbarbg=F1F3F6&amp;theme=light&amp;style=3&amp;timezone=Etc%2FUTC&amp;withdateranges=1&amp;hideideas=1&amp;hidevolume=1&amp;locale=ar"></iframe></article>'+
     '<article style="border:1px solid var(--line);border-radius:14px;padding:12px;min-width:0"><h3 style="margin:0 0 8px">خام غرب تكساس — WTI</h3><iframe title="مخطط أسعار خام غرب تكساس الوسيط" loading="lazy" style="width:100%;height:300px;border:0;border-radius:10px" src="https://www.tradingview.com/widgetembed/?symbol=TVC%3AUSOIL&amp;interval=D&amp;hidesidetoolbar=1&amp;symboledit=1&amp;saveimage=0&amp;toolbarbg=F1F3F6&amp;theme=light&amp;style=3&amp;timezone=Etc%2FUTC&amp;withdateranges=1&amp;hideideas=1&amp;hidevolume=1&amp;locale=ar"></iframe></article>'+
    '</div>'+
    '<div class="notice" style="margin-top:14px"><b>آخر إغلاق مرجعي منشور:</b> برنت 90.80 دولاراً للبرميل، وWTI ‏80.93 دولاراً للبرميل بتاريخ 24 ديسمبر 2026. كانت الأسواق مغلقة في عطلة عيد الميلاد يوم 25 ديسمبر؛ لذلك هذه أسعار إغلاق وليست أسعار تداول لحظية. المخططات أعلاه تعرض بيانات السوق من TradingView عند توفرها.</div>'+
    '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><a class="soft" href="https://www.tradingview.com/symbols/TVC-UKOIL/" target="_blank" rel="noopener" style="padding:10px 13px;border-radius:10px;text-decoration:none">متابعة برنت</a><a class="soft" href="https://www.tradingview.com/symbols/TVC-USOIL/" target="_blank" rel="noopener" style="padding:10px 13px;border-radius:10px;text-decoration:none">متابعة WTI</a><a class="soft" href="https://www.cmegroup.com/markets/energy/crude-oil/light-sweet-crude.html" target="_blank" rel="noopener" style="padding:10px 13px;border-radius:10px;text-decoration:none">بيانات سوق العقود</a></div>'+
    '<p class="market-note">الأسعار بالدولار للبرميل، وقد تتأخر بيانات المخططات أو تختلف حسب مزود البيانات والعقد المعروض. لا تمثل هذه الأسعار سعر الوقود أو تكلفة الاستيراد في السودان.</p>'+
   '</div>';
  anchor.insertAdjacentElement('afterend',section);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addOilPrices);else addOilPrices();
})();


// Sudan and international stock-market information hub. Sudanese quotations link to official KSE bulletins.
(()=> {
 'use strict';
 function addStockMarkets(){
  if(document.getElementById('stockMarketsHub'))return;
  const anchor=document.getElementById('globalOilPrices')||document.getElementById('transportHub')||document.getElementById('marketInfo');
  if(!anchor)return;
  const section=document.createElement('section');
  section.id='stockMarketsHub';
  section.className='market-panel';
  const symbols=[
   ['S&P 500','SP:SPX'],['NASDAQ 100','NASDAQ:NDX'],['Dow Jones','DJI'],
   ['FTSE 100','TVC:UKX'],['DAX','XETR:DAX'],['Nikkei 225','TVC:NI225']
  ];
  section.innerHTML=
   '<div class="market-card">'+
    '<div class="market-top"><div><h2 style="margin:0 0 7px">📈 أسعار البورصة السودانية والعالمية</h2><p class="muted" style="margin:0;line-height:1.8">نشرات سوق الخرطوم للأوراق المالية ومتابعة مؤشرات الأسواق الدولية</p></div><span class="promo-tag">الأسهم والمؤشرات</span></div>'+
    '<article style="border:1px solid var(--line);border-radius:14px;padding:14px;margin-top:14px">'+
     '<h3 style="margin:0 0 8px">🇸🇩 بورصة الخرطوم للأوراق المالية</h3>'+
     '<p style="line-height:1.9;margin:5px 0 12px">للحصول على أسعار التداول السودانية المعتمدة، افتح نشرة التداول اليومية المنشورة من السوق. لا تتوفر لديّ تغذية أسعار لحظية موثقة لكل الأسهم السودانية، لذلك لن أعرض أرقاماً تقديرية على أنها أسعار رسمية.</p>'+
     '<div style="display:flex;gap:9px;flex-wrap:wrap">'+
      '<a class="primary" href="https://www.kse.sd/Documents/Bulletin/24-12-2026.xls" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;padding:11px 14px;border-radius:10px;text-decoration:none">📄 أحدث نشرة تداول منشورة (24 ديسمبر 2026)</a>'+
      '<a class="soft" href="https://www.kse.sd/" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;padding:11px 14px;border-radius:10px;text-decoration:none">الموقع الرسمي لبورصة الخرطوم</a>'+
     '</div>'+
     '<p class="market-note" style="margin-top:10px">النشرة الرسمية بصيغة Excel. راجع تاريخ النشرة وحالة التداول قبل اتخاذ أي قرار.</p>'+
    '</article>'+
    '<h3 style="margin:18px 0 10px">🌍 مؤشرات البورصات العالمية</h3>'+
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:12px">'+
     symbols.map((s,i)=>'<article style="border:1px solid var(--line);border-radius:12px;padding:10px;min-width:0"><b>'+s[0]+'</b><iframe title="مؤشر '+s[0]+'" loading="lazy" style="width:100%;height:245px;border:0;margin-top:7px" src="https://www.tradingview.com/widgetembed/?symbol='+encodeURIComponent(s[1])+'&amp;interval=D&amp;hidesidetoolbar=1&amp;symboledit=1&amp;saveimage=0&amp;toolbarbg=F1F3F6&amp;theme=light&amp;style=3&amp;timezone=Etc%2FUTC&amp;withdateranges=1&amp;hideideas=1&amp;hidevolume=1&amp;locale=ar"></iframe></article>').join('')+
    '</div>'+
    '<div class="notice" style="margin-top:14px">مؤشرات الأسواق العالمية قد تكون متأخرة حسب مزود البيانات وساعات عمل كل بورصة. المؤشر ليس سعراً لسهم منفرداً، ولا تمثل هذه الصفحة توصية بالشراء أو البيع.</div>'+
    '<div style="display:flex;gap:9px;flex-wrap:wrap;margin-top:12px"><a class="soft" href="https://www.tradingview.com/markets/indices/" target="_blank" rel="noopener" style="padding:10px 13px;border-radius:10px;text-decoration:none">كل المؤشرات العالمية</a><a class="soft" href="https://finance.yahoo.com/markets/" target="_blank" rel="noopener" style="padding:10px 13px;border-radius:10px;text-decoration:none">ملخص الأسواق العالمية</a></div>'+
    '<p class="market-note">المصادر: سوق الخرطوم للأوراق المالية للمعلومات والنشرات السودانية، وTradingView للمخططات والمؤشرات العالمية.</p>'+
   '</div>';
  anchor.insertAdjacentElement('afterend',section);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addStockMarkets);else addStockMarkets();
})();


// Sudan supplier and authorized-agent directory. Entries link to their own published company information.
(()=> {
 'use strict';
 function addSudanSuppliers(){
  if(document.getElementById('sudanSuppliersDirectory'))return;
  const anchor=document.getElementById('stockMarketsHub')||document.getElementById('globalOilPrices')||document.getElementById('marketInfo');
  if(!anchor)return;
  const entries=[
   {n:'Aroma Engineering',c:'زيوت وقطع غيار وفلاتر',d:'تذكر الشركة أنها وكيل معتمد لزيوت TOTALENERGIES والموزع الرئيسي لمنتجات MANN+HUMMEL في السودان.',u:'https://www.aromaengineering.com/',p:'+249 124 074 305'},
   {n:'Haramain Development',c:'مواد البناء والسباكة',d:'مورد وموزع لمواد البناء، وتذكر الشركة امتلاكها حقوق وكالات حصرية لعلامات عالمية.',u:'https://www.haramaindevelopment.com/',p:'+249 183 581 096'},
   {n:'Mondial Motors',c:'سيارات وشاحنات ومعدات ثقيلة',d:'تعلن الشركة تمثيل علامات SINOTRUK وZOOMLION وZENITH وLOVOL وWEICHAI وHONGDA في السودان.',u:'https://www.mondial.sd/',p:'+249 901 230 224'},
   {n:'SUTRAC – DAL Group',c:'معدات CAT والآليات والطاقة',d:'تصف الشركة نفسها بأنها الوكيل المعتمد الوحيد لـ Caterpillar في السودان، مع بيع وتأجير وقطع غيار وصيانة.',u:'https://sutrac.net/company/',p:''},
   {n:'Duroob Trucks & Equipment',c:'شاحنات ومعدات ثقيلة',d:'تعلن الشركة أنها الوكيل الرسمي لشاحنات SHACMAN في السودان، مع خدمات الصيانة وقطع الغيار.',u:'https://duroobgroup.com/',p:'+249 91 234 0000'},
   {n:'Alamir Group',c:'توزيع وتسويق السلع والعلامات التجارية',d:'مجموعة سودانية تعمل في توزيع وتسويق علامات دولية في السوق السوداني.',u:'https://www.alamir-group.com/',p:'+249 183 477 688'},
   {n:'Alshemoa Engineering',c:'معدات هندسية وطبية وصناعية',d:'شركة هندسية سودانية تعلن شراكات وتوزيعاً مع مصنعين دوليين في قطاعات متعددة.',u:'https://alsheeng.com/',p:''},
   {n:'Elhassan Holding / Elsafwa Engineering',c:'معدات زراعية ومركبات',d:'موقع Sonalika يعرّف Elhassan Holding كموزع السودان؛ كما تعرض المجموعة نشاطها في المركبات والمعدات الزراعية.',u:'https://international.sonalika.com/sudan/about-distributor/',p:''},
   {n:'DAL Medical Services',c:'مستلزمات ومنتجات طبية',d:'شركة خدمات وتوزيع طبي ضمن مجموعة DAL؛ يُرجى التأكد من توفر المنتج والتراخيص قبل الطلب.',u:'https://www.dalgroup.com/',p:'+249 18 359 5400'},
  ];
  const section=document.createElement('section');section.id='sudanSuppliersDirectory';section.className='market-panel';
  section.innerHTML='<div class="market-card">'+
   '<div class="market-top"><div><h2 style="margin:0 0 7px">🏢 الموردون والوكلاء في السودان</h2><p class="muted" style="margin:0;line-height:1.8">دليل أولي للشركات والموزعين وممثلي العلامات التجارية في السوق السوداني</p></div><span class="promo-tag">دليل الأعمال</span></div>'+
   '<div style="display:flex;gap:9px;flex-wrap:wrap;margin:14px 0"><input id="supplierSearch" class="field" placeholder="ابحث باسم الشركة أو النشاط..." style="flex:1;min-width:200px"><select id="supplierCategory" class="field" style="max-width:220px"><option value="">كل القطاعات</option>'+[...new Set(entries.map(x=>x.c))].map(x=>'<option>'+x+'</option>').join('')+'</select></div>'+
   '<div id="supplierCards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px">'+entries.map((x,i)=>'<article data-search="'+(x.n+' '+x.c+' '+x.d).toLowerCase()+'" data-category="'+x.c+'" style="border:1px solid var(--line);border-radius:13px;padding:13px;min-width:0"><span class="promo-tag">'+x.c+'</span><h3 style="margin:10px 0 7px">'+x.n+'</h3><p class="muted" style="line-height:1.8;margin:0 0 10px">'+x.d+'</p>'+(x.p?'<p style="margin:5px 0;font-size:13px">☎ '+x.p+'</p>':'')+'<a class="soft" href="'+x.u+'" target="_blank" rel="noopener" style="display:inline-flex;padding:9px 12px;border-radius:9px;text-decoration:none">الموقع / المصدر الرسمي</a></article>').join('')+'</div>'+
   '<div class="notice" style="margin-top:14px"><b>تنبيه مهم:</b> هذا دليل تعريفي أولي مبني على معلومات منشورة من الشركات أو مصادرها. لا يعني إدراج أي جهة ضماناً من Tasahel Pro Max أو تأكيداً آنياً لصلاحية كل وكالة أو اعتماد. تحقق من خطاب التفويض، السجل التجاري، التراخيص، الضمان، وبيانات الدفع قبل التحويل أو الشراء.</div>'+
   '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:13px"><button type="button" class="primary" id="supplierJoinBtn">سجّل شركتك كمورد أو وكيل</button><a class="soft" href="mailto:Tasahelpromax@gmail.com?subject='+encodeURIComponent('طلب تحديث بيانات مورد في دليل تساهيل')+'" style="padding:10px 13px;border-radius:10px;text-decoration:none">الإبلاغ عن بيانات غير صحيحة</a></div>'+
   '<p class="market-note">لإضافة مورد جديد أو منحه علامة «وكيل معتمد»، يجب مراجعة مستندات الشركة والتفويض أولاً بواسطة إدارة المتجر.</p>'+
  '</div>';
  anchor.insertAdjacentElement('afterend',section);
  const search=section.querySelector('#supplierSearch'),cat=section.querySelector('#supplierCategory');
  function filter(){section.querySelectorAll('#supplierCards article').forEach(card=>{const q=search.value.trim().toLowerCase();card.style.display=(!q||card.dataset.search.includes(q))&&(!cat.value||card.dataset.category===cat.value)?'':'none'})}
  search.addEventListener('input',filter);cat.addEventListener('change',filter);
  section.querySelector('#supplierJoinBtn').onclick=()=>{location.href='mailto:Tasahelpromax@gmail.com?subject='+encodeURIComponent('طلب تسجيل مورد أو وكيل في Tasahel Pro Max')+'&body='+encodeURIComponent('اسم الشركة:\nالقطاع:\nالعلامات التجارية:\nالمدينة والولايات التي تغطيها:\nرقم الهاتف:\nالموقع الإلكتروني:\nيرجى إرفاق السجل التجاري وخطابات الوكالة والتراخيص ذات الصلة.')};
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addSudanSuppliers);else addSudanSuppliers();
})();


// Expand the supplier directory with additional Sudanese healthcare, food, construction, agriculture and parts suppliers.
(()=> {
 'use strict';
 function expandDirectory(){
  const section=document.getElementById('sudanSuppliersDirectory');
  if(!section||section.dataset.expanded==='yes')return;
  const grid=section.querySelector('#supplierCards'), search=section.querySelector('#supplierSearch'), cat=section.querySelector('#supplierCategory');
  if(!grid||!cat)return;
  const additions=[
   {n:'DAL Medical Services',c:'الأدوية والأجهزة الطبية',d:'موزع للأدوية ومنتجات الرعاية الصحية والأجهزة الطبية؛ تذكر الشركة اتفاقيات توزيع لعلامات دوائية دولية.',u:'https://www.dalgroup.com/health-care/',v:'معلومات الشركة المنشورة'},
   {n:'Shifak Trade & Services',c:'الأدوية والأجهزة الطبية',d:'توريد الأدوية والمستلزمات والأجهزة العلمية والطبية ومعدات المختبرات.',u:'https://shifak.com/',v:'معلومات الشركة المنشورة'},
   {n:'Tabasheer Medical',c:'الأدوية والأجهزة الطبية',d:'تعمل في الأجهزة الطبية والمستهلكات والأدوية، وتعرض خدمات الدعم الفني وما بعد البيع.',u:'https://tabasheersd.com/',v:'معلومات الشركة المنشورة'},
   {n:'Alara Pharmaceuticals',c:'الأدوية والأجهزة الطبية',d:'توريد الأدوية والمعدات والإمدادات الطبية، بما فيها حلول العناية الحرجة والغسيل الكلوي.',u:'https://alarapharmaceuticals.com/',v:'معلومات الشركة المنشورة'},
   {n:'ORGA Industrade',c:'الأدوية والأجهزة الطبية',d:'استيراد وتوزيع منتجات دوائية وأجهزة ومستهلكات طبية.',u:'https://www.orgamedical.com/',v:'معلومات الشركة المنشورة'},
   {n:'New Line Drugs & Chemicals',c:'الأدوية والأجهزة الطبية',d:'توريد الأدوية والأجهزة المعملية والتشخيصية والمكملات؛ وتذكر الشركة نشاطاً في تجارة الحبوب والمواد الغذائية أيضاً.',u:'https://newline-sd.com/about.php',v:'معلومات الشركة المنشورة'},
   {n:'Landmark International',c:'الأدوية والأغذية والسلع الاستهلاكية',d:'تعمل في استيراد وتوزيع الأدوية والسلع الاستهلاكية، وتذكر تغطية توزيع عبر الولايات وموزعين فرعيين.',u:'https://www.landmarkint.com/pharmaceuticals-fmcg/',v:'معلومات الشركة المنشورة'},
   {n:'Al-Abass United',c:'الأدوية والأجهزة الطبية',d:'توريد الأدوية واستيرادها وقطع غيار الأجهزة الطبية الحيوية؛ وتعرض فروعاً/نقاطاً في عدة مدن سودانية.',u:'https://alabass-united.com/',v:'معلومات الشركة المنشورة'},
   {n:'Ahyaha Medical',c:'الأدوية والأجهزة الطبية',d:'الأدوية والأجهزة والمستهلكات الطبية وحلول التشخيص والمختبرات.',u:'https://www.ahyahamedical.com/',v:'معلومات الشركة المنشورة'},
   {n:'Aroma Engineering',c:'قطع الغيار والزيوت والفلاتر',d:'تذكر الشركة توزيع منتجات زيوت وفلاتر وقطع غيار في السوق السوداني؛ تحقق من التفويض الحالي لكل علامة.',u:'https://www.aromaengineering.com/',v:'معلومات الشركة المنشورة'},
   {n:'SUTRAC – DAL Group',c:'الزراعة والآليات وقطع الغيار',d:'معدات Caterpillar والآليات وخدمات الصيانة وقطع الغيار؛ تحقق من توفر الخدمة في ولايتك.',u:'https://sutrac.net/company/',v:'معلومات الشركة المنشورة'},
   {n:'Mondial Motors',c:'الزراعة والآليات وقطع الغيار',d:'تعرض تمثيل علامات للشاحنات والمعدات والآليات مثل LOVOL وWEICHAI وSINOTRUK.',u:'https://www.mondial.sd/',v:'معلومات الشركة المنشورة'},
   {n:'Duroob Trucks & Equipment',c:'الشاحنات وقطع الغيار',d:'تعلن تمثيل شاحنات SHACMAN وخدمات الصيانة وقطع الغيار في السودان.',u:'https://duroobgroup.com/',v:'معلومات الشركة المنشورة'},
   {n:'Haramain Development',c:'مواد البناء',d:'توريد وتوزيع مواد البناء والسباكة؛ راجع الشركة لتأكيد العلامات والمخزون والتغطية الحالية.',u:'https://www.haramaindevelopment.com/',v:'معلومات الشركة المنشورة'}
  ];
  const existing=new Set([...grid.querySelectorAll('article h3')].map(x=>x.textContent.trim().toLowerCase()));
  additions.forEach(x=>{
   if(existing.has(x.n.toLowerCase()))return;
   const card=document.createElement('article');card.dataset.search=(x.n+' '+x.c+' '+x.d).toLowerCase();card.dataset.category=x.c;
   card.style.cssText='border:1px solid var(--line);border-radius:13px;padding:13px;min-width:0';
   card.innerHTML='<span class="promo-tag">'+x.c+'</span><h3 style="margin:10px 0 7px">'+x.n+'</h3><p class="muted" style="line-height:1.8;margin:0 0 10px">'+x.d+'</p><small class="muted">'+x.v+'</small><br><a class="soft" href="'+x.u+'" target="_blank" rel="noopener" style="display:inline-flex;padding:9px 12px;border-radius:9px;text-decoration:none;margin-top:9px">الموقع / المصدر</a>';
   grid.append(card);
  });
  const categories=[...new Set([...grid.querySelectorAll('article')].map(x=>x.dataset.category).filter(Boolean))];
  categories.forEach(x=>{if(![...cat.options].some(o=>o.value===x)){const o=document.createElement('option');o.value=x;o.textContent=x;cat.append(o)}});
  let state=document.getElementById('supplierState');
  if(!state){
   state=document.createElement('select');state.id='supplierState';state.className='field';state.style.maxWidth='240px';
   state.innerHTML='<option value="">اختر الولاية للاستفسار عن التغطية</option>'+['الخرطوم','الجزيرة','القضارف','كسلا','البحر الأحمر','نهر النيل','الشمالية','النيل الأبيض','النيل الأزرق','سنار','شمال كردفان','جنوب كردفان','غرب كردفان','شمال دارفور','جنوب دارفور','شرق دارفور','وسط دارفور','غرب دارفور'].map(s=>'<option>'+s+'</option>').join('');
   const controls=search?.parentElement;if(controls)controls.append(state);
  }
  const note=document.createElement('div');note.className='notice';note.style.marginTop='12px';note.innerHTML='<b>التغطية الجغرافية:</b> اختر ولايتك عند التواصل مع المورد لتأكيد التوصيل والمخزون وخدمات ما بعد البيع. وجود الولاية في القائمة لا يعني أن كل شركة لديها فرع أو وكيل مثبت فيها. القطاعات التي لا تتوفر لها حالياً شركات موثقة كفاية، مثل بعض موردي الإلكترونيات والزراعة ومواد البناء، يمكن للشركات التسجيل لإضافتها بعد مراجعة المستندات.';
  grid.insertAdjacentElement('afterend',note);
  section.dataset.expanded='yes';
  const filter=()=>{const q=(search?.value||'').trim().toLowerCase(),c=cat.value;grid.querySelectorAll('article').forEach(card=>{card.style.display=(!q||card.dataset.search.includes(q))&&(!c||card.dataset.category===c)?'':'none'})};
  search?.addEventListener('input',filter);cat.addEventListener('change',filter);
  const join=section.querySelector('#supplierJoinBtn');
  if(join)join.onclick=()=>{const st=state?.value||'لم تحدد';location.href='mailto:Tasahelpromax@gmail.com?subject='+encodeURIComponent('طلب تسجيل مورد في Tasahel Pro Max')+'&body='+encodeURIComponent('اسم الشركة:\nالقطاع:\nالعلامات التجارية والوكالات:\nالولاية/الولايات التي تغطيها: '+st+'\nالمدن ونقاط التوزيع:\nرقم الهاتف:\nالموقع الإلكتروني:\nيرجى إرفاق السجل التجاري وخطابات الوكالة والتراخيص ذات الصلة.')};
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',expandDirectory);else expandDirectory();
})();
