(function(){
'use strict';
const hospitals=[
{name:'مستشفى ابن سينا التخصصي',city:'الخرطوم',state:'ولاية الخرطوم',area:'شارع محمد نجيب، الخرطوم',hours:'تحقق من دوام الاستقبال والطوارئ',phone:'+249 92 566 7967'},
{name:'مستشفى الفيصل التخصصي',city:'الخرطوم',state:'ولاية الخرطوم',area:'شارع الإسبتالية، حي الشاطئ، الخرطوم',hours:'تحقق من دوام الاستقبال والطوارئ',phone:'+249 15 577 1000'},
{name:'مستشفى فضيل',city:'الخرطوم',state:'ولاية الخرطوم',area:'وسط الخرطوم، شارع الحوادث',hours:'تحقق من دوام الاستقبال والطوارئ',phone:'+249 18 376 6661'},
{name:'مستشفى جبرة للطوارئ والإصابات',city:'الخرطوم',state:'ولاية الخرطوم',area:'جبرة، جنوب الخرطوم',hours:'الطوارئ: تحقق هاتفياً من الاستقبال',phone:'+249 96 457 8595'},
{name:'مستشفى إبراهيم مالك التعليمي',city:'الخرطوم',state:'ولاية الخرطوم',area:'شارع أفريقيا، شرق الخرطوم، الصحافة',hours:'تحقق من دوام الاستقبال والطوارئ',phone:'+249 18 342 8245'},
{name:'مستشفى بشائر الجامعي',city:'الخرطوم',state:'ولاية الخرطوم',area:'مايو، جنوب الخرطوم',hours:'تحقق من دوام الاستقبال والطوارئ',phone:'+249 92 561 4614'},
{name:'مستشفى المودة الطبي',city:'الخرطوم',state:'ولاية الخرطوم',area:'شارع 21 أكتوبر، الخرطوم',hours:'تحقق من دوام الاستقبال والطوارئ',phone:'+249 18 377 1006'},
{name:'المستشفى التركي',city:'الخرطوم',state:'ولاية الخرطوم',area:'الكلاكلة، جنوب الخرطوم',hours:'تحقق من دوام الاستقبال والطوارئ',phone:'+249 11 444 4181'},
{name:'مدينة البراحة الطبية',city:'الخرطوم بحري',state:'ولاية الخرطوم',area:'شارع البراحة، الخرطوم بحري',hours:'تحقق من دوام الاستقبال والطوارئ',phone:''},
{name:'مستشفى الرباط الجامعي',city:'الخرطوم',state:'ولاية الخرطوم',area:'بري، شارع النيل، الخرطوم',hours:'تحقق من دوام الاستقبال والطوارئ',phone:''},
{name:'مستشفى أم درمان التعليمي',city:'أم درمان',state:'ولاية الخرطوم',area:'شارع الموردة، أم درمان',hours:'مدرج في الخرائط 24 ساعة؛ يرجى التأكد',phone:''},
{name:'مستشفى النو التعليمي',city:'أم درمان',state:'ولاية الخرطوم',area:'الثورة، أم درمان',hours:'الطوارئ على مدار الساعة وفق مصادر طبية؛ اتصل للتأكد',phone:''},
{name:'مستشفى الولادة أم درمان (الدايات)',city:'أم درمان',state:'ولاية الخرطوم',area:'الموردة، أم درمان',hours:'مدرج في الخرائط 24 ساعة؛ تحقق من أقسام الولادة',phone:'+249 12 014 3411'},
{name:'المستشفى السعودي للنساء والتوليد',city:'أم درمان',state:'ولاية الخرطوم',area:'الثورة، أم درمان',hours:'تحقق من استقبال الحالات والعيادات',phone:'+249 90 553 5038'},
{name:'مستشفى البلك للأطفال',city:'أم درمان',state:'ولاية الخرطوم',area:'الثورة، أم درمان',hours:'مدرج في الخرائط 24 ساعة؛ تحقق من توفر خدمات الأطفال',phone:''},
{name:'مستشفى الصداقة السوداني الصيني',city:'أم درمان',state:'ولاية الخرطوم',area:'بالقرب من السوق الشعبي، أم درمان',hours:'افتتحت المرحلة الأولى؛ تحقق من القسم العامل',phone:'+249 15 588 0071'},
{name:'مستشفى علياء التخصصي 1',city:'أم درمان',state:'ولاية الخرطوم',area:'قرب جسر النيل الأبيض، أم درمان',hours:'مدرج في الخرائط 24 ساعة؛ تحقق هاتفياً',phone:'+249 18 755 2640'},
{name:'مستشفى علياء التخصصي 2',city:'أم درمان',state:'ولاية الخرطوم',area:'أم درمان، الرمز المكاني JF7M+9XQ',hours:'مدرج في الخرائط 24 ساعة؛ تحقق هاتفياً',phone:'+249 18 755 2071'},
{name:'مستشفى أمبدة النموذجي التعليمي',city:'أم درمان',state:'ولاية الخرطوم',area:'أمبدة، قرب سوق ليبيا، أم درمان',hours:'مدرج في الخرائط 24 ساعة؛ تحقق هاتفياً',phone:''},
{name:'مستشفى الروضة',city:'أم درمان',state:'ولاية الخرطوم',area:'حي الروضة، شارع الوادي، أم درمان',hours:'الطوارئ مدرجة 24 ساعة؛ تحقق هاتفياً',phone:''},
{name:'مستشفى طيبة',city:'أم درمان',state:'ولاية الخرطوم',area:'الثورة، أم درمان',hours:'مدرج في الخرائط 24 ساعة؛ تحقق هاتفياً',phone:'+249 15 783 4240'},
{name:'مستشفى طب المناطق الحارة التعليمي',city:'أم درمان',state:'ولاية الخرطوم',area:'الملازمين، أم درمان',hours:'مدرج في الخرائط 24 ساعة؛ تحقق من توفر التخصص',phone:''},
{name:'مستشفى الأبيض التعليمي',city:'الأبيض',state:'ولاية شمال كردفان',area:'الأبيض، شمال كردفان',hours:'مذكور 24/7 في دليل منشآت؛ تحقق من التشغيل',phone:'+249 12 883 0221'},
{name:'مستشفى كسلا التعليمي',city:'كسلا',state:'ولاية كسلا',area:'وسط مدينة كسلا',hours:'24 ساعة حسب دليل وزارة الصحة بالولاية؛ تحقق هاتفياً',phone:'+249 99 920 3023'},
{name:'مستشفى بورتسودان التعليمي',city:'بورتسودان',state:'ولاية البحر الأحمر',area:'وسط بورتسودان',hours:'مدرج 24 ساعة؛ تحقق من الأقسام العاملة',phone:''},
{name:'مستشفى الأمير عثمان دقنة المرجعي',city:'بورتسودان',state:'ولاية البحر الأحمر',area:'بورتسودان',hours:'مدرج 24 ساعة؛ تحقق هاتفياً',phone:''},
{name:'مستشفى ود مدني لأمراض وجراحة القلب',city:'ود مدني',state:'ولاية الجزيرة',area:'قرب كبري حنتوب، ود مدني',hours:'مدرج 24 ساعة؛ تحقق من العيادات والخدمات',phone:'+249 15 775 0895'},
{name:'مستشفى سنار التعليمي',city:'سنار',state:'ولاية سنار',area:'مدينة سنار',hours:'يرجى التأكد من دوام الطوارئ والأقسام',phone:''},
{name:'مستشفى القضارف التعليمي',city:'القضارف',state:'ولاية القضارف',area:'مدينة القضارف',hours:'يرجى التأكد من دوام الطوارئ والأقسام',phone:''},
{name:'مستشفى الدمازين التعليمي',city:'الدمازين',state:'ولاية النيل الأزرق',area:'مدينة الدمازين',hours:'يرجى التأكد من دوام الطوارئ والأقسام',phone:''},
{name:'مستشفى عطبرة التعليمي',city:'عطبرة',state:'ولاية نهر النيل',area:'مدينة عطبرة',hours:'يرجى التأكد من دوام الطوارئ والأقسام',phone:''},
{name:'مستشفى دنقلا',city:'دنقلا',state:'الولاية الشمالية',area:'مدينة دنقلا',hours:'يرجى التأكد من دوام الطوارئ والأقسام',phone:''},
{name:'مستشفى كوستي التعليمي',city:'كوستي',state:'ولاية النيل الأبيض',area:'مدينة كوستي',hours:'مذكور 24/7 في دليل صحي؛ تحقق هاتفياً',phone:''},
{name:'مستشفى ربك',city:'ربك',state:'ولاية النيل الأبيض',area:'مدينة ربك',hours:'مواعيد منشورة 8 صباحاً–6 مساءً؛ تحقق قبل الزيارة',phone:''},
{name:'مستشفى الجنينة التعليمي',city:'الجنينة',state:'ولاية غرب دارفور',area:'مدينة الجنينة',hours:'حالة التشغيل متغيرة؛ اتصل بالجهات الصحية المحلية أولاً',phone:''},
{name:'مستشفى نيالا التعليمي',city:'نيالا',state:'ولاية جنوب دارفور',area:'مدينة نيالا',hours:'مدرج 24/7 مع تشغيل جزئي في دليل صحي؛ تحقق أولاً',phone:''},
{name:'مستشفى زالنجي التعليمي',city:'زالنجي',state:'ولاية وسط دارفور',area:'مدينة زالنجي',hours:'تشغيل جزئي ومواعيد منشورة 8 صباحاً–4 مساءً؛ تحقق أولاً',phone:''},
{name:'مستشفى كادوقلي',city:'كادوقلي',state:'ولاية جنوب كردفان',area:'مدينة كادوقلي',hours:'تشغيل محدود وفق دليل صحي؛ تحقق قبل التوجه',phone:''},
{name:'مستشفى الدلنج',city:'الدلنج',state:'ولاية جنوب كردفان',area:'مدينة الدلنج',hours:'حالة التشغيل محدودة وفق دليل صحي؛ تحقق أولاً',phone:''},
{name:'مستشفى أبو جبيهة',city:'أبو جبيهة',state:'ولاية جنوب كردفان',area:'مدينة أبو جبيهة',hours:'تحقق من ساعات العمل والخدمات',phone:''},
{name:'مستشفى أم روابة',city:'أم روابة',state:'ولاية شمال كردفان',area:'مدينة أم روابة',hours:'مدرج 24/7 في دليل صحي؛ تحقق هاتفياً',phone:''},
{name:'مستشفى الفولة',city:'الفولة',state:'ولاية غرب كردفان',area:'مدينة الفولة',hours:'حالة التشغيل محدودة وفق دليل صحي؛ تحقق أولاً',phone:''},
{name:'مستشفى الدلنج المرجعي',city:'الدلنج',state:'ولاية جنوب كردفان',area:'مدينة الدلنج',hours:'تحقق من توفر الخدمة قبل الذهاب',phone:''}
];
const states=['ولاية الخرطوم','ولاية الجزيرة','ولاية النيل الأبيض','ولاية النيل الأزرق','ولاية سنار','ولاية القضارف','ولاية كسلا','ولاية البحر الأحمر','ولاية نهر النيل','الولاية الشمالية','ولاية شمال كردفان','ولاية جنوب كردفان','ولاية غرب كردفان','ولاية شرق دارفور','ولاية جنوب دارفور','ولاية وسط دارفور','ولاية غرب دارفور','ولاية شمال دارفور'];
const root=document.getElementById('khartoumHospitalsDirectory');if(!root)return;
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
root.innerHTML='<div class="market-card"><div class="section-head"><div><span class="quick-kicker">SUDAN HOSPITALS DIRECTORY</span><h2>🏥 دليل المستشفيات في أم درمان وجميع ولايات السودان</h2><p class="muted">ابحث حسب الولاية أو المدينة أو اسم المستشفى، واعرض الموقع على الخريطة.</p></div><span class="promo-tag">18 ولاية</span></div><div class="kh-controls"><input id="khHospitalSearch" class="field" type="search" placeholder="ابحث باسم المستشفى أو المدينة"><select id="khHospitalState" class="field"><option value="">كل الولايات</option>'+states.map(s=>'<option>'+s+'</option>').join('')+'</select></div><div id="khHospitalCards" class="kh-grid"></div><p class="notice">تنبيه صحي: الدليل إرشادي وليس تأكيداً مباشراً بأن المستشفى يعمل الآن. ساعات العيادات قد تختلف عن الطوارئ، وقد تتغير الخدمات بسبب الظروف المحلية. اتصل بالمستشفى أو وزارة الصحة بالولاية قبل السفر، ولا تعتمد على الدليل وحده في الحالات الحرجة.</p><p class="market-note">المواقع تفتح بحثاً مباشراً باسم المستشفى والمدينة في خرائط Google. أرقام الهواتف لا تظهر إلا عندما توفر لها مصدر منشور.</p></div>';
const style=document.createElement('style');style.textContent='#khartoumHospitalsDirectory{max-width:1180px;margin:26px auto;padding:0 17px}.kh-controls{display:grid;grid-template-columns:2fr 1fr;gap:10px;margin:17px 0}.kh-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.kh-card{border:1px solid var(--line);border-radius:14px;padding:15px;background:#fbfcfb;min-width:0}.kh-card h3{margin:0 0 8px;color:var(--green);font-size:17px}.kh-card p{font-size:13px;line-height:1.85;margin:6px 0}.kh-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.kh-actions a{display:inline-block;background:#edf4ef;color:#176348;text-decoration:none;border-radius:9px;padding:10px;font-size:12px;font-weight:bold}.kh-empty{grid-column:1/-1;padding:20px;text-align:center;color:var(--muted)}@media(max-width:600px){#khartoumHospitalsDirectory{padding:0 10px}.kh-controls,.kh-grid{grid-template-columns:1fr}}';document.head.appendChild(style);
const search=root.querySelector('#khHospitalSearch'),state=root.querySelector('#khHospitalState'),cards=root.querySelector('#khHospitalCards');
function render(){const q=search.value.trim().toLowerCase(),s=state.value;const rows=hospitals.filter(h=>(!q||(h.name+' '+h.city+' '+h.area+' '+h.state).toLowerCase().includes(q))&&(!s||h.state===s));cards.innerHTML=rows.length?rows.map(h=>{const map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(h.name+' '+h.area+' Sudan');return '<article class="kh-card"><h3>🏥 '+esc(h.name)+'</h3><p><b>الولاية:</b> '+esc(h.state)+'</p><p><b>المدينة والموقع:</b> '+esc(h.city)+' — '+esc(h.area)+'</p><p><b>🕒 ساعات العمل:</b> '+esc(h.hours)+'</p>'+(h.phone?'<p><b>☎️ الهاتف المنشور:</b> '+esc(h.phone)+'</p>':'')+'<div class="kh-actions"><a href="'+map+'" target="_blank" rel="noopener">📍 عرض الموقع على الخريطة</a>'+(h.phone?'<a href="tel:'+esc(h.phone.replace(/[^+0-9]/g,''))+'">اتصال</a>':'')+'</div></article>'}).join(''):'<div class="kh-empty">لا توجد نتائج مطابقة.</div>'}search.addEventListener('input',render);state.addEventListener('change',render);render();
})();