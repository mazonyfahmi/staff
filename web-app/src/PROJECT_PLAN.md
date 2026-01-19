# خطة مشروع منصة رحلة Rehla - B2C Travel Platform
## خطة احترافية شاملة لبناء منصة متكاملة

---

## 📋 نظرة عامة على المشروع

### الهدف
بناء منصة متكاملة لحجز تأشيرات العمرة والزيارات السياحية لدول الخليج للمواطنين السودانيين، مع نظام إدارة شامل وتطبيقات متعددة المنصات.

### المكونات الرئيسية
1. **تطبيق الويب (Web Application)** - React + TypeScript ✅ **مكتمل**
2. **لوحة التحكم (Admin Dashboard)** - React + TypeScript
3. **الخادم الخلفي (Backend API)** - NestJS + TypeScript
4. **تطبيق الهاتف (Mobile App)** - Flutter
5. **قاعدة البيانات (Database)** - PostgreSQL
6. **التخزين السحابي (Cloud Storage)** - AWS S3 أو مشابه

---

## 🎯 المرحلة الأولى: تطبيق الويب (مكتملة) ✅

### الميزات المنفذة:

#### 1. الواجهة الأمامية للمستخدمين
- ✅ الصفحة الرئيسية مع بانر متحرك
- ✅ صفحة تأشيرات الزيارة (6 دول خليجية)
- ✅ صفحة خدمات العمرة (تأشيرات + باقات)
- ✅ صفحة تفاصيل الخدمة
- ✅ معالج الحجز (5 خطوات)
- ✅ الملف الشخصي
- ✅ تتبع الطلبات
- ✅ أيقونة التواصل العائمة
- ✅ شريط التنقل الاحترافي

#### 2. التصميم والتجربة
- ✅ تصميم RTL كامل للعربية
- ✅ تصميم متجاوب (Responsive)
- ✅ نظام ألوان احترافي (Emerald/Teal)
- ✅ رسوم متحركة سلسة
- ✅ تأثيرات Hover تفاعلية
- ✅ تجربة مستخدم ممتازة (UX)

#### 3. الوظائف الأساسية
- ✅ إدارة الحالة (State Management)
- ✅ التنقل بين الصفحات
- ✅ نماذج متعددة الخطوات
- ✅ محاكاة رفع الملفات
- ✅ حساب الأسعار التلقائي

---

## 🎨 المرحلة الثانية: لوحة التحكم (Admin Dashboard)

### الجدول الزمني: 3-4 أسابيع

### البنية التقنية
```typescript
/admin-dashboard
├── src/
│   ├── pages/
│   │   ├── Dashboard.tsx          // لوحة المعلومات الرئيسية
│   │   ├── Services/              // إدارة الخدمات
│   │   ├── Orders/                // إدارة الطلبات
│   │   ├── Users/                 // إدارة المستخدمين
│   │   ├── Content/               // إدارة المحتوى
│   │   ├── Messages/              // إدارة الرسائل
│   │   ├── Reports/               // التقارير
│   │   └── Settings/              // الإعدادات
│   ├── components/
│   ├── hooks/
│   ├── utils/
│   └── types/
```

### الميزات المطلوبة

#### 1. لوحة المعلومات الرئيسية (Dashboard)
**الوقت المقدر: 3 أيام**

- **إحصائيات عامة**:
  - عدد الطلبات (اليوم، الأسبوع، الشهر)
  - الإيرادات (اليوم، الأسبوع، الشهر)
  - عدد المستخدمين الجدد
  - معدل التحويل
  
- **رسوم بيانية**:
  - مخطط المبيعات (Line Chart)
  - توزيع الخدمات (Pie Chart)
  - معدل النمو (Bar Chart)
  
- **قائمة الطلبات الأخيرة**:
  - عرض آخر 10 طلبات
  - إمكانية الانتقال السريع لتفاصيل الطلب
  
- **تنبيهات**:
  - طلبات تحتاج مراجعة
  - رسائل جديدة
  - تنبيهات النظام

#### 2. إدارة الخدمات (Services Management)
**الوقت المقدر: 5 أيام**

##### أ. إدارة التأشيرات السياحية
- **عرض قائمة التأشيرات**:
  - جدول قابل للبحث والفلترة
  - ترتيب حسب الدولة، السعر، الحالة
  - تصدير البيانات (CSV, Excel)
  
