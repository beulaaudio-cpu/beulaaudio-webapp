"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, MessageSquarePlus, MapPin, Send, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { useAuth } from "../../lib/auth/provider";
import { SpotlightCard } from "../ui/SpotlightCard";

export function ReviewSection() {
  const { user, isAuthModalOpen } = useAuth();

  const [reviews, setReviews] = useState<unknown[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [authorName, setAuthorName] = useState("");
  const [comment, setComment] = useState("");
  const [district, setDistrict] = useState("");
  const [eventType, setEventType] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchReviews() {
      setIsLoading(true);
      try {
        const res = await fetch("/api/reviews", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });
        if (!res.ok) throw new Error("Failed to fetch reviews");
        const data = await res.json();
        if (!cancelled && data.success && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        } else {
          setReviews([]);
        }
      } catch (err) {
        console.error("Reviews fetch error:", err);
        setReviews([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    fetchReviews();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleOpenReviewForm = () => {
    if (!user) {
      window.dispatchEvent(new CustomEvent("beula:auth-required"));
      return;
    }
    setIsFormOpen(true);
    setSubmitSuccess(false);
    setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!comment.trim()) {
      setSubmitError("Please write your review feedback.");
      return;
    }
    if (!authorName.trim()) {
      setSubmitError("Please enter your name.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: authorName.trim(),
          rating,
          comment: comment.trim(),
          district: district.trim() || undefined,
          eventTypeName: eventType.trim() || undefined,
        }),
      });
      const data = await res.json();

      if (data.success && data.review) {
        setSubmitSuccess(true);
        setComment("");
        setAuthorName("");
        setDistrict("");
        setEventType("");
        setRating(5);
        setIsFormOpen(false);
        setSubmitSuccess(false);
        setSubmitError(null);

        const res2 = await fetch("/api/reviews");
        const data2 = await res2.json();
        if (data2.success && Array.isArray(data2.reviews)) {
          setReviews(data2.reviews);
        }
      } else {
        setSubmitError(data.error || "Failed to submit review.");
      }
    } catch (err: any) {
      setSubmitError(err.message || "Failed to submit review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="relative py-28 px-6 sm:px-14 lg:px-16 max-w-7xl mx-auto text-white overflow-hidden">
      {/* Organic ambient glows */}
      <div className="absolute top-1/5 left-0 w-72 h-72 bg-amber-500/10 blur-[80px] rounded-full -z-10" />
      <div className="absolute bottom-1/5 right-0 w-80 h-80 bg-violet-500/10 blur-[80px] rounded-full -z-10" />

      <div className="relative z-10 flex flex-col items-start gap-3 mb-14 border-b border-white/10 pb-8">
        <span className="text-xs uppercase tracking-widest text-amber-400/70 font-mono">Client Voices</span>
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-white leading-tight">
          Reviews
        </h1>
      </div>

      <div className="flex items-center gap-4 mb-16">
        <button
          type="button"
          onClick={handleOpenReviewForm}
          className="relative px-8 py-3 rounded-full bg-amber-400 text-black text-xs font-bold uppercase tracking-wider group transition-all duration-300 active:scale-95 hover:scale-[1.02] shadow-[0_0_15px_rgba(245,158,11,0.3)]"
        >
          <span className="relative z-10 flex items-center gap-2">
            <MessageSquarePlus className="w-4 h-4" />
            <span>WRITE A REVIEW</span>
          </span>
        </button>
      </div>

      <AnimatePresence>
        {isFormOpen && (
          <div
            onClick={() => setIsFormOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-[2rem] border border-amber-400/30 bg-white/5 p-6 sm:p-8 shadow-2xl text-white my-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="text-xs text-amber-400 font-bold block tracking-wider">SHARE YOUR EXPERIENCE</span>
                  <h3 className="font-serif text-2xl text-white mt-1 italic">Add Review</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="p-2 rounded-full border border-white/10 bg-white/5 text-zinc-400 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>
              {submitSuccess ? (
                <div className="py-8 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                  <h4 className="font-serif text-xl text-white italic">Review Submitted</h4>
                  <p className="font-sans text-xs text-zinc-400">Thank you for sharing your experience with Beula Audio!</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-2">Star Rating</label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(null)}
                          className="p-1 text-amber-400 hover:scale-110 transition-transform"
                        >
                          <Star
                            className={`w-6 h-6 ${hoverRating !== null ? hoverRating >= star : rating >= star ? "fill-amber-400 text-amber-400" : "text-zinc-600"}`}
                          />
                        </button>
                      ))}
                      <span className="text-xs text-amber-300 font-bold ml-2">{rating} / 5 Stars</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">Your Name *</label>
                    <input
                      type="text"
                      required
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="e.g. John Doe / Sound Engineer"
                      className="w-full px-4 py-3 rounded-xl border border-white/15 bg-black/60 text-white font-sans text-sm focus:border-amber-400 focus:outline-none transition-colors"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1.5">Event Type</label>
                      <input
                        type="text"
                        value={eventType}
                        onChange={(e) => setEventType(e.target.value)}
                        placeholder="e.g. Wedding Reception / DJ Night"
                        className="w-full px-4 py-3 rounded-xl border border-white/15 bg-black/60 text-white font-sans text-sm focus:border-amber-400 focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1.5">District / City</label>
                      <input
                        type="text"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder="e.g. Chennai / Madurai"
                        className="w-full px-4 py-3 rounded-xl border border-white/15 bg-black/60 text-white font-sans text-sm focus:border-amber-400 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">Your Feedback / Review *</label>
                    <textarea
                      required
                      rows={4}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Describe the sound clarity, lighting atmosphere, and setup quality..."
                      className="w-full px-4 py-3 rounded-xl border border-white/15 bg-black/60 text-white font-sans text-sm focus:border-amber-400 focus:outline-none transition-colors resize-none"
                    />
                  </div>
                  {submitError && (
                    <div className="p-3 rounded-xl border border-red-500/40 bg-red-950/40 text-red-200 flex items-center gap-2.5 text-xs">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}
                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsFormOpen(false)}
                      className="px-5 py-2.5 rounded-full border border-white/20 text-zinc-400 hover:text-white text-xs transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="relative px-7 py-2.5 rounded-full bg-amber-400 text-black text-xs font-bold group transition-all duration-300 disabled:opacity-50 active:scale-95"
                    >
                      <span className="relative z-10 flex items-center gap-2">
                        {isSubmitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        <span>POST REVIEW</span>
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )
      }
      </AnimatePresence>

      {/* Reviews Display Grid */}
      {isLoading ? (
        <div className="p-12 sm:p-16 text-center border border-amber-400/20 rounded-[2rem] bg-gradient-to-b from-white/5 to-black shadow-2xl max-w-2xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-amber-400/10 border border-amber-400/30 flex items-center justify-center mx-auto mb-5 text-amber-400">
            <MessageSquarePlus className="w-8 h-8 animate-spin" />
          </div>
          <h3 className="font-serif text-2xl text-white mb-2 italic">Loading Reviews...</h3>
        </div>
      ) : reviews.length === 0 ? (
        <div className="p-12 sm:p-16 text-center border border-amber-400/20 rounded-[2rem] bg-gradient-to-b from-white/5 to-black shadow-2xl max-w-2xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-amber-400/10 border border-amber-400/30 flex items-center justify-center mx-auto mb-5 text-amber-400">
            <MessageSquarePlus className="w-8 h-8" />
          </div>
          <h3 className="font-serif text-2xl text-white mb-2 italic">Be The First Client Voice</h3>
          <p className="font-sans text-sm text-zinc-400 max-w-md mx-auto mb-8 font-light leading-relaxed">
            Share your concert sound, wedding clarity, or lighting show experience with the Beula Audio stage engineering crew.
          </p>
          <button
            type="button"
            onClick={handleOpenReviewForm}
            className="px-8 py-3.5 rounded-full bg-amber-400 text-black text-xs font-bold uppercase tracking-wider transition-all duration-300 hover:scale-[1.02] active:scale-95"
          >
            Add First Review
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((rev: any, idx: number) => (
            <motion.div
              key={rev.id}
              initial={{ opacity: 0, y: 40, rotate: -1 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -6, transition: { duration: 0.25 } }}
              className="h-full flex flex-col group"
            >
              <div className="p-6 sm:p-7 flex flex-col justify-between flex-1 h-full bg-white/5 border border-white/10 rounded-[1.5rem] hover:bg-white/10 hover:border-white/20 transition-all">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5 border-b border-white/10 pb-4">
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${s <= rev.rating ? "fill-amber-400 text-amber-400" : "text-zinc-800"}`}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-amber-300 ml-1">{rev.rating}/5</span>
                  </div>
                  <div className="relative mb-6">
                    <p className="font-sans text-sm sm:text-base text-zinc-200 leading-relaxed font-light italic">&ldquo;{rev.comment}&rdquo;</p>
                  </div>
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-black font-serif font-bold text-lg shrink-0">
                        {(rev.authorName || "Anonymous").charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-serif text-sm text-white truncate italic">{rev.authorName || "Anonymous"}</h4>
                        <span className="text-xs text-amber-300/80 block truncate">{rev.eventTypeName || "Live Concert Production"}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end shrink-0">
                      {rev.district && (
                        <span className="flex items-center gap-1 text-xs text-zinc-400 font-medium">
                          <MapPin className="w-3 h-3 text-amber-400" />
                          <span>{rev.district}</span>
                        </span>
                      )}
                      <span className="text-xs text-zinc-500 mt-0.5">
                        {new Date(rev.created_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}

export default ReviewSection;
