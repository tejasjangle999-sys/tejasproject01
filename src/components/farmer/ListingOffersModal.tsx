import { useState } from 'react';
import { Check, Loader2, Store, X } from 'lucide-react';
import Modal from '@/components/Modal';
import { OfferStatusPill } from '@/components/StatusPill';
import { useAsyncData } from '@/hooks/useAsyncData';
import { fetchOffersForListing, respondToOffer } from '@/lib/api';
import { formatMoney, formatQuantity, formatTimestamp } from '@/lib/format';
import type { Listing, Offer } from '@/types/marketplace';

interface ListingOffersModalProps {
  listing: Listing;
  onClose: () => void;
  onChanged: () => void;
}

export default function ListingOffersModal({ listing, onClose, onChanged }: ListingOffersModalProps) {
  const { data: offers, error, loading, reload } = useAsyncData(
    () => fetchOffersForListing(listing.id),
    [listing.id],
  );
  const [busyOfferId, setBusyOfferId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function respond(offer: Offer, status: 'accepted' | 'declined') {
    setActionError(null);
    setBusyOfferId(offer.id);
    try {
      await respondToOffer(offer.id, status);
      reload();
      onChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'We could not update this offer. Please try again.');
    } finally {
      setBusyOfferId(null);
    }
  }

  return (
    <Modal
      title={`Offers on ${listing.crop}`}
      description={`Your asking price is ${formatMoney(listing.asking_price)} per ${listing.unit}.`}
      onClose={onClose}
      size="lg"
    >
      {loading && (
        <div className="flex items-center justify-center gap-3 py-12 text-stone-500">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading offers...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>We could not load the offers for this listing.</p>
          <button type="button" onClick={reload} className="mt-2 font-semibold underline">Try again</button>
        </div>
      )}

      {!loading && !error && offers && offers.length === 0 && (
        <div className="rounded-xl border border-dashed border-stone-300 p-10 text-center">
          <p className="font-semibold text-stone-800">No offers yet</p>
          <p className="mt-1 text-sm text-stone-500">Retailers who find this listing can send you a price offer.</p>
        </div>
      )}

      {!loading && !error && offers && offers.length > 0 && (
        <ul className="space-y-4">
          {offers.map((offer) => {
            const total = offer.price_per_unit * offer.quantity;
            const busy = busyOfferId === offer.id;
            return (
              <li key={offer.id} className="rounded-2xl border border-stone-200 p-5 transition hover:border-stone-300">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-100 text-stone-600">
                      <Store className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-semibold text-stone-900">{offer.retailer?.business_name ?? 'Retailer'}</p>
                      <p className="text-sm text-stone-500">
                        {offer.retailer?.location || 'Location not shared'} · {formatTimestamp(offer.created_at)}
                      </p>
                    </div>
                  </div>
                  <OfferStatusPill status={offer.status} />
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-stone-50 p-4 text-sm">
                  <div>
                    <p className="text-stone-500">Offered price</p>
                    <p className="mt-0.5 font-semibold text-stone-900">{formatMoney(offer.price_per_unit)}</p>
                  </div>
                  <div>
                    <p className="text-stone-500">Quantity</p>
                    <p className="mt-0.5 font-semibold text-stone-900">{formatQuantity(offer.quantity)} {listing.unit}</p>
                  </div>
                  <div>
                    <p className="text-stone-500">Total value</p>
                    <p className="mt-0.5 font-semibold text-stone-900">{formatMoney(total)}</p>
                  </div>
                </div>

                {offer.message && (
                  <p className="mt-4 rounded-xl border border-stone-200 p-3 text-sm italic text-stone-600">
                    "{offer.message}"
                  </p>
                )}

                {offer.status === 'pending' && (
                  <div className="mt-4 flex gap-3">
                    <button
                      type="button"
                      onClick={() => respond(offer, 'accepted')}
                      disabled={busy}
                      className="btn-primary flex-1 py-2.5"
                    >
                      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                      Accept offer
                    </button>
                    <button
                      type="button"
                      onClick={() => respond(offer, 'declined')}
                      disabled={busy}
                      className="btn-secondary flex-1 py-2.5"
                    >
                      <X className="h-4 w-4" />
                      Decline
                    </button>
                  </div>
                )}

                {offer.status === 'accepted' && (
                  <p className="mt-4 text-sm text-field-800">
                    Accepted. Arrange pickup and payment directly with {offer.retailer?.business_name ?? 'the buyer'}.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {actionError && (
        <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {actionError}
        </p>
      )}
    </Modal>
  );
}