- **إضافة تأشيرة جديدة**:
  ```typescript
  interface TouristVisaForm {
    country: string;
    title: string;
    titleAr: string;
    price: number;
    currency: string;
    duration: string;
    validity: string;
    processingTime: string;
    image: File;
    description: string;
    descriptionAr: string;
    features: string[];
    featuresAr: string[];
    requirements: string[];
    requirementsAr: string[];
    isActive: boolean;
  }
  ```
  
- **تعديل التأشيرة**:
  - نموذج مملوء مسبقاً
  - تحديث الصورة
  - تغيير الحالة (نشط/غير نشط)
  
- **حذف التأشيرة**:
  - تأكيد قبل الحذف
  - حذف ناعم (Soft Delete)

##### ب. إدارة خدمات العمرة
- **تأشيرات العمرة**:
  - نفس ميزات التأشيرات السياحية
  - حقول خاصة بالعمرة (محرم، تطعيم)
  
- **باقات العمرة**:
  - نموذج خاص بالباقات
  - إضافة تفاصيل الفندق:
    ```typescript
    interface HotelDetails {
      name: string;
      stars: number;
      distanceFromHaram: string;
      amenities: string[];
    }
    ```
  - إضافة تفاصيل الطيران:
    ```typescript
    interface FlightDetails {
      airline: string;
      class: 'economy' | 'business' | 'first';
      baggage: string;
    }
    ```
  - خدمات النقل
  - الجولات السياحية (Ziyarat)

##### ج. إدارة الصور
- **رفع الصور**:
  - Drag & Drop
  - معاينة فورية
  - ضغط الصور تلقائياً
  - تحديد الحد الأقصى للحجم (2MB)
  
- **معرض الصور**:
  - عرض جميع الصور
  - إمكانية البحث
  - حذف الصور غير المستخدمة

#### 3. إدارة الطلبات (Orders Management)
**الوقت المقدر: 6 أيام**

##### أ. قائمة الطلبات
- **عرض شامل**:
  - جدول بجميع الطلبات
  - البحث برقم الطلب، اسم المستخدم، التاريخ
  - فلترة حسب:
    - الحالة (pending, payment-review, processing, approved, completed, rejected)
    - نوع الخدمة
    - التاريخ
    - المبلغ
  
- **معلومات سريعة**:
  - رقم الطلب
  - اسم العميل
  - الخدمة
  - المبلغ
  - حالة الطلب
  - حالة الدفع
  - تاريخ الإنشاء

##### ب. تفاصيل الطلب
```typescript
interface OrderDetails {
  // معلومات الطلب
  orderId: string;
  createdAt: Date;
  status: OrderStatus;
  
  // معلومات الخدمة
  service: {
    id: string;
    name: string;
    price: number;
  };
  
  // معلومات العميل
  customer: {
    name: string;
    email: string;
    phone: string;
    emergencyContact: string;
  };
  
  // بيانات المسافرين
  travelers: Traveler[];
  
  // المستندات
  documents: {
    passports: string[];
    photos: string[];
    vaccination: string;
    mahram?: string;
  };
  
  // معلومات الدفع
  payment: {
    method: string;
    amount: number;
    currency: string;
    receipt: string;
    status: PaymentStatus;
    verifiedAt?: Date;
    verifiedBy?: string;
  };
  
  // سجل التغييرات
  history: OrderHistory[];
}
```

##### ج. إدارة حالة الطلب
- **مراجعة الدفع**:
  - عرض صورة الإيصال
  - زر "قبول الدفع"
  - زر "رفض الدفع" مع سبب
  - إشعار تلقائي للعميل
  
- **تحديث الحالة**:
  - واجهة سهلة لتغيير الحالة
  - إضافة ملاحظات
  - إرسال إشعار للعميل
  
- **رفع المستندات المعتمدة**:
  - رفع التأشيرة المعتمدة
  - رفع تذاكر الطيران (للباقات)
  - رفع تأكيد الفندق
  - إشعار العميل بجاهزية المستندات

##### د. تصدير البيانات
- تصدير الطلبات (Excel, PDF)
- تقارير الطلبات حسب الفترة
- إحصائيات مفصلة

#### 4. إدارة المستخدمين (Users Management)
**الوقت المقدر: 4 أيام**

