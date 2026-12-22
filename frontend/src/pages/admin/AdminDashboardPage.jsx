import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingBag,
  Clock,
  AlertTriangle,
  Users,
  TrendingUp,
  ArrowRight,
  Package,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { adminService } from '../../services/adminService';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getDashboardStats().then((res) => {
      setData(res);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <div className="w-10 h-10 border-4 border-millet-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { stats, dailyRevenue, topProducts, recentOrders, lowStockProducts } = data || {};

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
          Store Operations Dashboard
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 pt-0.5">
          Real-time metrics, revenue performance, and inventory health for Sisters Choice Laddus.
        </p>
      </div>

      {/* 1. KPI CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Revenue</span>
            <div className="w-9 h-9 rounded-xl bg-millet-100 text-millet-700 flex items-center justify-center font-bold">
              ₹
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
            ₹{stats?.totalRevenue?.toLocaleString('en-IN') || 0}
          </p>
          <p className="text-[11px] text-millet-700 font-medium flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Total Lifetime Sales
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Orders</span>
            <div className="w-9 h-9 rounded-xl bg-turmeric-100 text-brown-800 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
            {stats?.totalOrders || 0}
          </p>
          <p className="text-[11px] text-stone-500 font-medium">
            {stats?.ordersToday || 0} placed today
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending Orders</span>
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-serif font-bold text-amber-700">
            {stats?.pendingOrders || 0}
          </p>
          <p className="text-[11px] text-stone-500 font-medium">
            Requires Packing / Dispatch
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Low Stock Alerts</span>
            <div className="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-serif font-bold text-red-600">
            {stats?.lowStockCount || 0}
          </p>
          <p className="text-[11px] text-stone-500 font-medium">
            Variants with stock ≤ 10
          </p>
        </div>
      </div>

      {/* 2. REVENUE RECHARTS GRAPH */}
      <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-4">
          <div>
            <h2 className="font-serif font-bold text-lg text-stone-900">Recent Revenue Performance</h2>
            <p className="text-xs text-stone-500">Daily sales trend over the past week</p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-millet-50 text-millet-800">
            INR (₹) Sales
          </span>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyRevenue || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#5B7B4A" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#5B7B4A" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0ece6" />
              <XAxis dataKey="_id" tick={{ fontSize: 11, fill: '#78716c' }} />
              <YAxis tick={{ fontSize: 11, fill: '#78716c' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#2D2721',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Sales (₹)"
                stroke="#5B7B4A"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#revenueGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. TWO COLUMNS: TOP PRODUCTS & RECENT ORDERS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Selling Products */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h3 className="font-serif font-bold text-base text-stone-900">Bestselling Delicacies</h3>
            <Link to="/admin/products" className="text-xs font-semibold text-millet-700 hover:underline">
              Manage Products →
            </Link>
          </div>

          <div className="space-y-3">
            {topProducts?.length === 0 ? (
              <p className="text-xs text-stone-500 py-4 text-center">No sales history yet.</p>
            ) : (
              topProducts?.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-2xl bg-stone-50 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-cream-200 text-stone-700 font-bold flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <span className="font-semibold text-stone-900">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-stone-900">{item.totalSold} sold</p>
                    <p className="text-[11px] text-millet-700">₹{item.totalRevenue}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h3 className="font-serif font-bold text-base text-stone-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Inventory Stock Warnings
            </h3>
            <span className="text-xs text-stone-500">{lowStockProducts?.length || 0} alerts</span>
          </div>

          <div className="space-y-2.5 max-h-72 overflow-y-auto">
            {lowStockProducts?.length === 0 ? (
              <p className="text-xs text-stone-500 py-4 text-center">All product stocks healthy! 🌾</p>
            ) : (
              lowStockProducts?.map((p) =>
                p.variants
                  ?.filter((v) => v.stock <= 10)
                  ?.map((v) => (
                    <div key={v.sku} className="flex items-center justify-between p-2.5 rounded-xl bg-red-50 text-xs">
                      <div>
                        <p className="font-semibold text-stone-900">{p.name}</p>
                        <p className="text-[11px] text-stone-500">Variant: {v.weight} (SKU: {v.sku})</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-red-100 text-red-700 font-bold">
                        {v.stock} left
                      </span>
                    </div>
                  ))
              )
            )}
          </div>
        </div>
      </div>

      {/* 4. RECENT ORDERS TABLE */}
      <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 className="font-serif font-bold text-base text-stone-900">Recent Customer Orders</h3>
          <Link to="/admin/orders" className="text-xs font-semibold text-millet-700 hover:underline">
            View All Orders →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="p-3 rounded-l-xl">Order #</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Total</th>
                <th className="p-3">Method</th>
                <th className="p-3">Status</th>
                <th className="p-3 rounded-r-xl">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {recentOrders?.map((ord) => (
                <tr key={ord._id} className="hover:bg-stone-50/50">
                  <td className="p-3 font-semibold text-stone-900">{ord.orderNumber}</td>
                  <td className="p-3 text-stone-600">{ord.user?.name || ord.shippingAddress?.fullName}</td>
                  <td className="p-3 font-bold text-stone-900">₹{ord.totalPrice}</td>
                  <td className="p-3 text-stone-500">{ord.paymentInfo?.method}</td>
                  <td className="p-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                        ord.orderStatus === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ord.orderStatus === 'Cancelled'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-millet-100 text-millet-800'
                      }`}
                    >
                      {ord.orderStatus}
                    </span>
                  </td>
                  <td className="p-3 text-stone-400">
                    {new Date(ord.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
