/* Android-only viewport adapter. It preserves the original Classic UI canvas
   and its event handlers while fitting the complete fixed-width layout into
   the phone's safe landscape width. */

export const CLASSIC_CANVAS_WIDTH = 1650;
export const CLASSIC_CANVAS_HEIGHT = 806;

export function classicScale(viewportWidth, canvasWidth = CLASSIC_CANVAS_WIDTH) {
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0) return 1;
  if (!Number.isFinite(canvasWidth) || canvasWidth <= 0) throw new RangeError("canvasWidth must be positive");
  return Math.min(1, Math.max(0.25, (viewportWidth - 8) / canvasWidth));
}

function installAndroidLayout() {
  const root = document.documentElement;

  const fit = () => {
    const width = root.clientWidth || window.innerWidth;
    const scale = classicScale(width);
    root.style.setProperty("--android-classic-scale", scale.toFixed(5));
    root.style.setProperty("--android-classic-page-height", `${Math.ceil(CLASSIC_CANVAS_HEIGHT * scale + 52)}px`);
  };

  fit();
  window.addEventListener("resize", fit, {passive: true});
  window.addEventListener("orientationchange", fit, {passive: true});

  if (window.ResizeObserver) new ResizeObserver(fit).observe(root);
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installAndroidLayout, {once: true});
  } else {
    installAndroidLayout();
  }
}
