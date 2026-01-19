import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/store/auth.store';
import { authApi } from '@/api/auth.api';
import { toast } from 'sonner';


const registerSchema = z.object({
    firstName: z.string().min(2, 'الاسم الأول مطلوب'),
    lastName: z.string().min(2, 'الاسم الأخير مطلوب'),
    email: z.string().email('بريد إلكتروني غير صالح'),
    password: z.string().min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل'),
    phone: z.string().min(10, 'رقم الهاتف مطلوب'),
});

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterPage() {
    const navigate = useNavigate();
    const setAuth = useAuthStore((state) => state.setAuth);
    const [loading, setLoading] = useState(false);

    const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
        resolver: zodResolver(registerSchema),
    });

    const onSubmit = async (data: RegisterForm) => {
        setLoading(true);
        try {
            const { user, token } = await authApi.register(data);
            setAuth(user, token);
            toast.success('تم إنشاء الحساب بنجاح');
            navigate('/');
        } catch (error: any) {
            toast.error(error.message || 'فشل إنشاء الحساب');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 bg-slate-50 py-12">
            <div className="w-full max-w-md space-y-8 bg-white p-8 rounded-2xl shadow-sm border">
                <div className="text-center">
                    <div className="flex justify-center mb-6">
                        <img src="/logo.svg" alt="Rehla Logo" className="w-20 h-20 object-contain" />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900">إنشاء حساب جديد</h1>
                    <p className="text-slate-500 mt-2">انضم إلى مجتمع رحلة</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">الاسم الأول</label>
                            <Input {...register('firstName')} placeholder="الأول" className="h-11" />
                            {errors.firstName && <p className="text-sm text-destructive">{errors.firstName.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">الاسم الأخير</label>
                            <Input {...register('lastName')} placeholder="الأخير" className="h-11" />
                            {errors.lastName && <p className="text-sm text-destructive">{errors.lastName.message}</p>}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">البريد الإلكتروني</label>
                        <Input {...register('email')} type="email" placeholder="email@example.com" className="h-11" />
                        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">رقم الهاتف</label>
                        <Input {...register('phone')} placeholder="0912345678" className="h-11" />
                        {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">كلمة المرور</label>
                        <Input {...register('password')} type="password" placeholder="********" className="h-11" />
                        {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
                    </div>

                    <Button type="submit" className="w-full h-11 text-base bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
                        {loading ? 'جاري التحميل...' : 'تسجيل مجاني'}
                    </Button>
                </form>

                <p className="text-center text-sm text-slate-500">
                    لديك حساب بالفعل؟{' '}
                    <a href="/login" className="text-emerald-600 hover:underline font-medium">
                        سجل الدخول
                    </a>
                </p>
            </div>
        </div>
    );
}
