/* Android startup guard: the shared Modern CSS can reveal Play before the game
   attaches its handlers. Only show Play after the engine's fade_in readiness
   marker. If initialization stalls, expose a clear reload action instead. */
(() => {
  "use strict";

  const timeoutMs = 20000;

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
      status.textContent = "The game did not finish loading. Tap RELOAD to try again.";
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
