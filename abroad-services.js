(() => {
'use strict';
const services = [
['🛂','الجوازات ووثائق السفر','تجديد الجواز، استخراج بدل فاقد أو تالف، ووثائق السفر الاضطرارية.'],
['📜','التوكيلات والإقرارات','إعداد أو توثيق التوكيلات والإقرارات والتصديقات وفق إجراءات البعثة.'],
['👶','تسجيل المواليد','الاستفسار عن تسجيل المواليد وإجراءات إصدار المستندات ذات الصلة.'],
['💍','الأحوال الشخصية','إجراءات الزواج والطلاق والوفاة والتصديقات المتعلقة بها.'],
['🎓','الشهادات والمستندات','التصديق على الشهادات والمستندات والتحقق من متطلبات كل معاملة.'],
['🏠','العودة إلى السودان','معلومات وإرشادات للمواطنين الراغبين في العودة إلى السودان.'],
['🆘','المساعدة القنصلية الطارئة','إرشاد للتواصل مع البعثة في حالات فقدان الوثائق أو الطوارئ.'],
['📅','المواعيد والاستفسارات','طلب معلومات عن حجز المواعيد والرسوم والمستندات المطلوبة.']
];
function init(){
 const host=document.getElementById('sudaneseAbroadServices');if(!host)return;
 host.innerHTML=`
 <div class="abroad-wrap">
  <div class="abroad-heading"><div><span class="abroad-kicker">خدمات قنصلية وإرشاد للمغتربين</span><h2>🤝 خدمات السودانيين بالخارج</h2><p>بوابة إرشادية تساعد المواطن السوداني على معرفة نوع المعاملة وتجهيز استفساره والتواصل مع البعثة السودانية المختصة.</p></div><span class="abroad-stamp">🇸🇩 السودان</span></div>
  <div class="abroad-alert"><b>مهم:</b> هذه البوابة للاستعلام والإرشاد وليست جهة إصدار للمستندات أو حجزاً رسمياً للمواعيد. تختلف الإجراءات والرسوم والمستندات حسب الدولة والبعثة؛ أكّد التفاصيل مع السفارة أو القنصلية قبل الدفع أو إرسال أصول المستندات.</div>
  <div class="abroad-services-grid">${services.map((x,i)=>`<article class="abroad-service"><span class="abroad-icon">${x[0]}</span><h3>${x[1]}</h3><p>${x[2]}</p><button type="button" class="abroad-choose" data-service="${i}">استفسر عن الخدمة</button></article>`).join('')}</div>
  <div class="abroad-form-card"><h3>📝 أرسل استفسارك</h3><p>اكتب بياناتك ونوع المعاملة، وسنجهز رسالة بريد إلكتروني ترسلها إلى إدارة Tasahel Pro Max لمتابعة الإرشاد.</p>
   <form id="abroadInquiryForm">
    <div class="abroad-fields"><label>الدولة التي تقيم بها<input name="country" required placeholder="مثال: المملكة العربية السعودية"></label><label>المدينة<input name="city" placeholder="المدينة"></label><label>الخدمة المطلوبة<select name="service" id="abroadServiceSelect" required><option value="">اختر الخدمة</option>${services.map(x=>`<option>${x[1]}</option>`).join('')}</select></label><label>الاسم<input name="name" required autocomplete="name"></label><label>وسيلة التواصل<input name="contact" required placeholder="رقم الهاتف أو البريد الإلكتروني"></label><label class="abroad-message">تفاصيل الاستفسار<textarea name="message" rows="3" placeholder="اكتب سؤالك دون إدخال أرقام جوازات أو بيانات سرية."></textarea></label></div>
    <button type="submit" class="abroad-submit">تجهيز رسالة الاستفسار ✉️</button>
   </form>
   <p class="abroad-privacy">لا ترسل صور الجواز أو الأرقام السرية أو بيانات الدفع عبر هذا النموذج. لا تُرسل الرسالة تلقائياً؛ ستفتح تطبيق البريد لديك لمراجعتها وإرسالها بنفسك.</p>
  </div>
  <div class="abroad-links"><b>للوصول إلى البعثة المختصة:</b><button type="button" id="abroadEmbassyBtn">افتح دليل السفارات والقنصليات السودانية</button></div>
 </div>`;
 host.querySelectorAll('[data-service]').forEach(btn=>btn.addEventListener('click',()=>{const item=services[Number(btn.dataset.service)];const select=host.querySelector('#abroadServiceSelect');select.value=item[1];host.querySelector('#abroadInquiryForm').scrollIntoView({behavior:'smooth',block:'center'});}));
 host.querySelector('#abroadInquiryForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);const subject='استفسار خدمات السودانيين بالخارج - '+f.get('service');const body=['الاسم: '+f.get('name'),'الدولة: '+f.get('country'),'المدينة: '+f.get('city'),'الخدمة: '+f.get('service'),'وسيلة التواصل: '+f.get('contact'),'التفاصيل: '+f.get('message')].join('\n');window.location.href='mailto:Tasahelpromax@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);});
 host.querySelector('#abroadEmbassyBtn').addEventListener('click',()=>{const d=document.getElementById('diplomaticDirectory');if(d)d.scrollIntoView({behavior:'smooth'});else window.location.href='https://tasahel-pro-max.onrender.com';});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
