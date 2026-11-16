import { CalendarDays, Loader2, MapPin, MessageSquareQuote, Package, Pause, Play, Tag } from 'lucide-react';
import { ListingStatusPill } from '@/components/StatusPill';
import { formatCalendarDate, formatMoney, formatQuantity } from '@/lib/format';
import { CATEGORY_OPTIONS, type Listing } from '@/types/marketplace';

interface FarmerListingCardProps {
  listing: Listing;
  pendingOffers: number;
  toggling: boolean;
  onViewOffers: () => void;
  onToggleStatus: () => void;
}

export default function FarmerListingCard({
  listing,
  pendingOffers,
  toggling,
  onViewOffers,
  onToggleStatus,
}: FarmerListingCardProps) {
  const categoryLabel = CATEGORY_OPTIONS.find((option) => option.value === listing.category)?.label ?? listing.category;
  const isOpen = listing.status === 'open';

  return (
    <article className="card-base flex flex-col p-6 transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-field-700">{categoryLabel}</p>
          <h3 className="mt-1 truncate text-xl font-semibold text-stone-900">{listing.crop}</h3>
        </div>
        <ListingStatusPill status={listing.status} />
      </div>

      <div className="mt-5 flex items-baseline gap-2">
        <span className="font-display text-3xl font-semibold text-stone-900">{formatMoney(listing.asking_price)}</span>
        <span className="text-sm text-stone-500">per unit</span>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm text-stone-600">
        <div className="flex items-center gap-2">
          <Package className="h-4 w-4 text-stone-400" />
          <span>{formatQuantity(listing.quantity)} {listing.unit} available</span>
        </div>
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-stone-400" />
          <span>From {formatCalendarDate(listing.available_from)}</span>
        </div>
        <div className="col-span-2 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-stone-400" />
          <span className="truncate">{listing.location || 'Location not set'}</span>
        </div>
      </dl>

      <div className="mt-6 flex items-center gap-3 border-t border-stone-100 pt-5">
        <button
          type="button"
          onClick={onViewOffers}
          className="btn-secondary flex-1 justify-between px-4 py-2.5"
        >
          <span className="inline-flex items-center gap-2">
            <MessageSquareQuote className="h-4 w-4" />
            View offers
          </span>
          {pendingOffers > 0 && (
            <span className="rounded-full bg-harvest-500 px-2 py-0.5 text-xs font-bold text-white">
              {pendingOffers} new
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={onToggleStatus}
          disabled={toggling}
          aria-label={isOpen ? 'Close listing' : 'Reopen listing'}
          className="btn-secondary px-3 py-2.5"
        >
          {toggling ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : isOpen ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">{isOpen ? 'Close' : 'Reopen'}</span>
        </button>
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-stone-400">
        <Tag className="h-3 w-3" />
        Listed {new Date(listing.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
      </p>
    </article>
  );
}
