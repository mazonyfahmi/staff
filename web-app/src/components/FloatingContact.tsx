import { MessageCircle, X, Send, Phone, Mail } from 'lucide-react';
import { useState } from 'react';

export function FloatingContact() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (message.trim()) {
      // In real app, this would send the message to admin
      alert('تم إرسال رسالتك بنجاح! سنتواصل معك قريباً');
      setMessage('');
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 left-6 z-50 transition-all duration-300 ${
          isOpen ? 'scale-0' : 'scale-100'
        }`}
      >
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full blur-lg opacity-75 animate-pulse" />
          <div className="relative bg-gradient-to-r from-emerald-500 to-teal-500 text-white p-4 rounded-full shadow-2xl hover:shadow-emerald-500/50 hover:scale-110 transition-all duration-300">
            <MessageCircle className="w-6 h-6" />
          </div>
        </div>
      </button>

      {/* Chat Window */}
      <div
        className={`fixed bottom-6 left-6 z-50 w-96 max-w-[calc(100vw-3rem)] transition-all duration-300 ${
          isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
        }`}
      >
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-bold">تواصل معنا</h3>
                <p className="text-white/80 text-sm">متاحون للرد على استفساراتك</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20 p-1 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Contact Options */}
          <div className="p-4 bg-slate-50 border-b border-slate-200">
            <p className="text-sm text-slate-600 mb-3">طرق التواصل السريع:</p>
            <div className="flex gap-2">
              <a
                href="tel:+249123456789"
                className="flex-1 flex items-center justify-center gap-2 bg-white border border-slate-200 rounded-lg p-2 hover:bg-emerald-50 hover:border-emerald-300 transition-all duration-300"
              >
                <Phone className="w-4 h-4 text-emerald-600" />
                <span className="text-sm font-medium text-slate-700">اتصل</span>
              </a>
              <a
                href="mailto:info@rehla.travel"
                className="flex-1 flex items-center justify-center gap-2 bg-white border border-slate-200 rounded-lg p-2 hover:bg-emerald-50 hover:border-emerald-300 transition-all duration-300"
              >
                <Mail className="w-4 h-4 text-emerald-600" />
                <span className="text-sm font-medium text-slate-700">بريد</span>
              </a>
            </div>
          </div>

          {/* Message Area */}
          <div className="p-4">
            <p className="text-sm text-slate-600 mb-3">أو اترك رسالة وسنتواصل معك:</p>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="اكتب رسالتك هنا..."
              className="w-full h-32 p-3 border border-slate-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              dir="rtl"
            />
          </div>

          {/* Footer */}
          <div className="p-4 bg-slate-50 border-t border-slate-200">
            <button
              onClick={handleSend}
              disabled={!message.trim()}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-3 rounded-lg font-medium hover:shadow-lg hover:shadow-emerald-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              إرسال الرسالة
            </button>
          </div>
        </div>
      </div>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