##### أ. قائمة المستخدمين
- **عرض المستخدمين**:
  - الاسم
  - البريد الإلكتروني
  - رقم الهاتف
  - تاريخ التسجيل
  - عدد الطلبات
  - الحالة (نشط/معطل)
  
- **البحث والفلترة**:
  - البحث بالاسم، البريد، الهاتف
  - فلترة حسب تاريخ التسجيل
  - فلترة حسب عدد الطلبات

##### ب. تفاصيل المستخدم
- **معلومات شخصية**:
  - الاسم الكامل
  - البريد الإلكتروني
  - رقم الهاتف
  - الجنسية
  - تاريخ الميلاد
  
- **معلومات جواز السفر**:
  - رقم الجواز
  - تاريخ الانتهاء
  - صورة الجواز
  
- **سجل الطلبات**:
  - جميع طلبات المستخدم
  - الإحصائيات
  
- **الإجراءات**:
  - تعطيل/تفعيل الحساب
  - إعادة تعيين كلمة المرور
  - إرسال إشعار

#### 5. إدارة المحتوى (Content Management)
**الوقت المقدر: 5 أيام**

##### أ. إدارة البانر (Homepage Banner)
```typescript
interface BannerSlide {
  id: string;
  title: string;
  subtitle: string;
  image: File;
  ctaText: string;
  ctaLink: string;
  gradient: string;
  order: number;
  isActive: boolean;
  startDate?: Date;
  endDate?: Date;
}
```

- **ميزات البانر**:
  - إضافة شرائح جديدة
  - تعديل الشرائح الموجودة
  - ترتيب الشرائح (Drag & Drop)
  - جدولة العرض
  - معاينة مباشرة
  
##### ب. إدارة النصوص
- **الصفحة الرئيسية**:
  - العنوان الرئيسي
  - النص التعريفي
  - نصوص الأقسام
  
- **صفحات الخدمات**:
  - عناوين الأقسام
  - النصوص التوضيحية
  
- **النماذج والرسائل**:
  - رسائل التأكيد
  - رسائل الأخطاء
  - نصوص الأزرار

##### ج. إدارة الترجمات
- واجهة لإدارة النصوص بالعربية والإنجليزية
- استيراد/تصدير ملفات الترجمة
- معاينة التغييرات

##### د. إدارة الإعدادات العامة
```typescript
interface GeneralSettings {
  siteName: string;
  siteNameAr: string;
  logo: File;
  favicon: File;
  primaryColor: string;
  secondaryColor: string;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  socialMedia: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
  bankDetails: {
    bankName: string;
    accountNumber: string;
    accountName: string;
    iban?: string;
    swift?: string;
  };
}
```

#### 6. إدارة الرسائل (Messages Management)
**الوقت المقدر: 3 أيام**

##### أ. صندوق الوارد
- **عرض الرسائل**:
  - اسم المرسل
  - موضوع الرسالة
  - تاريخ الإرسال
  - الحالة (جديدة، مقروءة، مغلقة)
  
- **تصنيف الرسائل**:
  - استفسارات عامة
  - مشاكل فنية
  - شكاوى
  - اقتراحات

##### ب. الرد على الرسائل
- محرر نصوص Rich Text Editor
- إرسال الرد بالبريد الإلكتروني
- إرسال نسخة SMS (اختياري)
- حفظ الردود كمسودة

##### ج. قوالب الردود
- إنشاء قوالب للردود المتكررة
- إدراج القوالب بسرعة
- تخصيص القوالب

#### 7. التقارير والإحصائيات (Reports & Analytics)
**الوقت المقدر: 5 أيام**

##### أ. تقارير المبيعات
- **تقرير يومي**:
  - عدد الحجوزات
  - الإيرادات
  - متوسط قيمة الطلب
  
- **تقرير شهري**:
  - إجمالي الحجوزات
  - إجمالي الإيرادات
  - معدل النمو
  
- **تقرير سنوي**:
  - مقارنة الأشهر
  - الاتجاهات
  - التوقعات

##### ب. تحليل الخدمات
- أكثر الخدمات طلباً
- الخدمات الأقل طلباً
- معدل التحويل لكل خدمة
- متوسط السعر

##### ج. تحليل المستخدمين
- عدد المستخدمين الجدد
- معدل الاحتفاظ بالمستخدمين
- المستخدمين الأكثر نشاطاً

##### د. تصدير التقارير
- PDF
- Excel
- CSV
- إرسال بالبريد الإلكتروني

