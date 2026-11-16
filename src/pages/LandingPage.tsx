import { ArrowRight, BadgeDollarSign, Handshake, LineChart, PackageCheck, Sprout, Store, Tractor } from 'lucide-react';
import BrandMark from '@/components/BrandMark';
import type { AuthMode } from '@/pages/AuthPage';
import type { UserRole } from '@/types/marketplace';

interface LandingPageProps {
  onStart: (mode: AuthMode, role: UserRole | null) => void;
}

const STEPS = [
  {
    icon: PackageCheck,
    title: 'Publish your harvest',
    text: 'List each crop with the quantity, pickup window, and the price per unit you want.',
  },
  {
    icon: BadgeDollarSign,
    title: 'Receive real offers',
    text: 'Retailers review your listing and send their price and volume. You see every offer in one place.',
  },
  {
    icon: Handshake,
    title: 'Accept and deliver',
    text: 'Accept the offers that work. Arrange pickup and payment directly with the buyer.',
  },
];

const FARMER_POINTS = [
  'Set your own asking price instead of taking whatever the wholesaler offers',
  'See what accepted deals for your crop averaged over the last 90 days',
  'Compare offers side by side and decline the ones that do not fit',
];

const RETAILER_POINTS = [
  'Source fresh produce from growers near your store',
  'Check recent accepted prices before you send an offer',
  'Track every offer, its status, and the farms you are working with',
];

export default function LandingPage({ onStart }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-stone-50">
      <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-stone-50/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <BrandMark />
          <nav className="hidden items-center gap-8 text-sm font-medium text-stone-600 md:flex">
            <a href="#how-it-works" className="transition hover:text-stone-900">How it works</a>
            <a href="#for-farmers" className="transition hover:text-stone-900">For farmers</a>
            <a href="#for-retailers" className="transition hover:text-stone-900">For retailers</a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <button type="button" onClick={() => onStart('signin', null)} className="btn-secondary px-4 py-2.5">
              Sign in
            </button>
            <button type="button" onClick={() => onStart('signup', null)} className="btn-primary hidden px-4 py-2.5 sm:inline-flex">
              Get started
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div className="animate-slide-up">
          <span className="inline-flex items-center gap-2 rounded-full bg-field-100 px-3 py-1.5 text-sm font-semibold text-field-800">
            <Sprout className="h-4 w-4" />
            Direct from farm to retailer
          </span>
          <h1 className="mt-6 text-5xl font-semibold leading-[1.1] text-stone-900 sm:text-6xl">
            Sell your harvest at a price you can count on.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-stone-600">
            FarmLink connects growers directly with grocers, restaurants, and food buyers. Set your price, compare real offers, and skip the middlemen who take the margin.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => onStart('signup', 'farmer')} className="btn-primary px-6 py-3.5">
              <Tractor className="h-4 w-4" />
              I am a farmer
              <ArrowRight className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => onStart('signup', 'retailer')} className="btn-secondary px-6 py-3.5">
              <Store className="h-4 w-4" />
              I am a retailer
            </button>
          </div>
          <p className="mt-6 text-sm text-stone-500">Free to join. No fees to list your first crop.</p>
        </div>

        <div className="relative animate-fade-in">
          <div className="overflow-hidden rounded-3xl shadow-2xl ring-1 ring-stone-900/5">
            <img
              src="https://images.pexels.com/photos/4975357/pexels-photo-4975357.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
              alt="Farmer harvesting fresh organic vegetables in a green field"
              className="aspect-[4/5] w-full object-cover sm:aspect-[5/4]"
            />
          </div>
          <div className="absolute -bottom-6 left-4 right-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xl sm:left-auto sm:right-8 sm:w-72">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-stone-900">New offer received</p>
              <span className="rounded-full bg-harvest-100 px-2.5 py-1 text-xs font-semibold text-harvest-800">Pending</span>
            </div>
            <p className="mt-3 text-sm text-stone-600">Heirloom tomatoes, 400 kg</p>
            <p className="font-display text-2xl font-semibold text-stone-900">$2.85 <span className="text-sm font-normal text-stone-500">per kg</span></p>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-field-700">How it works</p>
            <h2 className="mt-3 text-4xl font-semibold text-stone-900">Three steps from field to shelf</h2>
          </div>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <div key={step.title} className="group rounded-2xl border border-stone-200 bg-stone-50 p-8 transition duration-300 hover:-translate-y-1 hover:border-field-300 hover:bg-white hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-field-600 text-white transition group-hover:scale-105">
                    <step.icon className="h-6 w-6" />
                  </span>
                  <span className="font-display text-3xl font-semibold text-stone-300">0{index + 1}</span>
                </div>
                <h3 className="mt-6 text-2xl font-semibold text-stone-900">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-stone-600">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:py-24">
        <div id="for-farmers" className="rounded-3xl bg-field-900 p-10 text-white lg:p-12">
          <LineChart className="h-8 w-8 text-field-300" />
          <h2 className="mt-6 text-3xl font-semibold">For farmers</h2>
          <p className="mt-3 text-field-100">Keep more of what your harvest is worth.</p>
          <ul className="mt-8 space-y-4">
            {FARMER_POINTS.map((point) => (
              <li key={point} className="flex gap-3 text-field-50">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-harvest-300" />
                {point}
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => onStart('signup', 'farmer')} className="mt-10 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-field-900 transition hover:bg-field-50">
            Start selling <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div id="for-retailers" className="relative overflow-hidden rounded-3xl bg-white ring-1 ring-stone-200">
          <img
            src="https://images.pexels.com/photos/8475202/pexels-photo-8475202.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
            alt="Fresh produce arranged in wooden crates at a grocery store"
            className="h-56 w-full object-cover"
          />
          <div className="p-10 lg:p-12">
            <h2 className="text-3xl font-semibold text-stone-900">For retailers</h2>
            <p className="mt-3 text-stone-600">Fresher supply, with clear pricing from the start.</p>
            <ul className="mt-8 space-y-4">
              {RETAILER_POINTS.map((point) => (
                <li key={point} className="flex gap-3 text-stone-700">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-field-500" />
                  {point}
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => onStart('signup', 'retailer')} className="btn-primary mt-10">
              Find produce <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-stone-500 sm:flex-row sm:px-6 lg:px-8">
          <BrandMark />
          <p>Fair prices for growers. Dependable supply for buyers.</p>
        </div>
      </footer>
    </div>
  );
}
