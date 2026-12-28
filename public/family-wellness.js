(() => {
'use strict';
const services = [
 {id:'pregnancy',icon:'🤰',title:'رعاية الحوامل والأمومة',desc:'متابعة الحمل والتغذية والاستعداد للولادة.',items:['متابعة زيارات الحمل والفحوصات مع الطبيبة.','إرشادات غذائية عامة ومكملات الحمل حسب وصف الطبيبة.','حساب موعد الولادة المتوقع ومتابعة نمو الجنين.','التوعية بالتطعيمات والرضاعة ورعاية ما بعد الولادة.'],warning:'النزيف أو الألم الشديد أو الصداع الشديد أو تشوش الرؤية أو قلة حركة الجنين تستدعي تقييماً طبياً عاجلاً.'},
 {id:'mental',icon:'🧠',title:'الإرشاد النفسي والتوعية',desc:'التعامل مع القلق والضغوط وطلب الدعم المختص.',items:['معلومات عن القلق والاكتئاب والضغوط النفسية.','مهارات الاسترخاء والنوم وتنظيم الحياة اليومية.','إرشاد أسري ودعم الأطفال والمراهقين.','طلب المساعدة من اختصاصي نفسي مؤهل.'],warning:'إذا وُجد خطر فوري لإيذاء النفس أو الآخرين، اطلب المساعدة الطارئة من أقرب مرفق صحي أو شخص موثوق فوراً.'},
 {id:'addiction',icon:'🫶',title:'الإقلاع عن المخدرات ومكافحة الإدمان',desc:'التعافي بإشراف طبي ودعم نفسي وأسري.',items:['التعرف على علامات الاعتماد والإدمان دون وصم.','وضع خطة علاج فردية مع طبيب أو مركز تأهيل مرخص.','الدعم النفسي والسلوكي ومجموعات التعافي.','خطة للوقاية من الانتكاسة ومساندة الأسرة.'],warning:'لا توقف الكحول أو المهدئات أو الأدوية المسببة للاعتماد فجأة دون إشراف طبي؛ قد تظهر أعراض انسحاب خطيرة. لا تستخدم أدوية أو خلطات من دون وصفة.'},
 {id:'children',icon:'🧒',title:'تغذية الأطفال والرعاية الصحية',desc:'التغذية والنمو والتطعيمات والرعاية حسب العمر.',items:['الرضاعة الطبيعية الحصرية خلال أول 6 أشهر متى أمكن.','بدء الأغذية التكميلية المناسبة من عمر 6 أشهر مع استمرار الرضاعة.','تنويع الطعام ومتابعة الوزن والطول على مخططات النمو.','الالتزام بجدول التطعيمات ومراجعة الطبيب عند المرض.'],warning:'صعوبة التنفس أو الخمول الشديد أو الجفاف أو التشنجات أو عدم القدرة على الرضاعة تستدعي رعاية عاجلة.'},
 {id:'fitness',icon:'🏃',title:'التخسيس واللياقة والرياضة',desc:'نشاط بدني وتغذية متوازنة دون حميات قاسية.',items:['اختيار أهداف تدريجية واقعية وتجنب التجويع.','زيادة الحركة والمشي وتمارين القوة وفق القدرة.','شرب الماء والنوم الكافي وتناول وجبات متنوعة.','استشارة مختص قبل التمارين عند وجود مرض مزمن أو حمل.'],warning:'تجنب حبوب التخسيس والخلطات المجهولة والصيام القاسي. أوقف التمرين واطلب التقييم عند ألم الصدر أو الإغماء أو ضيق النفس غير المعتاد.'},
 {id:'women-safety',icon:'🛡️',title:'مناهضة العنف ضد المرأة والحماية',desc:'التوعية والخصوصية والوصول الآمن إلى الدعم.',items:['التعرف على العنف الجسدي والنفسي والاقتصادي والرقمي.','التخطيط للسلامة وطلب مساعدة شخص موثوق عند الإمكان.','التوجيه إلى خدمات صحية ونفسية وقانونية موثوقة بعد التحقق منها.','احترام قرار الناجية وخصوصيتها وعدم مشاركة بياناتها دون موافقتها.'],warning:'إذا كان الخطر وشيكاً، انتقلي إلى مكان آمن إن أمكن واطلبي مساعدة الطوارئ أو شخص موثوق. استخدمي جهازاً آمناً إذا كان الهاتف مراقباً.'},
 {id:'women-health',icon:'🌸',title:'صحة المرأة والحيض والالتهابات والهرمونات',desc:'توعية حول الدورة والغدة والهرمونات وصحة الجهاز التناسلي.',items:['اضطرابات الدورة وآلامها وغزارتها أو انقطاعها.','التوعية بالالتهابات النسائية وتجنب الغسولات والخلطات المهبلية.','الغدة الدرقية واضطرابات الهرمونات وتكيس المبايض.','التعريف بالفحوصات التي قد تطلبها الطبيبة حسب الأعراض.'],warning:'الحمى مع ألم الحوض أو النزيف الشديد أو الألم الحاد أو احتمال الحمل مع ألم/نزيف يتطلب تقييماً طبياً عاجلاً. لا تستخدمي مضاداً حيوياً أو علاجاً مهبلياً دون تشخيص.'},
 {id:'fertility',icon:'🤍',title:'تأخر الإنجاب والخصوبة',desc:'معلومات للزوجين عن التقييم والفحوصات وخيارات العلاج.',items:['تقييم صحة الزوجين معاً وعدم تحميل المسؤولية لطرف واحد.','قد يشمل التقييم التبويض والرحم والأنابيب وتحليل السائل المنوي.','اختيار الفحوصات والعلاج حسب العمر والتاريخ الصحي والنتائج.','التوعية بخيارات علاج الخصوبة والدعم النفسي والأسري.'],warning:'تأخر الحمل لا يعني استحالة الإنجاب. لا توجد وصفة أو مكملات مضمونة للحمل؛ راجعا اختصاصي الخصوبة لتحديد الخطوة المناسبة.'},
 {id:'community',icon:'🤝',title:'الدعم الأسري والمجتمعي',desc:'التوعية والإحالة إلى الجهات المتخصصة عند توفر بيانات موثقة.',items:['إرشادات التواصل الأسري واحترام الخصوصية.','معلومات توعوية للشباب والأسر ومقدمي الرعاية.','إضافة بيانات الجمعيات والمراكز بعد التحقق من الاسم والعنوان ووسيلة الاتصال.','إتاحة مسار واضح لطلب تحديث بيانات الجهات.'],warning:'لا تُعرض جهة أو رقم هاتف على أنه موثوق قبل التحقق من صحته وموافقته على نشر البيانات.'}
];
function addStyles(){
 if(document.getElementById('familyWellnessStyles')) return;
 const style=document.createElement('style');style.id='familyWellnessStyles';
 style.textContent='#familyWellness{max-width:1180px;margin:26px auto;padding:0 17px}#familyWellness .fw-panel{background:#fff;border:1px solid var(--line,#e4ebe5);border-radius:18px;padding:20px;box-shadow:0 4px 16px #173c2510}#familyWellness .fw-head{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}#familyWellness h2{margin:6px 0;color:var(--green,#123b30)}#familyWellness .fw-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:17px}#familyWellness .fw-card{background:#fbfcfb;border:1px solid var(--line,#e4ebe5);border-radius:14px;padding:15px;min-width:0}#familyWellness .fw-card h3{font-size:16px;margin:8px 0;color:var(--green,#123b30)}#familyWellness .fw-card p{font-size:13px;line-height:1.8;color:var(--muted,#718078);min-height:45px}#familyWellness .fw-card button{width:100%;background:#1f654d;color:white;min-height:44px}#familyWellness .fw-icon{font-size:26px}#familyWellness .fw-modal{display:none;position:fixed;inset:0;background:#071b15bb;z-index:1000;align-items:center;justify-content:center;padding:12px}#familyWellness .fw-modal.open{display:flex}#familyWellness .fw-dialog{background:#fff;color:#182820;border-radius:17px;padding:19px;width:min(620px,100%);max-height:90vh;overflow:auto}#familyWellness .fw-dialog h3{margin:0 0 12px}#familyWellness .fw-dialog li{line-height:1.9;margin:5px 0}#familyWellness .fw-warning{background:#fff7e6;border:1px solid #ecd9a9;padding:12px;border-radius:10px;line-height:1.8;font-size:13px;margin-top:12px}#familyWellness .fw-close{background:#edf4ef;color:#123b30}#familyWellness .fw-disclaimer{font-size:12px;line-height:1.9;color:var(--muted,#718078);margin-top:14px}@media(max-width:760px){#familyWellness .fw-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:520px){#familyWellness{padding:0 10px}#familyWellness .fw-panel{padding:13px}#familyWellness .fw-grid{grid-template-columns:1fr}#familyWellness .fw-card p{min-height:0}}';
 document.head.append(style);
}
function openService(id){
 const item=services.find(x=>x.id===id);if(!item)return;
 const modal=document.getElementById('fwModal'), body=document.getElementById('fwModalBody');
 body.replaceChildren();
 const title=document.createElement('h3');title.textContent=item.icon+' '+item.title;body.append(title);
 const intro=document.createElement('p');intro.textContent=item.desc;body.append(intro);
 const list=document.createElement('ul');item.items.forEach(t=>{const li=document.createElement('li');li.textContent=t;list.append(li)});body.append(list);
 const warning=document.createElement('div');warning.className='fw-warning';warning.textContent=item.warning;body.append(warning);
 modal.classList.add('open');modal.setAttribute('aria-hidden','false');
}
function addSudanFlag(){
 if(document.getElementById('tasahelSudanFlag'))return;
 if(!document.getElementById('tasahelSudanFlagStyles')){
  const style=document.createElement('style');style.id='tasahelSudanFlagStyles';
  style.textContent=`
  #tasahelSudanFlag{position:fixed;left:12px;top:118px;z-index:80;width:78px;height:60px;pointer-events:none;filter:drop-shadow(0 4px 5px #0004)}
  #tasahelSudanFlag .tsf-pole{position:absolute;left:5px;top:0;width:4px;height:58px;background:linear-gradient(90deg,#777,#eee,#777);border-radius:4px}
  #tasahelSudanFlag .tsf-cloth{position:absolute;left:9px;top:3px;width:66px;height:44px;overflow:hidden;transform-origin:left center;animation:tsfWave 2.2s ease-in-out infinite;background:linear-gradient(to bottom,#d71920 0 33.33%,#fff 33.33% 66.66%,#050505 66.66% 100%);border-radius:1px 9px 5px 1px;box-shadow:inset -7px 0 9px #0002}
  #tasahelSudanFlag .tsf-cloth:before{content:"";position:absolute;inset:0 auto 0 0;width:42%;background:#087a3d;clip-path:polygon(0 0,100% 50%,0 100%)}
  @keyframes tsfWave{0%,100%{transform:perspective(100px) rotateY(-8deg) skewY(1deg);border-radius:1px 8px 5px 1px}50%{transform:perspective(100px) rotateY(13deg) skewY(-3deg);border-radius:1px 13px 3px 1px}}
  @media(prefers-reduced-motion:reduce){#tasahelSudanFlag .tsf-cloth{animation:none}}
  @media(max-width:600px){#tasahelSudanFlag{top:112px;left:7px;transform:scale(.82);transform-origin:top left}}
  `;
  document.head.append(style);
 }
 const flag=document.createElement('div');flag.id='tasahelSudanFlag';flag.setAttribute('role','img');flag.setAttribute('aria-label','علم السودان يرفرف');
 const pole=document.createElement('span');pole.className='tsf-pole';
 const cloth=document.createElement('span');cloth.className='tsf-cloth';
 flag.append(pole,cloth);document.body.append(flag);
}
function build(){
 if(document.getElementById('familyWellness')){addSudanFlag();return;}
 addStyles();
 addSudanFlag();
 const section=document.createElement('section');section.id='familyWellness';
 section.innerHTML='<div class="fw-panel"><div class="fw-head"><div><span class="muted">HEALTH • FAMILY • COMMUNITY</span><h2>🌿 الصحة والأسرة والمجتمع</h2><p class="muted">بوابة للتوعية والإرشاد والوصول إلى الدعم المتخصص.</p></div></div><div class="fw-grid" id="fwGrid"></div><p class="fw-disclaimer">المحتوى للتثقيف العام ولا يُعد تشخيصاً أو بديلاً عن الطبيب أو الاختصاصي. لا تُجمع معلومات صحية حساسة عبر هذا القسم. ستُضاف بيانات المراكز وأرقام التواصل فقط بعد التحقق منها.</p></div><div class="fw-modal" id="fwModal" aria-hidden="true" role="dialog" aria-modal="true" aria-label="تفاصيل الخدمة"><div class="fw-dialog"><div id="fwModalBody"></div><button type="button" class="fw-close" id="fwClose">إغلاق</button></div></div>';
 const grid=section.querySelector('#fwGrid');
 services.forEach(item=>{const card=document.createElement('article');card.className='fw-card';const icon=document.createElement('div');icon.className='fw-icon';icon.textContent=item.icon;const h=document.createElement('h3');h.textContent=item.title;const p=document.createElement('p');p.textContent=item.desc;const b=document.createElement('button');b.type='button';b.textContent='عرض الإرشادات';b.addEventListener('click',()=>openService(item.id));card.append(icon,h,p,b);grid.append(card)});
 const anchor=document.querySelector('.quick-access');
 if(anchor&&anchor.parentNode)anchor.insertAdjacentElement('afterend',section);
 else {const hero=document.querySelector('.hero');if(hero&&hero.parentNode)hero.insertAdjacentElement('afterend',section);else document.body.insertBefore(section,document.body.firstChild)}
 const modal=section.querySelector('#fwModal');
 section.querySelector('#fwClose').addEventListener('click',()=>{modal.classList.remove('open');modal.setAttribute('aria-hidden','true')});
 modal.addEventListener('click',e=>{if(e.target===modal){modal.classList.remove('open');modal.setAttribute('aria-hidden','true')}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('open')){modal.classList.remove('open');modal.setAttribute('aria-hidden','true')}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();