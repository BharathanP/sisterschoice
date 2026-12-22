import React, { useState, useEffect } from 'react';
import {
  Building2,
  Upload,
  Image as ImageIcon,
  CheckCircle,
  RotateCcw,
  Save,
  Sparkles,
  Eye,
  Link as LinkIcon,
  HelpCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { settingsService } from '../../services/settingsService';
import { adminService } from '../../services/adminService';
import { useSettings } from '../../context/SettingsContext';

export default function AdminCompanySettingsPage() {
  const { refreshSettings } = useSettings();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form states
  const [storeName, setStoreName] = useState('Sisters Choice Laddus');
  const [tagline, setTagline] = useState('Pure. Natural. Made with love.');
  const [tamilTagline, setTamilTagline] = useState('தூய்மை. இயற்கை. அன்போடு தயாரிக்கப்பட்டது.');
  const [logoUrl, setLogoUrl] = useState('');

  // Logo file upload & preview
  const [logoFile, setLogoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [inputMode, setInputMode] = useState('upload'); // 'upload' | 'url'

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(false);
      const res = await settingsService.getSettings();
      if (res.settings) {
        setStoreName(res.settings.storeName || 'Sisters Choice Laddus');
        setTagline(res.settings.tagline || 'Pure. Natural. Made with love.');
        setTamilTagline(res.settings.tamilTagline || 'தூய்மை. இயற்கை. அன்போடு தயாரிக்கப்பட்டது.');
        const currentLogo = res.settings.logoUrl || res.settings.logo?.url || '';
        setLogoUrl(currentLogo);
        setPreviewUrl(currentLogo);
      }
    } catch (err) {
      toast.error('Failed to load current company settings');
    } finally {
      setLoading(false);
    }
  };

  // Handle local file selection
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file (PNG, JPG, SVG, WebP)');
        return;
      }
      setLogoFile(file);
      // Create local object URL for instant preview
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    }
  };

  // Handle reset to default handcrafted emblem
  const handleResetToDefaultLogo = () => {
    setLogoFile(null);
    setLogoUrl('');
    setPreviewUrl('');
    toast('Switched to default handcrafted emblem. Click Save to apply.', { icon: '✨' });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!storeName.trim()) {
      toast.error('Please enter a company name');
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('storeName', storeName.trim());
      formData.append('tagline', tagline.trim());
      formData.append('tamilTagline', tamilTagline.trim());

      if (logoFile) {
        // New file chosen
        formData.append('logo', logoFile);
      } else {
        // URL or empty string (reset)
        formData.append('logoUrl', logoUrl.trim());
      }

      await adminService.updateSettings(formData);
      await refreshSettings();
      toast.success('Company name & logo updated successfully! 🌾');
      // Reload fresh data
      loadSettings();
    } catch (err) {
      console.error('Failed to update company settings:', err);
      toast.error(err.response?.data?.message || 'Failed to update company settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex justify-center items-center">
        <div className="w-10 h-10 border-4 border-millet-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="border-b border-stone-200 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-millet-100 text-millet-700 flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
              Company & Logo Settings
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 pt-0.5">
              Change your business name and logo easily. Updates appear immediately across the entire store.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Live Preview Card */}
        <div className="bg-gradient-to-br from-stone-900 via-stone-850 to-stone-900 text-cream-100 p-6 sm:p-7 rounded-3xl shadow-soft border border-stone-800">
          <div className="flex items-center justify-between pb-4 border-b border-stone-800/80 mb-5">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-turmeric-400" />
              <h2 className="font-serif font-bold text-base sm:text-lg text-cream-100">
                Live Store Branding Preview
              </h2>
            </div>
            <span className="text-[11px] uppercase tracking-wider font-semibold text-stone-400 bg-stone-800 px-3 py-1 rounded-full">
              Realtime Preview
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Customer Header Preview (Light Theme) */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-stone-400 block">
                How Customers See It (Website Header):
              </span>
              <div className="bg-cream-50 p-4 rounded-2xl border border-stone-200 flex items-center gap-3 shadow-inner">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={storeName}
                    className="w-12 h-12 rounded-2xl object-contain bg-white p-1 border border-stone-200 shadow-sm"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-2xl bg-millet-700 flex items-center justify-center text-turmeric-300 shadow-sm border border-millet-600/30">
                    <Sparkles className="w-6 h-6" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="font-serif font-bold text-lg text-brown-800 leading-tight truncate">
                    {storeName || 'Your Company Name'}
                  </div>
                  <div className="text-[10px] tracking-wider uppercase text-millet-700 font-bold truncate">
                    {tagline.split('.')[0] || 'Pure • Natural'}
                  </div>
                </div>
              </div>
            </div>

            {/* Admin Header Preview (Dark Theme) */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-stone-400 block">
                How It Appears In Admin Sidebar:
              </span>
              <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800 flex items-center gap-3">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={storeName}
                    className="w-10 h-10 rounded-xl object-contain bg-stone-900 p-1 border border-stone-700 shadow-sm"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-millet-700 flex items-center justify-center text-turmeric-300">
                    <Sparkles className="w-5 h-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="font-serif font-bold text-sm text-cream-100 leading-tight truncate">
                    {storeName || 'Your Company Name'}
                  </div>
                  <div className="text-[9px] text-stone-400 uppercase tracking-widest truncate">
                    Admin Portal
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 1: Company Name & Taglines */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6">
          <div className="border-b border-stone-100 pb-3">
            <h2 className="font-serif font-bold text-lg text-stone-900">
              1. Company Name & Taglines
            </h2>
            <p className="text-xs text-stone-500 pt-0.5">
              Change the name of your brand anytime.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="font-bold text-xs text-stone-800 block mb-1.5">
                Company Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="e.g. Sisters Choice Laddus"
                className="w-full px-4 py-3 text-sm font-semibold rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-millet-600 transition"
                required
              />
              <span className="text-[11px] text-stone-400 mt-1 block">
                This name is displayed on the homepage, navbar, order invoices, and footer.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-xs text-stone-800 block mb-1.5">
                  English Tagline
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="e.g. Pure. Natural. Made with love."
                  className="w-full px-4 py-2.5 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-millet-600 transition"
                />
              </div>

              <div>
                <label className="font-bold text-xs text-stone-800 block mb-1.5">
                  Tamil Tagline / Subtitle
                </label>
                <input
                  type="text"
                  value={tamilTagline}
                  onChange={(e) => setTamilTagline(e.target.value)}
                  placeholder="e.g. தூய்மை. இயற்கை. அன்போடு தயாரிக்கப்பட்டது."
                  className="w-full px-4 py-2.5 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-millet-600 transition"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Logo Customization */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-stone-100 gap-3">
            <div>
              <h2 className="font-serif font-bold text-lg text-stone-900">
                2. Company Logo
              </h2>
              <p className="text-xs text-stone-500 pt-0.5">
                Upload your brand logo file or provide an image link.
              </p>
            </div>

            {/* Input Mode Toggle */}
            <div className="inline-flex rounded-xl bg-stone-100 p-1 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setInputMode('upload')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                  inputMode === 'upload'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                Upload File
              </button>
              <button
                type="button"
                onClick={() => setInputMode('url')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                  inputMode === 'url'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                <LinkIcon className="w-3.5 h-3.5" />
                Image URL
              </button>
            </div>
          </div>

          {inputMode === 'upload' ? (
            /* Upload from Computer */
            <div className="space-y-4">
              <label className="border-2 border-dashed border-stone-200 hover:border-millet-500 rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer bg-stone-50 hover:bg-cream-50/50 transition group">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="w-14 h-14 rounded-2xl bg-white group-hover:bg-millet-100 text-stone-400 group-hover:text-millet-700 flex items-center justify-center mb-3 shadow-xs transition">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="font-bold text-sm text-stone-800">
                  {logoFile ? (
                    <span className="text-millet-700 flex items-center gap-1.5 justify-center">
                      <CheckCircle className="w-4 h-4" /> Selected: {logoFile.name}
                    </span>
                  ) : (
                    'Click to select or drag logo image here'
                  )}
                </div>
                <p className="text-xs text-stone-400 mt-1">
                  Supports PNG, JPG, WebP, SVG (Transparent background recommended)
                </p>
              </label>
            </div>
          ) : (
            /* Enter direct Image URL */
            <div className="space-y-3">
              <label className="font-bold text-xs text-stone-800 block">
                Direct Logo Image URL
              </label>
              <input
                type="text"
                value={logoUrl}
                onChange={(e) => {
                  setLogoUrl(e.target.value);
                  setPreviewUrl(e.target.value);
                  setLogoFile(null);
                }}
                placeholder="https://example.com/logo.png or /images/logo.png"
                className="w-full px-4 py-3 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-millet-600 transition"
              />
              <p className="text-[11px] text-stone-400">
                You can paste a public image URL or a path located in your public images folder.
              </p>
            </div>
          )}

          {/* Fallback Option */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 text-xs">
            <span className="text-stone-500">
              Want to use the default artisanal emblem instead of a custom image?
            </span>
            <button
              type="button"
              onClick={handleResetToDefaultLogo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 font-semibold text-stone-700 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to Default Emblem
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full py-4 rounded-2xl bg-millet-700 hover:bg-millet-800 active:scale-[0.99] text-white font-bold text-sm shadow-soft transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving Company Settings...' : 'Save Company Branding & Logo'}
          </button>
        </div>
      </form>
    </div>
  );
}
