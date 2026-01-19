# سوا (Sawa) — ملف المواصفات الشامل (Project Master Spec)
**آخر تحديث:** 2026-01-18  
**اللغة:** العربية (مع مصطلحات تقنية بالإنجليزية عند الحاجة)

> هذا الملف يجمع **كل المعلومات والتفاصيل المعروفة** عن مشروع **سوا (Sawa)** كما تم تحديدها حتى الآن، ويُستخدم كمرجع واحد (Single Source of Truth) لبناء:
- Backend (NestJS/TypeScript)
- Admin Dashboard (Web)
- Mobile App (Flutter)

---

## 1) تعريف المشروع
**سوا (Sawa)** منصة B2C لخدمات السفر موجهة (حاليًا) للسودانيين، تركّز على:
- **تأشيرات الزيارة/السياحة** لدول الخليج (GCC) كـ MVP
- **باقات عمرة (Umrah Packages)** (فندق + طيران + فيزا) ضمن نفس المنصة

**مبدأ أساسي:** كل المحتوى ديناميكي ومدار من لوحة التحكم (Data-Driven) لتجنب تحديث التطبيق عند تغيير الخدمات/الأسعار/المتطلبات/البنرات…

---

## 2) نطاق الـ MVP
### داخل الـ MVP
- عرض الخدمات (تأشيرات + باقات عمرة)
- إنشاء طلب (Order) وربط الطلب بالخدمة
- الدفع عبر **تحويل بنكي** مع **رفع صورة إيصال**
- نافذة دفع **48 ساعة** (انتهاء/Expired عند تجاوزها)
- متابعة حالة الطلب عبر Timeline / Tracking Steps
- إشعارات عبر البريد (Email) وبنية جاهزة لإضافة Push لاحقًا (FCM)

### خارج الـ MVP (لاحقًا)
- بوابات دفع إلكترونية
- تعدد الأدوار المتقدم (غير Admin-only)
- تحليلات متقدمة (BI)
- إدارة عروض/كوبونات (إذا لزم)

---

## 3) الأدوار والصلاحيات (RBAC)
- **User (عميل):** يستخدم التطبيق، ينشئ طلب، يرفع إيصال، يتابع الحالة، يرسل/يستقبل رسائل دعم.
- **Admin (مشرف):** الدور الوحيد إداريًا في الـ MVP (Admin-only role) لإدارة:
  - البنرات
  - الخدمات (Visa/Umrah)
  - الطلبات + قبول/رفض الإيصالات مع سبب الرفض
  - بناء وتتبع خطوات الطلب (Tracking Flow Builder)
  - المحادثات (Chat) بأسلوب FB/IG
  - سجلات التدقيق (Audit Logs)

---

## 4) مبادئ المنتج (Product Principles)
- Trust-first UI: واجهة تبني الثقة (وضوح السعر/الخطوات/الوقت المتبقي/الإشعارات)
- Data-driven: كل شيء من لوحة التحكم
- Progressive Delivery: بناء أساس ثم توسعات على مراحل بدون إعادة بناء

---

## 5) التجربة والواجهات (UI/UX Requirements) — Mobile
### الصفحة الرئيسية
- **بانر كامل العرض Full-width**، متحرك Auto-rotating
- **مقاس التصميم المرجعي للبانر:** 1600×900 (Guideline)
- أقسام خدمات واضحة (Featured / Categories)

### بطاقات الخدمات (Service Cards)
- تمتد بعرض الشاشة (Full width)
- تعرض: صورة + زر **Order Now** + السعر + الدولة + نوع الفيزا + أيقونات مخصصة

### تفاصيل الخدمة (Service Details)
- **معرض صور Full-width** (Gallery)
- Selector للصور المصغرة بشكل **Soft Hexagonal** (سداسي ناعم)
- عرض المتطلبات (Requirements) بشكل قائمة واضحة

### الملف الشخصي (Profile)
- تعديل البيانات داخل **Bottom-sheet modal** (Name/Email/Phone)
- قسم **My Documents** داخل Bottom-sheet (خلفية بيضاء) للآتي:
  - صورة شخصية
  - صورة الجواز
  - مستندات أخرى

### تواصل الدعم
- زر محادثة عائم Floating Chat Button في كل الصفحات للتواصل مع الإدارة مباشرة

---

