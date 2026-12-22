import React from 'react';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';

export default function PolicyPages() {
  const { pathname } = useLocation();
  const { settings } = useSettings();
  const displayPhone = settings?.phone || '8220864972';

  let title = 'Policy Details';
  let content = null;

  if (pathname.includes('shipping')) {
    title = 'Shipping & Delivery Policy';
    content = (
      <div className="space-y-4 text-xs sm:text-sm text-stone-700 leading-relaxed">
        <p><strong>1. Freshness First Policy:</strong> All Sisters Choice Laddus are handcrafted fresh in small hygienic batches in Madurai. Orders are dispatched within 24 to 48 hours of order confirmation.</p>
        <p><strong>2. Delivery Timelines:</strong> Deliveries within Tamil Nadu, Bengaluru, and Hyderabad typically arrive within 2-3 business days. Deliveries across the rest of India take 3-5 business days via standard courier partners.</p>
        <p><strong>3. Shipping Charges:</strong> We offer <strong>FREE Shipping on all orders above ₹499</strong>. For orders under ₹499, a flat nominal delivery charge of ₹50 is applied.</p>
        <p><strong>4. Tracking:</strong> You will receive a tracking link via SMS and email as soon as your shipment is dispatched.</p>
      </div>
    );
  } else if (pathname.includes('return')) {
    title = 'Return & Cancellation Policy';
    content = (
      <div className="space-y-4 text-xs sm:text-sm text-stone-700 leading-relaxed">
        <p><strong>1. Cancellation:</strong> You can cancel your order at any time before it has been marked as 'Shipped' from your account dashboard or by messaging us on WhatsApp.</p>
        <p><strong>2. Food Safety & Returns:</strong> As our products are edible perishable food items made without chemical preservatives, we cannot accept returns once opened or delivered in good condition.</p>
        <p><strong>3. Damaged in Transit:</strong> If your package arrives visibly damaged, broken, or spoiled during courier transit, please take a photo and WhatsApp us at {displayPhone} within 24 hours. We will immediately arrange a free fresh replacement or full refund.</p>
      </div>
    );
  } else if (pathname.includes('privacy')) {
    title = 'Privacy Policy';
    content = (
      <div className="space-y-4 text-xs sm:text-sm text-stone-700 leading-relaxed">
        <p><strong>1. Data Protection:</strong> Sisters Choice Laddus is committed to safeguarding your privacy. We only collect the minimal personal information required to deliver your fresh orders (name, shipping address, phone, email).</p>
        <p><strong>2. Payment Security:</strong> We do not store or process your credit/debit card credentials on our servers. All transactions are securely handled through encrypted Razorpay gateways.</p>
        <p><strong>3. Zero Spam:</strong> We never sell, rent, or trade your personal contact details to any third-party marketing companies.</p>
      </div>
    );
  } else {
    title = 'Terms & Conditions';
    content = (
      <div className="space-y-4 text-xs sm:text-sm text-stone-700 leading-relaxed">
        <p><strong>1. Handcrafted Nature:</strong> Because all our laddus and natural sweets are handmade in small artisanal batches, slight variations in size and shape may naturally occur.</p>
        <p><strong>2. Natural Sweeteners:</strong> Our products are sweetened with unrefined country jaggery, date paste, or palm sugar. No synthetic sweetening agents are added.</p>
        <p><strong>3. Jurisdiction:</strong> Any legal dispute arising under these terms shall be subject to the exclusive jurisdiction of the courts of Madurai, Tamil Nadu.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 space-y-8">
      <div className="border-b border-cream-200 pb-4">
        <span className="text-xs font-bold uppercase tracking-wider text-millet-700">Legal & Customer Trust</span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 pt-1">{title}</h1>
      </div>
      <div className="bg-white rounded-3xl border border-cream-200 shadow-soft p-8 sm:p-12">
        {content}
      </div>
    </div>
  );
}
