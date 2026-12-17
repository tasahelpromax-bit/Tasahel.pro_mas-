(()=> {
'use strict';
const escVideo=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const apiVideo=API;
function videoEmbed(url){
 try{const u=new URL(url),h=u.hostname.toLowerCase();
  if(h==='youtu.be'||h.endsWith('.youtu.be'))return 'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(u.pathname.slice(1).split('/')[0]);
  if(h==='youtube.com'||h.endsWith('.youtube.com')){const id=u.searchParams.get('v')||u.pathname.split('/').filter(Boolean).pop();return id?'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id):''}
  if(h==='vimeo.com'||h.endsWith('.vimeo.com')){const id=u.pathname.split('/').filter(Boolean).pop();return /^\\d+$/.test(id)?'https://player.vimeo.com/video/'+id:''}
  if(/\\.(mp4|webm|ogg)$/i.test(u.pathname))return '';
 }catch(_){}return '';
}
function videoPlayer(ad){
 const url=String(ad.video_url||''),embed=videoEmbed(url);
 if(embed)return '<iframe src="'+escVideo(embed)+'" title="'+escVideo(ad.title)+'" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#102d25"></iframe>';
 if(/\\.(mp4|webm|ogg)(?:$|\\?)/i.test(url))return '<video controls playsinline preload="metadata" style="width:100%;aspect-ratio:16/9;background:#102d25;border-radius:12px" src="'+escVideo(url)+'"></video>';
 return '<div class="notice">تعذر عرض الفيديو بهذا الرابط.</div>';
}
async function loadVideoAds(){
 const host=document.getElementById('videoAdsList');if(!host)return;
 try{const r=await fetch(apiVideo+'/video-ads',{cache:'no-store'});const rows=await r.json();if(!r.ok)throw new Error(rows.error||'تعذر التحميل');
 host.innerHTML=rows.length?rows.map(a=>'<article class="card" style="padding:12px"><div>'+videoPlayer(a)+'</div><h3 style="margin:12px 0 5px">'+escVideo(a.title)+'</h3><p class="muted">'+escVideo(a.description||'')+'</p><div class="row"><span class="muted">بواسطة '+escVideo(a.seller_name)+' · '+escVideo(a.phone)+'</span><span class="muted">▶ '+Number(a.views||0)+'</span></div><button type="button" class="primary" data-video-click="'+Number(a.id)+'" data-phone="'+escVideo(a.phone)+'" style="width:100%">تواصل مع البائع</button></article>').join(''):'<div class="empty">لا توجد إعلانات فيديو نشطة حالياً.</div>';
 host.querySelectorAll('video,iframe').forEach(el=>{const card=el.closest('.card');const btn=card?.querySelector('[data-video-click]');if(!btn)return;const id=btn.dataset.videoClick;let sent=false;const mark=()=>{if(sent)return;sent=true;fetch(apiVideo+'/video-ads/'+id+'/view',{method:'POST'}).catch(()=>{})};if(el.tagName==='VIDEO')el.addEventListener('play',mark,{once:true});else{const io=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting)){mark();io.disconnect()}},{threshold:.6});io.observe(el)}});
 host.querySelectorAll('[data-video-click]').forEach(b=>b.addEventListener('click',()=>{fetch(apiVideo+'/video-ads/'+b.dataset.videoClick+'/click',{method:'POST'}).catch(()=>{});const card=b.closest('.card');const digits=String(b.dataset.phone||'').replace(/[^0-9]/g,'');if(digits)window.open('https://wa.me/'+digits+'?text='+encodeURIComponent('مرحباً، شاهدت إعلان الفيديو في متجر Tasahel Pro Max وأرغب في معرفة التفاصيل.'),'_blank','noopener');else alert('رقم التواصل غير متاح.')}));
 }catch(e){host.innerHTML='<div class="error">'+escVideo(e.message)+'</div>'}
}
function addVideoFeature(){
 if(document.getElementById('videoAdsSection'))return;
 const section=document.createElement('section');section.id='videoAdsSection';section.className='wrap';
 section.innerHTML='<div class="section-head"><div><h2>🎬 إعلانات الفيديو</h2><p class="muted">شاهد عروض البائعين بالفيديو بعد مراجعة الإدارة.</p></div><button type="button" class="primary" id="requestVideoAd">أرسل إعلان فيديو</button></div><div id="videoAdsList" class="grid" style="margin-top:18px"></div>';
 const shop=document.getElementById('products')?.closest('.wrap')||document.querySelector('.wrap');
 if(shop)shop.insertAdjacentElement('beforebegin',section);else document.body.append(section);
 document.getElementById('requestVideoAd').onclick=openVideoRequest;
 const nav=document.querySelector('.top nav');if(nav&&!document.getElementById('videoAdsNav')){const b=document.createElement('button');b.id='videoAdsNav';b.type='button';b.textContent='إعلانات الفيديو';b.onclick=()=>section.scrollIntoView({behavior:'smooth'});nav.append(b)}
 loadVideoAds();
}
function openVideoRequest(){
 if(typeof openModal!=='function')return alert('أعد تحميل الصفحة ثم حاول مرة أخرى.');
 openModal('🎬 طلب إعلان فيديو','<p class="muted">أرسل رابط فيديو من YouTube أو Vimeo أو رابط ملف MP4/WebM. لن يظهر الإعلان إلا بعد موافقة الإدارة.</p><form id="videoRequestForm" class="form"><label>عنوان الإعلان<input class="field" name="title" maxlength="140" required></label><label>اسم المتجر / البائع<input class="field" name="seller_name" maxlength="120" required></label><label>رقم التواصل<input class="field" name="phone" maxlength="40" required></label><label class="full">رابط الفيديو HTTPS<input class="field" name="video_url" type="url" placeholder="https://..." required></label><label class="full">وصف الإعلان<textarea class="field" name="description" maxlength="600" rows="3"></textarea></label><button class="primary full">إرسال للمراجعة</button></form><div id="videoRequestStatus"></div>');
 const f=document.getElementById('videoRequestForm');f.onsubmit=async e=>{e.preventDefault();const btn=f.querySelector('button'),out=document.getElementById('videoRequestStatus');btn.disabled=true;try{const body=Object.fromEntries(new FormData(f).entries());const r=await fetch(apiVideo+'/video-ads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw new Error(d.error||'تعذر إرسال الطلب');out.innerHTML='<div class="success">'+escVideo(d.message)+'</div>';f.reset()}catch(err){out.innerHTML='<div class="error">'+escVideo(err.message)+'</div>'}finally{btn.disabled=false}};
}
async function openAdminVideos(){
 if(!adminToken){if(typeof adminLogin==='function')await adminLogin();if(!adminToken)return}
 if(typeof openModal!=='function')return;
 openModal('إدارة إعلانات الفيديو','<div id="adminVideoAds">جارٍ تحميل الطلبات...</div>');
 const box=document.getElementById('adminVideoAds');
 try{const r=await fetch(apiVideo+'/admin/video-ads',{headers:{Authorization:'Bearer '+adminToken}});const rows=await r.json();if(!r.ok)throw new Error(rows.error||'تعذر التحميل');
 box.innerHTML=rows.length?rows.map(a=>'<div class="row" style="display:block"><b>'+escVideo(a.title)+'</b><p class="muted">'+escVideo(a.seller_name)+' · '+escVideo(a.phone)+'</p><p>'+escVideo(a.description||'')+'</p><p class="muted">'+escVideo(a.video_url)+'</p><p>الحالة: '+escVideo(a.status)+' · المشاهدات: '+Number(a.views||0)+' · النقرات: '+Number(a.clicks||0)+'</p>'+(a.status==='pending'?'<button class="primary" data-video-admin="approve" data-id="'+Number(a.id)+'">موافقة (30 يوماً)</button> <button class="soft" data-video-admin="reject" data-id="'+Number(a.id)+'">رفض</button>':'<button class="soft" data-video-admin="pause" data-id="'+Number(a.id)+'">إيقاف الإعلان</button>')+'</div>').join(''):'<div class="empty">لا توجد طلبات فيديو.</div>';
 box.querySelectorAll('[data-video-admin]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{const rr=await fetch(apiVideo+'/admin/video-ads/'+b.dataset.id,{method:'PATCH',headers:{'Content-Type':'application/json',Authorization:'Bearer '+adminToken},body:JSON.stringify({action:b.dataset.videoAdmin,days:30})});const dd=await rr.json();if(!rr.ok)throw new Error(dd.error||'تعذر التحديث');openAdminVideos()}catch(e){alert(e.message);b.disabled=false}});
 }catch(e){box.innerHTML='<div class="error">'+escVideo(e.message)+'</div>'}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-admin-video-ads]');if(b){e.preventDefault();openAdminVideos()}});
function addAdminVideoButton(){
 const adminBtn=[...document.querySelectorAll('button')].find(b=>/الإدارة/.test(b.textContent||''));
 if(!adminBtn||document.getElementById('adminVideoAdsButton'))return;
 const b=document.createElement('button');b.id='adminVideoAdsButton';b.type='button';b.className='soft';b.textContent='🎬 إدارة إعلانات الفيديو';b.onclick=openAdminVideos;
 adminBtn.insertAdjacentElement('afterend',b);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{addVideoFeature();addAdminVideoButton()});else{addVideoFeature();addAdminVideoButton()}
window.addEventListener('load',addAdminVideoButton);
})();