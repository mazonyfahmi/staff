import { User, Mail, Phone, Globe, Calendar, FileText, Upload as UploadIcon, Save, Camera } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { toast } from 'sonner';

export function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const setAuth = useAuthStore((state) => state.setAuth); // To update user in store
  const token = useAuthStore((state) => state.token);

  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState<any>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    nationality: 'Sudan',
    dateOfBirth: '',
    passportNumber: '',
    passportExpiry: '',
    profileImage: '',
    passportImage: ''
  });

  // Sync form data with user from store
  useEffect(() => {
    if (user) {
      setFormData({
        ...user,
        firstName: user.name?.split(' ')[0] || '',
        lastName: user.name?.split(' ').slice(1).join(' ') || '',
        email: user.email || '',
        phone: user.phone || '',
        nationality: user.nationality || 'Sudan',
        dateOfBirth: user.dateOfBirth || '',
        passportNumber: user.passportNumber || '',
        passportExpiry: user.passportExpiry || '',
        profileImage: user.profileImage || '',
        passportImage: user.passportImage || '',
      });
    }
  }, [user]);

  const handleSave = () => {
    // In real app: await api.put('/auth/profile', formData)
    // Update local store simulation
    if (user && token) {
      const updatedUser = {
        ...user,
        ...formData,
        name: `${formData.firstName} ${formData.lastName}`.trim()
      };
      setAuth(updatedUser, token);
      toast.success('تم حفظ التغييرات بنجاح!');
      setEditMode(false);
    }
  };

  const handleImageUpload = (type: 'profile' | 'passport') => {
    // Simulate image upload
    const mockImageUrl = `https://images.unsplash.com/photo-1655722725332-9925c96dd627?w=400`;
    if (type === 'profile') {
      setFormData({ ...formData, profileImage: mockImageUrl });
    } else {
      setFormData({ ...formData, passportImage: mockImageUrl });
    }
    toast.success('تم رفع الصورة بنجاح (محاكاة)');
  };

  if (!user) return null; // Should be handled by ProtectedRoute, but safe check

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-3">الملف الشخصي</h1>
          <p className="text-xl text-slate-600">إدارة معلوماتك الشخصية والمستندات</p>
        </div>

        {/* Profile Header */}
        <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border border-slate-100">
          <div className="flex items-center gap-6 mb-6">
            <div className="relative">
              <div className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center overflow-hidden">
                {formData.profileImage ? (
                  <img src={formData.profileImage} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-12 h-12 text-white" />
                )}
              </div>
              {editMode && (
                <button
                  onClick={() => handleImageUpload('profile')}
                  className="absolute bottom-0 right-0 bg-emerald-500 text-white p-2 rounded-full hover:bg-emerald-600 transition-colors shadow-lg"
                >
                  <Camera className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-slate-800 mb-1">
                {formData.firstName && formData.lastName
                  ? `${formData.firstName} ${formData.lastName}`
                  : 'مستخدم جديد'}
              </h2>
              <p className="text-slate-600">{formData.email || 'لم يتم إدخال البريد الإلكتروني'}</p>
            </div>
            <button
              onClick={() => (editMode ? handleSave() : setEditMode(true))}
              className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center gap-2 ${editMode
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-lg hover:shadow-emerald-500/50'
                : 'border-2 border-emerald-500 text-emerald-600 hover:bg-emerald-50'
                }`}
            >
              {editMode ? (
                <>
                  <Save className="w-5 h-5" />
                  حفظ التغييرات
                </>
              ) : (
                'تعديل الملف'
              )}
            </button>
          </div>
        </div>

        {/* Personal Information */}
        <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border border-slate-100">
          <h3 className="text-2xl font-bold text-slate-800 mb-6">المعلومات الشخصية</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-600" />
                الاسم الأول
              </label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                disabled={!editMode}
                className={`w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 ${!editMode ? 'bg-slate-50 cursor-not-allowed' : ''
                  }`}
                dir="rtl"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-600" />
                اسم العائلة
              </label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                disabled={!editMode}
                className={`w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 ${!editMode ? 'bg-slate-50 cursor-not-allowed' : ''
                  }`}
                dir="rtl"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-600" />
                البريد الإلكتروني
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled={!editMode}
                className={`w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 ${!editMode ? 'bg-slate-50 cursor-not-allowed' : ''
                  }`}
                dir="rtl"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-600" />
                رقم الهاتف
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                disabled={!editMode}
                className={`w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 ${!editMode ? 'bg-slate-50 cursor-not-allowed' : ''
                  }`}
                dir="rtl"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-600" />
                الجنسية
              </label>
              <input
                type="text"
                value={formData.nationality}
                onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                disabled={!editMode}
                className={`w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 ${!editMode ? 'bg-slate-50 cursor-not-allowed' : ''
                  }`}
                dir="rtl"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                تاريخ الميلاد
              </label>
              <input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                disabled={!editMode}
                className={`w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 ${!editMode ? 'bg-slate-50 cursor-not-allowed' : ''
                  }`}
              />
            </div>
          </div>
        </div>

        {/* Passport Information */}
        <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border border-slate-100">
          <h3 className="text-2xl font-bold text-slate-800 mb-6">معلومات جواز السفر</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                رقم جواز السفر
              </label>
              <input
                type="text"
                value={formData.passportNumber}
                onChange={(e) => setFormData({ ...formData, passportNumber: e.target.value })}
                disabled={!editMode}
                className={`w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 ${!editMode ? 'bg-slate-50 cursor-not-allowed' : ''
                  }`}
                dir="rtl"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                تاريخ انتهاء الجواز
              </label>
              <input
                type="date"
                value={formData.passportExpiry}
                onChange={(e) => setFormData({ ...formData, passportExpiry: e.target.value })}
                disabled={!editMode}
                className={`w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 ${!editMode ? 'bg-slate-50 cursor-not-allowed' : ''
                  }`}
              />
            </div>
          </div>

          {/* Passport Image Upload */}
          <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center hover:border-emerald-500 transition-colors">
            <UploadIcon className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h4 className="font-bold text-slate-800 mb-2">صورة جواز السفر</h4>
            <p className="text-sm text-slate-600 mb-4">ارفع صورة واضحة لجواز السفر</p>
            {editMode && (
              <button
                onClick={() => handleImageUpload('passport')}
                className="bg-emerald-500 text-white px-6 py-2 rounded-xl hover:bg-emerald-600 transition-colors"
              >
                اختر الملف
              </button>
            )}
            {formData.passportImage && (
              <p className="text-emerald-600 mt-2">✓ تم رفع الصورة</p>
            )}
          </div>
        </div>

        {/* Cancel button in edit mode */}
        {editMode && (
          <div className="flex justify-center">
            <button
              onClick={() => {
                setFormData(user); // Reset to user data
                setEditMode(false);
              }}
              className="border-2 border-slate-300 text-slate-700 px-8 py-3 rounded-xl font-medium hover:bg-slate-50 transition-colors"
            >
              إلغاء التعديل
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
