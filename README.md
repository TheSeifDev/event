# Events Platform · منصة الفعاليات

Multi-tenant SaaS for running events end-to-end: an organizer creates an event, attendees register through a public link and receive a QR ticket by email, the organizing crew (OC) scans tickets at the door (in/out), and the dashboard shows live numbers with CSV export.

منصة SaaS متعددة المستأجرين لإدارة الفعاليات من أولها لآخرها: المنظّم ينشئ فعالية، الحاضر يسجّل من رابط عام ويستلم تذكرة بـ QR على بريده، فريق التنظيم (OC) يمسح التذاكر على الباب دخول وخروج، ولوحة التحكم تعرض الأرقام لحظيًا مع تصدير CSV.

**Read this file fully before writing code · اقرأ الملف ده كامل قبل ما تكتب أي كود.**

---

## 1. Stack · الحزمة التقنية

| Layer · الطبقة | Tech · التقنية | Status · الحالة |
| --- | --- | --- |
| Framework | Next.js 16 (App Router + Route Handlers), React 19, TypeScript | Installed · مثبّت |
| Styling · التنسيق | Tailwind CSS 4 + shadcn/ui + Lucide icons | Installed · مثبّت |
| Motion · الحركة | GSAP | Installed · مثبّت |
| Smooth scroll | Lenis | Installed · مثبّت |
| Database · قاعدة البيانات | **Neon** (serverless Postgres) — `DATABASE_URL` | Connected · متصل |
| ORM + validation | Drizzle + Zod | Installed · مثبّت |
| QR | `qrcode` (generate) + `@zxing/browser` (scan) | Installed · مثبّت |
| Ticket image | `html-to-image` | Installed · مثبّت |
| Email · البريد | Nodemailer + SMTP | Installed · مثبّت |
| Hosting · الاستضافة | Vercel (HTTPS required) | Planned · يُضاف |

Nothing is paid: every tool above has a free tier.
كل الأدوات فوق مجانية — مفيش أي تكلفة.

---

## 2. Setup · تجهيز البيئة

**EN:** Clone into the folder you are already standing in — no `cd` needed afterwards. The folder must be empty.

**AR:** اعمل clone جوه المجلد اللي انت واقف فيه — من غير `cd` بعد كده. المجلد لازم يكون فاضي.

```bash
git clone https://github.com/TheSeifDev/event.git .
npm install
```

**EN:** Create `.env` in the project root and paste the values you got from the Senior (see section 3). `.env.example` lists every key with no secrets. `.env` is gitignored — never commit it.

**AR:** اعمل ملف `.env` في جذر المشروع وحط فيه القيم اللي هتاخدها من الـ Senior (قسم 3). ملف `.env.example` فيه كل المفاتيح من غير أي أسرار. الملف `.env` متجاهل في git — ممنوع يترفع.

```bash
cp .env.example .env        # then fill in the real values · بعدين املا القيم الحقيقية
npx drizzle-kit migrate     # creates the tables in Neon · ينشئ الجداول في Neon
npm run seed                # LOCAL DEMO ONLY: org + admin + one event · للتجربة المحلية بس
```

```bash
npm run dev      # http://localhost:3000
npm run build    # production build · بناء الإنتاج
npm run lint     # eslint
npm test         # vitest
```

**EN:** After seeding, sign in at `/login` with the credentials the seed script printed. The dashboard (`/dashboard`) and the door scanner (`/scan/{eventId}`) redirect to `/login` without a session.

**AR:** بعد الـ seed ادخل من `/login` بالبيانات اللي السكرipt طبعها. الـ dashboard (`/dashboard`) وشاشة المسح (`/scan/{eventId}`) بيحولوا على `/login` لو مفيش session.

Requires Node.js 20+ (the team runs v24).
يحتاج Node.js 20 أو أحدث (الفريق شغال على v24).

### Production · الإنتاج

**EN:** Production never runs `npm run seed` (that script invents a demo org, admin and event). Create the real organization and its first admin with the bootstrap script, then build the rest from the dashboard.

1. Point `DATABASE_URL` at the production Neon database and run `npx drizzle-kit migrate`.
2. Create the org + admin (password: 12+ characters, no defaults):
   `ADMIN_ORG_NAME="Acme Events" ADMIN_ORG_SLUG=acme-events ADMIN_NAME="Owner" ADMIN_EMAIL=owner@acme.com ADMIN_PASSWORD="..." npm run create-admin`
