import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plane, Star, Shield, Clock, CheckCircle2, Globe } from 'lucide-react';
import type { Service, Banner } from '../types';
import { Link, useNavigate } from 'react-router-dom';
import { bannersApi } from '@/api/banners.api';

export function HomePage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [bannersLoading, setBannersLoading] = useState(true);

  // Fallback banners in case API is empty or fails initially (optional, or just show loading)
  // For now, we'll start empty and load from API.

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const data = await bannersApi.getAll();
        // If API returns active banners, use them
        // We might want to filter or sort if not done by backend
        setBanners(data);
      } catch (error) {
        console.error('Failed to fetch banners', error);
      } finally {
        setBannersLoading(false);
      }
    };
    fetchBanners();
  }, []);

  const [featuredServices, setFeaturedServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const services = await import('../api/services.api').then(m => m.servicesApi.getAll());
        // Filter active services and pick first 3
        setFeaturedServices(services.filter(s => s.isActive).slice(0, 3));
      } catch (error) {
        console.error('Failed to fetch services', error);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  const features = [
    {
      icon: Shield,
      title: 'آمن وموثوق',
      description: 'حماية كاملة لبياناتك الشخصية',
      color: 'emerald',
    },
    {
      icon: Clock,
      title: 'معالجة سريعة',
      description: 'احصل على تأشيرتك في أسرع وقت',
      color: 'blue',
    },
    {
      icon: CheckCircle2,
      title: 'دعم مستمر',
      description: 'فريق دعم متاح على مدار الساعة',
      color: 'violet',
    },
    {
      icon: Globe,
      title: 'وجهات متعددة',
      description: 'تأشيرات لجميع دول الخليج',
      color: 'amber',
    },
  ];

  useEffect(() => {
    // Only run timer if there are multiple banners
    if (banners.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % banners.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);

  return (
    <div className="min-h-screen">
      {/* Animated Banner */}
      <div className="relative w-full h-[500px] overflow-hidden">
        {bannersLoading ? (
          <div className="flex items-center justify-center h-full bg-slate-100">
            <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full"></div>
          </div>
        ) : banners.length === 0 ? (
          <div className="flex items-center justify-center h-full bg-slate-100 text-slate-500">
            No banners available
          </div>
        ) : (
          banners.map((banner, index) => (
            <div
              key={banner.id}
              className={`absolute inset-0 transition-all duration-1000 ease-in-out ${index === currentSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
                }`}
            >
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${banner.imageUrl})` }}
              />
              {/* Fallback gradient or dynamic if API provides color */}
              <div className={`absolute inset-0 bg-gradient-to-r from-emerald-900/40 to-black/40`} />
              <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
                <div className="max-w-2xl text-white">
                  <h1 className="text-5xl md:text-6xl font-bold mb-4 animate-in slide-in-from-right duration-700">
                    {banner.titleAr || banner.title}
                  </h1>
                  <p className="text-xl md:text-2xl mb-8 text-white/90 animate-in slide-in-from-right duration-700 delay-100">
                    {banner.descriptionAr || banner.description || ''}
                  </p>
                  {banner.linkUrl && (
                    <Link
                      to={banner.linkUrl}
                      className="bg-white text-emerald-600 px-8 py-4 rounded-xl font-bold text-lg hover:bg-emerald-50 transition-all duration-300 shadow-2xl hover:shadow-emerald-500/50 hover:scale-105 animate-in slide-in-from-right duration-700 delay-200 inline-block"
                    >
                      تفاصيل أكثر
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))
        )}

        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-md p-3 rounded-full hover:bg-white/30 transition-all duration-300 text-white"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-md p-3 rounded-full hover:bg-white/30 transition-all duration-300 text-white"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Dots Indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`h-2 rounded-full transition-all duration-300 ${index === currentSlide ? 'bg-white w-8' : 'bg-white/50 w-2'
                }`}
            />
          ))}
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-slate-100"
              >
                <div className={`w-14 h-14 bg-${feature.color}-100 rounded-xl flex items-center justify-center mb-4`}>
                  <Icon className={`w-7 h-7 text-${feature.color}-600`} />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">{feature.title}</h3>
                <p className="text-slate-600">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Featured Services */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-slate-800">الخدمات المميزة</h2>
          <Link
            to="/umrah-services"
            className="text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-2 hover:gap-3 transition-all duration-300"
          >
            عرض الكل
            <ChevronLeft className="w-5 h-5" />
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto"></div>
            <p className="mt-4 text-slate-600">جاري تحميل الخدمات...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredServices.map((service) => (
              <div
                key={service.id}
                className="bg-white rounded-2xl overflow-hidden shadow-lg border border-slate-100 group"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={service.iconUrl || '/placeholder-service.jpg'}
                    alt={service.nameAr}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold text-emerald-600">
                    {service.country}
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-800 mb-2">{service.nameAr}</h3>
                  <p className="text-slate-600 text-sm mb-4">{service.descriptionAr}</p>

                  <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
                    <div>
                      <span className="text-3xl font-bold text-emerald-600">{service.price} ريال</span>
                      <span className="text-slate-600 text-sm mr-1">/ شخص</span>
                    </div>
                    <Link
                      to={`/booking/${service.id}`}
                      className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-6 py-2 rounded-xl font-medium hover:shadow-lg hover:shadow-emerald-500/50 transition-all duration-300 hover:scale-105"
                    >
                      احجز الآن
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-3xl p-12 text-center shadow-2xl">
          <h2 className="text-4xl font-bold text-white mb-4">جاهز لبدء رحلتك؟</h2>
          <p className="text-xl text-white/90 mb-8">احجز تأشيرتك الآن واستمتع برحلة آمنة ومريحة</p>
          <div className="flex items-center justify-center gap-4">
            <Link
              to="/umrah-services"
              className="bg-white text-emerald-600 px-8 py-4 rounded-xl font-bold text-lg hover:bg-emerald-50 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              استكشف خدمات العمرة
            </Link>
            <Link
              to="/tourist-visas"
              className="bg-emerald-700 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-emerald-800 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              تأشيرات سياحية
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
