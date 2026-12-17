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
  actions.innerHTML='<button type="button" class="soft" data-action="fav" data-id="'+id+'" style="flex:1;padding:9px 5px"></button><button type="button" class="soft" data-action="compare" data-id="'+id+'" style="flex:1;padding:9px 5px"></button>';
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
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b)return;
 const id=String(b.dataset.id||'');
 if(b.dataset.action==='fav'){favorites.has(id)?favorites.delete(id):favorites.add(id)}
 if(b.dataset.action==='compare'){if(compare.has(id))compare.delete(id);else if(compare.size<3)compare.add(id);else{alert('يمكن مقارنة 3 منتجات كحد أقصى.');return}}
 save();refresh();
});
const original=window.renderProducts;
if(typeof original==='function')window.renderProducts=function(){const result=original.apply(this,arguments);setup();return result};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();
// Keep the existing favorites/comparison tools and reflect notification permission in the UI.
window.addEventListener('load',()=>{const notify=document.getElementById('notifyBtn');if(notify&&'Notification' in window&&Notification.permission==='granted')notify.textContent='التنبيهات مفعّلة';});
