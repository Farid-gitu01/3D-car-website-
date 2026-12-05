/**
 * Checks whether WebGL / WebGL2 is available in the current browser context.
 * @returns {{ supported: boolean, webgl2: boolean, rendererInfo: string | null }}
 */
export function detectWebGLSupport() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { supported: false, webgl2: false, rendererInfo: null };
  }

  try {
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    const gl =
      gl2 ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl', { failIfMajorPerformanceCaveat: false });

    if (!gl) {
      return { supported: false, webgl2: false, rendererInfo: null };
    }

    let rendererInfo = null;
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugExt) {
      rendererInfo = gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL);
    }

    const loseExt = gl.getExtension('WEBGL_lose_context');
    if (loseExt) {
      loseExt.loseContext();
    }

    return {
      supported: true,
      webgl2: Boolean(gl2),
      rendererInfo,
    };
  } catch {
    return { supported: false, webgl2: false, rendererInfo: null };
  }
}

/**
 * Formats an INR currency value in Lakhs (e.g. 10.96 -> "₹10.96 Lakh").
 * @param {number} lakhs
 * @returns {string}
 */
export function formatLakhs(lakhs) {
  if (typeof lakhs !== 'number' || Number.isNaN(lakhs)) return 'Price on request';
  return `₹${lakhs.toFixed(2)} Lakh`;
}
