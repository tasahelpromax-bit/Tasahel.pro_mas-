(function(){
'use strict';
const hospitals=[
 {name:'مستشفى ابن سينا التخصصي',area:'شارع محمد نجيب، الخرطوم',hours:'24 ساعة يومياً وفق الدليل المنشور',phone:'+249 92 566 7967',status:'تحقق هاتفياً من استمرار التشغيل وتوفر القسم المطلوب.'},
 {name:'مستشفى الفيصل التخصصي',area:'شارع الإسبتالية، حي الشاطئ، الخرطوم',hours:'24 ساعة يومياً وفق الدليل المنشور',phone:'+249 15 577 1000',status:'مواعيد العيادات الخارجية قد تختلف عن الطوارئ.'},
 {name:'مستشفى فضيل',area:'وسط الخرطوم، شارع الحوادث',hours:'24 ساعة يومياً وفق الدليل المنشور',phone:'+249 18 376 6661',status:'اتصل قبل التوجه لتأكيد توفر الخدمة.'},
 {name:'مستشفى جبرة للطوارئ والإصابات',area:'جبرة، جنوب الخرطوم',hours:'الطوارئ: 24 ساعة يومياً وفق الدليل المنشور',phone:'+249 96 457 8595',status:'مخصص للطوارئ والإصابات؛ تحقق من توفر الخدمة.'},
 {name:'مستشفى إبراهيم مالك التعليمي',area:'شارع أفريقيا، شرق الخرطوم، الصحافة',hours:'24 ساعة يومياً وفق الدليل المنشور',phone:'+249 18 342 8245',status:'الخدمات والأقسام المتاحة قد تتغير؛ اتصل قبل الزيارة.'},
 {name:'مستشفى بشائر الجامعي',area:'مايو، جنوب الخرطوم',hours:'24 ساعة يومياً وفق الدليل المنشور',phone:'+249 92 561 4614',status:'تحقق من توفر العيادة أو التخصص المطلوب.'},
 {name:'مستشفى المودة الطبي',area:'شارع 21 أكتوبر، الخرطوم',hours:'24 ساعة يومياً وفق الدليل المنشور',phone:'+249 18 377 1006',status:'اتصل لتأكيد استقبال الحالات والخدمات.'},
 {name:'المستشفى التركي',area:'شارع المستشفى التركي، الكلاكلة، جنوب الخرطوم',hours:'24 ساعة يومياً وفق الدليل المنشور',phone:'+249 11 444 4181',status:'تأكد هاتفياً من عمل القسم المطلوب قبل التحرك.'},
 {name:'مدينة البراحة الطبية',area:'شارع البراحة، الخرطوم بحري',hours:'24 ساعة يومياً؛ الطوارئ على مدار الساعة وفق الدليل المنشور',phone:'',status:'تأكد من التشغيل الحالي وتوفر الخدمة قبل الذهاب.'},
 {name:'مستشفى الرباط الجامعي',area:'شارع النيل، بري، الخرطوم',hours:'24 ساعة يومياً وفق الدليل المنشور',phone:'',status:'تأكد من التشغيل الحالي وتوفر القسم المطلوب.'}
];
const root=document.getElementById('khartoumHospitalsDirectory');
if(!root)return;
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
root.innerHTML='<div class="market-card"><div class="section-head"><div><span class="quick-kicker">KHARTOUM HOSPITALS DIRECTORY</span><h2>🏥 دليل المستشفيات داخل ولاية الخرطوم</h2><p class="muted">العناوين ومعلومات الوصول وساعات استقبال الطوارئ المنشورة.</p></div><span class="promo-tag">دليل إرشادي</span></div><div class="kh-controls"><input id="khHospitalSearch" class="field" type="search" placeholder="ابحث باسم المستشفى أو المنطقة"><select id="khHospitalArea" class="field"><option value="">كل المناطق</option><option>الخرطوم</option><option>شرق الخرطوم</option><option>جنوب الخرطوم</option><option>الخرطوم بحري</option></select></div><div id="khHospitalCards" class="kh-grid"></div><p class="notice">تنبيه مهم: هذه المعلومات مجمعة من أدلة عامة وليست تأكيداً لحظياً بأن المستشفى يعمل الآن. قد تختلف ساعات العيادات والتخصصات عن دوام الطوارئ. اتصل بالمستشفى وتأكد من توفر الخدمة قبل الذهاب، خصوصاً في ظل تغير ظروف التشغيل في ولاية الخرطوم.</p><p class="market-note">تُفتح الخرائط عبر Google Maps. إذا لم يظهر الموقع الدقيق، استخدم اسم المستشفى والمنطقة الظاهرة في البطاقة للبحث.</p></div>';
const style=document.createElement('style');
style.textContent='#khartoumHospitalsDirectory{max-width:1180px;margin:26px auto;padding:0 17px}.kh-controls{display:grid;grid-template-columns:2fr 1fr;gap:10px;margin:17px 0}.kh-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.kh-card{border:1px solid var(--line);border-radius:14px;padding:15px;background:#fbfcfb;min-width:0}.kh-card h3{margin:0 0 8px;color:var(--green);font-size:17px}.kh-card p{font-size:13px;line-height:1.85;margin:6px 0}.kh-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.kh-actions a{display:inline-block;background:#edf4ef;color:#176348;text-decoration:none;border-radius:9px;padding:10px;font-size:12px;font-weight:bold}.kh-empty{grid-column:1/-1;padding:20px;text-align:center;color:var(--muted)}@media(max-width:600px){#khartoumHospitalsDirectory{padding:0 10px}.kh-controls,.kh-grid{grid-template-columns:1fr}}';
document.head.appendChild(style);
const search=root.querySelector('#khHospitalSearch'),area=root.querySelector('#khHospitalArea'),cards=root.querySelector('#khHospitalCards');
function render(){
 const q=search.value.trim().toLowerCase(),a=area.value;
 const rows=hospitals.filter(h=>(!q||(h.name+' '+h.area).toLowerCase().includes(q))&&(!a||h.area.includes(a)));
 cards.innerHTML=rows.length?rows.map(h=>{
  const map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(h.name+' '+h.area+' Sudan');
  return '<article class="kh-card"><h3>🏥 '+esc(h.name)+'</h3><p><b>📍 الموقع:</b> '+esc(h.area)+'</p><p><b>🕒 ساعات العمل:</b> '+esc(h.hours)+'</p>'+(h.phone?'<p><b>☎️ الهاتف:</b> '+esc(h.phone)+'</p>':'')+'<p class="muted">'+esc(h.status)+'</p><div class="kh-actions"><a href="'+map+'" target="_blank" rel="noopener">📍 عرض الموقع على الخريطة ↗</a>'+(h.phone?'<a href="tel:'+esc(h.phone.replace(/[^+0-9]/g,''))+'">اتصال بالمستشفى</a>':'')+'</div></article>';
 }).join(''):'<div class="kh-empty">لا توجد مستشفيات مطابقة لبحثك.</div>';
}
search.addEventListener('input',render);area.addEventListener('change',render);render();
})();