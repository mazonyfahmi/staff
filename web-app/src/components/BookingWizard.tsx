import { useState, useEffect } from 'react';
import { Check, ChevronRight, User, Users, Upload as UploadIcon, CreditCard, CheckCircle, Loader2 } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { servicesApi } from '@/api/services.api';
import { ordersApi } from '@/api/orders.api';
import type { Service } from '@/types';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

type Step = 1 | 2 | 3 | 4 | 5;

export function BookingWizard() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!serviceId) return;
    servicesApi.getById(serviceId)
      .then(setService)
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [serviceId]);

  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [contactData, setContactData] = useState({
    email: user?.email || '',
    phone: '', // User type might not have phone yet, adjust if needed
    emergencyContact: '',
    emergencyPhone: '',
  });

  // Effect to update email if user loads late or changes
  useEffect(() => {
    if (user?.email) {
      setContactData(prev => ({ ...prev, email: user.email }));
    }
  }, [user?.email]);

  const [travelers, setTravelers] = useState([
    {
      firstName: typeof user?.name === 'string' ? user.name.split(' ')[0] : '', // Simple split, adjust as needed
      lastName: typeof user?.name === 'string' ? user.name.split(' ').slice(1).join(' ') : '',
      passportNumber: '',
      passportExpiry: '',
      dateOfBirth: '',
      nationality: 'Sudan',
    },
  ]);
  const [documents, setDocuments] = useState({
    passports: [] as string[],
    photos: [] as string[],
    vaccination: '',
    mahram: '',
  });
  const [paymentData, setPaymentData] = useState({
    method: 'bank-transfer',
    receipt: '',
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-bold">الخدمة غير موجودة</h2>
        <Button onClick={() => navigate('/umrah-services')}>عرض الخدمات</Button>
      </div>
    );
  }

  const steps = [
    { number: 1, title: 'معلومات التواصل', icon: User },
    { number: 2, title: 'بيانات المسافرين', icon: Users },
    { number: 3, title: 'رفع المستندات', icon: UploadIcon },
    { number: 4, title: 'الدفع', icon: CreditCard },
    { number: 5, title: 'تأكيد الطلب', icon: CheckCircle },
  ];

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep((currentStep + 1) as Step);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as Step);
    }
  };

  const handleFileUpload = (field: string) => {
    // Simulate file upload
    const mockFileUrl = `uploaded-${field}-${Date.now()}.pdf`;

    if (field === 'vaccination' || field === 'mahram') {
      setDocuments({ ...documents, [field]: mockFileUrl });
    } else if (field === 'passport') {
      setDocuments({ ...documents, passports: [...documents.passports, mockFileUrl] });
    } else if (field === 'photo') {
      setDocuments({ ...documents, photos: [...documents.photos, mockFileUrl] });
    } else if (field === 'receipt') {
      setPaymentData({ ...paymentData, receipt: mockFileUrl });
    }
    toast.success('تم رفع الملف بنجاح');
  };

  const addTraveler = () => {
    setTravelers([
      ...travelers,
      {
        firstName: '',
        lastName: '',
        passportNumber: '',
        passportExpiry: '',
        dateOfBirth: '',
        nationality: 'Sudan',
      },
    ]);
  };

  const updateTraveler = (index: number, field: string, value: string) => {
    const updated = [...travelers];
    updated[index] = { ...updated[index], [field]: value };
    setTravelers(updated);
  };

  const handleComplete = async () => {
    if (!service) return;
    try {
      const order = await ordersApi.create({
        serviceId: service.id,
        totalAmount: service.price * travelers.length,
        currency: 'USD'
      });
      // Here we would ideally also send travelers data and documents
      // via ordersApi.addItem or similar, if the backend supports it.
      // For now, we assume the basic order creation is enough for the prototype.

      toast.success('تم إنشاء الطلب بنجاح');
      navigate('/orders');
    } catch (error) {
      console.error('Failed to create order', error);
      toast.error('فشل في إنشاء الطلب');
    }
  };

  const onCancel = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen py-8 bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Steps Indicator */}
        <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border border-slate-100">
          <div className="flex items-center justify-between mb-8 overflow-x-auto pb-4 md:pb-0">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.number;
              const isCompleted = currentStep > step.number;

              return (
                <div key={step.number} className="flex items-center flex-1 min-w-[100px]">
                  <div className="flex flex-col items-center flex-1">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-all duration-300 ${isCompleted
                        ? 'bg-emerald-500 text-white'
                        : isActive
                          ? 'bg-emerald-500 text-white ring-4 ring-emerald-100'
                          : 'bg-slate-200 text-slate-500'
                        }`}
                    >
                      {isCompleted ? <Check className="w-6 h-6" /> : <Icon className="w-6 h-6" />}
                    </div>
                    <span
                      className={`text-sm text-center ${isActive ? 'text-emerald-600 font-bold' : 'text-slate-600'
                        }`}
                    >
                      {step.title}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`h-1 flex-1 mx-2 rounded-full transition-all duration-300 hidden md:block ${currentStep > step.number ? 'bg-emerald-500' : 'bg-slate-200'
                        }`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Service Summary */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-100">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-1">{service.nameAr}</h3>
                <p className="text-slate-600">{service.country} • {(service as any).duration}</p>
              </div>
              <div className="text-left">
                <div className="text-2xl font-bold text-emerald-600">{service.price} ريال</div>
                <div className="text-sm text-slate-600">× {travelers.length} مسافر</div>
              </div>
            </div>
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-3xl shadow-lg p-8 border border-slate-100">
          {/* Step 1: Contact Details */}
          {currentStep === 1 && (
            <div>
              <h2 className="text-2xl font-bold text-slate-800 mb-6">معلومات التواصل</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    البريد الإلكتروني *
                  </label>
                  <input
                    type="email"
                    value={contactData.email}
                    onChange={(e) => setContactData({ ...contactData, email: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    dir="rtl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    رقم الهاتف *
                  </label>
                  <input
                    type="tel"
                    value={contactData.phone}
                    onChange={(e) => setContactData({ ...contactData, phone: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    dir="rtl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    جهة اتصال طارئة
                  </label>
                  <input
                    type="text"
                    value={contactData.emergencyContact}
                    onChange={(e) => setContactData({ ...contactData, emergencyContact: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    dir="rtl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    رقم هاتف الطوارئ
                  </label>
                  <input
                    type="tel"
                    value={contactData.emergencyPhone}
                    onChange={(e) => setContactData({ ...contactData, emergencyPhone: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    dir="rtl"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Traveler Information */}
          {currentStep === 2 && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-800">بيانات المسافرين</h2>
                <button
                  onClick={addTraveler}
                  className="bg-emerald-500 text-white px-4 py-2 rounded-xl hover:bg-emerald-600 transition-colors"
                >
                  + إضافة مسافر
                </button>
              </div>
              <div className="space-y-6">
                {travelers.map((traveler, index) => (
                  <div key={index} className="border border-slate-200 rounded-2xl p-6">
                    <h3 className="font-bold text-slate-800 mb-4">المسافر {index + 1}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          الاسم الأول *
                        </label>
                        <input
                          type="text"
                          value={traveler.firstName}
                          onChange={(e) => updateTraveler(index, 'firstName', e.target.value)}
                          className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          dir="rtl"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          اسم العائلة *
                        </label>
                        <input
                          type="text"
                          value={traveler.lastName}
                          onChange={(e) => updateTraveler(index, 'lastName', e.target.value)}
                          className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          dir="rtl"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          رقم جواز السفر *
                        </label>
                        <input
                          type="text"
                          value={traveler.passportNumber}
                          onChange={(e) => updateTraveler(index, 'passportNumber', e.target.value)}
                          className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          dir="rtl"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          تاريخ انتهاء الجواز *
                        </label>
                        <input
                          type="date"
                          value={traveler.passportExpiry}
                          onChange={(e) => updateTraveler(index, 'passportExpiry', e.target.value)}
                          className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          تاريخ الميلاد *
                        </label>
                        <input
                          type="date"
                          value={traveler.dateOfBirth}
                          onChange={(e) => updateTraveler(index, 'dateOfBirth', e.target.value)}
                          className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          الجنسية *
                        </label>
                        <input
                          type="text"
                          value={traveler.nationality}
                          onChange={(e) => updateTraveler(index, 'nationality', e.target.value)}
                          className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          dir="rtl"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Upload Documents */}
          {currentStep === 3 && (
            <div>
              <h2 className="text-2xl font-bold text-slate-800 mb-6">رفع المستندات</h2>
              <div className="space-y-4">
                <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center hover:border-emerald-500 transition-colors">
                  <UploadIcon className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="font-bold text-slate-800 mb-2">جوازات السفر</h3>
                  <p className="text-sm text-slate-600 mb-4">ارفع صور جوازات السفر لجميع المسافرين</p>
                  <button
                    onClick={() => handleFileUpload('passport')}
                    className="bg-emerald-500 text-white px-6 py-2 rounded-xl hover:bg-emerald-600 transition-colors"
                  >
                    اختر الملفات
                  </button>
                  {documents.passports.length > 0 && (
                    <p className="text-emerald-600 mt-2">تم رفع {documents.passports.length} ملف</p>
                  )}
                </div>

                <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center hover:border-emerald-500 transition-colors">
                  <UploadIcon className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="font-bold text-slate-800 mb-2">الصور الشخصية</h3>
                  <p className="text-sm text-slate-600 mb-4">ارفع الصور الشخصية لجميع المسافرين</p>
                  <button
                    onClick={() => handleFileUpload('photo')}
                    className="bg-emerald-500 text-white px-6 py-2 rounded-xl hover:bg-emerald-600 transition-colors"
                  >
                    اختر الملفات
                  </button>
                  {documents.photos.length > 0 && (
                    <p className="text-emerald-600 mt-2">تم رفع {documents.photos.length} ملف</p>
                  )}
                </div>

                <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center hover:border-emerald-500 transition-colors">
                  <UploadIcon className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="font-bold text-slate-800 mb-2">شهادة التطعيم</h3>
                  <p className="text-sm text-slate-600 mb-4">ارفع شهادات التطعيم المطلوبة</p>
                  <button
                    onClick={() => handleFileUpload('vaccination')}
                    className="bg-emerald-500 text-white px-6 py-2 rounded-xl hover:bg-emerald-600 transition-colors"
                  >
                    اختر الملف
                  </button>
                  {documents.vaccination && (
                    <p className="text-emerald-600 mt-2">✓ تم الرفع</p>
                  )}
                </div>

                {(service.type === 'umrah-visa' || service.type === 'umrah-package') && (
                  <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center hover:border-emerald-500 transition-colors">
                    <UploadIcon className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                    <h3 className="font-bold text-slate-800 mb-2">مستندات المحرم (للنساء)</h3>
                    <p className="text-sm text-slate-600 mb-4">ارفع مستندات المحرم إن وجد</p>
                    <button
                      onClick={() => handleFileUpload('mahram')}
                      className="bg-emerald-500 text-white px-6 py-2 rounded-xl hover:bg-emerald-600 transition-colors"
                    >
                      اختر الملف
                    </button>
                    {documents.mahram && (
                      <p className="text-emerald-600 mt-2">✓ تم الرفع</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Payment */}
          {currentStep === 4 && (
            <div>
              <h2 className="text-2xl font-bold text-slate-800 mb-6">الدفع</h2>

              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 mb-6">
                <h3 className="font-bold text-slate-800 mb-4">معلومات الحساب البنكي:</h3>
                <div className="space-y-2 text-slate-700">
                  <div className="flex items-center justify-between">
                    <span>اسم البنك:</span>
                    <span className="font-bold">بنك الخرطوم</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>رقم الحساب:</span>
                    <span className="font-bold">SD1234567890</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>اسم الحساب:</span>
                    <span className="font-bold">Rehla Travel Services</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-emerald-300 pt-2 mt-2">
                    <span className="text-lg">المبلغ الإجمالي:</span>
                    <span className="text-2xl font-bold text-emerald-600">
                      {service.price * travelers.length} ريال
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center hover:border-emerald-500 transition-colors">
                <UploadIcon className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h3 className="font-bold text-slate-800 mb-2">رفع إيصال الدفع</h3>
                <p className="text-sm text-slate-600 mb-4">
                  بعد إتمام التحويل البنكي، يرجى رفع صورة الإيصال هنا
                </p>
                <button
                  onClick={() => handleFileUpload('receipt')}
                  className="bg-emerald-500 text-white px-6 py-2 rounded-xl hover:bg-emerald-600 transition-colors"
                >
                  اختر الملف
                </button>
                {paymentData.receipt && (
                  <p className="text-emerald-600 mt-2">✓ تم رفع الإيصال</p>
                )}
              </div>
            </div>
          )}

          {/* Step 5: Confirmation */}
          {currentStep === 5 && (
            <div className="text-center py-8">
              <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-emerald-600" />
              </div>
              <h2 className="text-3xl font-bold text-slate-800 mb-4">تم إرسال طلبك بنجاح!</h2>
              <p className="text-xl text-slate-600 mb-8">
                سيتم مراجعة طلبك والتواصل معك قريباً
              </p>

              <div className="bg-slate-50 rounded-2xl p-6 max-w-md mx-auto text-right mb-8">
                <h3 className="font-bold text-slate-800 mb-4">ملخص الطلب:</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">الخدمة:</span>
                    <span className="font-medium">{service.nameAr}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">عدد المسافرين:</span>
                    <span className="font-medium">{travelers.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">المبلغ الإجمالي:</span>
                    <span className="font-bold text-emerald-600">{service.price * travelers.length} ريال</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleComplete}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:shadow-2xl hover:shadow-emerald-500/50 transition-all duration-300"
              >
                متابعة طلبي
              </button>
            </div>
          )}

          {/* Navigation Buttons */}
          {currentStep < 5 && (
            <div className="flex gap-4 mt-8 pt-8 border-t border-slate-200">
              {currentStep > 1 && (
                <button
                  onClick={handleBack}
                  className="flex-1 border-2 border-slate-300 text-slate-700 px-6 py-3 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                >
                  السابق
                </button>
              )}
              {currentStep === 1 && (
                <button
                  onClick={onCancel}
                  className="flex-1 border-2 border-slate-300 text-slate-700 px-6 py-3 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                >
                  إلغاء
                </button>
              )}
              <button
                onClick={handleNext}
                className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg hover:shadow-emerald-500/50 transition-all duration-300 flex items-center justify-center gap-2"
              >
                التالي
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
