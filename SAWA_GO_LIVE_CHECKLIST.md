# قائمة التحقق قبل الإطلاق - منصة سوا (Sawa Go-Live Checklist)

**تاريخ:** 2026-01-19  
**الإصدار:** 1.0  
**الحالة:** Pre-Launch

---

## 🔴 Priority 0 - حرجة (يجب إكمالها قبل الإطلاق)

### Authentication & Session Security
- [ ] **JWT Configuration**
  - [ ] تقليل Access Token expiry من 7 أيام إلى 15 دقيقة
  - [ ] تطبيق Refresh Token mechanism
  - [ ] اختبار Token refresh flow
  - **الملفات:** `server/src/auth/auth.module.ts`, `auth.service.ts`

- [ ] **Rate Limiting**
  - [ ] تثبيت `@nestjs/throttler`
  - [ ] تفعيل Rate Limiting على `/api/auth/login` (5 محاولات/دقيقة)
  - [ ] تفعيل Rate Limiting على `/api/auth/register` (3 محاولات/ساعة)
  - [ ] تفعيل Rate Limiting العام (100 طلب/دقيقة)
  - **الملفات:** `server/src/app.module.ts`

### API Security
- [ ] **CORS Configuration**
  - [ ] تقييد CORS لدومينات Production فقط
  - [ ] إضافة `https://admin.sawa.com`
  - [ ] إضافة `https://app.sawa.com`
  - [ ] إضافة `https://sawa.com`
  - [ ] إزالة `origin: true`
  - **الملفات:** `server/src/main.ts`

### File Upload Security
- [ ] **Magic Bytes Validation**
  - [ ] تثبيت `file-type` package
  - [ ] تطبيق Magic Bytes validation
  - [ ] اختبار رفع ملفات PHP/JSP/executable (يجب أن ترفض)
  - [ ] اختبار رفع صور صحيحة (يجب أن تقبل)
  - **الملفات:** `server/src/storage/storage.controller.ts`

### Secrets Management
- [ ] **Environment Variables**
  - [ ] تغيير `JWT_SECRET` إلى قيمة عشوائية قوية (32+ حرف)
  - [ ] إضافة `JWT_REFRESH_SECRET` جديد
  - [ ] تغيير `PG_PASSWORD` لقاعدة البيانات
  - [ ] إضافة `.env` إلى `.gitignore`
  - [ ] التحقق من عدم وجود أسرار في Git history
  - **الملفات:** `.env.production`

---

## 🟠 Priority 1 - مهمة جداً (موصى بها بشدة)

### Security Headers
- [ ] **Helmet Configuration**
  - [ ] تفعيل Helmet في Production
  - [ ] تكوين Content Security Policy
  - [ ] اختبار Security Headers باستخدام securityheaders.com
  - **الملفات:** `server/src/main.ts`

### Password Security
- [ ] **Bcrypt Configuration**
  - [ ] زيادة Bcrypt rounds من 10 إلى 12
  - [ ] إضافة Password strength validation (8+ أحرف، أحرف كبيرة/صغيرة، أرقام)
  - [ ] اختبار تسجيل مستخدم بكلمة مرور ضعيفة (يجب أن ترفض)
  - **الملفات:** `server/src/auth/auth.service.ts`, `dto/register.dto.ts`

### API Performance
- [ ] **Pagination**
  - [ ] إضافة pagination لـ `/api/orders`
  - [ ] إضافة pagination لـ `/api/admin/users`
  - [ ] إضافة pagination لـ `/api/payments/receipts`
  - [ ] حد أقصى 100 سجل لكل صفحة
  - **الملفات:** `server/src/*/\*.service.ts`

### File Upload Enhancement
- [ ] **Antivirus Scanning** (اختياري لكن موصى به)
  - [ ] تثبيت ClamAV
  - [ ] تكوين ClamAV scanning
  - [ ] اختبار رفع ملف EICAR test file
  - **الملفات:** `server/src/storage/storage.service.ts`

### Infrastructure
- [ ] **Docker Hardening**
  - [ ] استخدام non-root user في Dockerfile
  - [ ] تطبيق multi-stage builds
  - [ ] تقليل حجم الصورة
  - [ ] اختبار Container يعمل بدون root
  - **الملفات:** `Dockerfile`

