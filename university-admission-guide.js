(()=>{'use strict';
function addAdmissionGuide(){
 if(document.getElementById('sudanUniversityAdmissionGuide'))return;
 const css=document.createElement('style');css.textContent=`
 #sudanUniversityAdmissionGuide{max-width:1180px;margin:26px auto;padding:0 17px;scroll-margin-top:18px}
 .uag-card{background:#fff;border:1px solid #e4ebe5;border-radius:18px;padding:20px;box-shadow:0 4px 16px #173c2510}
 .uag-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
 .uag-kicker{font-size:12px;font-weight:800;color:#9a7022}.uag-head h2{margin:7px 0;color:#123b30;font-size:24px}.uag-head p{margin:0;color:#718078;font-size:13px;line-height:1.9}
 .uag-year{background:#edf4ef;color:#123b30;border-radius:12px;padding:12px;font-weight:800}
 .uag-alert{background:#fff7e6;border:1px solid #ecd9a9;color:#614b1c;border-radius:11px;padding:12px;margin:16px 0;font-size:12px;line-height:1.9}
 .uag-links{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}
 .uag-link{display:flex;flex-direction:column;gap:7px;border:1px solid #e4ebe5;border-radius:13px;padding:14px;text-decoration:none;color:#182820;background:#fbfcfb;min-height:112px}
 .uag-link b{color:#123b30;font-size:14px}.uag-link span{color:#718078;font-size:12px;line-height:1.7}.uag-link em{font-style:normal;color:#176348;font-size:12px;font-weight:800;margin-top:auto}
 .uag-help{margin-top:16px;padding-top:14px;border-top:1px solid #e4ebe5;font-size:12px;line-height:1.9;color:#718078}
 .uag-nav{background:#e8bd69!important;color:#26382e!important;border-radius:10px!important}
 @media(max-width:700px){#sudanUniversityAdmissionGuide{padding:0 12px}.uag-card{padding:14px}.uag-head h2{font-size:20px}.uag-links{grid-template-columns:1fr}.uag-link{min-height:0}}
 `;document.head.appendChild(css);
 const section=document.createElement('section');section.id='sudanUniversityAdmissionGuide';
 section.innerHTML='<div class="uag-card"><div class="uag-head"><div><span class="uag-kicker">SUDAN HIGHER EDUCATION · OFFICIAL RESOURCES</span><h2>🎓 دليل قبول الجامعات والكليات السودانية</h2><p>روابط وزارة التعليم العالي للقبول، شروط الترشيح، المؤسسات، التقديم الإلكتروني ومراكز الإرشاد.</p></div><div class="uag-year">دليل العام الجامعي<br>2026–2027م</div></div><div class="uag-alert">تنبيه: هذا القسم يوجّهك إلى المصادر الرسمية. راجع شروط الدليل والمواعيد والرسوم المعلنة من الوزارة قبل التقديم؛ فهي قد تتغير.</div><div class="uag-links">'+
 '<a class="uag-link" href="https://daleel.admission.gov.sd/" target="_blank" rel="noopener"><b>📘 دليل القبول الرسمي</b><span>أساس القبول والشروط، الجامعات الحكومية والأهلية، الكليات والتخصصات والرسوم.</span><em>فتح دليل 2026–2027 ←</em></a>'+
 '<a class="uag-link" href="https://admission.gov.sd/Default.aspx" target="_blank" rel="noopener"><b>📝 التقديم الإلكتروني</b><span>منصة الإدارة العامة للقبول وتقويم وتوثيق الشهادات.</span><em>الدخول إلى منصة التقديم ←</em></a>'+
 '<a class="uag-link" href="https://admission.gov.sd/Default.aspx" target="_blank" rel="noopener"><b>📢 نتائج القبول والإعلانات</b><span>تابع الإعلانات الرسمية وخدمات الاستعلام عن نتيجة الترشيح عند إتاحتها.</span><em>زيارة موقع القبول ←</em></a>'+
 '<a class="uag-link" href="https://admission.gov.sd/GobCenters.aspx" target="_blank" rel="noopener"><b>🧭 مراكز الإرشاد والتقديم</b><span>دليل مراكز الإرشاد المعتمدة ومواقعها حسب الولايات.</span><em>عرض مراكز الإرشاد ←</em></a>'+
 '<a class="uag-link" href="https://link.mohe.gov.sd/Startup/Home/Services_Info.aspx" target="_blank" rel="noopener"><b>🏛️ دليل الجامعات والكليات</b><span>التحقق من المؤسسات والبرامج الأكاديمية والوثائق الرقمية.</span><em>عرض دليل المؤسسات ←</em></a>'+
 '<a class="uag-link" href="https://link.mohe.gov.sd/Startup/Home/Home.aspx" target="_blank" rel="noopener"><b>✅ التحقق من اعتماد المؤسسة</b><span>استخدم بوابة الوزارة للتحقق من قانونية واعتماد الجامعات والكليات والبرامج.</span><em>فتح بوابة الوزارة ←</em></a>'+
 '</div><div class="uag-help">للاستفسارات الرسمية: الخط الساخن <b>2511</b> · البريد المنشور على موقع الوزارة: <b>info@mohe.gov.sd</b>. لا تدخل بياناتك الشخصية أو تدفع رسوماً إلا عبر المنصة الرسمية.</div></div>';
 const education=document.getElementById('tasahelEducationLibrary');if(education)education.insertAdjacentElement('afterend',section);else{const shop=document.getElementById('shop');if(shop)shop.insertAdjacentElement('afterend',section);else document.body.appendChild(section)}
 const nav=document.querySelector('.top nav');if(nav&&!document.getElementById('universityAdmissionNav')){const b=document.createElement('button');b.id='universityAdmissionNav';b.type='button';b.className='uag-nav';b.textContent='🎓 دليل القبول';b.addEventListener('click',()=>section.scrollIntoView({behavior:'smooth'}));nav.appendChild(b)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addAdmissionGuide);else addAdmissionGuide();
})();