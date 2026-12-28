(()=>{'use strict';
const categories=[
 {id:'secondary',name:'المرحلة الثانوية',icon:'🎓',desc:'الكتب المدرسية والمذكرات والامتحانات السابقة'},
 {id:'middle',name:'المرحلة المتوسطة',icon:'📘',desc:'الكتب والمذكرات والامتحانات حسب الصف والمادة'},
 {id:'primary',name:'المرحلة الابتدائية',icon:'✏️',desc:'الكتب المدرسية والمذكرات والمواد التعليمية'}
];
const items=[
 {category:'primary',title:'فهرس كتب مرحلة الأساس PDF (الصفوف 1–6)',grade:'الصفوف الأول إلى السادس',subject:'جميع المواد',type:'كتاب',url:'https://wraq2.com/sudan/primary/',action:'فتح فهرس الكتب',source:'مكتبة الوراق'},
 {category:'middle',title:'فهرس كتب المرحلة المتوسطة PDF',grade:'الأول والثاني والثالث المتوسط',subject:'جميع المواد',type:'كتاب',url:'https://wraq2.com/sudan/middle/',action:'فتح فهرس الكتب',source:'مكتبة الوراق'},
 {category:'secondary',title:'فهرس كتب المرحلة الثانوية PDF',grade:'الأول والثاني والثالث الثانوي',subject:'جميع المواد والمساقات',type:'كتاب',url:'https://wraq2.com/sudan/secondary/',action:'فتح فهرس الكتب',source:'مكتبة الوراق'},
 {category:'primary',title:'مكتبة الكتب السودانية – المرحلة الابتدائية',grade:'الصفوف 1–6',subject:'مواد المنهج السوداني',type:'كتاب',url:'https://schoplus.sd/curriculum-books/',action:'تصفح الكتب',source:'SchoPlus'},
 {category:'middle',title:'مكتبة الكتب السودانية – المرحلة المتوسطة',grade:'الأول إلى الثالث المتوسط',subject:'مواد المنهج السوداني',type:'كتاب',url:'https://schoplus.sd/curriculum-books/',action:'تصفح الكتب',source:'SchoPlus'},
 {category:'secondary',title:'مكتبة الكتب السودانية – المرحلة الثانوية',grade:'الأول إلى الثالث الثانوي',subject:'مواد المنهج السوداني',type:'كتاب',url:'https://schoplus.sd/curriculum-books/',action:'تصفح الكتب',source:'SchoPlus'},
 {category:'primary',title:'أرشيف امتحانات السودان السابقة',grade:'سادس ابتدائي',subject:'مواد متعددة وإجابات منشورة',type:'امتحان',url:'https://www.hussamabdin.com/edsudan/',action:'فتح أرشيف الامتحانات',source:'أرشيف تعليمي مستقل'},
 {category:'middle',title:'أرشيف امتحانات السودان السابقة',grade:'الثالث المتوسط',subject:'مواد متعددة وإجابات منشورة',type:'امتحان',url:'https://www.hussamabdin.com/edsudan/',action:'فتح أرشيف الامتحانات',source:'أرشيف تعليمي مستقل'},
 {category:'secondary',title:'أرشيف امتحانات الشهادة السودانية السابقة',grade:'الثالث الثانوي',subject:'مواد متعددة وإجابات منشورة',type:'امتحان',url:'https://www.hussamabdin.com/edsudan/',action:'فتح أرشيف الامتحانات',source:'أرشيف تعليمي مستقل'}
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mount(){
 if(document.getElementById('tasahelEducationLibrary'))return;
 const style=document.createElement('style');style.textContent=`
 #tasahelEducationLibrary{max-width:1180px;margin:26px auto;padding:0 17px;scroll-margin-top:16px}
 .edu-library{background:#fff;border:1px solid #e8e1f2;border-radius:20px;padding:20px;box-shadow:0 8px 24px #30234f0b}
 .edu-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
 .edu-head h2{margin:6px 0;color:#30234f;font-size:24px}.edu-head p{margin:0;color:#79718c;font-size:13px;line-height:1.8}
 .edu-controls{display:grid;grid-template-columns:2fr 1fr;gap:10px;margin:18px 0}
 .edu-controls input,.edu-controls select{width:100%;min-height:46px;padding:11px;border:1px solid #e8e1f2;border-radius:11px;background:white;font:inherit}
 .edu-categories{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
 .edu-category{border:1px solid #e8e1f2;background:linear-gradient(145deg,#fff,#faf8ff);border-radius:15px;padding:15px;text-align:right;cursor:pointer;color:#30234f;min-height:115px}
 .edu-category.active{border:2px solid #7650b4;background:#f5f0fc}
 .edu-category span{font-size:25px}.edu-category b{display:block;margin:8px 0 4px}.edu-category small{color:#79718c;line-height:1.6}
 .edu-results{margin-top:16px;border:1px solid #eee9f5;border-radius:14px;padding:15px;background:#fcfbfe}
 .edu-result{display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid #eee9f5;padding:12px 0}.edu-result:last-child{border:0}
 .edu-result small{display:block;color:#79718c;margin-top:5px}.edu-download{background:#edf4ef;color:#176348;text-decoration:none;padding:9px 12px;border-radius:9px;font-weight:bold;white-space:nowrap}
 .edu-empty{text-align:center;padding:20px 8px;color:#6f687b;line-height:1.9}
 .edu-request{display:inline-flex;align-items:center;justify-content:center;background:#5637b8;color:white;text-decoration:none;border-radius:11px;padding:12px 16px;font-weight:bold;margin-top:12px}
 .edu-note{font-size:12px;color:#79718c;line-height:1.8;margin-top:13px}
 @media(max-width:650px){#tasahelEducationLibrary{padding:0 12px}.edu-library{padding:14px}.edu-head h2{font-size:20px}.edu-controls{grid-template-columns:1fr}.edu-categories{grid-template-columns:1fr}.edu-category{min-height:0}.edu-result{align-items:flex-start;flex-direction:column}}
 `;document.head.appendChild(style);
 const section=document.createElement('section');section.id='tasahelEducationLibrary';section.innerHTML='<div class="edu-library"><div class="edu-head"><div><span style="color:#9a7022;font-weight:800;font-size:12px">SUDAN EDUCATION LIBRARY</span><h2>📚 مكتبة الكتب التعليمية وتحميل PDF</h2><p>كتب ومذكرات وامتحانات للمراحل الدراسية في السودان.</p></div><span style="font-size:36px">📖</span></div><div class="edu-controls"><input id="eduSearch" type="search" placeholder="ابحث باسم الكتاب أو المادة أو الصف..." aria-label="البحث في المكتبة"><select id="eduType" aria-label="نوع الملف"><option value="">كل المواد التعليمية</option><option value="كتاب">الكتب المدرسية</option><option value="مذكرة">المذكرات</option><option value="امتحان">الامتحانات السابقة</option></select></div><div class="edu-categories" id="eduCategories"></div><div class="edu-results" id="eduResults" aria-live="polite"></div><p class="edu-note">تعرض المكتبة فهارس وروابط لمصادر تعليمية خارجية. تحقق من الصف والطبعة وحقوق إتاحة الملف قبل إعادة النشر أو الطباعة؛ وقد تتغير الروابط.</p></div>';
 const shop=document.getElementById('shop');if(shop)shop.insertAdjacentElement('afterend',section);else document.body.appendChild(section);
 const categoriesHost=section.querySelector('#eduCategories'),results=section.querySelector('#eduResults');
 let selected='secondary';
 categoriesHost.innerHTML=categories.map(c=>'<button type="button" class="edu-category" data-id="'+c.id+'"><span>'+c.icon+'</span><b>'+c.name+'</b><small>'+c.desc+'</small></button>').join('');
 function render(){
  categoriesHost.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.id===selected));
  const q=section.querySelector('#eduSearch').value.trim().toLowerCase(),type=section.querySelector('#eduType').value;
  const rows=items.filter(x=>x.category===selected&&(!type||x.type===type)&&(!q||(x.title+' '+x.subject+' '+x.grade+' '+x.type).toLowerCase().includes(q)));
  if(!rows.length){const cat=categories.find(c=>c.id===selected);results.innerHTML='<div class="edu-empty"><div style="font-size:34px">📂</div><b>قسم '+esc(cat.name)+'</b><p>لا توجد نتائج مطابقة لبحثك في هذا القسم.</p><p>يمكنك طلب توفير كتاب أو مذكرة أو امتحان عبر إدارة المتجر.</p><a class="edu-request" href="mailto:Tasahelpromax@gmail.com?subject='+encodeURIComponent('طلب إضافة ملفات للمكتبة التعليمية')+'&body='+encodeURIComponent('المرحلة الدراسية: '+cat.name+'\nالصف: \nالمادة: \nنوع الملف: كتاب / مذكرة / امتحان\n')+'">✉️ اطلب إضافة كتاب أو مذكرة</a></div>';return}
  results.innerHTML=rows.map(x=>'<div class="edu-result"><div><b>'+esc(x.title)+'</b><small>'+esc(x.grade)+' · '+esc(x.subject)+' · '+esc(x.type)+' · '+esc(x.source||'مصدر خارجي')+'</small></div><a class="edu-download" href="'+esc(x.url)+'" target="_blank" rel="noopener">'+esc(x.action||'فتح المصدر')+'</a></div>').join('');
 }
 categoriesHost.addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(b){selected=b.dataset.id;render()}});
 section.querySelector('#eduSearch').addEventListener('input',render);section.querySelector('#eduType').addEventListener('change',render);render();
}
function addNav(){
 const nav=document.querySelector('.top nav');if(!nav||document.getElementById('educationLibraryNav'))return;
 const b=document.createElement('button');b.id='educationLibraryNav';b.type='button';b.textContent='📚 مكتبة الكتب PDF';b.addEventListener('click',()=>document.getElementById('tasahelEducationLibrary')?.scrollIntoView({behavior:'smooth'}));nav.appendChild(b);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{mount();addNav()});else{mount();addNav()}
})();