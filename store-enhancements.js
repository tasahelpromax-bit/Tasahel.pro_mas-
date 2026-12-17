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
