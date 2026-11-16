import { useMemo, useState } from 'react';
import { AlertCircle, Loader2, Search, Store } from 'lucide-react';
import AppShell from '@/components/AppShell';
import MakeOfferModal from '@/components/retailer/MakeOfferModal';
import MarketListingCard from '@/components/retailer/MarketListingCard';
import MyOffersList from '@/components/retailer/MyOffersList';
import { useAuth } from '@/contexts/AuthContext';
import { useAsyncData } from '@/hooks/useAsyncData';
import { fetchMyOffers, fetchOpenListings } from '@/lib/api';
import { CATEGORY_OPTIONS, type Listing, type ListingCategory, type Offer } from '@/types/marketplace';

type RetailerTab = 'browse' | 'offers';

const TABS: { value: RetailerTab; label: string }[] = [
  { value: 'browse', label: 'Browse produce' },
  { value: 'offers', label: 'My offers' },
];

export default function RetailerMarketplace() {
  const { profile, session } = useAuth();
  const userId = session?.user.id ?? '';
  const { data, error, loading, reload } = useAsyncData(
    async () => {
      const [listings, offers] = await Promise.all([fetchOpenListings(), fetchMyOffers(userId)]);
      return { listings, offers };
    },
    [userId],
  );

  const [tab, setTab] = useState<RetailerTab>('browse');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ListingCategory | 'all'>('all');
  const [activeListing, setActiveListing] = useState<Listing | null>(null);
  const [offerSentNotice, setOfferSentNotice] = useState(false);

  const listings = data?.listings ?? [];
  const offers = data?.offers ?? [];
  const pendingListingIds = useMemo(
    () => new Set(offers.filter((offer: Offer) => offer.status === 'pending').map((offer) => offer.listing_id)),
    [offers],
  );
  const pendingCount = pendingListingIds.size;

  const filteredListings = useMemo(() => {
    const query = search.trim().toLowerCase();
    return listings.filter((listing) => {
      if (category !== 'all' && listing.category !== category) return false;
      if (!query) return true;
      return [listing.crop, listing.farmer?.business_name ?? '', listing.location]
        .some((field) => field.toLowerCase().includes(query));
    });
  }, [listings, search, category]);

  return (
    <AppShell>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-field-700">Retailer marketplace</p>
          <h1 className="mt-1 text-3xl font-semibold text-stone-900 sm:text-4xl">
            Fresh supply from local farms
          </h1>
          <p className="mt-2 max-w-2xl text-stone-600">
            Browse what growers have available, check recent market prices, and send an offer straight to the farm.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-full bg-white px-4 py-2 text-sm text-stone-600 ring-1 ring-stone-200">
          <Store className="h-4 w-4 text-field-600" />
          {profile?.business_name}
        </div>
      </div>

      <div role="tablist" className="mt-8 inline-flex rounded-xl bg-stone-200/60 p-1">
        {TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={tab === item.value}
            onClick={() => setTab(item.value)}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition duration-200 ${
              tab === item.value ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {item.label}
            {item.value === 'offers' && pendingCount > 0 && (
              <span className="rounded-full bg-harvest-500 px-2 py-0.5 text-xs font-bold text-white">{pendingCount}</span>
            )}
          </button>
        ))}
      </div>

      {offerSentNotice && (
        <div role="status" className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-field-200 bg-field-50 p-4 text-sm text-field-800">
          <p>Your offer was sent. The farmer will respond from their dashboard.</p>
          <button type="button" onClick={() => setOfferSentNotice(false)} className="font-semibold underline">Dismiss</button>
        </div>
      )}

      {loading && (
        <div className="mt-10 flex items-center justify-center gap-3 text-stone-500">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading the marketplace...
        </div>
      )}

      {!loading && error && (
        <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <p className="flex items-center gap-2"><AlertCircle className="h-4 w-4" /> We could not load the marketplace. {error}</p>
          <button type="button" onClick={reload} className="mt-2 font-semibold underline">Try again</button>
        </div>
      )}

      {!loading && !error && tab === 'browse' && (
        <section className="mt-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search crops, farms, or places"
                className="input-base pl-11"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {[{ value: 'all' as const, label: 'All' }, ...CATEGORY_OPTIONS].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={category === option.value}
                  onClick={() => setCategory(option.value)}
                  className={`rounded-full px-4 py-2 text-sm font-medium ring-1 ring-inset transition duration-200 ${
                    category === option.value
                      ? 'bg-field-600 text-white ring-field-600'
                      : 'bg-white text-stone-700 ring-stone-300 hover:bg-stone-100'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {filteredListings.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
              <h3 className="text-xl font-semibold text-stone-900">
                {listings.length === 0 ? 'No produce listed yet' : 'No listings match your filters'}
              </h3>
              <p className="mt-2 text-sm text-stone-600">
                {listings.length === 0
                  ? 'New listings from farms will appear here as soon as they are published.'
                  : 'Try a different search or category.'}
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredListings.map((listing) => (
                <MarketListingCard
                  key={listing.id}
                  listing={listing}
                  pendingOfferSent={pendingListingIds.has(listing.id)}
                  onMakeOffer={() => setActiveListing(listing)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {!loading && !error && tab === 'offers' && (
        <section className="mt-8">
          <MyOffersList offers={offers} onChanged={reload} onBrowse={() => setTab('browse')} />
        </section>
      )}

      {activeListing && (
        <MakeOfferModal
          listing={activeListing}
          onClose={() => setActiveListing(null)}
          onSent={() => {
            setActiveListing(null);
            setOfferSentNotice(true);
            setTab('offers');
            reload();
          }}
        />
      )}
    </AppShell>
  );
}
