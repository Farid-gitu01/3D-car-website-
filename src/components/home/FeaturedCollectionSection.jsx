import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, GitCompare, ArrowRight } from 'lucide-react';
import { CARS } from '../../data/cars';
import { CarCard } from '../cars/CarCard';

const CATEGORY_FILTERS = ['All', 'SUV', 'Luxury Sedan', 'Petrol', 'Diesel'];

export function FeaturedCollectionSection({
  compareIds = [],
  onToggleCompare,
  selectedCategory,
  onSelectCategory,
}) {
  const [localCategory, setLocalCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  const activeCategory = selectedCategory ?? localCategory;
  const setCategory = onSelectCategory ?? setLocalCategory;

  const filteredCars = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = CARS.filter((car) => {
      const matchesQuery =
        !q ||
        car.fullName.toLowerCase().includes(q) ||
        car.brand.toLowerCase().includes(q) ||
        car.segment.toLowerCase().includes(q) ||
        car.primaryFuel.toLowerCase().includes(q);

      if (!matchesQuery) return false;

      if (activeCategory === 'All') return true;
      if (activeCategory === 'SUV' || activeCategory === 'Luxury Sedan') {
        return car.category === activeCategory;
      }
      if (activeCategory === 'Petrol') {
        return car.fuelTypes.some((f) => f.toLowerCase().includes('petrol'));
      }
      if (activeCategory === 'Diesel') {
        return car.fuelTypes.some((f) => f.toLowerCase().includes('diesel'));
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.startingPriceLakhs - b.startingPriceLakhs);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.startingPriceLakhs - a.startingPriceLakhs);
    }
    if (sortBy === 'mileage-desc') {
      return [...list].sort((a, b) => b.mileageNumeric - a.mileageNumeric);
    }
    return list;
  }, [activeCategory, searchQuery, sortBy]);

  return (
    <section id="collection" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <span className="font-mono text-xs uppercase tracking-[0.26em] text-[#ff4d1c]">
              Curated 3D Showroom Collection
            </span>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Six Benchmark Automobiles.{' '}
              <span className="text-[#7c8596]">Every Detail Inspectable.</span>
            </h2>
            <p className="text-sm leading-relaxed text-[#9aa3b2] sm:text-base">
              Select any vehicle to enter the interactive 3D showroom with articulated exterior &amp; cabin hotspots, real-time paint finishes, and verified India-market specifications.
            </p>
          </div>

          {compareIds.length >= 2 && (
            <Link
              to="/compare"
              className="inline-flex items-center gap-2.5 self-start rounded-full bg-[#ff4d1c] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-[0_10px_28px_rgba(255,77,28,0.35)] transition hover:bg-[#ff6438]"
            >
              <GitCompare className="h-4 w-4" />
              <span>Compare {compareIds.length} Selected</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {/* Filter, Search & Sort Controls */}
        <div className="mt-10 flex flex-col gap-4 rounded-3xl border border-white/10 bg-[#0d1016]/80 p-4 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORY_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-medium uppercase tracking-[0.1em] transition ${
                  activeCategory === cat
                    ? 'bg-[#ff4d1c] text-white shadow-[0_4px_18px_rgba(255,77,28,0.35)]'
                    : 'border border-white/10 bg-white/[0.03] text-[#9aa3b2] hover:border-white/25 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#646d7d]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search brand, model, fuel..."
                className="w-full rounded-full border border-white/12 bg-black/45 py-2.5 pr-4 pl-10 text-xs text-white placeholder-[#646d7d] outline-none transition focus:border-[#ff4d1c]"
                aria-label="Search featured vehicles"
              />
            </div>

            <div className="relative flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#9aa3b2]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort vehicles"
                className="rounded-full border border-white/12 bg-black/65 px-4 py-2.5 text-xs text-white outline-none transition focus:border-[#ff4d1c]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="mileage-desc">Mileage: Highest First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Cars Grid */}
        {filteredCars.length > 0 ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                isCompared={compareIds.includes(car.id)}
                onToggleCompare={onToggleCompare}
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-white/10 bg-[#0d1016] p-12 text-center">
            <p className="font-display text-xl text-white">No matching vehicles found.</p>
            <p className="mt-2 text-sm text-[#9aa3b2]">
              Try resetting your category filter or search query.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setSearchQuery('');
              }}
              className="mt-5 rounded-full border border-white/20 px-5 py-2 text-xs uppercase tracking-[0.14em] text-white hover:border-[#ff4d1c]"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
