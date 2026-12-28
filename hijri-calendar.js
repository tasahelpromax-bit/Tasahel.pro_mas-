(()=>{'use strict';
const $=s=>document.querySelector(s);
const hijriFmt=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'});
const partsFmt=new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'});
const gregFmt=new Intl.DateTimeFormat('ar',{day:'numeric',month:'short',year:'numeric'});
const monthFmt=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{month:'long',year:'numeric'});
const week=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const events={'1-1':'رأس السنة الهجرية','1-10':'يوم عاشوراء','3-12':'المولد النبوي الشريف','9-1':'بداية شهر رمضان','10-1':'عيد الفطر المبارك','12-9':'يوم عرفة','12-10':'عيد الأضحى المبارك'};
function hparts(d){const p={};partsFmt.formatToParts(d).forEach(x=>{if(x.type!=='literal')p[x.type]=Number(x.value)});return p}
function dateOnly(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
function monthStart(d){let x=dateOnly(d);for(let i=0;i<3;i++){const p=hparts(x);if(p.day===1)return x;x.setDate(x.getDate()-1)}return dateOnly(d)}
function shiftHijriMonth(d,delta){let x=dateOnly(d);const dir=delta<0?-1:1;for(let i=0;i<Math.abs(delta);i++){x.setDate(x.getDate()+dir*29);for(let j=0;j<4&&hparts(x).day!==1;j++)x.setDate(x.getDate()+dir)}return monthStart(x)}
let cursor=monthStart(new Date());
function render(){
 const today=dateOnly(new Date()),first=monthStart(cursor),p=hparts(first),monthTitle=monthFmt.format(first);
 const start=new Date(first);start.setDate(start.getDate()-start.getDay());
 let cells='';
 for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const hp=hparts(d),same=hp.month===p.month&&hp.year===p.year,isToday=d.getTime()===today.getTime(),ev=events[hp.month+'-'+hp.day];
 cells+='<button type="button" class="hijri-day'+(same?'':' outside')+(isToday?' today':'')+'" data-date="'+d.toISOString().slice(0,10)+'" aria-label="'+gregFmt.format(d)+'، '+hijriFmt.format(d)+'"><b>'+hp.day+'</b><small>'+d.getDate()+'</small>'+(ev?'<i title="'+ev+'">•</i>':'')+'</button>'}
 const nowHijri=hijriFmt.format(today);
 const eventsHtml=Object.entries(events).map(([key,name])=>'<li>'+name+' <small>('+key.replace('-',' / ')+')</small></li>').join('');
 const modal=document.getElementById('tasahelHijriModal');
 modal.querySelector('.hijri-title').textContent=monthTitle;
 modal.querySelector('.hijri-grid').innerHTML=cells;
 modal.querySelector('.hijri-current').textContent='اليوم: '+nowHijri+' · '+gregFmt.format(today);
 modal.querySelector('.hijri-events').innerHTML=eventsHtml;
 modal.querySelectorAll('.hijri-day').forEach(b=>b.addEventListener('click',()=>{const d=new Date(b.dataset.date+'T12:00:00');modal.querySelector('.hijri-selected').textContent=gregFmt.format(d)+' — '+hijriFmt.format(d)+(events[hparts(d).month+'-'+hparts(d).day]?' · '+events[hparts(d).month+'-'+hparts(d).day]:'')}));
}
function mount(){
 if(document.getElementById('tasahelHijriButton'))return;
 const style=document.createElement('style');style.textContent=`
 #tasahelHijriButton{position:fixed;z-index:9998;left:16px;bottom:86px;border:0;border-radius:30px;padding:12px 17px;background:linear-gradient(135deg,#54228d,#8b50c6);color:#fff;font:700 14px inherit;box-shadow:0 5px 18px #0003;cursor:pointer}
 #tasahelHijriModal{display:none;position:fixed;inset:0;z-index:9999;background:#0009;align-items:center;justify-content:center;padding:14px;direction:rtl}
 #tasahelHijriModal.open{display:flex}#tasahelHijriModal .hijri-panel{width:min(540px,100%);max-height:90vh;overflow:auto;background:#fff;color:#242033;border-radius:18px;padding:18px;box-shadow:0 15px 50px #0004}
 .hijri-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.hijri-head button,.hijri-close{border:0;background:#f0eafa;color:#54228d;border-radius:10px;padding:9px 13px;font-size:18px;cursor:pointer}
 .hijri-title{text-align:center;font-weight:800;font-size:19px}.hijri-current{background:#f4effa;border-radius:10px;padding:10px;margin:12px 0;text-align:center}
 .hijri-week,.hijri-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}.hijri-week span{text-align:center;font-size:11px;color:#6e6479;padding:6px 0}
 .hijri-day{position:relative;min-height:53px;border:1px solid #eee8f5;background:#fff;border-radius:9px;color:#2d2638;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer}
 .hijri-day b{font-size:15px}.hijri-day small{font-size:10px;color:#81778b}.hijri-day.outside{opacity:.32}.hijri-day.today{border:2px solid #7540ad;background:#f4effa}.hijri-day i{position:absolute;bottom:0;color:#d28b24;font-style:normal}
 .hijri-selected{min-height:38px;margin:12px 0;background:#faf8fc;border-radius:9px;padding:10px;font-size:13px}.hijri-events{columns:2;padding-right:20px;font-size:12px;line-height:1.9}.hijri-events small{color:#7c7187}
 @media(max-width:390px){#tasahelHijriButton{left:10px;bottom:76px;padding:10px 13px}.hijri-day{min-height:46px}.hijri-events{columns:1}}
 `;document.head.appendChild(style);
 const btn=document.createElement('button');btn.id='tasahelHijriButton';btn.type='button';btn.textContent='🌙 التقويم الهجري';btn.addEventListener('click',()=>{document.getElementById('tasahelHijriModal').classList.add('open');render()});document.body.appendChild(btn);
 const modal=document.createElement('div');modal.id='tasahelHijriModal';modal.innerHTML='<section class="hijri-panel" role="dialog" aria-modal="true" aria-label="التقويم الهجري"><div class="hijri-head"><button type="button" class="prev" aria-label="الشهر السابق">‹</button><div class="hijri-title"></div><button type="button" class="next" aria-label="الشهر التالي">›</button><button type="button" class="hijri-close" aria-label="إغلاق">×</button></div><div class="hijri-current"></div><div class="hijri-week">'+week.map(x=>'<span>'+x+'</span>').join('')+'</div><div class="hijri-grid"></div><div class="hijri-selected">اختر يوماً لعرض التاريخين.</div><h4>مناسبات إسلامية مهمة</h4><ul class="hijri-events"></ul><small>قد تختلف بداية الشهر والمناسبات يوماً حسب رؤية الهلال والجهة الرسمية في بلدك.</small></section>';
 modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('.hijri-close'))modal.classList.remove('open')});
 modal.querySelector('.prev').addEventListener('click',()=>{cursor=shiftHijriMonth(cursor,-1);render()});
 modal.querySelector('.next').addEventListener('click',()=>{cursor=shiftHijriMonth(cursor,1);render()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')modal.classList.remove('open')});
 document.body.appendChild(modal);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();