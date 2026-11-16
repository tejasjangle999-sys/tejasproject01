import { useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import AuthPage, { type AuthMode } from '@/pages/AuthPage';
import FarmerDashboard from '@/pages/FarmerDashboard';
import LandingPage from '@/pages/LandingPage';
import RetailerMarketplace from '@/pages/RetailerMarketplace';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import type { UserRole } from '@/types/marketplace';

interface AuthEntry {
  mode: AuthMode;
  role: UserRole | null;
}

function ProfileUnavailable() {
  const { refreshProfile, signOut } = useAuth();
  const [retrying, setRetrying] = useState(false);

  async function retry() {
    setRetrying(true);
    await refreshProfile();
    setRetrying(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-50 px-6">
      <div className="card-base max-w-md p-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-harvest-100 text-harvest-700">
          <AlertTriangle className="h-6 w-6" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold text-stone-900">We could not load your account</h1>
        <p className="mt-2 text-sm text-stone-600">
          Your sign-in worked, but your farm or business details did not load. Try again in a moment.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button type="button" onClick={retry} disabled={retrying} className="btn-primary">
            {retrying && <Loader2 className="h-4 w-4 animate-spin" />}
            Try again
          </button>
          <button type="button" onClick={() => signOut().catch(() => undefined)} className="btn-secondary">
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

function AppRoutes() {
  const { session, profile, loading } = useAuth();
  const [authEntry, setAuthEntry] = useState<AuthEntry | null>(null);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 text-stone-500">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!session) {
    if (!authEntry) {
      return <LandingPage onStart={(mode, role) => setAuthEntry({ mode, role })} />;
    }
    return (
      <AuthPage
        initialMode={authEntry.mode}
        initialRole={authEntry.role}
        onBack={() => setAuthEntry(null)}
      />
    );
  }

  if (!profile) return <ProfileUnavailable />;

  return profile.role === 'farmer' ? <FarmerDashboard /> : <RetailerMarketplace />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
