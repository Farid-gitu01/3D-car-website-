import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  RotateCcw,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff,
  Lightbulb,
  X,
  Info,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { ShowroomScene } from '../../three/scenes/ShowroomScene';
import { CAMERA_VIEWS, SHOWROOM_HOTSPOTS_DATA } from '../../three/cameras/cameraPresets';
import { detectWebGLSupport } from '../../utils/webgl';
import { useDevicePerformance } from '../../hooks/useDevicePerformance';
import { WebGLFallback } from '../common/WebGLFallback';

export function InteractiveShowroomViewer({ car }) {
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const pinElsRef = useRef(new Map());

  const perf = useDevicePerformance();
  const [webglSupported] = useState(() => detectWebGLSupport().supported);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const [activeView, setActiveView] = useState('hero');
  const [selectedColor, setSelectedColor] = useState(car.colors[0]);
  const [activeHotspotId, setActiveHotspotId] = useState(null);
  const [showHotspots, setShowHotspots] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [partState, setPartState] = useState({
    doorLeft: false,
    doorRight: false,
    bonnet: false,
    boot: false,
    sunroof: false,
    headlights: true,
    taillights: true,
    wheelSpin: false,
  });

  const handleSelectHotspot = useCallback((hotspotId) => {
    setActiveHotspotId(hotspotId);
    setActiveView('');
    if (sceneRef.current) {
      const nextState = sceneRef.current.focusHotspot(hotspotId, true);
      if (nextState) setPartState(nextState);
    }
  }, []);

  useEffect(() => {
    setSelectedColor(car.colors[0]);
    setActiveHotspotId(null);
    setActiveView('hero');
    setIsReady(false);
    setLoadProgress(0);
    setLoadError(false);

    if (!webglSupported || !canvasRef.current) return undefined;

    const scene = new ShowroomScene(canvasRef.current, car, {
      maxDpr: perf.maxDpr,
      shadowMapSize: perf.shadowMapSize,
      onLoadProgress: (pct) => setLoadProgress(pct),
      onReady: () => setIsReady(true),
      onError: () => setLoadError(true),
      onHotspotPicked: (hotspotId) => handleSelectHotspot(hotspotId),
      onHotspotPositions: (projected) => {
        for (const item of projected) {
          const el = pinElsRef.current.get(item.id);
          if (!el) continue;
          if (!item.visible) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
          } else {
            el.style.opacity = '1';
            el.style.pointerEvents = 'auto';
            el.style.transform = `translate3d(${item.x}px, ${item.y}px, 0) translate(-50%, -50%)`;
          }
        }
      },
    });
    sceneRef.current = scene;

    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, [car, webglSupported, perf.maxDpr, perf.shadowMapSize, handleSelectHotspot]);

  // Keyboard shortcuts for camera reset & presets
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'r' || e.key === 'R') {
        handleResetView();
      } else if (e.key === 'Escape') {
        setActiveHotspotId(null);
        sceneRef.current?.clearHighlight();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleViewChange = (viewId) => {
    setActiveView(viewId);
    setActiveHotspotId(null);
    sceneRef.current?.setCameraPreset(viewId);
  };

  const handleColorChange = (colorCfg) => {
    setSelectedColor(colorCfg);
    sceneRef.current?.setExteriorColor(colorCfg);
  };

  const handleTogglePart = (key) => {
    if (!sceneRef.current) return;
    const next = sceneRef.current.togglePart(key);
    if (next) setPartState(next);
  };

  const handleResetView = () => {
    setActiveHotspotId(null);
    setActiveView('hero');
    if (sceneRef.current) {
      const next = sceneRef.current.resetAll();
      if (next) setPartState(next);
    }
  };

  const handleToggleFullscreen = async () => {
    if (!wrapperRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await wrapperRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen blocked by browser policy
    }
  };

  const activeHotspot = SHOWROOM_HOTSPOTS_DATA.find((h) => h.id === activeHotspotId) || null;

  if (!webglSupported || loadError) {
    return <WebGLFallback car={car} />;
  }

  return (
    <div
      ref={wrapperRef}
      className={`relative overflow-hidden rounded-3xl border border-white/12 bg-[#07090d] shadow-[0_30px_80px_rgba(0,0,0,0.8)] ${
        isFullscreen ? 'h-screen w-screen rounded-none' : 'h-[560px] sm:h-[640px] lg:h-[700px]'
      }`}
    >
      {/* Interactive Three.js Canvas */}
      <div ref={canvasRef} className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing" />

      {/* 3D Projected Hotspot Markers */}
      {isReady && showHotspots && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {SHOWROOM_HOTSPOTS_DATA.map((hs, idx) => {
            const isSelected = activeHotspotId === hs.id;
            return (
              <button
                key={hs.id}
                type="button"
                ref={(el) => {
                  if (el) pinElsRef.current.set(hs.id, el);
                  else pinElsRef.current.delete(hs.id);
                }}
                onClick={() => handleSelectHotspot(hs.id)}
                style={{ opacity: 0 }}
                className={`group absolute top-0 left-0 flex items-center gap-2 rounded-full border transition-all duration-200 ${
                  isSelected
                    ? 'z-20 border-[#ff4d1c] bg-[#ff4d1c] px-3 py-1.5 text-white shadow-[0_0_24px_rgba(255,77,28,0.7)]'
                    : 'border-white/30 bg-[#090b10]/85 p-1.5 text-white backdrop-blur-md hover:z-20 hover:border-[#ff4d1c] hover:bg-[#ff4d1c] hover:px-3 hover:py-1.5'
                }`}
                aria-label={`Inspect ${hs.label}`}
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full font-mono text-[9px] font-semibold ${
                    isSelected
                      ? 'bg-white text-[#ff4d1c]'
                      : 'bg-[#ff4d1c]/20 text-[#ff4d1c] group-hover:bg-white group-hover:text-[#ff4d1c]'
                  }`}
                >
                  {idx + 1}
                </span>
                <span
                  className={`whitespace-nowrap text-[11px] font-medium ${
                    isSelected ? 'inline' : 'hidden group-hover:inline'
                  }`}
                >
                  {hs.label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Loading Progress Overlay */}
      {!isReady && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#07090d]/90 backdrop-blur-md">
          <div className="w-64 space-y-3 text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#ff4d1c]">
              Loading 3D Showroom Chassis
            </p>
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-[#ff4d1c] transition-all duration-200"
                style={{ width: `${Math.max(10, loadProgress)}%` }}
              />
            </div>
            <p className="font-mono text-xs text-[#9aa3b2]">{loadProgress}%</p>
          </div>
        </div>
      )}

      {/* Top HUD Controls */}
      <div className="pointer-events-none absolute top-4 right-4 left-4 z-20 flex flex-wrap items-start justify-between gap-3">
        {/* Vehicle & Model Reference Disclosure */}
        <div className="pointer-events-auto glass-panel max-w-sm rounded-2xl px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-[#ff4d1c]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white">
              {car.fullName} · Interactive 3D Studio
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-[#9aa3b2]">
            Drag to orbit · Scroll to zoom · Click vehicle parts or pins. Articulated 2-door reference GLB calibrated to {car.brand} dimensions &amp; finishes.
          </p>
        </div>

        {/* Utility Buttons */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHotspots((prev) => !prev)}
            className="glass-panel inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-white transition hover:border-[#ff4d1c]/60"
          >
            {showHotspots ? <Eye className="h-3.5 w-3.5 text-[#ff4d1c]" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>{showHotspots ? 'Hide Pins' : 'Show Pins'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleTogglePart('headlights')}
            className={`glass-panel inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition ${
              partState.headlights ? 'border-[#ff4d1c]/50 text-white' : 'text-[#9aa3b2]'
            }`}
          >
            <Lightbulb className={`h-3.5 w-3.5 ${partState.headlights ? 'text-[#ff4d1c]' : ''}`} />
            <span>Lights</span>
          </button>

          <button
            type="button"
            onClick={handleResetView}
            className="glass-panel inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-white transition hover:border-[#ff4d1c]/60"
            title="Reset Camera & Close All Panels (R)"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#ff4d1c]" />
            <span>Reset</span>
          </button>

          {typeof document !== 'undefined' && document.fullscreenEnabled && (
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="glass-panel inline-flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:border-[#ff4d1c]/60"
              aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Selected Hotspot Info Panel */}
      {activeHotspot && (
        <aside className="pointer-events-auto glass-panel absolute right-4 bottom-24 z-20 w-[calc(100%-2rem)] max-w-sm rounded-3xl p-5 shadow-2xl sm:bottom-24 sm:right-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#ff4d1c]">
                {activeHotspot.zone} Component
              </span>
              <h3 className="mt-1 font-display text-lg font-bold text-white">
                {activeHotspot.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveHotspotId(null);
                sceneRef.current?.clearHighlight();
              }}
              className="rounded-full border border-white/10 p-1.5 text-[#9aa3b2] hover:text-white"
              aria-label="Close component panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-[#b7c0cf]">{activeHotspot.summary}</p>

          <ul className="mt-3 space-y-1.5 border-t border-white/10 pt-3">
            {activeHotspot.specs.map((spec) => (
              <li key={spec} className="flex items-start gap-2 text-xs text-[#e2e8f0]">
                <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ff4d1c]" />
                <span>{spec}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {activeHotspot.toggleKey && (
              <button
                type="button"
                onClick={() => handleTogglePart(activeHotspot.toggleKey)}
                className="flex-1 rounded-full bg-[#ff4d1c] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#ff6438]"
              >
                {partState[activeHotspot.toggleKey]
                  ? activeHotspot.closeLabel
                  : activeHotspot.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => handleViewChange('hero')}
              className="rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-white transition hover:border-white/35"
            >
              Full Car View
            </button>
          </div>
        </aside>
      )}

      {/* Bottom Showroom Bar: Camera Views + Exterior Paint Swatches */}
      <div className="pointer-events-none absolute right-4 bottom-4 left-4 z-20 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Camera Angle Presets */}
        <div className="pointer-events-auto glass-panel flex items-center gap-1 overflow-x-auto rounded-full p-1.5">
          {CAMERA_VIEWS.map((view) => (
            <button
              key={view.id}
              type="button"
              onClick={() => handleViewChange(view.id)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.08em] transition ${
                activeView === view.id
                  ? 'bg-[#ff4d1c] text-white shadow-[0_0_16px_rgba(255,77,28,0.45)]'
                  : 'text-[#b7c0cf] hover:bg-white/10 hover:text-white'
              }`}
            >
              {view.label}
            </button>
          ))}
        </div>

        {/* Exterior Paint Swatches + Quick Articulation */}
        <div className="pointer-events-auto glass-panel flex flex-wrap items-center gap-3 rounded-full px-4 py-2">
          <div className="flex items-center gap-2">
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-[#9aa3b2] sm:inline">
              {selectedColor.name}
            </span>
            <div className="flex items-center gap-1.5">
              {car.colors.map((c) => {
                const active = selectedColor.name === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleColorChange(c)}
                    title={c.name}
                    aria-label={`Select exterior color ${c.name}`}
                    className={`h-5 w-5 rounded-full border transition-transform ${
                      active
                        ? 'scale-125 border-[#ff4d1c] ring-2 ring-[#ff4d1c]/50'
                        : 'border-white/30 hover:scale-110'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
          </div>

          <div className="h-4 w-px bg-white/15" />

          {/* Quick Articulation Pills */}
          <div className="flex items-center gap-1.5">
            {[
              { key: 'doorLeft', label: 'Door' },
              { key: 'bonnet', label: 'Bonnet' },
              { key: 'boot', label: 'Boot' },
              { key: 'sunroof', label: 'Roof' },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleTogglePart(item.key)}
                className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition ${
                  partState[item.key]
                    ? 'bg-[#ff4d1c]/25 text-[#ff4d1c] border border-[#ff4d1c]/50'
                    : 'bg-white/5 text-[#b7c0cf] border border-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Subtle Bottom-Left Hint */}
      {!activeHotspot && (
        <div className="pointer-events-none absolute bottom-20 left-5 z-10 hidden items-center gap-2 text-[11px] text-[#7c8596] md:flex">
          <Info className="h-3.5 w-3.5 text-[#ff4d1c]" />
          <span>Click any hotspot pin or car panel to inspect &amp; animate</span>
        </div>
      )}
    </div>
  );
}
