import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: 'Do you really use zero white sugar in all your laddus?',
      a: 'Yes, absolutely! We never use refined white sugar or artificial sweeteners. All our laddus are naturally sweetened with pure, unrefined country jaggery (nattu sakkarai) or premium Arabian dates in our Royal Dry Fruit laddus.',
    },
    {
      q: 'What is the shelf life of Sisters Choice Laddus?',
      a: 'Because our laddus are slow-roasted in pure ghee without chemical preservatives, they stay completely fresh for 30 days at room temperature in an airtight container, and up to 45 days when refrigerated.',
    },
    {
      q: 'Are your laddus suitable for young children and toddlers?',
      a: 'Yes! Our Ragi Laddu and Multi-Millet Sathu Maavu are among the best natural sources of bioavailable calcium and iron for growing kids. They make an ideal healthy lunchbox snack or evening refreshment.',
    },
    {
      q: 'Which varieties are safe for diabetic family members?',
      a: 'Our Royal Dry Fruit Laddu (zero added sugar, sweetened 100% with dates) and Foxtail Millet (Thinai) Laddu have very low glycemic indexes, making them gentle choices when eaten in moderation.',
    },
    {
      q: 'How are the products packaged for courier delivery across India?',
      a: 'We pack all laddus in food-grade, airtight eco-friendly containers cushioned with protective bubble layers to ensure they reach your doorstep in intact shape, fresh, and aromatic.',
    },
    {
      q: 'How long does delivery take?',
      a: 'Orders are freshly prepared and dispatched within 24 hours from Madurai. Delivery within Tamil Nadu, Bengaluru, and Hyderabad takes 2-3 business days. Across other parts of India, delivery takes 3-5 business days.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 space-y-10">
      <div className="text-center space-y-3">
        <span className="px-4 py-1.5 rounded-full bg-millet-100 text-millet-800 text-xs font-semibold uppercase tracking-wider">
          Got Questions?
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-stone-500">
          Everything you need to know about our handcrafted ingredients, shelf life, and delivery.
        </p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-cream-200 overflow-hidden shadow-soft transition"
          >
            <button
              onClick={() => setOpenIndex(openIndex === idx ? -1 : idx)}
              className="w-full p-5 text-left flex items-center justify-between gap-4 font-serif font-bold text-stone-900 text-base"
            >
              <span>{faq.q}</span>
              <ChevronDown
                className={`w-5 h-5 text-millet-700 transition-transform ${
                  openIndex === idx ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openIndex === idx && (
              <div className="px-5 pb-5 text-xs sm:text-sm text-stone-600 leading-relaxed border-t border-cream-100 pt-3">
                {faq.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
