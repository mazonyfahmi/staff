import { ArrowRight, CheckCircle, Clock, FileText, Star, Plane, Hotel, Car, AlertCircle, Loader2 } from 'lucide-react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { servicesApi } from '@/api/services.api';
import type { Service } from '@/types';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { sanitizeUrl } from '@/lib/utils';

export function ServiceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchService = async () => {
      try {
        const data = await servicesApi.getById(id);
        if (data) {
          data.iconUrl = sanitizeUrl(data.iconUrl);
        }
        setService(data);
      } catch (error) {
        console.error('Failed to fetch service', error);
      } finally {
        setLoading(false);
      }
    };
    fetchService();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold mb-4">الخدمة غير موجودة</h2>
        <Button onClick={() => navigate('/')}>العودة للرئيسية</Button>
      </div>
    );
  }

  // Casting to any for mock properties that might stick to the old structure
  // In a real scenario we'd respect the Service interface strictly
  const s = service as any;
  const iconUrl = sanitizeUrl(service.iconUrl);

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-600 hover:text-emerald-600 mb-6 transition-colors"
        >
          <ArrowRight className="w-5 h-5" />
          <span>العودة</span>
        </button>

        {/* Hero Section */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-100 mb-8">
          <div className="relative h-96">
            <img
              src={iconUrl || '/placeholder-service.jpg'}
              alt={service.nameAr}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
            <div className="absolute bottom-0 right-0 left-0 p-8">
              <div className="flex items-start justify-between">
                <div>
                  <div className="inline-block bg-emerald-500 text-white px-3 py-1 rounded-full text-sm font-bold mb-3">
                    {service.country}
                  </div>
                  <h1 className="text-4xl font-bold text-white mb-2">{service.nameAr}</h1>
                  <p className="text-xl text-white/90">{service.descriptionAr}</p>
                </div>
                <div className="text-left bg-white rounded-2xl p-4 shadow-2xl">
                  <div className="text-3xl font-bold text-emerald-600">{service.price} ريال</div>
                  <div className="text-sm text-slate-600">لكل شخص</div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100">
                <Clock className="w-8 h-8 text-emerald-600 mb-3" />
                <div className="text-sm text-slate-600 mb-1">وقت المعالجة</div>
                <div className="text-xl font-bold text-slate-800">{s.processingTime || 'N/A'}</div>
              </div>
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <FileText className="w-8 h-8 text-blue-600 mb-3" />
                <div className="text-sm text-slate-600 mb-1">المدة</div>
                <div className="text-xl font-bold text-slate-800">{s.duration || 'N/A'}</div>
              </div>
              <div className="bg-violet-50 rounded-2xl p-6 border border-violet-100">
                <Star className="w-8 h-8 text-violet-600 mb-3" />
                <div className="text-sm text-slate-600 mb-1">نوع الدخول</div>
                <div className="text-xl font-bold text-slate-800">{s.validity || 'N/A'}</div>
              </div>
            </div>

            {/* Package Includes */}
            {service.type === 'umrah-package' && s.packageIncludes && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-800 mb-4">الباقة تشمل:</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {s.packageIncludes.visa && (
                    <div className="bg-slate-50 rounded-xl p-4 flex flex-col items-center text-center border border-slate-200">
                      <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-3">
                        <FileText className="w-6 h-6 text-emerald-600" />
                      </div>
                      <span className="font-medium text-slate-800">تأشيرة العمرة</span>
                    </div>
                  )}
                  {s.packageIncludes.flight && (
                    <div className="bg-slate-50 rounded-xl p-4 flex flex-col items-center text-center border border-slate-200">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                        <Plane className="w-6 h-6 text-blue-600" />
                      </div>
                      <span className="font-medium text-slate-800">طيران ذهاب وعودة</span>
                    </div>
                  )}
                  {s.packageIncludes.hotel && (
                    <div className="bg-slate-50 rounded-xl p-4 flex flex-col items-center text-center border border-slate-200">
                      <div className="w-12 h-12 bg-violet-100 rounded-full flex items-center justify-center mb-3">
                        <Hotel className="w-6 h-6 text-violet-600" />
                      </div>
                      <span className="font-medium text-slate-800">إقامة فندقية</span>
                    </div>
                  )}
                  {s.packageIncludes.transport && (
                    <div className="bg-slate-50 rounded-xl p-4 flex flex-col items-center text-center border border-slate-200">
                      <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mb-3">
                        <Car className="w-6 h-6 text-amber-600" />
                      </div>
                      <span className="font-medium text-slate-800">نقل من وإلى المطار</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Features */}
            {service.featuresAr && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-800 mb-4">المميزات:</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {service.featuresAr.map((feature: string, index: number) => (
                    <div key={index} className="flex items-center gap-3 bg-slate-50 rounded-xl p-4 border border-slate-200">
                      <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                      <span className="text-slate-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Requirements */}
            {service.requirementsAr && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-800 mb-4">المستندات المطلوبة:</h2>
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
                  <div className="flex items-start gap-3 mb-4">
                    <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-amber-800">يرجى تجهيز المستندات التالية قبل بدء عملية الحجز:</p>
                  </div>
                  <ul className="space-y-2">
                    {service.requirementsAr.map((req: string, index: number) => (
                      <li key={index} className="flex items-start gap-3">
                        <div className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-amber-600 text-sm font-bold">{index + 1}</span>
                        </div>
                        <span className="text-slate-700">{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* CTA */}
            <div className="flex gap-4">
              <Link
                to={`/booking/${service.id}`}
                className="flex-1 flex items-center justify-center bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-4 rounded-2xl font-bold text-lg hover:shadow-2xl hover:shadow-emerald-500/50 transition-all duration-300 hover:scale-105"
              >
                احجز الآن - {service.price} ريال
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
