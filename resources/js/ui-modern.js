/* Idle-RPG UI shell: presentation-only navigation for the browser Modern UI. */
(() => {
  "use strict";
  const KEY = "idle-rpg.ui.v1";
  const MOBILE_TABS = [
    ["hero", "Hero"],
    ["world", "Explore"],
    ["skills", "Skills"],
    ["journal", "Journal"],
    ["log", "Events"]
  ];
  const DESKTOP_TABS = [
    ["overview", "Overview", "⌂"],
    ["explore", "Explore", "⌖"],
    ["combat", "Combat", "⚔"],
    ["character", "Character", "♙"],
    ["skills", "Skills", "✧"],
    ["inventory", "Inventory", "▤"],
    ["journal", "Journal", "☷"],
    ["messages", "Messages", "◉"]
  ];
  let preference = {modern: true, tab: "world", desktopTab: "overview"};
  let classicPanelDisplay = null;
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (typeof stored.modern === "boolean") preference.modern = stored.modern;
    if (MOBILE_TABS.some(([id]) => id === stored.tab)) preference.tab = stored.tab;
    if (DESKTOP_TABS.some(([id]) => id === stored.desktopTab)) preference.desktopTab = stored.desktopTab;
  } catch (_) { /* storage can be unavailable; use safe defaults */ }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(preference)); }
    catch (_) { /* presentation preferences are optional */ }
  }

  function readPanelDisplay() {
    return {
      inventory: getComputedStyle(document.documentElement).getPropertyValue("--inventory_div_display").trim(),
      combat: getComputedStyle(document.documentElement).getPropertyValue("--character_combat_div_display").trim()
    };
  }

  function restorePanelDisplay() {
    if (!classicPanelDisplay) return;
    document.documentElement.style.setProperty("--inventory_div_display", classicPanelDisplay.inventory || "block");
    document.documentElement.style.setProperty("--character_combat_div_display", classicPanelDisplay.combat || "none");
  }

  function syncCombatSelection(mode) {
    const inventory = document.getElementById("switch_to_inventory");
    const combat = document.getElementById("switch_to_combat");
    inventory?.classList.toggle("active_selection_button", mode === "inventory");
    combat?.classList.toggle("active_selection_button", mode === "combat");
  }

  function syncLocationArtwork() {
    const body = document.body;
    if (!preference.modern || !window.matchMedia("(min-width: 1101px)").matches) {
      delete body.dataset.uiLocationVisual;
      delete body.dataset.uiSceneActive;
      return;
    }
    const name = document.getElementById("location_name_span")?.textContent?.trim().toLowerCase() || "";
    if (/\b(village|shack|cottage|inn)\b/.test(name)) body.dataset.uiLocationVisual = "village";
    else if (/\b(field|farm|grain|wolf rat)\b/.test(name)) body.dataset.uiLocationVisual = "field";
    else body.dataset.uiLocationVisual = "field";
    body.dataset.uiSceneActive = ["overview", "explore", "combat"].includes(preference.desktopTab) ? "true" : "false";
  }

  function addLivingWorldArt() {
    const location = document.getElementById("location_div");
    if (location && !document.getElementById("ui_hero_art")) {
      const hero = document.createElement("img");
      hero.id = "ui_hero_art";
      hero.src = "assets/modern/characters/adventurer-keisha.webp";
      hero.alt = "";
      hero.setAttribute("aria-hidden", "true");
      hero.decoding = "async";
      location.appendChild(hero);
    }

    const nameDiv = document.getElementById("character_name_div");
    if (nameDiv && !document.getElementById("ui_hud_level_badge")) {
      const level = document.createElement("span");
      level.id = "ui_hud_level_badge";
      level.setAttribute("aria-label", "Character level");
      nameDiv.appendChild(level);
    }

    const syncLevel = () => {
      const source = document.getElementById("character_level_div");
      const target = document.getElementById("ui_hud_level_badge");
      if (!source || !target) return;
      target.textContent = source.textContent.trim().replace(/^Lvl\s*:?\s*/i, "Level ");
    };
    syncLevel();
    const levelSource = document.getElementById("character_level_div");
    if (levelSource) new MutationObserver(syncLevel).observe(levelSource, {subtree: true, childList: true, characterData: true});
  }

  function init() {
    const footer = document.getElementById("bottom_panel_div");
    const main = document.getElementById("main_content");
    if (!footer || !main) return;
    classicPanelDisplay = readPanelDisplay();

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.id = "ui_mode_toggle";
    toggle.title = "Switch between the refreshed layout and the original appearance";
    toggle.addEventListener("click", () => {
      if (preference.modern) restorePanelDisplay();
      else classicPanelDisplay = readPanelDisplay();
      preference.modern = !preference.modern;
      apply();
      persist();
    });
    footer.insertBefore(toggle, document.getElementById("repo_link"));

    const header = document.createElement("header");
    header.id = "ui_desktop_header";
    header.innerHTML = '<span class="ui_brand_mark" aria-hidden="true">✦</span>' +
      '<span class="ui_brand_text"><strong>Yet Another Idle RPG</strong><small>ADVENTURER’S CHRONICLE</small></span>';

    const desktopNav = document.createElement("nav");
    desktopNav.id = "ui_desktop_nav";
    desktopNav.setAttribute("aria-label", "Game sections");
    const desktopButtons = new Map();
    const sectionLabel = document.createElement("div");
    sectionLabel.className = "ui_nav_label";
    sectionLabel.textContent = "ADVENTURER";
    desktopNav.appendChild(sectionLabel);
    for (const [id, name, icon] of DESKTOP_TABS) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ui_desktop_nav_item";
      button.dataset.uiDesktopTab = id;
      button.title = name;
      button.setAttribute("aria-label", name);
      button.innerHTML = '<span aria-hidden="true">' + icon + '</span><span>' + name + '</span>';
      button.addEventListener("click", () => {
        preference.desktopTab = id;
        if (id === "combat") {
          window.switchToCombat?.();
          document.body.classList.remove("ui-combat-inventory");
          syncCombatSelection("combat");
        }
        if (id === "inventory") {
          window.switchToInventory?.();
          syncCombatSelection("inventory");
        }
        apply();
        persist();
        main.scrollTop = 0;
      });
      desktopNav.appendChild(button);
      desktopButtons.set(id, button);
    }
    document.getElementById("switch_to_inventory")?.addEventListener("click", () => {
      if (!preference.modern) return;
      document.body.classList.add("ui-combat-inventory");
      syncCombatSelection("inventory");
    });
    document.getElementById("switch_to_combat")?.addEventListener("click", () => {
      if (!preference.modern) return;
      document.body.classList.remove("ui-combat-inventory");
      syncCombatSelection("combat");
    });
    const divider = document.createElement("div");
    divider.className = "ui_nav_divider";
    desktopNav.appendChild(divider);
    const helpLabel = document.createElement("div");
    helpLabel.className = "ui_nav_label ui_nav_label_secondary";
    helpLabel.textContent = "GAME";
    desktopNav.appendChild(helpLabel);
    for (const [id, name, icon] of [["settings", "Settings", "⚙"], ["help", "Help", "?"]]) {
      const source = document.getElementById(id === "settings" ? "options_button" : "help_button");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ui_desktop_nav_item ui_desktop_nav_utility";
      button.title = name;
      button.innerHTML = '<span aria-hidden="true">' + icon + '</span><span>' + name + '</span>';
      button.addEventListener("click", () => source?.click());
      desktopNav.appendChild(button);
    }

    const mobileNav = document.createElement("nav");
    mobileNav.id = "ui_mobile_nav";
    mobileNav.setAttribute("aria-label", "Game sections");
    const mobileButtons = new Map();
    for (const [id, name] of MOBILE_TABS) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = name;
      button.addEventListener("click", () => {
        preference.tab = id;
        apply();
        persist();
        window.scrollTo({top: 0, behavior: "auto"});
      });
      mobileNav.appendChild(button);
      mobileButtons.set(id, button);
    }
    document.body.insertBefore(header, main);
    document.body.insertBefore(desktopNav, main);
    document.body.appendChild(mobileNav);

    // Move the original live HUD nodes out of the clipped scrolling content.
    // Restore their exact DOM positions for Classic and narrow layouts.
    const hudNodes = ["basic_character_info_div", "time_and_location"]
      .map(id => document.getElementById(id))
      .filter(Boolean)
      .map(node => ({node, parent: node.parentNode, next: node.nextSibling}));
    const sectionHeading = document.createElement("div");
    sectionHeading.id = "ui_section_heading";
    sectionHeading.innerHTML = '<span class="ui_section_kicker">ADVENTURER’S CHRONICLE</span><strong></strong><small></small>';
    main.insertBefore(sectionHeading, main.firstChild);
    const sectionDescriptions = {
      character: "Your attributes, equipment, and current condition",
      skills: "Training, stances, and magic",
      inventory: "Equipment, supplies, and collected loot",
      journal: "Quests, discoveries, and records",
      messages: "Your adventure as it unfolds"
    };

    function apply() {
      if (preference.modern && window.matchMedia("(min-width: 1101px)").matches) addLivingWorldArt();
      document.body.classList.toggle("ui-classic", !preference.modern);
      document.body.dataset.uiTab = preference.tab;
      document.body.dataset.uiDesktopTab = preference.desktopTab;
      const desktopModern = preference.modern && window.matchMedia("(min-width: 1101px)").matches && !window.__IDLERPG_ANDROID_APP__;
      for (const {node, parent, next} of hudNodes) {
        if (desktopModern) header.appendChild(node);
        else if (node.parentNode !== parent) parent.insertBefore(node, next && next.parentNode === parent ? next : null);
      }
      const section = DESKTOP_TABS.find(([id]) => id === preference.desktopTab);
      sectionHeading.querySelector("strong").textContent = section?.[1] || "";
      sectionHeading.querySelector("small").textContent = sectionDescriptions[preference.desktopTab] || "";
      syncLocationArtwork();
      if (preference.modern && window.matchMedia("(min-width: 1101px)").matches) {
        if (preference.desktopTab === "combat") {
          window.switchToCombat?.();
          document.body.classList.remove("ui-combat-inventory");
          syncCombatSelection("combat");
        }
        if (preference.desktopTab === "inventory") {
          window.switchToInventory?.();
          syncCombatSelection("inventory");
        }
      }
      toggle.textContent = preference.modern ? "Classic UI" : "Modern UI";
      toggle.setAttribute("aria-pressed", String(preference.modern));
      for (const [id, button] of mobileButtons) {
        button.setAttribute("aria-pressed", String(preference.tab === id));
      }
      for (const [id, button] of desktopButtons) {
        button.setAttribute("aria-pressed", String(preference.desktopTab === id));
      }
    }
    apply();
    window.matchMedia("(min-width: 1101px)").addEventListener?.("change", apply);
    window.addEventListener("resize", syncLocationArtwork, {passive: true});
    const locationName = document.getElementById("location_name_span");
    if (locationName) new MutationObserver(syncLocationArtwork).observe(locationName, {subtree: true, childList: true, characterData: true});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once: true});
  else init();
})();
