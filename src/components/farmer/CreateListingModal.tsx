import { useState, type FormEvent } from 'react';
import { AlertCircle, Loader2, Plus } from 'lucide-react';
import Modal from '@/components/Modal';
import MarketReferenceNote from '@/components/MarketReferenceNote';
import { createListing } from '@/lib/api';
import { CATEGORY_OPTIONS, UNIT_OPTIONS, type ListingCategory, type ListingDraft, type ListingUnit } from '@/types/marketplace';

interface CreateListingModalProps {
  defaultLocation: string;
  onClose: () => void;
  onCreated: () => void;
}

interface FormState {
  crop: string;
  category: ListingCategory;
  quantity: string;
  unit: ListingUnit;
  asking_price: string;
  available_from: string;
  location: string;
  description: string;
}

const todayIso = () => new Date().toLocaleDateString('en-CA');

function toDraft(form: FormState): ListingDraft | string {
  const quantity = Number(form.quantity);
  const askingPrice = Number(form.asking_price);
  if (!Number.isFinite(quantity) || quantity <= 0) return 'Enter a quantity greater than zero.';
  if (!Number.isFinite(askingPrice) || askingPrice <= 0) return 'Enter a price greater than zero.';
  return {
    crop: form.crop.trim(),
    category: form.category,
    quantity,
    unit: form.unit,
    asking_price: askingPrice,
    available_from: form.available_from,
    location: form.location.trim(),
    description: form.description.trim(),
  };
}

export default function CreateListingModal({ defaultLocation, onClose, onCreated }: CreateListingModalProps) {
  const [form, setForm] = useState<FormState>({
    crop: '',
    category: 'vegetables',
    quantity: '',
    unit: 'kg',
    asking_price: '',
    available_from: todayIso(),
    location: defaultLocation,
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const draft = toDraft(form);
    if (typeof draft === 'string') {
      setError(draft);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await createListing(draft);
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not publish your listing. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      title="Publish a new listing"
      description="Set the price you want per unit. Retailers will send offers against it."
      onClose={onClose}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label-base" htmlFor="crop">Crop or product</label>
            <input
              id="crop"
              className="input-base"
              value={form.crop}
              onChange={(e) => update('crop', e.target.value)}
              placeholder="e.g. Heirloom tomatoes"
              required
              maxLength={80}
            />
          </div>
          <div>
            <label className="label-base" htmlFor="category">Category</label>
            <select
              id="category"
              className="input-base"
              value={form.category}
              onChange={(e) => update('category', e.target.value as ListingCategory)}
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-base" htmlFor="available">Available from</label>
            <input
              id="available"
              type="date"
              className="input-base"
              value={form.available_from}
              onChange={(e) => update('available_from', e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label-base" htmlFor="quantity">Quantity available</label>
            <input
              id="quantity"
              type="number"
              min="0"
              step="any"
              className="input-base"
              value={form.quantity}
              onChange={(e) => update('quantity', e.target.value)}
              placeholder="500"
              required
            />
          </div>
          <div>
            <label className="label-base" htmlFor="unit">Sold by</label>
            <select
              id="unit"
              className="input-base"
              value={form.unit}
              onChange={(e) => update('unit', e.target.value as ListingUnit)}
            >
              {UNIT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label-base" htmlFor="price">Your asking price per unit (USD)</label>
            <input
              id="price"
              type="number"
              min="0"
              step="0.01"
              className="input-base"
              value={form.asking_price}
              onChange={(e) => update('asking_price', e.target.value)}
              placeholder="0.00"
              required
            />
          </div>
        </div>

        {form.crop.trim().length >= 2 && <MarketReferenceNote crop={form.crop} unit={form.unit} />}

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label-base" htmlFor="location">Pickup location</label>
            <input
              id="location"
              className="input-base"
              value={form.location}
              onChange={(e) => update('location', e.target.value)}
              maxLength={120}
            />
          </div>
        </div>
        <div>
          <label className="label-base" htmlFor="description">Description (optional)</label>
          <textarea
            id="description"
            rows={3}
            className="input-base resize-none"
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            placeholder="Growing method, grade, packaging, delivery options..."
            maxLength={600}
          />
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Publish listing
          </button>
        </div>
      </form>
    </Modal>
  );
}
