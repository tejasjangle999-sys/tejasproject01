import { Sprout } from 'lucide-react';

export default function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-field-600 text-white shadow-sm">
        <Sprout className="h-5 w-5" />
      </span>
      <span className={`font-display text-xl font-semibold ${light ? 'text-white' : 'text-stone-900'}`}>FarmLink</span>
    </div>
  );
}