#### 8. الإعدادات (Settings)
**الوقت المقدر: 3 أيام**

##### أ. إدارة المستخدمين الإداريين
```typescript
interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'super-admin' | 'admin' | 'manager' | 'support';
  permissions: Permission[];
  isActive: boolean;
  createdAt: Date;
}

type Permission = 
  | 'manage-services'
  | 'manage-orders'
  | 'manage-users'
  | 'manage-content'
  | 'manage-messages'
  | 'view-reports'
  | 'manage-settings';
```

##### ب. إعدادات الإشعارات
- إشعارات الطلبات الجديدة
- إشعارات الرسائل الجديدة
- إشعارات الدفع
- طرق الإشعار (Email, SMS, Browser)

##### ج. سجل التدقيق (Audit Log)
- تسجيل جميع الإجراءات
- من قام بالإجراء
- متى تم الإجراء
- ما هو الإجراء
- البحث في السجلات

---

## ⚙️ المرحلة الثالثة: Backend API (NestJS + TypeScript)

### الجدول الزمني: 6-8 أسابيع

### البنية الأساسية

```
backend/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── common/              # Shared utilities
│   │   ├── decorators/
│   │   ├── filters/
│   │   ├── guards/
│   │   ├── interceptors/
│   │   ├── pipes/
│   │   └── utils/
│   ├── config/              # Configuration
│   │   ├── database.config.ts
│   │   ├── jwt.config.ts
│   │   ├── mail.config.ts
│   │   └── storage.config.ts
│   ├── modules/
│   │   ├── auth/           # Authentication & Authorization
│   │   ├── users/          # Users Management
│   │   ├── services/       # Services Management
│   │   ├── orders/         # Orders Management
│   │   ├── payments/       # Payments Processing
│   │   ├── uploads/        # File Upload
│   │   ├── notifications/  # Email & SMS
│   │   ├── content/        # Content Management
│   │   ├── messages/       # Messages
│   │   └── reports/        # Reports & Analytics
│   └── database/
│       ├── migrations/
│       └── seeds/
├── test/
├── .env
└── package.json
```

### الوحدات النمطية (Modules)

#### 1. Authentication & Authorization Module
**الوقت المقدر: 5 أيام**

```typescript
// auth/auth.module.ts
@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
})
export class AuthModule {}

// auth/dto/register.dto.ts
export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsPhoneNumber('SD')
  phone: string;
}

// auth/dto/login.dto.ts
export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;
}
```

**Endpoints**:
- `POST /auth/register` - تسجيل مستخدم جديد
- `POST /auth/login` - تسجيل الدخول
- `POST /auth/logout` - تسجيل الخروج
- `POST /auth/refresh` - تحديث Token
- `POST /auth/forgot-password` - نسيت كلمة المرور
- `POST /auth/reset-password` - إعادة تعيين كلمة المرور
- `POST /auth/verify-email` - تأكيد البريد الإلكتروني

**الأمان**:
- Password hashing مع bcrypt
- JWT tokens
- Refresh tokens
- Rate limiting على endpoints الحساسة

#### 2. Users Module
**الوقت المقدر: 4 أيام**

```typescript
// users/entities/user.entity.ts
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  email: string;

  @Column()
  password: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column()
  phone: string;

  @Column()
  nationality: string;

  @Column({ nullable: true })
  dateOfBirth: Date;

  @Column({ nullable: true })
  passportNumber: string;

  @Column({ nullable: true })
  passportExpiry: Date;

  @Column({ nullable: true })
  profileImage: string;

  @Column({ nullable: true })
  passportImage: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isEmailVerified: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Order, order => order.user)
  orders: Order[];
}
```

**Endpoints**:
- `GET /users` - قائمة المستخدمين (Admin)
- `GET /users/:id` - تفاصيل المستخدم
- `PATCH /users/:id` - تحديث المستخدم
- `DELETE /users/:id` - حذف المستخدم (Soft delete)
- `GET /users/profile` - ملف المستخدم الحالي
- `PATCH /users/profile` - تحديث الملف الشخصي
- `POST /users/upload/profile-image` - رفع صورة شخصية
- `POST /users/upload/passport` - رفع صورة جواز السفر

#### 3. Services Module
**الوقت المقدر: 6 أيام**

