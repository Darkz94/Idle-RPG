/* Idle-RPG UI foundation v1: UI-only preferences, outside the game save. */
(() => {
  "use strict";
  const KEY = "idle-rpg.ui.v1";
  const TABS = [
    ["hero", "Hero"],
    ["world", "Explore"],
    ["skills", "Skills"],
    ["journal", "Journal"],
    ["log", "Events"]
  ];
  let preference = {modern: true, tab: "world"};
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (typeof stored.modern === "boolean") preference.modern = stored.modern;
    if (TABS.some(([id]) => id === stored.tab)) preference.tab = stored.tab;
  } catch (_) { /* storage can be unavailable; use safe defaults */ }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(preference)); }
    catch (_) { /* preference persistence is optional */ }
  }

  function init() {
    const footer = document.getElementById("bottom_panel_div");
    const main = document.getElementById("main_content");
    if (!footer || !main) return;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.id = "ui_mode_toggle";
    toggle.title = "Switch between the refreshed layout and the original appearance";
    toggle.addEventListener("click", () => {
      preference.modern = !preference.modern;
      apply();
      persist();
    });
    footer.insertBefore(toggle, document.getElementById("repo_link"));

    const navigation = document.createElement("nav");
    navigation.id = "ui_mobile_nav";
    navigation.setAttribute("aria-label", "Game sections");
    const buttons = new Map();
    for (const [id, name] of TABS) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = name;
      button.addEventListener("click", () => {
        preference.tab = id;
        apply();
        persist();
        window.scrollTo({top: 0, behavior: "auto"});
      });
      navigation.appendChild(button);
      buttons.set(id, button);
    }
    document.body.appendChild(navigation);

    function apply() {
      document.body.classList.toggle("ui-classic", !preference.modern);
      document.body.dataset.uiTab = preference.tab;
      toggle.textContent = preference.modern ? "Classic UI" : "Modern UI";
      toggle.setAttribute("aria-pressed", String(preference.modern));
      for (const [id, button] of buttons) {
        button.setAttribute("aria-pressed", String(preference.tab === id));
      }
    }
    apply();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once: true});
  else init();
})();
