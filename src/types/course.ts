export interface Course {
  course_id: string;
  title: string;
  description_short: string;
  instructor_id: string | null;
  instructor_name: string;
  instructor_expertise_level: string | null;
  duration_weeks: number;
  price_usd: number;
  is_premium: boolean;
  tags: string[];
  rating: number;
  last_updated: string;
  // Client-side local field (retained across refreshes)
  is_enrolled?: boolean;
}

export type SortKey = 'rating' | 'price' | 'duration';
export type SortOrder = 'asc' | 'desc';

export interface FilterState {
  searchQuery: string;
  premiumFilter: 'all' | 'free' | 'premium';
  enrollmentFilter: 'all' | 'enrolled' | 'not_enrolled';
  sortBy: SortKey;
  sortOrder: SortOrder;
}