```typescript
// services/entities/service.entity.ts
@Entity('services')
export class Service {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  type: 'tourist-visa' | 'umrah-visa' | 'umrah-package';

  @Column()
  country: string;

  @Column()
  title: string;

  @Column()
  titleAr: string;

  @Column('decimal')
  price: number;

  @Column()
  currency: string;

  @Column()
  duration: string;

  @Column()
  validity: string;

  @Column()
  processingTime: string;

  @Column()
  image: string;

  @Column('text')
  description: string;

  @Column('text')
  descriptionAr: string;

  @Column('simple-array')
  features: string[];

  @Column('simple-array')
  featuresAr: string[];

  @Column('simple-array')
  requirements: string[];

  @Column('simple-array')
  requirementsAr: string[];

  @Column('jsonb', { nullable: true })
  packageIncludes: {
    flight: boolean;
    hotel: boolean;
    transport: boolean;
    visa: boolean;
  };

  @Column('jsonb', { nullable: true })
  hotelDetails: any;

  @Column('jsonb', { nullable: true })
  flightDetails: any;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

**Endpoints**:
- `GET /services` - قائمة الخدمات (مع فلترة)
- `GET /services/:id` - تفاصيل الخدمة
- `POST /services` - إضافة خدمة (Admin)
- `PATCH /services/:id` - تحديث خدمة (Admin)
- `DELETE /services/:id` - حذف خدمة (Admin)
- `GET /services/tourist-visas` - تأشيرات سياحية فقط
- `GET /services/umrah` - خدمات العمرة فقط
- `POST /services/upload-image` - رفع صورة الخدمة

#### 4. Orders Module
**الوقت المقدر: 7 أيام**

```typescript
// orders/entities/order.entity.ts
@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, user => user.orders)
  user: User;

  @ManyToOne(() => Service)
  service: Service;

  @Column()
  status: 'pending' | 'payment-review' | 'processing' | 'approved' | 'rejected' | 'completed';

  @Column('jsonb')
  contactDetails: {
    email: string;
    phone: string;
    emergencyContact: string;
    emergencyPhone: string;
  };

  @Column('jsonb')
  travelers: Array<{
    firstName: string;
    lastName: string;
    passportNumber: string;
    passportExpiry: Date;
    dateOfBirth: Date;
    nationality: string;
  }>;

  @Column('jsonb')
  documents: {
    passports: string[];
    photos: string[];
    vaccination: string;
    mahram?: string;
  };

  @Column('jsonb')
  payment: {
    method: string;
    amount: number;
    currency: string;
    receipt: string;
    status: 'pending' | 'verified' | 'rejected';
    verifiedAt?: Date;
    verifiedBy?: string;
  };

  @Column('jsonb', { nullable: true })
  approvedDocuments: {
    visa?: string;
    flight?: string;
    hotel?: string;
  };

  @Column('jsonb', { default: [] })
  history: Array<{
    status: string;
    comment: string;
    createdBy: string;
    createdAt: Date;
  }>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

**Endpoints**:
- `GET /orders` - قائمة الطلبات
- `GET /orders/:id` - تفاصيل الطلب
- `POST /orders` - إنشاء طلب جديد
- `PATCH /orders/:id/status` - تحديث حالة الطلب (Admin)
- `PATCH /orders/:id/payment` - تحديث حالة الدفع (Admin)
- `POST /orders/:id/documents` - رفع المستندات المعتمدة (Admin)
- `GET /orders/user/:userId` - طلبات مستخدم محدد
- `GET /orders/statistics` - إحصائيات الطلبات (Admin)

#### 5. Payments Module
**الوقت المقدر: 4 أيام**

```typescript
// payments/payments.service.ts
@Injectable()
export class PaymentsService {
  async verifyPayment(orderId: string, adminId: string): Promise<Order> {
    // التحقق من الدفع
    // تحديث حالة الطلب
    // إرسال إشعار للعميل
  }

  async rejectPayment(orderId: string, reason: string, adminId: string): Promise<Order> {
    // رفض الدفع
    // تحديث الحالة
    // إرسال إشعار مع السبب
  }

  async processRefund(orderId: string, adminId: string): Promise<void> {
    // معالجة الاسترجاع
  }

  async getPaymentStatistics(startDate: Date, endDate: Date): Promise<any> {
    // إحصائيات الدفع
  }
}
```

