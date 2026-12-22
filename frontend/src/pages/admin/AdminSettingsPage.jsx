import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Settings, Save, Truck, MessageCircle, AlertCircle, Building2, ArrowRight, Mail, Send, MapPin, Instagram } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useSettings } from '../../context/SettingsContext';
import toast from 'react-hot-toast';

export default function AdminSettingsPage() {
  const { refreshSettings } = useSettings();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);

  const [settings, setSettings] = useState({
    storeName: 'Sisters Choice Laddus',
    tagline: 'Pure. Natural. Made with love.',
    tamilTagline: 'தூய்மை. இயற்கை. அன்போடு தயாரிக்கப்பட்டது.',
    email: 'sisterschoice2026@gmail.com',
    adminEmail: 'sisterschoice2026@gmail.com',
    mailConfig: {
      smtpHost: '',
      smtpPort: 587,
      smtpUser: '',
      smtpPass: '',
      fromName: 'Sisters Choice Laddus',
      fromEmail: 'sisterschoice2026@gmail.com',
    },
    hasSmtpPass: false,
    phone: '8220864972',
    whatsappNumber: '918220864972',
    deliveryCharges: 50,
    freeShippingThreshold: 500,
    codAvailable: true,
    announcementBar: {
      text: '🌾 Handcrafted Fresh Millet Laddus | Free Shipping Above ₹499!',
      isActive: true,
    },
    address: {
      street: '107 abdulkalam street avaniyapuram',
      city: 'Madurai',
      state: 'Tamil Nadu',
      pincode: '625003',
    },
    socialLinks: {
      instagram: 'https://www.instagram.com/sisters_choice2026?lqvp=MWh0c2Nzb3lwYWZ5NQ==',
    },
  });

  useEffect(() => {
    adminService
      .getAdminSettings()
      .then((res) => {
        if (res.settings) {
          setSettings((prev) => ({
            ...prev,
            ...res.settings,
            adminEmail: res.settings.adminEmail || '',
            address: {
              ...prev.address,
              ...(res.settings.address || {}),
            },
            socialLinks: {
              ...prev.socialLinks,
              ...(res.settings.socialLinks || {}),
            },
            mailConfig: {
              ...prev.mailConfig,
              ...(res.settings.mailConfig || {}),
              smtpPass: '',
            },
            hasSmtpPass: Boolean(res.settings.hasSmtpPass),
          }));
        }
      })
      .catch(() => {
        toast.error('Failed to load store settings');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminService.updateSettings(settings);
      if (res.settings) {
        setSettings((prev) => ({
          ...prev,
          ...res.settings,
          mailConfig: {
            ...prev.mailConfig,
            ...(res.settings.mailConfig || {}),
            smtpPass: '',
          },
          hasSmtpPass: Boolean(res.settings.hasSmtpPass),
        }));
      }
      toast.success('Store configurations saved successfully! 🌾');
      refreshSettings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update store settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSendTestEmail = async () => {
    const targetEmail = settings.adminEmail?.trim() || settings.email?.trim();
    if (!targetEmail) {
      toast.error('Please enter an Admin Notification Email first.');
      return;
    }
    setTestingEmail(true);
    try {
      await adminService.updateSettings(settings);
      const res = await adminService.sendTestEmail(targetEmail);
      toast.success(res.message || `Test email sent to ${targetEmail}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send test email');
    } finally {
      setTestingEmail(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <div className="w-10 h-10 border-4 border-millet-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
          Store Operations Settings
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 pt-0.5">
          Configure delivery charge thresholds, WhatsApp contact number, and announcements.
        </p>
      </div>

      {/* Quick Link to Company & Logo Settings */}
      <div className="bg-gradient-to-r from-cream-100 to-turmeric-100/40 p-4 sm:p-5 rounded-2xl border border-turmeric-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-turmeric-500/15 text-turmeric-700 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-stone-900">Looking to change Company Name & Logo?</h3>
            <p className="text-xs text-stone-600">Update company branding, emblem, and logo image on the dedicated company page.</p>
          </div>
        </div>
        <Link
          to="/admin/company"
          className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs transition shadow-xs self-start sm:self-auto"
        >
          <span>Company & Logo Page</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Shipping & Delivery Rules */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
            <Truck className="w-5 h-5 text-millet-700" />
            <h2 className="font-serif font-bold text-lg text-stone-900">Shipping & Delivery Thresholds</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-stone-700 block mb-1">Standard Delivery Fee (₹)</label>
              <input
                type="number"
                value={settings.deliveryCharges}
                onChange={(e) => setSettings({ ...settings, deliveryCharges: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">Free Shipping Order Threshold (₹)</label>
              <input
                type="number"
                value={settings.freeShippingThreshold}
                onChange={(e) => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>
          </div>
        </div>

        {/* WhatsApp & Contact Details */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
            <MessageCircle className="w-5 h-5 text-emerald-600" />
            <h2 className="font-serif font-bold text-lg text-stone-900">Support & WhatsApp Direct Order</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-stone-700 block mb-1">WhatsApp Number (with country code, e.g. 919876543210)</label>
              <input
                type="text"
                value={settings.whatsappNumber}
                onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">Contact Phone</label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-bold text-stone-700 block mb-1">Support Email</label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-bold text-stone-700 flex items-center gap-1.5 mb-1">
                <Instagram className="w-3.5 h-3.5 text-pink-600" />
                Instagram Account (URL or @username)
              </label>
              <input
                type="text"
                placeholder="e.g. https://instagram.com/sisterschoiceladdus or @sisterschoiceladdus"
                value={settings.socialLinks?.instagram || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    socialLinks: { ...settings.socialLinks, instagram: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>
          </div>
        </div>

        {/* Kitchen & Store Address */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
            <MapPin className="w-5 h-5 text-millet-700" />
            <h2 className="font-serif font-bold text-lg text-stone-900">Kitchen & Store Address</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="font-bold text-stone-700 block mb-1">Street Address</label>
              <input
                type="text"
                value={settings.address?.street || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    address: { ...settings.address, street: e.target.value },
                  })
                }
                placeholder="e.g. 14/2, Vasantha Nagar Main Road"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">City</label>
              <input
                type="text"
                value={settings.address?.city || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    address: { ...settings.address, city: e.target.value },
                  })
                }
                placeholder="e.g. Madurai"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">State</label>
              <input
                type="text"
                value={settings.address?.state || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    address: { ...settings.address, state: e.target.value },
                  })
                }
                placeholder="e.g. Tamil Nadu"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">PIN Code</label>
              <input
                type="text"
                value={settings.address?.pincode || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    address: { ...settings.address, pincode: e.target.value },
                  })
                }
                placeholder="e.g. 625003"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>
          </div>
        </div>

        {/* Admin Mail & Customer Enquiry Notifications */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-millet-700" />
              <h2 className="font-serif font-bold text-lg text-stone-900">
                Admin Mail & Customer Enquiry Notifications
              </h2>
            </div>
            <button
              type="button"
              onClick={handleSendTestEmail}
              disabled={testingEmail}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-white font-semibold text-xs transition self-start sm:self-auto"
            >
              <Send className="w-3.5 h-3.5" />
              {testingEmail ? 'Sending...' : 'Save & Send Test Email'}
            </button>
          </div>

          <p className="text-xs text-stone-500">
            Configure a separate email address to receive customer messages from the Contact Us form, and optionally set your SMTP server credentials (if left blank, backend <code>.env</code> SMTP settings are used).
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="font-bold text-stone-700 block mb-1">
                Admin Notification Email (receives customer enquiries)
              </label>
              <input
                type="email"
                placeholder="e.g. orders.sisterschoice@gmail.com"
                value={settings.adminEmail || ''}
                onChange={(e) => setSettings({ ...settings, adminEmail: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">SMTP Host</label>
              <input
                type="text"
                placeholder="e.g. smtp.gmail.com"
                value={settings.mailConfig?.smtpHost || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mailConfig: { ...settings.mailConfig, smtpHost: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">SMTP Port</label>
              <input
                type="number"
                placeholder="587 or 465"
                value={settings.mailConfig?.smtpPort ?? 587}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mailConfig: { ...settings.mailConfig, smtpPort: Number(e.target.value) },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">SMTP Username / Email</label>
              <input
                type="text"
                placeholder="e.g. yourname@gmail.com"
                value={settings.mailConfig?.smtpUser || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mailConfig: { ...settings.mailConfig, smtpUser: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">
                SMTP Password / App Password {settings.hasSmtpPass ? '(Saved — leave blank to keep)' : ''}
              </label>
              <input
                type="password"
                placeholder={settings.hasSmtpPass ? '•••••••• (Saved)' : 'Enter SMTP / App Password'}
                value={settings.mailConfig?.smtpPass || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mailConfig: { ...settings.mailConfig, smtpPass: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">From Name</label>
              <input
                type="text"
                placeholder="Sisters Choice Laddus"
                value={settings.mailConfig?.fromName || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mailConfig: { ...settings.mailConfig, fromName: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">From Email</label>
              <input
                type="email"
                placeholder="e.g. noreply@sisterschoice.com"
                value={settings.mailConfig?.fromEmail || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mailConfig: { ...settings.mailConfig, fromEmail: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>
          </div>
        </div>

        {/* Announcement Bar */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
            <AlertCircle className="w-5 h-5 text-turmeric-600" />
            <h2 className="font-serif font-bold text-lg text-stone-900">Homepage Top Announcement Bar</h2>
          </div>

          <div>
            <label className="font-bold text-stone-700 block mb-1">Banner Announcement Text</label>
            <input
              type="text"
              value={settings.announcementBar?.text || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  announcementBar: { ...settings.announcementBar, text: e.target.value },
                })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-4 rounded-2xl bg-millet-700 hover:bg-millet-800 text-white font-bold text-sm shadow-soft transition flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save All Store Settings'}
        </button>
      </form>
    </div>
  );
}
