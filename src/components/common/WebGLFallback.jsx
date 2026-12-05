import React from 'react';
import { AlertTriangle, MonitorOff } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Fallback view displayed when WebGL hardware acceleration is unavailable or fails to initialize.
 */
export function WebGLFallback({
  title = '3D Hardware Acceleration Unavailable',
  description = 'Your browser or device currently blocks WebGL rendering. You can still inspect full vehicle specifications, compare models, and submit test-drive inquiries.',
  car,
  compact = false,
}) {
  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#14171f] via-[#0b0d12] to-[#07080a] text-center ${
        compact ? 'min-h-[260px] p-6' : 'min-h-[460px] p-8 md:p-12'
      }`}
    >
      <div className="hairline-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative z-10 max-w-lg space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#ff4d1c]/30 bg-[#ff4d1c]/10 text-[#ff4d1c]">
          {compact ? <AlertTriangle className="h-5 w-5" /> : <MonitorOff className="h-6 w-6" />}
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#ff4d1c]">
          WebGL Static Fallback
        </p>
        <h3 className="font-display text-xl font-semibold text-white md:text-2xl">
          {car ? `${car.fullName} — Studio Preview Unavailable` : title}
        </h3>
        <p className="text-sm leading-relaxed text-[#9aa3b2]">{description}</p>
        {car && (
          <div className="mx-auto mt-4 grid max-w-md grid-cols-3 gap-2 rounded-xl border border-white/10 bg-black/40 p-3 text-left font-mono text-xs">
            <div>
              <span className="block text-[10px] text-[#646d7d]">Starting</span>
              <span className="text-white">{car.priceRange.split('–')[0].trim()}</span>
            </div>
            <div>
              <span className="block text-[10px] text-[#646d7d]">Power</span>
              <span className="text-white">{car.powerSummary}</span>
            </div>
            <div>
              <span className="block text-[10px] text-[#646d7d]">Mileage</span>
              <span className="text-white">{car.mileage}</span>
            </div>
          </div>
        )}
        <div className="pt-2">
          <Link
            to="/compare"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-white transition hover:border-[#ff4d1c]/60 hover:bg-[#ff4d1c]/15"
          >
            Compare Specifications
          </Link>
        </div>
      </div>
    </div>
  );
}
