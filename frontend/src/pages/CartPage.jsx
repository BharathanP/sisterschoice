import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Trash2, Plus, Minus, Tag, Truck, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const navigate = useNavigate();
  const {
    cart,
    cartCount,
    subtotal,
    discountAmount,
    deliveryPrice,
    total,
    freeShippingThreshold,
    amountForFreeShipping,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    await applyCoupon(couponCode);
    setCouponLoading(false);
    setCouponCode('');
  };

  const progressPercent = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  if (!cart?.items || cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-24 h-24 mx-auto rounded-full bg-cream-200/80 flex items-center justify-center text-millet-700">
          <ShoppingBag className="w-12 h-12" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-serif font-bold text-stone-900">Your Basket is Empty</h2>
          <p className="text-stone-500 text-sm max-w-md mx-auto">
            You haven't added any handcrafted delicacies yet. Explore our fresh millet laddus!
          </p>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-millet-700 text-white font-medium hover:bg-millet-800 transition shadow-soft"
        >
          <span>Explore Delicacies</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div>
        <span className="text-xs font-bold tracking-widest uppercase text-millet-700">Review Items</span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 pt-1">
          Your Shopping Basket ({cartCount} Items)
        </h1>
      </div>

      {/* Free Delivery Meter */}
      <div className="bg-cream-100 border border-cream-200/80 rounded-2xl p-4 sm:p-5 space-y-2">
        <div className="flex items-center justify-between text-xs sm:text-sm font-medium text-stone-700">
          <span className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-millet-600" />
            {subtotal >= freeShippingThreshold ? (
              <strong className="text-millet-700">🎉 Hurray! You qualify for FREE Shipping across India!</strong>
            ) : (
              <span>Add ₹{amountForFreeShipping.toFixed(0)} more of natural delicacies for <strong>FREE Delivery</strong></span>
            )}
          </span>
          <span className="font-bold text-stone-800">{progressPercent.toFixed(0)}%</span>
        </div>
        <div className="w-full bg-cream-200 rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-millet-600 h-2.5 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Items Table */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-cream-200 shadow-soft overflow-hidden">
          <div className="divide-y divide-cream-200">
            {cart.items.map((item) => (
              <div key={item._id} className="p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                <img
                  src={item.product?.images?.[0]?.url || 'https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=200&q=80'}
                  alt={item.product?.name}
                  className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-2xl bg-cream-50 shrink-0"
                />

                <div className="flex-1 text-center sm:text-left space-y-1">
                  <Link
                    to={`/product/${item.product?.slug}`}
                    className="font-serif font-bold text-stone-900 text-base sm:text-lg hover:text-millet-600 transition"
                  >
                    {item.product?.name}
                  </Link>
                  <p className="text-xs text-stone-500 font-medium">Selected Size: {item.weight}</p>
                  <p className="text-xs text-millet-700 font-semibold">₹{item.price} each</p>
                </div>

                {/* Quantity and Total */}
                <div className="flex items-center gap-6">
                  <div className="flex items-center border border-cream-300 rounded-xl bg-cream-50 p-1">
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      className="p-1.5 text-stone-600 hover:bg-cream-200 rounded-lg transition"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-bold text-stone-900">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      className="p-1.5 text-stone-600 hover:bg-cream-200 rounded-lg transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="font-bold text-stone-900 text-base min-w-[70px] text-right">
                    ₹{(item.price * item.quantity).toFixed(0)}
                  </span>

                  <button
                    onClick={() => removeItem(item._id)}
                    className="text-stone-400 hover:text-red-500 p-2 transition"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary & Coupon */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl border border-cream-200 shadow-soft p-6 space-y-6">
            <h3 className="font-serif font-bold text-xl text-stone-900 border-b border-cream-200 pb-4">
              Order Summary
            </h3>

            {/* Coupon Box */}
            {cart.appliedCoupon ? (
              <div className="p-3 rounded-2xl bg-millet-50 border border-millet-200 flex items-center justify-between text-xs text-millet-800">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-millet-600" />
                  <span>Coupon <strong>{cart.appliedCoupon.code}</strong> applied!</span>
                </div>
                <button onClick={removeCoupon} className="font-bold text-red-600 hover:underline">
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Promo Code (WELCOME10)"
                  className="flex-1 px-3.5 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={couponLoading || !couponCode.trim()}
                  className="px-4 py-2.5 bg-stone-800 text-white text-xs font-semibold rounded-xl hover:bg-stone-900 transition disabled:opacity-50"
                >
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </form>
            )}

            {/* Calculations */}
            <div className="space-y-3 text-sm text-stone-600">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-semibold text-stone-900">₹{subtotal.toFixed(0)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-millet-700 font-medium">
                  <span>Coupon Savings</span>
                  <span>-₹{discountAmount.toFixed(0)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Estimated Shipping</span>
                <span>
                  {deliveryPrice === 0 ? (
                    <strong className="text-millet-700">FREE</strong>
                  ) : (
                    `₹${deliveryPrice}`
                  )}
                </span>
              </div>

              <div className="pt-4 border-t border-cream-200 flex justify-between text-lg font-bold text-stone-900">
                <span>Grand Total</span>
                <span className="text-brown-800 font-serif">₹{total.toFixed(0)}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-4 rounded-2xl bg-millet-700 hover:bg-millet-800 text-white font-semibold text-sm transition shadow-soft flex items-center justify-center gap-2 active:scale-98"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-stone-400 text-center">
              <ShieldCheck className="w-4 h-4 text-millet-600" />
              <span>100% Safe & Secure Checkout with Razorpay</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
