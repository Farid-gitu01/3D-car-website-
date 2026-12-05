import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Compass, Gauge, Sparkles } from 'lucide-react';
import { DrivingHeroScene } from '../../three/scenes/DrivingHeroScene';
import { detectWebGLSupport } from '../../utils/webgl';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { useDevicePerformance } from '../../hooks/useDevicePerformance';
import { WebGLFallback } from '../common/WebGLFallback';

gsap.registerPlugin(ScrollTrigger);

const CAMERA_BEATS = [
  { threshold: 0.0, code: '01', label: 'Launch Pursuit · Rear 3/4' },
  { threshold: 0.25, code: '02', label: 'Dynamic Rolling Profile' },
  { threshold: 0.55, code: '03', label: 'Aero Front Intake Pursuit' },
  { threshold: 0.8, code: '04', label: 'Elevated Horizon Reveal' },
];

export function HeroDrivingSection() {
  const sectionRef = useRef(null);
  const canvasContainerRef = useRef(null);
  const sceneRef = useRef(null);

  const prefersReducedMotion = usePrefersReducedMotion();
  const perf = useDevicePerformance();

  const [webglSupported] = useState(() => detectWebGLSupport().supported);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [sceneError, setSceneError] = useState(false);
  const [telemetry, setTelemetry] = useState({ speedKmh: 72, progress: 0 });

  useEffect(() => {
    if (!webglSupported || !canvasContainerRef.current) return undefined;

    const heroScene = new DrivingHeroScene(canvasContainerRef.current, {
      maxDpr: perf.maxDpr,
      shadowMapSize: perf.shadowMapSize,
      reducedMotion: prefersReducedMotion,
      onLoadProgress: (pct) => setLoadProgress(pct),
      onReady: () => setIsSceneReady(true),
      onError: () => setSceneError(true),
      onTelemetry: (next) => {
        setTelemetry((prev) =>
          Math.abs(prev.speedKmh - next.speedKmh) >= 2 ||
          Math.abs(prev.progress - next.progress) >= 0.015
            ? next
            : prev
        );
      },
    });
    sceneRef.current = heroScene;

    let ctx;
    if (sectionRef.current && !prefersReducedMotion) {
      ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.65,
          onUpdate: (self) => {
            heroScene.setScrollState(self.progress, self.getVelocity());
          },
        });
      }, sectionRef);
    }

    return () => {
      if (ctx) ctx.revert();
      heroScene.dispose();
      sceneRef.current = null;
    };
  }, [webglSupported, perf.maxDpr, perf.shadowMapSize, prefersReducedMotion]);

  const activeBeat = [...CAMERA_BEATS]
    .reverse()
    .find((beat) => telemetry.progress >= beat.threshold) || CAMERA_BEATS[0];

  if (!webglSupported || sceneError) {
    return (
      <section id="driving-hero" className="relative pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-8 max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#ff4d1c]/30 bg-[#ff4d1c]/10 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.22em] text-[#ff4d1c]">
            VELOCITY 3D Platform
          </span>
          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
            Drive Beyond Ordinary.
          </h1>
          <p className="text-base text-[#9aa3b2] sm:text-lg">
            Explore exceptional automobiles through a new dimension of digital discovery.
          </p>
        </div>
        <WebGLFallback />
      </section>
    );
  }

  return (
    <section
      id="driving-hero"
      ref={sectionRef}
      className={`relative ${prefersReducedMotion ? 'h-screen min-h-[680px]' : 'h-[320vh]'}`}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#06070a]">
        {/* Full-bleed Three.js Canvas */}
        <div ref={canvasContainerRef} className="absolute inset-0 h-full w-full" />

        {/* Subtle cinematic vignette overlays for typography legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#06070a]/88 via-[#06070a]/35 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06070a] via-transparent to-[#06070a]/55" />

        {/* Loading indicator without layout shift */}
        {!isSceneReady && (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#06070a]/85 backdrop-blur-md">
            <div className="w-64 space-y-3 text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#ff4d1c]">
                Initializing 3D Road Telemetry
              </p>
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-gradient-to-r from-[#ff4d1c] to-[#e11d48] transition-all duration-200"
                  style={{ width: `${Math.max(12, loadProgress)}%` }}
                />
              </div>
              <p className="font-mono text-xs text-[#9aa3b2]">{loadProgress}% Loaded</p>
            </div>
          </div>
        )}

        {/* Editorial Hero Overlay */}
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-4 pt-24 pb-8 sm:px-6 lg:px-8">
          <div className="max-w-xl pt-4 sm:pt-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3.5 py-1.5 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#ff4d1c]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#e2e8f0]">
                Interactive 3D Highway Experience
              </span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.03] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Drive Beyond <span className="text-[#ff4d1c]">Ordinary.</span>
            </h1>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#b7c0cf] sm:text-base">
              Explore exceptional automobiles through a new dimension of digital discovery.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <a
                href="#collection"
                className="inline-flex items-center gap-2 rounded-full bg-[#ff4d1c] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-[0_12px_32px_rgba(255,77,28,0.42)] transition hover:bg-[#ff6438]"
              >
                <span>Explore Collection</span>
                <ArrowDownRight className="h-4 w-4" />
              </a>
              <Link
                to="/cars/hyundai-creta"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/55 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-md transition hover:border-white/45 hover:bg-white/10"
              >
                <Compass className="h-4 w-4 text-[#ff4d1c]" />
                <span>Discover Your Car</span>
              </Link>
            </div>
          </div>

          {/* Bottom Telemetry Bar */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="glass-panel inline-flex items-center gap-5 rounded-2xl px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <Gauge className="h-5 w-5 text-[#ff4d1c]" />
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#7c8596]">
                    Simulated Velocity
                  </span>
                  <span className="font-mono text-xl font-semibold text-white">
                    {telemetry.speedKmh}{' '}
                    <span className="text-xs font-normal text-[#9aa3b2]">km/h</span>
                  </span>
                </div>
              </div>
              <div className="h-8 w-px bg-white/10" />
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#7c8596]">
                  Camera Angle {activeBeat.code}/04
                </span>
                <span className="text-xs font-medium text-[#e2e8f0]">{activeBeat.label}</span>
              </div>
            </div>

            {!prefersReducedMotion && (
              <div className="glass-panel flex items-center gap-4 rounded-2xl px-4 py-3">
                <div className="flex flex-col">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9aa3b2]">
                    Scroll to Accelerate
                  </span>
                  <div className="mt-1.5 h-1.5 w-36 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full bg-[#ff4d1c] transition-all duration-150"
                      style={{ width: `${Math.max(4, Math.round(telemetry.progress * 100))}%` }}
                    />
                  </div>
                </div>
                <span className="font-mono text-xs text-white">
                  {Math.round(telemetry.progress * 100)}%
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
