/* Android-only viewport adapter. It preserves the original Classic UI canvas
   and its event handlers while fitting the complete fixed-width layout into
   the phone's safe landscape width. */

// Android uses a denser presentation canvas so the same Classic controls can
// be fitted at a larger physical size on landscape phones. The game DOM and
// its handlers remain unchanged.
export const CLASSIC_CANVAS_WIDTH = 2100;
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

  const installMessageDrawer = () => {
    const panel = document.getElementById("message_log_div");
    if (!panel || document.getElementById("android_message_toggle")) return;

    const toggle = document.createElement("button");
    toggle.id = "android_message_toggle";
    toggle.type = "button";
    const initiallyExpanded = !panel.classList.contains("android-log-collapsed");
    toggle.setAttribute("aria-expanded", String(initiallyExpanded));
    toggle.setAttribute("aria-controls", "message_box_div message_controls");
    toggle.textContent = initiallyExpanded ? "Messages −" : "Messages +";
    toggle.addEventListener("click", () => {
      const expanded = panel.classList.toggle("android-log-collapsed") === false;
      toggle.setAttribute("aria-expanded", String(expanded));
      toggle.textContent = expanded ? "Messages −" : "Messages +";
    });
    panel.insertBefore(toggle, panel.firstChild);
  };

  installMessageDrawer();
  document.addEventListener("DOMContentLoaded", installMessageDrawer, {once:true});

  // Desktop hover handlers place tooltips from mousemove events. Android taps
  // can arrive without mousemove, leaving those fixed overlays at (0, 0).
  // After the WebView applies its sticky :hover state, move the active tooltip
  // beside the touch and clamp it to the visible screen.
  const tooltipSelector = [
    ".item_tooltip", ".job_tooltip", ".location_tooltip", ".recipe_tooltip",
    ".race_choice_tooltip", ".stat_tooltip", ".character_bar_tooltip",
    ".skill_tooltip", ".stance_tooltip", ".location_type_tooltip",
    ".bestiary_entry_tooltip", ".anthology_entry_tooltip",
    ".active_effect_tooltip", "#effects_tooltip", "#export_button_tooltip",
  ].join(",");

  document.addEventListener("touchstart", (event) => {
    const touch = event.changedTouches?.[0];
    if (!touch) return;
    const x = touch.clientX;
    const y = touch.clientY;

    window.setTimeout(() => {
      const active = [...document.querySelectorAll(tooltipSelector)].filter((tooltip) => {
        const style = getComputedStyle(tooltip);
        return style.display !== "none" && style.visibility !== "hidden";
      });
      if (!active.length) return;

      const target = document.elementFromPoint(x, y) || event.target;
      const tooltip = active.find((candidate) => candidate.parentElement?.contains(target))
        || active.sort((a, b) => Number(getComputedStyle(b).zIndex || 0) - Number(getComputedStyle(a).zIndex || 0))[0];
      if (!tooltip) return;

      const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
      const viewportHeight = window.visualViewport?.height || document.documentElement.clientHeight || window.innerHeight;
      const gutter = 10;
      tooltip.style.position = "fixed";
      tooltip.style.boxSizing = "border-box";
      tooltip.style.maxWidth = `${Math.max(120, viewportWidth - gutter * 2)}px`;
      tooltip.style.maxHeight = `${Math.max(80, Math.floor(viewportHeight * 0.58))}px`;
      tooltip.style.overflow = "auto";
      tooltip.style.zIndex = "3000";

      const width = Math.min(tooltip.getBoundingClientRect().width || tooltip.scrollWidth, viewportWidth - gutter * 2);
      const height = Math.min(tooltip.getBoundingClientRect().height || tooltip.scrollHeight, viewportHeight - gutter * 2);
      let left = x + 14;
      if (left + width > viewportWidth - gutter) left = x - width - 14;
      left = Math.max(gutter, Math.min(left, viewportWidth - width - gutter));

      let top = y + 14;
      if (top + height > viewportHeight - gutter) top = y - height - 14;
      top = Math.max(gutter, Math.min(top, viewportHeight - height - gutter));
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${top}px`;
    }, 32);
  }, {passive:true});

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
