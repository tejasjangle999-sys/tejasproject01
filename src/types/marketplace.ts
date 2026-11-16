export type UserRole = 'farmer' | 'retailer';

export type ListingCategory = 'vegetables' | 'fruit' | 'grains' | 'dairy' | 'livestock' | 'herbs' | 'other';

export type ListingUnit = 'kg' | 'lb' | 'ton' | 'crate' | 'bushel' | 'dozen' | 'head';

export type ListingStatus = 'open' | 'closed';

export type OfferStatus = 'pending' | 'accepted' | 'declined' | 'withdrawn';

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  business_name: string;
  location: string;
  created_at: string;
}

export interface Listing {
  id: string;
  farmer_id: string;
  crop: string;
  category: ListingCategory;
  quantity: number;
  unit: ListingUnit;
  asking_price: number;
  available_from: string;
  location: string;
  description: string;
  status: ListingStatus;
  created_at: string;
  farmer: { business_name: string; location: string } | null;
}

export interface Offer {
  id: string;
  listing_id: string;
  retailer_id: string;
  price_per_unit: number;
  quantity: number;
  message: string;
  status: OfferStatus;
  created_at: string;
  responded_at: string | null;
  retailer: { business_name: string; location: string; full_name: string } | null;
  listing: {
    crop: string;
    unit: ListingUnit;
    category: ListingCategory;
    location: string;
    status: ListingStatus;
    asking_price: number;
    farmer_id: string;
  } | null;
}

export interface ListingDraft {
  crop: string;
  category: ListingCategory;
  quantity: number;
  unit: ListingUnit;
  asking_price: number;
  available_from: string;
  location: string;
  description: string;
}

export interface OfferDraft {
  listing_id: string;
  price_per_unit: number;
  quantity: number;
  message: string;
}

export interface MarketReference {
  avg_price: number | null;
  deal_count: number;
}

export const CATEGORY_OPTIONS: { value: ListingCategory; label: string }[] = [
  { value: 'vegetables', label: 'Vegetables' },
  { value: 'fruit', label: 'Fruit' },
  { value: 'grains', label: 'Grains' },
  { value: 'dairy', label: 'Dairy' },
  { value: 'livestock', label: 'Livestock' },
  { value: 'herbs', label: 'Herbs' },
  { value: 'other', label: 'Other' },
];

export const UNIT_OPTIONS: { value: ListingUnit; label: string }[] = [
  { value: 'kg', label: 'per kilogram (kg)' },
  { value: 'lb', label: 'per pound (lb)' },
  { value: 'ton', label: 'per ton' },
  { value: 'crate', label: 'per crate' },
  { value: 'bushel', label: 'per bushel' },
  { value: 'dozen', label: 'per dozen' },
  { value: 'head', label: 'per head' },
];