### Chat Security
- [ ] **XSS Protection**
  - [ ] إضافة DOMPurify sanitization للرسائل
  - [ ] اختبار إرسال رسالة تحتوي على `<script>alert('XSS')</script>`
  - [ ] إضافة Rate Limiting على إرسال الرسائل (10 رسائل/دقيقة)
  - **الملفات:** `server/src/chat/chat.service.ts`

---

## 🟡 Priority 2 - موصى به

### Error Handling
- [ ] **Global Exception Filter**
  - [ ] إنشاء Global Exception Filter
  - [ ] منع تسريب Stack Traces في Production
  - [ ] تسجيل الأخطاء في Sentry/CloudWatch
  - **الملفات:** `server/src/filters/all-exceptions.filter.ts`

### Configuration
- [ ] **First User Admin Flag**
  - [ ] إضافة `ALLOW_FIRST_USER_ADMIN` env variable
  - [ ] تعطيل الميزة في Production
  - **الملفات:** `server/src/auth/auth.service.ts`

### Audit & Compliance
- [ ] **Audit Log Protection**
  - [ ] إنشاء database user محدود الصلاحيات
  - [ ] منع DELETE على جدول audit_log
  - [ ] اختبار عدم القدرة على حذف audit logs
  - **الملفات:** Database configuration

### Payment Security
- [ ] **Double Submission Prevention**
  - [ ] منع رفع إيصالات متعددة في نفس الوقت
  - [ ] إضافة unique constraint أو check
  - **الملفات:** `server/src/payments/payments.service.ts`

### Logging
- [ ] **Structured Logging**
  - [ ] تثبيت Winston أو Pino
  - [ ] تكوين log levels (error, warn, info, debug)
  - [ ] تكوين log rotation
  - [ ] إرسال logs إلى CloudWatch/Elasticsearch
  - **الملفات:** `server/src/app.module.ts`

---

## 🔵 Infrastructure & DevOps

### Database
- [ ] **PostgreSQL Configuration**
  - [ ] تفعيل SSL connections
  - [ ] تكوين connection pooling
  - [ ] إنشاء database user محدود الصلاحيات
  - [ ] تفعيل encryption at rest
  - [ ] اختبار الاتصال من التطبيق

- [ ] **Backups**
  - [ ] تكوين daily backups
  - [ ] اختبار restore من backup
  - [ ] تكوين backup retention (30 يوم)
  - [ ] تخزين backups في مكان آمن (S3)

### Networking
- [ ] **Firewall Rules**
  - [ ] فتح ports 80, 443 فقط للخارج
  - [ ] إغلاق port 5432 (PostgreSQL) للخارج
  - [ ] إغلاق port 3001 (API) للخارج
  - [ ] السماح بالوصول فقط عبر Reverse Proxy

