(function(){
'use strict';
const host=document.getElementById('educationLibraryList');
const search=document.getElementById('educationLibrarySearch');
if(!host||!search)return;
const resources=[
/* Add approved public-domain or officially distributable PDF records here:
 {title:'اسم الكتاب',subject:'المادة',level:'primary|middle|secondary',kind:'كتاب|مذكرة|امتحان',url:'https://...pdf'}
*/
];
let level='all';
const style=document.createElement('style');
style.textContent='#educationLibrarySection .education-library-tools{display:grid;gap:9px;margin:16px 0}#educationLibrarySection input{width:100%;padding:12px;border:1px solid #ddd;border-radius:10px;font:inherit}#educationLibrarySection .education-library-filters{display:flex;gap:7px;flex-wrap:wrap}#educationLibrarySection .education-library-filters button{border:1px solid #d9d1e8;background:#fff;border-radius:20px;padding:8px 13px;font:inherit;cursor:pointer}#educationLibrarySection .education-library-filters button.active{background:#5b3a91;color:#fff;border-color:#5b3a91}#educationLibrarySection .library-item{padding:14px;border:1px solid #eee;border-radius:12px;background:#fff}#educationLibrarySection .library-item a{display:inline-block;margin-top:10px}';
document.head.appendChild(style);
function render(){
 const q=search.value.trim().toLocaleLowerCase('ar');
 const rows=resources.filter(r=>(level==='all'||r.level===level)&&[r.title,r.subject,r.kind].join(' ').toLocaleLowerCase('ar').includes(q));
 if(!rows.length){
  host.innerHTML='<div class="notice" style="padding:16px;line-height:1.9"><b>المكتبة جاهزة لاستقبال المواد التعليمية.</b><p>لم تُضف ملفات PDF قابلة للتنزيل بعد. يمكنك البحث أو اختيار المرحلة، وسيظهر المحتوى هنا عند إضافته.</p><p>الأقسام المستهدفة: كتب المنهج، المذكرات، نماذج الامتحانات، وامتحانات الشهادة.</p></div>';
  return;
 }
 host.innerHTML=rows.map(r=>'<article class="library-item"><b>'+escapeText(r.title)+'</b><p class="muted">'+escapeText(r.subject||'')+' · '+escapeText(r.kind||'مادة تعليمية')+'</p><a class="primary" href="'+safeUrl(r.url)+'" target="_blank" rel="noopener">تنزيل / فتح PDF</a></article>').join('');
}
function escapeText(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function safeUrl(s){try{const u=new URL(s,location.origin);return ['https:','http:'].includes(u.protocol)?u.href:'#';}catch(e){return '#';}}
search.addEventListener('input',render);
document.querySelectorAll('[data-library-level]').forEach(b=>b.addEventListener('click',()=>{level=b.dataset.libraryLevel;document.querySelectorAll('[data-library-level]').forEach(x=>x.classList.toggle('active',x===b));render();}));
render();
})();