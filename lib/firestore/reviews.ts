// lib/firestore/reviews.ts — Neon-backed Edge API service

export interface ReviewDoc {
  id: string;
  userId?: string;
  userName: string;
  userEmail?: string;
  rating: number; // 1 to 5
  comment: string;
  eventTypeName?: string;
  district?: string;
  approved: boolean;
  createdAt: string;
  updatedAt?: string;
}

export const FALLBACK_REVIEWS: ReviewDoc[] = [];

/**
 * Fetch all approved customer reviews from Neon Edge API.
 */
export async function getApprovedReviews(): Promise<ReviewDoc[]> {
  try {
    const res = await fetch("/api/reviews");
    const data = await res.json();
    if (data.success && Array.isArray(data.reviews)) {
      return data.reviews.map((r: any) => ({
        id: r.id,
        userName: r.author_name || r.userName || "Anonymous",
        rating: r.rating ?? 0,
        comment: r.comment ?? "",
        district: r.district ?? "",
        eventTypeName: r.event_type_name ?? r.eventTypeName ?? "",
        approved: r.approved !== false,
        createdAt: r.created_at ?? r.createdAt ?? "",
      }));
    }
  } catch (err) {
    console.warn("Could not fetch reviews from Neon API:", err);
  }
  return FALLBACK_REVIEWS;
}

/**
 * Real-time listener is not applicable for serverless Edge API;
 * returns an immediate fetch and a no-op unsubscriber.
 */
export function subscribeApprovedReviews(
  onReviews: (reviews: ReviewDoc[]) => void
): () => void {
  getApprovedReviews().then((reviews) => onReviews(reviews));
  return () => {};
}

/**
 * Post a new review to Neon database via Edge API.
 */
export async function submitReview(review: Omit<ReviewDoc, "id" | "createdAt" | "updatedAt">): Promise<{ success: boolean; id?: string; message?: string }> {
  try {
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userName: review.userName,
        rating: review.rating,
        comment: review.comment,
        district: review.district,
        eventTypeName: review.eventTypeName,
        userId: review.userId,
      }),
    });
    const data = await res.json();
    return { success: data.success === true, id: data.id, message: data.message };
  } catch (err) {
    console.error("submitReview error:", err);
    return { success: false, message: "Failed to submit review." };
  }
}
