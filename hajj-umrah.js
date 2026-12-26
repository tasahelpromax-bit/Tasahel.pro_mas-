(() => {
'use strict';
function init(){
 const host=document.getElementById('hajjUmrahSection');if(!host)return;
 host.innerHTML=`<div class="hu-wrap">
 <div class="hu-head"><div><span class="diplomatic-kicker">خدمات الحج والعمرة</span><h2>🕋 التقديم للحج والعمرة</h2><p>سجّل رغبتك في معرفة إجراءات الحج أو برامج العمرة، وسنجهز استفسارك لمتابعته مع فريق تساهل.</p></div><span class="diplomatic-count"><b>🇸🇦</b><span>رحلات ومناسك</span></span></div>
 <div class="hu-options">
  <article class="hu-option"><div style="font-size:30px">🕋</div><h3>الحج</h3><p>استفسار عن التسجيل، الشروط، المستندات، برامج الحملات ومواعيد الموسم. التسجيل النهائي يخضع لإعلان وترتيبات الجهات الرسمية.</p><button type="button" class="soft" data-kind="الحج">اختيار الحج</button></article>
  <article class="hu-option"><div style="font-size:30px">🕌</div><h3>العمرة</h3><p>استفسار عن برامج العمرة، المدة، السكن، النقل، التأشيرة والتكلفة عبر مزودي الخدمة المرخصين.</p><button type="button" class="soft" data-kind="العمرة">اختيار العمرة</button></article>
 </div>
 <div class="hu-alert"><b>تنبيه مهم:</b> هذا نموذج اهتمام واستفسار تابع للمنصة، وليس بوابة تسجيل حكومية أو تأكيد حجز. لا ترسل رقم الجواز أو صور الوثائق أو بيانات الدفع هنا. تحقق من اعتماد الحملة أو وكالة السفر لدى الجهات المختصة قبل دفع أي مبلغ، واطلب إيصالاً رسمياً.</div>
 <form id="huForm" class="hu-form">
  <label>نوع الطلب<select name="kind" id="huKind" required><option value="">اختر الحج أو العمرة</option><option>الحج</option><option>العمرة</option></select></label>
  <label>الاسم الكامل<input name="name" autocomplete="name" required maxlength="120" placeholder="الاسم كما تفضّل التواصل به"></label>
  <label>رقم التواصل<input name="phone" type="tel" required maxlength="40" placeholder="رقم الهاتف مع مفتاح الدولة"></label>
  <label>الولاية / المدينة<input name="city" maxlength="100" placeholder="مثال: الخرطوم أو بورتسودان"></label>
  <label>عدد الأشخاص<select name="people"><option>1</option><option>2</option><option>3</option><option>4</option><option>5 أو أكثر</option></select></label>
  <label>الفترة المطلوبة<input name="period" maxlength="100" placeholder="مثال: موسم الحج القادم أو شهر رمضان"></label>
  <label class="hu-full">ملاحظات أو استفسار<textarea name="message" rows="3" maxlength="600" placeholder="اكتب استفسارك أو متطلبات الرحلة دون بيانات وثائق شخصية"></textarea></label>
  <button class="hu-submit hu-full" type="submit">إرسال طلب الاهتمام عبر البريد ✉️</button>
 </form>
 <p class="hu-note">عند الضغط، يفتح تطبيق البريد لديك برسالة جاهزة إلى إدارة Tasahel Pro Max. راجعها ثم أرسلها بنفسك؛ لا يتم إرسال البيانات تلقائياً من الموقع.</p>
 </div>`;
 host.querySelectorAll('[data-kind]').forEach(b=>b.addEventListener('click',()=>{host.querySelector('#huKind').value=b.dataset.kind;host.querySelector('#huForm').scrollIntoView({behavior:'smooth',block:'center'});}));
 host.querySelector('#huForm').addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.currentTarget);const subject='طلب اهتمام بالحج والعمرة - '+d.get('kind');const body=['نوع الطلب: '+d.get('kind'),'الاسم: '+d.get('name'),'رقم التواصل: '+d.get('phone'),'المدينة: '+d.get('city'),'عدد الأشخاص: '+d.get('people'),'الفترة المطلوبة: '+d.get('period'),'الاستفسار: '+d.get('message')].join('\n');window.location.href='mailto:Tasahelpromax@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();