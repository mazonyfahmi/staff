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


const loginSchema = z.object({
    email: z.string().email('بريد إلكتروني غير صالح'),
    password: z.string().min(1, 'كلمة المرور مطلوبة'),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
    const navigate = useNavigate();
    const setAuth = useAuthStore((state) => state.setAuth);
    const [loading, setLoading] = useState(false);

    const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = async (data: LoginForm) => {
        setLoading(true);
        try {
            const { user, token } = await authApi.login(data);
            setAuth(user, token);
            toast.success('تم تسجيل الدخول بنجاح');
            navigate('/');
        } catch (error: any) {
            toast.error(error.message || 'خطأ في البريد الإلكتروني أو كلمة المرور');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 bg-slate-50">
            <div className="w-full max-w-md space-y-8 bg-white p-8 rounded-2xl shadow-sm border">
                <div className="text-center">
                    <div className="flex justify-center mb-6">
                        <img src="/logo.svg" alt="Rehla Logo" className="w-15 h-15 object-contain" />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900">تسجيل الدخول</h1>
                    <p className="text-slate-500 mt-2">أهلاً بك في منصة رحلة</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">البريد الإلكتروني</label>
                        <Input {...register('email')} type="email" placeholder="email@example.com" className="h-11" />
                        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">كلمة المرور</label>
                        <Input {...register('password')} type="password" placeholder="********" className="h-11" />
                        {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
                    </div>

                    <Button type="submit" className="w-full h-11 text-base bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
                        {loading ? 'جاري التحميل...' : 'تسجيل الدخول'}
                    </Button>
                </form>

                <p className="text-center text-sm text-slate-500">
                    ليس لديك حساب؟{' '}
                    <a href="/register" className="text-emerald-600 hover:underline font-medium">
                        سجل الآن
                    </a>
                </p>
            </div>
        </div>
    );
}
