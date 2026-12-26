(() => {
'use strict';
const missions = [
['الإمارات العربية المتحدة','أبوظبي','سفارة','+971 2 411 4000','', '','https://www.mofa.gov.ae/en/Missions/Foreign-Missions-in-UAE?region=SDN'],
['نيجيريا','أبوجا','سفارة','+234 814 846 5873'],
['الجزائر','الجزائر العاصمة','سفارة','+213 21 69 45 30'],
['الأردن','عمّان','سفارة','+962 6 585 4500'],
['تركيا','أنقرة','سفارة','+90 312 446 6327','نادر يوسف الطيب بابكر'],
['اليونان','أثينا','سفارة','+30 210 674 2521'],
['الصين','بكين','سفارة','+86 10 6532 2205','جعفر كرار أحمد'],
['لبنان','بيروت','سفارة','+961 1 353 270'],
['ألمانيا','برلين','سفارة','+49 30 890 6980','إلهام إبراهيم محمد أحمد','https://sudanembassy.de/'],
['البرازيل','برازيليا','سفارة','+55 61 3248 4834'],
['بلجيكا','بروكسل','سفارة','+32 2 647 5159','عبدالباقي حمدان كبير قاوي','https://embassyofsudan.be/'],
['رومانيا','بوخارست','سفارة','+40 21 233 9181'],
['سوريا','دمشق','سفارة','+963 11 611 2905'],
['تنزانيا','دار السلام','سفارة','+255 22 211 7641'],
['قطر','الدوحة','سفارة','+974 4483 1473','أحمد عبدالرحمن محمد حسن سوار الذهب'],
['أيرلندا','دبلن','سفارة','+353 1 441 3601'],
['مصر','القاهرة/الجيزة','سفارة','+20 2 37485648'],
['زيمبابوي','هراري','سفارة','+263 242 700 111'],
['باكستان','إسلام آباد','سفارة','+92 51 230 7691'],
['أوغندا','كمبالا','سفارة','+256 41 230 001'],
['أوكرانيا','كييف','سفارة','+380 44 355 5001'],
['رواندا','كيغالي','سفارة','+250 252 575 286'],
['الكويت','مدينة الكويت','سفارة','+965 2522 6032'],
['السويد','ليدينغو/ستوكهولم','سفارة','+46 8 611 7780','نورالدائم عبدالقادر حمد النيل','https://www.sudanembassy.se/'],
['المملكة المتحدة','لندن','سفارة','+44 20 7839 8080'],
['زامبيا','لوساكا','سفارة','+260 211 252 116'],
['إسبانيا','مدريد','سفارة','+34 914 17 49 03','مها سليمان طه أيوب'],
['البحرين','المنامة','سفارة','+973 1771 7959'],
['روسيا','موسكو','سفارة','+7 495 699 5461'],
['سلطنة عُمان','مسقط','سفارة','+968 2469 7875','عصام عوض أحمد متولي'],
['كينيا','نيروبي','سفارة','+254 20 268 6888'],
['الهند','نيودلهي','سفارة','+91 11 2687 3185','محمد عبدالله علي التوم'],
['أستراليا','كانبيرا','سفارة','+61 2 6113 8010','أحمد عبداللطيف'],
['النرويج','أوسلو','سفارة','+47 21 39 63 60'],
['كندا','أوتاوا','سفارة','+1 613 235 4000','بخيت إسماعيل ضحية','https://www.sudanembassycanada.gov.sd/'],
['فرنسا','باريس','سفارة','+33 1 4225 5571'],
['التشيك','براغ','سفارة','+420 220 515 433'],
['جنوب أفريقيا','بريتوريا','سفارة','+27 12 342 4538','أسامة محجوب حسن ضرار'],
['المغرب','الرباط','سفارة','+212 537 75 28 63','مودة عمر هجيلتوام'],
['السعودية','الرياض','سفارة','+966 1 488 7979','دفع الله الحاج علي عثمان'],
['إيطاليا','روما','سفارة','+39 06 3322 2138','محمد المعتز جعفر عثمان'],
['اليمن','صنعاء','سفارة','+967 1 413 813'],
['ماليزيا','سيلانغور','سفارة','+60 3 4256 9104','حسن عبدالسلام عمر'],
['كوريا الجنوبية','سيول','سفارة','+82 2 793 8692','أميرة أقارب'],
['إندونيسيا','جاكرتا','سفارة','+62 21 526 5085'],
['هولندا','لاهاي','سفارة','+31 70 360 5300','أميمة محمود أحمد الشريف','https://www.sudanembassy.nl'],
['ليبيا','طرابلس','سفارة','+218 21 477 8052'],
['تونس','تونس','سفارة','+216 71 197 105'],
['النمسا','فيينا','سفارة','+43 1 710 2343','مجدي أحمد مفاضل النور'],
['الولايات المتحدة','واشنطن العاصمة','سفارة','+1 202 338 8565','الحارث إدريس الحارث محمد'],
['سويسرا','جنيف','بعثة دائمة','', 'حسن حامد حسن حامد'],
['مصر','أسوان','قنصلية عامة',''],
['ليبيا','بنغازي','قنصلية عامة',''],
['تركيا','إسطنبول','قنصلية عامة',''],
['الإمارات العربية المتحدة','دبي','قنصلية','', 'زاهر عبدالفضل علي','https://www.mofa.gov.ae/en/Missions/Foreign-Missions-in-UAE?region=SDN'],
['تشاد','أبشي','قنصلية','']
];
const sources = [
['دليل البعثات السودانية بالخارج','https://embassiesandconsulates.com/embassies-of/sudan/'],
['قائمة البعثات والعناوين الإضافية','https://embassly.com/en/sudan-embassies-abroad'],
['السجل الدبلوماسي وأسماء رؤساء البعثات','https://diplomaticregister.org/countries/sdn/'],
['وزارة الخارجية الإماراتية – سفارة أبوظبي وقنصلية دبي','https://www.mofa.gov.ae/en/Missions/Foreign-Missions-in-UAE?region=SDN']
];
function init(){
 const host=document.getElementById('diplomaticDirectory');
 if(!host)return;
 const rows=missions.map((m,i)=>({country:m[0],city:m[1],type:m[2],phone:m[3],head:m[4]||'',url:m[6]||m[5]||'',id:i}));
 host.innerHTML=`
 <div class="diplomatic-wrap">
 <div class="diplomatic-head"><div><span class="diplomatic-kicker">خدمات السودانيين بالخارج</span><h2>🌍 دليل السفارات والقنصليات السودانية</h2><p>ابحث حسب الدولة أو المدينة، واعرف نوع البعثة وبيانات التواصل ورئيس البعثة عند توفر مصدر موثوق.</p></div><div class="diplomatic-count"><b>${rows.length}</b><span>سجلاً أولياً</span></div></div>
 <div class="diplomatic-controls"><input id="diplomaticSearch" type="search" placeholder="ابحث باسم الدولة أو المدينة أو السفير..."><select id="diplomaticType"><option value="">كل أنواع البعثات</option><option>سفارة</option><option>قنصلية</option><option>قنصلية عامة</option><option>بعثة دائمة</option></select></div>
 <p class="diplomatic-warning">تنبيه: الأسماء وأرقام الهواتف قد تتغير. أي اسم غير ظاهر يعني أن اسم السفير لم يُتحقق منه بعد، وليس أن المنصب شاغر. اتصل بالبعثة قبل السفر أو المعاملة، وتحقق من الموقع الرسمي للدولة المضيفة.</p>
 <div id="diplomaticResults" class="diplomatic-results"></div>
 <div class="diplomatic-sources"><b>مصادر التحقق والتحديث:</b>${sources.map(s=>`<a href="${s[1]}" target="_blank" rel="noopener noreferrer">${s[0]} ↗</a>`).join('')}</div>
 </div>`;
 const search=host.querySelector('#diplomaticSearch'),type=host.querySelector('#diplomaticType'),out=host.querySelector('#diplomaticResults');
 function render(){
  const q=search.value.trim().toLocaleLowerCase('ar'),t=type.value;
  const filtered=rows.filter(x=>(!t||x.type===t)&&[x.country,x.city,x.head,x.type].join(' ').toLocaleLowerCase('ar').includes(q));
  out.innerHTML=filtered.length?filtered.map(x=>`<article class="diplomatic-card"><div class="diplomatic-card-top"><span class="diplomatic-flag">🇸🇩</span><span class="diplomatic-type">${x.type}</span></div><h3>${x.country}</h3><p>📍 ${x.city}</p><p>👤 رئيس البعثة: <b>${x.head||'غير متحقق منه حالياً'}</b></p><p>☎️ ${x.phone||'رقم الهاتف غير منشور في المصدر المتاح'}</p><div class="diplomatic-actions">${x.phone?`<a href="tel:${x.phone.replace(/[^+0-9]/g,'')}">اتصال</a>`:''}${x.url?`<a href="${x.url}" target="_blank" rel="noopener noreferrer">الموقع / المصدر ↗</a>`:''}<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Embassy of Sudan '+x.city+' '+x.country)}" target="_blank" rel="noopener noreferrer">عرض الموقع على الخريطة ↗</a></div></article>`).join(''):'<div class="diplomatic-empty">لا توجد نتائج مطابقة. جرّب اسم الدولة بالعربية.</div>';
 }
 search.addEventListener('input',render);type.addEventListener('change',render);render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.openDiplomaticDirectory=()=>document.getElementById('diplomaticDirectory')?.scrollIntoView({behavior:'smooth'});
})();
