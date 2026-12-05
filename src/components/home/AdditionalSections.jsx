import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Sparkles,
  Layers,
  Compass,
  Tag,
  Star,
  Mail,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import {
  FEATURED_BRANDS,
  POPULAR_CATEGORIES,
  SAMPLE_OFFERS,
  DEMO_REVIEWS,
} from '../../data/cars';

export function AdditionalSections({ onPickCategory }) {
  const [email, setEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    setNewsletterError('');
    setNewsletterSubscribed(true);
  };

  return (
    <div className="space-y-24 pb-24">
      {/* Featured Brands */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-t border-white/10 pt-16 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.24em] text-[#ff4d1c]">
              Partner Marques
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">
              Featured Automotive Brands
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#9aa3b2] sm:text-sm">
            From high-tech urban SUVs to rear-wheel-drive German executive sedans, inspect every flagship marque in real-time 3D.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {FEATURED_BRANDS.map((brand) => (
            <div
              key={brand.name}
              className="metallic-card flex flex-col justify-between rounded-2xl p-5 transition hover:border-white/25"
            >
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ff4d1c]">
                  {brand.modelsCount} {brand.modelsCount === 1 ? 'Model' : 'Models'}
                </span>
                <h3 className="mt-2 font-display text-xl font-semibold text-white">{brand.name}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#9aa3b2]">{brand.tagline}</p>
              </div>
              <a
                href="#collection"
                className="mt-5 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.16em] text-white hover:text-[#ff4d1c]"
              >
                <span>View Lineup</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="font-mono text-xs uppercase tracking-[0.24em] text-[#ff4d1c]">
            Body Styles &amp; Tech
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-white">Popular Categories</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {POPULAR_CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              className="metallic-card group flex flex-col justify-between rounded-3xl p-6 transition hover:border-[#ff4d1c]/45"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-white/12 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#e2e8f0]">
                    {cat.count}
                  </span>
                  <Compass className="h-5 w-5 text-[#ff4d1c]" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold text-white">{cat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9aa3b2]">{cat.subtitle}</p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-white/8 pt-4">
                <span className="font-mono text-[11px] text-[#7c8596]">{cat.highlight}</span>
                <a
                  href="#collection"
                  onClick={() => {
                    if (cat.id === 'SUV' || cat.id === 'Luxury Sedan') {
                      onPickCategory?.(cat.id);
                    } else {
                      onPickCategory?.('All');
                    }
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-white group-hover:text-[#ff4d1c]"
                >
                  <span>Filter</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Velocity */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#12161f] via-[#0b0d12] to-[#07080a] p-8 sm:p-12">
          <div className="hairline-grid pointer-events-none absolute inset-0 opacity-50" />
          <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="font-mono text-xs uppercase tracking-[0.24em] text-[#ff4d1c]">
                Why Choose VELOCITY
              </span>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Built Beyond Flat Dealership Cards.
              </h2>
              <p className="text-sm leading-relaxed text-[#9aa3b2]">
                Every interaction on VELOCITY connects physically-based Three.js rendering with verified vehicle telemetry so buyers evaluate proportions, lighting, and cabin layout before stepping onto a lot.
              </p>
              <Link
                to="/cars/hyundai-creta"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#07080a] transition hover:bg-[#ff4d1c] hover:text-white"
              >
                <span>Launch Creta 3D Showroom</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-2xl border border-white/10 bg-black/45 p-5">
                <Sparkles className="h-5 w-5 text-[#ff4d1c]" />
                <h3 className="mt-3 font-display text-lg font-semibold text-white">
                  Articulated 3D Hotspots
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9aa3b2]">
                  Open doors, lift the bonnet, operate the rear hatch, slide the roof panel, and illuminate LEDs directly on the 3D mesh.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/45 p-5">
                <Layers className="h-5 w-5 text-[#ff4d1c]" />
                <h3 className="mt-3 font-display text-lg font-semibold text-white">
                  Scroll Storytelling Timelines
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9aa3b2]">
                  GSAP ScrollTrigger choreographs camera passes from front grille to cabin cockpit and boot storage.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/45 p-5">
                <ShieldCheck className="h-5 w-5 text-[#ff4d1c]" />
                <h3 className="mt-3 font-display text-lg font-semibold text-white">
                  Verified Spec Transparency
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9aa3b2]">
                  Side-by-side comparison across India ex-showroom pricing, engines, dimensions, and ADAS suites without inflated claims.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/45 p-5">
                <Compass className="h-5 w-5 text-[#ff4d1c]" />
                <h3 className="mt-3 font-display text-lg font-semibold text-white">
                  Adaptive WebGL Performance
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9aa3b2]">
                  Respects reduced-motion settings, scales pixel ratios to device capability, and provides static WebGL fallbacks.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Automotive Offers (Sample) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.24em] text-[#ff4d1c]">
              Illustrative Showroom Benefits
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">
              Latest Automotive Offers
            </h2>
          </div>
          <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-amber-300">
            Sample / Illustrative Data
          </span>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {SAMPLE_OFFERS.map((offer) => (
            <div key={offer.id} className="metallic-card rounded-3xl p-6">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-amber-300">
                <Tag className="h-3.5 w-3.5" />
                <span>{offer.badge}</span>
              </div>
              <h3 className="mt-4 font-display text-xl font-bold text-white">{offer.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9aa3b2]">{offer.description}</p>
              <p className="mt-4 border-t border-white/8 pt-3 font-mono text-xs text-[#d4dae5]">
                {offer.highlight}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Customer Reviews (Demo Content) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.24em] text-[#ff4d1c]">
              Platform Feedback
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">Customer Reviews</h2>
          </div>
          <span className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#b7c0cf]">
            Demo Testimonials
          </span>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {DEMO_REVIEWS.map((review) => (
            <blockquote
              key={review.id}
              className="metallic-card flex flex-col justify-between rounded-3xl p-6"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-1 text-[#ff4d1c]">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#646d7d]">
                    Demo Review
                  </span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#d4dae5]">“{review.quote}”</p>
              </div>
              <footer className="mt-5 border-t border-white/8 pt-4">
                <div className="font-medium text-white">{review.author}</div>
                <div className="font-mono text-[11px] text-[#7c8596]">
                  {review.role} · {review.vehicle}
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Newsletter Subscription */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="metallic-card flex flex-col justify-between gap-8 rounded-3xl p-8 lg:flex-row lg:items-center lg:p-10">
          <div className="max-w-xl space-y-2">
            <span className="font-mono text-xs uppercase tracking-[0.24em] text-[#ff4d1c]">
              VELOCITY Dispatch
            </span>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Receive New 3D Showroom Releases
            </h2>
            <p className="text-sm text-[#9aa3b2]">
              Stay updated when new interactive vehicle models, trim comparisons, and studio allocations arrive. (Frontend demo preview — no external email list is stored.)
            </p>
          </div>

          <div className="w-full max-w-md">
            {newsletterSubscribed ? (
              <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4 text-sm text-emerald-200">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                <span>
                  Preview confirmed for <strong>{email}</strong>. No external transmission occurred in this frontend demo.
                </span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="space-y-2">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <Mail className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#646d7d]" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      aria-label="Email address for newsletter"
                      className="w-full rounded-full border border-white/15 bg-black/55 py-3 pr-4 pl-11 text-sm text-white placeholder-[#646d7d] outline-none transition focus:border-[#ff4d1c]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-[#ff4d1c] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#ff6438]"
                  >
                    Subscribe
                  </button>
                </div>
                {newsletterError && (
                  <p className="pl-3 text-xs text-rose-400">{newsletterError}</p>
                )}
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