## 6) لوحة التحكم (Admin Dashboard) — المتطلبات الأساسية
- تصميم احترافي (مقارب لواجهات SaaS الحديثة)
- موديولات رئيسية:
  1. **Banners CRUD**
     - تحذير/تنبيه Guideline لحجم 1600×900
  2. **Services CRUD**
     - نوع الخدمة: Visa + Umrah bundle
     - صور + Gallery + متطلبات + أسعار + تفعيل/تعطيل + ترتيب
  3. **Orders**
     - تفاصيل الطلب + Timeline
     - قبول/رفض إيصال الدفع مع سبب
     - إدارة حالات الطلب وتقدم الخطوات
  4. **Tracking Flow Builder**
     - إضافة/تعديل/حذف خطوات التتبع
     - Versioning + Migration لعدم كسر طلبات قديمة
  5. **Users viewer**
     - عرض المستخدمين + Audit صارم
  6. **Chat Module (FB/IG-like)**
     - Threads list + Conversation pane + رسائل فورية/متتابعة
  7. **Audit Logs**
     - تتبع كل عمليات الإدارة الحساسة

---

## 7) حالات الطلب (Order Statuses)
الحالات المتفق عليها (قابلة للتوسع):
- DRAFT
- SUBMITTED
- PAYMENT_REQUIRED
- PAYMENT_UNDER_REVIEW
- PAYMENT_REJECTED
- PAYMENT_CONFIRMED
- SENT_TO_AGENT
- IN_PROCESS
- APPROVED
- VISA_ISSUED
- DELIVERED
- CANCELLED
- EXPIRED

**قواعد الدفع الأساسية:**
- الدفع تحويل بنكي + رفع إيصال
- مهلة دفع 48 ساعة من لحظة الوصول إلى PAYMENT_REQUIRED
- عند رفض الإيصال: يسمح بإعادة رفعه خلال المهلة (أو وفق سياسة الإدارة)

---

## 8) المتطلبات غير الوظيفية (Non-Functional)
- الأداء: تحميل سريع للقوائم والوسائط
- الأمان: تشفير/حماية المستندات + RBAC + Audit logging
- قابلية الصيانة: Clean Architecture + modularity
- قابلية التوسع: إضافة مزايا مستقبلية بدون كسر القديم
- التوافق: Mobile-first + RTL (عند الحاجة) + دعم لغات (لاحقًا)

---

## 9) البنية التقنية (Architecture)
### خيار A (موصى به كبنية TypeScript تقليدية)
- Backend: TypeScript (NestJS) + PostgreSQL + S3-compatible Storage (MinIO/Wasabi/S3)
- Email Provider: SMTP/Transactional provider
- Push-ready: FCM لاحقًا
- Admin: Next.js/React (Refine) + UI Kit (Ant/MUI)
- Mobile: Flutter


---

## 10) تخزين الملفات (Storage)
الملفات الحساسة (Passport/Receipts/Docs) يجب أن تدعم:
- رفع آمن (Admin/User حسب المسار)
- روابط مؤقتة Signed URLs (يفضل)
- قيود حجم/نوع الملفات
- تنظيف تلقائي للملفات المرتبطة بطلب مكتمل بعد **30 يومًا** (Auto cleanup)

---

## 11) الإشعارات (Notifications)
- MVP: Email Notifications
- Architecture: تصميم جاهز لإضافة Push لاحقًا (FCM)
- أحداث نموذجية:
  - إنشاء طلب
  - طلب دفع
  - رفع إيصال
  - قبول/رفض الإيصال
  - تحديث حالة/خطوة
  - انتهاء المهلة (Expired)

---

## 12) الدفعات (Payments)
- طريقة الدفع: **تحويل بنكي**
- المستخدم يرفع صورة الإيصال
- Admin يراجع ويقبل/يرفض مع سبب
- نافذة دفع: 48 ساعة
- في حالة الرفض: إعادة رفع الإيصال مسموحة (وفق المهلة)

---

## 13) البيانات والنمذجة (Data Model) — ملخص
### كيانات أساسية (MVP)
- users
- services (Visa + Umrah bundle)
- banners
- orders
- payment_receipts
- tracking_flow_templates (versioned)
- order_step_statuses
- chat_threads
- chat_messages
- audit_logs

> التفاصيل الدقيقة للحقول تُكتب في DB schema/DBML لاحقًا، لكن هذه هي الكيانات المتفق عليها.

---

## 14) تتبع الطلب (Tracking / Timeline)
- تتبع الطلب يتم عبر خطوات قابلة للتخصيص من Admin
- Flow Builder يسمح بـ:
  - add/edit/delete steps
  - تغيير ترتيب الخطوات
  - تغيير حالة كل خطوة
  - Versioning/Migration لضمان توافق الطلبات السابقة

---

