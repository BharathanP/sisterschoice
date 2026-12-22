import React, { useState, useEffect } from 'react';
import { Users, Shield, ShieldOff, Search } from 'lucide-react';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await adminService.getCustomers();
      if (res.customers) setCustomers(res.customers);
    } catch (err) {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleToggleBlock = async (id) => {
    try {
      const res = await adminService.toggleBlockCustomer(id);
      toast.success(res.message);
      setCustomers(
        customers.map((c) =>
          c._id === id ? { ...c, isBlocked: !c.isBlocked } : c
        )
      );
    } catch (err) {
      toast.error('Failed to update customer status');
    }
  };

  const filtered = customers.filter(
    (c) =>
      c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone?.includes(searchTerm)
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
          Customer Management
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 pt-0.5">
          View registered customer accounts, total orders placed, and manage access.
        </p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-sm flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none"
          />
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
        <span className="text-xs text-stone-500 font-medium">
          {filtered.length} customers registered
        </span>
      </div>

      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider font-semibold border-b border-stone-100">
            <tr>
              <th className="p-4">Customer Name</th>
              <th className="p-4">Email Address</th>
              <th className="p-4">Phone</th>
              <th className="p-4">Orders Placed</th>
              <th className="p-4 text-center">Account Status</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filtered.map((c) => (
              <tr key={c._id} className="hover:bg-stone-50/60 transition">
                <td className="p-4 font-bold text-stone-900">{c.name}</td>
                <td className="p-4 text-stone-600">{c.email}</td>
                <td className="p-4 text-stone-600">{c.phone || 'N/A'}</td>
                <td className="p-4 font-bold text-millet-700">{c.orderCount || 0} orders</td>
                <td className="p-4 text-center">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      c.isBlocked ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {c.isBlocked ? 'Blocked' : 'Active'}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => handleToggleBlock(c._id)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                      c.isBlocked
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-red-50 text-red-700 hover:bg-red-100'
                    }`}
                  >
                    {c.isBlocked ? 'Unblock' : 'Block'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