3. Deploy to Vercel with `DATABASE_URL` / `DATABASE_URL_POOLED`, `SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL=https://your-domain`, and the `EMAIL_*` values. Leave `ALLOW_DEV_MOCK_SESSION` unset — it is ignored in production builds anyway.
4. Sign in at `/login`, create the event, assign the OC crew, then share `/e/{slug}` (public registration) and `/scan/{eventId}` (door scanner).

**AR:** الإنتاج عمره ما يشغّل `npm run seed` (السكريبت ده بيصنع منظمة وأدمن وفعالية تجريبية). أنشئ المنظمة الحقيقية وأول أدمن بسكريبت الـ bootstrap، وابني الباقي من الـ dashboard.

1. وجّه `DATABASE_URL` على قاعدة بيانات Neon الخاصة بالإنتاج وشغّل `npx drizzle-kit migrate`.
2. أنشئ المنظمة والأدمن (كلمة السر 12 حرف على الأقل ومن غير قيم افتراضية):
   `ADMIN_ORG_NAME="Acme Events" ADMIN_ORG_SLUG=acme-events ADMIN_NAME="Owner" ADMIN_EMAIL=owner@acme.com ADMIN_PASSWORD="..." npm run create-admin`
3. انشر على Vercel بـ `DATABASE_URL` / `DATABASE_URL_POOLED` و`SESSION_SECRET` و`NEXT_PUBLIC_SITE_URL=https://your-domain` وقيم `EMAIL_*`. سيب `ALLOW_DEV_MOCK_SESSION` غير مضبوط — بيتم تجاهله في بناء الإنتاج أصلًا.
4. ادخل من `/login`، أنشئ الفعالية، أسند فريق الـ OC، وشارك `/e/{slug}` (تسجيل عام) و`/scan/{eventId}` (شاشة الباب).

> **EN:** The camera scanner only works over HTTPS — test it on the preview URL, never on `localhost`.
> **AR:** كاميرا المسح مش بتشتغل غير على HTTPS — جرّبها دايمًا على رابط الـ preview مش `localhost`.

---

## 3. Environment variables · متغيرات البيئة

| Key · المفتاح | Used for · الاستخدام |
| --- | --- |
| `DATABASE_URL` | Direct Neon Postgres connection (migrations, scripts) · اتصال مباشر بـ Neon (الـ migrations والسكريبتات) |
| `DATABASE_URL_POOLED` | Pooled Neon connection for the app at runtime · اتصال Neon مُجمّع للتطبيق وقت التشغيل |
| `SESSION_SECRET` | Signs the `event_session` cookie; 32+ characters or sign-in fails · يوقّع كوكي الجلسة؛ لازم 32 حرف أو أكتر |
| `EMAIL_HOST` / `EMAIL_PORT` / `EMAIL_SECURE` / `EMAIL_USER` / `EMAIL_PASSWORD` / `EMAIL_FROM` | SMTP for ticket emails. Registration still succeeds if these are missing · SMTP لإيميلات التذاكر، والتسجيل بينجح حتى لو مش مظبوطة |
| `EMAIL_TIMEZONE` | Timezone used to format event times in the email (default `Africa/Cairo`) · المنطقة الزمنية في الإيميل |
| `CONTACT_TO_EMAIL` | Inbox that receives public contact-form messages. If unset, `POST /api/contact` returns 503 and the address is never exposed · إيميل استقبال رسائل صفحة التواصل؛ لو مش متظبط الـ API بيرجع 503 |
| `NEXT_PUBLIC_SITE_URL` | Base URL for the ticket link in emails and for Open Graph metadata · الرابط الأساسي للينك التذكرة والـ metadata |
| `ALLOW_DEV_MOCK_SESSION` | `"true"` locally only: enables the `x-mock-*` headers used by `events.http`. Ignored in production · للتطوير المحلي بس وبيتجاهله الإنتاج |
| `SEED_ORG_SLUG` / `SEED_ORG_NAME` / `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Used by `npm run seed` only (local demo) · بيستخدمها سكريبت الـ seed بس |
| `ADMIN_ORG_NAME` / `ADMIN_ORG_SLUG` / `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Used by `npm run create-admin` only: production org + first admin, no demo data · إنشاء المنظمة وأول أدمن للإنتاج |

**EN:** Keys only — values come from the Senior, never from this file. Never hardcode a secret in code or commit one.
**AR:** المفاتيح بس — القيم من الـ Senior، ومش من الملف ده. ممنوع تكتب أي secret في الكود أو ترفعه.

