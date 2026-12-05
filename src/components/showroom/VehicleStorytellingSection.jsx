import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STORY_CHAPTERS, StorytellingScene } from '../../three/scenes/StorytellingScene';
import { detectWebGLSupport } from '../../utils/webgl';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { useDevicePerformance } from '../../hooks/useDevicePerformance';
import { WebGLFallback } from '../common/WebGLFallback';

gsap.registerPlugin(ScrollTrigger);

export function VehicleStorytellingSection({ car }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);

  const prefersReducedMotion = usePrefersReducedMotion();
  const perf = useDevicePerformance();
  const [webglSupported] = useState(() => detectWebGLSupport().supported);
  const [inView, setInView] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);

  // Lazy mount the second 3D scene only when scrolled near viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || !webglSupported || !canvasRef.current) return undefined;

    const storyScene = new StorytellingScene(canvasRef.current, car, {
      maxDpr: perf.maxDpr,
      shadowMapSize: perf.shadowMapSize,
      onReady: () => setSceneReady(true),
      onBeatChange: (idx) => setActiveBeat(idx),
    });
    sceneRef.current = storyScene;

    let ctx;
    if (sectionRef.current && !prefersReducedMotion) {
      ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.7,
          onUpdate: (self) => {
            storyScene.setProgress(self.progress);
          },
        });
      }, sectionRef);
    }

    return () => {
      if (ctx) ctx.revert();
      storyScene.dispose();
      sceneRef.current = null;
    };
  }, [inView, webglSupported, car, perf.maxDpr, perf.shadowMapSize, prefersReducedMotion]);

  const handleManualChapterClick = (idx) => {
    setActiveBeat(idx);
    const progress = idx / (STORY_CHAPTERS.length - 1);
    sceneRef.current?.setProgress(progress);
  };

  const chapter = STORY_CHAPTERS[activeBeat] || STORY_CHAPTERS[0];

  if (!webglSupported) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <WebGLFallback car={car} compact />
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className={`relative border-t border-white/10 ${
        prefersReducedMotion ? 'py-20' : 'h-[460vh]'
      }`}
    >
      <div
        className={`${
          prefersReducedMotion ? 'relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8' : 'sticky top-0 h-screen w-full overflow-hidden bg-[#06070a]'
        }`}
      >
        <div
          className={`relative overflow-hidden ${
            prefersReducedMotion ? 'h-[520px] rounded-3xl border border-white/10' : 'h-full w-full'
          }`}
        >
          <div ref={canvasRef} className="absolute inset-0 h-full w-full" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#06070a]/88 via-transparent to-[#06070a]/75" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06070a] via-transparent to-[#06070a]/60" />

          {!sceneReady && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[#06070a]/80">
              <span className="font-mono text-xs uppercase tracking-[0.24em] text-[#ff4d1c]">
                Preparing Scroll Sequence…
              </span>
            </div>
          )}

          {/* Storytelling HUD */}
          <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-4 py-20 sm:px-6 lg:px-8">
            <div className="max-w-lg space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#ff4d1c]/35 bg-[#ff4d1c]/10 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-[#ff4d1c]">
                Scroll Discovery · Chapter {chapter.step}/10
              </div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                {chapter.title}
              </h2>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#d4dae5]">
                {chapter.subtitle}
              </p>
              <p className="text-sm leading-relaxed text-[#9aa3b2]">{chapter.description}</p>
            </div>

            {/* 10-Step Progress Rail */}
            <div className="glass-panel flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {STORY_CHAPTERS.map((ch, idx) => (
                  <button
                    key={ch.step}
                    type="button"
                    onClick={() => handleManualChapterClick(idx)}
                    className={`rounded-full px-2.5 py-1 font-mono text-[10px] transition ${
                      idx === activeBeat
                        ? 'bg-[#ff4d1c] text-white'
                        : 'bg-white/5 text-[#7c8596] hover:bg-white/10 hover:text-white'
                    }`}
                    title={ch.title}
                  >
                    {ch.step}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9aa3b2]">
                {prefersReducedMotion
                  ? 'Select chapter to inspect'
                  : 'Scroll to advance cinematic sequence'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
