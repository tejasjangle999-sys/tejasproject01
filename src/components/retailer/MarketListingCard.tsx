import { CalendarDays, MapPin, Send, Check } from 'lucide-react';
import { formatCalendarDate, formatMoney, formatQuantity } from '@/lib/format';
import { CATEGORY_OPTIONS, type Listing } from '@/types/marketplace';

interface MarketListingCardProps {
  listing: Listing;
  pendingOfferSent: boolean;
  onMakeOffer: () => void;
}

export default function MarketListingCard({ listing, pendingOfferSent, onMakeOffer }: MarketListingCardProps) {
  const categoryLabel = CATEGORY_OPTIONS.find((option) => option.value === listing.category)?.label ?? listing.category;

  return (
    <article className="card-base flex flex-col p-6 transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-field-700">{categoryLabel}</p>
          <h3 className="mt-1 truncate text-xl font-semibold text-stone-900">{listing.crop}</h3>
          <p className="mt-1 truncate text-sm text-stone-500">{listing.farmer?.business_name ?? 'Local farm'}</p>
        </div>
        <div className="text-right">
          <p className="font-display text-2xl font-semibold text-stone-900">{formatMoney(listing.asking_price)}</p>
          <p className="text-xs text-stone-500">per {listing.unit}</p>
        </div>
      </div>

      {listing.description && <p className="mt-4 line-clamp-2 text-sm text-stone-600">{listing.description}</p>}

      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm text-stone-600">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-stone-800">{formatQuantity(listing.quantity)}</span>
          <span>{listing.unit} available</span>
        </div>
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-stone-400" />
          <span>From {formatCalendarDate(listing.available_from)}</span>
        </div>
        <div className="col-span-2 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-stone-400" />
          <span className="truncate">{listing.location || listing.farmer?.location || 'Location not shared'}</span>
        </div>
      </dl>

      <div className="mt-6 border-t border-stone-100 pt-5">
        {pendingOfferSent ? (
          <div className="flex items-center justify-center gap-2 rounded-xl bg-harvest-50 px-4 py-3 text-sm font-semibold text-harvest-800">
            <Check className="h-4 w-4" />
            Offer awaiting response
          </div>
        ) : (
          <button type="button" onClick={onMakeOffer} className="btn-primary w-full">
            <Send className="h-4 w-4" />
            Make an offer
          </button>
        )}
      </div>
    </article>
  );
}
