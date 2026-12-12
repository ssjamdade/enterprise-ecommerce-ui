export interface Review {
  id: number;
  productId: number;
  userId: number;
  reviewerName: string;
  rating: number;
  title?: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewSummary {
  averageRating: number;
  reviewCount: number;
  ratingBreakdown: Record<string, number>;
  canCurrentUserReview: boolean;
  myReview: Review | null;
}

export interface CreateReviewInput {
  rating: number;
  title?: string;
  comment: string;
}
