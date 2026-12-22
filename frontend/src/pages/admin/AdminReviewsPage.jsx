import React, { useState, useEffect } from 'react';
import { Star, CheckCircle2, EyeOff, Eye, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await adminService.getReviews();
      if (res.reviews) setReviews(res.reviews);
    } catch (err) {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleToggleApproval = async (id) => {
    try {
      const res = await adminService.toggleReviewApproval(id);
      toast.success(res.message);
      setReviews(
        reviews.map((r) => (r._id === id ? { ...r, isApproved: !r.isApproved } : r))
      );
    } catch (err) {
      toast.error('Failed to update review status');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
          Customer Review Moderation
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 pt-0.5">
          Moderate verified buyer reviews before or after display on product pages.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider font-semibold border-b border-stone-100">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Rating</th>
              <th className="p-4">Review Text</th>
              <th className="p-4 text-center">Status</th>
              <th className="p-4 text-right">Moderation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {reviews.map((rev) => (
              <tr key={rev._id} className="hover:bg-stone-50/60 transition">
                <td className="p-4 font-bold text-stone-900">{rev.product?.name || 'Delicacy'}</td>
                <td className="p-4">
                  <p className="font-semibold text-stone-900">{rev.name}</p>
                  <p className="text-[11px] text-stone-400">{rev.user?.email}</p>
                </td>
                <td className="p-4">
                  <div className="flex text-turmeric-500">
                    {[...Array(rev.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                </td>
                <td className="p-4 max-w-sm">
                  {rev.title && <p className="font-semibold text-stone-800">{rev.title}</p>}
                  <p className="text-stone-600 line-clamp-2 leading-relaxed">{rev.comment}</p>
                </td>
                <td className="p-4 text-center">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      rev.isApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'
                    }`}
                  >
                    {rev.isApproved ? 'Live' : 'Hidden'}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => handleToggleApproval(rev._id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      rev.isApproved
                        ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    {rev.isApproved ? 'Hide Review' : 'Approve Review'}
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
