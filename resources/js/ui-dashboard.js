/* Responsive dashboard. Only moves existing DOM nodes; no game-state writes. */
(() => {
  "use strict";
  const key = "idle-rpg.dashboard.v1";
  const groups = [
    ["hero", ["basic_character_info_div","character_div","inventory_combat_switch_selection","inventory_div","character_combat_management"]],
    ["world", ["time_and_location","location_div","combat_div","location_related_div"]],
    ["progress", ["journal_div","skills_and_stances_div"]]
  ];
  function init() {
    const global = document.getElementById("global_content");
    const main = document.getElementById("main_content");
    const footer = document.getElementById("bottom_panel_div");
    if (!global || !main || !footer) return;
    const original = Array.from(global.children);
    if (!groups.every(([, ids]) => ids.every(id => original.some(el => el.id === id)))) return;
    const wide = matchMedia("(min-width: 1101px)");
    let collapsed = false;
    try { collapsed = localStorage.getItem(key) === "collapsed"; } catch (_) {}
    let lanes = [];
    const toggle = document.createElement("button");
    toggle.id = "ui_events_toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-controls","message_log_div");
    footer.insertBefore(toggle, document.getElementById("repo_link"));
    const version = document.createElement("span");
    version.id = "ui_release_badge";
    version.textContent = "UI 1.3";
    version.title = "Responsive dashboard release 1.3";
    footer.insertBefore(version, toggle);
    function refresh() {
      const active = wide.matches && !document.body.classList.contains("ui-classic");
      if (active && !lanes.length) {
        for (const [name, ids] of groups) {
          const lane = document.createElement("section");
          lane.className = "ui-dashboard-lane ui-lane-" + name;
          global.appendChild(lane);
          lanes.push(lane);
          for (const id of ids) lane.appendChild(document.getElementById(id));
        }
      } else if (!active && lanes.length) {
        for (const el of original) global.appendChild(el);
        for (const lane of lanes) lane.remove();
        lanes = [];
      }
      document.body.classList.toggle("ui-dashboard-ready",active);
      document.body.classList.toggle("ui-events-collapsed",active && collapsed);
      toggle.textContent = collapsed ? "Show events" : "Hide events";
      toggle.setAttribute("aria-expanded", String(!collapsed));
    }
    toggle.addEventListener("click", () => {
      collapsed = !collapsed;
      try { localStorage.setItem(key, collapsed ? "collapsed" : "open"); } catch (_) {}
      refresh();
    });
    wide.addEventListener("change",refresh);
    const mode = new MutationObserver(records => {
      if (records.some(r => (r.oldValue || "").split(/\s+/).includes("ui-classic") !== document.body.classList.contains("ui-classic"))) refresh();
    });
    mode.observe(document.body,{attributes:true,attributeFilter:["class"],attributeOldValue:true});
    refresh();
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();