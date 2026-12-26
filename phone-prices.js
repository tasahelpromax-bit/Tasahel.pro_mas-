/* Tasahel Pro Max — Sudan smartphone price guide.
 * Prices are indicative listings from the linked Sudanese retailers, not guaranteed offers.
 */
(() => {
  'use strict';
  const prices = [
    {brand:'Samsung',model:'Galaxy S26 Ultra',storage:'512GB / 12GB',price:15750000,condition:'جديد',seller:'ود النور استور',url:'https://wadelnour.com/products?category=smartphones',city:'كتالوج إلكتروني'},
    {brand:'Samsung',model:'Galaxy S25 Ultra',storage:'256GB / 12GB',price:10800000,condition:'جديد',seller:'ود النور استور',url:'https://wadelnour.com/products?category=smartphones',city:'كتالوج إلكتروني'},
    {brand:'Samsung',model:'Galaxy S24 Ultra',storage:'256GB / 12GB',price:9900000,condition:'جديد',seller:'ود النور استور',url:'https://wadelnour.com/products?category=smartphones',city:'كتالوج إلكتروني'},
    {brand:'Samsung',model:'Galaxy A17',storage:'128GB / 4GB',price:2304000,condition:'جديد',seller:'ود النور استور',url:'https://wadelnour.com/products?category=smartphones',city:'كتالوج إلكتروني'},
    {brand:'Samsung',model:'Galaxy A07',storage:'64GB / 4GB',price:1584000,condition:'جديد',seller:'ود النور استور',url:'https://wadelnour.com/products?category=smartphones',city:'كتالوج إلكتروني'},
    {brand:'Apple',model:'iPhone 18 Pro Max',storage:'128GB',price:21078000,condition:'جديد',seller:'ود النور استور',url:'https://wadelnour.com/products?category=smartphones',city:'كتالوج إلكتروني'},
    {brand:'Apple',model:'iPhone 17 Pro Max',storage:'256GB',price:17820000,condition:'جديد',seller:'ود النور استور',url:'https://wadelnour.com/products?category=smartphones',city:'كتالوج إلكتروني'},
    {brand:'Apple',model:'iPhone 16 Pro Max',storage:'128GB',price:13392000,condition:'جديد',seller:'ود النور استور',url:'https://wadelnour.com/products?category=smartphones',city:'كتالوج إلكتروني'},
    {brand:'Apple',model:'iPhone 15 Pro Max',storage:'128GB',price:9540000,condition:'جديد',seller:'ود النور استور',url:'https://wadelnour.com/products?category=smartphones',city:'كتالوج إلكتروني'},
    {brand:'Apple',model:'iPhone 14 Pro Max',storage:'256GB',price:7920000,condition:'جديد',seller:'ود النور استور',url:'https://wadelnour.com/products?category=smartphones',city:'كتالوج إلكتروني'},
    {brand:'Xiaomi',model:'Redmi Note 14',storage:'256GB / 8GB',price:2880000,condition:'جديد',seller:'ود النور استور',url:'https://wadelnour.com/products?category=smartphones',city:'كتالوج إلكتروني'},
    {brand:'Infinix',model:'Note 60 Pro',storage:'256GB / 8GB',price:4320000,condition:'جديد',seller:'ود النور استور',url:'https://wadelnour.com/products?category=smartphones',city:'كتالوج إلكتروني'},
    {brand:'TECNO',model:'Camon 50 Pro',storage:'256GB / 8GB',price:4172400,condition:'جديد',seller:'ود النور استور',url:'https://wadelnour.com/products?category=smartphones',city:'كتالوج إلكتروني'},
    {brand:'HONOR',model:'X9D',storage:'256GB / 12GB',price:4507200,condition:'جديد',seller:'ود النور استور',url:'https://wadelnour.com/products?category=smartphones',city:'كتالوج إلكتروني'},
    {brand:'HONOR',model:'X5c',storage:'128GB / 4GB',price:1947600,condition:'جديد',seller:'ود النور استور',url:'https://wadelnour.com/products?category=smartphones',city:'كتالوج إلكتروني'}
  ];
  const fmt = n => new Intl.NumberFormat('ar-SD').format(n) + ' ج.س';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function init() {
    if (document.getElementById('phonePricesSection')) return;
    const nav = document.querySelector('header.top nav');
    if (nav) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = '📱 أسعار الهواتف';
      b.addEventListener('click', () => document.getElementById('phonePricesSection')?.scrollIntoView({behavior:'smooth'}));
      nav.appendChild(b);
    }
    const section = document.createElement('section');
    section.id = 'phonePricesSection';
    section.className = 'wrap';
    section.innerHTML = `
      <div class="section-head">
        <div><h2>📱 أسعار الهواتف الذكية في السودان</h2><div class="muted">قارن الأسعار المنشورة حسب الشركة والموديل وسعة التخزين.</div></div>
        <span class="promo-tag">أسعار استرشادية</span>
      </div>
      <div class="notice">هذه أسعار منشورة في كتالوجات ومتاجر إلكترونية سودانية، وليست ضماناً لتوفر الجهاز أو ثبات السعر. اتصل بالبائع وتأكد من السعر والضمان والنسخة قبل الدفع. لا تتوفر حالياً بيانات موثقة لأسعار الجملة.</div>
      <div class="filters">
        <input class="field" id="phonePriceSearch" placeholder="ابحث عن الهاتف أو الموديل..." aria-label="ابحث عن هاتف">
        <select class="field" id="phonePriceBrand" aria-label="الشركة"><option value="">كل الشركات</option></select>
        <select class="field" id="phonePriceSort" aria-label="ترتيب الأسعار"><option value="asc">الأقل سعراً أولاً</option><option value="desc">الأعلى سعراً أولاً</option></select>
      </div>
      <div id="phonePricesCount" class="muted" role="status"></div>
      <div id="phonePricesGrid" class="grid" style="margin-top:14px"></div>
      <div class="muted" style="margin-top:15px;line-height:1.9">مصادر الأسعار: <a href="https://wadelnour.com/products?category=smartphones" target="_blank" rel="noopener">كتالوج ود النور استور</a>. راجع المصدر للتأكد من السعر والتوفر قبل الشراء. آخر مراجعة للروابط: 26 ديسمبر 2026.</div>
    `;
    const shop = document.getElementById('shop');
    if (shop) shop.insertAdjacentElement('beforebegin', section);
    else document.body.appendChild(section);
    const brand = document.getElementById('phonePriceBrand');
    [...new Set(prices.map(p=>p.brand))].sort().forEach(v => { const o=document.createElement('option');o.value=v;o.textContent=v;brand.appendChild(o); });
    ['phonePriceSearch','phonePriceBrand','phonePriceSort'].forEach(id => document.getElementById(id).addEventListener('input', render));
    render();
  }
  function render() {
    const q = (document.getElementById('phonePriceSearch')?.value || '').trim().toLowerCase();
    const brand = document.getElementById('phonePriceBrand')?.value || '';
    const sort = document.getElementById('phonePriceSort')?.value || 'asc';
    const list = prices.filter(p => (!brand || p.brand===brand) && (p.brand+' '+p.model+' '+p.storage).toLowerCase().includes(q)).sort((a,b)=>sort==='asc'?a.price-b.price:b.price-a.price);
    document.getElementById('phonePricesCount').textContent = 'عدد الأجهزة المعروضة: ' + list.length;
    document.getElementById('phonePricesGrid').innerHTML = list.length ? list.map(p => `
      <article class="card"><div class="product-art">📱</div><div class="info">
        <div class="muted">${esc(p.brand)} · ${esc(p.condition)}</div><h3>${esc(p.model)}</h3>
        <div class="muted">${esc(p.storage)}</div><div class="price">${fmt(p.price)}</div>
        <div class="muted">البائع: ${esc(p.seller)}</div><div class="muted">النطاق: ${esc(p.city)}</div>
        <a class="primary" href="${esc(p.url)}" target="_blank" rel="noopener" style="display:block;text-align:center;text-decoration:none;padding:12px;border-radius:12px;margin-top:12px">تحقق من السعر والتوفر</a>
      </div></article>`).join('') : '<div class="empty">لا توجد هواتف مطابقة لبحثك.</div>';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true}); else init();
})();
