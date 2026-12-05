import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus, X, GitCompare } from 'lucide-react';
import { CARS } from '../data/cars';
import { formatLakhs } from '../utils/webgl';

export function CompareCars({ compareIds = [], onSetCompareIds }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const selectedIds = compareIds.length >= 2 ? compareIds.slice(0, 3) : [CARS[0].id, CARS[4].id];
  const selectedCars = selectedIds
    .map((id) => CARS.find((c) => c.id === id))
    .filter(Boolean);

  const handleSelectSlot = (slotIndex, nextCarId) => {
    const updated = [...selectedIds];
    updated[slotIndex] = nextCarId;
    const unique = Array.from(new Set(updated));
    onSetCompareIds(unique);
  };

  const handleAddThird = () => {
    const unused = CARS.find((c) => !selectedIds.includes(c.id));
    if (unused && selectedIds.length < 3) {
      onSetCompareIds([...selectedIds, unused.id]);
    }
  };

  const handleRemoveSlot = (carId) => {
    if (selectedIds.length <= 2) return;
    onSetCompareIds(selectedIds.filter((id) => id !== carId));
  };

  const findSpec = (car, category, keyword) => {
    const list = car.specs?.[category] || [];
    const found = list.find((item) => item.label.toLowerCase().includes(keyword.toLowerCase()));
    return found ? found.value : '—';
  };

  const comparisonRows = [
    { label: 'Segment', getValue: (c) => c.segment },
    { label: 'Starting Ex-Showroom Price', getValue: (c) => formatLakhs(c.startingPriceLakhs) },
    { label: 'Full Price Range', getValue: (c) => c.priceRange },
    { label: 'Engine / Displacement', getValue: (c) => c.displacement },
    { label: 'Power Output', getValue: (c) => c.powerSummary },
    { label: 'Torque Output', getValue: (c) => c.torqueSummary },
    { label: 'Performance / Calibration', getValue: (c) => c.acceleration },
    { label: 'Transmission', getValue: (c) => c.transmissionSummary },
    { label: 'Drivetrain', getValue: (c) => c.drivetrain },
    { label: 'Fuel Options', getValue: (c) => c.fuelTypes.join(', ') },
    { label: 'ARAI Mileage', getValue: (c) => c.mileage },
    { label: 'Overall Length', getValue: (c) => findSpec(c, 'dimensions', 'length') },
    { label: 'Wheelbase', getValue: (c) => findSpec(c, 'dimensions', 'wheelbase') },
    { label: 'Ground Clearance', getValue: (c) => findSpec(c, 'dimensions', 'ground clearance') },
    { label: 'Boot Space', getValue: (c) => findSpec(c, 'dimensions', 'boot') },
    {
      label: 'Seating Capacity',
      getValue: (c) => (c.seatingCapacity === 7 ? '6 / 7 Seats' : `${c.seatingCapacity} Seats`),
    },
    {
      label: 'Safety & Crash Rating',
      getValue: (c) =>
        (c.specs?.safety || []).map((s) => `${s.label}: ${s.value}`).join(' · '),
    },
    {
      label: 'Infotainment & Tech',
      getValue: (c) =>
        (c.specs?.infotainment || []).map((s) => `${s.label}: ${s.value}`).join(' · '),
    },
    {
      label: 'Comfort Highlights',
      getValue: (c) =>
        (c.specs?.comfort || []).map((s) => `${s.label}: ${s.value}`).join(' · '),
    },
  ];

  return (
    <main className="pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-[#ff4d1c]">
              <GitCompare className="h-3.5 w-3.5" />
              Side-by-Side Matrix
            </span>
            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Compare Vehicles
            </h1>
            <p className="text-sm text-[#9aa3b2] sm:text-base">
              Select two or three vehicles from the VELOCITY collection to evaluate pricing, powertrains, dimensions, safety ratings, and cabin equipment side by side.
            </p>
          </div>

          {selectedCars.length < 3 && (
            <button
              type="button"
              onClick={handleAddThird}
              className="inline-flex items-center gap-2 self-start rounded-full border border-[#ff4d1c]/50 bg-[#ff4d1c]/10 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#ff4d1c]"
            >
              <Plus className="h-4 w-4" />
              <span>Add 3rd Vehicle</span>
            </button>
          )}
        </div>

        {/* Vehicle Slot Selectors */}
        <div
          className={`mt-10 grid gap-4 ${
            selectedCars.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
          }`}
        >
          {selectedCars.map((car, idx) => (
            <div key={`${car.id}-${idx}`} className="metallic-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ff4d1c]">
                  Slot 0{idx + 1}
                </span>
                {selectedCars.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveSlot(car.id)}
                    className="rounded-full p-1 text-[#7c8596] hover:bg-white/10 hover:text-white"
                    aria-label={`Remove ${car.fullName}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <select
                value={car.id}
                onChange={(e) => handleSelectSlot(idx, e.target.value)}
                aria-label={`Select vehicle for slot ${idx + 1}`}
                className="mt-2 w-full rounded-xl border border-white/15 bg-black/55 px-3.5 py-2.5 text-sm font-medium text-white outline-none focus:border-[#ff4d1c]"
              >
                {CARS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.fullName} — {formatLakhs(opt.startingPriceLakhs)}
                  </option>
                ))}
              </select>

              <div className="mt-4 flex items-center justify-between">
                <span className="font-mono text-xs text-[#9aa3b2]">{car.powerSummary}</span>
                <Link
                  to={`/cars/${car.slug}`}
                  className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em] text-white hover:text-[#ff4d1c]"
                >
                  <span>3D Showroom</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Comparison Table */}
        <div className="mt-8 overflow-x-auto rounded-3xl border border-white/10 bg-[#0d1016]/90">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10 bg-black/45">
                <th className="w-56 px-6 py-4 font-mono text-xs uppercase tracking-[0.18em] text-[#9aa3b2]">
                  Specification
                </th>
                {selectedCars.map((car) => (
                  <th
                    key={car.id}
                    className="px-6 py-4 font-display text-lg font-bold text-white"
                  >
                    {car.fullName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-sm">
              {comparisonRows.map((row) => (
                <tr key={row.label} className="transition hover:bg-white/[0.02]">
                  <td className="px-6 py-4 align-top font-mono text-xs uppercase tracking-[0.12em] text-[#9aa3b2]">
                    {row.label}
                  </td>
                  {selectedCars.map((car) => (
                    <td key={`${row.label}-${car.id}`} className="px-6 py-4 align-top text-[#e6ebf3]">
                      {row.getValue(car)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
