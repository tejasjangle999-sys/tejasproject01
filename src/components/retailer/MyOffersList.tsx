import { useState } from 'react';
import { AlertCircle, Loader2, Undo2 } from 'lucide-react';
import { OfferStatusPill } from '@/components/StatusPill';
import { respondToOffer } from '@/lib/api';
import { formatMoney, formatQuantity, formatTimestamp } from '@/lib/format';
import type { Offer } from '@/types/marketplace';

interface MyOffersListProps {
  offers: Offer[];
  onChanged: () => void;
  onBrowse: () => void;
}

export default function MyOffersList({ offers, onChanged, onBrowse }: MyOffersListProps) {
  const [busyOfferId, setBusyOfferId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function withdraw(offer: Offer) {
    setActionError(null);
    setBusyOfferId(offer.id);
    try {
      await respondToOffer(offer.id, 'withdrawn');
      onChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'We could not withdraw this offer. Please try again.');
    } finally {
      setBusyOfferId(null);
    }
  }

  if (offers.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
        <h3 className="text-xl font-semibold text-stone-900">No offers sent yet</h3>
        <p className="mt-2 max-w-md text-sm text-stone-600">
          Browse fresh listings from local farms and send a price. Your offers and their status will appear here.
        </p>
        <button type="button" onClick={onBrowse} className="btn-primary mt-6">Browse produce</button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {actionError && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{actionError}</p>
        </div>
      )}
      {offers.map((offer) => {
        const unit = offer.listing?.unit ?? '';
        const busy = busyOfferId === offer.id;
        return (
          <article key={offer.id} className="card-base p-6 transition duration-200 hover:shadow-md">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="truncate text-lg font-semibold text-stone-900">{offer.listing?.crop ?? 'Listing'}</h3>
                <p className="mt-1 text-sm text-stone-500">
                  {formatTimestamp(offer.created_at)}
                  {offer.listing && offer.listing.status === 'closed' ? ' · Listing now closed' : ''}
                </p>
              </div>
              <OfferStatusPill status={offer.status} />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
              <div>
                <p className="text-stone-500">Your price</p>
                <p className="mt-0.5 font-semibold text-stone-900">
                  {formatMoney(offer.price_per_unit)} <span className="font-normal text-stone-500">/ {unit}</span>
                </p>
              </div>
              <div>
                <p className="text-stone-500">Quantity</p>
                <p className="mt-0.5 font-semibold text-stone-900">{formatQuantity(offer.quantity)} {unit}</p>
              </div>
              <div>
                <p className="text-stone-500">Total</p>
                <p className="mt-0.5 font-semibold text-stone-900">{formatMoney(offer.price_per_unit * offer.quantity)}</p>
              </div>
              <div>
                <p className="text-stone-500">Pickup location</p>
                <p className="mt-0.5 truncate font-semibold text-stone-900">{offer.listing ? offer.listing.location || 'Not shared' : '--'}</p>
              </div>
            </div>

            {offer.status === 'accepted' && (
              <p className="mt-5 rounded-xl bg-field-50 p-4 text-sm text-field-800">
                The farmer accepted your offer. Arrange pickup and payment directly with the farm.
              </p>
            )}

            {offer.status === 'pending' && (
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => withdraw(offer)}
                  disabled={busy}
                  className="btn-secondary px-4 py-2"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Undo2 className="h-4 w-4" />}
                  Withdraw offer
                </button>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
