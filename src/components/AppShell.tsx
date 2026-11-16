import { LogOut } from 'lucide-react';
import BrandMark from '@/components/BrandMark';
import { useAuth } from '@/contexts/AuthContext';
import type { ReactNode } from 'react';

export default function AppShell({ children }: { children: ReactNode }) {
  const { profile, signOut } = useAuth();
  const isFarmer = profile?.role === 'farmer';

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <BrandMark />
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-stone-900">{profile?.business_name}</p>
              <p className="text-xs text-stone-500">{isFarmer ? 'Farmer account' : 'Retailer account'}</p>
            </div>
            <button
              type="button"
              onClick={() => signOut().catch(() => undefined)}
              className="inline-flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-2 text-sm font-medium text-stone-600 transition hover:border-stone-300 hover:bg-stone-100 hover:text-stone-900"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">{children}</main>
    </div>
  );
}
