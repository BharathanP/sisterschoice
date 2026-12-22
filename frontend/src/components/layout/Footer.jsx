import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  Phone,
  Mail,
  MapPin,
  Leaf,
  ShieldCheck,
  Truck,
  RotateCcw,
  Send,
  Sparkles,
  Instagram,
} from 'lucide-react';
import toast from 'react-hot-toast';
import BrandLogo from '../common/BrandLogo';
import { useSettings } from '../../context/SettingsContext';

export default function Footer() {
  const { storeName, address, phone, email: storeEmail, socialLinks } = useSettings();
  const rawInstagram = (
    socialLinks?.instagram || 'https://www.instagram.com/sisters_choice2026?lqvp=MWh0c2Nzb3lwYWZ5NQ=='
  ).trim();
  const instagramUrl = rawInstagram
    ? rawInstagram.startsWith('http://') || rawInstagram.startsWith('https://')
      ? rawInstagram
      : `https://instagram.com/${rawInstagram.replace(/^@/, '')}`
    : '';
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    toast.success('Thank you for subscribing! 🌾 Welcome to our wellness family.');
    setEmail('');
  };

  return (
    <footer className="bg-stone-900 text-cream-200 pt-16 pb-8 border-t border-cream-300/10">
      {/* Trust Badges Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 border-b border-stone-800">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          <div className="flex flex-col items-center p-4 rounded-2xl bg-stone-800/50">
            <Leaf className="w-8 h-8 text-millet-500 mb-2" />
            <h4 className="font-semibold text-white text-sm">100% Natural</h4>
            <p className="text-xs text-stone-400">Zero white sugar & no preservatives</p>
          </div>
          <div className="flex flex-col items-center p-4 rounded-2xl bg-stone-800/50">
            <Sparkles className="w-8 h-8 text-turmeric-500 mb-2" />
            <h4 className="font-semibold text-white text-sm">Pure Desi Ghee</h4>
            <p className="text-xs text-stone-400">Slow-roasted with native country jaggery</p>
          </div>
          <div className="flex flex-col items-center p-4 rounded-2xl bg-stone-800/50">
            <Truck className="w-8 h-8 text-millet-500 mb-2" />
            <h4 className="font-semibold text-white text-sm">Free Delivery</h4>
            <p className="text-xs text-stone-400">On all fresh orders above ₹499</p>
          </div>
          <div className="flex flex-col items-center p-4 rounded-2xl bg-stone-800/50">
            <ShieldCheck className="w-8 h-8 text-turmeric-500 mb-2" />
            <h4 className="font-semibold text-white text-sm">Hygienic Packaging</h4>
            <p className="text-xs text-stone-400">Handmade fresh in sanitized batches</p>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-block">
              <BrandLogo textClassName="text-cream-100" />
            </Link>

            <p className="text-sm text-stone-400 leading-relaxed max-w-sm">
              Reviving traditional Indian wellness with authentic homemade millet-based laddus and stone-ground health mixes. Made fresh with pure cow ghee and organic country jaggery.
            </p>

            <p className="text-xs text-turmeric-400 font-serif italic">
              "தூய்மை. இயற்கை. அன்போடு தயாரிக்கப்பட்டது."
            </p>

            {/* Newsletter */}
            <div className="pt-2">
              <p className="text-xs font-semibold text-white mb-2">Join our Healthy Living Newsletter</p>
              <form onSubmit={handleSubscribe} className="flex gap-2 max-w-sm">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 px-3.5 py-2 text-xs rounded-xl bg-stone-800 border border-stone-700 text-white placeholder-stone-500 focus:outline-none focus:border-millet-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-millet-600 hover:bg-millet-500 text-white text-xs font-semibold transition flex items-center gap-1.5"
                >
                  <Send className="w-3 h-3" />
                  Subscribe
                </button>
              </form>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="font-serif font-semibold text-white text-sm tracking-wider uppercase">Our Products</h4>
            <ul className="space-y-2 text-xs text-stone-400">
              <li>
                <Link to="/shop?category=millet-laddus" className="hover:text-turmeric-400 transition">
                  Millet Laddus (Ragi, Kambu, Thinai)
                </Link>
              </li>
              <li>
                <Link to="/shop?category=millet-laddus" className="hover:text-turmeric-400 transition">
                  Dry Fruit & Sesame Laddus
                </Link>
              </li>
              <li>
                <Link to="/shop?category=millet-flours-health-mixes" className="hover:text-turmeric-400 transition">
                  Sprouted Sathu Maavu & Flours
                </Link>
              </li>
              <li>
                <Link to="/shop?category=natural-sweeteners-jaggery" className="hover:text-turmeric-400 transition">
                  Country Sugar (Nattu Sakkarai)
                </Link>
              </li>
              <li>
                <Link to="/shop?tag=sugar-free" className="hover:text-turmeric-400 transition">
                  Sugar-Free Royal Dry Fruit Laddus
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care & Policies */}
          <div className="space-y-3">
            <h4 className="font-serif font-semibold text-white text-sm tracking-wider uppercase">Policies & Help</h4>
            <ul className="space-y-2 text-xs text-stone-400">
              <li>
                <Link to="/shipping-policy" className="hover:text-turmeric-400 transition">
                  Shipping & Delivery Policy
                </Link>
              </li>
              <li>
                <Link to="/return-policy" className="hover:text-turmeric-400 transition">
                  Return & Cancellation Policy
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-turmeric-400 transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-turmeric-400 transition">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-turmeric-400 transition">
                  Frequently Asked Questions
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h4 className="font-serif font-semibold text-white text-sm tracking-wider uppercase">Get In Touch</h4>
            <div className="space-y-2.5 text-xs text-stone-400">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-millet-500 shrink-0 mt-0.5" />
                <span>
                  {address?.street || '107 abdulkalam street avaniyapuram'}, {address?.city || 'Madurai'}, {address?.state || 'Tamil Nadu'} - {address?.pincode || '625003'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-millet-500 shrink-0" />
                <span>{phone || '8220864972'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-millet-500 shrink-0" />
                <span>{storeEmail || 'sisterschoice2026@gmail.com'}</span>
              </div>
              {instagramUrl && (
                <div className="flex items-center gap-2">
                  <Instagram className="w-4 h-4 text-millet-500 shrink-0" />
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition"
                  >
                    Follow us on Instagram
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-stone-800 text-center text-xs text-stone-500 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p>© {new Date().getFullYear()} Sisters Choice Laddus. All Rights Reserved. FSSAI Registered Homemade Goodness.</p>
        <p className="flex items-center gap-1">
          Made with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500 inline" /> for natural health & vitality
        </p>
      </div>
    </footer>
  );
}
