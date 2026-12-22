import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, Truck } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function CartDrawer() {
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
    isDrawerOpen,
    setIsDrawerOpen,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  if (!isDrawerOpen) return null;

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    await applyCoupon(couponCode);
    setCouponLoading(false);
    setCouponCode('');
  };

  const handleCheckout = () => {
    setIsDrawerOpen(false);
    navigate('/checkout');
  };

  const progressPercent = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-stone-900/50 backdrop-blur-sm transition-opacity"
        onClick={() => setIsDrawerOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-cream-50 flex flex-col shadow-2xl">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-cream-200 bg-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-millet-700" />
              <h2 className="text-lg font-serif font-bold text-stone-900">Your Fresh Basket</h2>
              <span className="px-2 py-0.5 rounded-full bg-millet-100 text-millet-800 text-xs font-semibold">
                {cartCount} items
              </span>
            </div>
            <button
              onClick={() => setIsDrawerOpen(false)}
              className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-cream-100 transition"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Meter */}
          <div className="bg-cream-100 border-b border-cream-200 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-stone-700">
              <span className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-millet-600" />
                {subtotal >= freeShippingThreshold ? (
                  <strong className="text-millet-700">Unlocked FREE Shipping!</strong>
                ) : (
                  <span>Add ₹{amountForFreeShipping.toFixed(0)} more for FREE Delivery</span>
                )}
              </span>
              <span className="font-semibold text-stone-600">{progressPercent.toFixed(0)}%</span>
            </div>
            <div className="w-full bg-cream-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-millet-600 h-2 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {!cart?.items || cart.items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                <div className="w-20 h-20 rounded-full bg-cream-200/60 flex items-center justify-center text-millet-600">
                  <ShoppingBag className="w-10 h-10" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-serif font-semibold text-stone-800 text-lg">Your basket is empty</h3>
                  <p className="text-stone-500 text-xs sm:text-sm max-w-xs">
                    Explore our handmade millet laddus and traditional delicacies.
                  </p>
                </div>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="px-6 py-2.5 rounded-xl bg-millet-600 text-white text-sm font-medium hover:bg-millet-700 transition shadow"
                >
                  Explore Delicacies
                </button>
              </div>
            ) : (
              cart.items.map((item) => (
                <div
                  key={item._id}
                  className="flex gap-3.5 bg-white p-3.5 rounded-2xl border border-cream-200/80 shadow-sm"
                >
                  {/* Item Image */}
                  <img
                    src={item.product?.images?.[0]?.url || 'https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=200&q=80'}
                    alt={item.product?.name || 'Item'}
                    className="w-18 h-18 sm:w-20 sm:h-20 object-cover rounded-xl bg-cream-50"
                  />

                  {/* Info */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <Link
                          to={`/product/${item.product?.slug}`}
                          onClick={() => setIsDrawerOpen(false)}
                          className="font-serif font-semibold text-stone-900 text-sm hover:text-millet-600 line-clamp-1"
                        >
                          {item.product?.name}
                        </Link>
                        <button
                          onClick={() => removeItem(item._id)}
                          className="text-stone-400 hover:text-red-500 transition p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-xs text-stone-500 font-medium">
                        Size: {item.weight}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      {/* Quantity Controller */}
                      <div className="flex items-center border border-cream-300 rounded-lg bg-cream-50">
                        <button
                          onClick={() => updateQuantity(item._id, item.quantity - 1)}
                          className="p-1 sm:p-1.5 text-stone-600 hover:bg-cream-200 rounded-l transition"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold text-stone-800">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item._id, item.quantity + 1)}
                          className="p-1 sm:p-1.5 text-stone-600 hover:bg-cream-200 rounded-r transition"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-bold text-stone-900 text-sm">
                        ₹{(item.price * item.quantity).toFixed(0)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Checkout Section */}
          {cart?.items && cart.items.length > 0 && (
            <div className="p-4 sm:p-5 bg-white border-t border-cream-200 space-y-3.5">
              {/* Coupon Form */}
              {cart.appliedCoupon ? (
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-millet-50 border border-millet-200 text-xs text-millet-800">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Tag className="w-3.5 h-3.5 text-millet-600" />
                    <span>Coupon <strong>{cart.appliedCoupon.code}</strong> applied</span>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-xs font-semibold text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Coupon code (e.g. WELCOME10)"
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-millet-600 font-medium"
                  />
                  <button
                    type="submit"
                    disabled={couponLoading || !couponCode.trim()}
                    className="px-4 py-2 bg-stone-800 text-white text-xs font-semibold rounded-xl hover:bg-stone-900 transition disabled:opacity-50"
                  >
                    {couponLoading ? 'Applying...' : 'Apply'}
                  </button>
                </form>
              )}

              {/* Price Breakdown */}
              <div className="space-y-1.5 text-xs text-stone-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-stone-900">₹{subtotal.toFixed(0)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-millet-700 font-medium">
                    <span>Coupon Discount</span>
                    <span>-₹{discountAmount.toFixed(0)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery Charges</span>
                  <span>
                    {deliveryPrice === 0 ? (
                      <strong className="text-millet-700">FREE</strong>
                    ) : (
                      `₹${deliveryPrice}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-stone-900 pt-2 border-t border-cream-200">
                  <span>Total Amount</span>
                  <span className="text-brown-800">₹{total.toFixed(0)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2 pt-1">
                <button
                  onClick={handleCheckout}
                  className="w-full py-3.5 px-4 rounded-xl bg-millet-700 hover:bg-millet-800 text-white font-semibold text-sm transition shadow-soft flex items-center justify-center gap-2 active:scale-98"
                >
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4" />
                </button>
                <div className="text-center">
                  <Link
                    to="/cart"
                    onClick={() => setIsDrawerOpen(false)}
                    className="text-xs text-stone-500 hover:text-stone-800 underline font-medium"
                  >
                    View Full Cart Page
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
