import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HomePage } from './components/HomePage';
import { TouristVisas } from './components/TouristVisas';
import { UmrahServices } from './components/UmrahServices';
import { ServiceDetails } from './components/ServiceDetails';
import { BookingWizard } from './components/BookingWizard';
import { OrderTracking } from './components/OrderTracking';
import { ProfilePage } from './components/ProfilePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { Navbar } from './components/Navbar';
import { FloatingContact } from './components/FloatingContact';
import { Toaster } from 'sonner';
import { ProtectedRoute } from './components/ProtectedRoute';
import './lib/i18n'; // Initialize i18n
import { useEffect } from 'react';
import { useAuthStore } from './store/auth.store';
import { authApi } from './api/auth.api';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
});

function AppProviders({ children }: { children: React.ReactNode }) {
  // Check auth on mount
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const setAuth = useAuthStore((state) => state.setAuth);

  useEffect(() => {
    // Optional: Validate token on app load by fetching profile
    const checkAuth = async () => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        try {
          const user = await authApi.getProfile();
          setAuth(user, token);
        } catch (e) {
          // Token invalid
          clearAuth();
        }
      }
    };
    checkAuth();
  }, [setAuth, clearAuth]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}

export default function App() {
  return (
    <AppProviders>
      <BrowserRouter>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50" dir="rtl">
          <Navbar />
          <main className="pb-20">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/tourist-visas" element={<TouristVisas />} />
              <Route path="/umrah-services" element={<UmrahServices />} />
              <Route path="/services/:id" element={<ServiceDetails />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected Routes */}
              <Route
                path="/booking/:serviceId"
                element={
                  <ProtectedRoute>
                    <BookingWizard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders"
                element={
                  <ProtectedRoute>
                    <OrderTracking />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </main>
          <FloatingContact />
          <Toaster position="top-center" richColors />
        </div>
      </BrowserRouter>
    </AppProviders>
  );
}