---

## 4. Project structure · بنية المشروع

```
app/            routes + Route Handlers (app/api/...) · الصفحات ونقاط الـ API
components/     UI components (components/ui = shadcn) · المكونات
lib/            shared helpers · أدوات مشتركة
server/         services · db · auth  (planned · مخطط)
public/         static assets · ملفات ثابتة
```

**EN:** Business logic never lives inside a page or a component. Pages call Route Handlers → Route Handlers call `server/services` → services talk to the database. The browser never touches the database.

**AR:** منطق الأعمال ممنوع يكون جوه الصفحة أو المكوّن. الصفحة تنده Route Handler → الـ Handler ينده `server/services` → الخدمات تكلّم قاعدة البيانات. المتصفح عمره ما يوصل لقاعدة البيانات.

---

## 5. Design system · نظام التصميم

### Colors · الألوان

| Token · الاسم | Hex | Use · الاستخدام |
| --- | --- | --- |
| Stage navy · أزرق المسرح | `#14163A` | Backgrounds, depth · الخلفيات والعمق |
| Paper white · أبيض ورقي | `#F7F7FB` | Tickets, light surfaces · التذاكر والأسطح الفاتحة |
| Curtain red · أحمر الستارة | `#C8243C` | Alerts, decisive actions · التنبيه والإجراءات الحاسمة |
| Spotlight gold · ذهبي الأضواء | `#E8B23A` | Accents, numbers, details · التمييز والأرقام |
| Success green · أخضر النجاح | `#2FA36B` | Success states · حالات النجاح |

### Fonts · الخطوط

| Script · النوع | Font | Weights · الأوزان |
| --- | --- | --- |
| English / Latin | **Montserrat** | variable 100–900 |
| Arabic · العربي | **IBM Plex Sans Arabic** | 400 / 500 / 600 / 700 |

**EN:** Both are loaded once in `app/layout.tsx` through `next/font/google` (self-hosted, no Google request at runtime) and wired in `app/globals.css`:

**AR:** الاتنين بيتحمّلوا مرة واحدة في `app/layout.tsx` عن طريق `next/font/google` (self-hosted، مفيش طلب لـ Google وقت التشغيل) ومربوطين في `app/globals.css`:

```css
--font-sans: var(--font-montserrat), var(--font-plex-arabic), system-ui, sans-serif;
```

**EN:** Use the `font-sans` utility (or nothing — it is the default). Never hardcode a font family. Latin glyphs render in Montserrat, Arabic glyphs fall through to IBM Plex Sans Arabic automatically.

**AR:** استخدم `font-sans` (أو متستخدمش حاجة — هو الافتراضي). ممنوع تكتب اسم خط بإيدك. الحروف اللاتينية بتطلع Montserrat والعربي بيكمّل IBM Plex Sans Arabic تلقائيًا.

> ⚠️ **EN:** The attached spec document still mentions *Alexandria* for headings — that is outdated. **Montserrat + IBM Plex Sans Arabic** is the approved pair.
> ⚠️ **AR:** ملف المواصفات المرفق لسه بيقول *Alexandria* للعناوين — ده قديم. المعتمد هو **Montserrat + IBM Plex Sans Arabic**.

### Ticket & motion · التذكرة والحركة

**EN:** The ticket is the hero of the story — it follows the mouse and tears along the perforation line on scroll (GSAP + Lenis). Structure first, motion second. Always respect `prefers-reduced-motion`.

**AR:** التذكرة هي بطلة القصة — بتتبع الماوس وبتنفصل عند خط التقطيع مع التمرير (GSAP + Lenis). ثبّت الهيكل الأول وبعدها الحركة. واحترم دايمًا `prefers-reduced-motion`.

### Door UI · واجهة الباب

**EN:** Scan page and dashboard are built for pressure: very large buttons, and every state shown as color + icon + text together — never color alone.

**AR:** صفحة المسح واللوحة متصممين للاستخدام تحت الضغط: أزرار كبيرة جدًا، وكل حالة بلون + أيقونة + نص مع بعض — مش لون بس.

---

## 6. API · نقاط الـ API

