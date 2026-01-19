import { Search, Star, Plane, Hotel, Car, FileText, Package } from 'lucide-react';
import { useState, useEffect } from 'react';
import type { Service } from '@/types';
import { Link } from 'react-router-dom';
import { servicesApi } from '@/api/services.api';
import { sanitizeUrl } from '@/lib/utils';

export function UmrahServices() {
  const [activeTab, setActiveTab] = useState<'visa' | 'package'>('visa');
  const [searchQuery, setSearchQuery] = useState('');
  const [umrahVisas, setUmrahVisas] = useState<Service[]>([]);
  const [umrahPackages, setUmrahPackages] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [visas, packages] = await Promise.all([
          servicesApi.getByType('UMRAH_VISA'),
          servicesApi.getByType('UMRAH_PACKAGE')
        ]);
        setUmrahVisas(visas.map(v => ({ ...v, iconUrl: sanitizeUrl(v.iconUrl) })));
        setUmrahPackages(packages.map(p => ({ ...p, iconUrl: sanitizeUrl(p.iconUrl) })));
      } catch (error) {
        console.error('Failed to fetch umrah services', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const currentServices = activeTab === 'visa' ? umrahVisas : umrahPackages;
  const filteredServices = currentServices.filter(service =>
    service.nameAr.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-3">خدمات العمرة</h1>
          <p className="text-xl text-slate-600">أدِّ مناسك العمرة بسهولة وراحة تامة</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-lg p-2 mb-8 border border-slate-100 flex gap-2">
          <button
            onClick={() => setActiveTab('visa')}
            className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl transition-all duration-300 ${activeTab === 'visa'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30'
              : 'text-slate-700 hover:bg-slate-50'
              }`}
          >
            <FileText className="w-5 h-5" />
            <span className="font-medium">تأشيرة عمرة فقط</span>
          </button>
          <button
            onClick={() => setActiveTab('package')}
            className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl transition-all duration-300 ${activeTab === 'package'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30'
              : 'text-slate-700 hover:bg-slate-50'
              }`}
          >
            <Package className="w-5 h-5" />
            <span className="font-medium">باقات العمرة الشاملة</span>
          </button>
        </div>

        {/* Search */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-slate-100">
          <div className="relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن خدمة..."
              className="w-full pr-12 pl-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              dir="rtl"
            />
          </div>
        </div>

        {/* Services Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto"></div>
            <p className="mt-4 text-slate-600">جاري تحميل الخدمات...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => {
              const iconUrl = sanitizeUrl(service.iconUrl);
              return (
                <div
                  key={service.id}
                  className="bg-white rounded-2xl overflow-hidden shadow-lg border border-slate-100 group"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={iconUrl || '/placeholder-service.jpg'}
                      alt={service.nameAr}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute top-4 right-4 bg-emerald-500 text-white px-4 py-2 rounded-full font-bold shadow-lg">
                      {service.price} ريال
                    </div>
                    {service.serviceType === 'UMRAH_PACKAGE' && (
                      <div className="absolute top-4 left-4 bg-amber-500 text-white px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1">
                        <Star className="w-4 h-4 fill-white" />
                        باقة شاملة
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-800 mb-3">{service.nameAr}</h3>
                    <p className="text-slate-600 text-sm mb-4">{service.descriptionAr}</p>

                    {/* Simplified features display for now */}

                    <div className="space-y-2 mb-4 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600">المدة:</span>
                        <span className="font-medium text-slate-800">{(service as any).duration}</span>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-4 flex gap-2">
                      <Link
                        to={`/services/${service.id}`}
                        className="flex-1 flex items-center justify-center border-2 border-emerald-500 text-emerald-600 px-4 py-2 rounded-xl font-medium hover:bg-emerald-50 transition-all duration-300"
                      >
                        التفاصيل
                      </Link>
                      <Link
                        to={`/booking/${service.id}`}
                        className="flex-1 flex items-center justify-center bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2 rounded-xl font-medium hover:shadow-lg hover:shadow-emerald-500/50 transition-all duration-300"
                      >
                        احجز الآن
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        )}

        {/* No Results */}
        {filteredServices.length === 0 && (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-12 h-12 text-slate-400" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">لم يتم العثور على نتائج</h3>
            <p className="text-slate-600">جرب البحث بكلمات مختلفة</p>
          </div>
        )}
      </div>
    </div>
  );
}
