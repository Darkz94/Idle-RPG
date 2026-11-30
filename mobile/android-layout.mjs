/* Android-only viewport adapter. It preserves the original Classic UI canvas
   and its event handlers while fitting the complete fixed-width layout into
   the phone's safe landscape width. */

export const CLASSIC_CANVAS_WIDTH = 1650;
export const CLASSIC_CANVAS_HEIGHT = 806;
export const CLASSIC_FOOTER_HEIGHT = 52;
export const CLASSIC_VIEWPORT_GUTTER = 8;

export function classicScale(
  viewportWidth,
  viewportHeight = Number.POSITIVE_INFINITY,
  canvasWidth = CLASSIC_CANVAS_WIDTH,
  canvasHeight = CLASSIC_CANVAS_HEIGHT,
) {
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0) return 1;
  if (!Number.isFinite(canvasWidth) || canvasWidth <= 0) throw new RangeError("canvasWidth must be positive");
  if (!Number.isFinite(canvasHeight) || canvasHeight <= 0) throw new RangeError("canvasHeight must be positive");

  const widthScale = (viewportWidth - CLASSIC_VIEWPORT_GUTTER) / canvasWidth;
  const heightScale = Number.isFinite(viewportHeight) && viewportHeight > 0
    ? (viewportHeight - CLASSIC_FOOTER_HEIGHT - CLASSIC_VIEWPORT_GUTTER) / canvasHeight
    : 1;

  return Math.min(1, Math.max(0.25, Math.min(widthScale, heightScale)));
}

function installAndroidLayout() {
  const root = document.documentElement;

  const fit = () => {
    const width = root.clientWidth || window.innerWidth;
    const height = window.visualViewport?.height || root.clientHeight || window.innerHeight;
    const scale = classicScale(width, height);
    root.style.setProperty("--android-classic-scale", scale.toFixed(5));
    root.style.setProperty("--android-classic-page-height", `${Math.ceil(CLASSIC_CANVAS_HEIGHT * scale + CLASSIC_FOOTER_HEIGHT)}px`);
  };

  fit();
  window.addEventListener("resize", fit, {passive: true});
  window.addEventListener("orientationchange", fit, {passive: true});
  window.visualViewport?.addEventListener("resize", fit, {passive: true});

  if (window.ResizeObserver) new ResizeObserver(fit).observe(root);
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installAndroidLayout, {once: true});
  } else {
    installAndroidLayout();
  }
}
