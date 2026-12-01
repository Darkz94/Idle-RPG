/* Android startup guard and diagnostics. Do not show Play until the game marks
   the control ready. If initialization stalls, expose useful startup details. */
(() => {
  "use strict";

  // The bundled game uses this marker to keep Android-only offline behavior
  // out of the browser build.
  window.__IDLERPG_ANDROID_APP__ = true;

  const timeoutMs = 20000;
  const startupErrors = [];
  const describe = (value) => String(value ?? "unknown error").replace(/\s+/g, " ").slice(0, 180);

  window.addEventListener("error", (event) => {
    const detail = event instanceof ErrorEvent
      ? `${event.message || "JavaScript error"}${event.filename ? ` (${event.filename.split("/").pop()}:${event.lineno || 0})` : ""}`
      : `Could not load ${event.target?.src || event.target?.href || event.target?.tagName || "page resource"}`;
    startupErrors.push(describe(detail));
  }, true);
  window.addEventListener("unhandledrejection", (event) => {
    startupErrors.push(describe(`Startup promise: ${event.reason?.message || event.reason}`));
  });

  function waitForControls() {
    const button = document.getElementById("loading_screen_play_button");
    const status = document.getElementById("loading_screen_status");
    if (!button || !status) {
      window.setTimeout(waitForControls, 50);
      return;
    }

    let timedOut = false;
    const ready = () => button.classList.contains("fade_in") && !timedOut;

    function showReload() {
      if (ready()) return;
      timedOut = true;
      status.classList.remove("loading_screen_status_good");
      status.classList.add("loading_screen_status_warnings");
      const progress = document.getElementById("loading_screen_loading_progress")?.textContent?.trim();
      const bundle = document.querySelector('script[src*="dist/bundle.js"]');
      const diagnostic = startupErrors[0]
        || `No startup progress (page ${document.readyState}; ${progress ? `last step: ${progress}` : "game bundle did not report a loading step"}; game API ${typeof window.run === "function" ? "available" : "not loaded"}; bundle ${bundle ? "present" : "missing"}).`;
      status.textContent = `Startup stopped: ${diagnostic} Tap RELOAD to retry.`;
      button.textContent = "RELOAD";
      button.setAttribute("aria-label", "Reload game");
      button.classList.remove("none_display");
      button.classList.add("fade_in");
    }

    button.addEventListener("click", (event) => {
      if (!timedOut) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      window.location.reload();
    }, true);

    const observer = new MutationObserver(() => {
      if (!ready()) return;
      window.clearTimeout(timeout);
      observer.disconnect();
      if (!status.classList.contains("loading_screen_status_errors") &&
          !status.classList.contains("loading_screen_status_warnings")) {
        status.classList.add("loading_screen_status_good");
        status.textContent = "Ready — tap PLAY to continue.";
      }
    });
    observer.observe(button, {attributes: true, attributeFilter: ["class"]});

    status.classList.remove("loading_screen_status_good");
    status.textContent = "Starting the game…";
    if (button.classList.contains("fade_in")) {
      observer.takeRecords();
      observer.disconnect();
      if (!status.classList.contains("loading_screen_status_errors") &&
          !status.classList.contains("loading_screen_status_warnings")) {
        status.classList.add("loading_screen_status_good");
        status.textContent = "Ready — tap PLAY to continue.";
      }
      return;
    }
    const timeout = window.setTimeout(showReload, timeoutMs);
  }

  waitForControls();
})();
