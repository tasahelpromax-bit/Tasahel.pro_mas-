(function(){
 const root=document.getElementById('sudanTelecomDirectory');if(!root)return;
 const providers=[
  {name:'زين السودان',tag:'Zain Sudan',emoji:'📱',codes:[
   {label:'قائمة الخدمات الذاتية',code:'*123#',note:'القائمة الرئيسية للخدمات الذاتية.'},
   {label:'الاستعلام عن الرصيد',code:'*888#',note:'رمز رصيد زين المدرج للشبكة.'}
  ],url:'https://www.sd.zain.com/'},
  {name:'سوداني',tag:'Sudani',emoji:'📶',codes:[
   {label:'الاستعلام عن الرصيد',code:'*222#',note:'رمز رسمي للاستعلام عن الرصيد.'},
   {label:'قائمة/باقات الإنترنت',code:'*4#',note:'استعراض باقات الإنترنت المتاحة.'},
   {label:'قائمة الباقات والخدمات',code:'*6#',note:'للاشتراك أو إهداء الباقات حسب نوع الخط.'},
   {label:'تحويل الرصيد',code:'*303*المبلغ*رقم_المستلم*0000#',note:'استبدل الحقول ببيانات التحويل الصحيحة قبل الاتصال.'},
   {label:'اتصال على حساب المستلم',code:'*0*رقم_المستلم#',note:'تُحسب تكلفة المكالمة على المستلم إذا كانت الخدمة متاحة.'}
  ],url:'https://sudani.sd/en/'},
  {name:'MTN السودان',tag:'MTN Sudan',emoji:'🌐',codes:[
   {label:'قائمة باقات الإنترنت',code:'*3#',note:'القائمة الرسمية لاستعراض باقات الإنترنت.'},
   {label:'إنترنت 100MB يومياً',code:'*123*1#',note:'تحقق من السعر والصلاحية الظاهرين قبل التأكيد.'},
   {label:'إنترنت 1GB يومياً',code:'*123*11#',note:'تحقق من السعر والصلاحية الظاهرين قبل التأكيد.'},
   {label:'إنترنت 3GB يومياً',code:'*123*333#',note:'تحقق من السعر والصلاحية الظاهرين قبل التأكيد.'},
   {label:'إنترنت 1.5GB أسبوعياً',code:'*123*2#',note:'تحقق من السعر والصلاحية الظاهرين قبل التأكيد.'},
   {label:'إنترنت 10GB شهرياً',code:'*123*10#',note:'تحقق من السعر والصلاحية الظاهرين قبل التأكيد.'}
  ],url:'https://www.mtn.sd/personal-services/S-internet'}
 ];
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const css=document.createElement('style');css.textContent=`
 #sudanTelecomDirectory{max-width:1180px;margin:22px auto;padding:0 17px;scroll-margin-top:18px}
 .telecom-shell{background:#fff;border:1px solid #e4ebe5;border-radius:17px;padding:18px;box-shadow:0 4px 16px #173c2510}
 .telecom-providers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:15px}
 .telecom-provider{border:1px solid #e4ebe5;border-radius:14px;padding:14px;background:#fbfdfb;min-width:0}
 .telecom-provider h3{margin:0 0 4px;color:#123b30}.telecom-code{display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:1px solid #e8eee9;padding:11px 0;flex-wrap:wrap}
 .telecom-code strong{direction:ltr;unicode-bidi:isolate;font-family:monospace;font-size:16px;color:#1f654d}
 .telecom-code small{display:block;color:#718078;line-height:1.7;margin-top:4px}
 .telecom-copy{background:#edf4ef;color:#123b30;padding:8px 11px;min-height:38px}
 .telecom-note{background:#fff7e6;border:1px solid #ecd9a9;border-radius:10px;padding:11px;line-height:1.8;font-size:12px;margin-top:14px}
 .telecom-links{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.telecom-links a{color:#1f654d;font-weight:700}
 @media(max-width:760px){.telecom-providers{grid-template-columns:1fr}.telecom-code{align-items:flex-start}}
 `;document.head.appendChild(css);
 root.innerHTML='<div class="telecom-shell"><div class="section-head"><div><h2>📶 شركات الاتصالات ورموز الخدمات في السودان</h2><p class="muted">أكواد مختصرة للرصيد والإنترنت وتحويل الرصيد، مع إمكانية نسخ الرمز.</p></div></div><div class="telecom-providers">'+providers.map((p,i)=>'<article class="telecom-provider"><h3>'+p.emoji+' '+esc(p.name)+'</h3><div class="muted">'+esc(p.tag)+'</div>'+p.codes.map((c,j)=>'<div class="telecom-code"><div><b>'+esc(c.label)+'</b><br><strong>'+esc(c.code)+'</strong><small>'+esc(c.note)+'</small></div><button class="telecom-copy" type="button" data-provider="'+i+'" data-code="'+j+'">نسخ الرمز</button></div>').join('')+'<div class="telecom-links"><a href="'+p.url+'" target="_blank" rel="noopener noreferrer">الموقع الرسمي للشركة ↗</a></div></article>').join('')+'</div><div class="telecom-note">تنبيه: قد تتغير الرموز أو تتوقف بعض الخدمات حسب نوع الشريحة والمنطقة والعروض. راجع القائمة التي تظهر على هاتفك وتأكد من السعر قبل تأكيد أي اشتراك. الرموز المعروضة دليل إرشادي وليست ضماناً لتوفر الخدمة في كل وقت.</div><p class="muted" style="margin-top:10px">المراجع: المواقع الرسمية للشركات، مع دليل رموز الشبكات المنشور لشبكات السودان.</p></div>';
 root.addEventListener('click',async e=>{const b=e.target.closest('[data-provider][data-code]');if(!b)return;const p=providers[Number(b.dataset.provider)],c=p&&p.codes[Number(b.dataset.code)];if(!c)return;try{await navigator.clipboard.writeText(c.code);b.textContent='تم النسخ ✓';setTimeout(()=>b.textContent='نسخ الرمز',1600)}catch(_){b.textContent='حدد الرمز وانسخه';}});
})();