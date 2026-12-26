(() => {
  'use strict';
  const prices = [
    ['🍅','الطماطم','1,390','جنيه/كجم','خضروات'],
    ['🧅','البصل','1,129','جنيه/كجم','خضروات'],
    ['🥔','البطاطس','1,056','جنيه/كجم','خضروات'],
    ['🍆','الباذنجان','1,146','جنيه/كجم','خضروات'],
    ['🫛','البامية','1,720','جنيه/كجم','خضروات'],
    ['🥬','الكرنب','613','جنيه/رأس','خضروات'],
    ['🍠','البطاطا','652','جنيه/كجم','خضروات'],
    ['🍉','البطيخ','631','جنيه/كجم','فواكه'],
    ['🥭','المانجو','2,037','جنيه/كجم','فواكه'],
    ['🍌','الموز','1,298','جنيه/ربطة','فواكه'],
    ['🍋','الليمون','1,039','جنيه/كجم','فواكه'],
    ['🍐','الجوافة','768','جنيه/كجم','فواكه']
  ];
  const markets = [
    ['السوق المركزي للخضروات','أم درمان','PFQQ+RM6، أم درمان، ولاية الخرطوم','turn501844business0'],
    ['الملجة – السوق الشعبي','أم درمان','MF48+M3H، السوق الشعبي، أم درمان','turn501844business3'],
    ['السوق المركزي للخضر والفاكهة','الخرطوم','GHJ5+424، الخرطوم','turn501844business1'],
    ['السوق المركزي للخضار','بورتسودان','H5Q8+RW6، بورتسودان، البحر الأحمر','turn501844business11'],
    ['السوق المركزي شرق النيل','شرق النيل','HJMC+CQ9، شرق النيل، ولاية الخرطوم','turn501844business7']
  ];
  function mount() {
    if (document.getElementById('producePricesSection')) return;
    const section = document.createElement('section');
    section.id = 'producePricesSection';
    section.className = 'wrap';
    section.innerHTML = `
      <div style="background:#fff;border:1px solid #e4ebe5;border-radius:18px;padding:20px">
        <div class="section-head"><div><h2 style="margin:0 0 7px">🥬 أسعار ومواقع الخضروات والفواكه في السودان</h2><div class="muted">مقارنة استرشادية وأسواق الجملة والقطاعي</div></div><button class="soft" type="button" id="produceRefresh">↻ تحديث العرض</button></div>
        <div class="notice" style="margin:16px 0">الأسعار المعروضة مؤشرات استرشادية منشورة لأسواق مختارة، وليست تسعيرة موحدة لكل الولايات. تختلف حسب السوق والموسم والجودة والكمية، ويجب مراجعة البائع قبل الشراء.</div>
        <div class="filters"><select id="produceType" class="field" aria-label="نوع المنتجات"><option value="الكل">كل المنتجات</option><option>خضروات</option><option>فواكه</option></select><input id="produceSearch" class="field" placeholder="ابحث عن خضار أو فاكهة..." aria-label="بحث عن منتج"></div>
        <div id="producePriceCards" class="grid"></div>
        <p class="muted" style="margin-top:12px">مرجع الأسعار المنشور: 22 ديسمبر 2026 · المصدر: <a href="https://market.sudanwiki.org/agricultural-products/fruits-vegetables/market-price-tracker/" target="_blank" rel="noopener">متتبع أسعار الأسواق الزراعية في السودان</a>. الوحدات كما وردت في المصدر.</p>
        <hr style="border:0;border-top:1px solid #e4ebe5;margin:22px 0">
        <h3>📍 أسواق الخضروات والفواكه ومواقعها</h3>
        <div id="produceMarketCards" class="grid"></div>
        <p class="muted" style="margin-top:12px">للمقارنة الرسمية الأوسع بين الولايات والأسواق: <a href="https://sudan.ifpri.info/essential-commodities-prices-and-availability-ar/?lang=ar" target="_blank" rel="noopener">مرصد أسعار السلع الأساسية – IFPRI</a>.</p>
      </div>`;
    const shop = document.getElementById('shop');
    if (shop) shop.parentNode.insertBefore(section, shop);
    else document.body.appendChild(section);
    const nav = document.querySelector('header nav');
    if (nav && !document.getElementById('produceNavButton')) {
      const btn = document.createElement('button');
      btn.id = 'produceNavButton'; btn.type = 'button'; btn.textContent = '🥬 أسعار الخضر والفواكه';
      btn.addEventListener('click', () => section.scrollIntoView({behavior:'smooth'}));
      nav.appendChild(btn);
    }
    const renderPrices = () => {
      const type = document.getElementById('produceType').value;
      const term = document.getElementById('produceSearch').value.trim().toLowerCase();
      const rows = prices.filter(p => (type === 'الكل' || p[4] === type) && p[1].toLowerCase().includes(term));
      document.getElementById('producePriceCards').innerHTML = rows.map(p => `<article class="card"><div class="product-art">${p[0]}</div><div class="info"><h3>${p[1]}</h3><div class="price">${p[2]} جنيه سوداني</div><div class="muted">الوحدة: ${p[3].replace('جنيه/','')}</div></div></article>`).join('') || '<div class="empty">لا توجد نتائج مطابقة.</div>';
    };
    document.getElementById('produceType').addEventListener('change', renderPrices);
    document.getElementById('produceSearch').addEventListener('input', renderPrices);
    document.getElementById('produceRefresh').addEventListener('click', renderPrices);
    document.getElementById('produceMarketCards').innerHTML = markets.map(m => `<article class="card"><div class="info"><h3>📍 ${m[0]}</h3><div class="muted">${m[1]}</div><p style="line-height:1.8">${m[2]}</p><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m[0]+' '+m[2]+' Sudan')}" target="_blank" rel="noopener">فتح الموقع على الخريطة ↗</a></div></article>`).join('');
    renderPrices();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();