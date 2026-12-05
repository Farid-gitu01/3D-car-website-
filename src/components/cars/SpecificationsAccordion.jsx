import React, { useState } from 'react';
import { ChevronDown, Cpu, Ruler, Shield, MonitorPlay, Armchair } from 'lucide-react';

const SPEC_CATEGORIES = [
  { key: 'engine', title: 'Engine, Powertrain & Mileage', icon: Cpu },
  { key: 'dimensions', title: 'Dimensions, Wheelbase & Ground Clearance', icon: Ruler },
  { key: 'safety', title: 'Safety & ADAS Hardware', icon: Shield },
  { key: 'infotainment', title: 'Infotainment & Connected Tech', icon: MonitorPlay },
  { key: 'comfort', title: 'Comfort & Cabin Features', icon: Armchair },
];

export function SpecificationsAccordion({ car }) {
  const [openCategories, setOpenCategories] = useState(['engine', 'dimensions']);

  const toggleCategory = (key) => {
    setOpenCategories((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.24em] text-[#ff4d1c]">
            Technical Datasheet
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            {car.fullName} Specifications
          </h2>
        </div>
        <button
          type="button"
          onClick={() =>
            setOpenCategories((prev) =>
              prev.length === SPEC_CATEGORIES.length ? [] : SPEC_CATEGORIES.map((c) => c.key)
            )
          }
          className="self-start rounded-full border border-white/15 bg-white/5 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-white hover:border-[#ff4d1c]/60"
        >
          {openCategories.length === SPEC_CATEGORIES.length ? 'Collapse All' : 'Expand All'}
        </button>
      </div>

      {/* Top Quick Telemetry Strip */}
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Engine Displacement', value: car.displacement },
          { label: 'Max Power', value: car.powerSummary },
          { label: 'Peak Torque', value: car.torqueSummary },
          { label: 'Transmission', value: car.transmissionSummary },
          { label: 'Fuel & Mileage', value: `${car.primaryFuel} · ${car.mileage}` },
        ].map((stat) => (
          <div key={stat.label} className="metallic-card rounded-2xl p-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7c8596]">
              {stat.label}
            </span>
            <p className="mt-1.5 text-sm font-semibold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Expandable Categories */}
      <div className="mt-8 space-y-3">
        {SPEC_CATEGORIES.map(({ key, title, icon: Icon }) => {
          const isOpen = openCategories.includes(key);
          const rows = car.specs?.[key] || [];
          return (
            <div
              key={key}
              className="overflow-hidden rounded-2xl border border-white/10 bg-[#0e1117]/90 transition"
            >
              <button
                type="button"
                onClick={() => toggleCategory(key)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between px-5 py-4 text-left transition hover:bg-white/[0.03] sm:px-6"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#ff4d1c]/25 bg-[#ff4d1c]/10 text-[#ff4d1c]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="font-display text-lg font-semibold text-white">{title}</span>
                </div>
                <ChevronDown
                  className={`h-5 w-5 text-[#9aa3b2] transition-transform duration-300 ${
                    isOpen ? 'rotate-180 text-[#ff4d1c]' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="border-t border-white/8 bg-black/30 px-5 py-4 sm:px-6">
                  <dl className="divide-y divide-white/6">
                    {rows.map((row) => (
                      <div
                        key={row.label}
                        className="grid gap-1 py-3 sm:grid-cols-12 sm:items-center sm:gap-4"
                      >
                        <dt className="font-mono text-xs uppercase tracking-[0.12em] text-[#9aa3b2] sm:col-span-4">
                          {row.label}
                        </dt>
                        <dd className="text-sm font-medium text-white sm:col-span-8">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-4 font-mono text-[11px] text-[#646d7d]">
        Note: Figures reflect published India-market manufacturer specifications by trim; exact variant availability depends on dealership allocation.
      </p>
    </section>
  );
}
