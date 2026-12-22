import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Package,
  MapPin,
  Heart,
  User,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  Lock,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { orderService } from '../services/orderService';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';

export default function AccountPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated, updateProfile, logout } = useAuth();
  const { addToCart } = useCart();

  const activeTab = searchParams.get('tab') || 'orders';

  // Orders state
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [selectedOrderTracking, setSelectedOrderTracking] = useState(null);

  // Addresses state
  const [addresses, setAddresses] = useState([]);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: '',
    phone: '',
    street: '',
    landmark: '',
    city: 'Madurai',
    state: 'Tamil Nadu',
    pincode: '',
    addressType: 'Home',
    isDefault: false,
  });

  // Wishlist state
  const [wishlist, setWishlist] = useState([]);

  // Profile forms
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Protect route
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/account');
    }
  }, [isAuthenticated, navigate]);

  // Load user data
  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfilePhone(user.phone || '');
      setAddresses(user.addresses || []);
    }
  }, [user]);

  // Load Orders
  useEffect(() => {
    if (activeTab === 'orders' && isAuthenticated) {
      setOrdersLoading(true);
      orderService.getMyOrders().then((res) => {
        if (res.orders) setOrders(res.orders);
        setOrdersLoading(false);
      });
    }

    if (activeTab === 'wishlist' && isAuthenticated) {
      authService.getWishlist().then((res) => {
        if (res.wishlist) setWishlist(res.wishlist);
      });
    }
  }, [activeTab, isAuthenticated]);

  const handleTabChange = (tab) => {
    setSearchParams({ tab });
  };

  // Address add
  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await authService.addAddress(newAddress);
      setAddresses(res.addresses);
      setShowAddressModal(false);
      toast.success('Address saved successfully!');
      setNewAddress({
        fullName: '',
        phone: '',
        street: '',
        landmark: '',
        city: 'Madurai',
        state: 'Tamil Nadu',
        pincode: '',
        addressType: 'Home',
        isDefault: false,
      });
    } catch (err) {
      toast.error('Failed to add address');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      const res = await authService.deleteAddress(id);
      setAddresses(res.addresses);
      toast.success('Address removed');
    } catch (err) {
      toast.error('Failed to delete address');
    }
  };

  // Password update
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    try {
      await authService.updatePassword({ currentPassword, newPassword });
      toast.success('Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    }
  };

  // Cancel order
  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await orderService.cancelOrder(orderId, 'Cancelled by customer');
      toast.success('Order has been cancelled');
      const res = await orderService.getMyOrders();
      if (res.orders) setOrders(res.orders);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel order');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div>
        <span className="text-xs font-bold tracking-widest uppercase text-millet-700">Customer Portal</span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 pt-1">
          Welcome, {user?.name || 'Customer'} 🌾
        </h1>
      </div>

      {/* Tabs Bar */}
      <div className="flex border-b border-cream-300 gap-2 sm:gap-6 overflow-x-auto pb-px">
        <button
          onClick={() => handleTabChange('orders')}
          className={`py-3 px-2 sm:px-4 text-xs sm:text-sm font-semibold transition border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'orders'
              ? 'border-millet-700 text-millet-800'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Order History ({orders.length})</span>
        </button>

        <button
          onClick={() => handleTabChange('addresses')}
          className={`py-3 px-2 sm:px-4 text-xs sm:text-sm font-semibold transition border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'addresses'
              ? 'border-millet-700 text-millet-800'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Saved Addresses ({addresses.length})</span>
        </button>

        <button
          onClick={() => handleTabChange('wishlist')}
          className={`py-3 px-2 sm:px-4 text-xs sm:text-sm font-semibold transition border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'wishlist'
              ? 'border-millet-700 text-millet-800'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Wishlist ({wishlist.length})</span>
        </button>

        <button
          onClick={() => handleTabChange('profile')}
          className={`py-3 px-2 sm:px-4 text-xs sm:text-sm font-semibold transition border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'profile'
              ? 'border-millet-700 text-millet-800'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Profile Settings</span>
        </button>
      </div>

      {/* 1. ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {ordersLoading ? (
            <div className="p-12 text-center">
              <div className="w-8 h-8 border-4 border-millet-600 border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-3xl border border-cream-200 p-12 text-center space-y-4 shadow-soft">
              <Package className="w-12 h-12 text-stone-400 mx-auto" />
              <h3 className="font-serif font-bold text-xl text-stone-800">No orders placed yet</h3>
              <p className="text-xs sm:text-sm text-stone-500 max-w-sm mx-auto">
                Explore our healthy millet laddus to place your first handcrafted order!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => (
                <div
                  key={ord._id}
                  className="bg-white rounded-3xl border border-cream-200 p-6 shadow-soft space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-cream-200 gap-2">
                    <div>
                      <span className="font-serif font-bold text-base sm:text-lg text-stone-900">
                        {ord.orderNumber}
                      </span>
                      <p className="text-xs text-stone-500">
                        Placed on {new Date(ord.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          ord.orderStatus === 'Delivered'
                            ? 'bg-emerald-100 text-emerald-800'
                            : ord.orderStatus === 'Cancelled'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-millet-100 text-millet-800'
                        }`}
                      >
                        {ord.orderStatus}
                      </span>
                      <span className="font-serif font-bold text-base text-stone-900">
                        ₹{ord.totalPrice}
                      </span>
                    </div>
                  </div>

                  {/* Items mini strip */}
                  <div className="divide-y divide-cream-100">
                    {ord.orderItems?.map((it, idx) => (
                      <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-3">
                          <img src={it.image} alt={it.name} className="w-10 h-10 object-cover rounded-lg bg-cream-50" />
                          <div>
                            <p className="font-semibold text-stone-900">{it.name}</p>
                            <p className="text-stone-500">{it.variant?.weight} × {it.quantity}</p>
                          </div>
                        </div>
                        <span className="font-bold text-stone-800">₹{(it.price * it.quantity).toFixed(0)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Actions & Tracking timeline trigger */}
                  <div className="pt-3 border-t border-cream-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <button
                      onClick={() => setSelectedOrderTracking(ord)}
                      className="px-4 py-2 rounded-xl bg-millet-50 text-millet-700 font-semibold hover:bg-millet-100 transition"
                    >
                      Track Order Timeline ({ord.statusHistory?.length || 1} Updates)
                    </button>

                    {['Placed', 'Packed'].includes(ord.orderStatus) && (
                      <button
                        onClick={() => handleCancelOrder(ord._id)}
                        className="px-4 py-2 rounded-xl text-red-600 hover:bg-red-50 font-semibold transition"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. SAVED ADDRESSES TAB */}
      {activeTab === 'addresses' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-serif font-bold text-lg text-stone-900">Your Delivery Addresses</h3>
            <button
              onClick={() => setShowAddressModal(true)}
              className="px-4 py-2 rounded-xl bg-millet-700 hover:bg-millet-800 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition"
            >
              <Plus className="w-4 h-4" /> Add Address
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr._id}
                className="bg-white rounded-3xl border border-cream-200 p-5 shadow-soft space-y-3 relative"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-cream-100 text-stone-700 text-[10px] font-bold uppercase">
                    {addr.addressType}
                  </span>
                  <button
                    onClick={() => handleDeleteAddress(addr._id)}
                    className="text-stone-400 hover:text-red-500 transition p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <p className="font-bold text-stone-900 text-sm">{addr.fullName}</p>
                  <p className="text-xs text-stone-600">{addr.phone}</p>
                </div>
                <p className="text-xs text-stone-500 leading-relaxed">
                  {addr.street}, {addr.landmark ? `${addr.landmark}, ` : ''}{addr.city}, {addr.state} - {addr.pincode}
                </p>
              </div>
            ))}
          </div>

          {/* Add Address Modal */}
          {showAddressModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm">
              <form
                onSubmit={handleAddAddress}
                className="bg-white rounded-3xl border border-cream-200 shadow-2xl p-6 sm:p-8 max-w-md w-full space-y-4"
              >
                <h3 className="font-serif font-bold text-lg text-stone-900">Add New Delivery Address</h3>
                <div className="space-y-3 text-xs">
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={newAddress.fullName}
                    onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50 focus:bg-white"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="10-digit Phone"
                    value={newAddress.phone}
                    onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50 focus:bg-white"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Street Address / Door No."
                    value={newAddress.street}
                    onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50 focus:bg-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={newAddress.city}
                      onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50 focus:bg-white"
                    />
                    <input
                      type="text"
                      required
                      placeholder="6-digit PIN"
                      maxLength={6}
                      value={newAddress.pincode}
                      onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value.replace(/\D/g, '') })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddressModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-cream-300 text-xs font-semibold text-stone-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-millet-700 text-white text-xs font-semibold"
                  >
                    Save Address
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* 3. WISHLIST TAB */}
      {activeTab === 'wishlist' && (
        <div className="space-y-6">
          {wishlist.length === 0 ? (
            <div className="bg-white rounded-3xl border border-cream-200 p-12 text-center space-y-3 shadow-soft">
              <Heart className="w-12 h-12 text-stone-300 mx-auto" />
              <h3 className="font-serif font-bold text-lg text-stone-800">Your wishlist is empty</h3>
              <p className="text-xs text-stone-500">Tap the heart on any delicacy to save it for later.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {wishlist.map((prod) => (
                <div key={prod._id} className="bg-white rounded-2xl p-4 border border-cream-200 shadow-soft space-y-3">
                  <img src={prod.images?.[0]?.url} alt={prod.name} className="w-full h-40 object-cover rounded-xl" />
                  <div>
                    <h4 className="font-serif font-bold text-stone-900 text-sm truncate">{prod.name}</h4>
                    <p className="text-xs text-millet-700 font-semibold pt-0.5">₹{prod.price}</p>
                  </div>
                  <button
                    onClick={() => addToCart(prod._id, prod.variants?.[0]?.sku, 1, true)}
                    className="w-full py-2 bg-millet-700 text-white text-xs font-medium rounded-xl hover:bg-millet-800 transition flex items-center justify-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> Move To Bag
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. PROFILE TAB */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl border border-cream-200 p-6 sm:p-8 shadow-soft space-y-4">
            <h3 className="font-serif font-bold text-lg text-stone-900">Personal Information</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50 focus:bg-white"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-stone-100 text-stone-500 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50 focus:bg-white"
                />
              </div>
              <button
                onClick={() => updateProfile({ name: profileName, phone: profilePhone })}
                className="w-full py-2.5 rounded-xl bg-millet-700 text-white font-semibold text-xs transition hover:bg-millet-800"
              >
                Save Details
              </button>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-cream-200 p-6 sm:p-8 shadow-soft space-y-4">
            <h3 className="font-serif font-bold text-lg text-stone-900">Update Password</h3>
            <form onSubmit={handlePasswordChange} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50 focus:bg-white"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-700 block mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50 focus:bg-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-stone-800 text-white font-semibold text-xs transition hover:bg-stone-900"
              >
                Update Password
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TRACKING TIMELINE MODAL */}
      {selectedOrderTracking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl border border-cream-200 shadow-2xl p-6 sm:p-8 max-w-md w-full space-y-6">
            <div className="flex items-center justify-between border-b border-cream-200 pb-3">
              <div>
                <p className="font-serif font-bold text-stone-900 text-base">Tracking Status Timeline</p>
                <p className="text-xs text-stone-500">{selectedOrderTracking.orderNumber}</p>
              </div>
              <button
                onClick={() => setSelectedOrderTracking(null)}
                className="p-1 text-stone-400 hover:text-stone-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {selectedOrderTracking.statusHistory?.map((h, i) => (
                <div key={i} className="flex items-start gap-3 text-xs">
                  <div className="w-6 h-6 rounded-full bg-millet-100 text-millet-700 flex items-center justify-center font-bold shrink-0 mt-0.5">
                    ✓
                  </div>
                  <div>
                    <p className="font-bold text-stone-900">{h.status}</p>
                    <p className="text-stone-500 text-[11px]">{new Date(h.timestamp).toLocaleString()}</p>
                    {h.note && <p className="text-stone-600 pt-0.5">{h.note}</p>}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setSelectedOrderTracking(null)}
              className="w-full py-2.5 rounded-xl bg-millet-700 text-white text-xs font-semibold"
            >
              Close Timeline
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
