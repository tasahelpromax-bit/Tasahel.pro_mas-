const express = require('express');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const webpush = require('web-push');

const app = express();
// Render terminates TLS and forwards one trusted proxy hop.
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({
  // API service: send conservative browser security headers on every response.
  strictTransportSecurity: { maxAge: 63072000, includeSubDomains: true, preload: true },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  xContentTypeOptions: true,
  xFrameOptions: { action: 'deny' },
  crossOriginOpenerPolicy: { policy: 'same-origin' },
  permittedCrossDomainPolicies: { permittedPolicies: 'none' },
  dnsPrefetchControl: { allow: false }
}));
// Keep ordinary API payloads small. Only the authenticated PDF upload route may
// receive a large JSON body (50 MiB PDF encoded as base64).
const standardJsonParser = express.json({ limit: '2mb', strict: true });
const bookJsonParser = express.json({ limit: '70mb', strict: true });
app.use((req, res, next) => {
  if (req.method === 'POST' && req.path === '/api/admin/books') {
    // Authenticate before buffering a potentially large PDF payload.
    return adminOnly(req, res, () => bookJsonParser(req, res, next));
  }
  return standardJsonParser(req, res, next);
});
const nodemailer = require('nodemailer');
const ALERT_EMAIL = process.env.ALERT_EMAIL || 'Tasahelpromax@gmail.com';
let mailTransport = null;
let mailTransportKey = '';
const alertCooldown = new Map();

async function sendSystemAlert(subject, message) {
  const mailSubject = '[Tasahel Pro Max] ' + String(subject).slice(0, 150);
  const mailText = String(message).slice(0, 5000);

  // Render Free blocks outbound SMTP ports; use Resend's HTTPS API when configured.
  if (process.env.RESEND_API_KEY) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + process.env.RESEND_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || 'Tasahel Pro Max <onboarding@resend.dev>',
          to: [ALERT_EMAIL],
          subject: mailSubject,
          text: mailText
        }),
        signal: AbortSignal.timeout(15000)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        console.error('[ALERT_EMAIL_SEND_FAILED] Resend HTTP ' + response.status + ': ' + String(result.message || result.name || 'request rejected').slice(0, 240));
        return false;
      }
      console.log('[ALERT_EMAIL_SENT] provider=resend id=' + String(result.id || 'accepted').slice(0, 100));
      return true;
    } catch (error) {
      console.error('[ALERT_EMAIL_SEND_FAILED] Resend: ' + String(error.message || 'request failed').slice(0, 240));
      return false;
    }
  }

  // SMTP is opt-in. Render Free blocks outbound SMTP; use the HTTPS Resend API above.
  if (process.env.SMTP_ENABLED !== 'true') {
    console.warn('[ALERT_EMAIL_NOT_CONFIGURED] Email alerts require RESEND_API_KEY; SMTP fallback is disabled unless SMTP_ENABLED=true.');
    return false;
  }
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.error('[ALERT_EMAIL_NOT_CONFIGURED] Set RESEND_API_KEY to enable email alerts on Render Free.');
    return false;
  }
  const key = [SMTP_HOST, SMTP_PORT || '587', SMTP_USER, SMTP_PASS].join('|');
  if (!mailTransport || mailTransportKey !== key) {
    mailTransport = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 587),
      secure: Number(SMTP_PORT || 587) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000
    });
    mailTransportKey = key;
  }
  try {
    await mailTransport.sendMail({
      from: process.env.ALERT_FROM || SMTP_USER,
      to: ALERT_EMAIL,
      subject: mailSubject,
      text: mailText
    });
    console.log('[ALERT_EMAIL_SENT] provider=smtp');
    return true;
  } catch (error) {
    console.error('[ALERT_EMAIL_SEND_FAILED] SMTP: ' + String(error.message || 'send failed').slice(0, 240));
    return false;
  }
}

function queueSystemAlert(key, subject, message) {
  const now = Date.now();
  const last = alertCooldown.get(key) || 0;
  if (now - last < 5 * 60 * 1000) return;
  alertCooldown.set(key, now);
  void sendSystemAlert(subject, message);
}

// Notify the store owner about server-side HTTP failures (5xx), without exposing secrets.
app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on('finish', () => {
    if (res.statusCode >= 500) {
      const route = String(req.path || '/').slice(0, 180);
      queueSystemAlert('http:' + res.statusCode + ':' + route,
        'خطأ في الخادم HTTP ' + res.statusCode,
        'حدث خطأ في متجر Tasahel Pro Max.\nالمسار: ' + route +
        '\nالطريقة: ' + req.method + '\nالحالة: ' + res.statusCode +
        '\nالمدة: ' + (Date.now() - startedAt) + 'ms' +
        '\nالوقت: ' + new Date().toISOString());
    }
  });
  next();
});

const allowedOrigins = new Set([
  'https://tasahel-pro-max.onrender.com',
  'https://tasahel-pro-max-70su.onrender.com'
]);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(origin && !allowedOrigins.has(origin) ? 403 : 204);
  next();
});
app.use('/api/admin', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  next();
});
const adminWriteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'تم تجاوز عدد عمليات الإدارة مؤقتاً. انتظر قليلاً ثم حاول مجدداً.' }
});
app.use('/api/admin', (req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && req.path !== '/login') {
    return adminWriteLimiter(req, res, next);
  }
  return next();
});
app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, limit: 180, standardHeaders: 'draft-7', legacyHeaders: false }));
// Operational/security audit: record only status, route and hashed source IP.
app.use((req,res,next)=>{
  res.on('finish',()=>{
    const status=Number(res.statusCode||0),route=String(req.path||'/').slice(0,180);
    const suspicious=['.env','.git','.sql','.bak','wp-admin','phpmyadmin'].some(token=>route.toLowerCase().includes(token));
    if(![401,403,429].includes(status)&&status<500&&!suspicious)return;
    const ipHash=crypto.createHash('sha256').update(String(req.ip||'unknown')).digest('hex');
    const eventType=suspicious?'suspicious_path':status===401?'auth_failure':status===403?'forbidden':status===429?'rate_limited':'server_error';
    void (async()=>{
      try{
        await pool.query('INSERT INTO security_events(event_type,request_path,request_method,status_code,ip_hash,user_agent) VALUES($1,$2,$3,$4,$5,$6)',
          [eventType,route,String(req.method||'').slice(0,10),status,ipHash,String(req.headers['user-agent']||'').slice(0,240)]);
        if(['auth_failure','rate_limited','suspicious_path'].includes(eventType)){
          const recent=await pool.query("SELECT COUNT(*)::int AS attempts FROM security_events WHERE ip_hash=$1 AND created_at>=NOW()-INTERVAL '10 minutes' AND event_type IN ('auth_failure','rate_limited','suspicious_path')",[ipHash]);
          if(Number(recent.rows[0]?.attempts||0)>=5)queueSystemAlert('security-burst:'+ipHash,'تنبيه أمني: محاولات غير طبيعية',
            'رصد النظام خمس محاولات أو أكثر خلال عشر دقائق. المسار الأخير: '+route+'، نوع الحدث: '+eventType+'، الوقت: '+new Date().toISOString()+'. تم حفظ بصمة مجهولة للمصدر دون تخزين عنوان IP الخام.');
        }
      }catch(error){console.error('[SECURITY_AUDIT_WRITE_FAILED] '+String(error.message||'').slice(0,160));}
    })();
  });
  next();
});

const orderSubmitLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false });
// Protect customer order/loyalty lookups from automated ID-and-phone guessing.
const orderLookupLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'محاولات كثيرة للتحقق. انتظر 15 دقيقة ثم حاول مجدداً.' } });
const sellerRegisterLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false });
const videoAdSubmitLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false });
const supplierInquiryLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'وصلت إلى الحد المسموح لطلبات التوريد. حاول لاحقاً.' } });
const videoEventLimiter = rateLimit({ windowMs: 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Verify the PostgreSQL server certificate; do not disable TLS certificate checks.
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: true },
  max: 10,
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 30000
});
const JWT_SECRET = process.env.JWT_SECRET;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

