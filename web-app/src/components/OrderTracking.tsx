import { Package, Clock, CheckCircle, XCircle, AlertCircle, Eye, ChevronDown, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import type { Order } from '@/types';
import { ordersApi } from '@/api/orders.api';
import { Link } from 'react-router-dom';

export function OrderTracking() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await ordersApi.getAll();
        setOrders(data);
      } catch (error) {
        console.error('Failed to fetch orders', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return 'yellow';
      case 'payment-review':
        return 'blue';
      case 'processing':
        return 'purple';
      case 'approved':
        return 'emerald';
      case 'completed':
        return 'green';
      case 'rejected':
        return 'red';
      default:
        return 'slate';
    }
  };

  const getStatusIcon = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return Clock;
      case 'payment-review':
        return AlertCircle;
      case 'processing':
        return Package;
      case 'approved':
      case 'completed':
        return CheckCircle;
      case 'rejected':
        return XCircle;
      default:
        return Package;
    }
  };

  const getStatusText = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return 'قيد الانتظار';
      case 'payment-review':
        return 'مراجعة الدفع';
      case 'processing':
        return 'قيد المعالجة';
      case 'approved':
        return 'تمت الموافقة';
      case 'completed':
        return 'مكتمل';
      case 'rejected':
        return 'مرفوض';
      default:
        return status;
    }
  };

  const getOrderTimeline = (order: Order) => {
    const statuses: Order['status'][] = ['pending', 'payment-review', 'processing', 'approved', 'completed'];
    const currentIndex = statuses.indexOf(order.status);

    return statuses.map((status, index) => ({
      status,
      label: getStatusText(status),
      completed: index <= currentIndex,
      active: index === currentIndex,
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-3">طلباتي</h1>
          <p className="text-xl text-slate-600">تتبع حالة طلباتك ومعاملاتك</p>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-lg p-12 text-center border border-slate-100">
            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Package className="w-12 h-12 text-slate-400" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-3">لا توجد طلبات حتى الآن</h3>
            <p className="text-slate-600 mb-6">ابدأ بحجز خدمة للحصول على تأشيرتك</p>
            <Link to="/" className="inline-block bg-emerald-500 text-white px-6 py-2 rounded-xl">استعراض الخدمات</Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const StatusIcon = getStatusIcon(order.status);
              const statusColor = getStatusColor(order.status);
              const isExpanded = expandedOrder === order.id;
              const timeline = getOrderTimeline(order);

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden"
                >
                  {/* Order Header */}
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-slate-800">{order.serviceNameAr}</h3>
                          <div className={`px-3 py-1 rounded-full bg-${statusColor}-100 text-${statusColor}-700 text-sm font-medium flex items-center gap-2`}>
                            <StatusIcon className="w-4 h-4" />
                            {getStatusText(order.status)}
                          </div>
                        </div>
                        <p className="text-slate-600 text-sm">رقم الطلب: {order.id}</p>
                        <p className="text-slate-600 text-sm">
                          تاريخ الطلب: {new Date(order.createdAt).toLocaleDateString('ar-SA')}
                        </p>
                      </div>
                      <div className="text-left">
                        <div className="text-2xl font-bold text-emerald-600">
                          ${order.totalAmount}
                        </div>
                        <p className="text-sm text-slate-600">{order.currency}</p>
                      </div>
                    </div>

                    {/* Quick Info */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                      <div className="bg-slate-50 rounded-xl p-3">
                        <p className="text-xs text-slate-600 mb-1">عدد المسافرين</p>
                        <p className="font-bold text-slate-800">{order.travelers?.length || 0}</p>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-3">
                        <p className="text-xs text-slate-600 mb-1">طريقة الدفع</p>
                        <p className="font-bold text-slate-800">تحويل بنكي</p>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-3">
                        <p className="text-xs text-slate-600 mb-1">حالة الدفع</p>
                        <p className={`font-bold ${order.paymentStatus === 'verified' ? 'text-emerald-600' :
                          order.paymentStatus === 'rejected' ? 'text-red-600' :
                            'text-yellow-600'
                          }`}>
                          {order.paymentStatus === 'verified' ? 'تم التحقق' :
                            order.paymentStatus === 'rejected' ? 'مرفوض' :
                              'قيد المراجعة'}
                        </p>
                      </div>
                    </div>

                    {/* Toggle Details Button */}
                    <button
                      onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                      className="w-full flex items-center justify-center gap-2 text-emerald-600 hover:text-emerald-700 font-medium py-2 border-t border-slate-100 mt-4 pt-4 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      {isExpanded ? 'إخفاء التفاصيل' : 'عرض التفاصيل'}
                      <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="border-t border-slate-100 bg-slate-50 p-6">
                      {/* Timeline */}
                      <div className="mb-6">
                        <h4 className="font-bold text-slate-800 mb-4">مراحل الطلب:</h4>
                        <div className="relative">
                          {timeline.map((step, index) => (
                            <div key={step.status} className="flex items-start gap-4 mb-6 last:mb-0 relative">
                              {index < timeline.length - 1 && (
                                <div className={`absolute right-4 top-10 w-0.5 h-full ${step.completed ? 'bg-emerald-500' : 'bg-slate-200'
                                  }`} />
                              )}
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center relative z-10 ${step.completed
                                ? 'bg-emerald-500 text-white'
                                : 'bg-slate-200 text-slate-400'
                                }`}>
                                {step.completed ? (
                                  <CheckCircle className="w-5 h-5" />
                                ) : (
                                  <Clock className="w-5 h-5" />
                                )}
                              </div>
                              <div className="flex-1">
                                <p className={`font-medium ${step.active ? 'text-emerald-600' : 'text-slate-700'
                                  }`}>
                                  {step.label}
                                </p>
                                {step.active && (
                                  <p className="text-sm text-slate-600 mt-1">جاري العمل على هذه المرحلة</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Payment Receipt Info */}
                      {order.paymentReceipt && (
                        <div className="bg-white rounded-2xl p-4 border border-slate-200">
                          <h4 className="font-bold text-slate-800 mb-2">إيصال الدفع</h4>
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <CheckCircle className="w-4 h-4 text-emerald-600" />
                            تم رفع إيصال الدفع بنجاح
                          </div>
                        </div>
                      )}

                      {/* Status Messages */}
                      {order.status === 'payment-review' && (
                        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mt-4">
                          <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="font-medium text-blue-800 mb-1">جاري مراجعة الدفع</p>
                              <p className="text-sm text-blue-700">
                                يتم حالياً مراجعة إيصال الدفع الخاص بك. سيتم التواصل معك خلال 24 ساعة.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {order.status === 'approved' && (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 mt-4">
                          <div className="flex items-start gap-3">
                            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="font-medium text-emerald-800 mb-1">تمت الموافقة على طلبك!</p>
                              <p className="text-sm text-emerald-700">
                                تم الموافقة على طلبك ويتم حالياً معالجة التأشيرة. ستتلقى المستندات قريباً.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
