import { useState, type FormEvent } from 'react';
import { AlertCircle, Loader2, Send } from 'lucide-react';
import Modal from '@/components/Modal';
import MarketReferenceNote from '@/components/MarketReferenceNote';
import { createOffer } from '@/lib/api';
import { formatMoney, formatQuantity } from '@/lib/format';
import type { Listing } from '@/types/marketplace';

interface MakeOfferModalProps {
  listing: Listing;
  onClose: () => void;
  onSent: () => void;
}

export default function MakeOfferModal({ listing, onClose, onSent }: MakeOfferModalProps) {
  const [price, setPrice] = useState(listing.asking_price.toString());
  const [quantity, setQuantity] = useState(listing.quantity.toString());
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pricePerUnit = Number(price);
  const quantityValue = Number(quantity);
  const total = pricePerUnit * quantityValue;
  const discount = listing.asking_price > 0 ? ((listing.asking_price - pricePerUnit) / listing.asking_price) * 100 : 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!Number.isFinite(pricePerUnit) || pricePerUnit <= 0) {
      setError('Enter a price greater than zero.');
      return;
    }
    if (!Number.isFinite(quantityValue) || quantityValue <= 0) {
      setError('Enter a quantity greater than zero.');
      return;
    }
    if (quantityValue > listing.quantity) {
      setError(`The farmer only has ${formatQuantity(listing.quantity)} ${listing.unit} available.`);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await createOffer({
        listing_id: listing.id,
        price_per_unit: pricePerUnit,
        quantity: quantityValue,
        message: message.trim(),
      });
      onSent();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not send your offer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      title={`Make an offer on ${listing.crop}`}
      description={`${listing.farmer?.business_name ?? 'This farm'} is asking ${formatMoney(listing.asking_price)} per ${listing.unit}.`}
      onClose={onClose}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <MarketReferenceNote crop={listing.crop} unit={listing.unit} />

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label-base" htmlFor="offer-price">Your price per {listing.unit} (USD)</label>
            <input
              id="offer-price"
              type="number"
              min="0"
              step="0.01"
              className="input-base"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
            {pricePerUnit > 0 && (
              <p className={`mt-1.5 text-xs ${discount > 0 ? 'text-stone-500' : 'text-field-700'}`}>
                {discount > 0
                  ? `${discount.toFixed(1)}% below the asking price`
                  : discount < 0
                    ? `${Math.abs(discount).toFixed(1)}% above the asking price`
                    : 'Matches the asking price'}
              </p>
            )}
          </div>
          <div>
            <label className="label-base" htmlFor="offer-quantity">Quantity ({listing.unit})</label>
            <input
              id="offer-quantity"
              type="number"
              min="0"
              step="any"
              max={listing.quantity}
              className="input-base"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
            <p className="mt-1.5 text-xs text-stone-500">Up to {formatQuantity(listing.quantity)} {listing.unit} available</p>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-stone-50 p-4">
          <span className="text-sm text-stone-600">Total order value</span>
          <span className="font-display text-2xl font-semibold text-stone-900">
            {Number.isFinite(total) && total > 0 ? formatMoney(total) : '--'}
          </span>
        </div>

        <div>
          <label className="label-base" htmlFor="offer-message">Message to the farmer (optional)</label>
          <textarea
            id="offer-message"
            rows={3}
            className="input-base resize-none"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Delivery schedule, volume commitments, or questions about the harvest..."
            maxLength={500}
          />
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Send offer
          </button>
        </div>
      </form>
    </Modal>
  );
}
