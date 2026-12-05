import React from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../common/BrandMark';
import { CARS } from '../../data/cars';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#050608] pt-16 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <BrandMark />
            <p className="max-w-sm text-sm leading-relaxed text-[#9aa3b2]">
              An interactive 3D automotive showroom and digital discovery platform engineered for realistic lighting, scroll-driven cinematography, and transparent specification comparison.
            </p>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#646d7d]">
              Drive Beyond Ordinary · 3D Commerce Showcase
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-white">
                Showroom Lineup
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#9aa3b2]">
                {CARS.map((car) => (
                  <li key={car.id}>
                    <Link
                      to={`/cars/${car.slug}`}
                      className="transition hover:text-[#ff4d1c]"
                    >
                      {car.fullName}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-white">
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#9aa3b2]">
                <li>
                  <a href="/#driving-hero" className="transition hover:text-white">
                    3D Driving Experience
                  </a>
                </li>
                <li>
                  <a href="/#collection" className="transition hover:text-white">
                    Featured Collection
                  </a>
                </li>
                <li>
                  <Link to="/compare" className="transition hover:text-white">
                    Compare Vehicles
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="transition hover:text-white">
                    Test Drive &amp; Concierge
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-white">
                Disclosures
              </h3>
              <p className="mt-4 text-xs leading-relaxed text-[#7c8596]">
                Ex-showroom prices and ARAI figures reflect published India market specifications. Offers and customer testimonials displayed on this showcase are clearly labelled demo/sample entries. Inquiry forms validate client-side only without live dealer submission.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/8 pt-6 text-xs text-[#646d7d] sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} VELOCITY Automotive Platform. All visual assets &amp; specs presented for interactive showcase.</span>
          <span className="font-mono uppercase tracking-[0.16em] text-[#9aa3b2]">
            Three.js PBR · GSAP ScrollTrigger
          </span>
        </div>
      </div>
    </footer>
  );
}
