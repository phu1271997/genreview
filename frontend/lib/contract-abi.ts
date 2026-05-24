export interface Business {
  id: string;
  name: string;
  category: string;
  website: string;
  owner: string;
  average_rating: number;
  review_count: number;
}

export interface Review {
  review_id: string;
  business_id: string;
  reviewer: string;
  content: string;
  rating: number;
  status: 'APPROVED' | 'REJECTED';
  ai_verdict: 'APPROVED' | 'REJECTED';
  ai_reasoning: string;
  confidence: number;
  authenticity_score: number;
  red_flags: string[];
  timestamp: number;
}

export interface PlatformStats {
  total_businesses: number;
  total_reviews: number;
  total_approved: number;
  total_rejected: number;
}
