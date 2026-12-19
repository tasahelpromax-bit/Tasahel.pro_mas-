(()=> {
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function addCustomerPanel(){
 if(document.getElementById('loyaltyPanel'))return;
 const section=document.createElement('section');section.id='loyaltyPanel';section.className='wrap';
 section.innerHTML='<div class="section-head"><div><h2>🎁 نقاط ومكافآت العملاء</h2><p class="muted">اجمع نقاطاً عند استلام طلباتك وتابع رصيدك بسهولة.</p></div></div><div style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;max-width:680px"><form id="loyaltyLookup" class="form"><label>رقم الهاتف المستخدم في الطلب<input class="field" name="phone" maxlength="40" required autocomplete="tel"></label><label>رقم أحد طلباتك<input class="field" name="order_id" type="number" min="1" step="1" required></label><button class="primary full">عرض رصيد نقاطي</button></form><div id="loyaltyResult" aria-live="polite"></div><p class="muted">للحفاظ على خصوصية رصيدك، يلزم رقم الهاتف ورقم طلب صحيح. تُضاف النقاط بعد تأكيد تسليم الطلب.</p></div>';
 const footer=document.querySelector('.footer');if(footer)footer.insertAdjacentElement('beforebegin',section);else document.body.append(section);
 document.getElementById('loyaltyLookup').onsubmit=async e=>{
  e.preventDefault();const form=e.currentTarget,button=form.querySelector('button'),out=document.getElementById('loyaltyResult'),data=Object.fromEntries(new FormData(form).entries());
  button.disabled=true;out.innerHTML='<p class="muted">جارٍ التحقق من الطلب...</p>';
  try{
   const url=API+'/loyalty/balance?phone='+encodeURIComponent(data.phone)+'&order_id='+encodeURIComponent(data.order_id);
   const r=await fetch(url,{headers:{Accept:'application/json'},cache:'no-store'}),d=await r.json();
   if(!r.ok)throw new Error(d.error||'تعذر تحميل الرصيد');
   out.innerHTML='<div class="success"><strong style="font-size:24px">'+Number(d.points||0).toLocaleString('ar')+' نقطة</strong><br>عدد الطلبات التي حصلت على مكافآت: '+Number(d.rewarded_orders||0).toLocaleString('ar')+'</div><p class="muted">'+esc(d.rule)+'</p>';
  }catch(err){out.innerHTML='<div class="error">'+esc(err.message)+'</div>'}
  finally{button.disabled=false}
 };
}
async function openAdminLoyalty(){
 if(typeof adminToken==='undefined'||!adminToken){if(typeof adminLogin==='function')await adminLogin();if(typeof adminToken==='undefined'||!adminToken)return}
 if(typeof openModal!=='function')return alert('أعد تحميل الصفحة ثم حاول مرة أخرى.');
 openModal('🎁 إدارة نقاط ومكافآت العملاء','<div id="adminLoyaltyRows">جارٍ تحميل سجل المكافآت...</div>');
 const host=document.getElementById('adminLoyaltyRows');
 try{
  const r=await fetch(API+'/admin/loyalty',{headers:{Authorization:'Bearer '+adminToken},cache:'no-store'}),rows=await r.json();
  if(!r.ok)throw new Error(rows.error||'تعذر تحميل السجل');
  host.innerHTML=rows.length?'<div style="overflow:auto"><table style="width:100%;border-collapse:collapse;text-align:right"><thead><tr><th>الهاتف</th><th>الطلبات المكافأة</th><th>النقاط</th><th>آخر مكافأة</th></tr></thead><tbody>'+rows.map(x=>'<tr><td>'+esc(x.phone)+'</td><td>'+Number(x.rewarded_orders||0)+'</td><td><b>'+Number(x.points||0)+'</b></td><td>'+esc(x.last_reward?new Date(x.last_reward).toLocaleDateString('ar'):'—')+'</td></tr>').join('')+'</tbody></table></div>':'<div class="empty">لا توجد نقاط مكافآت مسجلة حتى الآن. تُضاف عند تحويل حالة الطلب إلى «تم التسليم».</div>';
 }catch(e){host.innerHTML='<div class="error">'+esc(e.message)+'</div>'}
}
function addAdminButton(){
 const buttons=[...document.querySelectorAll('button')],anchor=buttons.find(b=>/إدارة الطلبات|الطلبات/.test(b.textContent||''));
 if(!anchor||document.getElementById('adminLoyaltyButton'))return;
 const b=document.createElement('button');b.id='adminLoyaltyButton';b.type='button';b.className='soft';b.textContent='🎁 نقاط ومكافآت العملاء';b.onclick=openAdminLoyalty;anchor.insertAdjacentElement('afterend',b);
}
document.addEventListener('DOMContentLoaded',()=>{addCustomerPanel();addAdminButton()});
window.addEventListener('load',()=>{addCustomerPanel();addAdminButton()});
const observer=new MutationObserver(()=>addAdminButton());observer.observe(document.body,{childList:true,subtree:true});
})();