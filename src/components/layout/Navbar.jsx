import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight, GitCompare } from 'lucide-react';
import { BrandMark } from '../common/BrandMark';

const NAV_LINKS = [
  { label: 'Showroom', to: '/' },
  { label: 'Collection', to: '/#collection' },
  { label: 'Creta 3D', to: '/cars/hyundai-creta' },
  { label: 'Compare', to: '/compare' },
  { label: 'Concierge', to: '/contact' },
];

export function Navbar({ compareCount = 0 }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-[#07080a]/85 backdrop-blur-xl py-3 shadow-[0_12px_36px_rgba(0,0,0,0.6)]'
          : 'bg-gradient-to-b from-[#07080a]/90 via-[#07080a]/45 to-transparent py-4'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" aria-label="VELOCITY Home" className="shrink-0">
          <BrandMark />
        </Link>

        <nav className="hidden items-center gap-0.5 rounded-full border border-white/10 bg-[#0e1014]/75 px-1.5 py-1 backdrop-blur-md lg:flex">
          {NAV_LINKS.map((item) => {
            const isHash = item.to.includes('#');
            if (isHash) {
              return (
                <a
                  key={item.label}
                  href={item.to}
                  className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-[0.08em] text-[#b4bccb] uppercase transition hover:bg-white/10 hover:text-white"
                >
                  {item.label}
                </a>
              );
            }
            return (
              <NavLink
                key={item.label}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-[0.08em] uppercase transition ${
                    isActive
                      ? 'bg-[#ff4d1c] text-white shadow-[0_0_20px_rgba(255,77,28,0.45)]'
                      : 'text-[#b4bccb] hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <Link
            to="/compare"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/12 bg-white/5 px-3.5 py-2 text-xs font-medium text-[#d4dae5] transition hover:border-white/25 hover:bg-white/10 hover:text-white"
          >
            <GitCompare className="h-3.5 w-3.5 text-[#ff4d1c]" />
            <span>Compare</span>
            {compareCount > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ff4d1c] px-1 font-mono text-[10px] text-white">
                {compareCount}
              </span>
            )}
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#07080a] transition hover:bg-[#ff4d1c] hover:text-white"
          >
            <span>Book Drive</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-white lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0b0d11]/95 px-4 py-5 backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((item) =>
              item.to.includes('#') ? (
                <a
                  key={item.label}
                  href={item.to}
                  className="rounded-xl px-4 py-3 text-sm font-medium uppercase tracking-[0.08em] text-[#d4dae5] hover:bg-white/5 hover:text-white"
                >
                  {item.label}
                </a>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3 text-sm font-medium uppercase tracking-[0.08em] ${
                      isActive ? 'bg-[#ff4d1c]/15 text-[#ff4d1c]' : 'text-[#d4dae5] hover:bg-white/5'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
            <Link
              to="/contact"
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#ff4d1c] px-4 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-white"
            >
              Book a Test Drive
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
