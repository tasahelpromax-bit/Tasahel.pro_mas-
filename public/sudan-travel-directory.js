/* Tasahel Pro Max — Sudan hotels and tourism directory.
   Hotel names are directory leads; verify operations, availability, rates and access before travel.
*/
(() => {
  'use strict';
  const hotels = [
    {city:'الخرطوم',name:'فندق السلام روتانا',detail:'شارع أفريقيا · 5 نجوم بحسب دليل السفارة',phone:'+249 18 700 7777',price:'السعر يُطلب من الفندق',source:'https://sudanembassy.de/tourism/hotels'},
    {city:'الخرطوم',name:'فندق كورال الخرطوم',detail:'شارع الجامعة، المقرن · 5 نجوم بحسب دليل السفارة',phone:'+249 18 377 4100',price:'السعر يُطلب من الفندق',source:'https://sudanembassy.de/tourism/hotels'},
    {city:'الخرطوم',name:'فندق كورنثيا الخرطوم',detail:'شارع النيل',phone:'+249 18 715 5555',price:'السعر يُطلب من الفندق',source:'https://sudanembassy.de/tourism/hotels'},
    {city:'الخرطوم',name:'جراند هوليداي فيلا',detail:'شارع النيل',phone:'+249 183 774039',price:'السعر يُطلب من الفندق',source:'https://sudanembassy.de/tourism/hotels'},
    {city:'الخرطوم',name:'فندق أكروبول',detail:'شارع الزبير باشا',phone:'+249 18 377 0896',price:'السعر يُطلب من الفندق',source:'https://sudanembassy.de/tourism/hotels'},
    {city:'بورتسودان',name:'فندق ميركيور بورتسودان',detail:'بورتسودان · يُرجى التأكد من التشغيل والحجز',phone:'غير منشور في الدليل',price:'السعر يُطلب من الفندق',source:'https://sudanembassy.de/tourism/hotels'},
    {city:'بورتسودان',name:'قصر بعشير',detail:'الكورنيش · بورتسودان',phone:'غير منشور في الدليل',price:'السعر يُطلب من الفندق',source:'https://sudanembassy.de/tourism/hotels'},
    {city:'بورتسودان',name:'بصيري بلازا',detail:'بورتسودان',phone:'غير منشور في الدليل',price:'السعر يُطلب من الفندق',source:'https://sudanembassy.de/tourism/hotels'},
    {city:'مروي',name:'مخيم أهرامات مروي',detail:'إقامة صحراوية قرب الأهرامات بحسب بوابة Visit Sudan',phone:'الحجز عبر بوابة السياحة',price:'ابتداءً من 65 دولاراً لليلة — استرشادي',source:'https://www.visitsudan.sd/index.php?lang=en&page=hotels'},
    {city:'الخرطوم',name:'Nile House Hotel',detail:'فندق في وسط الخرطوم بحسب بوابة Visit Sudan',phone:'الحجز عبر بوابة السياحة',price:'ابتداءً من 85 دولاراً لليلة — استرشادي',source:'https://www.visitsudan.sd/index.php?lang=en&page=hotels'},
    {city:'بورتسودان',name:'Coral Port Hotel',detail:'قرب الميناء بحسب بوابة Visit Sudan',phone:'الحجز عبر بوابة السياحة',price:'ابتداءً من 110 دولارات لليلة — استرشادي',source:'https://www.visitsudan.sd/index.php?lang=en&page=hotels'}
  ];
  const places = [
    {state:'ولاية نهر النيل',name:'أهرامات مروي والبجراوية',type:'آثار وتراث',detail:'موقع أثري رئيسي من حضارة مروي.',source:'https://mociat.gov.sd/en/tourism-in-sudan/'},
    {state:'الولاية الشمالية',name:'جبل البركل',type:'آثار وتراث',detail:'جبل ومعابد ومواقع أثرية نوبية.',source:'https://mociat.gov.sd/en/tourism-in-sudan/'},
    {state:'ولاية البحر الأحمر',name:'سواكن التاريخية',type:'تراث وساحل',detail:'الميناء التاريخي ومباني الحجر المرجاني.',source:'https://sudanembassy.de/tourism'},
    {state:'ولاية البحر الأحمر',name:'ساحل البحر الأحمر وسنقنيب',type:'طبيعة وبحر',detail:'شعاب مرجانية ورحلات بحرية؛ يلزم التحقق من التصاريح والرحلات.',source:'https://sudanembassy.jp/tourism-spots/'},
    {state:'ولاية كسلا',name:'جبال التاكا وكسلا',type:'طبيعة',detail:'مشاهد جبلية وأسواق محلية.',source:'https://sudanembassy.de/tourism'},
    {state:'ولاية سنار',name:'محمية الدندر',type:'حياة برية',detail:'محمية طبيعية؛ الزيارة عبر الجهات المختصة وبعد التحقق من إمكانية الوصول.',source:'https://khartoum.embassy.qa/en/republic-of-sudan/tourism'},
    {state:'ولاية الخرطوم',name:'ملتقى النيلين – المقرن',type:'طبيعة ومعالم',detail:'منطقة التقاء النيل الأزرق والأبيض؛ تحقق من إمكانية الوصول.',source:'https://www.sudanembassy.nl/khartoum-city/'},
    {state:'ولاية الخرطوم',name:'متحف بيت الخليفة',type:'متحف وتراث',detail:'متحف تاريخي في أم درمان؛ تحقق من ساعات العمل وإعادة الفتح.',source:'https://www.sudanembassy.nl/khartoum-city/'},
    {state:'ولاية شمال دارفور',name:'جبل مرة',type:'طبيعة وشلالات',detail:'مرتفعات وبحيرات وشلالات؛ لا تسافر قبل التحقق من الوضع الأمني.',source:'https://sudanembassy.de/tourism'}
  ];
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function init(){
    if(document.getElementById('sudanTravelSection')) return;
    const nav=document.querySelector('header.top nav');
    if(nav){const b=document.createElement('button');b.type='button';b.textContent='🏨 الفنادق والسياحة';b.addEventListener('click',()=>document.getElementById('sudanTravelSection')?.scrollIntoView({behavior:'smooth'}));nav.appendChild(b);}
    const section=document.createElement('section');section.id='sudanTravelSection';section.className='wrap';
    section.innerHTML=`
      <div class="section-head"><div><h2>🏨 دليل الفنادق والأماكن السياحية في السودان</h2><div class="muted">ابحث عن أماكن الإقامة والمعالم حسب المدينة والولاية.</div></div><span class="promo-tag">دليل استرشادي</span></div>
      <div class="notice" style="line-height:1.9">تنبيه مهم: بسبب الظروف الأمنية وتغيّر أوضاع التشغيل في السودان، لا تعني إضافة أي فندق أو موقع أنه مفتوح حالياً أو أن الطريق إليه آمن. تحقق هاتفياً ومن الجهات الرسمية قبل الحجز أو السفر. الأسعار المنشورة استرشادية بالدولار وقد تتغير، ولا يوجد سعر موثق لبعض الفنادق.</div>
      <h3>الفنادق وأماكن الإقامة</h3>
      <div class="filters"><input class="field" id="travelHotelSearch" placeholder="ابحث عن فندق أو مدينة..."><select class="field" id="travelHotelCity"><option value="">كل المدن</option></select></div>
      <div id="travelHotelGrid" class="grid"></div>
      <h3 style="margin-top:30px">الأماكن السياحية والمعالم</h3>
      <div class="filters"><input class="field" id="travelPlaceSearch" placeholder="ابحث عن موقع سياحي..."><select class="field" id="travelPlaceState"><option value="">كل الولايات</option></select></div>
      <div id="travelPlaceGrid" class="grid"></div>
      <div class="notice" style="margin-top:20px">مصادر الدليل: <a href="https://www.visitsudan.sd/" target="_blank" rel="noopener">بوابة Visit Sudan</a> · <a href="https://sudanembassy.de/tourism/hotels" target="_blank" rel="noopener">دليل الفنادق بالسفارة السودانية</a> · <a href="https://mociat.gov.sd/en/tourism-in-sudan/" target="_blank" rel="noopener">وزارة الثقافة والإعلام والسياحة</a>.</div>
    `;
    const anchor=document.getElementById('phonePricesSection')||document.getElementById('shop');
    if(anchor)anchor.insertAdjacentElement('afterend',section);else document.body.appendChild(section);
    fill('travelHotelCity',[...new Set(hotels.map(x=>x.city))]);
    fill('travelPlaceState',[...new Set(places.map(x=>x.state))]);
    ['travelHotelSearch','travelHotelCity','travelPlaceSearch','travelPlaceState'].forEach(id=>document.getElementById(id).addEventListener('input',render));
    render();
  }
  function fill(id,values){const el=document.getElementById(id);values.sort().forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;el.appendChild(o);});}
  function render(){
    const hq=(document.getElementById('travelHotelSearch')?.value||'').toLowerCase(),hc=document.getElementById('travelHotelCity')?.value||'';
    const hs=hotels.filter(x=>(!hc||x.city===hc)&&(x.name+' '+x.city+' '+x.detail).toLowerCase().includes(hq));
    document.getElementById('travelHotelGrid').innerHTML=hs.map(x=>`<article class="card"><div class="info"><div class="muted">${esc(x.city)}</div><h3>${esc(x.name)}</h3><p class="muted">${esc(x.detail)}</p><div class="price">${esc(x.price)}</div><p class="muted">التواصل: ${esc(x.phone)}</p><a class="soft" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.name+' '+x.city+' Sudan')}" target="_blank" rel="noopener">عرض الموقع على الخريطة</a> <a href="${esc(x.source)}" target="_blank" rel="noopener">المصدر / تفاصيل إضافية</a></div></article>`).join('')||'<div class="empty">لا توجد نتائج مطابقة.</div>';
    const pq=(document.getElementById('travelPlaceSearch')?.value||'').toLowerCase(),ps=document.getElementById('travelPlaceState')?.value||'';
    const list=places.filter(x=>(!ps||x.state===ps)&&(x.name+' '+x.state+' '+x.type+' '+x.detail).toLowerCase().includes(pq));
    document.getElementById('travelPlaceGrid').innerHTML=list.map(x=>`<article class="card"><div class="info"><div class="muted">${esc(x.state)} · ${esc(x.type)}</div><h3>${esc(x.name)}</h3><p class="muted">${esc(x.detail)}</p><a class="soft" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.name+' Sudan')}" target="_blank" rel="noopener">عرض الموقع على الخريطة</a> <a href="${esc(x.source)}" target="_blank" rel="noopener">المصدر</a></div></article>`).join('')||'<div class="empty">لا توجد نتائج مطابقة.</div>';
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
