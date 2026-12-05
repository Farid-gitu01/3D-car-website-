import { useMemo } from 'react';

/**
 * Estimates device graphics tier to scale 3D shadow maps, DPR, and post-effects cleanly.
 * @returns {{ tier: 'high' | 'medium' | 'low', maxDpr: number, shadowMapSize: number, enablePostEffects: boolean }}
 */
export function useDevicePerformance() {
  return useMemo(() => {
    if (typeof window === 'undefined') {
      return { tier: 'medium', maxDpr: 1.5, shadowMapSize: 1024, enablePostEffects: false };
    }

    const cores = navigator.hardwareConcurrency || 4;
    const memory = navigator.deviceMemory || 4;
    const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);

    if (isMobile || cores <= 2 || memory <= 2) {
      return {
        tier: 'low',
        maxDpr: 1.25,
        shadowMapSize: 1024,
        enablePostEffects: false,
      };
    }

    if (cores <= 4 || memory <= 4) {
      return {
        tier: 'medium',
        maxDpr: 1.5,
        shadowMapSize: 1024,
        enablePostEffects: true,
      };
    }

    return {
      tier: 'high',
      maxDpr: Math.min(window.devicePixelRatio || 1, 2),
      shadowMapSize: 2048,
      enablePostEffects: true,
    };
  }, []);
}