**Endpoints**:
- `POST /payments/verify/:orderId` - التحقق من الدفع (Admin)
- `POST /payments/reject/:orderId` - رفض الدفع (Admin)
- `POST /payments/refund/:orderId` - استرجاع مبلغ (Admin)
- `GET /payments/statistics` - إحصائيات الدفع (Admin)

#### 6. Uploads Module
**الوقت المقدر: 4 أيام**

```typescript
// uploads/uploads.service.ts
@Injectable()
export class UploadsService {
  constructor(private s3Service: S3Service) {}

  async uploadFile(
    file: Express.Multer.File,
    folder: string,
  ): Promise<{ url: string; key: string }> {
    // التحقق من نوع الملف
    // التحقق من حجم الملف
    // ضغط الصورة (إذا كانت صورة)
    // رفع إلى S3
    // إرجاع الرابط
  }

  async deleteFile(key: string): Promise<void> {
    // حذف من S3
  }

  async getSignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
    // إنشاء رابط موقت
  }
}
```

**الميزات**:
- رفع إلى AWS S3 أو مشابه
- التحقق من نوع الملف
- ضغط الصور تلقائياً
- إنشاء روابط موقتة
- حذف الملفات

#### 7. Notifications Module
**الوقت المقدر: 5 أيام**

```typescript
// notifications/notifications.service.ts
@Injectable()
export class NotificationsService {
  constructor(
    private mailService: MailService,
    private smsService: SmsService,
  ) {}

  async sendOrderConfirmation(order: Order): Promise<void> {
    // إرسال بريد إلكتروني
    // إرسال SMS (اختياري)
  }

  async sendPaymentVerified(order: Order): Promise<void> {
    // إشعار بالموافقة على الدفع
  }

  async sendPaymentRejected(order: Order, reason: string): Promise<void> {
    // إشعار برفض الدفع
  }

  async sendOrderApproved(order: Order): Promise<void> {
    // إشعار بالموافقة على الطلب
  }

  async sendDocumentsReady(order: Order): Promise<void> {
    // إشعار بجاهزية المستندات
  }
}
```

**قنوات الإشعار**:
- Email (NodeMailer + SendGrid/AWS SES)
- SMS (Twilio أو مشابه)
- Push Notifications (للتطبيق)

#### 8. Content Module
**الوقت المقدر: 4 أيام**

```typescript
// content/entities/banner.entity.ts
@Entity('banners')
export class Banner {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column()
  subtitle: string;

  @Column()
  image: string;

  @Column()
  ctaText: string;

  @Column()
  ctaLink: string;

  @Column()
  gradient: string;

  @Column()
  order: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  startDate: Date;

  @Column({ nullable: true })
  endDate: Date;
}

// content/entities/setting.entity.ts
@Entity('settings')
export class Setting {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  key: string;

  @Column('text')
  value: string;

  @Column({ nullable: true })
  description: string;
}
```

**Endpoints**:
- `GET /content/banners` - قائمة البانرات
- `POST /content/banners` - إضافة بانر (Admin)
- `PATCH /content/banners/:id` - تحديث بانر (Admin)
- `DELETE /content/banners/:id` - حذف بانر (Admin)
- `GET /content/settings` - الإعدادات العامة
- `PATCH /content/settings` - تحديث الإعدادات (Admin)

#### 9. Messages Module
**الوقت المقدر: 3 أيام**

```typescript
// messages/entities/message.entity.ts
@Entity('messages')
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  email: string;

  @Column({ nullable: true })
  phone: string;

  @Column('text')
  message: string;

  @Column({ default: 'new' })
  status: 'new' | 'read' | 'replied' | 'closed';

  @Column({ nullable: true })
  category: string;

  @Column('text', { nullable: true })
  reply: string;

  @Column({ nullable: true })
  repliedBy: string;

  @Column({ nullable: true })
  repliedAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
```

**Endpoints**:
- `GET /messages` - قائمة الرسائل (Admin)
- `GET /messages/:id` - تفاصيل الرسالة (Admin)
- `POST /messages` - إرسال رسالة
- `POST /messages/:id/reply` - الرد على رسالة (Admin)
- `PATCH /messages/:id/status` - تحديث حالة الرسالة (Admin)

#### 10. Reports Module
**الوقت المقدر: 5 أيام**

