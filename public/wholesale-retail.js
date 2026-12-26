(()=>{'use strict';
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=(v,c)=>new Intl.NumberFormat('ar',{maximumFractionDigits:2}).format(Number(v)||0)+' '+(c==='USD'?'دولار':'جنيه');
async function load(){
 const host=$('marketPricesResults');if(!host)return;
 const params=new URLSearchParams();
 [['q','marketPriceSearch'],['category','marketPriceCategory'],['state','marketPriceState'],['market','marketPriceMarket']].forEach(([k,id])=>{const v=$(id)?.value?.trim();if(v)params.set(k,v)});
 host.innerHTML='<div class="empty">جارٍ تحميل الأسعار...</div>';
 try{
  const r=await fetch('https://tasahel-pro-mas.onrender.com/api/market-prices?'+params.toString(),{headers:{Accept:'application/json'}});
  if(!r.ok)throw new Error('تعذر الاتصال');
  const rows=await r.json();
  if(!Array.isArray(rows)||!rows.length){host.innerHTML='<div class="market-prices-empty">لا توجد أسعار موثقة منشورة لهذه الاختيارات حالياً.<br>سيتم عرض الأسعار بعد مراجعة مصدرها واعتمادها من إدارة المتجر.</div>';return}
  host.innerHTML='<table class="market-prices-table"><thead><tr><th>السلعة</th><th>القطاع</th><th>سعر الجملة</th><th>سعر القطاعي</th><th>السوق / الولاية</th><th>المصدر والتحديث</th></tr></thead><tbody>'+rows.map(x=>'<tr><td><b>'+esc(x.product_name)+'</b><br><small>'+esc(x.unit)+'</small></td><td>'+esc(x.category)+'</td><td><strong>'+money(x.wholesale_price,x.currency)+'</strong></td><td><strong>'+money(x.retail_price,x.currency)+'</strong></td><td>'+esc(x.market||'—')+'<br>'+esc(x.state||'—')+'</td><td>'+esc(x.source||'مصدر غير مذكور')+'<br><small>'+new Date(x.updated_at).toLocaleDateString('ar-SD')+'</small></td></tr>').join('')+'</tbody></table>';
 }catch(e){host.innerHTML='<div class="market-prices-empty">تعذر تحميل الأسعار الآن. يرجى المحاولة لاحقاً.</div>'}
}
let timer;['marketPriceSearch','marketPriceCategory','marketPriceState','marketPriceMarket'].forEach(id=>$(id)?.addEventListener(id==='marketPriceSearch'?'input':'change',()=>{clearTimeout(timer);timer=setTimeout(load,250)}));
load();
})();