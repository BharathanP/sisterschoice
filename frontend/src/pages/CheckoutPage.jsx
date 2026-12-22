import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  CreditCard,
  Truck,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  Lock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { settingsService } from '../services/settingsService';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, subtotal, discountAmount, deliveryPrice, total, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();

  // Form State
  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    landmark: '',
    city: 'Madurai',
    state: 'Tamil Nadu',
    pincode: '625020',
  });

  const [paymentMethod, setPaymentMethod] = useState('Razorpay'); // 'Razorpay' or 'COD'
  const [customerNotes, setCustomerNotes] = useState('');
  const [pincodeVerified, setPincodeVerified] = useState(true);
  const [pincodeMessage, setPincodeMessage] = useState('Delivery available across India');
  const [submitting, setSubmitting] = useState(false);

  // If user has saved addresses, auto-fill default
  useEffect(() => {
    if (user?.addresses && user.addresses.length > 0) {
      const defaultAddr = user.addresses.find((a) => a.isDefault) || user.addresses[0];
      setShippingAddress({
        fullName: defaultAddr.fullName || user.name,
        phone: defaultAddr.phone || user.phone,
        street: defaultAddr.street || '',
        landmark: defaultAddr.landmark || '',
        city: defaultAddr.city || 'Madurai',
        state: defaultAddr.state || 'Tamil Nadu',
        pincode: defaultAddr.pincode || '625020',
      });
    }
  }, [user]);

  // Handle Pincode change check
  const handlePincodeChange = async (e) => {
    const code = e.target.value.replace(/\D/g, '');
    setShippingAddress({ ...shippingAddress, pincode: code });

    if (code.length === 6) {
      const res = await settingsService.checkPincode(code);
      setPincodeVerified(res.serviceable);
      setPincodeMessage(res.message);
    }
  };

  // Helper to load Razorpay script
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Login required to place your order. Please sign in or create an account.');
      navigate('/login?redirect=%2Fcheckout');
      return;
    }

    if (!shippingAddress.fullName || !shippingAddress.phone || !shippingAddress.street || !shippingAddress.pincode) {
      toast.error('Please fill in all required shipping address fields');
      return;
    }

    if (!pincodeVerified) {
      toast.error('Please enter a serviceable delivery PIN code');
      return;
    }

    if (!cart?.items || cart.items.length === 0) {
      toast.error('Your basket is empty');
      navigate('/shop');
      return;
    }

    setSubmitting(true);

    const formattedOrderItems = (cart?.items || []).map((item) => ({
      product: item.product?._id || item.product,
      name: item.product?.name || item.name || 'Traditional Delicacy',
      image: item.product?.images?.[0]?.url || item.image || '/images/sisterladdu.png',
      variant: {
        sku: item.variantSku || item.variant?.sku,
        weight: item.weight || item.variant?.weight || '250g',
      },
      variantSku: item.variantSku || item.variant?.sku,
      price: item.price,
      quantity: item.quantity,
    }));

    try {
      // 1. If Cash On Delivery
      if (paymentMethod === 'COD') {
        const orderData = {
          orderItems: formattedOrderItems,
          shippingAddress,
          paymentMethod: 'COD',
          customerNotes,
          couponCode: cart.appliedCoupon?.code,
        };

        const res = await orderService.createOrder(orderData);
        if (res.success) {
          clearCart();
          toast.success('Order placed successfully! 🌾');
          navigate(`/order-success/${res.order.orderNumber}`);
        }
        return;
      }

      // 2. If Razorpay Online Payment
      const scriptLoaded = await loadRazorpayScript();
      const rzpOrderData = await orderService.createRazorpayOrder(total);

      if (!rzpOrderData.success) {
        throw new Error('Failed to initialize Razorpay payment');
      }

      // If Razorpay test mock mode
      if (rzpOrderData.isMock || !scriptLoaded) {
        // Fallback for local sandbox testing without live Razorpay SDK
        const orderData = {
          orderItems: formattedOrderItems,
          shippingAddress,
          paymentMethod: 'Razorpay',
          customerNotes,
          couponCode: cart.appliedCoupon?.code,
          razorpayOrderId: rzpOrderData.orderId,
          razorpayPaymentId: `pay_mock_${Date.now()}`,
          razorpaySignature: 'mock_signature_verified',
        };

        const res = await orderService.createOrder(orderData);
        if (res.success) {
          clearCart();
          toast.success('Payment verified & order placed! 🌾');
          navigate(`/order-success/${res.order.orderNumber}`);
        }
        return;
      }

      // Live Razorpay options
      const options = {
        key: rzpOrderData.keyId,
        amount: rzpOrderData.amount,
        currency: rzpOrderData.currency,
        name: 'Sisters Choice Laddus',
        description: 'Homemade natural delicacies',
        order_id: rzpOrderData.orderId,
        handler: async (response) => {
          try {
            const orderData = {
              orderItems: formattedOrderItems,
              shippingAddress,
              paymentMethod: 'Razorpay',
              customerNotes,
              couponCode: cart.appliedCoupon?.code,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            };

            const createdOrder = await orderService.createOrder(orderData);
            clearCart();
            toast.success('Payment successful! Your order has been placed.');
            navigate(`/order-success/${createdOrder.order.orderNumber}`);
          } catch (err) {
            toast.error('Payment verified but order creation failed. Contact support.');
          }
        },
        prefill: {
          name: shippingAddress.fullName,
          contact: shippingAddress.phone,
          email: user?.email || '',
        },
        theme: {
          color: '#5B7B4A',
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.open();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to place order';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div>
        <span className="text-xs font-bold tracking-widest uppercase text-millet-700">Checkout Process</span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 pt-1">
          Complete Your Natural Order
        </h1>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Address & Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* Shipping Address */}
          <div className="bg-white rounded-3xl border border-cream-200 shadow-soft p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 border-b border-cream-200 pb-4">
              <MapPin className="w-5 h-5 text-millet-700" />
              <h2 className="font-serif font-bold text-xl text-stone-900">1. Delivery Address</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-stone-700">Full Name *</label>
                <input
                  type="text"
                  required
                  value={shippingAddress.fullName}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                  placeholder="e.g. Kavitha Ramasamy"
                  className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-millet-600"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={shippingAddress.phone}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-millet-600"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700">6-Digit PIN Code *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={shippingAddress.pincode}
                  onChange={handlePincodeChange}
                  placeholder="e.g. 625020"
                  className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-millet-600"
                />
                <p className={`text-[11px] font-medium pt-0.5 ${pincodeVerified ? 'text-millet-700' : 'text-red-500'}`}>
                  {pincodeMessage}
                </p>
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-stone-700">Street Address / House No. *</label>
                <input
                  type="text"
                  required
                  value={shippingAddress.street}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                  placeholder="Door number, street name, area"
                  className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-millet-600"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700">Landmark (Optional)</label>
                <input
                  type="text"
                  value={shippingAddress.landmark}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, landmark: e.target.value })}
                  placeholder="Near temple, school, etc."
                  className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700">City / District *</label>
                <input
                  type="text"
                  required
                  value={shippingAddress.city}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                  className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-stone-700">State *</label>
                <input
                  type="text"
                  required
                  value={shippingAddress.state}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                  className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-3xl border border-cream-200 shadow-soft p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 border-b border-cream-200 pb-4">
              <CreditCard className="w-5 h-5 text-millet-700" />
              <h2 className="font-serif font-bold text-xl text-stone-900">2. Payment Method</h2>
            </div>

            <div className="space-y-3">
              <label
                className={`flex items-center justify-between p-4 rounded-2xl border-2 cursor-pointer transition ${
                  paymentMethod === 'Razorpay'
                    ? 'border-millet-700 bg-millet-50/40 shadow-sm'
                    : 'border-cream-300 hover:bg-cream-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    value="Razorpay"
                    checked={paymentMethod === 'Razorpay'}
                    onChange={() => setPaymentMethod('Razorpay')}
                    className="text-millet-700 focus:ring-millet-600"
                  />
                  <div>
                    <p className="font-bold text-stone-900 text-sm">Online Payment (UPI, Cards, Netbanking)</p>
                    <p className="text-xs text-stone-500">Secure Instant Checkout via Razorpay</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-millet-700">Recommended</span>
              </label>

              <label
                className={`flex items-center justify-between p-4 rounded-2xl border-2 cursor-pointer transition ${
                  paymentMethod === 'COD'
                    ? 'border-millet-700 bg-millet-50/40 shadow-sm'
                    : 'border-cream-300 hover:bg-cream-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    value="COD"
                    checked={paymentMethod === 'COD'}
                    onChange={() => setPaymentMethod('COD')}
                    className="text-millet-700 focus:ring-millet-600"
                  />
                  <div>
                    <p className="font-bold text-stone-900 text-sm">Cash on Delivery (COD)</p>
                    <p className="text-xs text-stone-500">Pay in cash or UPI upon package handover</p>
                  </div>
                </div>
              </label>
            </div>

            {/* Customer Special Notes */}
            <div className="pt-2">
              <label className="text-xs font-semibold text-stone-700">Special Delivery Instructions (Optional)</label>
              <textarea
                rows={2}
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="E.g. Please call before delivery, leave with neighbor, etc."
                className="w-full mt-1 px-4 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Order Items Summary & Place Order */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-cream-200 shadow-soft p-6 sm:p-8 space-y-6 sticky top-28">
            <h3 className="font-serif font-bold text-xl text-stone-900 border-b border-cream-200 pb-4">
              Your Order Items
            </h3>

            {/* Items mini list */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {cart?.items?.map((item) => (
                <div key={item._id} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={item.product?.images?.[0]?.url}
                      alt={item.product?.name}
                      className="w-10 h-10 object-cover rounded-lg bg-cream-50 shrink-0"
                    />
                    <div className="truncate">
                      <p className="font-semibold text-stone-900 truncate">{item.product?.name}</p>
                      <p className="text-stone-500">{item.weight} × {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-bold text-stone-900 shrink-0">
                    ₹{(item.price * item.quantity).toFixed(0)}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations Breakdown */}
            <div className="pt-4 border-t border-cream-200 space-y-2.5 text-xs text-stone-600">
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
                <span>Shipping Fee</span>
                <span>
                  {deliveryPrice === 0 ? <strong className="text-millet-700">FREE</strong> : `₹${deliveryPrice}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-stone-900 pt-3 border-t border-cream-200">
                <span>Total Payable</span>
                <span className="text-brown-800 font-serif">₹{total.toFixed(0)}</span>
              </div>
            </div>

            {/* Submit CTA */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-2xl bg-millet-700 hover:bg-millet-800 text-white font-bold text-sm transition shadow-soft flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
            >
              {submitting ? (
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Place Order • ₹{total.toFixed(0)}</span>
                </>
              )}
            </button>

            <div className="space-y-1 text-[11px] text-stone-500 text-center">
              <p className="flex items-center justify-center gap-1">
                <ShieldCheck className="w-4 h-4 text-millet-600" />
                Handcrafted & Dispatched in hygienic food-grade tins
              </p>
              <p>You will receive an order confirmation email immediately.</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