```typescript
// reports/reports.service.ts
@Injectable()
export class ReportsService {
  async getSalesReport(startDate: Date, endDate: Date): Promise<SalesReport> {
    // تقرير المبيعات
  }

  async getServicesReport(): Promise<ServicesReport> {
    // تقرير الخدمات
  }

  async getUsersReport(): Promise<UsersReport> {
    // تقرير المستخدمين
  }

  async exportToPDF(report: any): Promise<Buffer> {
    // تصدير PDF
  }

  async exportToExcel(report: any): Promise<Buffer> {
    // تصدير Excel
  }
}
```

**Endpoints**:
- `GET /reports/sales` - تقرير المبيعات
- `GET /reports/services` - تقرير الخدمات
- `GET /reports/users` - تقرير المستخدمين
- `GET /reports/export/pdf` - تصدير PDF
- `GET /reports/export/excel` - تصدير Excel

### الأمان والحماية

#### 1. Authentication & Authorization
```typescript
// common/guards/jwt-auth.guard.ts
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  // حماية الـ endpoints
}

// common/guards/roles.guard.ts
@Injectable()
export class RolesGuard implements CanActivate {
  // التحقق من الأدوار
}

// استخدام:
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'super-admin')
@Get('admin/users')
async getUsers() {}
```

#### 2. Data Validation
```typescript
// common/pipes/validation.pipe.ts
@Injectable()
export class ValidationPipe implements PipeTransform {
  // التحقق من صحة البيانات
}

// استخدام:
@Post('register')
async register(@Body(ValidationPipe) dto: RegisterDto) {}
```

#### 3. Rate Limiting
```typescript
// main.ts
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
  }),
);
```

#### 4. CORS Configuration
```typescript
// main.ts
app.enableCors({
  origin: [
    'https://rehla.travel',
    'https://admin.rehla.travel',
    'http://localhost:3000',
  ],
  credentials: true,
});
```

#### 5. Helmet.js
```typescript
// main.ts
app.use(helmet());
```

### قاعدة البيانات

#### Schema Design

```sql
-- Users Table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  nationality VARCHAR(100),
  date_of_birth DATE,
  passport_number VARCHAR(50),
  passport_expiry DATE,
  profile_image TEXT,
  passport_image TEXT,
  is_active BOOLEAN DEFAULT true,
  is_email_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Services Table
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type VARCHAR(50) NOT NULL,
  country VARCHAR(100) NOT NULL,
  title VARCHAR(255) NOT NULL,
  title_ar VARCHAR(255) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'USD',
  duration VARCHAR(50),
  validity VARCHAR(50),
  processing_time VARCHAR(50),
  image TEXT,
  description TEXT,
  description_ar TEXT,
  features TEXT[],
  features_ar TEXT[],
  requirements TEXT[],
  requirements_ar TEXT[],
  package_includes JSONB,
  hotel_details JSONB,
  flight_details JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders Table
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  service_id UUID REFERENCES services(id),
  status VARCHAR(50) NOT NULL,
  contact_details JSONB NOT NULL,
  travelers JSONB NOT NULL,
  documents JSONB NOT NULL,
  payment JSONB NOT NULL,
  approved_documents JSONB,
  history JSONB DEFAULT '[]',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Messages Table
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  message TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'new',
  category VARCHAR(50),
  reply TEXT,
  replied_by VARCHAR(255),
  replied_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Banners Table
CREATE TABLE banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  subtitle VARCHAR(255),
  image TEXT NOT NULL,
  cta_text VARCHAR(100),
  cta_link VARCHAR(255),
  gradient VARCHAR(100),
  "order" INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  start_date TIMESTAMP,
  end_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Settings Table
CREATE TABLE settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(100) UNIQUE NOT NULL,
  value TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin Users Table
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  permissions TEXT[],
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audit Log Table
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES admin_users(id),
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id UUID,
  old_data JSONB,
  new_data JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_services_type ON services(type);
CREATE INDEX idx_services_country ON services(country);
CREATE INDEX idx_messages_status ON messages(status);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
```

---

## 📱 المرحلة الرابعة: تطبيق الهاتف (Mobile App)

### الجدول الزمني: 8-10 أسابيع

### الخيارات التقنية:

#### الخيار 1: React Native
**المميزات**:
- نفس اللغة (TypeScript/JavaScript)
- مشاركة الكود مع الويب
- مجتمع كبير
- أداء جيد

