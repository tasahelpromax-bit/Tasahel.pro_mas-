(function(){
'use strict';
const entries=[
{type:'سؤال وجواب',title:'ما هو تحليل CBC؟',tags:'صورة الدم الكاملة الهيموغلوبين كريات الدم',body:'تحليل صورة الدم الكاملة يقيس مكونات الدم الأساسية، ومنها كريات الدم الحمراء والهيموغلوبين وكريات الدم البيضاء والصفائح. تُفسّر النتائج مع العمر والأعراض والمدى المرجعي للمختبر، ولا يكفي رقم منفرد لتشخيص مرض.'},
{type:'سؤال وجواب',title:'ما الفرق بين المصل والبلازما؟',tags:'serum plasma',body:'البلازما هي الجزء السائل من الدم بعد منع التجلط، وتحتوي عوامل التخثر. المصل هو السائل المتبقي بعد حدوث التجلط، ولذلك يفتقد معظم الفيبرينوجين. اختيار العينة يعتمد على نوع الفحص وتعليمات المختبر.'},
{type:'سؤال وجواب',title:'ما أهمية ضبط الجودة في المختبر؟',tags:'quality control QC',body:'ضبط الجودة الداخلي يساعد على اكتشاف الانحرافات والأخطاء قبل اعتماد نتائج المرضى. تُراجع مواد الضبط والمديات المقبولة وسجلات الصيانة والمعايرة، ويُوقف إصدار النتائج عند وجود خلل غير محلول وفق سياسة المختبر.'},
{type:'سؤال وجواب',title:'كيف تُقرأ نتيجة تحليل البول؟',tags:'urinalysis بول',body:'يشمل تحليل البول الفحص الظاهري والكيميائي والمجهري. تُراجع مؤشرات مثل البروتين والجلوكوز والدم والنتريت والكريات البيضاء، ثم الرواسب المجهرية. يجب ربط النتيجة بطريقة جمع العينة والأعراض، ولا تُستخدم وحدها للتشخيص.'},
{type:'تجربة تعليمية',title:'تحضير مسحة دم رقيقة وصبغها',tags:'لطاخة دم thin smear stain',body:'الغرض تعليمي: تعلّم توزيع قطرة دم على شريحة نظيفة لتكوين طبقة رقيقة ذات حافة ريشية، ثم تثبيتها وصبغها وفق تعليمات الصبغة المعتمدة في مختبر التدريب. تُفحص مجهرياً تحت إشراف المدرّب. استخدم عينة تدريبية معتمدة ومعدات الوقاية، ولا تستخدم عينات مجهولة المصدر.'},
{type:'تجربة تعليمية',title:'مبدأ صبغة غرام',tags:'Gram stain بكتيريا',body:'تُظهر صبغة غرام اختلافات في احتفاظ جدار الخلية بالصبغة؛ فتظهر البكتيريا موجبة الغرام بنفسجية وسالبة الغرام وردية غالباً. تتضمن العملية صبغة أولية ومثبتاً ومزيل لون وصبغة مضادة، ويجب تنفيذها ببروتوكول المؤسسة وتحت إشراف مختص مع احتياطات السلامة الحيوية.'},
{type:'تجربة تعليمية',title:'قياس الأس الهيدروجيني pH',tags:'pH buffer calibration',body:'تجربة تدريبية غير سريرية: عاير جهاز pH بمحاليل منظمة معتمدة تغطي المجال المتوقع، اشطف القطب بين القياسات وجففه بالتربيت، ثم قِس المحلول وسجّل درجة الحرارة والقراءة. لا تستخدم النتائج لاتخاذ قرار طبي.'},
{type:'تجربة تعليمية',title:'مبدأ اختبار الجلوكوز الإنزيمي',tags:'glucose GOD POD',body:'تعتمد طرق شائعة على تفاعل إنزيمي يولّد تغيراً لونياً تتناسب شدته مع تركيز الجلوكوز ضمن مدى القياس. تُستخدم محاليل المعايرة والضبط والكواشف حسب نشرة الشركة والجهاز، ولا يجوز استبدالها بوصفة منزلية أو تفسير نتيجة دون السياق السريري.'}
];
const css=`
#labLearningSection{max-width:1180px;margin:26px auto;padding:0 17px}
.lab-learning-card{background:#fff;border:1px solid #dce7df;border-radius:18px;padding:20px;box-shadow:0 4px 16px #173c2510}
.lab-learning-head{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
.lab-learning-head h2{margin:6px 0;color:#174d3a}
.lab-learning-tools{display:flex;gap:9px;flex-wrap:wrap;margin:16px 0}
.lab-learning-tools input,.lab-learning-tools select{flex:1;min-width:180px}
.lab-learning-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.lab-learning-item{border:1px solid #dce7df;border-radius:13px;padding:15px;background:#fbfdfb}
.lab-learning-item h3{margin:7px 0;color:#174d3a;font-size:16px}
.lab-learning-item p{font-size:13px;line-height:1.9;margin:8px 0;color:#46564c}
.lab-learning-type{font-size:11px;font-weight:800;color:#8b681e}
.lab-learning-note{margin-top:15px;padding:12px;border-radius:10px;background:#fff7e6;border:1px solid #ecd9a9;font-size:12px;line-height:1.9}
.lab-question-form{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:17px;padding-top:16px;border-top:1px solid #e1e9e3}
.lab-question-form label{display:grid;gap:6px;font-size:13px;font-weight:700}
.lab-question-form input,.lab-question-form select,.lab-question-form textarea{width:100%;padding:11px;border:1px solid #dce7df;border-radius:9px;font:inherit;min-width:0}
.lab-question-form textarea{min-height:90px;grid-column:1/-1}
.lab-question-form button{justify-self:start}
@media(max-width:620px){#labLearningSection{padding:0 10px}.lab-learning-card{padding:14px}.lab-learning-list,.lab-question-form{grid-template-columns:1fr}.lab-question-form textarea{grid-column:auto}}
`;
const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function render(){
 const host=document.getElementById('labLearningSection');if(!host)return;
 host.innerHTML='<div class="lab-learning-card"><div class="lab-learning-head"><div><span class="quick-kicker">MEDICAL LABORATORY LEARNING</span><h2>📚 إجابات أسئلة المختبرات الطبية والتجارب</h2><p class="muted">محتوى تعليمي مبسط لطلاب علوم المختبرات والممارسين.</p></div><span>🔬 🧫 🧪</span></div><div class="lab-learning-tools"><input id="labLearningSearch" class="field" type="search" placeholder="ابحث عن سؤال أو تحليل أو تجربة"><select id="labLearningType" class="field"><option value="">كل المحتوى</option><option>سؤال وجواب</option><option>تجربة تعليمية</option></select></div><div id="labLearningList" class="lab-learning-list"></div><form id="labQuestionForm" class="lab-question-form"><label>اسمك (اختياري)<input name="name" maxlength="70" placeholder="الاسم"></label><label>نوع الطلب<select name="kind"><option>سؤال مختبرات طبية</option><option>شرح تجربة عملية</option><option>طلب إضافة موضوع</option></select></label><label style="grid-column:1/-1">اكتب سؤالك أو اسم التجربة<textarea name="question" required maxlength="1200" placeholder="اكتب السؤال بوضوح، واذكر المستوى الدراسي إن رغبت"></textarea></label><button class="primary" type="submit">إرسال السؤال إلى إدارة الموقع</button></form><div class="lab-learning-note">تنبيه علمي: المحتوى للتعليم والمراجعة فقط، وليس بديلاً عن دليل التشغيل المعتمد أو إشراف اختصاصي المختبر. لا تُرسل بيانات مرضى أو نتائج تحمل أسماء أو أرقام هوية. التجارب التي تتضمن عينات بشرية أو كائنات دقيقة أو مواد كيميائية تُجرى داخل مختبر مجهز وتحت إشراف مختص ووفق إجراءات السلامة.</div></div>';
 const search=host.querySelector('#labLearningSearch'),type=host.querySelector('#labLearningType'),list=host.querySelector('#labLearningList');
 function draw(){const q=search.value.trim().toLowerCase(),t=type.value;const rows=entries.filter(x=>(!t||x.type===t)&&(!q||(x.title+' '+x.tags+' '+x.body).toLowerCase().includes(q)));list.innerHTML=rows.length?rows.map(x=>'<article class="lab-learning-item"><span class="lab-learning-type">'+esc(x.type)+'</span><h3>'+esc(x.title)+'</h3><p>'+esc(x.body)+'</p></article>').join(''):'<p class="muted">لا توجد نتائج مطابقة. أرسل سؤالك من النموذج أدناه.</p>';}
 search.addEventListener('input',draw);type.addEventListener('change',draw);draw();
 host.querySelector('#labQuestionForm').addEventListener('submit',function(e){e.preventDefault();const d=new FormData(e.currentTarget);const subject='سؤال مختبرات طبية أو تجربة - Tasahel Pro Max';const body=['الاسم: '+(d.get('name')||'غير مذكور'),'نوع الطلب: '+d.get('kind'),'السؤال: '+d.get('question')].join('\n');location.href='mailto:Tasahelpromax@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();