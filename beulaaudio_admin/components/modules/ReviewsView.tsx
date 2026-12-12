'use client';

import React, { useState, useEffect } from 'react';
import { 
  Star, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  Edit2, 
  User 
} from 'lucide-react';
import { formatINR } from '@/lib/finance/money';

interface Review {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  district?: string;
  eventTypeName?: string;
  approved: boolean;
  userId?: string;
  createdAt: string;
}

export function ReviewsView() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    const loadReviews = async () => {
      try {
        const res = await fetch('/api/reviews');
        const data = await res.json();
        if (data.success && Array.isArray(data.reviews)) {
          setReviews(data.reviews.map((r: any) => ({
            id: r.id,
            authorName: r.authorName || r.author_name || 'Anonymous',
            rating: r.rating ?? 0,
            comment: r.comment || '',
            district: r.district || '',
            eventTypeName: r.eventTypeName || r.event_type_name || '',
            approved: r.approved !== false,
            userId: r.userId || r.user_id,
            createdAt: r.createdAt || r.created_at || '',
          })));
        }
      } catch (err) {
        console.error('Failed to load reviews:', err);
      } finally {
        setLoading(false);
      }
    };
    loadReviews();
  }, []);

  const toggleApproval = async (id: string, current: boolean) => {
    setSaving(id);
    try {
      const res = await fetch('/api/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, approved: !current }),
      });
      const data = await res.json();
      if (data.success) {
        setReviews(reviews.map((r) => r.id === id ? { ...r, approved: !current } : r));
      } else {
        alert(data.message || 'Failed to update review');
      }
    } catch (err) {
      alert('Failed to update review');
    } finally {
      setSaving(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this review?')) return;
    try {
      // For free tier simplicity, mark as unapproved instead of hard delete
      const res = await fetch('/api/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, approved: false }),
      });
      const data = await res.json();
      if (data.success) {
        setReviews(reviews.map((r) => r.id === id ? { ...r, approved: false } : r));
      }
    } catch (err) {
      alert('Failed to delete review');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-[#1e2330]">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Star className="w-6 h-6 text-amber-400" />
            <span>Customer Reviews</span>
          </h2>
          <span className="text-xs text-slate-400">Moderate and publish customer feedback</span>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-sm">Loading reviews...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {reviews.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-400 text-sm rounded-2xl bg-[#0c0f17] border border-[#1e2536]">
              No reviews found.
            </div>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="p-5 rounded-2xl bg-[#0e121b] border border-[#1e2536] shadow-xl flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#161b26] border border-white/10 flex items-center justify-center">
                        <User className="w-5 h-5 text-slate-300" />
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-white">{r.authorName}</h3>
                        <span className="text-xs text-slate-400">
                          {r.district ? r.district + ' · ' : ''}{r.eventTypeName || ''}
                        </span>
                      </div>
                    </div>
                    <div className="flex text-amber-400">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span key={star} className={`text-[14px] ${star <= r.rating ? 'text-amber-400' : 'text-zinc-700'}`}>
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    "{r.comment}"
                  </p>
                  <div className="text-[10px] text-slate-500 font-mono uppercase mt-2">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                    r.approved ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                  }`}>
                    {r.approved ? 'Approved' : 'Pending'}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleApproval(r.id, r.approved)}
                      disabled={saving === r.id}
                      className={`w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer transition-colors ${
                        saving === r.id ? 'opacity-50 cursor-not-allowed' : ''
                      } ${r.approved ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/40' : 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/40'}`}
                    >
                      {r.approved ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => handleDelete(r.id)}
                      className="w-8 h-8 rounded-xl bg-[#181f2f] hover:bg-[#232c42] text-slate-400 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