## 15) المحادثات (Chat)
- أسلوب Facebook/Instagram-like
- مفاهيم:
  - thread per user/order (حسب تصميم المنتج)
  - قائمة محادثات + لوحة محادثة تفصيلية
  - إرسال ملفات (اختياري لاحقًا)

---

## 16) مراحل البناء (Roadmap) — Progressive Enhancement
### المرحلة 0 — Foundation Layer (منجزة كمواصفات)
**هدفها:** تأسيس Monorepo + Auth + Users + Health + Skeleton UI فقط، بدون منطق أعمال.

- Monorepo: pnpm workspaces + Turborepo
- Backend: NestJS + Prisma + Postgres + JWT + Swagger
- Admin: React + Refine + Ant/MUI + RBAC skeleton
- Mobile: Flutter Clean Architecture + Auth flow skeleton
- Infra: docker-compose + env examples + README

### المرحلة 1 — Core Business Layer
**هدفها:** أول استخدام فعلي: Banners + Services + Categories (عرض/إدارة) بدون Orders/Payments.

- Public APIs: خدمات/تصنيفات/بنرات
- Admin CRUD: Services/Categories/Banners + Uploads
- Mobile: Home banners + lists + details + CTA “Order Now” UI فقط

### المرحلة 2 — Orders + Payments
- إنشاء الطلب + رفع إيصال + مراجعة الإدارة + 48h + حالات الطلب

### المرحلة 3 — Tracking Builder + Chat + Audit
- Flow Builder + Chat + Audit Logs

### المرحلة 4 — Security/Hardening + Cleanup + Ops
- Signed URLs + rate limiting + file encryption policies + cleanup jobs

### المرحلة 5 — تحسينات وتحليلات وتوسع
- تقارير، لغات، دول، عروض…

---

## 17) الحوكمة والوثائق (Context Engineering OS)
تم الاتفاق على وجود حزمة وثائق تنظيمية للمشروع (قابلة للتطبيق على سوا) مثل:
- /docs/PROJECT_BRIEF.md
- /docs/ARCHITECTURE.md
- /docs/DATA_MODEL.md
- /docs/STATE_MACHINE.md
- /docs/SECURITY.md
- /docs/API_CONTRACTS.md
- /docs/RUNBOOK.md
- /docs/DECISIONS.md
- /docs/ASSUMPTIONS.md
- /docs/CONTEXT_SUMMARY.md

ووجود Guardrails للعمل المنظم:
- Planning mode في المراحل المبكرة
- سياسات تشغيل الطرفية بحذر
- مخرجات إلزامية لكل Phase: Task List + Implementation Plan + Phase Report

---

## 18) افتراضات (Assumptions)
- العملة الافتراضية: **SDG**
- الدفع: تحويل بنكي + إيصال
- MVP يستهدف تأشيرات الخليج + باقات عمرة
- لوحة التحكم Admin-only في البداية
- الإشعارات الأساسية: Email

---

## 19) أسئلة مفتوحة (Open Questions)
1) هل الطلب مرتبط دائمًا بخدمة واحدة أم يمكن أن يحتوي عدة خدمات؟
2) سياسة Expired: هل يتم إلغاء الطلب تلقائيًا أم يتحول إلى حالة EXPIRED فقط مع إمكانية إعادة التنشيط؟
3) نموذج ملفات المستخدم (My Documents): هل هي لكل مستخدم فقط أم لكل طلب أيضًا؟
4) هل Chat مرتبط بالطلب أم بالمستخدم فقط؟
5) هل المتطلبات (requirements) موحدة لكل نوع خدمة أم تختلف لكل خدمة؟
6) استراتيجية التخزين: Local vs S3-compatible في الإنتاج؟

---

## 20) معيار التسليم (Definition of Done) — عام
- تشغيل محلي كامل (docker compose + pnpm/Flutter)
- Swagger/API Contracts واضحة
- Admin CRUD يعمل (حسب المرحلة)
- Mobile يعرض البيانات ويدير الجلسة
- Audit logging للأحداث الحساسة (عند تفعيلها)
- سياسات رفع الملفات/الحماية مطبقة

---

## 21) التسمية (Naming)
- الاسم التجاري: **سوا (Sawa)**
- أسماء الخدمات (مثال):
  - Backend service: `sawa_api`
  - Admin: `sawa_admin`
  - Mobile App: `Sawa`
- المسارات: `/api/v1/...`

---

# ملحق: Prompts المعتمدة (مختصر)
- Prompt المرحلة 0 (Foundation) و Prompt التوسعة (مرحلة 1) متوفرة كوثائق تشغيل/بناء ويمكن حفظها في `/docs/prompts/`.

---

**نهاية الملف**