- [ ] **Reverse Proxy (Nginx)**
  - [ ] تثبيت وتكوين Nginx
  - [ ] تكوين SSL/TLS certificates (Let's Encrypt)
  - [ ] إضافة Security Headers
  - [ ] تكوين Rate Limiting على Nginx level
  - [ ] اختبار HTTPS يعمل بشكل صحيح

### Monitoring & Alerting
- [ ] **Health Checks**
  - [ ] التحقق من `/api/health` يعمل
  - [ ] إضافة database health check
  - [ ] إضافة storage health check
  - [ ] تكوين uptime monitoring (UptimeRobot/Pingdom)

- [ ] **Logging & Monitoring**
  - [ ] تكوين application logs
  - [ ] تكوين error tracking (Sentry)
  - [ ] تكوين performance monitoring (New Relic/DataDog)
  - [ ] إعداد alerts للأخطاء الحرجة

### CI/CD
- [ ] **Secrets Management**
  - [ ] نقل جميع الأسرار إلى GitHub Secrets/AWS Secrets Manager
  - [ ] إزالة أي hardcoded secrets من الكود
  - [ ] تكوين secret rotation policy

- [ ] **Deployment Pipeline**
  - [ ] تكوين automated tests في CI
  - [ ] تكوين security scanning (npm audit)
  - [ ] تكوين automated deployment
  - [ ] إعداد rollback mechanism

---

## 🧪 Testing & Validation

### Security Testing
- [ ] **Authentication Tests**
  - [ ] اختبار login مع credentials خاطئة
  - [ ] اختبار Rate Limiting على login
  - [ ] اختبار JWT expiry
  - [ ] اختبار Refresh Token flow

- [ ] **Authorization Tests**
  - [ ] اختبار User لا يمكنه الوصول لـ Admin endpoints
  - [ ] اختبار User لا يمكنه الوصول لطلبات مستخدمين آخرين
  - [ ] اختبار IDOR على جميع endpoints

- [ ] **File Upload Tests**
  - [ ] اختبار رفع ملف PHP (يجب أن يرفض)
  - [ ] اختبار رفع ملف أكبر من 5MB (يجب أن يرفض)
  - [ ] اختبار رفع صورة صحيحة (يجب أن يقبل)
  - [ ] اختبار Path Traversal (../../../etc/passwd)

- [ ] **API Security Tests**
  - [ ] اختبار SQL Injection على جميع inputs
  - [ ] اختبار XSS على Chat messages
  - [ ] اختبار CSRF على Admin actions
  - [ ] اختبار Rate Limiting على جميع endpoints

### Functional Testing
- [ ] **Order Flow**
  - [ ] إنشاء طلب جديد
  - [ ] إضافة items للطلب
  - [ ] Submit الطلب
  - [ ] رفع إيصال دفع
  - [ ] Admin يوافق على الإيصال
  - [ ] تتبع حالة الطلب
  - [ ] إكمال الطلب

- [ ] **Payment Flow**
  - [ ] اختبار 48-hour window
  - [ ] اختبار expiry بعد 48 ساعة
  - [ ] اختبار رفض إيصال وإعادة رفع
  - [ ] اختبار Scheduler يعمل بشكل صحيح

- [ ] **File Cleanup**
  - [ ] اختبار 30-day cleanup job
  - [ ] التحقق من حذف الملفات بعد 30 يوم

### Load Testing
- [ ] **Performance Tests**
  - [ ] اختبار 100 concurrent users
  - [ ] اختبار response time < 500ms
  - [ ] اختبار database connection pool
  - [ ] اختبار file upload performance

---

## 📋 Documentation & Compliance

### Documentation
- [ ] **API Documentation**
  - [ ] التحقق من Swagger docs محدثة
  - [ ] إضافة أمثلة لجميع endpoints
  - [ ] توثيق Error codes

- [ ] **Deployment Documentation**
  - [ ] توثيق خطوات Deployment
  - [ ] توثيق Environment Variables
  - [ ] توثيق Backup/Restore procedures
  - [ ] توثيق Rollback procedures

### Compliance
- [ ] **Privacy Policy**
  - [ ] مراجعة Privacy Policy
  - [ ] توثيق Data Retention policies
  - [ ] توثيق Data Deletion procedures

- [ ] **Terms of Service**
  - [ ] مراجعة Terms of Service
  - [ ] توثيق Payment policies
  - [ ] توثيق Refund policies

---

## ✅ Final Checks

### Pre-Launch Verification
- [ ] جميع P0 issues تم حلها
- [ ] جميع P1 issues تم حلها (أو تم قبول المخاطر)
- [ ] جميع Security tests passed
- [ ] جميع Functional tests passed
- [ ] Load testing completed
- [ ] Backup/Restore tested
- [ ] Monitoring & Alerting configured
- [ ] Documentation completed

### Launch Day
- [ ] Deploy to Production
- [ ] Verify Health Checks
- [ ] Verify SSL/HTTPS working
- [ ] Verify Monitoring working
- [ ] Verify Backups running
- [ ] Monitor logs for errors
- [ ] Monitor performance metrics

### Post-Launch (First 24 Hours)
- [ ] Monitor error rates
- [ ] Monitor response times
- [ ] Monitor database performance
- [ ] Monitor file storage usage
- [ ] Review audit logs
- [ ] Check for security incidents

---

## 📊 Sign-Off

| الدور | الاسم | التوقيع | التاريخ |
|-------|------|---------|---------|
| Security Lead | | | |
| Backend Lead | | | |
| DevOps Lead | | | |
| Project Manager | | | |
| Product Owner | | | |

---

**ملاحظات:**
- هذه القائمة يجب مراجعتها وتحديثها بشكل دوري
- أي تغييرات على المتطلبات يجب أن تنعكس في هذه القائمة
- جميع البنود المحددة بـ 🔴 يجب إكمالها قبل الإطلاق
- البنود المحددة بـ 🟠 موصى بها بشدة
- البنود المحددة بـ 🟡 يمكن تأجيلها لما بعد الإطلاق إذا لزم الأمر

**آخر تحديث:** 2026-01-19
