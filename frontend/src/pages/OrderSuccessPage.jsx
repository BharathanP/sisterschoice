import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Package,
  Truck,
  ArrowRight,
  Clock,
  Printer,
  Sparkles,
  MapPin,
} from 'lucide-react';
import { orderService } from '../services/orderService';

export default function OrderSuccessPage() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await orderService.getOrderById(orderNumber);
        if (data.order) {
          setOrder(data.order);
        }
      } catch (err) {
        console.error('Failed to fetch order summary');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderNumber]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      {/* Celebration Header */}
      <div className="text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-millet-100 text-millet-700 mx-auto flex items-center justify-center shadow-soft">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <span className="px-3.5 py-1 rounded-full bg-turmeric-100 text-brown-950 font-bold text-xs uppercase tracking-wider">
          Order Placed Successfully! 🌾
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900">
          Vanakkam! Thank You For Choosing Pure Natural Health
        </h1>
        <p className="text-stone-600 text-sm max-w-lg mx-auto">
          We have received your order. Our team in Madurai is carefully handcrafting and packaging your delicacies with love.
        </p>
      </div>

      {/* Order Details Card */}
      <div className="bg-white rounded-3xl border border-cream-200 shadow-soft p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-cream-200 gap-2">
          <div>
            <p className="text-xs text-stone-500 uppercase tracking-wider font-semibold">Order Reference</p>
            <p className="font-serif font-bold text-xl text-stone-900">{orderNumber}</p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs text-stone-500 uppercase tracking-wider font-semibold">Payment Status</p>
            <span className="inline-block px-3 py-1 rounded-full bg-millet-100 text-millet-800 text-xs font-bold">
              {order?.paymentInfo?.status || 'Confirmed'} ({order?.paymentInfo?.method || 'Standard'})
            </span>
          </div>
        </div>

        {/* Tracking Timeline Status */}
        <div className="space-y-3 pt-2">
          <p className="text-xs font-bold uppercase tracking-wider text-stone-700">Order Progress Timeline</p>
          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            <div className="p-3 rounded-2xl bg-millet-50 border border-millet-300 text-millet-800 font-bold">
              <div className="w-2.5 h-2.5 rounded-full bg-millet-600 mx-auto mb-1.5" />
              Placed
            </div>
            <div className="p-3 rounded-2xl bg-cream-100 text-stone-600 font-medium">
              <div className="w-2.5 h-2.5 rounded-full bg-stone-300 mx-auto mb-1.5" />
              Packed
            </div>
            <div className="p-3 rounded-2xl bg-cream-100 text-stone-600 font-medium">
              <div className="w-2.5 h-2.5 rounded-full bg-stone-300 mx-auto mb-1.5" />
              Shipped
            </div>
            <div className="p-3 rounded-2xl bg-cream-100 text-stone-600 font-medium">
              <div className="w-2.5 h-2.5 rounded-full bg-stone-300 mx-auto mb-1.5" />
              Delivered
            </div>
          </div>
        </div>

        {/* Ordered items summary if loaded */}
        {order?.orderItems && (
          <div className="pt-4 border-t border-cream-200 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-700">Items Ordered</p>
            <div className="divide-y divide-cream-100">
              {order.orderItems.map((item, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-10 h-10 object-cover rounded-lg bg-cream-50" />
                    <div>
                      <p className="font-semibold text-stone-900">{item.name}</p>
                      <p className="text-stone-500">{item.variant?.weight} × {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-bold text-stone-900">₹{(item.price * item.quantity).toFixed(0)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Delivery Address Details */}
        {order?.shippingAddress && (
          <div className="pt-4 border-t border-cream-200 text-xs text-stone-600 space-y-1">
            <p className="font-bold uppercase tracking-wider text-stone-700">Delivering to:</p>
            <p className="font-semibold text-stone-900">{order.shippingAddress.fullName} ({order.shippingAddress.phone})</p>
            <p>{order.shippingAddress.street}, {order.shippingAddress.city} - {order.shippingAddress.pincode}</p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link
          to="/account?tab=orders"
          className="px-6 py-3 rounded-xl bg-millet-700 hover:bg-millet-800 text-white text-xs sm:text-sm font-semibold transition shadow-soft flex items-center gap-2"
        >
          <Package className="w-4 h-4" />
          <span>View in Order History</span>
        </Link>

        <Link
          to="/shop"
          className="px-6 py-3 rounded-xl bg-white border border-cream-300 hover:bg-cream-100 text-stone-800 text-xs sm:text-sm font-semibold transition shadow-sm"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
