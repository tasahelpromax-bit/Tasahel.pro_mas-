(()=> {
'use strict';
const section = document.createElement('section');
section.id = 'transportBooking';
section.style.cssText = 'max-width:1180px;margin:26px auto;padding:0 17px';
section.innerHTML = `
<style>
#transportBooking .tb-wrap{background:#fff;border:1px solid #e4ebe5;border-radius:18px;padding:20px;box-shadow:0 4px 16px #173c2510}
#transportBooking h2{margin:6px 0;color:#123b30;font-size:25px}
#transportBooking .tb-sub{color:#718078;font-size:13px;line-height:1.9}
#transportBooking .tb-types{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:17px 0}
#transportBooking .tb-type{background:#f7faf7;border:1px solid #e4ebe5;border-radius:13px;padding:13px;font-size:13px;line-height:1.8}
#transportBooking .tb-type b{display:block;color:#176348;font-size:15px;margin-bottom:4px}
#transportBooking form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:16px}
#transportBooking label{font-size:12px;font-weight:700;color:#26382e}
#transportBooking input,#transportBooking select,#transportBooking textarea{display:block;width:100%;min-height:46px;margin-top:6px;padding:11px;border:1px solid #e4ebe5;border-radius:10px;background:#fff;font:inherit;box-sizing:border-box}
#transportBooking .tb-full{grid-column:1/-1}
#transportBooking button{background:#1f654d;color:#fff;border:0;border-radius:10px;padding:13px 18px;min-height:46px;font-weight:700}
#transportBooking .tb-note{background:#fff7e6;border:1px solid #ecd9a9;color:#614b1c;border-radius:11px;padding:12px;font-size:12px;line-height:1.9;margin-top:14px}
@media(max-width:650px){#transportBooking{padding:0 10px}#transportBooking .tb-wrap{padding:14px}#transportBooking .tb-types{grid-template-columns:repeat(2,minmax(0,1fr))}#transportBooking form{grid-template-columns:1fr}#transportBooking .tb-full{grid-column:auto}#transportBooking h2{font-size:21px}}
</style>
<div class="tb-wrap">
 <div style="font-size:12px;color:#9a7022;font-weight:800">خدمات التنقل والحجز</div>
 <h2>🚘 طلب عربات الترحال والليموزين والإيجار</h2>
 <p class="tb-sub">أرسل طلبك للتنقل داخل المدن وبين الولايات، أو احجز ليموزين واستئجار سيارة بسائق أو بدونه، وخدمات التوصيل من وإلى المطار.</p>
 <div class="tb-types">
  <div class="tb-type"><b>🚕 عربات الترحال</b>مشاوير داخل المدينة وبين المدن والولايات.</div>
  <div class="tb-type"><b>🚘 الليموزين</b>تنقلات خاصة ومشاوير رجال الأعمال والمناسبات.</div>
  <div class="tb-type"><b>🔑 إيجار السيارات</b>إيجار يومي أو أسبوعي أو شهري، بسائق أو بدونه.</div>
  <div class="tb-type"><b>✈️ توصيل المطارات</b>استقبال وتوصيل من وإلى المطارات.</div>
 </div>
 <form id="transportRequestForm">
  <label>نوع الخدمة<select name="service" required><option value="">اختر الخدمة</option><option>عربة ترحال داخل المدينة</option><option>ترحال بين المدن والولايات</option><option>ليموزين</option><option>إيجار سيارة بسائق</option><option>إيجار سيارة بدون سائق</option><option>توصيل من/إلى المطار</option></select></label>
  <label>المدينة أو الولاية<input name="city" required maxlength="100" placeholder="مثال: أم درمان"></label>
  <label>مكان الانطلاق<input name="pickup" required maxlength="180" placeholder="الحي أو الموقع"></label>
  <label>الوجهة<input name="destination" required maxlength="180" placeholder="إلى أين؟"></label>
  <label>تاريخ الرحلة<input name="date" type="date" required></label>
  <label>الوقت المفضل<input name="time" type="time"></label>
  <label>عدد الركاب<input name="passengers" type="number" min="1" max="30" value="1" required></label>
  <label>مدة الإيجار (إن وجدت)<select name="duration"><option>غير محدد</option><option>مشوار واحد</option><option>يوم واحد</option><option>عدة أيام</option><option>أسبوع</option><option>شهر</option></select></label>
  <label>طريقة احتساب الأجرة<select name="fare_type"><option>أطلب عرض سعر من مقدم الخدمة</option><option>أجرة مشوار واحد</option><option>بالساعة</option><option>باليوم</option><option>بالأسبوع</option><option بالشهر</option></select></label>\n  <label>الميزانية أو الأجرة المتوقعة (اختياري)<input name="budget" maxlength="100" placeholder="مثال: 50,000 جنيه أو قابل للتفاوض"></label>\n  <label>رقم الهاتف للتواصل<input name="phone" type="tel" required maxlength="35" placeholder="رقمك مع مفتاح الدولة"></label>
  <label>نوع السيارة المفضل (اختياري)<input name="car" maxlength="100" placeholder="صالون، دفع رباعي، فان..."></label>
  <label class="tb-full">تفاصيل إضافية<textarea name="details" rows="3" maxlength="700" placeholder="الأمتعة، عدد الرحلات، متطلبات خاصة..."></textarea></label>
  <button class="tb-full" type="submit">إرسال طلب الحجز</button>
 </form>
 <div class="tb-note">هذا نموذج طلب مبدئي وليس تأكيداً للحجز أو للسعر. بعد الإرسال سيفتح تطبيق البريد برسالة جاهزة إلى إدارة تساهيل برو ماكس؛ لا يتم تأكيد السيارة أو الأجرة إلا بعد رد مزود الخدمة والاتفاق على السعر والتوفر.</div>
 <div id="transportRequestStatus" class="tb-sub" role="status" aria-live="polite"></div>
</div>`;
const nav=document.querySelector('.top nav');
if(nav&&!document.getElementById('transportNavButton')){
 const b=document.createElement('button');b.type='button';b.textContent='🚘 الترحال والليموزين';
 b.addEventListener('click',()=>section.scrollIntoView({behavior:'smooth'}));nav.appendChild(b);
}
const anchor=document.querySelector('.top');
if(anchor)anchor.insertAdjacentElement('afterend',section);
else document.body.appendChild(section);
const dateInput=section.querySelector('input[name="date"]');
if(dateInput){const d=new Date();dateInput.min=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);}
section.querySelector('#transportRequestForm').addEventListener('submit',e=>{
 e.preventDefault();
 const data=Object.fromEntries(new FormData(e.currentTarget).entries());
 const lines=['طلب حجز خدمة نقل - Tasahel Pro Max','',...Object.entries(data).map(([k,v])=>k+': '+(v||'—'))];
 const subject='طلب حجز '+data.service+' - '+data.city;
 const url='mailto:Tasahelpromax@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(lines.join('\n'));
 section.querySelector('#transportRequestStatus').textContent='تم تجهيز طلبك. أكمل الإرسال من تطبيق البريد الذي سيفتح الآن.';
 window.location.href=url;
});
})();