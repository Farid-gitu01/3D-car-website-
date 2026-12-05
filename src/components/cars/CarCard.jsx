import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Fuel, Gauge, GitCompare, Settings2, Users, Check } from 'lucide-react';
import { renderVehicleStudioThumbnail } from '../../three/loaders/studioThumbnailRenderer';
import { formatLakhs } from '../../utils/webgl';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export function CarCard({ car, isCompared = false, onToggleCompare }) {
  const cardRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [thumbnailUrl, setThumbnailUrl] = useState(null);
  const [loadingThumb, setLoadingThumb] = useState(true);
  const [tiltStyle, setTiltStyle] = useState({});

  useEffect(() => {
    let active = true;
    setLoadingThumb(true);
    renderVehicleStudioThumbnail(car)
      .then((url) => {
        if (active) {
          setThumbnailUrl(url);
          setLoadingThumb(false);
        }
      })
      .catch(() => {
        if (active) setLoadingThumb(false);
      });
    return () => {
      active = false;
    };
  }, [car]);

  const handleMouseMove = (e) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTiltStyle({
      transform: `perspective(1000px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(
        2
      )}deg) translateY(-4px)`,
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)',
    });
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={tiltStyle}
      className="group metallic-card relative flex flex-col justify-between overflow-hidden rounded-3xl p-5 transition-all duration-300 ease-out hover:border-[#ff4d1c]/45 sm:p-6"
    >
      {/* Subtle studio rim glow on hover */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-[#ff4d1c]/0 blur-3xl transition-all duration-500 group-hover:bg-[#ff4d1c]/15" />

      {/* Top Metadata Row */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#ff4d1c]">
            {car.brand} · {car.segment}
          </span>
          <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-white">
            {car.model}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => onToggleCompare?.(car.id)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition ${
            isCompared
              ? 'border-[#ff4d1c] bg-[#ff4d1c]/15 text-white'
              : 'border-white/12 bg-white/5 text-[#9aa3b2] hover:border-white/30 hover:text-white'
          }`}
          aria-pressed={isCompared}
          title={isCompared ? 'Remove from comparison' : 'Add to comparison'}
        >
          {isCompared ? <Check className="h-3 w-3 text-[#ff4d1c]" /> : <GitCompare className="h-3 w-3" />}
          <span>{isCompared ? 'Selected' : 'Compare'}</span>
        </button>
      </div>

      {/* 3D Studio Render Preview */}
      <div className="relative my-4 flex h-44 items-center justify-center overflow-hidden rounded-2xl border border-white/6 bg-gradient-to-b from-[#131720] to-[#080a0f]">
        <div className="hairline-grid pointer-events-none absolute inset-0 opacity-45" />
        {thumbnailUrl ? (
          <img
            src={thumbnailUrl}
            alt={`${car.fullName} 3D studio render`}
            className="relative z-10 h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="relative z-10 flex flex-col items-center gap-2 text-center px-4">
            <div
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: car.colors[0].hex }}
            />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7c8596]">
              {loadingThumb ? 'Rendering 3D Studio Preview…' : `${car.fullName} Studio View`}
            </span>
          </div>
        )}

        {/* Color Swatches Preview */}
        <div className="absolute bottom-2.5 left-3 z-20 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/60 px-2.5 py-1 backdrop-blur-md">
          {car.colors.slice(0, 4).map((c) => (
            <span
              key={c.name}
              title={c.name}
              className="h-2.5 w-2.5 rounded-full border border-white/30"
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
        <span className="absolute top-2.5 right-3 z-20 rounded-full border border-white/10 bg-black/60 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-[#b7c0cf] backdrop-blur-md">
          3D Interactive
        </span>
      </div>

      {/* Price & Spec Matrix */}
      <div className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-white/8 pb-3">
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#7c8596]">
              Starting Ex-Showroom
            </span>
            <span className="font-display text-xl font-semibold text-white">
              {formatLakhs(car.startingPriceLakhs)}
            </span>
          </div>
          <span className="font-mono text-xs text-[#9aa3b2]">{car.powerSummary}</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="flex items-center gap-2 rounded-xl border border-white/6 bg-white/[0.02] px-3 py-2">
            <Fuel className="h-3.5 w-3.5 shrink-0 text-[#ff4d1c]" />
            <div className="min-w-0">
              <span className="block text-[10px] text-[#646d7d]">Fuel Type</span>
              <span className="block truncate font-medium text-[#e2e8f0]">{car.primaryFuel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/6 bg-white/[0.02] px-3 py-2">
            <Settings2 className="h-3.5 w-3.5 shrink-0 text-[#ff4d1c]" />
            <div className="min-w-0">
              <span className="block text-[10px] text-[#646d7d]">Transmission</span>
              <span className="block truncate font-medium text-[#e2e8f0]">
                {car.primaryTransmission}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/6 bg-white/[0.02] px-3 py-2">
            <Gauge className="h-3.5 w-3.5 shrink-0 text-[#ff4d1c]" />
            <div className="min-w-0">
              <span className="block text-[10px] text-[#646d7d]">Mileage</span>
              <span className="block truncate font-medium text-[#e2e8f0]">{car.mileage}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/6 bg-white/[0.02] px-3 py-2">
            <Users className="h-3.5 w-3.5 shrink-0 text-[#ff4d1c]" />
            <div className="min-w-0">
              <span className="block text-[10px] text-[#646d7d]">Seating</span>
              <span className="block truncate font-medium text-[#e2e8f0]">
                {car.seatingCapacity === 7 ? '6 / 7 Seats' : `${car.seatingCapacity} Seats`}
              </span>
            </div>
          </div>
        </div>

        <Link
          to={`/cars/${car.slug}`}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white/95 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#07080a] transition hover:bg-[#ff4d1c] hover:text-white"
        >
          <span>Explore Vehicle</span>
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </article>
  );
}