| Method | Path · المسار | What it does · الوظيفة | Owner · المسؤول |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | Sign in, sets the session cookie · تسجيل الدخول وضبط كوكي الجلسة | Senior |
| POST | `/api/auth/logout` | Clear the session cookie · مسح كوكي الجلسة | Senior |
| POST | `/api/events` | Create event · إنشاء فعالية | Mid 1 |
| GET | `/api/events` | List events — admins see all, OC sees assigned only · قائمة الفعاليات | Mid 1 |
| PATCH | `/api/events/:id` | Edit event / close registration · تعديل أو إغلاق التسجيل | Mid 1 |
| POST | `/api/events/:id/staff` | Assign OC to event · إسناد OC للفعالية | Mid 1 |
| POST | `/api/e/:slug/register` | Public registration, no account · تسجيل عام بلا حساب | Mid 2 |
| GET | `/api/t/:token` | Public ticket + QR data · التذكرة العامة وبيانات الـ QR | Mid 2 |
| POST | `/api/events/:id/scan` | Atomic scan `{ token, direction }` · مسح ذري دخول/خروج | Senior |
| GET | `/api/events/:id/attendees?q=` | Attendee list + search · قائمة الحضور والبحث | Mid 1 |
| GET | `/api/events/:id/stats` | Live stats, polled every 5s · إحصائيات لحظية | Mid 1 |
| GET | `/api/events/:id/export` | CSV export · تصدير CSV | Mid 1 |

**EN:** Every organizer handler checks the session and role before doing anything, then calls a service — an org admin, or a member assigned as staff for that specific event. `/api/e/:slug/register` and `/api/t/:token` stay public: possession of the 64-character ticket token is the only credential. Responses are JSON with clear status codes.
**AR:** كل نقاط المنظّم تفحص الجلسة والدور قبل أي عملية وبعدها تنده الخدمة — يا أدمن المنظمة، يا عضو مسند له الحدث ده بالذات. `/api/e/:slug/register` و`/api/t/:token` يفضلوا عامّين: امتلاك توكن التذكرة (٦٤ حرف) هو الإثبات الوحيد. الردود JSON بأكواد حالة واضحة.

**EN — QR contract:** the ticket QR encodes the raw token (64 lowercase hex characters), not a URL. The door scanner reads that string and posts it as `{ token, direction }` to `/api/events/:id/scan`. Junior 2: build against this, and reject any payload that is not 64 hex characters before calling the API.
**AR — عقد الـ QR:** الـ QR بيشفّر التوكن نفسه (٦٤ حرف hex صغير)، مش رابط. الماسح على الباب ياخد النص ده ويبعته `{ token, direction }` على `/api/events/:id/scan`. يا Junior 2: اشتغل على الأساس ده، وارفض أي قيمة مش ٦٤ حرف hex قبل ما تنده الـ API.

---

## 7. Database · قاعدة البيانات

**EN:** The database is **Neon** (serverless Postgres) — not Supabase. Tenant isolation is enforced in the application layer: every query carries `org_id`, and the session's `org_id` is what gets stamped on inserts. Postgres RLS policies are **not** enabled yet — they need `SET LOCAL app.org_id` inside a transaction per request, which is a separate refactor (Senior decision, tracked in section 9).
**AR:** قاعدة البيانات **Neon** (Postgres serverless) — مش Supabase. عزل المستأجرين بيتفرض في طبقة التطبيق: كل استعلام فيه `org_id`، والـ `org_id` من الجلسة هو اللي بيتختم على أي insert. سياسات RLS في Postgres **لسه مش مفعّلة** — محتاجة `SET LOCAL app.org_id` جوه transaction لكل request، ودي إعادة هيكلة منفصلة (قرار الـ Senior، متسجّلة في قسم 9).

| Table · الجدول | Purpose · الغرض |
| --- | --- |
| `organizations` | Tenants — root of isolation · المنظّمات، جذر العزل |
| `members` | Team members + roles per org · الأعضاء وأدوارهم |
| `events` | Name, public slug, capacity, registration flag · الفعاليات |
| `event_staff` | OC assigned to specific events only · إسناد الـ OC |
| `ticket_types` | Types (General / VIP) and quotas · أنواع التذاكر وحصصها |
| `tickets` | Attendee data, secret token, status · التذاكر |
| `sessions` | Event sessions (later: per-session check-in) · جلسات الفعالية |
| `check_ins` | Every in/out scan: time, direction, who scanned · سجل المسح |
| `rate_limits` | Fixed-window counters for the public endpoints (shared across serverless instances) · عدّادات الحدّ المعدل للنقاط العامة |

Ticket status · حالة التذكرة: `outside` · `inside` · `cancelled`
Unique constraint · قيد فريد: `(event_id, email)` — one email per event · بريد واحد لكل فعالية

