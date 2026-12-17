(()=> {
'use strict';
const KEY='tasahel_favorites_v1', COMP='tasahel_compare_v1';
const read=(k)=>{try{return JSON.parse(localStorage.getItem(k)||'[]')}catch{return []}};
let favorites=new Set(read(KEY).map(String)), compare=new Set(read(COMP).map(String)), onlyFav=false, sortMode='default';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify([...favorites]));localStorage.setItem(COMP,JSON.stringify([...compare]))}catch{}};
const digits=s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٬،]/g,'').replace(/[^0-9.]/g,'');
function toolbar(){
 const filters=document.querySelector('.filters'); if(!filters||document.getElementById('smartShopTools'))return;
 const el=document.createElement('section');el.id='smartShopTools';el.style.cssText='display:flex;gap:9px;flex-wrap:wrap;align-items:center;margin:-8px 0 18px';
 el.innerHTML='<button type="button" class="soft" id="favFilter">♡ المفضلة (<span id="favCount">0</span>)</button><label class="muted" style="display:flex;gap:7px;align-items:center">ترتيب المنتجات <select class="field" id="smartSort" style="width:auto;min-width:145px"><option value="default">الترتيب الافتراضي</option><option value="low">السعر: الأقل أولاً</option><option value="high">السعر: الأعلى أولاً</option><option value="name">الاسم: أ-ي</option></select></label><span class="muted" id="compareCount">المقارنة: 0/3</span><button type="button" class="primary" id="showCompare" disabled>قارن المنتجات</button>';
 filters.insertAdjacentElement('afterend',el);
 const bar=document.createElement('div');bar.id='smartCompareResult';bar.style.cssText='display:none;background:#fff;border:1px solid #e4ebe5;border-radius:14px;padding:14px;margin:12px 0 20px;overflow:auto';el.insertAdjacentElement('afterend',bar);
 document.getElementById('favFilter').onclick=()=>{onlyFav=!onlyFav;document.getElementById('favFilter').classList.toggle('primary',onlyFav);document.getElementById('favFilter').textContent=(onlyFav?'عرض كل المنتجات':'♡ المفضلة')+' ('+favorites.size+')';apply()};
 document.getElementById('smartSort').onchange=e=>{sortMode=e.target.value;apply()};
 document.getElementById('showCompare').onclick=renderCompare;
}
function productId(card){const m=(card.innerHTML||'').match(/addToCart\((\d+)\)/);return m?m[1]:null}
function enhance(){
 toolbar();
 const root=document.getElementById('products');if(!root)return;
 root.querySelectorAll('.card').forEach(card=>{
  const id=productId(card);if(!id||card.querySelector('.smart-actions'))return;
  const actions=document.createElement('div');actions.className='smart-actions';actions.style.cssText='display:flex;gap:7px;margin-top:9px';
  const fav=document.createElement('button');fav.type='button';fav.className='soft';fav.style.cssText='flex:1;padding:9px 5px';fav.dataset.action='fav';fav.dataset.id=id;fav.textContent=favorites.has(id)?'♥ محفوظ':'♡ المفضلة';
  const cmp=document.createElement('button');cmp.type='button';cmp.className='soft';cmp.style.cssText='flex:1;padding:9px 5px';cmp.dataset.action='compare';cmp.dataset.id=id;cmp.textContent=compare.has(id)?'✓ للمقارنة':'+ مقارنة';
  actions.append(fav,cmp);card.querySelector('.info')?.append(actions);
 });
 apply();
}
function apply(){
 const root=document.getElementById('products');if(!root)return;
 const cards=[...root.querySelectorAll('.card')];
 cards.forEach(c=>{const id=productId(c);c.style.display=(!onlyFav||favorites.has(id))?'':'none'});
 const visible=cards.filter(c=>c.style.display!=='none');
 const price=c=>{const t=c.querySelector('.price')?.textContent||'';return Number(digits(t))||0};
 visible.sort((a,b)=>sortMode==='low'?price(a)-price(b):sortMode==='high'?price(b)-price(a):sortMode==='name'?(a.querySelector('h3')?.textContent||'').localeCompare(b.querySelector('h3')?.textContent||'','ar'):0);
 visible.forEach(c=>root.append(c));
 document.getElementById('favCount')?.replaceChildren(document.createTextNode(String(favorites.size)));
 document.getElementById('compareCount')?.replaceChildren(document.createTextNode('المقارنة: '+compare.size+'/3'));
 const btn=document.getElementById('showCompare');if(btn)btn.disabled=compare.size<2;
 root.querySelectorAll('[data-action="fav"]').forEach(b=>b.textContent=favorites.has(b.dataset.id)?'♥ محفوظ':'♡ المفضلة');
 root.querySelectorAll('[data-action="compare"]').forEach(b=>b.textContent=compare.has(b.dataset.id)?'✓ للمقارنة':'+ مقارنة');
}
function renderCompare(){
 const selected=[...compare].map(id=>[...document.querySelectorAll('#products .card')].find(c=>productId(c)===id)).filter(Boolean);
 const box=document.getElementById('smartCompareResult');if(!box)return;
 box.style.display='block';box.innerHTML='<div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>مقارنة المنتجات</b><button type="button" class="soft" id="clearCompare">مسح المقارنة</button></div><div style="overflow:auto"><table style="width:100%;border-collapse:collapse;margin-top:10px;text-align:right"><thead><tr><th style="padding:9px">المنتج</th>'+selected.map(c=>'<th style="padding:9px">'+escapeHtml(c.querySelector('h3')?.textContent||'منتج')+'</th>').join('')+'</tr></thead><tbody><tr><th style="padding:9px">السعر المعروض</th>'+selected.map(c=>'<td style="padding:9px">'+escapeHtml(c.querySelector('.price')?.textContent||'—')+'</td>').join('')+'</tr><tr><th style="padding:9px">القسم</th>'+selected.map(c=>'<td style="padding:9px">'+escapeHtml(c.querySelector('.muted')?.textContent||'—')+'</td>').join('')+'</tr></tbody></table></div>';
 document.getElementById('clearCompare').onclick=()=>{compare.clear();save();box.style.display='none';apply()};
 box.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b)return;
 const id=String(b.dataset.id);
 if(b.dataset.action==='fav'){favorites.has(id)?favorites.delete(id):favorites.add(id)}
 if(b.dataset.action==='compare'){if(compare.has(id))compare.delete(id);else if(compare.size<3)compare.add(id);else{alert('يمكن مقارنة 3 منتجات كحد أقصى.');return}}
 save();apply();
});
const start=()=>{enhance();const root=document.getElementById('products');if(root)new MutationObserver(()=>enhance()).observe(root,{childList:true,subtree:true})};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();