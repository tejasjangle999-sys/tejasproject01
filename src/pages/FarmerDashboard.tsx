import { useState, type ReactNode } from 'react';
import { AlertCircle, Inbox, Loader2, PackageOpen, Plus, Sprout } from 'lucide-react';
import AppShell from '@/components/AppShell';
import CreateListingModal from '@/components/farmer/CreateListingModal';
import FarmerListingCard from '@/components/farmer/FarmerListingCard';
import ListingOffersModal from '@/components/farmer/ListingOffersModal';
import { useAuth } from '@/contexts/AuthContext';
import { useAsyncData } from '@/hooks/useAsyncData';
import { fetchFarmerListings, fetchPendingOfferCounts, setListingStatus } from '@/lib/api';
import type { Listing, ListingStatus } from '@/types/marketplace';

function StatCard({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
  return (
    <div className="card-base flex items-center gap-4 p-5">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-field-50 text-field-700">{icon}</span>
      <div>
        <p className="text-sm text-stone-500">{label}</p>
        <p className="font-display text-2xl font-semibold text-stone-900">{value}</p>
      </div>
    </div>
  );
}

export default function FarmerDashboard() {
  const { profile, session } = useAuth();
  const userId = session?.user.id ?? '';
  const { data, error, loading, reload } = useAsyncData(async () => {
    const [items, counts] = await Promise.all([fetchFarmerListings(userId), fetchPendingOfferCounts()]);
    return { items, counts };
  }, [userId]);

  const [showCreate, setShowCreate] = useState(false);
  const [activeListing, setActiveListing] = useState<Listing | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [toggleError, setToggleError] = useState<string | null>(null);

  async function toggleStatus(listing: Listing) {
    const next: ListingStatus = listing.status === 'open' ? 'closed' : 'open';
    setToggleError(null);
    setTogglingId(listing.id);
    try {
      await setListingStatus(listing.id, next);
      reload();
    } catch (err) {
      setToggleError(err instanceof Error ? err.message : 'We could not update this listing. Please try again.');
    } finally {
      setTogglingId(null);
    }
  }

  const items = data?.items ?? [];
  const counts = data?.counts ?? {};
  const openCount = items.filter((item) => item.status === 'open').length;
  const awaitingCount = items.reduce((sum, item) => sum + (counts[item.id] ?? 0), 0);

  return (
    <AppShell>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-field-700">Farmer dashboard</p>
          <h1 className="mt-1 text-3xl font-semibold text-stone-900 sm:text-4xl">
            Welcome, {profile?.full_name.split(' ')[0] ?? 'grower'}
          </h1>
          <p className="mt-2 max-w-2xl text-stone-600">
            Publish what you have, set your price, and choose the retailer offers that work for you.
          </p>
        </div>
        <button type="button" onClick={() => setShowCreate(true)} className="btn-primary self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          New listing
        </button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <StatCard label="Open listings" value={openCount} icon={<Sprout className="h-5 w-5" />} />
        <StatCard label="Offers awaiting you" value={awaitingCount} icon={<Inbox className="h-5 w-5" />} />
        <StatCard label="Total listings" value={items.length} icon={<PackageOpen className="h-5 w-5" />} />
      </div>

      {toggleError && (
        <div role="alert" className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{toggleError}</p>
        </div>
      )}

      <section className="mt-10">
        <h2 className="text-2xl font-semibold text-stone-900">Your listings</h2>

        {loading && (
          <div className="mt-6 flex items-center gap-3 text-stone-500">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading your listings...
          </div>
        )}

        {!loading && error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            <p>We could not load your listings. {error}</p>
            <button type="button" onClick={reload} className="mt-2 font-semibold underline">Try again</button>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-field-50 text-field-700">
              <Sprout className="h-7 w-7" />
            </span>
            <h3 className="mt-5 text-xl font-semibold text-stone-900">No listings yet</h3>
            <p className="mt-2 max-w-md text-sm text-stone-600">
              Publish your first crop with an asking price. Retailers browsing the marketplace can send offers straight away.
            </p>
            <button type="button" onClick={() => setShowCreate(true)} className="btn-primary mt-6">
              <Plus className="h-4 w-4" />
              Publish a listing
            </button>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((listing) => (
              <FarmerListingCard
                key={listing.id}
                listing={listing}
                pendingOffers={counts[listing.id] ?? 0}
                toggling={togglingId === listing.id}
                onViewOffers={() => setActiveListing(listing)}
                onToggleStatus={() => toggleStatus(listing)}
              />
            ))}
          </div>
        )}
      </section>

      {showCreate && (
        <CreateListingModal
          defaultLocation={profile?.location ?? ''}
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            reload();
          }}
        />
      )}

      {activeListing && (
        <ListingOffersModal
          listing={activeListing}
          onClose={() => setActiveListing(null)}
          onChanged={reload}
        />
      )}
    </AppShell>
  );
}
