(function(){
'use strict';
const host=document.getElementById('hijriCalendarApp');
if(!host)return;
const zone='Africa/Khartoum';
let fmt;
try{fmt=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn',{timeZone:zone,day:'numeric',month:'long',year:'numeric'});fmt.format(new Date());}
catch(e){fmt=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-nu-latn',{timeZone:zone,day:'numeric',month:'long',year:'numeric'});}
const partsFmt=new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn',{timeZone:zone,day:'numeric',month:'long',year:'numeric'});
const digits=new Intl.NumberFormat('ar',{useGrouping:false});
const getParts=d=>{const p=partsFmt.formatToParts(d);const get=t=>(p.find(x=>x.type===t)||{}).value||'';return {day:Number(get('day')),month:get('month'),year:get('year'),key:get('month')+'-'+get('year')};};
const today=new Date();
const todayParts=getParts(today);
let first=new Date(today.getTime());
for(let n=0;n<35;n++){if(getParts(first).day===1)break;first.setDate(first.getDate()-1);}
const weekdays=[];
const base=new Date(Date.UTC(2024,0,7));
for(let i=0;i<7;i++){const d=new Date(base);d.setUTCDate(d.getUTCDate()+i);weekdays.push(new Intl.DateTimeFormat('ar',{weekday:'short',timeZone:'UTC'}).format(d));}
const cells=[];
for(let i=0;i<first.getDay();i++)cells.push('<span class="hijri-empty" aria-hidden="true"></span>');
let cursor=new Date(first.getTime());
for(let n=0;n<31;n++){
 const p=getParts(cursor);if(p.key!==todayParts.key)break;
 const isToday=cursor.toDateString()===today.toDateString();
 cells.push('<span class="hijri-day'+(isToday?' is-today':'')+'"'+(isToday?' aria-current="date"':'')+'><b>'+digits.format(p.day)+'</b></span>');
 cursor.setDate(cursor.getDate()+1);
}
host.innerHTML='<div class="hijri-current"><span>تاريخ اليوم في السودان</span><strong>'+fmt.format(today)+'</strong></div><div class="hijri-month-title">'+fmt.format(first)+'</div><div class="hijri-calendar-grid">'+weekdays.map(x=>'<span class="hijri-weekday">'+x+'</span>').join('')+cells.join('')+'</div>';
const style=document.createElement('style');
style.textContent='#hijriCalendarSection .hijri-current{display:flex;flex-direction:column;gap:7px;padding:16px;border-radius:14px;background:linear-gradient(135deg,#f1eaff,#fff);margin:12px 0}#hijriCalendarSection .hijri-current strong{font-size:22px;color:#51308c}#hijriCalendarSection .hijri-month-title{font-weight:700;margin:16px 0 10px;text-align:center}#hijriCalendarSection .hijri-calendar-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;text-align:center}#hijriCalendarSection .hijri-weekday{font-size:12px;color:#666;padding:7px 0}#hijriCalendarSection .hijri-day{min-height:42px;display:grid;place-items:center;border:1px solid #eee;border-radius:10px;background:#fff}#hijriCalendarSection .hijri-day.is-today{background:#5b3a91;color:#fff;border-color:#5b3a91;font-weight:700}#hijriCalendarSection .hijri-empty{min-height:42px}';
document.head.appendChild(style);
})();