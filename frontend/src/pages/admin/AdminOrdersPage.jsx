import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  Printer,
  Download,
  X,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Selected Order for Detail / Status Update
  const [viewingOrder, setViewingOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedStatus) params.status = selectedStatus;
      if (searchTerm) params.search = searchTerm;

      const res = await adminService.getOrders(params);
      if (res.orders) setOrders(res.orders);
    } catch (err) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [selectedStatus]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadOrders();
  };

  const handleUpdateStatus = async () => {
    if (!newStatus) return;
    setUpdating(true);
    try {
      const res = await adminService.updateOrderStatus(viewingOrder._id, newStatus, statusNote);
      toast.success(res.message);
      setViewingOrder(res.order);
      setNewStatus('');
      setStatusNote('');
      loadOrders();
    } catch (err) {
      toast.error('Failed to update order status');
    } finally {
      setUpdating(false);
    }
  };

  const exportToCSV = () => {
    if (!orders.length) return;
    const headers = ['Order Number', 'Date', 'Customer', 'Phone', 'Total', 'Payment Method', 'Status'];
    const rows = orders.map((o) => [
      o.orderNumber,
      new Date(o.createdAt).toLocaleDateString(),
      `"${o.shippingAddress?.fullName || ''}"`,
      o.shippingAddress?.phone || '',
      o.totalPrice,
      o.paymentInfo?.method,
      o.orderStatus,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sisters_choice_orders_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
            Order Fulfillment & Tracking
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 pt-0.5">
            Manage incoming customer orders, update delivery status, and print invoices.
          </p>
        </div>

        <button
          onClick={exportToCSV}
          className="px-4 py-2.5 rounded-xl bg-white border border-stone-200 text-stone-800 font-semibold text-xs flex items-center gap-2 hover:bg-stone-50 transition shadow-sm"
        >
          <Download className="w-4 h-4 text-stone-500" />
          <span>Export to CSV</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <form onSubmit={handleSearch} className="relative w-full md:w-80">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Order # or Customer..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none"
          />
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </form>

        {/* Status Filters */}
        <div className="flex flex-wrap gap-1.5 text-xs w-full md:w-auto">
          {['', 'Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-xl font-medium transition ${
                selectedStatus === st
                  ? 'bg-millet-700 text-white font-semibold'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {st || 'All Orders'}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider font-semibold border-b border-stone-100">
              <tr>
                <th className="p-4">Order #</th>
                <th className="p-4">Date</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Items</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Payment</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {orders.map((ord) => (
                <tr key={ord._id} className="hover:bg-stone-50/60 transition">
                  <td className="p-4 font-bold text-stone-900">{ord.orderNumber}</td>
                  <td className="p-4 text-stone-500">
                    {new Date(ord.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <p className="font-semibold text-stone-900">{ord.shippingAddress?.fullName}</p>
                    <p className="text-[11px] text-stone-500">{ord.shippingAddress?.phone}</p>
                  </td>
                  <td className="p-4 text-stone-600">
                    {ord.orderItems?.length || 0} items
                  </td>
                  <td className="p-4 font-bold text-stone-900 text-sm">
                    ₹{ord.totalPrice}
                  </td>
                  <td className="p-4">
                    <span className="font-medium text-stone-800">{ord.paymentInfo?.method}</span>
                    <span className={`block text-[10px] ${ord.isPaid ? 'text-emerald-700 font-bold' : 'text-amber-600'}`}>
                      {ord.paymentInfo?.status || 'Pending'}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                        ord.orderStatus === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ord.orderStatus === 'Cancelled'
                          ? 'bg-red-100 text-red-800'
                          : ord.orderStatus === 'Shipped'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-millet-100 text-millet-800'
                      }`}
                    >
                      {ord.orderStatus}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => setViewingOrder(ord)}
                      className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-millet-700 hover:text-white font-semibold text-stone-700 transition"
                    >
                      View / Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW ORDER & UPDATE STATUS MODAL */}
      {viewingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl border border-stone-200 shadow-2xl max-w-2xl w-full my-8 p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div>
                <h2 className="font-serif font-bold text-xl text-stone-900">
                  Order Details: {viewingOrder.orderNumber}
                </h2>
                <p className="text-xs text-stone-500">
                  Invoice Ref: {viewingOrder.invoiceNumber || `INV-${viewingOrder.orderNumber}`}
                </p>
              </div>
              <button
                onClick={() => setViewingOrder(null)}
                className="p-1.5 text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer & Shipping Summary */}
            <div className="grid grid-cols-2 gap-4 text-xs bg-stone-50 p-4 rounded-2xl border border-stone-200">
              <div>
                <p className="font-bold text-stone-700 uppercase">Customer Details:</p>
                <p className="font-semibold text-stone-900 pt-1">{viewingOrder.shippingAddress?.fullName}</p>
                <p className="text-stone-600">{viewingOrder.shippingAddress?.phone}</p>
              </div>
              <div>
                <p className="font-bold text-stone-700 uppercase">Delivery Address:</p>
                <p className="text-stone-600 pt-1 leading-relaxed">
                  {viewingOrder.shippingAddress?.street}, {viewingOrder.shippingAddress?.city} - {viewingOrder.shippingAddress?.pincode}
                </p>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-2 text-xs">
              <p className="font-bold text-stone-700 uppercase">Ordered Items:</p>
              <div className="divide-y divide-stone-100">
                {viewingOrder.orderItems?.map((it, idx) => (
                  <div key={idx} className="py-2 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img src={it.image} alt={it.name} className="w-8 h-8 rounded-lg object-cover" />
                      <div>
                        <p className="font-semibold text-stone-900">{it.name}</p>
                        <p className="text-stone-500">{it.variant?.weight} × {it.quantity}</p>
                      </div>
                    </div>
                    <span className="font-bold text-stone-900">₹{(it.price * it.quantity).toFixed(0)}</span>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-stone-200 flex justify-between font-bold text-sm text-stone-900">
                <span>Grand Total:</span>
                <span className="text-millet-700 font-serif">₹{viewingOrder.totalPrice}</span>
              </div>
            </div>

            {/* Update Status Form */}
            <div className="p-4 rounded-2xl bg-millet-50/60 border border-millet-200 space-y-3 text-xs">
              <p className="font-bold text-millet-900 uppercase">Update Order Status:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={newStatus || viewingOrder.orderStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-millet-300 bg-white font-medium"
                >
                  <option value="Placed">Placed</option>
                  <option value="Packed">Packed</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Optional tracking note / courier ID"
                  className="px-3 py-2 rounded-xl border border-millet-300 bg-white"
                />
              </div>
              <button
                type="button"
                onClick={handleUpdateStatus}
                disabled={updating}
                className="w-full py-2 bg-millet-700 hover:bg-millet-800 text-white font-semibold rounded-xl"
              >
                {updating ? 'Updating...' : 'Save Status Update'}
              </button>
            </div>

            {/* Tracking History */}
            <div className="space-y-2 text-xs">
              <p className="font-bold text-stone-700 uppercase">Status Tracking History:</p>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {viewingOrder.statusHistory?.map((h, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-stone-50">
                    <span className="font-semibold text-stone-800">{h.status}</span>
                    <span className="text-stone-500">{new Date(h.timestamp).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
