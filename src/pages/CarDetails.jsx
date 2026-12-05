import React, { lazy, Suspense, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, GitCompare, Check, Calendar } from 'lucide-react';
import { CARS, getCarBySlug } from '../data/cars';
import { SpecificationsAccordion } from '../components/cars/SpecificationsAccordion';
import { BookingInquiryForm } from '../components/common/BookingInquiryForm';
import { formatLakhs } from '../utils/webgl';

const InteractiveShowroomViewer = lazy(() =>
  import('../components/showroom/InteractiveShowroomViewer').then((m) => ({
    default: m.InteractiveShowroomViewer,
  }))
);

const VehicleStorytellingSection = lazy(() =>
  import('../components/showroom/VehicleStorytellingSection').then((m) => ({
    default: m.VehicleStorytellingSection,
  }))
);

export function CarDetails({ compareIds = [], onToggleCompare }) {
  const { slug } = useParams();
  const car = getCarBySlug(slug) || CARS[0];
  const isCompared = compareIds.includes(car.id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [car.slug]);

  return (
    <main className="pt-24 pb-20">
      {/* Top Breadcrumb & Model Switcher */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <Link
            to="/#collection"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#9aa3b2] transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 text-[#ff4d1c]" />
            <span>Back to Collection</span>
          </Link>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CARS.map((item) => (
              <Link
                key={item.id}
                to={`/cars/${item.slug}`}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ${
                  item.id === car.id
                    ? 'bg-[#ff4d1c] text-white'
                    : 'border border-white/10 bg-white/5 text-[#9aa3b2] hover:text-white'
                }`}
              >
                {item.brand} {item.model.split(' ')[0]}
              </Link>
            ))}
          </div>
        </div>

        {/* Vehicle Title Header */}
        <div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-2">
            <span className="font-mono text-xs uppercase tracking-[0.24em] text-[#ff4d1c]">
              {car.brand} · {car.segment}
            </span>
            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {car.fullName}
            </h1>
            <p className="text-sm text-[#9aa3b2] sm:text-base">{car.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="rounded-2xl border border-white/10 bg-[#0d1016] px-5 py-3">
              <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#7c8596]">
                Ex-Showroom Starting
              </span>
              <span className="font-display text-2xl font-bold text-white">
                {formatLakhs(car.startingPriceLakhs)}
              </span>
              <span className="block font-mono text-[10px] text-[#9aa3b2]">{car.priceRange}</span>
            </div>

            <button
              type="button"
              onClick={() => onToggleCompare?.(car.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] transition ${
                isCompared
                  ? 'border-[#ff4d1c] bg-[#ff4d1c]/15 text-white'
                  : 'border-white/15 bg-white/5 text-white hover:border-white/35'
              }`}
            >
              {isCompared ? <Check className="h-4 w-4 text-[#ff4d1c]" /> : <GitCompare className="h-4 w-4" />}
              <span>{isCompared ? 'In Comparison' : 'Add to Compare'}</span>
            </button>

            <a
              href="#vehicle-inquiry"
              className="inline-flex items-center gap-2 rounded-full bg-[#ff4d1c] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-[0_10px_28px_rgba(255,77,28,0.38)] transition hover:bg-[#ff6438]"
            >
              <Calendar className="h-4 w-4" />
              <span>Book Test Drive</span>
            </a>
          </div>
        </div>

        {/* Interactive 3D Showroom Viewer (Lazy Loaded) */}
        <div className="mt-8">
          <Suspense
            fallback={
              <div className="flex h-[560px] items-center justify-center rounded-3xl border border-white/10 bg-[#080a0f]">
                <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#ff4d1c]">
                  Loading 3D Showroom Module…
                </span>
              </div>
            }
          >
            <InteractiveShowroomViewer car={car} />
          </Suspense>
        </div>
      </div>

      {/* Scroll-Driven 10-Beat Feature Storytelling */}
      <div className="mt-20">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-20 text-center font-mono text-xs uppercase tracking-[0.2em] text-[#9aa3b2]">
              Loading Scroll Storytelling…
            </div>
          }
        >
          <VehicleStorytellingSection car={car} />
        </Suspense>
      </div>

      {/* Structured Expandable Specifications */}
      <SpecificationsAccordion car={car} />

      {/* Direct Booking & Inquiry Section */}
      <section id="vehicle-inquiry" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl space-y-2">
          <span className="font-mono text-xs uppercase tracking-[0.24em] text-[#ff4d1c]">
            Concierge &amp; Pricing
          </span>
          <h2 className="font-display text-3xl font-bold text-white">
            Schedule a {car.fullName} Experience
          </h2>
          <p className="text-sm text-[#9aa3b2]">
            Request a test drive, callback, on-road pricing breakdown, or connect with a showroom specialist.
          </p>
        </div>
        <BookingInquiryForm defaultCarId={car.id} />
      </section>
    </main>
  );
}
