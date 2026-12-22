import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { settingsService } from '../services/settingsService';

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    storeName: 'Sisters Choice Laddus',
    tagline: 'Pure. Natural. Made with love.',
    tamilTagline: 'தூய்மை. இயற்கை. அன்போடு தயாரிக்கப்பட்டது.',
    logoUrl: '',
    logo: { url: '' },
    deliveryCharges: 50,
    freeShippingThreshold: 500,
    phone: '8220864972',
    email: 'sisterschoice2026@gmail.com',
    whatsappNumber: '918220864972',
    address: {
      street: '107 abdulkalam street avaniyapuram',
      city: 'Madurai',
      state: 'Tamil Nadu',
      pincode: '625003',
    },
    socialLinks: {
      instagram: 'https://www.instagram.com/sisters_choice2026?lqvp=MWh0c2Nzb3lwYWZ5NQ==',
    },
    announcementBar: {
      text: '🌾 Handcrafted Fresh Millet Laddus | Free Shipping Above ₹499!',
      isActive: true,
    },
  });
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await settingsService.getSettings();
      if (res.settings) {
        setSettings(res.settings);
      }
    } catch (err) {
      console.error('Failed to load global store settings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
    const handleFocus = () => fetchSettings();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [fetchSettings]);

  const value = {
    settings,
    address: settings.address || {},
    socialLinks: settings.socialLinks || {},
    phone: settings.phone || '',
    email: settings.email || '',
    storeName: settings.storeName || 'Sisters Choice Laddus',
    tagline: settings.tagline || 'Pure. Natural. Made with love.',
    tamilTagline: settings.tamilTagline || 'தூய்மை. இயற்கை. அன்போடு தயாரிக்கப்பட்டது.',
    logoUrl: settings.logoUrl || settings.logo?.url || '',
    loading,
    refreshSettings: fetchSettings,
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => useContext(SettingsContext);
