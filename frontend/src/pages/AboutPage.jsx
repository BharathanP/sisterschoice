import React from 'react';
import { Leaf, Heart, Sparkles, ShieldCheck } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 space-y-16">
      {/* Hero Header */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <span className="px-4 py-1.5 rounded-full bg-millet-100 text-millet-800 text-xs font-semibold uppercase tracking-wider">
          Our Heritage & Passion
        </span>
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-stone-900 leading-tight">
          Handcrafted With Love in the Temple City of Madurai
        </h1>
        <p className="text-base text-stone-600 leading-relaxed font-serif italic text-turmeric-700">
          "Pure. Natural. Made with love."
        </p>
      </div>

      {/* Story Sections */}
      <div className="bg-white rounded-3xl border border-cream-200 shadow-soft p-8 sm:p-12 space-y-8 text-stone-700 leading-relaxed text-sm sm:text-base">
        <div className="space-y-4">
          <h2 className="text-2xl font-serif font-bold text-stone-900">How Sisters Choice Laddus Began</h2>
          <p>
            Sisters Choice was born out of a mother and two sisters' determination to eliminate chemical preservatives and refined white sugar from their children's daily snacks. Growing up in Madurai, we watched our grandmother slow-roast native millets on firewood stoves, blending them lovingly with pure golden cow ghee and raw country jaggery (nattu sakkarai).
          </p>
          <p>
            When modern grocery store shelves became inundated with ultra-processed snacks, high fructose corn syrup, and palm oil, we resolved to bring back the wholesome, nourishing wisdom of ancient Tamil nutrition.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-cream-200 text-center">
          <div className="p-6 rounded-2xl bg-cream-50 border border-cream-200/80 space-y-2">
            <Leaf className="w-8 h-8 text-millet-600 mx-auto" />
            <h3 className="font-serif font-bold text-stone-900 text-base">Direct From Farmers</h3>
            <p className="text-xs text-stone-500">
              We source indigenous millets and heritage paddy directly from organic farmers across Tamil Nadu.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-cream-50 border border-cream-200/80 space-y-2">
            <Sparkles className="w-8 h-8 text-turmeric-600 mx-auto" />
            <h3 className="font-serif font-bold text-stone-900 text-base">Pure Cow Ghee</h3>
            <p className="text-xs text-stone-500">
              Never refined vegetable oils. Only traditional slow-simmered aromatic cow ghee.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-cream-50 border border-cream-200/80 space-y-2">
            <Heart className="w-8 h-8 text-red-500 mx-auto" />
            <h3 className="font-serif font-bold text-stone-900 text-base">Made In Small Batches</h3>
            <p className="text-xs text-stone-500">
              Freshly handcrafted every morning, just like preparing for our own children at home.
            </p>
          </div>
        </div>

        <div className="space-y-4 pt-6 border-t border-cream-200">
          <h2 className="text-2xl font-serif font-bold text-stone-900">Our Sacred Promise</h2>
          <p>
            Every product that leaves our kitchen carries our solemn promise: <strong>100% natural, 0% white sugar, zero artificial colors or synthetic flavorings</strong>. We believe food is medicine, and that feeding someone good food is an act of pure love.
          </p>
          <p className="font-tamil text-stone-600 text-sm">
            எங்கள் கைவண்ணத்தில் உருவான ஒவ்வொரு லட்டும் உங்கள் குடும்பத்திற்கு ஆரோக்கியத்தையும் மகிழ்ச்சியையும் தரும்.
          </p>
        </div>
      </div>
    </div>
  );
}
