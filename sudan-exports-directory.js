(()=>{'use strict';
const products=[
['الذهب','المعادن الثمينة','ذهب خام وسبائك وفق المواصفات والتصاريح.','تجهيز مستندات المصدر والامتثال والفحص وشهادة المنشأ.'],
['الثروة الحيوانية','حيوانات حية','أغنام وماعز وإبل وأبقار.','اشتراطات بيطرية وحجر صحي وشهادات صحية ومواصفات بلد الاستيراد.'],
['السمسم','محاصيل زيتية','سمسم أبيض وأحمر، خام أو منظف ومعبأ.','تحليل الرطوبة والشوائب والفرز والتعبئة وشهادة الصحة النباتية.'],
['حب البطيخ','بذور ومحاصيل','حب بطيخ للتجارة والتصنيع الغذائي.','تحديد الصنف والنظافة والرطوبة وبقايا المبيدات حسب السوق.'],
['الصمغ العربي','منتجات غابية','هشاب وطلح ودرجات خام أو منظفة ومفرزة.','تحديد النوع والدرجة والنقاء والتعبئة ومتطلبات الغذاء.'],
['القطن','محاصيل نقدية','قطن خام/بالات وفق المواصفات والعقود.','تحديد الطول والرتبة والرطوبة والتعبئة.'],
['الأعلاف','منتجات زراعية','برسيم ورودس وأعلاف مجففة ومكعبات عند توفرها.','تحليل البروتين والرطوبة وخلو الشحنات من الآفات.'],
['الفول السوداني','محاصيل زيتية','فول سوداني مقشور وزيت وكسب.','فحص الأفلاتوكسين والرطوبة والفرز والاشتراطات الصحية.'],
['الكبكبي والبقوليات','محاصيل غذائية','حمص وعدس وبقوليات أخرى.','الفرز والنقاوة والحجم والتعبئة وفحص الآفات.'],
['اللحوم والجلود','منتجات حيوانية','لحوم مبردة/مجمّدة وجلود نصف مصنعة.','اعتماد المسلخ وشهادات الحلال والبيطرة وسلسلة التبريد.'],
['المنتجات البترولية','طاقة','منتجات بترولية وفق التراخيص والعقود الرسمية.','تراخيص قطاع الطاقة، مواصفات السلامة والنقل والتصدير.'],
['المعادن الأخرى','معادن','معادن وخامات ومنتجات معدنية حسب الترخيص.','تحديد الخام وتحليل المختبر والتراخيص وشروط التصدير.']
].map(x=>({name:x[0],cat:x[1],desc:x[2],req:x[3]}));
const sources=[
{name:'الشركة الوطنية للخدمات التجارية (NTSC) – بنك الخرطوم',city:'الخرطوم – الواحة مول، الطابق الرابع، مكتب 401',phone:'+249156666504',email:'',products:'السمسم الأبيض والأحمر، الفول السوداني، زيت وكسب الفول، الذرة، الكبكبي، اللوبيا، الصمغ العربي، أعلاف البرسيم ورودس، الجلود نصف المصنعة.',url:'https://bankofkhartoum.com/sudan/bank/national-trading-services'},
{name:'وزارة التجارة والتموين / الجهات المختصة',city:'السودان – راجع القنوات الرسمية لاستخراج الاشتراطات والتصاريح',phone:'',email:'',products:'اللوائح والتراخيص والإجراءات الحكومية للتصدير حسب السلعة.',url:'https://mot.gov.sd/'}
];
function init(){if(document.getElementById('sudanExportsDirectory'))return;
const nav=document.querySelector('header.top nav');if(nav&&!nav.querySelector('[data-export-nav]')){let b=document.createElement('button');b.type='button';b.dataset.exportNav='1';b.textContent='🚢 صادرات السودان';b.addEventListener('click',()=>document.getElementById('sudanExportsDirectory').scrollIntoView({behavior:'smooth'}));nav.appendChild(b)}
const sec=document.createElement('section');sec.id='sudanExportsDirectory';sec.className='wrap';sec.innerHTML=`
<style>
#sudanExportsDirectory .ex-panel{background:white;border:1px solid var(--line);border-radius:18px;padding:19px;box-shadow:0 4px 16px #173c2510}
#sudanExportsDirectory .ex-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:16px}
#sudanExportsDirectory .ex-card{background:#fbfcfb;border:1px solid var(--line);border-radius:13px;padding:14px;min-width:0}
#sudanExportsDirectory .ex-card h3{margin:0 0 7px;color:var(--green);font-size:16px}
#sudanExportsDirectory .ex-card p{font-size:13px;line-height:1.8;color:var(--muted)}
#sudanExportsDirectory .ex-tag{display:inline-block;background:#edf4ef;color:var(--green);padding:5px 9px;border-radius:18px;font-size:11px;font-weight:bold;margin-bottom:8px}
#sudanExportsDirectory .ex-card a{color:#176348;font-size:12px;font-weight:bold}
#sudanExportsDirectory .ex-note{background:#fff7e6;border:1px solid #ecd9a9;padding:12px;border-radius:11px;font-size:12px;line-height:1.9;margin:14px 0}
#sudanExportsDirectory .ex-supplier{border:1px solid var(--line);padding:15px;border-radius:13px;margin-top:12px}
@media(max-width:700px){#sudanExportsDirectory .ex-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:450px){#sudanExportsDirectory .ex-grid{grid-template-columns:1fr}#sudanExportsDirectory .ex-panel{padding:13px}}
</style>
<div class="ex-panel">
<div class="section-head"><div><div class="eyebrow">Made in Sudan · Global Markets</div><h2>🚢 دليل صادرات السودان</h2><p class="muted">قائمة السلع السودانية القابلة للتصدير، تصنيفها ومتطلبات التجهيز الأولية.</p></div><div class="market-clock">بيانات إحصائية منشورة حتى سبتمبر 2026</div></div>
<div class="ex-note"><b>مؤشرات الصادرات الرسمية:</b> سجل موجز بنك السودان المركزي للفترة يناير–سبتمبر 2026 صادرات الذهب والمنتجات البترولية والثروة الحيوانية والسمسم وحب البطيخ والصادرات الزراعية والقطن والصمغ العربي والأعلاف ضمن أبرز البنود. البيانات أولية وليست عرضاً تجارياً أو ضماناً لتوافر السلعة حالياً.</div>
<input class="field" id="exportSearch" placeholder="ابحث عن سلعة أو قطاع تصدير" aria-label="البحث في صادرات السودان">
<div class="ex-grid" id="exportProducts"></div>
<h2 style="margin-top:28px">🏢 جهات وشركات للتواصل التجاري</h2>
<div id="exportSuppliers"></div>
<div class="ex-note"><b>قبل توقيع أي عقد تصدير:</b> تحقق من السماح بتصدير السلعة في الوقت الحالي، والتراخيص والموافقات المطلوبة، وشهادة المنشأ، والفحص البيطري أو النباتي، ومتطلبات بلد الاستيراد، والعقوبات والامتثال المصرفي. لا تدفع لوسيط غير متحقق منه ولا تعتمد على هذا الدليل بديلاً عن الجهات الرسمية أو المستشار الجمركي.</div>
<p class="muted">مصادر البيانات: <a href="https://cbos.gov.sd/sites/default/files/q_3_sta_dig_2026.pdf" target="_blank" rel="noopener">بنك السودان المركزي – إحصاءات التجارة الخارجية 2026</a> · <a href="https://bankofkhartoum.com/sudan/bank/national-trading-services" target="_blank" rel="noopener">الشركة الوطنية للخدمات التجارية</a> · <a href="https://www.promoteglobal.org/explore/sudan/export" target="_blank" rel="noopener">دليل التصدير والأسواق</a></p>
</div>`;
const foot=document.querySelector('footer');if(foot)foot.parentNode.insertBefore(sec,foot);else document.body.appendChild(sec);
function draw(){let q=document.getElementById('exportSearch').value.trim().toLowerCase();document.getElementById('exportProducts').innerHTML=products.filter(p=>(p.name+' '+p.cat+' '+p.desc).toLowerCase().includes(q)).map(p=>'<article class="ex-card"><span class="ex-tag">'+p.cat+'</span><h3>'+p.name+'</h3><p>'+p.desc+'</p><p><b>متطلبات أولية:</b> '+p.req+'</p></article>').join('')||'<div class="empty">لا توجد نتائج مطابقة.</div>'}
document.getElementById('exportSearch').addEventListener('input',draw);draw();
document.getElementById('exportSuppliers').innerHTML=sources.map(s=>'<article class="ex-supplier"><h3>'+s.name+'</h3><p class="muted">📍 '+s.city+'</p><p>'+s.products+'</p>'+(s.phone?'<p>☎ '+s.phone+'</p><a href="tel:'+s.phone+'">اتصال</a> · ':'')+'<a href="'+s.url+'" target="_blank" rel="noopener">الموقع والتفاصيل ↗</a></article>').join('');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();