async function initDb() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
  if (!JWT_SECRET || JWT_SECRET.length < 32) throw new Error('Set JWT_SECRET to a random secret of at least 32 characters');
  await pool.query(`
    CREATE TABLE IF NOT EXISTS market_prices (
      id BIGSERIAL PRIMARY KEY,
      product_name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'أخرى',
      wholesale_price NUMERIC(14,2) NOT NULL CHECK (wholesale_price >= 0),
      retail_price NUMERIC(14,2) NOT NULL CHECK (retail_price >= 0),
      currency TEXT NOT NULL DEFAULT 'SDG' CHECK (currency IN ('SDG','USD')),
      unit TEXT NOT NULL DEFAULT 'للوحدة',
      market TEXT NOT NULL DEFAULT '',
      state TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT '',
      verified BOOLEAN NOT NULL DEFAULT FALSE,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS products (
      id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL DEFAULT 'أخرى',
      price_sdg NUMERIC(14,2) NOT NULL DEFAULT 0, price_usd NUMERIC(14,2) NOT NULL DEFAULT 0,
      emoji TEXT NOT NULL DEFAULT '📦', image_url TEXT NOT NULL DEFAULT '', active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS orders (
      id BIGSERIAL PRIMARY KEY, customer_name TEXT NOT NULL, phone TEXT NOT NULL,
      address TEXT NOT NULL, currency TEXT NOT NULL CHECK (currency IN ('SDG','USD')),
      payment_method TEXT NOT NULL DEFAULT 'بنكك', notes TEXT NOT NULL DEFAULT '',
      items JSONB NOT NULL, total NUMERIC(14,2) NOT NULL, status TEXT NOT NULL DEFAULT 'جديد',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS sellers (
      id BIGSERIAL PRIMARY KEY, shop_name TEXT NOT NULL, owner_name TEXT NOT NULL,
      phone TEXT NOT NULL, whatsapp TEXT NOT NULL DEFAULT '', country TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '', product_name TEXT NOT NULL DEFAULT '',
      product_price NUMERIC(14,2), currency TEXT NOT NULL DEFAULT 'SDG' CHECK(currency IN ('SDG','USD')),
      image_url TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), reviewed_at TIMESTAMPTZ
    );
    CREATE TABLE IF NOT EXISTS seller_ads (
      id BIGSERIAL PRIMARY KEY, seller_id BIGINT NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
      starts_at TIMESTAMPTZ NOT NULL, ends_at TIMESTAMPTZ NOT NULL,
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','expired','paused')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS store_settings (
      key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS site_analytics_events (
      id BIGSERIAL PRIMARY KEY, visitor_id VARCHAR(64) NOT NULL,
      event_type TEXT NOT NULL CHECK (event_type IN ('page_view','app_installed','install_prompt_accepted','ios_install_guide_opened')),
      page_path TEXT NOT NULL DEFAULT '/', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS site_analytics_events_created_idx ON site_analytics_events(created_at DESC);
    CREATE INDEX IF NOT EXISTS site_analytics_events_type_created_idx ON site_analytics_events(event_type, created_at DESC);
    CREATE INDEX IF NOT EXISTS site_analytics_events_visitor_idx ON site_analytics_events(visitor_id, created_at DESC);
  `);
  await pool.query("ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT NOT NULL DEFAULT ''");
  await pool.query(`CREATE TABLE IF NOT EXISTS product_reviews (id BIGSERIAL PRIMARY KEY, product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE, customer_name TEXT NOT NULL, rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5), comment TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), reviewed_at TIMESTAMPTZ)`);
  await pool.query('CREATE INDEX IF NOT EXISTS product_reviews_product_status_idx ON product_reviews(product_id,status,created_at DESC)');
  await pool.query(`CREATE TABLE IF NOT EXISTS video_ads (
    id BIGSERIAL PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
    seller_name TEXT NOT NULL, phone TEXT NOT NULL, video_url TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
    starts_at TIMESTAMPTZ, ends_at TIMESTAMPTZ, views BIGINT NOT NULL DEFAULT 0,
    clicks BIGINT NOT NULL DEFAULT 0, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ
  )`);
  await pool.query('CREATE INDEX IF NOT EXISTS video_ads_status_dates_idx ON video_ads(status,starts_at,ends_at)');
  await pool.query(`CREATE TABLE IF NOT EXISTS library_books (
    id BIGSERIAL PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
    file_name TEXT NOT NULL, file_data BYTEA NOT NULL, file_size INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await pool.query('CREATE INDEX IF NOT EXISTS library_books_created_idx ON library_books(created_at DESC)');
  await pool.query(`CREATE TABLE IF NOT EXISTS push_subscriptions (id BIGSERIAL PRIMARY KEY, endpoint TEXT NOT NULL UNIQUE, subscription JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  await pool.query("INSERT INTO store_settings(key,value) VALUES ('notify_offers','true'),('notify_books','true'),('notify_admin','true'),('notify_updates','true') ON CONFLICT(key) DO NOTHING");
  await pool.query(`CREATE TABLE IF NOT EXISTS loyalty_ledger (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
    phone TEXT NOT NULL,
    points INTEGER NOT NULL CHECK(points >= 0),
    currency TEXT NOT NULL CHECK(currency IN ('SDG','USD')),
    order_total NUMERIC(14,2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await pool.query('CREATE INDEX IF NOT EXISTS loyalty_ledger_phone_idx ON loyalty_ledger(phone,created_at DESC)');
  await pool.query(`CREATE TABLE IF NOT EXISTS affiliate_partners (
    id BIGSERIAL PRIMARY KEY, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
    phone TEXT NOT NULL, commission_rate NUMERIC(5,2) NOT NULL CHECK(commission_rate > 0 AND commission_rate <= 30),
    active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await pool.query(`CREATE TABLE IF NOT EXISTS affiliate_commissions (
    id BIGSERIAL PRIMARY KEY, affiliate_id BIGINT NOT NULL REFERENCES affiliate_partners(id),
    order_id BIGINT NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
    amount NUMERIC(14,2) NOT NULL CHECK(amount >= 0), currency TEXT NOT NULL CHECK(currency IN ('SDG','USD')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','paid','rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), reviewed_at TIMESTAMPTZ
  )`);
  await pool.query(`CREATE TABLE IF NOT EXISTS order_risk_alerts (
    id BIGSERIAL PRIMARY KEY, order_id BIGINT NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
    risk_score INTEGER NOT NULL DEFAULT 0, reasons JSONB NOT NULL DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','reviewed','false_positive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), reviewed_at TIMESTAMPTZ
  )`);
  await pool.query('CREATE INDEX IF NOT EXISTS order_risk_alerts_status_idx ON order_risk_alerts(status,created_at DESC)');
  await pool.query('ALTER TABLE orders ADD COLUMN IF NOT EXISTS affiliate_code TEXT');
  await pool.query('CREATE INDEX IF NOT EXISTS affiliate_commissions_status_idx ON affiliate_commissions(status,created_at DESC)');
  await pool.query(`CREATE TABLE IF NOT EXISTS jobs (id BIGSERIAL PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', job_type TEXT NOT NULL DEFAULT 'عن بُعد', location TEXT NOT NULL DEFAULT '', contact_email TEXT NOT NULL DEFAULT '', active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  await pool.query('CREATE INDEX IF NOT EXISTS jobs_active_created_idx ON jobs(active,created_at DESC)');
  await pool.query(`CREATE TABLE IF NOT EXISTS supplier_inquiries (
    id BIGSERIAL PRIMARY KEY, customer_name TEXT NOT NULL, phone TEXT NOT NULL,
    sector TEXT NOT NULL, item_details TEXT NOT NULL, quantity TEXT NOT NULL DEFAULT '',
    state TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','contacted','closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await pool.query('CREATE INDEX IF NOT EXISTS supplier_inquiries_status_created_idx ON supplier_inquiries(status,created_at DESC)');

  await pool.query(`
    ALTER TABLE products ADD COLUMN IF NOT EXISTS stock_qty NUMERIC(14,3) NOT NULL DEFAULT 0;
    ALTER TABLE products ADD COLUMN IF NOT EXISTS reorder_level NUMERIC(14,3) NOT NULL DEFAULT 0;
    ALTER TABLE products ADD COLUMN IF NOT EXISTS cost_sdg NUMERIC(14,2) NOT NULL DEFAULT 0;
    ALTER TABLE products ADD COLUMN IF NOT EXISTS cost_usd NUMERIC(14,2) NOT NULL DEFAULT 0;
    CREATE TABLE IF NOT EXISTS suppliers (
      id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL, sector TEXT NOT NULL DEFAULT 'أخرى',
      contact_name TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '',
      whatsapp TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '',
      state TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '', active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS suppliers_active_name_idx ON suppliers(active,name);
    CREATE TABLE IF NOT EXISTS purchase_orders (
      id BIGSERIAL PRIMARY KEY, supplier_id BIGINT REFERENCES suppliers(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'ordered' CHECK(status IN ('ordered','received','cancelled')),
      currency TEXT NOT NULL DEFAULT 'SDG' CHECK(currency IN ('SDG','USD')),
      notes TEXT NOT NULL DEFAULT '', total NUMERIC(14,2) NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), received_at TIMESTAMPTZ
    );
    CREATE TABLE IF NOT EXISTS purchase_order_items (
      id BIGSERIAL PRIMARY KEY, purchase_order_id BIGINT NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
      product_id BIGINT NOT NULL REFERENCES products(id), quantity NUMERIC(14,3) NOT NULL CHECK(quantity > 0),
      unit_cost NUMERIC(14,2) NOT NULL CHECK(unit_cost >= 0), line_total NUMERIC(14,2) NOT NULL
    );
    CREATE INDEX IF NOT EXISTS purchase_order_items_order_idx ON purchase_order_items(purchase_order_id);
    CREATE TABLE IF NOT EXISTS stock_movements (
      id BIGSERIAL PRIMARY KEY, product_id BIGINT NOT NULL REFERENCES products(id),
      movement_type TEXT NOT NULL CHECK(movement_type IN ('opening','purchase','adjustment_in','adjustment_out','sale','return')),
      quantity_delta NUMERIC(14,3) NOT NULL, reference TEXT NOT NULL DEFAULT '',
      note TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS stock_movements_product_created_idx ON stock_movements(product_id,created_at DESC);
  `);



  await pool.query(`CREATE TABLE IF NOT EXISTS security_events (
    id BIGSERIAL PRIMARY KEY,event_type TEXT NOT NULL,request_path TEXT NOT NULL DEFAULT '',
    request_method TEXT NOT NULL DEFAULT '',status_code INTEGER NOT NULL DEFAULT 0,
    ip_hash VARCHAR(64) NOT NULL DEFAULT '',user_agent TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await pool.query('CREATE INDEX IF NOT EXISTS security_events_created_idx ON security_events(created_at DESC)');
  await pool.query('CREATE INDEX IF NOT EXISTS security_events_ip_created_idx ON security_events(ip_hash,created_at DESC)');

  // Log non-secret database identity after schema initialization to diagnose
  // mismatches between the Render database inspected manually and runtime.
  const diagnostic = await pool.query(`
    SELECT current_database() AS database_name,
           current_schema() AS schema_name,
           (SELECT count(*)::int
              FROM information_schema.tables
             WHERE table_schema = 'public') AS public_table_count
  `);
  console.info('Database startup diagnostic:', diagnostic.rows[0]);

}


const analyticsEventLimiter = rateLimit({ windowMs: 60 * 1000, limit: 40, standardHeaders: 'draft-7', legacyHeaders: false });
app.post('/api/analytics/event', analyticsEventLimiter, async (req,res) => {
  const visitorId=String(req.body?.visitor_id||''), eventType=String(req.body?.event_type||''), pagePath=String(req.body?.page_path||'/');
  if(!/^[a-zA-Z0-9_-]{12,64}$/.test(visitorId)||!['page_view','app_installed','install_prompt_accepted','ios_install_guide_opened'].includes(eventType)||!pagePath.startsWith('/')||pagePath.length>180||pagePath.startsWith('/api'))return res.status(400).json({error:'بيانات الإحصائية غير صالحة'});
  try{await pool.query('INSERT INTO site_analytics_events(visitor_id,event_type,page_path) VALUES($1,$2,$3)',[visitorId,eventType,pagePath]);res.status(202).json({ok:true});}
  catch(_){res.status(503).json({error:'تعذر تسجيل الإحصائية'});}
});
app.get('/api/admin/analytics',adminOnly,async(req,res)=>{
 const range=[7,30,90,365].includes(Number(req.query.range))?Number(req.query.range):7;
 try{
  const totals=await pool.query("SELECT COUNT(*) FILTER(WHERE event_type='page_view')::int AS page_views,COUNT(DISTINCT visitor_id) FILTER(WHERE event_type='page_view')::int AS unique_visitors,COUNT(*) FILTER(WHERE event_type='app_installed')::int AS app_installs,COUNT(*) FILTER(WHERE event_type='install_prompt_accepted')::int AS install_prompts,COUNT(*) FILTER(WHERE event_type='ios_install_guide_opened')::int AS ios_install_guides FROM site_analytics_events");
  const period=await pool.query("SELECT COUNT(*) FILTER(WHERE event_type='page_view')::int AS page_views,COUNT(DISTINCT visitor_id) FILTER(WHERE event_type='page_view')::int AS unique_visitors,COUNT(*) FILTER(WHERE event_type='app_installed')::int AS app_installs,COUNT(*) FILTER(WHERE event_type='install_prompt_accepted')::int AS install_prompts,COUNT(*) FILTER(WHERE event_type='ios_install_guide_opened')::int AS ios_install_guides FROM site_analytics_events WHERE created_at>=NOW()-($1::int*INTERVAL '1 day')",[range]);
  const daily=await pool.query("SELECT TO_CHAR(day,'YYYY-MM-DD') AS date,COALESCE(SUM(page_views),0)::int AS page_views,COALESCE(SUM(installs),0)::int AS installs FROM(SELECT DATE_TRUNC('day',created_at) AS day,COUNT(*) FILTER(WHERE event_type='page_view') AS page_views,COUNT(*) FILTER(WHERE event_type='app_installed') AS installs FROM site_analytics_events WHERE created_at>=NOW()-($1::int*INTERVAL '1 day') GROUP BY DATE_TRUNC('day',created_at)) days ORDER BY day DESC LIMIT 90",[range]);
  res.set('Cache-Control','no-store');res.json({range,totals:totals.rows[0],period:period.rows[0],daily:daily.rows});
 }catch(_){res.status(500).json({error:'تعذر تحميل إحصائيات المتجر'});}
});

function adminOnly(req,res,next) {
  const authorization = req.headers.authorization || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) return res.status(401).json({ error:'يلزم تسجيل دخول الإدارة' });
  try {
    const payload = jwt.verify(match[1], JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: 'tasahel-pro-max',
      audience: 'tasahel-admin'
    });
    if (payload.role !== 'admin') throw new Error('role');
    next();
  } catch (_) {
    res.status(401).json({ error:'انتهت جلسة الإدارة أو أن رمز الدخول غير صالح. سجّل الدخول مجدداً.' });
  }
}
function cleanText(v,max=300) { return String(v ?? '').trim().slice(0,max); }

app.get('/api/admin/monitoring/overview',adminOnly,async(_req,res)=>{
  try{
    const [db,events,latest,orders,products]=await Promise.all([
      pool.query('SELECT 1 AS ok'),
      pool.query("SELECT event_type,COUNT(*)::int AS count FROM security_events WHERE created_at>=NOW()-INTERVAL '24 hours' GROUP BY event_type ORDER BY count DESC"),
      pool.query("SELECT id,event_type,request_path,request_method,status_code,user_agent,created_at FROM security_events ORDER BY created_at DESC LIMIT 20"),
      pool.query("SELECT COUNT(*)::int AS total,COUNT(*) FILTER(WHERE status='جديد')::int AS new_count FROM orders"),
      pool.query("SELECT COUNT(*)::int AS total,COUNT(*) FILTER(WHERE active=true)::int AS active FROM products")
    ]);
    res.set('Cache-Control','no-store');
    res.json({status:'ok',database:db.rows[0]?.ok===1?'connected':'unknown',uptime_seconds:Math.floor(process.uptime()),node_version:process.version,checked_at:new Date().toISOString(),security_last_24h:events.rows,recent_events:latest.rows,orders:orders.rows[0],products:products.rows[0]});
  }catch(error){console.error('[ADMIN_MONITORING_FAILED] '+String(error.message||'').slice(0,180));res.status(503).json({status:'degraded',database:'unavailable',error:'تعذر إكمال فحص المراقبة حالياً.'});}
});

const PUSH_CATEGORIES = ['offers','books','admin','updates'];
const PUSH_SETTING_KEYS = PUSH_CATEGORIES.map(x=>'notify_'+x);
function pushConfigured(){return Boolean(process.env.VAPID_PUBLIC_KEY&&process.env.VAPID_PRIVATE_KEY);}
function configurePush(){if(pushConfigured())webpush.setVapidDetails('mailto:'+ALERT_EMAIL,process.env.VAPID_PUBLIC_KEY,process.env.VAPID_PRIVATE_KEY);}
async function sendPushNotification(category,title,body,url='/'){
  if(!PUSH_CATEGORIES.includes(category)||!pushConfigured())return {sent:0,skipped:true};
  configurePush();
  const setting=await pool.query('SELECT value FROM store_settings WHERE key=$1',['notify_'+category]);
  if(setting.rows[0]?.value!=='true')return {sent:0,disabled:true};
  const {rows}=await pool.query('SELECT id,endpoint,subscription FROM push_subscriptions');
  let sent=0;
  await Promise.all(rows.map(async row=>{try{await webpush.sendNotification(row.subscription,JSON.stringify({title:String(title).slice(0,100),body:String(body).slice(0,240),url:String(url).startsWith('/')?url:'/'}));sent++;}catch(error){if(error.statusCode===404||error.statusCode===410)await pool.query('DELETE FROM push_subscriptions WHERE id=$1',[row.id]).catch(()=>{});}}));
  return {sent};
}
const pushSubscribeLimiter=rateLimit({windowMs:60*60*1000,limit:10,standardHeaders:'draft-7',legacyHeaders:false});
app.get('/api/push/public-key',(_req,res)=>{if(!pushConfigured())return res.status(503).json({error:'خدمة الإشعارات لم تكتمل إعداداتها بعد'});res.set('Cache-Control','no-store');res.json({publicKey:process.env.VAPID_PUBLIC_KEY});});
app.post('/api/push/subscribe',pushSubscribeLimiter,async(req,res)=>{const sub=req.body?.subscription;if(!sub?.endpoint||!sub?.keys?.p256dh||!sub?.keys?.auth||!String(sub.endpoint).startsWith('https://'))return res.status(400).json({error:'بيانات الاشتراك غير صالحة'});try{await pool.query('INSERT INTO push_subscriptions(endpoint,subscription) VALUES($1,$2) ON CONFLICT(endpoint) DO UPDATE SET subscription=EXCLUDED.subscription,updated_at=NOW()',[String(sub.endpoint).slice(0,2000),JSON.stringify(sub)]);res.status(201).json({ok:true});}catch(_){res.status(500).json({error:'تعذر حفظ اشتراك الإشعارات'});}});
app.post('/api/push/unsubscribe',async(req,res)=>{const endpoint=String(req.body?.endpoint||'');if(!endpoint.startsWith('https://'))return res.status(400).json({error:'عنوان الاشتراك غير صالح'});try{await pool.query('DELETE FROM push_subscriptions WHERE endpoint=$1',[endpoint]);res.json({ok:true});}catch(_){res.status(500).json({error:'تعذر إلغاء الاشتراك'});}});
app.get('/api/admin/notifications',adminOnly,async(_req,res)=>{try{const {rows}=await pool.query('SELECT key,value FROM store_settings WHERE key=ANY($1::text[])', [PUSH_SETTING_KEYS]);const settings=Object.fromEntries(PUSH_CATEGORIES.map(c=>[c,rows.find(r=>r.key==='notify_'+c)?.value==='true']));const count=await pool.query('SELECT COUNT(*)::int AS count FROM push_subscriptions');res.set('Cache-Control','no-store');res.json({settings,subscribers:count.rows[0].count,configured:pushConfigured()});}catch(_){res.status(500).json({error:'تعذر تحميل إعدادات الإشعارات'});}});
app.put('/api/admin/notifications',adminOnly,async(req,res)=>{const settings=req.body?.settings||{};try{for(const category of PUSH_CATEGORIES){const value=settings[category]===true?'true':'false';await pool.query('INSERT INTO store_settings(key,value) VALUES($1,$2) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value',['notify_'+category,value]);}res.json({ok:true});}catch(_){res.status(500).json({error:'تعذر حفظ إعدادات الإشعارات'});}});
app.post('/api/admin/notifications/send',adminOnly,async(req,res)=>{const category=String(req.body?.category||''),title=cleanText(req.body?.title,100),body=cleanText(req.body?.body,240),url=cleanText(req.body?.url,300)||'/';if(!PUSH_CATEGORIES.includes(category)||!title||!body)return res.status(400).json({error:'اختر نوع الإشعار وأدخل العنوان والرسالة'});try{const result=await sendPushNotification(category,title,body,url);if(result.skipped)return res.status(503).json({error:'مفاتيح الإشعارات غير مهيأة على الخادم'});if(result.disabled)return res.status(409).json({error:'هذا النوع من الإشعارات معطّل من إعدادات الإدارة'});res.json({ok:true,sent:result.sent});}catch(_){res.status(500).json({error:'تعذر إرسال الإشعار'});}});
function cleanImageUrl(v) { const value=String(v ?? '').trim(); if (/^https?:\/\//i.test(value)) return value.slice(0,1000); if (value.length <= 1600000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(value)) return value; return ''; }

app.get('/api/health', async (_req,res) => {
  try { await pool.query('SELECT 1'); res.json({ok:true,database:'connected'}); }
  catch (error) { queueSystemAlert('database-health','تعذر الاتصال بقاعدة البيانات','فشل فحص قاعدة البيانات في متجر Tasahel Pro Max.\nالوقت: '+new Date().toISOString()+'\nالسبب: '+String(error.message||'unknown').slice(0,300)); res.status(503).json({ok:false,database:'unavailable'}); }
});

const bookUploadLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false });
app.get('/api/books', async (_req,res) => {
  try { const {rows}=await pool.query('SELECT id,title,description,file_name,file_size,created_at FROM library_books ORDER BY created_at DESC LIMIT 200'); res.set('Cache-Control','no-store'); res.json(rows); }
  catch (_) { res.status(500).json({error:'تعذر تحميل مكتبة الكتب'}); }
});
app.get('/api/books/:id/download', async (req,res) => {
  const id=Number(req.params.id);
  if(!Number.isSafeInteger(id)||id<1) return res.status(400).json({error:'رقم الكتاب غير صالح'});
  try {
    const {rows}=await pool.query('SELECT file_name,file_data,file_size FROM library_books WHERE id=$1',[id]);
    if(!rows.length) return res.status(404).json({error:'الكتاب غير موجود'});
    const book=rows[0], safeName=String(book.file_name||'book.pdf').replace(/[\r\n"]/g,'_');
    res.set({'Content-Type':'application/pdf','Content-Disposition':"attachment; filename=\"book.pdf\"; filename*=UTF-8''"+encodeURIComponent(safeName),'Content-Length':String(book.file_size),'X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store'});
    res.send(book.file_data);
  } catch (_) { res.status(500).json({error:'تعذر تنزيل الكتاب حالياً'}); }
});
app.post('/api/admin/books',adminOnly,bookUploadLimiter,async(req,res)=>{
  const b=req.body||{},title=cleanText(b.title,160),description=cleanText(b.description,1000),fileName=cleanText(b.file_name,180)||'book.pdf';
  const dataUrl=String(b.file_data||''), prefix='data:application/pdf;base64,';
  if(!title||!dataUrl.startsWith(prefix)) return res.status(400).json({error:'أدخل عنوان الكتاب واختر ملف PDF صالحاً'});
  const encoded=dataUrl.slice(prefix.length);
  if(!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) return res.status(400).json({error:'صيغة ملف PDF غير صالحة'});
  const buffer=Buffer.from(encoded,'base64');
  if(!buffer.length||buffer.length>50*1024*1024||buffer.subarray(0,5).toString()!=='%PDF-') return res.status(400).json({error:'يجب أن يكون الملف PDF صالحاً وحجمه لا يتجاوز 50 ميجابايت'});
  try {
    const {rows}=await pool.query('INSERT INTO library_books(title,description,file_name,file_data,file_size) VALUES($1,$2,$3,$4,$5) RETURNING id,title,description,file_name,file_size,created_at',[title,description,fileName,buffer,buffer.length]);
    void sendPushNotification('books','كتاب جديد في مكتبة Tasahel Pro Max',title,'/#books');
    res.status(201).json(rows[0]);
  } catch (_) { res.status(500).json({error:'تعذر حفظ الكتاب في المكتبة'}); }
});
app.delete('/api/admin/books/:id',adminOnly,async(req,res)=>{
  const id=Number(req.params.id);
  if(!Number.isSafeInteger(id)||id<1) return res.status(400).json({error:'رقم الكتاب غير صالح'});
  try { const result=await pool.query('DELETE FROM library_books WHERE id=$1 RETURNING id',[id]); if(!result.rowCount)return res.status(404).json({error:'الكتاب غير موجود'}); res.json({ok:true}); }
  catch (_) { res.status(500).json({error:'تعذر حذف الكتاب'}); }
});

app.get('/api/market-prices', async (req,res) => {
  const category=cleanText(req.query.category,80), state=cleanText(req.query.state,80), market=cleanText(req.query.market,100), q=cleanText(req.query.q,120);
  try {
    const {rows}=await pool.query(
      `SELECT id,product_name,category,wholesale_price,retail_price,currency,unit,market,state,source,updated_at
       FROM market_prices WHERE verified=TRUE
       AND ($1='' OR category=$1) AND ($2='' OR state=$2) AND ($3='' OR market=$3)
       AND ($4='' OR product_name ILIKE '%'||$4||'%')
       ORDER BY updated_at DESC LIMIT 300`,
      [category,state,market,q]
    );
    res.json(rows);
  } catch (_) { res.status(500).json({error:'تعذر تحميل أسعار الجملة والقطاعي'}); }
});
app.post('/api/admin/market-prices', adminOnly, async (req,res) => {
  const b=req.body||{}, product=cleanText(b.product_name,140);
  const wholesale=Number(b.wholesale_price), retail=Number(b.retail_price);
  const currency=b.currency==='USD'?'USD':'SDG';
  if(!product||!Number.isFinite(wholesale)||wholesale<0||!Number.isFinite(retail)||retail<0||retail<wholesale)
    return res.status(400).json({error:'أدخل اسم السلعة وأسعاراً صحيحة، ويجب ألا يقل القطاعي عن الجملة.'});
  try {
    const {rows}=await pool.query(
      `INSERT INTO market_prices(product_name,category,wholesale_price,retail_price,currency,unit,market,state,source,verified)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id,product_name,category,wholesale_price,retail_price,currency,unit,market,state,source,verified,updated_at`,
      [product,cleanText(b.category,80)||'أخرى',wholesale,retail,currency,cleanText(b.unit,40)||'للوحدة',cleanText(b.market,100),cleanText(b.state,80),cleanText(b.source,180),b.verified===true]
    );
    res.status(201).json(rows[0]);
  } catch (_) { res.status(500).json({error:'تعذر حفظ السعر'}); }
});
app.put('/api/admin/market-prices/:id/verify', adminOnly, async (req,res) => {
  try {
    const {rows}=await pool.query('UPDATE market_prices SET verified=$1,updated_at=NOW() WHERE id=$2 RETURNING id,verified',[req.body?.verified===true,req.params.id]);
    if(!rows.length)return res.status(404).json({error:'السعر غير موجود'});
    res.json(rows[0]);
  } catch (_) { res.status(500).json({error:'تعذر تحديث حالة التحقق'}); }
});
app.delete('/api/admin/market-prices/:id', adminOnly, async (req,res) => {
  try {
    const {rowCount}=await pool.query('DELETE FROM market_prices WHERE id=$1',[req.params.id]);
    if(!rowCount)return res.status(404).json({error:'السعر غير موجود'});
    res.json({ok:true});
  } catch (_) { res.status(500).json({error:'تعذر حذف السعر'}); }
});

app.get('/api/products', async (_req,res) => {
  try {
    const { rows } = await pool.query('SELECT id,name,category,price_sdg,price_usd,emoji,image_url FROM products WHERE active=TRUE ORDER BY created_at DESC');
    res.json(rows);
  } catch (_) { res.status(500).json({error:'تعذر تحميل المنتجات'}); }
});
app.post('/api/orders', orderSubmitLimiter, async (req,res) => {
  const b=req.body || {};
  const name=cleanText(b.name,120), phone=cleanText(b.phone,40), address=cleanText(b.address,500);
  const currency=b.currency === 'USD' ? 'USD' : 'SDG';
  if (!name || !phone || !address || !Array.isArray(b.items) || !b.items.length || b.items.length>50) return res.status(400).json({error:'بيانات الطلب غير مكتملة'});
  const client=await pool.connect();
  try {
    await client.query('BEGIN');
    let total=0; const verified=[];
    const couponCode=cleanText(b.coupon_code,30).toUpperCase();
    const couponPercent=couponCode==='TASAHEL10'?10:(couponCode==='WELCOME5'?5:0);
    if(couponCode&&!couponPercent) throw new Error('رمز الخصم غير صالح');
    for (const item of b.items) {
      const id=Number(item.id), qty=Math.max(1,Math.min(99,Number(item.qty)||1));
      if (!Number.isSafeInteger(id)) throw new Error('منتج غير صالح');
      const p=await client.query('SELECT id,name,price_sdg,price_usd FROM products WHERE id=$1 AND active=TRUE FOR SHARE',[id]);
      if (!p.rowCount) throw new Error('أحد المنتجات لم يعد متاحاً');
      const row=p.rows[0], price=Number(currency==='USD'?row.price_usd:row.price_sdg);
      total += price*qty; verified.push({id:row.id,name:row.name,qty,unit_price:price});
    }
    const discount=total*couponPercent/100;
    total=Math.max(0,total-discount);
    const orderNotes=[cleanText(b.notes,1000),couponCode?'Coupon '+couponCode+' ('+couponPercent+'% discount)':''].filter(Boolean).join(' | ').slice(0,1000);
    const affiliateCode=cleanText(b.affiliate_code,24).toUpperCase();
    let affiliate=null;
    if(affiliateCode){
      const found=await client.query('SELECT id,phone FROM affiliate_partners WHERE code=$1 AND active=TRUE',[affiliateCode]);
      if(!found.rowCount) throw new Error('رمز الإحالة غير صالح أو غير نشط');
      affiliate=found.rows[0];
    }
    const recent=await client.query("SELECT COUNT(*)::int AS count FROM orders WHERE phone=$1 AND created_at>NOW()-INTERVAL '10 minutes'",[phone]);
    const reasons=[];
    if(recent.rows[0].count>=2)reasons.push('تكرار عدة طلبات من رقم الهاتف خلال 10 دقائق');
    const quantity=verified.reduce((sum,item)=>sum+item.qty,0);
    if(quantity>=20)reasons.push('كمية إجمالية كبيرة في طلب واحد');
    if((currency==='USD'&&total>=5000)||(currency==='SDG'&&total>=100000000))reasons.push('قيمة الطلب مرتفعة وتستحق التحقق');
    const duplicate=await client.query("SELECT id FROM orders WHERE phone=$1 AND total=$2 AND currency=$3 AND created_at>NOW()-INTERVAL '2 minutes' LIMIT 1",[phone,total,currency]);
    if(duplicate.rowCount)reasons.push('طلب مشابه جداً من رقم الهاتف نفسه خلال دقيقتين');
    const result=await client.query(
      'INSERT INTO orders(customer_name,phone,address,currency,payment_method,notes,items,total,affiliate_code) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id,status,created_at,total,currency',
      [name,phone,address,currency,cleanText(b.payment,60)||'بنكك',orderNotes,JSON.stringify(verified),total,affiliate?affiliateCode:null]
    );
    if(reasons.length){
      await client.query('INSERT INTO order_risk_alerts(order_id,risk_score,reasons) VALUES($1,$2,$3::jsonb) ON CONFLICT(order_id) DO NOTHING',[result.rows[0].id,reasons.length,JSON.stringify(reasons)]);
    }
    await client.query('COMMIT');
    const savedOrder=result.rows[0];
    queueSystemAlert('new-order:'+savedOrder.id,'طلب شراء جديد #'+savedOrder.id,
      'تم استلام طلب جديد في Tasahel Pro Max.\nرقم الطلب: '+savedOrder.id+'\nالعميل: '+name+'\nالهاتف: '+phone+'\nالإجمالي: '+savedOrder.total+' '+savedOrder.currency+'\nطريقة الدفع: '+(cleanText(b.payment,60)||'بنكك')+'\nالوقت: '+new Date().toISOString());
    if(reasons.length)sendPushNotification('admin','تنبيه مراجعة طلب','الطلب رقم '+result.rows[0].id+' يحتاج مراجعة: '+reasons.join('، '),'/').catch(()=>{});
    res.status(201).json({message:'تم استلام طلبك',order:result.rows[0],review_notice:reasons.length?'قد يحتاج الطلب إلى مراجعة الإدارة.':'بدون تنبيه مراجعة'});
  } catch (e) { await client.query('ROLLBACK'); res.status(400).json({error:['أحد المنتجات لم يعد متاحاً','رمز الخصم غير صالح','رمز الإحالة غير صالح أو غير نشط'].includes(e.message)?e.message:'تعذر تسجيل الطلب'}); }
  finally { client.release(); }
});
app.get('/api/products/:id/reviews',async(req,res)=>{const id=Number(req.params.id);if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:'منتج غير صالح'});try{const {rows}=await pool.query("SELECT id,customer_name,rating,comment,created_at FROM product_reviews WHERE product_id=$1 AND status='approved' ORDER BY created_at DESC LIMIT 50",[id]);const a=await pool.query("SELECT COALESCE(ROUND(AVG(rating)::numeric,1),0) AS average,COUNT(*)::int AS count FROM product_reviews WHERE product_id=$1 AND status='approved'",[id]);res.set('Cache-Control','no-store');res.json({reviews:rows,average:Number(a.rows[0].average),count:a.rows[0].count});}catch(_){res.status(500).json({error:'تعذر تحميل التقييمات'});}});
const reviewSubmitLimiter=rateLimit({windowMs:60*60*1000,limit:8,standardHeaders:'draft-7',legacyHeaders:false});
app.post('/api/products/:id/reviews',reviewSubmitLimiter,async(req,res)=>{const id=Number(req.params.id),name=cleanText(req.body?.customer_name,80),rating=Number(req.body?.rating),comment=cleanText(req.body?.comment,1000);if(!Number.isSafeInteger(id)||id<1||!name||!Number.isInteger(rating)||rating<1||rating>5||!comment)return res.status(400).json({error:'أدخل الاسم والتقييم والتعليق بشكل صحيح'});try{const p=await pool.query('SELECT id FROM products WHERE id=$1 AND active=TRUE',[id]);if(!p.rowCount)return res.status(404).json({error:'المنتج غير متاح'});const r=await pool.query("INSERT INTO product_reviews(product_id,customer_name,rating,comment) VALUES($1,$2,$3,$4) RETURNING id,status,created_at",[id,name,rating,comment]);res.status(201).json({message:'وصل تقييمك، وسيظهر بعد مراجعة الإدارة.',review:r.rows[0]});}catch(_){res.status(500).json({error:'تعذر إرسال التقييم حالياً'});}});
app.get('/api/admin/reviews',adminOnly,async(_req,res)=>{try{const {rows}=await pool.query("SELECT r.*,p.name AS product_name FROM product_reviews r JOIN products p ON p.id=r.product_id ORDER BY CASE r.status WHEN 'pending' THEN 0 ELSE 1 END,r.created_at DESC LIMIT 500");res.set('Cache-Control','no-store');res.json(rows);}catch(_){res.status(500).json({error:'تعذر تحميل المراجعات'});}});
app.patch('/api/admin/reviews/:id',adminOnly,async(req,res)=>{const id=Number(req.params.id),action=req.body?.action;if(!Number.isSafeInteger(id)||id<1||!['approve','reject'].includes(action))return res.status(400).json({error:'طلب مراجعة غير صالح'});try{const status=action==='approve'?'approved':'rejected',r=await pool.query('UPDATE product_reviews SET status=$1,reviewed_at=NOW() WHERE id=$2 RETURNING id,status',[status,id]);if(!r.rowCount)return res.status(404).json({error:'التقييم غير موجود'});res.json({ok:true,message:action==='approve'?'تم اعتماد التقييم ونشره':'تم رفض التقييم'});}catch(_){res.status(500).json({error:'تعذر تحديث التقييم'});}});
app.get('/api/orders/:id/track', orderLookupLimiter, async (req,res) => {
  const id=Number(req.params.id), phone=cleanText(req.query.phone,40);
  if (!Number.isSafeInteger(id) || id<1 || !phone) return res.status(400).json({error:'أدخل رقم الطلب ورقم الهاتف'});
  try {
    const {rows}=await pool.query(
      'SELECT id,customer_name,phone,status,total,currency,created_at,items FROM orders WHERE id=$1 AND phone=$2',
      [id,phone]
    );
    if (!rows.length) return res.status(404).json({error:'لم نعثر على طلب بهذه البيانات'});
    const order=rows[0];
    res.set('Cache-Control','no-store');
    res.json({id:order.id,customer_name:order.customer_name,status:order.status,total:order.total,currency:order.currency,created_at:order.created_at,items:order.items});
  } catch (_) { res.status(500).json({error:'تعذر الاستعلام عن الطلب حالياً'}); }
});
const adminLoginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 3, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'تم إيقاف محاولات الدخول مؤقتاً بعد عدة محاولات. انتظر 15 دقيقة ثم حاول مجدداً.' } });
app.post('/api/admin/login', adminLoginLimiter, async (req,res) => {
  if (!ADMIN_PASSWORD) return res.status(503).json({error:'لم يتم إعداد كلمة مرور الإدارة على الخادم بعد'});
  const password=String(req.body?.password || '');
  const supplied=Buffer.from(password), expected=Buffer.from(ADMIN_PASSWORD);
  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied,expected)) return res.status(401).json({error:'كلمة المرور غير صحيحة'});
  const token=jwt.sign({role:'admin'},JWT_SECRET,{expiresIn:'1h',algorithm:'HS256',issuer:'tasahel-pro-max',audience:'tasahel-admin'});
  res.json({token,expiresIn:28800});
});
app.get('/api/admin/order-risk-alerts',adminOnly,async(_req,res)=>{
  try{const {rows}=await pool.query(`SELECT a.id,a.order_id,a.risk_score,a.reasons,a.status,a.created_at,a.reviewed_at,
    o.customer_name,o.phone,o.total,o.currency,o.status AS order_status
    FROM order_risk_alerts a JOIN orders o ON o.id=a.order_id
    ORDER BY CASE a.status WHEN 'pending' THEN 0 ELSE 1 END,a.created_at DESC LIMIT 300`);
    res.set('Cache-Control','no-store');res.json(rows);
  }catch(_){res.status(500).json({error:'تعذر تحميل تنبيهات مراجعة الطلبات'});}
});
app.patch('/api/admin/order-risk-alerts/:id',adminOnly,async(req,res)=>{
  const id=Number(req.params.id),status=String(req.body?.status||'');
  if(!Number.isSafeInteger(id)||id<1||!['reviewed','false_positive'].includes(status))return res.status(400).json({error:'حالة المراجعة غير صالحة'});
  try{const result=await pool.query('UPDATE order_risk_alerts SET status=$1,reviewed_at=NOW() WHERE id=$2 RETURNING id,status,reviewed_at',[status,id]);
    if(!result.rowCount)return res.status(404).json({error:'التنبيه غير موجود'});res.json(result.rows[0]);
  }catch(_){res.status(500).json({error:'تعذر تحديث حالة التنبيه'});}
});

const adminAgentLimiter=rateLimit({windowMs:15*60*1000,limit:20,standardHeaders:'draft-7',legacyHeaders:false,message:{error:'وصلت إلى حد الاستخدام المؤقت للمساعد. حاول بعد قليل.'}});
// Briefly cache the read-only store snapshot to reduce database work between chat turns.
let adminAgentContextCache=null;
let adminAgentContextCachedAt=0;
app.get('/api/admin/agent/status',adminOnly,(_req,res)=>{res.set('Cache-Control','no-store');res.json({configured:Boolean(process.env.OPENROUTER_API_KEY||process.env.OPENAI_API_KEY),provider:process.env.OPENROUTER_API_KEY?'openrouter':'openai',model:process.env.OPENROUTER_API_KEY?(process.env.OPENROUTER_MODEL||'openrouter/free'):(process.env.OPENAI_MODEL||'gpt-4o-mini')});});
app.post('/api/admin/agent/chat',adminOnly,adminAgentLimiter,async(req,res)=>{
 const useOpenRouter=!!process.env.OPENROUTER_API_KEY;
 const apiKey=useOpenRouter?process.env.OPENROUTER_API_KEY:process.env.OPENAI_API_KEY;
 if(!apiKey)return res.status(503).json({error:'المساعد الذكي غير مفعّل. أضف OPENROUTER_API_KEY في Render ثم أعد النشر.'});
 const message=cleanText(req.body?.message,2000);
 if(!message)return res.status(400).json({error:'اكتب سؤالك أولاً.'});
 const history=(Array.isArray(req.body?.history)?req.body.history.slice(-4):[]).filter(x=>x&&['user','assistant'].includes(x.role)&&typeof x.content==='string').map(x=>({role:x.role,content:x.content.slice(0,700)}));
 try{
  let context=adminAgentContextCache;
  if(!context||Date.now()-adminAgentContextCachedAt>20000){
   const [o,p,r,v,s,sec]=await Promise.all([
    pool.query("SELECT COUNT(*)::int AS total,COUNT(*) FILTER(WHERE status='جديد')::int AS new_count,COUNT(*) FILTER(WHERE status='قيد التجهيز')::int AS processing_count,COUNT(*) FILTER(WHERE status IN ('تم التسليم','مكتمل'))::int AS completed_count FROM orders"),
    pool.query("SELECT COUNT(*)::int AS total,COUNT(*) FILTER(WHERE active=true)::int AS active FROM products"),
    pool.query("SELECT COUNT(*) FILTER(WHERE status='pending')::int AS pending FROM order_risk_alerts"),
    pool.query("SELECT COUNT(*) FILTER(WHERE status='pending')::int AS pending FROM product_reviews"),
    pool.query("SELECT currency,COALESCE(SUM(total),0)::numeric(14,2) AS revenue,COUNT(*)::int AS count FROM orders WHERE created_at>=NOW()-INTERVAL '7 days' GROUP BY currency"),
    pool.query("SELECT event_type,COUNT(*)::int AS count FROM security_events WHERE created_at>=NOW()-INTERVAL '24 hours' GROUP BY event_type ORDER BY count DESC")
   ]);
   context={orders:o.rows[0],products:p.rows[0],pendingRiskAlerts:Number(r.rows[0]?.pending||0),pendingReviews:Number(v.rows[0]?.pending||0),last7DaysSales:s.rows.map(x=>({currency:x.currency,revenue:String(x.revenue),orders:x.count})),securityEventsLast24Hours:sec.rows};
   adminAgentContextCache=context;
   adminAgentContextCachedAt=Date.now();
  }
  const instructions='أنت وكيل تشغيل ومراقبة متجر Tasahel Pro Max. أجب بالعربية الواضحة ما لم يطلب المدير لغة أخرى. استخدم بيانات المتجر المرفقة حصراً ولا تخترع أرقاماً أو عمليات تمت. ساعد في تشخيص أعطال التشغيل، قراءة أحداث الأمن، متابعة الطلبات والمنتجات والمبيعات والمخزون، إعداد ردود خدمة العملاء، وتحضير المحتوى التسويقي والتقارير. عند رصد مشكلة اشرح شدتها والدليل والخطوة الآمنة المقترحة، وميّز بين ما تم فحصه وما لم يتم. أنت حالياً مستشار تشخيص وتوصية: لا تدّع أنك أصلحت مشكلة أو نفذت إجراءً بنفسك.';
  const provider=useOpenRouter?'openrouter':'openai';
  const endpoint=useOpenRouter?'https://openrouter.ai/api/v1/chat/completions':'https://api.openai.com/v1/chat/completions';
  const model=useOpenRouter?(process.env.OPENROUTER_MODEL||'openrouter/free'):(process.env.OPENAI_MODEL||'gpt-4o-mini');
  const messages=[{role:'system',content:instructions+'\\nملخص بيانات المتجر الحالي: '+JSON.stringify(context)},...history,{role:'user',content:message}];
  const headers={'Authorization':'Bearer '+apiKey,'Content-Type':'application/json'};
  if(useOpenRouter){headers['HTTP-Referer']='https://tasahel-pro-max.onrender.com';headers['X-Title']='Tasahel Pro Max';}
  const upstream=await fetch(endpoint,{method:'POST',headers,body:JSON.stringify({model,messages,max_tokens:450,temperature:0.2}),signal:AbortSignal.timeout(30000)});
  const data=await upstream.json().catch(()=>({}));
  if(!upstream.ok){
   const apiCode=String(data.error?.code||data.error?.type||'unknown');
   console.error('[ADMIN_AGENT_API_ERROR] provider='+provider+' status='+upstream.status+' code='+apiCode.slice(0,100));
   if(upstream.status===401)return res.status(502).json({error:'مفتاح مزود الذكاء الاصطناعي غير صالح. راجع OPENROUTER_API_KEY في Render دون مشاركة المفتاح.'});
   if(upstream.status===403)return res.status(502).json({error:'مزود الذكاء الاصطناعي رفض الطلب بسبب الصلاحيات أو سياسة النموذج.'});
   if(upstream.status===404)return res.status(502).json({error:'النموذج المحدد غير متاح. راجع OPENROUTER_MODEL في Render.'});
   if(upstream.status===402||upstream.status===429)return res.status(429).json({error:'النموذج المجاني في OpenRouter بلغ حد الاستخدام أو غير متاح مؤقتاً. حاول لاحقاً.'});
   return res.status(502).json({error:'تعذر الحصول على رد من مزود الذكاء الاصطناعي. راجع إعدادات الخدمة.'});
  }
  const answer=String(data.choices?.[0]?.message?.content||'').trim();
  if(!answer)return res.status(502).json({error:'لم يصل رد نصي من المساعد. حاول مرة أخرى.'});
  res.set('Cache-Control','no-store');res.json({answer,model:data.model||model});
 }catch(error){
  console.error('[ADMIN_AGENT_FAILED] '+String(error.message||'request failed').slice(0,180));
  res.status(502).json({error:'تعذر الاتصال بالمساعد حالياً. حاول مرة أخرى بعد قليل.'});
 }
});
app.get('/api/admin/orders',adminOnly,async (_req,res)=>{
  try { const {rows}=await pool.query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 500'); res.json(rows); }
  catch (_) { res.status(500).json({error:'تعذر تحميل الطلبات'}); }
});

// Loyalty balance: customer must provide both a phone number and a real order ID as proof of order access.
app.get('/api/loyalty/balance',orderLookupLimiter,async(req,res)=>{
  const phone=cleanText(req.query.phone,40),orderId=Number(req.query.order_id);
  if(!phone||!Number.isSafeInteger(orderId)||orderId<1)return res.status(400).json({error:'أدخل رقم الهاتف ورقم طلب صحيحاً للتحقق.'});
  try{
    const proof=await pool.query('SELECT id FROM orders WHERE id=$1 AND phone=$2',[orderId,phone]);
    if(!proof.rowCount)return res.status(404).json({error:'لم نعثر على طلب مطابق لرقم الهاتف.'});
    const balance=await pool.query('SELECT COALESCE(SUM(points),0)::int AS points,COUNT(*)::int AS rewarded_orders FROM loyalty_ledger WHERE phone=$1',[phone]);
    res.set('Cache-Control','no-store');
    res.json({points:balance.rows[0].points,rewarded_orders:balance.rows[0].rewarded_orders,rule:'نقطة لكل 10,000 جنيه سوداني أو لكل دولار أمريكي في الطلبات التي تم تسليمها.'});
  }catch(_){res.status(500).json({error:'تعذر تحميل رصيد النقاط حالياً.'});}
});
app.get('/api/admin/affiliates',adminOnly,async(_req,res)=>{
  try{
    const {rows}=await pool.query(`SELECT a.id,a.code,a.name,a.phone,a.commission_rate,a.active,a.created_at,
      COUNT(c.id)::int AS commissions_count,
      COALESCE(SUM(c.amount) FILTER(WHERE c.status IN ('pending','approved')),0)::numeric AS unpaid_total,
      COALESCE(SUM(c.amount) FILTER(WHERE c.status='paid'),0)::numeric AS paid_total
      FROM affiliate_partners a LEFT JOIN affiliate_commissions c ON c.affiliate_id=a.id
      GROUP BY a.id ORDER BY a.created_at DESC LIMIT 300`);
    res.set('Cache-Control','no-store');res.json(rows);
  }catch(_){res.status(500).json({error:'تعذر تحميل شركاء التسويق بالعمولة'});}
});
app.post('/api/admin/affiliates',adminOnly,async(req,res)=>{
  const name=cleanText(req.body?.name,120),phone=cleanText(req.body?.phone,40);
  const rate=Number(req.body?.commission_rate),code=cleanText(req.body?.code,24).toUpperCase().replace(/[^A-Z0-9_-]/g,'');
  if(!name||!phone||!code||!/^[A-Z0-9_-]{4,24}$/.test(code)||!Number.isFinite(rate)||rate<=0||rate>30)
    return res.status(400).json({error:'أدخل الاسم والهاتف ورمزاً من 4 إلى 24 حرفاً ونسبة بين 0.1 و30%.'});
  try{
    const {rows}=await pool.query('INSERT INTO affiliate_partners(code,name,phone,commission_rate) VALUES($1,$2,$3,$4) RETURNING id,code,name,phone,commission_rate,active',[code,name,phone,rate]);
    res.status(201).json(rows[0]);
  }catch(e){res.status(e.code==='23505'?409:500).json({error:e.code==='23505'?'رمز الإحالة مستخدم بالفعل':'تعذر إنشاء شريك التسويق'});}
});
app.get('/api/admin/affiliate-commissions',adminOnly,async(_req,res)=>{
  try{
    const {rows}=await pool.query(`SELECT c.id,c.order_id,c.amount,c.currency,c.status,c.created_at,a.code,a.name,a.phone
      FROM affiliate_commissions c JOIN affiliate_partners a ON a.id=c.affiliate_id
      ORDER BY c.created_at DESC LIMIT 500`);
    res.set('Cache-Control','no-store');res.json(rows);
  }catch(_){res.status(500).json({error:'تعذر تحميل سجل العمولات'});}
});
app.patch('/api/admin/affiliate-commissions/:id',adminOnly,async(req,res)=>{
  const id=Number(req.params.id),status=cleanText(req.body?.status,20);
  if(!Number.isSafeInteger(id)||id<1||!['approved','paid','rejected'].includes(status))return res.status(400).json({error:'حالة عمولة غير صالحة'});
  try{
    const {rows}=await pool.query("UPDATE affiliate_commissions SET status=$1,reviewed_at=NOW() WHERE id=$2 AND status IN ('pending','approved') RETURNING id,status",[status,id]);
    if(!rows.length)return res.status(404).json({error:'العمولة غير موجودة أو سبق إغلاقها'});
    res.json(rows[0]);
  }catch(_){res.status(500).json({error:'تعذر تحديث حالة العمولة'});}
});
app.get('/api/admin/loyalty',adminOnly,async(_req,res)=>{
  try{
    const {rows}=await pool.query(`SELECT phone,COUNT(*)::int AS rewarded_orders,SUM(points)::int AS points,MAX(created_at) AS last_reward FROM loyalty_ledger GROUP BY phone ORDER BY points DESC,last_reward DESC LIMIT 500`);
    res.set('Cache-Control','no-store');res.json(rows);
  }catch(_){res.status(500).json({error:'تعذر تحميل سجل المكافآت.'});}
});

app.get('/api/admin/customers',adminOnly,async (_req,res)=>{
  try {
    const {rows}=await pool.query(`
      SELECT latest.customer_name, latest.phone, latest.address,
        stats.orders_count, stats.total_sdg, stats.total_usd, stats.last_order
      FROM (
        SELECT DISTINCT ON (phone) customer_name, phone, address
        FROM orders ORDER BY phone, created_at DESC
      ) latest
      JOIN (
        SELECT phone, COUNT(*)::int AS orders_count,
          COALESCE(SUM(total) FILTER (WHERE currency='SDG'),0) AS total_sdg,
          COALESCE(SUM(total) FILTER (WHERE currency='USD'),0) AS total_usd,
          MAX(created_at) AS last_order
        FROM orders GROUP BY phone
      ) stats USING (phone)
      ORDER BY stats.last_order DESC LIMIT 500
    `);
    res.json(rows);
  } catch (_) { res.status(500).json({error:'تعذر تحميل العملاء'}); }
});
app.get('/api/admin/customers/:phone/orders',adminOnly,async(req,res)=>{
  const phone=cleanText(req.params.phone,40);
  try {
    const {rows}=await pool.query(
      'SELECT id,customer_name,phone,address,currency,payment_method,items,total,status,created_at FROM orders WHERE phone=$1 ORDER BY created_at DESC LIMIT 200',
      [phone]
    );
    res.set('Cache-Control','no-store');
    res.json(rows);
  } catch (_) { res.status(500).json({error:'تعذر تحميل طلبات العميل'}); }
});
app.patch('/api/admin/orders/:id',adminOnly,async (req,res)=>{
  const status=cleanText(req.body?.status,40),id=Number(req.params.id);
  if (!Number.isSafeInteger(id)||id<1||!['جديد','قيد التجهيز','تم التسليم','ملغي'].includes(status)) return res.status(400).json({error:'حالة غير صالحة'});
  const client=await pool.connect();
  try {
    await client.query('BEGIN');
    const updated=await client.query('UPDATE orders SET status=$1 WHERE id=$2 RETURNING id,status,phone,currency,total',[status,id]);
    if(!updated.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'الطلب غير موجود'});}
    let awarded=0;
    if(status==='تم التسليم'){
      const order=updated.rows[0];
      awarded=order.currency==='USD'?Math.floor(Number(order.total)):Math.floor(Number(order.total)/10000);
      if(awarded>0){
        await client.query('INSERT INTO loyalty_ledger(order_id,phone,points,currency,order_total) VALUES($1,$2,$3,$4,$5) ON CONFLICT(order_id) DO NOTHING',[order.id,order.phone,awarded,order.currency,order.total]);
      }
      const affiliateOrder=await client.query('SELECT o.id,o.phone,o.total,o.currency,o.affiliate_code,a.id AS affiliate_id,a.phone AS affiliate_phone,a.commission_rate FROM orders o JOIN affiliate_partners a ON a.code=o.affiliate_code AND a.active=TRUE WHERE o.id=$1',[order.id]);
      if(affiliateOrder.rowCount && affiliateOrder.rows[0].phone!==affiliateOrder.rows[0].affiliate_phone){
        const x=affiliateOrder.rows[0],commission=Number((Number(x.total)*Number(x.commission_rate)/100).toFixed(2));
        if(commission>0) await client.query("INSERT INTO affiliate_commissions(affiliate_id,order_id,amount,currency) VALUES($1,$2,$3,$4) ON CONFLICT(order_id) DO NOTHING",[x.affiliate_id,x.id,commission,x.currency]);
      }
    }
    await client.query('COMMIT');
    res.json({id:updated.rows[0].id,status:updated.rows[0].status,points_awarded:awarded});
  } catch (_) { await client.query('ROLLBACK'); res.status(500).json({error:'تعذر تحديث الطلب'}); }
  finally {client.release();}
});
app.post('/api/admin/products',adminOnly,async (req,res)=>{
  const b=req.body||{},name=cleanText(b.name,160);
  const sdg=Number(b.price_sdg),usd=Number(b.price_usd);
  if(!name||!Number.isFinite(sdg)||sdg<0||!Number.isFinite(usd)||usd<0) return res.status(400).json({error:'تحقق من اسم المنتج والأسعار'});
  try { const r=await pool.query('INSERT INTO products(name,category,price_sdg,price_usd,emoji,image_url) VALUES($1,$2,$3,$4,$5,$6) RETURNING *',[name,cleanText(b.category,80)||'أخرى',sdg,usd,cleanText(b.emoji,12)||'📦',cleanImageUrl(b.image_url)]); void sendPushNotification('offers','منتج جديد في Tasahel Pro Max',name,'/#shop'); void sendPushNotification('books','إضافة جديدة إلى المتجر',name,'/#shop'); res.status(201).json(r.rows[0]); }
  catch (_) { res.status(500).json({error:'تعذر حفظ المنتج'}); }
});
app.put('/api/admin/products/:id',adminOnly,async(req,res)=>{
  const b=req.body||{},name=cleanText(b.name,160);
  const sdg=Number(b.price_sdg),usd=Number(b.price_usd);
  if(!name||!Number.isFinite(sdg)||sdg<0||!Number.isFinite(usd)||usd<0) return res.status(400).json({error:'تحقق من اسم المنتج والأسعار'});
  try {
    const r=await pool.query(
      'UPDATE products SET name=$1,category=$2,price_sdg=$3,price_usd=$4,emoji=$5,image_url=$6 WHERE id=$7 AND active=TRUE RETURNING *',
      [name,cleanText(b.category,80)||'أخرى',sdg,usd,cleanText(b.emoji,12)||'📦',cleanImageUrl(b.image_url),req.params.id]
    );
    if(!r.rowCount)return res.status(404).json({error:'المنتج غير موجود'});
    res.json(r.rows[0]);
  } catch (_) { res.status(500).json({error:'تعذر تعديل المنتج'}); }
});
app.delete('/api/admin/products/:id',adminOnly,async(req,res)=>{
  try { const r=await pool.query('UPDATE products SET active=FALSE WHERE id=$1 RETURNING id',[req.params.id]); if(!r.rowCount)return res.status(404).json({error:'المنتج غير موجود'}); res.json({ok:true}); }
  catch (_) { res.status(500).json({error:'تعذر حذف المنتج'}); }
});

app.post('/api/sellers/register', sellerRegisterLimiter, async (req,res) => {
  const b=req.body||{}, shop=cleanText(b.shop_name,140), owner=cleanText(b.owner_name,120);
  const phone=cleanText(b.phone,40), country=cleanText(b.country,100), currency=b.currency==='USD'?'USD':'SDG';
  const price=b.product_price===''||b.product_price==null?null:Number(b.product_price);
  if(!shop||!owner||!phone||!country||!cleanText(b.description,1000)) return res.status(400).json({error:'يرجى إكمال اسم المتجر واسم المسؤول والهاتف والدولة ووصف النشاط'});
  if(price!==null&&(!Number.isFinite(price)||price<0)) return res.status(400).json({error:'سعر المنتج غير صالح'});
  try {
    const r=await pool.query('INSERT INTO sellers(shop_name,owner_name,phone,whatsapp,country,description,product_name,product_price,currency,image_url) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id,status,created_at',
      [shop,owner,phone,cleanText(b.whatsapp,40),country,cleanText(b.description,1000),cleanText(b.product_name,160),price,currency,cleanImageUrl(b.image_url)]);
    queueSystemAlert('seller-registration:'+r.rows[0].id,'طلب تسجيل تاجر جديد #'+r.rows[0].id,
      'وصل طلب تسجيل تاجر جديد.\nرقم الطلب: '+r.rows[0].id+'\nاسم المتجر: '+shop+'\nالمسؤول: '+owner+'\nالهاتف: '+phone+'\nالدولة: '+country+'\nالوقت: '+new Date().toISOString());
    res.status(201).json({message:'تم استلام طلب تسجيلك. ستراجعه الإدارة قبل النشر.',seller:r.rows[0]});
  } catch (_) { res.status(500).json({error:'تعذر تسجيل الطلب حالياً'}); }
});
app.get('/api/seller-ads', async (_req,res) => {
  try {
    const {rows}=await pool.query("SELECT a.id,a.starts_at,a.ends_at,s.shop_name,s.country,s.description,s.product_name,s.product_price,s.currency,s.image_url,s.phone,s.whatsapp FROM seller_ads a JOIN sellers s ON s.id=a.seller_id WHERE a.status='active' AND s.status='approved' AND NOW() BETWEEN a.starts_at AND a.ends_at ORDER BY a.created_at DESC LIMIT 100");
    res.set('Cache-Control','no-store'); res.json(rows);
  } catch (_) { res.status(500).json({error:'تعذر تحميل إعلانات البائعين'}); }
});
app.get('/api/admin/sellers',adminOnly,async (_req,res)=>{
  try {
    const {rows}=await pool.query("SELECT s.*,a.id AS ad_id,a.starts_at,a.ends_at,a.status AS ad_status FROM sellers s LEFT JOIN LATERAL (SELECT * FROM seller_ads WHERE seller_id=s.id ORDER BY created_at DESC LIMIT 1) a ON TRUE ORDER BY s.created_at DESC LIMIT 500");
    res.set('Cache-Control','no-store'); res.json(rows);
  } catch (_) { res.status(500).json({error:'تعذر تحميل طلبات البائعين'}); }
});
app.patch('/api/admin/sellers/:id',adminOnly,async(req,res)=>{
  const id=Number(req.params.id), action=req.body?.action;
  if(!Number.isSafeInteger(id)||id<1||!['approve','reject'].includes(action)) return res.status(400).json({error:'طلب غير صالح'});
  const client=await pool.connect();
  try {
    await client.query('BEGIN');
    const found=await client.query('SELECT id,status,shop_name FROM sellers WHERE id=$1 FOR UPDATE',[id]);
    if(!found.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'طلب البائع غير موجود'});}
    if(action==='approve'){
      const existing=await client.query("SELECT id FROM seller_ads WHERE seller_id=$1 AND status='active' AND ends_at>NOW() ORDER BY created_at DESC LIMIT 1",[id]);
      if(!existing.rowCount) await client.query("INSERT INTO seller_ads(seller_id,starts_at,ends_at,status) VALUES($1,NOW(),NOW()+INTERVAL '30 days','active')",[id]);
      await client.query("UPDATE sellers SET status='approved',reviewed_at=NOW() WHERE id=$1",[id]);
    } else {
      await client.query("UPDATE sellers SET status='rejected',reviewed_at=NOW() WHERE id=$1",[id]);
      await client.query("UPDATE seller_ads SET status='paused' WHERE seller_id=$1 AND status='active'",[id]);
    }
    await client.query('COMMIT'); if(action==='approve')void sendPushNotification('offers','عرض جديد على Tasahel Pro Max','تم نشر إعلان '+cleanText(found.rows[0].shop_name,120),'/#sellerAds'); res.json({ok:true,message:action==='approve'?'تمت الموافقة وتفعيل الإعلان لمدة 30 يوماً':'تم رفض الطلب'});
  } catch (_) { await client.query('ROLLBACK'); res.status(500).json({error:'تعذر تحديث طلب البائع'}); }
  finally { client.release(); }
});


function validVideoUrl(value) {
  try {
    const u=new URL(String(value||''));
    if(u.protocol!=='https:') return false;
    const host=u.hostname.toLowerCase();
    return /(^|\.)youtube\.com$|(^|\.)youtu\.be$|(^|\.)vimeo\.com$/.test(host) || /\.(mp4|webm|ogg)$/i.test(u.pathname);
  } catch (_) { return false; }
}
app.post('/api/video-ads', videoAdSubmitLimiter, async(req,res)=>{
  const b=req.body||{},title=cleanText(b.title,140),seller=cleanText(b.seller_name,120),
    phone=cleanText(b.phone,40),description=cleanText(b.description,600),url=String(b.video_url||'').trim().slice(0,1000);
  if(!title||!seller||!phone||!validVideoUrl(url)) return res.status(400).json({error:'أكمل البيانات وأدخل رابط فيديو HTTPS من YouTube أو Vimeo أو ملف MP4/WebM/OGG صالح.'});
  try {
    const r=await pool.query("INSERT INTO video_ads(title,description,seller_name,phone,video_url) VALUES($1,$2,$3,$4,$5) RETURNING id,status,created_at",[title,description,seller,phone,url]);
    queueSystemAlert('video-ad-request:'+r.rows[0].id,'طلب إعلان فيديو جديد #'+r.rows[0].id,
      'وصل طلب إعلان فيديو جديد للمراجعة.\nرقم الطلب: '+r.rows[0].id+'\nعنوان الإعلان: '+title+'\nصاحب الإعلان: '+seller+'\nالهاتف: '+phone+'\nرابط الفيديو: '+url+'\nالوقت: '+new Date().toISOString());
    res.status(201).json({message:'تم استلام طلب إعلان الفيديو. سيظهر بعد موافقة الإدارة.',ad:r.rows[0]});
  } catch (_) { res.status(500).json({error:'تعذر إرسال طلب إعلان الفيديو حالياً'}); }
});
app.get('/api/video-ads',async(_req,res)=>{
  try {
    const {rows}=await pool.query("SELECT id,title,description,seller_name,phone,video_url,starts_at,ends_at,views,clicks FROM video_ads WHERE status='approved' AND starts_at<=NOW() AND ends_at>NOW() ORDER BY created_at DESC LIMIT 30");
    res.set('Cache-Control','no-store');res.json(rows);
  } catch (_) { res.status(500).json({error:'تعذر تحميل إعلانات الفيديو'}); }
});
app.post('/api/video-ads/:id/:event',videoEventLimiter,async(req,res)=>{
  const id=Number(req.params.id),event=req.params.event;
  if(!Number.isSafeInteger(id)||id<1||!['view','click'].includes(event))return res.status(400).json({error:'حدث غير صالح'});
  try {
    const col=event==='view'?'views':'clicks';
    const r=await pool.query("UPDATE video_ads SET "+col+"="+col+"+1 WHERE id=$1 AND status='approved' AND starts_at<=NOW() AND ends_at>NOW() RETURNING id",[id]);
    if(!r.rowCount)return res.status(404).json({error:'الإعلان غير متاح'});
    res.json({ok:true});
  } catch (_) { res.status(500).json({error:'تعذر تسجيل الإحصائية'}); }
});
app.get('/api/admin/video-ads',adminOnly,async(_req,res)=>{
  try {const {rows}=await pool.query("SELECT * FROM video_ads ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,created_at DESC LIMIT 300");res.set('Cache-Control','no-store');res.json(rows);}
  catch (_) {res.status(500).json({error:'تعذر تحميل طلبات إعلانات الفيديو'});}
});
app.patch('/api/admin/video-ads/:id',adminOnly,async(req,res)=>{
  const id=Number(req.params.id),action=req.body?.action,days=Math.max(1,Math.min(90,Number(req.body?.days)||30));
  if(!Number.isSafeInteger(id)||id<1||!['approve','reject','pause'].includes(action))return res.status(400).json({error:'إجراء غير صالح'});
  try {
    let r;
    if(action==='approve') r=await pool.query("UPDATE video_ads SET status='approved',starts_at=NOW(),ends_at=NOW()+($2::text||' days')::interval,reviewed_at=NOW() WHERE id=$1 RETURNING id,status,starts_at,ends_at",[id,String(days)]);
    else r=await pool.query("UPDATE video_ads SET status='rejected',reviewed_at=NOW(),ends_at=CASE WHEN $2='pause' THEN NOW() ELSE ends_at END WHERE id=$1 RETURNING id,status,ends_at",[id,action]);
    if(!r.rowCount)return res.status(404).json({error:'الإعلان غير موجود'});
    if(action==='approve')void sendPushNotification('offers','إعلان فيديو جديد على Tasahel Pro Max',cleanText(r.rows[0].title,120),'/#videoAds');
    res.json({ok:true,ad:r.rows[0],message:action==='approve'?'تمت الموافقة على إعلان الفيديو':'تم إيقاف/رفض إعلان الفيديو'});
  } catch (_) {res.status(500).json({error:'تعذر تحديث إعلان الفيديو'});}
});

app.get('/api/jobs',async(_req,res)=>{
  try{const {rows}=await pool.query("SELECT id,title,description,job_type,location,contact_email,created_at FROM jobs WHERE active=TRUE ORDER BY created_at DESC");res.set('Cache-Control','no-store');res.json(rows)}
  catch(_){res.status(500).json({error:'تعذر تحميل الوظائف حالياً'});}
});
app.get('/api/admin/jobs',adminOnly,async(_req,res)=>{
  try{const {rows}=await pool.query("SELECT id,title,description,job_type,location,contact_email,active,created_at FROM jobs ORDER BY created_at DESC");res.json(rows)}
  catch(_){res.status(500).json({error:'تعذر تحميل إدارة الوظائف'});}
});
app.post('/api/admin/jobs',adminOnly,async(req,res)=>{
  const title=cleanText(req.body?.title,120),description=cleanText(req.body?.description,2000),job_type=cleanText(req.body?.job_type,60)||'عن بُعد',location=cleanText(req.body?.location,120),contact_email=cleanText(req.body?.contact_email,180);
  if(title.length<3||description.length<10)return res.status(400).json({error:'أدخل عنوان الوظيفة ووصفاً لا يقل عن 10 أحرف'});
  if(contact_email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact_email))return res.status(400).json({error:'البريد الإلكتروني غير صالح'});
  try{const {rows}=await pool.query("INSERT INTO jobs(title,description,job_type,location,contact_email) VALUES($1,$2,$3,$4,$5) RETURNING *",[title,description,job_type,location,contact_email]);res.status(201).json(rows[0])}
  catch(_){res.status(500).json({error:'تعذر حفظ الوظيفة'});}
});
app.patch('/api/admin/jobs/:id',adminOnly,async(req,res)=>{
  const id=Number(req.params.id),active=req.body?.active;
  if(!Number.isSafeInteger(id)||id<1||typeof active!=='boolean')return res.status(400).json({error:'بيانات تحديث الوظيفة غير صالحة'});
  try{const {rows}=await pool.query("UPDATE jobs SET active=$2,updated_at=NOW() WHERE id=$1 RETURNING id,active",[id,active]);if(!rows.length)return res.status(404).json({error:'الوظيفة غير موجودة'});res.json(rows[0])}
  catch(_){res.status(500).json({error:'تعذر تحديث حالة الوظيفة'});}
});
app.delete('/api/admin/jobs/:id',adminOnly,async(req,res)=>{
  const id=Number(req.params.id);if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:'رقم الوظيفة غير صالح'});
  try{const r=await pool.query('DELETE FROM jobs WHERE id=$1',[id]);if(!r.rowCount)return res.status(404).json({error:'الوظيفة غير موجودة'});res.json({ok:true})}
  catch(_){res.status(500).json({error:'تعذر حذف الوظيفة'});}
});

app.post('/api/supplier-inquiries',supplierInquiryLimiter,async(req,res)=>{
  const customer_name=cleanText(req.body?.customer_name,100),phone=cleanText(req.body?.phone,30),sector=cleanText(req.body?.sector,80),item_details=cleanText(req.body?.item_details,1200),quantity=cleanText(req.body?.quantity,100),state=cleanText(req.body?.state,80),notes=cleanText(req.body?.notes,1000);
  if(customer_name.length<2||!/^[-+() 0-9]{7,30}$/.test(phone)||sector.length<2||item_details.length<5)return res.status(400).json({error:'يرجى إدخال الاسم ورقم هاتف صحيح والقطاع وتفاصيل السلعة المطلوبة.'});
  try{const {rows}=await pool.query('INSERT INTO supplier_inquiries(customer_name,phone,sector,item_details,quantity,state,notes) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id,created_at',[customer_name,phone,sector,item_details,quantity,state,notes]);res.status(201).json({ok:true,id:rows[0].id,created_at:rows[0].created_at,message:'تم استلام طلب التوريد. ستتواصل معك الإدارة بعد مراجعته.'});}
  catch(_){res.status(500).json({error:'تعذر إرسال طلب التوريد حالياً.'});}
});
app.get('/api/admin/supplier-inquiries',adminOnly,async(_req,res)=>{
  try{const {rows}=await pool.query("SELECT id,customer_name,phone,sector,item_details,quantity,state,notes,status,created_at,updated_at FROM supplier_inquiries ORDER BY CASE status WHEN 'new' THEN 0 WHEN 'contacted' THEN 1 ELSE 2 END,created_at DESC");res.set('Cache-Control','no-store');res.json(rows);}
  catch(_){res.status(500).json({error:'تعذر تحميل طلبات التوريد.'});}
});
app.patch('/api/admin/supplier-inquiries/:id',adminOnly,async(req,res)=>{
  const id=Number(req.params.id),status=req.body?.status;
  if(!Number.isSafeInteger(id)||id<1||!['new','contacted','closed'].includes(status))return res.status(400).json({error:'بيانات تحديث طلب التوريد غير صالحة.'});
  try{const {rows}=await pool.query('UPDATE supplier_inquiries SET status=$2,updated_at=NOW() WHERE id=$1 RETURNING id,status,updated_at',[id,status]);if(!rows.length)return res.status(404).json({error:'طلب التوريد غير موجود.'});res.json(rows[0]);}
  catch(_){res.status(500).json({error:'تعذر تحديث حالة طلب التوريد.'});}
});


app.get('/api/admin/inventory',adminOnly,async(_req,res)=>{
  try{
    const {rows}=await pool.query(`SELECT p.id,p.name,p.category,p.price_sdg,p.price_usd,p.stock_qty,p.reorder_level,p.cost_sdg,p.cost_usd,
      CASE WHEN p.stock_qty<=p.reorder_level THEN TRUE ELSE FALSE END AS low_stock
      FROM products p WHERE p.active=TRUE ORDER BY low_stock DESC,p.name`);
    const summary=await pool.query(`SELECT COUNT(*)::int AS products_count,
      COUNT(*) FILTER(WHERE active=TRUE AND stock_qty<=reorder_level)::int AS low_stock_count,
      COALESCE(SUM(stock_qty*cost_sdg),0)::numeric AS stock_value_sdg,
      COALESCE(SUM(stock_qty*cost_usd),0)::numeric AS stock_value_usd
      FROM products WHERE active=TRUE`);
    res.set('Cache-Control','no-store');res.json({items:rows,summary:summary.rows[0]});
  }catch(_){res.status(500).json({error:'تعذر تحميل بيانات المخزون'});}
});
app.patch('/api/admin/inventory/:id',adminOnly,async(req,res)=>{
  const id=Number(req.params.id),qty=Number(req.body?.stock_qty),level=Number(req.body?.reorder_level),
    costSdg=Number(req.body?.cost_sdg),costUsd=Number(req.body?.cost_usd),note=cleanText(req.body?.note,300);
  if(!Number.isSafeInteger(id)||id<1||![qty,level,costSdg,costUsd].every(Number.isFinite)||qty<0||level<0||costSdg<0||costUsd<0)
    return res.status(400).json({error:'تحقق من الكمية وحد التنبيه وتكلفة الشراء.'});
  const client=await pool.connect();
  try{
    await client.query('BEGIN');
    const old=await client.query('SELECT stock_qty FROM products WHERE id=$1 AND active=TRUE FOR UPDATE',[id]);
    if(!old.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'المنتج غير موجود'});}
    const delta=qty-Number(old.rows[0].stock_qty);
    const {rows}=await client.query('UPDATE products SET stock_qty=$1,reorder_level=$2,cost_sdg=$3,cost_usd=$4 WHERE id=$5 RETURNING id,name,stock_qty,reorder_level,cost_sdg,cost_usd',[qty,level,costSdg,costUsd,id]);
    if(delta!==0)await client.query('INSERT INTO stock_movements(product_id,movement_type,quantity_delta,reference,note) VALUES($1,$2,$3,$4,$5)',[id,delta>0?'adjustment_in':'adjustment_out',''+delta,'تسوية يدوية',note]);
    await client.query('COMMIT');res.json(rows[0]);
  }catch(_){await client.query('ROLLBACK');res.status(500).json({error:'تعذر تحديث المخزون'});}
  finally{client.release();}
});
app.get('/api/admin/suppliers',adminOnly,async(_req,res)=>{
  try{const {rows}=await pool.query('SELECT * FROM suppliers ORDER BY active DESC,name LIMIT 1000');res.set('Cache-Control','no-store');res.json(rows);}
  catch(_){res.status(500).json({error:'تعذر تحميل الموردين'});}
});
app.post('/api/admin/suppliers',adminOnly,async(req,res)=>{
  const b=req.body||{},name=cleanText(b.name,160),sector=cleanText(b.sector,100)||'أخرى';
  const phone=cleanText(b.phone,40),email=cleanText(b.email,180);
  if(name.length<2)return res.status(400).json({error:'أدخل اسم المورد.'});
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return res.status(400).json({error:'البريد الإلكتروني غير صالح.'});
  try{const {rows}=await pool.query('INSERT INTO suppliers(name,sector,contact_name,phone,whatsapp,email,state,address,notes) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *',[name,sector,cleanText(b.contact_name,120),phone,cleanText(b.whatsapp,40),email,cleanText(b.state,80),cleanText(b.address,300),cleanText(b.notes,1000)]);res.status(201).json(rows[0]);}
  catch(_){res.status(500).json({error:'تعذر حفظ المورد'});}
});
app.patch('/api/admin/suppliers/:id',adminOnly,async(req,res)=>{
  const id=Number(req.params.id),active=req.body?.active;
  if(!Number.isSafeInteger(id)||id<1||typeof active!=='boolean')return res.status(400).json({error:'بيانات المورد غير صالحة.'});
  try{const {rows}=await pool.query('UPDATE suppliers SET active=$2,updated_at=NOW() WHERE id=$1 RETURNING id,active',[id,active]);if(!rows.length)return res.status(404).json({error:'المورد غير موجود'});res.json(rows[0]);}
  catch(_){res.status(500).json({error:'تعذر تحديث المورد'});}
});
app.get('/api/admin/purchases',adminOnly,async(_req,res)=>{
  try{const {rows}=await pool.query(`SELECT po.id,po.status,po.currency,po.total,po.notes,po.created_at,po.received_at,s.name AS supplier_name,
    COUNT(i.id)::int AS items_count FROM purchase_orders po LEFT JOIN suppliers s ON s.id=po.supplier_id
    LEFT JOIN purchase_order_items i ON i.purchase_order_id=po.id GROUP BY po.id,s.name ORDER BY po.created_at DESC LIMIT 300`);
    res.set('Cache-Control','no-store');res.json(rows);}
  catch(_){res.status(500).json({error:'تعذر تحميل أوامر الشراء'});}
});
app.post('/api/admin/purchases',adminOnly,async(req,res)=>{
  const b=req.body||{},supplierId=b.supplier_id?Number(b.supplier_id):null,currency=b.currency==='USD'?'USD':'SDG',
    items=Array.isArray(b.items)?b.items:[],notes=cleanText(b.notes,1000);
  if(supplierId!==null&&(!Number.isSafeInteger(supplierId)||supplierId<1))return res.status(400).json({error:'المورد المحدد غير صالح.'});
  if(!items.length||items.length>100)return res.status(400).json({error:'أضف صنفاً واحداً على الأقل.'});
  const normalized=[];
  for(const item of items){const productId=Number(item.product_id),quantity=Number(item.quantity),unitCost=Number(item.unit_cost);
    if(!Number.isSafeInteger(productId)||productId<1||!Number.isFinite(quantity)||quantity<=0||quantity>100000000||!Number.isFinite(unitCost)||unitCost<0)
      return res.status(400).json({error:'راجع المنتجات والكميات وتكاليف الشراء.'});
    normalized.push({productId,quantity,unitCost});
  }
  const client=await pool.connect();
  try{
    await client.query('BEGIN');
    if(supplierId!==null){const s=await client.query('SELECT id FROM suppliers WHERE id=$1 AND active=TRUE',[supplierId]);if(!s.rowCount)throw new Error('المورد غير موجود أو غير نشط.');}
    let total=0;const checked=[];
    for(const item of normalized){const p=await client.query('SELECT id FROM products WHERE id=$1 AND active=TRUE',[item.productId]);if(!p.rowCount)throw new Error('أحد المنتجات غير موجود.');const line=Number((item.quantity*item.unitCost).toFixed(2));total+=line;checked.push({...item,line});}
    const po=await client.query('INSERT INTO purchase_orders(supplier_id,currency,notes,total) VALUES($1,$2,$3,$4) RETURNING id,status,currency,total,created_at',[supplierId,currency,notes,total]);
    for(const item of checked)await client.query('INSERT INTO purchase_order_items(purchase_order_id,product_id,quantity,unit_cost,line_total) VALUES($1,$2,$3,$4,$5)',[po.rows[0].id,item.productId,item.quantity,item.unitCost,item.line]);
    await client.query('COMMIT');res.status(201).json({...po.rows[0],message:'تم إنشاء أمر الشراء. لم تتم إضافة الكميات للمخزون بعد؛ سجّل الاستلام عند وصول البضاعة.'});
  }catch(e){await client.query('ROLLBACK');res.status(400).json({error:e.message==='المورد غير موجود أو غير نشط.'||e.message==='أحد المنتجات غير موجود.'?e.message:'تعذر إنشاء أمر الشراء.'});}
  finally{client.release();}
});
app.post('/api/admin/purchases/:id/receive',adminOnly,async(req,res)=>{
  const id=Number(req.params.id);if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:'رقم أمر الشراء غير صالح.'});
  const client=await pool.connect();
  try{
    await client.query('BEGIN');
    const po=await client.query("SELECT id,status FROM purchase_orders WHERE id=$1 FOR UPDATE",[id]);
    if(!po.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'أمر الشراء غير موجود.'});}
    if(po.rows[0].status!=='ordered'){await client.query('ROLLBACK');return res.status(409).json({error:'لا يمكن استلام هذا الأمر؛ ربما استُلم أو أُلغي سابقاً.'});}
    const items=await client.query('SELECT product_id,quantity,unit_cost FROM purchase_order_items WHERE purchase_order_id=$1',[id]);
    for(const item of items.rows){
      await client.query('UPDATE products SET stock_qty=stock_qty+$1, cost_sdg=CASE WHEN $2=\'SDG\' THEN $3 ELSE cost_sdg END, cost_usd=CASE WHEN $2=\'USD\' THEN $3 ELSE cost_usd END WHERE id=$4',[item.quantity,(await client.query('SELECT currency FROM purchase_orders WHERE id=$1',[id])).rows[0].currency,item.unit_cost,item.product_id]);
      await client.query("INSERT INTO stock_movements(product_id,movement_type,quantity_delta,reference,note) VALUES($1,'purchase',$2,$3,$4)",[item.product_id,item.quantity,'PO-'+id,'استلام أمر شراء']);
    }
    await client.query("UPDATE purchase_orders SET status='received',received_at=NOW() WHERE id=$1",[id]);
    await client.query('COMMIT');res.json({ok:true,message:'تم استلام أمر الشراء وتحديث أرصدة المخزون.'});
  }catch(_){await client.query('ROLLBACK');res.status(500).json({error:'تعذر تسجيل استلام أمر الشراء.'});}
  finally{client.release();}
});
app.get('/api/admin/stock-movements',adminOnly,async(_req,res)=>{
  try{const {rows}=await pool.query(`SELECT m.id,m.movement_type,m.quantity_delta,m.reference,m.note,m.created_at,p.name AS product_name
    FROM stock_movements m JOIN products p ON p.id=m.product_id ORDER BY m.created_at DESC LIMIT 500`);res.set('Cache-Control','no-store');res.json(rows);}
  catch(_){res.status(500).json({error:'تعذر تحميل سجل حركة المخزون'});}
});

app.get('/api/settings',async(_req,res)=>{
  try { const {rows}=await pool.query("SELECT key,value FROM store_settings WHERE key IN ('bankak','phone')"); res.json(Object.fromEntries(rows.map(x=>[x.key,x.value]))); }
  catch (_) { res.status(500).json({error:'تعذر تحميل إعدادات المتجر'}); }
});
app.put('/api/admin/settings',adminOnly,async(req,res)=>{
  for(const key of ['bankak','phone']) await pool.query('INSERT INTO store_settings(key,value) VALUES($1,$2) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value',[key,cleanText(req.body?.[key],120)]);
  res.json({ok:true});
});


// Public currency snapshot from Rate Sudan. Cache briefly to avoid unnecessary upstream traffic.
let currencyRatesCache = { data: null, fetchedAt: 0 };
function parseRateSudanCsvLine(line) {
  const cells=[]; let value='', quoted=false;
  for(let i=0;i<line.length;i++){
    const ch=line[i];
    if(ch==='"' && line[i+1]==='"' && quoted){value+='"';i++;}
    else if(ch==='"'){quoted=!quoted;}
    else if(ch===',' && !quoted){cells.push(value.trim());value='';}
    else value+=ch;
  }
  cells.push(value.trim());
  return cells;
}
async function fetchRateSudanCsv(url, market) {
  const response=await fetch(url,{headers:{'Accept':'text/csv','User-Agent':'Tasahel-Pro-Max/1.0'},signal:AbortSignal.timeout(12000)});
  if(!response.ok) throw new Error('Rate Sudan CSV returned HTTP '+response.status);
  const lines=(await response.text()).replace(/^\uFEFF/,'').split(/\r?\n/).filter(Boolean);
  if(lines.length<2) throw new Error('Rate Sudan CSV is empty');
  const headers=parseRateSudanCsvLine(lines.shift()).map(x=>x.toLowerCase());
  const dateIndex=headers.indexOf('date'), codeIndex=headers.findIndex(x=>['code','currency','currency_code'].includes(x)), buyIndex=headers.indexOf('buy'), sellIndex=headers.indexOf('sell');
  if([dateIndex,codeIndex,buyIndex,sellIndex].some(i=>i<0)) throw new Error('Unexpected Rate Sudan CSV columns');
  const latest=new Map();
  for(const line of lines){
    const cells=parseRateSudanCsvLine(line), date=cells[dateIndex], code=String(cells[codeIndex]||'').toUpperCase();
    if(!date||! /^[A-Z]{3}$/.test(code)) continue;
    const buy=Number(cells[buyIndex]), sell=Number(cells[sellIndex]);
    if(!Number.isFinite(buy)&&!Number.isFinite(sell)) continue;
    const row={code,buy:Number.isFinite(buy)?buy:null,sell:Number.isFinite(sell)?sell:null,market,date};
    if(!latest.has(code)||String(date)>String(latest.get(code).date)) latest.set(code,row);
  }
  return [...latest.values()];
}
app.get('/api/currency-rates', async (_req,res) => {
  const now = Date.now();
  if (currencyRatesCache.data && now - currencyRatesCache.fetchedAt < 5 * 60 * 1000) {
    res.set('Cache-Control','public, max-age=60');
    return res.json(currencyRatesCache.data);
  }
  try {
    let data;
    try {
      const upstream=await fetch('https://ratesudan.com/api/v1/rates',{headers:{'Accept':'application/json','User-Agent':'Tasahel-Pro-Max/1.0'},signal:AbortSignal.timeout(12000)});
      if(!upstream.ok) throw new Error('Rate source returned HTTP '+upstream.status);
      data=await upstream.json();
      const rows=data?.rates??data?.data?.rates??data?.data??data;
      const valid=Array.isArray(rows)?rows.some(x=>x&&typeof x==='object'&&(x.code||x.currency||x.currency_code)):!!(rows&&typeof rows==='object'&&Object.keys(rows).length);
      if(!valid) throw new Error('Unexpected currency data format');
    } catch(primaryError) {
      const csvResults=await Promise.allSettled([
        fetchRateSudanCsv('https://ratesudan.com/data/parallel.csv','parallel'),
        fetchRateSudanCsv('https://ratesudan.com/data/banks.csv','bank')
      ]);
      // Keep whichever market feed is available; one failed CSV must not hide the other.
      const rates=csvResults.flatMap(result=>result.status==='fulfilled'?result.value:[]);
      if(!rates.length) throw primaryError;
      const dates=rates.map(r=>r.date).filter(Boolean).sort();
      data={rates,source:'Rate Sudan',source_updated_at:dates.at(-1)||null,warning:'تم تحميل أحدث بيانات CSV المفتوحة من Rate Sudan.'};
    }
    currencyRatesCache={data,fetchedAt:now};
    res.set('Cache-Control','public, max-age=60');
    res.json(data);
  } catch(error) {
    if(currencyRatesCache.data) {
      res.set('X-Data-Stale','true');
      return res.json({...currencyRatesCache.data,stale:true,warning:'تعذر جلب تحديث جديد؛ المعروض آخر بيانات مخزنة.'});
    }
    res.status(502).json({error:'تعذر جلب أسعار العملات من المصدر حالياً'});
  }
});

 
// AI marketing assistant. Provider keys stay on the server and are never sent to browsers.
const marketingLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false });
app.post('/api/marketing-assistant', marketingLimiter, async (req,res) => {
  const b=req.body||{};
  const goal=cleanText(b.goal,80), product=cleanText(b.product,220), audience=cleanText(b.audience,180);
  const platform=cleanText(b.platform,80), tone=cleanText(b.tone,80), details=cleanText(b.details,700);
  if(!goal || !product) return res.status(400).json({error:'حدد الهدف واكتب اسم المنتج أو الخدمة أولاً.'});

  // Prefer OpenRouter when configured. Its free router selects an available free model.
  // OPENROUTER_MODEL can override the default model without changing application code.
  const useOpenRouter=!!process.env.OPENROUTER_API_KEY;
  const apiKey=useOpenRouter?process.env.OPENROUTER_API_KEY:process.env.OPENAI_API_KEY;
  if(!apiKey) return res.status(503).json({error:'مساعد الذكاء الاصطناعي غير مفعّل. أضف OPENROUTER_API_KEY في Render ثم أعد النشر.'});

  const provider=useOpenRouter?'openrouter':'openai';
  const endpoint=useOpenRouter
    ? 'https://openrouter.ai/api/v1/chat/completions'
    : 'https://api.openai.com/v1/chat/completions';
  const model=useOpenRouter
    ? (process.env.OPENROUTER_MODEL||'openrouter/free')
    : (process.env.OPENAI_MODEL||'gpt-4o-mini');

  try {
    const headers={
      'Authorization':'Bearer '+apiKey,
      'Content-Type':'application/json'
    };
    if(useOpenRouter) {
      headers['HTTP-Referer']='https://tasahel-pro-max.onrender.com';
      headers['X-Title']='Tasahel Pro Max';
    }
    const upstream=await fetch(endpoint,{
      method:'POST',
      headers,
      body:JSON.stringify({
        model,
        temperature:0.7,
        max_tokens:850,
        messages:[
          {role:'system',content:'أنت مستشار تسويق رقمي محترف لمتجر Tasahel Pro Max. أجب بالعربية الواضحة المناسبة للسوق السوداني. قدم مخرجات عملية وجاهزة للنشر، وتجنب اختلاق أسعار أو خصومات أو ضمانات أو معلومات غير مذكورة. لا تطلب بيانات شخصية أو أسراراً. نظّم الإجابة بعنوان قصير ونص إعلاني وخطوة تسويقية مقترحة عند ملاءمة الطلب.'},
          {role:'user',content:'الهدف: '+goal+'\\nالمنتج/الخدمة: '+product+'\\nالجمهور: '+(audience||'عملاء محتملون في السودان')+'\\nالمنصة: '+(platform||'مناسب لأكثر من منصة')+'\\nنبرة الإعلان: '+(tone||'احترافية وجذابة')+'\\nتفاصيل إضافية: '+(details||'لا توجد')+'\\nأنشئ محتوى تسويقياً عملياً ومناسباً لهذه البيانات.'}
        ]
      }),
      signal:AbortSignal.timeout(30000)
    });
    const data=await upstream.json().catch(()=>({}));
    if(!upstream.ok) {
      // Log only safe diagnostics; never log API keys or full request headers.
      console.error('[AI_PROVIDER_ERROR] provider='+provider+' status='+upstream.status+
        ' code='+String(data?.error?.code||data?.error?.type||'unknown').slice(0,100));
      if(upstream.status===401||upstream.status===403)
        return res.status(503).json({error:'تعذر التحقق من مفتاح '+(useOpenRouter?'OpenRouter':'OpenAI')+'. راجع المفتاح في Render.'});
      if(upstream.status===402)
        return res.status(503).json({error:'رصيد أو حد الاستخدام لدى مزود الذكاء الاصطناعي غير كافٍ حالياً.'});
      if(upstream.status===429)
        return res.status(503).json({error:'وصل مزود الذكاء الاصطناعي إلى حد الطلبات مؤقتاً. حاول بعد قليل.'});
      return res.status(502).json({error:'مزود الذكاء الاصطناعي لم يكمل الطلب حالياً. حاول لاحقاً.'});
    }
    const answer=data?.choices?.[0]?.message?.content;
    if(!answer) {
      console.error('[AI_PROVIDER_EMPTY_RESPONSE] provider='+provider+' model='+model);
      return res.status(502).json({error:'وصل رد فارغ من خدمة الذكاء الاصطناعي. حاول مرة أخرى.'});
    }
    res.set('Cache-Control','no-store');
    res.json({answer:String(answer).slice(0,9000)});
  } catch (error) {
    console.error('[AI_PROVIDER_CONNECTION_ERROR] provider='+provider+' message='+String(error?.name||'Error').slice(0,80));
    res.status(502).json({error:'تعذر الاتصال بمزود الذكاء الاصطناعي حالياً. تحقق من الاتصال وحاول مرة أخرى.'});
  }
});

// Serve only Google's ownership-verification file; do not expose repository files.
app.get('/googlef9d8b21517e6ea48.html', (_req,res) => {
  res.set('Cache-Control','no-store');
  res.type('html').send('google-site-verification: googlef9d8b21517e6ea48.html');
});

// Preserve the legacy API hostname as an entry point to the public storefront.
app.get('/', (_req,res) => res.redirect(302, 'https://tasahel-pro-max.onrender.com/'));

// The API service does not expose repository files; only API routes are public.
// Return safe, predictable API errors for malformed or oversized JSON bodies.
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'حجم البيانات أكبر من الحد المسموح لهذا الطلب.' });
  }
  if (err instanceof SyntaxError && Object.prototype.hasOwnProperty.call(err, 'body')) {
    return res.status(400).json({ error: 'صيغة بيانات الطلب غير صالحة.' });
  }
  return next(err);
});
app.use('/api', (_req,res) => res.status(404).json({error:'المسار غير موجود'}));
app.use((_req,res) => res.status(404).json({error:'المسار غير موجود'}));
const port=process.env.PORT||3000;
initDb().then(()=>app.listen(port,()=>console.log('Tasahel Pro Max listening on '+port))).catch(e=>{console.error(e.message);process.exit(1);});
