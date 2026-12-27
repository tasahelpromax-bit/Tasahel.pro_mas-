(function(){
  const css = `
  #medicalConsultationForm{display:grid;gap:12px;margin-top:14px}
  #medicalConsultationForm label{display:grid;gap:6px;font-weight:700;font-size:13px}
  #medicalConsultationForm input,#medicalConsultationForm select,#medicalConsultationForm textarea{width:100%;padding:12px;border:1px solid #dce7df;border-radius:10px;background:#fff;min-height:44px;font:inherit}
  #medicalConsultationForm textarea{min-height:90px;resize:vertical}
  #medicalConsultationForm .medical-actions{display:flex;gap:8px;flex-wrap:wrap}
  #medicalConsultationForm .medical-warning{background:#fff7e6;border:1px solid #ecd9a9;border-radius:10px;padding:11px;line-height:1.8;font-size:12px}
  `;
  const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
  window.openMedicalConsultation=function(){
    const body=`
      <p class="muted">املأ البيانات الأساسية فقط. عند الضغط على إرسال سيفتح تطبيق البريد لديك لإرسال الطلب إلى إدارة Tasahel Pro Max.</p>
      <form id="medicalConsultationForm">
        <label>الاسم<input name="name" autocomplete="name" required maxlength="80" placeholder="اسمك"></label>
        <label>رقم الهاتف أو وسيلة التواصل<input name="contact" autocomplete="tel" required maxlength="40" placeholder="رقم يمكن التواصل عبره"></label>
        <label>التخصص المطلوب<select name="specialty" required><option value="">اختر التخصص</option><option>طب عام</option><option>الأطفال</option><option>النساء والتوليد</option><option>القلب</option><option>الجلدية</option><option>العيون</option><option>الأسنان</option><option>الصحة النفسية</option><option>استفسار دوائي</option><option>تخصص آخر</option></select></label>
        <label>وصف مختصر للطلب (اختياري)<textarea name="message" maxlength="700" placeholder="اكتب وصفاً عاماً دون أرقام هوية أو بيانات شديدة الحساسية"></textarea></label>
        <div class="medical-warning">هذه الخدمة لاستقبال طلب التواصل فقط وليست تشخيصاً أو علاجاً فورياً. لا ترفع تقارير أو صوراً طبية هنا. في الحالات الطارئة توجّه فوراً إلى أقرب قسم طوارئ أو اتصل بخدمات الإسعاف المحلية.</div>
        <div class="medical-actions"><button class="primary" type="submit">إرسال طلب الاستشارة</button><button class="soft" type="button" onclick="closeModal()">إلغاء</button></div>
      </form>`;
    if(typeof window.openModal==='function') window.openModal('طلب استشارة طبية',body);
    else alert('تعذر فتح نموذج الاستشارة حالياً. حاول مرة أخرى.');
    const form=document.getElementById('medicalConsultationForm');
    if(form) form.addEventListener('submit',function(e){
      e.preventDefault();
      const data=new FormData(form);
      const subject='طلب استشارة طبية - Tasahel Pro Max';
      const lines=['طلب استشارة طبية جديد','الاسم: '+data.get('name'),'وسيلة التواصل: '+data.get('contact'),'التخصص: '+data.get('specialty'),'الوصف: '+(data.get('message')||'غير مذكور'),'','يرجى التواصل مع مقدم الطلب.'];
      const url='mailto:Tasahelpromax@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(lines.join('\n'));
      window.location.href=url;
      if(typeof window.closeModal==='function') window.closeModal();
    });
  };
})();