export interface I18nText {
  id: string;
  en: string;
}

export interface Province {
  _id: string;
  name: I18nText;
  slug: string;
  code: string;
  island: string;
  capital: string;
  description?: I18nText;
  image: string | null;
  placeCount: number;
}

export interface Category {
  _id: string;
  name: I18nText;
  slug: string;
  icon: string;
  order: number;
  description?: I18nText;
  image: string | null;
  isActive: boolean;
  placeCount: number;
}

export interface Facility {
  _id: string;
  name: I18nText;
  slug: string;
  icon: string;
}

export interface TicketPrice {
  label: I18nText;
  price: number;
  currency: string;
  note?: I18nText | null;
}

export interface OpeningHour {
  day: number;
  open: string;
  close: string;
  isClosed: boolean;
}

export interface GalleryImage {
  _id: string;
  placeId: string | { _id: string; name: I18nText; slug: string };
  url: string;
  objectKey: string | null;
  caption?: I18nText;
  order: number;
}

export interface Destination {
  _id: string;
  name: I18nText;
  slug: string;
  thumbnail: { url: string | null; objectKey: string | null; alt?: I18nText };
  shortDescription: I18nText;
  description: I18nText;
  history?: I18nText;
  categoryId: Category | string;
  provinceId: Province | string;
  regency: string;
  district: string | null;
  address: string;
  location: { type: 'Point'; coordinates: [number, number] };
  googleMapsUrl: string | null;
  ticketPrices: TicketPrice[];
  openingHours: OpeningHour[];
  contact: Record<string, string>;
  website: string | null;
  socialMedia: Record<string, string>;
  facilityIds: Facility[] | string[];
  activities: I18nText[];
  tips: I18nText[];
  bestTimeToVisit?: I18nText;
  tags: string[];
  operationalStatus: 'open' | 'temporarily_closed' | 'permanently_closed';
  status: 'draft' | 'published' | 'archived';
  isFeatured: boolean;
  isHiddenGem: boolean;
  ratingAvg: number;
  reviewCount: number;
  viewCount: number;
  createdAt: string;
  gallery?: GalleryImage[];
  similar?: Destination[];
}

export interface Article {
  _id: string;
  title: I18nText;
  slug: string;
  excerpt?: I18nText;
  content: I18nText;
  thumbnail: string | null;
  authorName: string;
  tags: string[];
  relatedPlaceSlugs: string[];
  isPublished: boolean;
  publishedAt: string;
  viewCount: number;
  readingTimeMinutes: number;
  related?: Article[];
}

export interface Review {
  _id: string;
  placeId: string | { _id: string; name: I18nText; slug: string; thumbnail?: Destination['thumbnail'] };
  username: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'admin';
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: PaginationMeta;
}

export interface StatsOverview {
  destinations: number;
  provinces: number;
  categories: number;
  articles: number;
  reviews: number;
  avgRating: number;
}

export interface DashboardStats {
  counts: {
    places: number;
    published: number;
    draft: number;
    articles: number;
    reviews: number;
    totalViews: number;
  };
  latestPlaces: Pick<Destination, '_id' | 'name' | 'slug' | 'status' | 'ratingAvg' | 'createdAt'>[];
  latestReviews: Review[];
  topRated: Pick<Destination, '_id' | 'name' | 'slug' | 'ratingAvg' | 'reviewCount' | 'viewCount'>[];
  byCategory: Pick<Category, '_id' | 'name' | 'slug' | 'icon' | 'placeCount'>[];
}
