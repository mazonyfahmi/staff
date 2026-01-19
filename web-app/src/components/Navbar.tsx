import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { authApi } from '@/api/auth.api';
import { Button } from '@/components/ui/button';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, token, clearAuth } = useAuthStore();

  const navItems = [
    { id: 'home', path: '/', label: 'الرئيسية', icon: '/icons/home.527753.svg' },
    { id: 'tourist-visas', path: '/tourist-visas', label: 'تأشيرات الزيارة', icon: '/icons/passport.528449.svg' },
    { id: 'umrah', path: '/umrah-services', label: 'العمرة', icon: '/icons/moon-stars.528414.svg' },
    // Only show orders if authenticated
    ...(user && token ? [{ id: 'orders', path: '/orders', label: 'طلباتي', icon: '/icons/box.527627.svg' }] : []),
  ];

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (e) {
      // Ignore errors on logout
    }
    clearAuth();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-200/50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 cursor-pointer">
            <img src="/logo.svg" alt="Rehla" className="w-10 h-10 object-contain" />
            <div className="flex flex-col">
              <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                رحلة
              </span>
              <span className="text-[10px] text-slate-500 -mt-1">Rehla Travel</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300
                    ${isActive
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-emerald-600'
                    }
                  `}
                >
                  <img
                    src={item.icon}
                    alt={item.label}
                    className={`w-5 h-5 ${isActive ? 'invert brightness-0' : ''}`}
                  />
                  <span className="font-medium text-sm">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* User Menu / Login */}
          <div className="hidden md:flex items-center gap-4">
            {user && token ? (
              <div className="flex items-center gap-4">
                <Link to="/profile" className="flex items-center gap-2 text-slate-700 hover:text-emerald-600 font-medium">
                  <img src="/icons/user.527961.svg" alt="Profile" className="w-5 h-5" />
                  {user?.firstName}
                </Link>
                <Button variant="ghost" size="sm" onClick={handleLogout} className="text-red-500 hover:text-red-600 hover:bg-red-50">
                  <img src="/icons/logout.527786.svg" alt="Logout" className="w-4 h-4 ml-2" />
                  خروج
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost" className="text-slate-700 hover:text-emerald-600 flex items-center gap-2">
                    <img src="/icons/login.527783.svg" alt="Login" className="w-5 h-5" />
                    تسجيل الدخول
                  </Button>
                </Link>
                <Link to="/register">
                  <Button className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2">
                    <img src="/icons/user-plus.527957.svg" alt="Register" className="w-5 h-5 invert brightness-0" />
                    إنشاء حساب
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            {mobileMenuOpen ? (
              <img src="/icons/close-circle.527651.svg" alt="Close" className="w-6 h-6" />
            ) : (
              <img src="/icons/hamburger-menu.527725.svg" alt="Menu" className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 py-4 space-y-2 animate-in slide-in-from-top duration-300">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.id}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300
                    ${isActive
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-emerald-600'
                    }
                  `}
                >
                  <img
                    src={item.icon}
                    alt={item.label}
                    className={`w-5 h-5 ${isActive ? 'invert brightness-0' : ''}`}
                  />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
            <div className="pt-2 border-t border-slate-100 mt-2">
              {user && token ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-slate-100 rounded-xl"
                  >
                    <img src="/icons/user.527961.svg" alt="Profile" className="w-5 h-5" />
                    <span className="font-medium">الملف الشخصي</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl"
                  >
                    <img src="/icons/logout.527786.svg" alt="Logout" className="w-5 h-5" />
                    <span className="font-medium">تسجيل الخروج</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-slate-100 rounded-xl"
                  >
                    <img src="/icons/login.527783.svg" alt="Login" className="w-5 h-5" />
                    <span className="font-medium">تسجيل الدخول</span>
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center gap-3 px-4 py-3 text-emerald-600 hover:bg-emerald-50 rounded-xl font-medium"
                  >
                    <img src="/icons/user-plus.527957.svg" alt="Register" className="w-5 h-5" />
                    <span className="font-medium">إنشاء حساب جديد</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
