import { Loader2, TrendingUp } from 'lucide-react';
import { fetchMarketReference } from '@/lib/api';
import { formatMoney } from '@/lib/format';
import { useAsyncData } from '@/hooks/useAsyncData';
import type { ListingUnit } from '@/types/marketplace';

interface MarketReferenceNoteProps {
  crop: string;
  unit: ListingUnit;
}

export default function MarketReferenceNote({ crop, unit }: MarketReferenceNoteProps) {
  const trimmedCrop = crop.trim();
  const { data, error, loading } = useAsyncData(
    () => fetchMarketReference(trimmedCrop, unit),
    [trimmedCrop, unit],
  );

  if (trimmedCrop.length < 2) return null;

  return (
    <div className="flex items-start gap-3 rounded-xl border border-harvest-200 bg-harvest-50 p-4 text-sm text-harvest-900">
      <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-harvest-600" />
      {loading && (
        <p className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Checking recent deals...
        </p>
      )}
      {!loading && error && <p>Market reference is unavailable right now.</p>}
      {!loading && !error && data && data.avg_price === null && (
        <p>No accepted deals for {trimmedCrop} in the last 90 days yet, so there is no market reference.</p>
      )}
      {!loading && !error && data && data.avg_price !== null && (
        <p>
          Recent accepted deals for {trimmedCrop} averaged{' '}
          <span className="font-semibold">{formatMoney(data.avg_price)}</span> per unit across {data.deal_count}{' '}
          {data.deal_count === 1 ? 'deal' : 'deals'} in the last 90 days.
        </p>
      )}
    </div>
  );
}
