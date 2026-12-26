(function(){
  'use strict';
  const links=[
    {icon:'📝',title:'التقديم الإلكتروني',desc:'الدخول إلى بوابة وزارة التعليم العالي للتقديم للجامعات والكليات والمعاهد.',url:'https://admission.gov.sd/Default.aspx',label:'ابدأ التقديم'},
    {icon:'📚',title:'دليل القبول 2026–2027',desc:'راجع شروط القبول، المؤسسات الحكومية والأهلية، التخصصات والرسوم قبل ترتيب الرغبات.',url:'https://daleel.admission.gov.sd/',label:'عرض دليل القبول'},
    {icon:'🏫',title:'دليل مراكز الإرشاد والتقديم',desc:'ابحث عن مراكز الإرشاد والتقديم الإلكتروني المعتمدة حسب الولاية والمؤسسة.',url:'https://admission.gov.sd/GobCenters.aspx',label:'عرض المراكز'},
    {icon:'🌐',title:'مطابقة الشهادات العربية والأجنبية',desc:'إجراءات مطابقة الشهادات والحصول على الرقم المرجعي عند الحاجة.',url:'https://admission.gov.sd/MutabagDleel.aspx',label:'مطابقة الشهادة'},
    {icon:'📣',title:'الإعلانات ونتائج القبول',desc:'تابع الإعلانات الرسمية واستعلامات نتائج القبول عند إتاحتها.',url:'https://admission.gov.sd/Default.aspx',label:'متابعة البوابة'}
  ];
  function init(){
    const nav=document.querySelector('.top nav');
    const header=document.querySelector('header.top');
    if(!header||document.getElementById('universityAdmissions'))return;
    if(nav&&!document.getElementById('universityAdmissionsNav')){
      const b=document.createElement('button');
      b.type='button';b.id='universityAdmissionsNav';b.className='notify-btn';
      b.textContent='🎓 التقديم للجامعات';
      b.addEventListener('click',()=>document.getElementById('universityAdmissions').scrollIntoView({behavior:'smooth',block:'start'}));
      nav.appendChild(b);
    }
    const section=document.createElement('section');
    section.id='universityAdmissions';
    section.setAttribute('aria-labelledby','universityAdmissionsTitle');
    section.style.cssText='max-width:1180px;margin:24px auto;padding:0 17px;scroll-margin-top:16px';
    section.innerHTML='<div style="background:#fff;border:1px solid #e4ebe5;border-radius:18px;padding:20px;box-shadow:0 4px 16px #173c2510">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><div style="color:#9a7022;font-weight:800;font-size:12px">خدمات الطلاب في السودان</div><h2 id="universityAdmissionsTitle" style="margin:7px 0;color:#123b30">🎓 التقديم للجامعات والكليات والمعاهد العليا في السودان</h2><p style="margin:0;color:#718078;font-size:13px;line-height:1.9">روابط رسمية للتقديم ودليل القبول ومراكز الإرشاد ومطابقة الشهادات.</p></div><span style="background:#edf4ef;color:#123b30;padding:10px 13px;border-radius:12px;font-weight:800">العام 2026–2027</span></div>'+
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:17px">'+
      links.map(x=>'<article style="border:1px solid #e4ebe5;border-radius:13px;padding:15px;background:#fbfcfb;min-width:0"><div style="font-size:25px">'+x.icon+'</div><h3 style="font-size:16px;color:#123b30;margin:8px 0">'+x.title+'</h3><p style="font-size:12px;color:#718078;line-height:1.8;min-height:58px">'+x.desc+'</p><a href="'+x.url+'" target="_blank" rel="noopener noreferrer" style="display:block;text-align:center;text-decoration:none;background:#1f654d;color:#fff;padding:11px;border-radius:9px;font-weight:700;font-size:13px">'+x.label+'</a></article>').join('')+
      '</div><p style="margin:14px 0 0;background:#fff7e6;border:1px solid #ecd9a9;padding:11px;border-radius:10px;color:#614b1c;font-size:12px;line-height:1.8">تنبيه: التقديم والرسوم وإصدار أرقام الطلب تتم عبر بوابة وزارة التعليم العالي الرسمية. تساهيل برو ماكس يوفر روابط الوصول والمعلومات ولا يستلم طلبات القبول أو الرسوم. تحقق من المواعيد والشروط المعلنة قبل التقديم.</p></div>';
    header.insertAdjacentElement('afterend',section);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();