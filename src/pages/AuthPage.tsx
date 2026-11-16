import { useState, type FormEvent, type ReactNode } from 'react';
import { AlertCircle, ArrowLeft, Building2, Loader2, Lock, Mail, MapPin, Store, Tractor, User } from 'lucide-react';
import BrandMark from '@/components/BrandMark';
import { useAuth } from '@/contexts/AuthContext';
import type { UserRole } from '@/types/marketplace';

export type AuthMode = 'signin' | 'signup';

interface AuthPageProps {
  initialMode: AuthMode;
  initialRole: UserRole | null;
  onBack: () => void;
}

function friendlyError(message: string): string {
  if (/invalid login credentials/i.test(message)) return 'Email or password is incorrect.';
  if (/already registered/i.test(message)) return 'An account with this email already exists. Try signing in instead.';
  if (/rate limit|too many/i.test(message)) return 'Too many attempts. Please wait a moment and try again.';
  if (/fetch|network/i.test(message)) return 'Network problem. Check your connection and try again.';
  return message;
}

function Field({ label, icon, children }: { label: string; icon: ReactNode; children: ReactNode }) {
  return (
    <div>
      <label className="label-base">{label}</label>
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400">{icon}</span>
        {children}
      </div>
    </div>
  );
}

export default function AuthPage({ initialMode, initialRole, onBack }: AuthPageProps) {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [role, setRole] = useState<UserRole>(initialRole ?? 'farmer');
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [location, setLocation] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSignUp = mode === 'signup';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isSignUp) {
        await signUp({
          email: email.trim(),
          password,
          role,
          fullName: fullName.trim(),
          businessName: businessName.trim(),
          location: location.trim(),
        });
      } else {
        await signIn(email.trim(), password);
      }
    } catch (err) {
      setError(friendlyError(err instanceof Error ? err.message : 'Something went wrong. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <img
          src="https://images.pexels.com/photos/4975357/pexels-photo-4975357.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
          alt="Farmer harvesting fresh vegetables in a green field"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-field-900/90 via-field-900/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-12 text-white">
          <p className="font-display text-3xl leading-snug">
            Fair prices for growers. Dependable supply for the stores that feed their communities.
          </p>
        </div>
      </div>

      <div className="flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <BrandMark />
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-3xl font-semibold text-stone-900 sm:text-4xl">
            {isSignUp ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-2 text-stone-600">
            {isSignUp
              ? 'Join FarmLink to sell directly to buyers or find fresh supply.'
              : 'Sign in to manage your listings and offers.'}
          </p>

          <div className="mt-8 grid grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1" role="tablist">
            {(['signin', 'signup'] as AuthMode[]).map((option) => (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={mode === option}
                onClick={() => {
                  setMode(option);
                  setError(null);
                }}
                className={`rounded-lg py-2.5 text-sm font-semibold transition duration-200 ${
                  mode === option ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-700'
                }`}
              >
                {option === 'signin' ? 'Sign in' : 'Sign up'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {isSignUp && (
              <div>
                <span className="label-base">I am a</span>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'farmer' as UserRole, label: 'Farmer', hint: 'I grow or raise produce', icon: Tractor },
                    { value: 'retailer' as UserRole, label: 'Retailer', hint: 'I buy for my store', icon: Store },
                  ].map(({ value, label, hint, icon: Icon }) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={role === value}
                      onClick={() => setRole(value)}
                      className={`rounded-xl border-2 p-4 text-left transition duration-200 ${
                        role === value
                          ? 'border-field-500 bg-field-50 shadow-sm'
                          : 'border-stone-200 bg-white hover:border-stone-300'
                      }`}
                    >
                      <Icon className={`h-6 w-6 ${role === value ? 'text-field-700' : 'text-stone-400'}`} />
                      <p className="mt-3 font-semibold text-stone-900">{label}</p>
                      <p className="text-xs text-stone-500">{hint}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isSignUp && (
              <>
                <Field label="Your full name" icon={<User className="h-4 w-4" />}>
                  <input
                    className="input-base pl-11"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Jane Smith"
                    required
                    maxLength={100}
                    autoComplete="name"
                  />
                </Field>
                <Field label={role === 'farmer' ? 'Farm name' : 'Business name'} icon={<Building2 className="h-4 w-4" />}>
                  <input
                    className="input-base pl-11"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder={role === 'farmer' ? 'Green Acres Farm' : 'Fresh Market Co.'}
                    required
                    maxLength={120}
                    autoComplete="organization"
                  />
                </Field>
                <Field label="Location" icon={<MapPin className="h-4 w-4" />}>
                  <input
                    className="input-base pl-11"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City, State"
                    maxLength={120}
                    autoComplete="address-level2"
                  />
                </Field>
              </>
            )}

            <Field label="Email" icon={<Mail className="h-4 w-4" />}>
              <input
                type="email"
                className="input-base pl-11"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </Field>

            <Field label="Password" icon={<Lock className="h-4 w-4" />}>
              <input
                type="password"
                className="input-base pl-11"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignUp ? 'At least 6 characters' : 'Your password'}
                required
                minLength={6}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
              />
            </Field>

            {error && (
              <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSignUp ? 'Create account' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
