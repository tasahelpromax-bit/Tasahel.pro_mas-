(()=>{'use strict';
const prices=[
{type:'منظومة كاملة',name:'منظومة 1 كيلوواط',price:'5,777,000 ج.س',note:'سعر منشور استرشادي؛ راجع المكونات والبطاريات والتركيب.',url:'https://sudan-prices.com/price-category/solar-energy/page/2/'},
{type:'منظومة كاملة',name:'منظومة 4.2 كيلوواط',price:'16,611,000 ج.س',note:'سعر كتالوج منشور؛ تأكد من عدد الألواح وسعة التخزين.',url:'https://sudan-prices.com/price-category/solar-energy/page/2/'},
{type:'منظومة كاملة',name:'منظومة Deye بقدرة 6 كيلوواط',price:'25,200,000 ج.س',note:'6 ألواح Jinko 590W + إنفرتر 6kW + بطارية ليثيوم 5kWh والتركيب حسب الإعلان.',url:'https://www.alsoug.com/adverts/2115248'},
{type:'منظومة كاملة',name:'منظومة 3.2 كيلوواط',price:'9,800,000 ج.س',note:'إعلان يتضمن لوحين 590W وبطاريتين 100Ah وإنفرتر 3.2kW؛ تحقق من تفاصيل السعة.',url:'https://www.alsoug.com/adverts/2115535'},
{type:'ألواح',name:'لوح Jinko 620W',price:'1,732,500 ج.س / 137.5 USD',note:'سعر ديسمبر 2026 منشور لدى شمس النيل.',url:'https://shamsalnil.com/'},
{type:'إنفرترات',name:'MUST PRO هجين 6kW',price:'4,851,000 ج.س / 385 USD',note:'سعر ديسمبر 2026 منشور لدى شمس النيل.',url:'https://shamsalnil.com/'},
{type:'إنفرترات',name:'MUST ECO هجين 6kW',price:'6,375,600 ج.س / 506 USD',note:'سعر ديسمبر 2026 منشور لدى شمس النيل.',url:'https://shamsalnil.com/'},
{type:'إنفرترات',name:'MUST هجين 10kW',price:'9,009,000 ج.س / 715 USD',note:'سعر ديسمبر 2026 منشور لدى شمس النيل.',url:'https://shamsalnil.com/'},
{type:'بطاريات',name:'بطارية ليثيوم MUST 5kWh 48V',price:'10,256,400 ج.س / 814 USD',note:'سعر ديسمبر 2026 منشور لدى شمس النيل.',url:'https://shamsalnil.com/'},
{type:'بطاريات',name:'بطارية ليثيوم CROWN 10kWh',price:'20,790,000 ج.س / 1,650 USD',note:'سعر ديسمبر 2026 منشور لدى شمس النيل.',url:'https://shamsalnil.com/'}
];
const suppliers=[
{name:'إميتاك للطاقة الشمسية والتقنية',city:'الخرطوم – شارع الستين مقابل جامع السيدة السنهوري',phone:'+249912326644',detail:'تصميم وتوريد وتركيب؛ يعرض الموقع مشاريع منفذة ومنتجات طاقة شمسية.',url:'https://emitac.online/'},
{name:'NASMO Ltd – نسمو',city:'أم درمان (موقع مدرج في الدليل المحلي)',phone:'+249999789777',detail:'شركة حلول طاقة شمسية؛ تحقق من العنوان والفرع قبل الزيارة.',url:'https://www.google.com/maps/search/?api=1&query=NASMO+Solar+Omdurman+Sudan'},
{name:'Rayon Energy – رايون للطاقة',city:'أم درمان',phone:'+249960450098',detail:'حلول شمسية للمنازل والأعمال؛ اتصل للتحقق من المخزون والخدمات.',url:'https://www.google.com/maps/search/?api=1&query=Rayon+Energy+Omdurman+Sudan'},
{name:'Infinity Electric – إنفينيتي إلكتريك',city:'أم درمان / الخرطوم (توجد إدراجات متعددة)',phone:'+249111152777',detail:'توريد معدات الطاقة الشمسية؛ اسأل عن الفرع الفعلي والضمان.',url:'https://www.google.com/maps/search/?api=1&query=Infinity+Electric+Solar+Sudan'},
{name:'MAS Solar – ماس سولار',city:'كرري – أم درمان',phone:'+249912291250',detail:'مورد معدات ومنظومات شمسية بحسب الدليل المحلي.',url:'https://www.google.com/maps/search/?api=1&query=MAS+Solar+Omdurman+Sudan'},
{name:'الذهبية لأنظمة الطاقة الشمسية',city:'السوق الشعبي – أم درمان',phone:'+249113806602',detail:'معدات ألواح وإنفرترات وحلول كهربائية بحسب الإدراج المحلي.',url:'https://www.google.com/maps/search/?api=1&query=Golden+Solar+Omdurman+Sudan'},
{name:'General Solar Energy Solutions',city:'بورتسودان',phone:'+249912372105',detail:'تصميم وتوريد وتركيب وصيانة منظومات شمسية بحسب بيانات الدليل المحلي.',url:'https://www.google.com/maps/search/?api=1&query=General+Solar+Energy+Solutions+Port+Sudan'},
{name:'FAAS Energy',city:'الخرطوم',phone:'+249183460709',detail:'توريد وتركيب أنظمة كهروضوئية وبطاريات تخزين؛ تحقق من توافر الخدمة.',url:'https://faasenergy.com/'}
];
function render(){if(document.getElementById('solarDirectory'))return;
const nav=document.querySelector('header.top nav');if(nav&&!nav.querySelector('[data-solar-nav]')){const b=document.createElement('button');b.type='button';b.dataset.solarNav='1';b.textContent='☀️ الطاقة الشمسية';b.addEventListener('click',()=>document.getElementById('solarDirectory').scrollIntoView({behavior:'smooth'}));nav.appendChild(b)}
const section=document.createElement('section');section.id='solarDirectory';section.className='wrap';section.innerHTML=`
<style>
#solarDirectory .solar-panel{background:#fff;border:1px solid var(--line);border-radius:18px;padding:18px;box-shadow:0 4px 16px #173c2510}
#solarDirectory .solar-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:15px}
#solarDirectory .solar-item,#solarDirectory .supplier{border:1px solid var(--line);border-radius:13px;padding:14px;background:#fbfcfb;min-width:0}
#solarDirectory .solar-item h3,#solarDirectory .supplier h3{font-size:16px;color:var(--green);margin:5px 0 8px}
#solarDirectory .solar-item p,#solarDirectory .supplier p{font-size:13px;line-height:1.8;color:var(--muted)}
#solarDirectory .solar-price{font-size:17px;font-weight:900;color:var(--green2);margin:10px 0}
#solarDirectory .solar-item a,#solarDirectory .supplier a{display:inline-block;color:#176348;font-weight:bold;font-size:12px;margin:5px 10px 0 0}
#solarDirectory .solar-filters{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}
#solarDirectory .solar-filters button{background:#edf4ef;color:var(--green);padding:9px 12px}
#solarDirectory .solar-warning{background:#fff7e6;border:1px solid #ecd9a9;border-radius:11px;padding:12px;font-size:12px;line-height:1.9;margin:14px 0}
@media(max-width:700px){#solarDirectory .solar-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#solarDirectory .solar-panel{padding:13px}}
@media(max-width:460px){#solarDirectory .solar-grid{grid-template-columns:1fr}}
</style>
<div class="solar-panel">
<div class="section-head"><div><div class="eyebrow">طاقة نظيفة للسكن والأعمال والزراعة</div><h2>☀️ أسعار منظومات الطاقة الشمسية في السودان</h2><p class="muted">مقارنة استرشادية للمكونات والمنظومات، مع دليل موردين حسب المدينة.</p></div><span class="market-clock">آخر مراجعة للمصادر: 26 ديسمبر 2026</span></div>
<div class="solar-warning"><b>تنبيه مهم:</b> الأسعار ليست عرض بيع ملزماً وقد تتغير سريعاً مع سعر الصرف والمخزون والشحن. بعض الإعلانات قديمة أو غير مكتملة؛ اتصل بالمورد لتأكيد السعر النهائي، المكونات الأصلية، الضمان، أجرة التركيب وخدمة ما بعد البيع. لا تعتمد على قدرة الإنفرتر وحدها لتقدير ساعات التشغيل؛ اطلب حساب الأحمال وسعة البطارية القابلة للاستخدام.</div>
<div class="solar-filters" id="solarFilters"></div><div class="solar-grid" id="solarPrices"></div>
<h2 style="margin-top:28px">🏪 دليل الموردين والفنيين في السودان</h2>
<input class="field" id="solarSearch" placeholder="ابحث باسم المورد أو المدينة أو رقم الهاتف" aria-label="ابحث عن مورد">
<div class="solar-grid" id="solarSuppliers"></div>
<div class="solar-warning">بيانات الموردين مأخوذة من مواقع الشركات أو أدلة الأعمال العامة. وجود الاسم هنا لا يعني اعتماداً حكومياً أو ضمان جودة؛ اطلب فاتورة، شهادة ضمان مكتوبة، أرقام تسلسلية، ومراجع أعمال سابقة قبل الدفع.</div>
<p class="muted">المصادر: <a href="https://shamsalnil.com/" target="_blank" rel="noopener">شمس النيل</a> · <a href="https://sudan-prices.com/price-category/solar-energy/page/2/" target="_blank" rel="noopener">أسعار السودان</a> · <a href="https://emitac.online/" target="_blank" rel="noopener">إميتاك</a> · <a href="https://www.undp.org/sites/g/files/zskgke326/files/2026-05/undp-sdn-solar_energy_value_chain_study_0.pdf" target="_blank" rel="noopener">دراسة سلسلة قيمة الطاقة الشمسية – UNDP</a></p>
</div>`;
const footer=document.querySelector('footer');if(footer)footer.parentNode.insertBefore(section,footer);else document.body.appendChild(section);
const filters=['الكل',...new Set(prices.map(x=>x.type))];let active='الكل';
const f=document.getElementById('solarFilters');filters.forEach(t=>{const b=document.createElement('button');b.textContent=t;b.addEventListener('click',()=>{active=t;drawPrices()});f.appendChild(b)});
function drawPrices(){document.getElementById('solarPrices').innerHTML=prices.filter(x=>active==='الكل'||x.type===active).map(x=>'<article class="solar-item"><small>'+x.type+'</small><h3>'+x.name+'</h3><div class="solar-price">'+x.price+'</div><p>'+x.note+'</p><a href="'+x.url+'" target="_blank" rel="noopener">عرض المصدر والسعر ↗</a></article>').join('')}
function drawSuppliers(){const q=document.getElementById('solarSearch').value.toLowerCase();document.getElementById('solarSuppliers').innerHTML=suppliers.filter(x=>(x.name+' '+x.city+' '+x.phone).toLowerCase().includes(q)).map(x=>'<article class="supplier"><h3>'+x.name+'</h3><p>📍 '+x.city+'</p><p>'+x.detail+'</p><p>☎ '+x.phone+'</p><a href="tel:'+x.phone+'">اتصال</a><a href="https://wa.me/'+x.phone.replace(/\D/g,'')+'" target="_blank" rel="noopener">واتساب</a><a href="'+x.url+'" target="_blank" rel="noopener">الموقع / الخريطة</a></article>').join('')||'<div class="empty">لا توجد نتائج مطابقة.</div>'}
document.getElementById('solarSearch').addEventListener('input',drawSuppliers);drawPrices();drawSuppliers();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();