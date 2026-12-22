import React, { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Send, MessageCircle, Instagram } from 'lucide-react';
import toast from 'react-hot-toast';
import { settingsService } from '../services/settingsService';
import { useSettings } from '../context/SettingsContext';

export default function ContactPage() {
  const { settings, storeName, loading: settingsLoading, refreshSettings } = useSettings();

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await settingsService.sendContactMessage(formData);
      toast.success(
        res.message || 'Vanakkam! We have received your message. Our team will contact you shortly. 🌾'
      );
      setFormData({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const rawWhatsapp = (settings?.whatsappNumber || '918220864972').replace(/\D/g, '');
  const whatsappNumber = rawWhatsapp.length === 10 ? `91${rawWhatsapp}` : rawWhatsapp;
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Vanakkam ${storeName || 'Sisters Choice'}! I have an enquiry.`
  )}`;
  const displayPhone = settings?.phone || '8220864972';
  const displayEmail = settings?.email || 'sisterschoice2026@gmail.com';
  const addr = settings?.address || {};
  const rawInstagram = (
    settings?.socialLinks?.instagram || 'https://www.instagram.com/sisters_choice2026?lqvp=MWh0c2Nzb3lwYWZ5NQ=='
  ).trim();
  const instagramUrl = rawInstagram
    ? rawInstagram.startsWith('http://') || rawInstagram.startsWith('https://')
      ? rawInstagram
      : `https://instagram.com/${rawInstagram.replace(/^@/, '')}`
    : '';
  const instagramHandle = instagramUrl
    ? `@${instagramUrl
        .split('?')[0]
        .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
        .replace(/\/+$/, '')}`
    : '';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 space-y-12">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="px-4 py-1.5 rounded-full bg-millet-100 text-millet-800 text-xs font-semibold uppercase tracking-wider">
          Reach Out To Us
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900">
          We’d Love to Hear From You
        </h1>
        <p className="text-sm text-stone-600">
          Have an enquiry about bulk wedding orders, corporate gifting, or customized sweet hampers? Reach out to our kitchen in {addr.city || 'Madurai'}.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Contact Info Card */}
        <div className="lg:col-span-5 bg-millet-800 text-white rounded-3xl p-8 sm:p-10 shadow-soft-lg space-y-8 flex flex-col justify-between">
          <div className="space-y-6">
            <h2 className="font-serif font-bold text-2xl text-cream-100">
              Kitchen & Store Address
            </h2>
            <div className="space-y-4 text-sm text-cream-200">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-turmeric-400 shrink-0 mt-0.5" />
                {settingsLoading ? (
                  <span className="text-cream-200/70">Loading address...</span>
                ) : (
                  <span>
                    {storeName || 'Sisters Choice Laddus'}<br />
                    {addr.street || '107 abdulkalam street avaniyapuram'}<br />
                    {addr.city || 'Madurai'}, {addr.state || 'Tamil Nadu'} - {addr.pincode || '625003'}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-turmeric-400 shrink-0" />
                <span>{displayPhone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-turmeric-400 shrink-0" />
                <span>{displayEmail}</span>
              </div>
              {instagramUrl && (
                <div className="flex items-center gap-3">
                  <Instagram className="w-5 h-5 text-turmeric-400 shrink-0" />
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-turmeric-300 underline underline-offset-2 transition"
                  >
                    {instagramHandle || 'Instagram'}
                  </a>
                </div>
              )}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 space-y-3">
            <div>
              <p className="text-xs font-semibold text-turmeric-300">Connect With Us:</p>
              <p className="text-xs text-cream-100">Reach our founding sisters directly on WhatsApp or Instagram.</p>
            </div>
            <div className="flex items-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                title="Chat on WhatsApp"
                className="w-11 h-11 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-md hover:scale-105 transition"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-5 h-5"
                  aria-hidden="true"
                >
                  <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.344-1.766-.656-3.094-1.328-5.109-4.453-5.266-4.656-.156-.203-1.25-1.672-1.25-3.188s.797-2.266 1.078-2.578c.281-.313.609-.391.813-.391.203 0 .406.016.578.016.188 0 .438-.078.688.531.25.609.859 2.109.938 2.266.078.156.125.344.031.547-.094.203-.156.344-.313.531-.156.188-.328.422-.469.563-.156.156-.313.328-.141.641.172.313.781 1.297 1.672 2.094 1.156 1.031 2.125 1.344 2.438 1.5.313.156.484.125.672-.078.188-.203.766-.891.969-1.203.203-.313.406-.266.688-.156.281.109 1.797.844 2.109 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z" />
                </svg>
              </a>
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow on Instagram"
                  title="Follow on Instagram"
                  className="w-11 h-11 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 hover:opacity-90 text-white flex items-center justify-center shadow-md hover:scale-105 transition"
                >
                  <Instagram className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-cream-200 shadow-soft p-8 sm:p-10">
          <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
            <h3 className="font-serif font-bold text-xl text-stone-900 mb-2">Send Us a Message</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold text-stone-700">Your Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter full name"
                  className="w-full px-4 py-2.5 rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="10-digit number"
                  className="w-full px-4 py-2.5 rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-stone-700">Email Address *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="you@domain.com"
                className="w-full px-4 py-2.5 rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-stone-700">Message / Enquiry *</label>
              <textarea
                rows={4}
                required
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="How can we help you? (Bulk order, custom packing, feedback...)"
                className="w-full px-4 py-2.5 rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="px-8 py-3.5 rounded-xl bg-millet-700 hover:bg-millet-800 text-white font-semibold text-xs sm:text-sm transition shadow-soft flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              {sending ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