---

## 8. Non-negotiables · قواعد لا تُكسر

1. **Every query filters by `org_id`** — no query without it, ever. Tenant isolation is enforced in the application layer; Postgres RLS policies are not enabled yet (see §9). · **كل استعلام يفلتر بـ `org_id`** — مفيش استعلام من غيره خالص. عزل المستأجرين متطبّق في طبقة التطبيق، وسياسات RLS لسه مش مفعّلة (شوف قسم 9).
2. **Authorization on the server.** The UI is not a security layer. · **الصلاحيات على الخادم** — الواجهة مش طبقة أمان.
3. **Scan is atomic:** conditional `UPDATE ... WHERE token = $1 AND event_id = $2 AND status = 'outside'` + `INSERT INTO check_ins` in the same transaction. Two simultaneous scans → exactly one succeeds. · **المسح ذري** — مسحان في نفس اللحظة ينجح واحد بس.
4. **Capacity check is atomic** (`sold < capacity` inside the same update) — no oversell. · **فحص السعة ذري** — مفيش oversell.
5. **Ticket token:** random, ≥ 128-bit, carries no data inside the URL. · **توكن التذكرة** عشوائي 128-bit على الأقل ومن غير أي بيانات جواه.
6. **Duplicate email is not an error** — return/resend the existing ticket link. · **البريد المكرر مش خطأ** — يرجّع رابط التذكرة بدل رسالة خطأ.
7. **Email failure never fails a registration** — the seat stays booked, retry later. · **فشل البريد ممنوع يمنع نجاح التسجيل** — المقعد محجوز والإعادة بعدين.
8. **Rate limiting** on public registration and login. · **Rate limiting** على التسجيل العام وتسجيل الدخول.
9. **Secrets in environment variables only.** · **الأسرار في متغيرات البيئة بس.**

---

## 9. Team & review map · الفريق وخريطة المراجعة

| Role · الدور | Track · المسار | Reviews · يراجع | Reviewed by · يُراجع من |
| --- | --- | --- | --- |
| Senior | Architecture, DB, auth, atomic scan, security, launch · المعمارية والإطلاق | Mid 1 + Mid 2 + critical path · كل المسار الحرج | — (final merge · الدمج النهائي) |
| Mid 1 | Events services + admin dashboard + stats/CSV · الفعاليات واللوحة | Junior 2 (scan UI + QA) | Senior |
| Mid 2 | Registration, tickets, QR, email · التسجيل والتذاكر والبريد | Junior 1 (landing + public pages) | Senior |
| Junior 1 | Landing page + public UI + motion + SEO · الهبوط والواجهات العامة | — | Mid 2 |
| Junior 2 | Scan page + full QA · واجهة المسح والـ QA | — | Mid 1 |

**EN:** Only the Senior merges to `main`. No merge without a review — no exceptions.
**AR:** الـ Senior بس هو اللي يدمج على `main`. مفيش merge من غير review — ولا استثناء.

**EN — open items (Senior):** Postgres RLS policies (needs a `SET LOCAL app.org_id` refactor of every service), the Vercel deployment, and real SMTP credentials. Everything else in this README is implemented.
**AR — حاجات لسه مفتوحة (الـ Senior):** سياسات RLS في Postgres (محتاجة إعادة هيكلة `SET LOCAL app.org_id` لكل الخدمات)، الـ deployment على Vercel، وبيانات SMTP حقيقية. غير كده كل اللي في الـ README متنفّذ.

---

## 10. Workflow · إيقاع العمل

- **Daily standup, 15 min · ستاند أب يومي 15 دقيقة:** what I did / what I'll do / where I'm stuck · عملت إيه، هعمل إيه، محتاج مساعدة في إيه.
- **Every day ends with a merge + preview deploy · آخر اليوم merge و deploy:** a day that ends without something working is an early alarm · يوم من غير جزء شغال = إنذار مبكر.
- **One task = one PR, under 400 lines · كل مهمة = PR واحد أقل من 400 سطر.**
- **One-hour rule · قاعدة الساعة:** blocked for more than an hour → post in the team group immediately · أي عائق فوق ساعة → الجروب فورًا.

---

## 11. Reference · المرجع

- `events-platform-plan.html` — full spec: scenarios, architecture, DB, API, edge cases, security, design system · المواصفات الكاملة.
- `team-plan.html` — day-by-day task distribution · التوزيع يوم بيوم.
- `team-messages.html` — the kickoff messages · رسائل البداية.
