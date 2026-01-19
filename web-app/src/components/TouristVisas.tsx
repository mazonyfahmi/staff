import { Search, Filter, MapPin, Clock, CheckCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import type { Service } from '@/types';
import { Link } from 'react-router-dom';
import { servicesApi } from '@/api/services.api';

export function TouristVisas() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [visas, setVisas] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVisas = async () => {
      try {
        const data = await servicesApi.getByType('TOURIST_VISA');
        setVisas(data);
      } catch (error) {
        console.error('Failed to fetch tourist visas', error);
      } finally {
        setLoading(false);
      }
    };
    fetchVisas();
  }, []);

  const countries = ['all', ...Array.from(new Set(visas.map(v => v.country)))];

  const filteredVisas = visas.filter(visa => {
    const matchesSearch = visa.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      visa.country.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCountry = selectedCountry === 'all' || visa.country === selectedCountry;
    return matchesSearch && matchesCountry;
  });

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-3">تأشيرات الزيارة السياحية</h1>
          <p className="text-xl text-slate-600">استكشف دول الخليج مع تأشيرات سياحية سريعة وآمنة</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-slate-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن وجهة..."
                className="w-full pr-12 pl-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                dir="rtl"
              />
            </div>

            {/* Country Filter */}
            <div className="relative">
              <Filter className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="w-full pr-12 pl-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent appearance-none cursor-pointer"
                dir="rtl"
              >
                <option value="all">جميع الدول</option>
                {countries.filter(c => c !== 'all').map(country => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results Count */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto"></div>
            <p className="mt-4 text-slate-600">جاري تحميل التأشيرات...</p>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <p className="text-slate-600">
                تم العثور على <span className="font-bold text-emerald-600">{filteredVisas.length}</span> تأشيرة
              </p>
            </div>

            {/* Visas Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVisas.map((visa) => (
                <div
                  key={visa.id}
                  className="bg-white rounded-2xl overflow-hidden shadow-lg border border-slate-100 group"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={visa.iconUrl || '/placeholder-service.jpg'}
                      alt={visa.nameAr}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 right-4 left-4">
                      <div className="flex items-center gap-2 text-white mb-2">
                        <MapPin className="w-4 h-4" />
                        <span className="font-bold text-lg">{visa.country}</span>
                      </div>
                    </div>
                    <div className="absolute top-4 right-4 bg-emerald-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                      {visa.price} ريال
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-800 mb-3">{visa.nameAr}</h3>

                    <div className="space-y-2 mb-4">
                      {/* Note: mock data doesn't strictly follow API types yet for some extra fields like duration/validity string vs struct.
                      We'll assume mock data has them or we map them. For now using what's in mock. */}
                      {/* In real API, these might be in 'features' or specific fields. Mock uses loose typing.*/}
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Clock className="w-4 h-4 text-emerald-600" />
                        <span>مدة المعالجة: {(visa as any).processingTime}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <CheckCircle className="w-4 h-4 text-emerald-600" />
                        <span>المدة: {(visa as any).duration}</span>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-4 flex gap-2">
                      <Link
                        to={`/services/${visa.id}`}
                        className="flex-1 flex items-center justify-center border-2 border-emerald-500 text-emerald-600 px-4 py-2 rounded-xl font-medium hover:bg-emerald-50 transition-all duration-300"
                      >
                        التفاصيل
                      </Link>
                      <Link
                        to={`/booking/${visa.id}`}
                        className="flex-1 flex items-center justify-center bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2 rounded-xl font-medium hover:shadow-lg hover:shadow-emerald-500/50 transition-all duration-300"
                      >
                        احجز الآن
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* No Results */}
            {filteredVisas.length === 0 && (
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-12 h-12 text-slate-400" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">لم يتم العثور على نتائج</h3>
                <p className="text-slate-600">جرب البحث بكلمات مختلفة أو غير الفلتر</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