#### الخيار 2: Flutter
**المميزات**:
- أداء ممتاز
- UI جميل
- مجتمع متزايد
- تطوير أسرع

### الميزات المطلوبة:

#### 1. الواجهات
- نفس تصميم الويب
- تكيف مع شاشات الهواتف
- تجربة مستخدم محسّنة للمس

#### 2. الوظائف
- جميع ميزات تطبيق الويب
- إشعارات Push
- التقاط الصور من الكاميرا
- المشاركة الاجتماعية
- الوضع غير المتصل (Offline Mode)

#### 3. الأمان
- التخزين الآمن
- Biometric Authentication
- SSL Pinning

---

## 🚀 خطة النشر والتشغيل

### البيئات:

#### 1. Development
- للتطوير والاختبار المحلي

#### 2. Staging
- للاختبار قبل الإنتاج
- نسخة مطابقة للإنتاج

#### 3. Production
- البيئة النهائية للمستخدمين

### خدمات الاستضافة المقترحة:

#### 1. Frontend (Web + Admin Dashboard)
- **Vercel** (موصى به)
- **Netlify**
- **AWS S3 + CloudFront**

#### 2. Backend API
- **AWS EC2** مع Docker
- **Google Cloud Platform**
- **DigitalOcean** (خيار اقتصادي)
- **Heroku** (سهل للبداية)

#### 3. Database
- **AWS RDS** (PostgreSQL)
- **Google Cloud SQL**
- **Supabase** (خيار سريع)

#### 4. File Storage
- **AWS S3**
- **Google Cloud Storage**
- **Cloudinary** (للصور)

#### 5. CDN
- **CloudFlare**
- **AWS CloudFront**

### CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Run tests
        run: npm test

  deploy-frontend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Vercel
        run: vercel --prod

  deploy-backend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to AWS
        run: |
          docker build -t rehla-api .
          docker push rehla-api
          # Deploy to ECS/EC2
```

---

## 📊 التكلفة المقدرة

### تطوير:

| المرحلة | الوقت | التكلفة (تقديرية) |
|---------|-------|-------------------|
| Frontend Web | مكتمل | - |
| Admin Dashboard | 3-4 أسابيع | $3,000 - $5,000 |
| Backend API | 6-8 أسابيع | $8,000 - $12,000 |
| Mobile App | 8-10 أسابيع | $10,000 - $15,000 |
| **الإجمالي** | **17-22 أسبوع** | **$21,000 - $32,000** |

### التشغيل الشهري:

| الخدمة | التكلفة الشهرية |
|--------|------------------|
| استضافة Frontend | $0 - $20 |
| استضافة Backend | $50 - $200 |
| قاعدة البيانات | $30 - $100 |
| التخزين السحابي | $10 - $50 |
| CDN | $20 - $100 |
| Email Service | $10 - $50 |
| SMS Service | حسب الاستخدام |
| **الإجمالي** | **$120 - $520** |

---

## 📈 مؤشرات الأداء الرئيسية (KPIs)

### للمنصة:
- عدد المستخدمين المسجلين
- عدد الحجوزات الشهرية
- معدل التحويل
- متوسط قيمة الطلب
- معدل رضا العملاء
- وقت معالجة الطلب

### التقنية:
- وقت تحميل الصفحة (<3 ثوان)
- وقت استجابة API (<200ms)
- معدل توفر النظام (>99.9%)
- معدل نجاح الطلبات (>95%)

---

## 🎯 الخلاصة

تم بناء **المرحلة الأولى** (Frontend Web Application) بنجاح بتصميم احترافي وحديث يوفر تجربة مستخدم ممتازة.

**الخطوات القادمة**:
1. ✅ **مكتمل**: Frontend Web Application
2. ⏳ **التالي**: Admin Dashboard (3-4 أسابيع)
3. ⏳ **بعدها**: Backend API (6-8 أسابيع)
4. ⏳ **أخيراً**: Mobile App (8-10 أسابيع)

المشروع مصمم بأفضل الممارسات العالمية ليكون:
- 🔒 **آمن**: حماية متقدمة للبيانات
- ⚡ **سريع**: أداء ممتاز
- 📱 **متجاوب**: يعمل على جميع الأجهزة
- 🌐 **قابل للتوسع**: جاهز للنمو
- 🛠️ **سهل الصيانة**: كود نظيف ومنظم

**جاهزون للانطلاق! 🚀**
