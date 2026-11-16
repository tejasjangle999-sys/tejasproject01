import { supabase } from '@/lib/supabase';
import type {
  Listing,
  ListingDraft,
  ListingStatus,
  MarketReference,
  Offer,
  OfferDraft,
  OfferStatus,
  ListingUnit,
} from '@/types/marketplace';

const LISTING_SELECT = '*, farmer:profiles!farmer_id(business_name, location)';

const OFFER_SELECT = [
  '*',
  'retailer:profiles!retailer_id(business_name, location, full_name)',
  'listing:listings!listing_id(crop, unit, category, location, status, asking_price, farmer_id)',
].join(', ');

function requireData<T>(data: T | null, error: { message: string } | null): T {
  if (error) throw new Error(error.message);
  if (data === null) throw new Error('The server returned no data.');
  return data;
}

export async function fetchOpenListings(): Promise<Listing[]> {
  const { data, error } = await supabase
    .from('listings')
    .select(LISTING_SELECT)
    .eq('status', 'open')
    .order('created_at', { ascending: false });
  return requireData(data as Listing[] | null, error);
}

export async function fetchFarmerListings(farmerId: string): Promise<Listing[]> {
  const { data, error } = await supabase
    .from('listings')
    .select(LISTING_SELECT)
    .eq('farmer_id', farmerId)
    .order('created_at', { ascending: false });
  return requireData(data as Listing[] | null, error);
}

export async function createListing(draft: ListingDraft): Promise<void> {
  const { error } = await supabase.from('listings').insert(draft);
  if (error) throw new Error(error.message);
}

export async function setListingStatus(listingId: string, status: ListingStatus): Promise<void> {
  const { error } = await supabase.from('listings').update({ status }).eq('id', listingId);
  if (error) throw new Error(error.message);
}

export async function fetchPendingOfferCounts(): Promise<Record<string, number>> {
  const { data, error } = await supabase.from('offers').select('listing_id, status');
  const rows = requireData(data as { listing_id: string; status: OfferStatus }[] | null, error);
  return rows.reduce<Record<string, number>>((counts, row) => {
    if (row.status === 'pending') counts[row.listing_id] = (counts[row.listing_id] ?? 0) + 1;
    return counts;
  }, {});
}

export async function fetchOffersForListing(listingId: string): Promise<Offer[]> {
  const { data, error } = await supabase
    .from('offers')
    .select(OFFER_SELECT)
    .eq('listing_id', listingId)
    .order('created_at', { ascending: false });
  return requireData(data as unknown as Offer[] | null, error);
}

export async function fetchMyOffers(retailerId: string): Promise<Offer[]> {
  const { data, error } = await supabase
    .from('offers')
    .select(OFFER_SELECT)
    .eq('retailer_id', retailerId)
    .order('created_at', { ascending: false });
  return requireData(data as unknown as Offer[] | null, error);
}

export async function createOffer(draft: OfferDraft): Promise<void> {
  const { error } = await supabase.from('offers').insert(draft);
  if (error) throw new Error(error.message);
}

export async function respondToOffer(offerId: string, status: 'accepted' | 'declined' | 'withdrawn'): Promise<void> {
  const { error } = await supabase.rpc('respond_to_offer', { p_offer_id: offerId, p_status: status });
  if (error) throw new Error(error.message);
}

export async function fetchMarketReference(crop: string, unit: ListingUnit): Promise<MarketReference> {
  const { data, error } = await supabase.rpc('market_price_reference', { p_crop: crop, p_unit: unit });
  const rows = requireData(data as MarketReference[] | null, error);
  return rows[0] ?? { avg_price: null, deal_count: 0 };
}
