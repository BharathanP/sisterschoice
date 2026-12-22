import React from 'react';
import { Sparkles, Truck } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function AnnouncementBar() {
  const { amountForFreeShipping, subtotal, freeShippingThreshold } = useCart();

  return (
    <div className="bg-millet-700 text-cream-100 text-xs sm:text-sm py-2 px-4 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1 text-center font-medium">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-turmeric-500 animate-pulse" />
          <span>Handcrafted with 100% Pure Cow Ghee & Native Country Jaggery • Zero White Sugar</span>
        </div>

        <div className="flex items-center gap-1.5 text-turmeric-100">
          <Truck className="w-3.5 h-3.5 text-turmeric-500" />
          {subtotal >= freeShippingThreshold ? (
            <span className="font-semibold text-turmeric-200">🎉 Congratulations! You unlocked FREE Delivery!</span>
          ) : (
            <span>Add ₹{amountForFreeShipping.toFixed(0)} more for <strong className="text-white underline">FREE Shipping</strong></span>
          )}
        </div>
      </div>
    </div>
  );
}
