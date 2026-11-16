import type { ListingStatus, OfferStatus } from '@/types/marketplace';

const OFFER_STYLES: Record<OfferStatus, { label: string; className: string }> = {
  pending: { label: 'Awaiting response', className: 'bg-harvest-100 text-harvest-800 ring-harvest-300' },
  accepted: { label: 'Accepted', className: 'bg-field-100 text-field-800 ring-field-300' },
  declined: { label: 'Declined', className: 'bg-red-50 text-red-700 ring-red-200' },
  withdrawn: { label: 'Withdrawn', className: 'bg-stone-100 text-stone-600 ring-stone-300' },
};

const LISTING_STYLES: Record<ListingStatus, { label: string; className: string }> = {
  open: { label: 'Open', className: 'bg-field-100 text-field-800 ring-field-300' },
  closed: { label: 'Closed', className: 'bg-stone-100 text-stone-600 ring-stone-300' },
};

export function OfferStatusPill({ status }: { status: OfferStatus }) {
  const style = OFFER_STYLES[status];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style.className}`}>
      {style.label}
    </span>
  );
}

export function ListingStatusPill({ status }: { status: ListingStatus }) {
  const style = LISTING_STYLES[status];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style.className}`}>
      {style.label}
    </span>
  );
}
