import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export default function WhatsAppButton() {
  const { settings, storeName } = useSettings();
  const rawWhatsapp = (settings?.whatsappNumber || '918220864972').replace(/\D/g, '');
  const whatsappNumber = rawWhatsapp.length === 10 ? `91${rawWhatsapp}` : rawWhatsapp;
  const message = encodeURIComponent(
    `Vanakkam ${storeName || 'Sisters Choice Laddus'}! I would like to enquire about your fresh homemade millet laddus.`
  );
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${message}`;

  return (
    <aside aria-label="WhatsApp enquiry" className="fixed bottom-6 right-6 z-40 group">
      {/* Tooltip on hover */}
      <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 hidden sm:block pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <div className="bg-stone-900 text-white text-xs font-medium py-1.5 px-3 rounded-xl shadow-lg whitespace-nowrap">
          Order / Enquire on WhatsApp 🌾
        </div>
      </div>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110 active:scale-95 relative"
      >
        {/* Pulse effect */}
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-30"></span>
        <MessageCircle className="w-7 h-7 fill-white stroke-none relative z-10" />
      </a>
    </aside>
  );
}
