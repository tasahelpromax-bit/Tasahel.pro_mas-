(()=>{'use strict';
const fixtures=[
{date:'2026-12-26',day:'السبت 26 ديسمبر 2026',time:'15:00',home:'حيدوب النهود',away:'الهلال الفاشر',group:'المجموعة الأولى · الجولة 7',place:'الملعب غير محدد في إعلان الاتحاد'},
{date:'2026-12-26',day:'السبت 26 ديسمبر 2026',time:'15:00',home:'الأهلي الأبيض',away:'الفجر الأبيض',group:'المجموعة الأولى · الجولة 7',place:'الملعب غير محدد في إعلان الاتحاد'},
{date:'2026-12-26',day:'السبت 26 ديسمبر 2026',time:'15:00',home:'السهم الدامر',away:'الرابطة السليم',group:'المجموعة الثانية · الجولة 7',place:'الملعب غير محدد في إعلان الاتحاد'},
{date:'2026-12-26',day:'السبت 26 ديسمبر 2026',time:'18:00',home:'الهلال',away:'الأمير دنقلا',group:'المجموعة الثانية · الجولة 7',place:'الملعب غير محدد في إعلان الاتحاد'},
{date:'2026-12-26',day:'السبت 26 ديسمبر 2026',time:'18:00',home:'الأمل عطبرة',away:'الأهلي مروي',group:'المجموعة الثانية · الجولة 7',place:'عطبرة – الملعب يحتاج تأكيد'},
{date:'2026-12-27',day:'الأحد 27 ديسمبر 2026',time:'15:00',home:'المريخ الخرطوم',away:'حي الوادي نيالا',group:'المجموعة الأولى · الجولة 7',place:'الملعب غير محدد في إعلان الاتحاد'},
{date:'2026-12-27',day:'الأحد 27 ديسمبر 2026',time:'15:00',home:'الأهلي الخرطوم',away:'كوبر الخرطوم',group:'المجموعة الأولى · الجولة 7',place:'الملعب غير محدد في إعلان الاتحاد'},
{date:'2026-12-27',day:'الأحد 27 ديسمبر 2026',time:'18:00',home:'الفلاح عطبرة',away:'الهلال كريمة',group:'المجموعة الثانية · الجولة 7',place:'عطبرة – الملعب يحتاج تأكيد'},
{date:'2026-12-28',day:'الاثنين 28 ديسمبر 2026',time:'16:00',home:'الميرغني كسلا',away:'القاش كسلا',group:'المجموعة الثالثة · الجولة 7',place:'كسلا – الملعب يحتاج تأكيد'},
{date:'2026-12-28',day:'الاثنين 28 ديسمبر 2026',time:'16:00',home:'التقدم بورتسودان',away:'المريخ بورتسودان',group:'المجموعة الثالثة · الجولة 7',place:'بورتسودان – الملعب يحتاج تأكيد'},
{date:'2026-12-28',day:'الاثنين 28 ديسمبر 2026',time:'16:00',home:'دبروسة حلفا',away:'المريخ خشم القربة',group:'المجموعة الثالثة · الجولة 7',place:'حلفا – الملعب يحتاج تأكيد'},
{date:'2026-12-29',day:'الثلاثاء 29 ديسمبر 2026',time:'16:00',home:'الشرطة القضارف',away:'الهلال بورتسودان',group:'المجموعة الثالثة · الجولة 7',place:'القضارف – الملعب يحتاج تأكيد'},
{date:'2026-12-30',day:'الأربعاء 30 ديسمبر 2026',time:'15:00',home:'المريخ الخرطوم',away:'الهلال الفاشر',group:'المجموعة الأولى · الجولة 8',place:'الملعب غير محدد في إعلان الاتحاد'},
{date:'2026-12-30',day:'الأربعاء 30 ديسمبر 2026',time:'15:00',home:'الأهلي الأبيض',away:'حيدوب النهود',group:'المجموعة الأولى · الجولة 8',place:'الملعب غير محدد في إعلان الاتحاد'},
{date:'2026-12-31',day:'الخميس 31 ديسمبر 2026',time:'15:00',home:'حي الوادي نيالا',away:'الأهلي الخرطوم',group:'المجموعة الأولى · الجولة 8',place:'الملعب غير محدد في إعلان الاتحاد'},
{date:'2026-12-31',day:'الخميس 31 ديسمبر 2026',time:'15:00',home:'الناصر أم درمان',away:'كوبر الخرطوم',group:'المجموعة الأولى · الجولة 8',place:'أم درمان – الملعب يحتاج تأكيد'}
];
function init(){if(document.getElementById('sudanSportsSchedule'))return;
const nav=document.querySelector('header.top nav');if(nav&&!nav.querySelector('[data-sports-nav]')){const b=document.createElement('button');b.type='button';b.dataset.sportsNav='1';b.textContent='🏆 الرياضة والمباريات';b.addEventListener('click',()=>document.getElementById('sudanSportsSchedule').scrollIntoView({behavior:'smooth'}));nav.appendChild(b)}
const s=document.createElement('section');s.id='sudanSportsSchedule';s.className='wrap';s.innerHTML=`
<style>
#sudanSportsSchedule .sp-panel{background:#fff;border:1px solid var(--line);border-radius:18px;padding:18px;box-shadow:0 4px 16px #173c2510}
#sudanSportsSchedule .sp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:15px}
#sudanSportsSchedule .sp-match{border:1px solid var(--line);border-radius:13px;padding:14px;background:#fbfcfb;min-width:0}
#sudanSportsSchedule .sp-date{font-size:12px;color:#946b16;font-weight:bold}
#sudanSportsSchedule .sp-teams{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:10px 0;font-weight:900;color:var(--green)}
#sudanSportsSchedule .sp-vs{font-size:11px;color:var(--muted);white-space:nowrap}
#sudanSportsSchedule .sp-meta{font-size:12px;line-height:1.9;color:var(--muted)}
#sudanSportsSchedule .sp-tools{display:flex;gap:9px;flex-wrap:wrap;margin:14px 0}
#sudanSportsSchedule .sp-tools .field{max-width:260px}
#sudanSportsSchedule .sp-notice{background:#fff7e6;border:1px solid #ecd9a9;padding:12px;border-radius:11px;font-size:12px;line-height:1.9;margin:14px 0}
#sudanSportsSchedule a{color:#176348;font-weight:bold;font-size:12px}
@media(max-width:600px){#sudanSportsSchedule .sp-panel{padding:13px}#sudanSportsSchedule .sp-grid{grid-template-columns:1fr}#sudanSportsSchedule .sp-teams{font-size:14px}}
</style>
<div class="sp-panel">
<div class="section-head"><div><div class="eyebrow">Sudan Sports Calendar</div><h2>🏆 الرياضة والمباريات في السودان</h2><p class="muted">جدول مباريات الدوري الممتاز مع اليوم والتوقيت والموقع المتاح.</p></div><span class="market-clock">التوقيت: السودان UTC+2</span></div>
<div class="sp-notice"><b>تنبيه بشأن الملاعب:</b> ينشر الاتحاد مواعيد المباريات، لكن لا يحدد الملعب لكل مباراة في الجدول المنشور. لذلك نعرض المدينة أو عبارة «الملعب يحتاج تأكيد» بدلاً من اختلاق عنوان. تحقق من الاتحاد أو النادي قبل السفر أو شراء التذاكر.</div>
<div class="sp-tools"><input id="sportsSearch" class="field" placeholder="ابحث باسم الفريق أو المدينة"><select id="sportsDay" class="field"><option value="">كل الأيام</option></select></div>
<div id="sportsMatches" class="sp-grid"></div>
<div class="sp-notice">الموقع الرسمي لمركز المباريات يضم التحديثات والنتائج، كما يوضح مشاركة الهلال والمريخ في الدوري الرواندي. المباريات قابلة للتغيير أو التأجيل.</div>
<p><a href="https://sdnfa.com/ar/matches" target="_blank" rel="noopener">مركز المباريات الرسمي – الاتحاد السوداني لكرة القدم ↗</a> · <a href="https://sdnfa.com/ar" target="_blank" rel="noopener">موقع الاتحاد ↗</a></p>
</div>`;
const foot=document.querySelector('footer');if(foot)foot.parentNode.insertBefore(s,foot);else document.body.appendChild(s);
const day=document.getElementById('sportsDay');[...new Set(fixtures.map(x=>x.date))].forEach(d=>{const o=document.createElement('option');o.value=d;o.textContent=fixtures.find(x=>x.date===d).day;day.appendChild(o)});
function draw(){const q=document.getElementById('sportsSearch').value.trim().toLowerCase(),d=day.value;const rows=fixtures.filter(x=>(!d||x.date===d)&&(!q||(x.home+' '+x.away+' '+x.place).toLowerCase().includes(q)));document.getElementById('sportsMatches').innerHTML=rows.map(x=>'<article class="sp-match"><div class="sp-date">'+x.day+' · '+x.time+'</div><div class="sp-teams"><span>'+x.home+'</span><span class="sp-vs">ضد</span><span>'+x.away+'</span></div><div class="sp-meta">'+x.group+'<br>📍 '+x.place+'<br>🕒 '+x.time+' بتوقيت السودان</div></article>').join('')||'<div class="empty">لا توجد مباريات مطابقة.</div>'}
document.getElementById('sportsSearch').addEventListener('input',draw);day.addEventListener('change',draw);draw();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();