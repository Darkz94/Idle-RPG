/* Idle-RPG inventory UI v1.
   Read-only filtering and item presentation; engine data and saves unchanged. */
(() => {
  "use strict";
  const qualityBands = [
    { id: "all", label: "All qualities", minimum: null },
    { id: "uncommon", label: "Uncommon+", minimum: 101 },
    { id: "rare", label: "Rare+", minimum: 130 },
    { id: "epic", label: "Epic+", minimum: 160 },
    { id: "legendary", label: "Legendary+", minimum: 200 },
    { id: "mythical", label: "Mythical", minimum: 246 }
  ];
  const categoryIcons = [
    [/\b(potion|tonic|elixir|antidote)\b/i, "🧪"],
    [/\b(bread|pie|tart|cake)\b/i, "🍞"],
    [/\b(fish|trout|salmon|carp)\b/i, "🐟"],
    [/\b(mushroom|fungus)\b/i, "🍄"],
    [/\b(herb|flower|root|leaf)\b/i, "🌿"],
    [/\b(log|wood|plank|timber)\b/i, "🪵"],
    [/\b(pickaxe|ore|mining)\b/i, "⛏"],
    [/\b(axe|hatchet)\b/i, "🪓"],
    [/\b(dagger|knife)\b/i, "🗡"],
    [/\b(sword|sabre|blade)\b/i, "⚔"],
    [/\b(shield|buckler)\b/i, "🛡"],
    [/\b(spear|pike)\b/i, "🔱"],
    [/\b(ring|amulet|necklace)\b/i, "💍"],
    [/\b(book|tome|scroll)\b/i, "📖"],
    [/\b(gem|crystal|ruby|sapphire)\b/i, "💎"],
    [/\b(leather|hide|pelt)\b/i, "◆"]
  ];

  function qualityTier(value) {
    if (!Number.isFinite(value)) return "none";
    if (value < 50) return "trash";
    if (value <= 100) return "common";
    if (value < 130) return "uncommon";
    if (value < 160) return "rare";
    if (value < 200) return "epic";
    if (value < 246) return "legendary";
    return "mythical";
  }

  function defaultIcon(row) {
    if (row.classList.contains("character_item_equippable")) return "⚔";
    if (row.classList.contains("character_item_usable")) return "✚";
    if (row.classList.contains("character_item_book")) return "▤";
    if (row.classList.contains("character_item_component")) return "⚙";
    if (row.classList.contains("character_item_material")) return "◈";
    if (row.classList.contains("character_item_loot")) return "◆";
    return "✦";
  }

  function init() {
    const panel = document.getElementById("inventory_div");
    const inventory = document.getElementById("inventory_content_div");
    if (!panel || !inventory || document.getElementById("ui_inventory_toolbar")) return;

    const toolbar = document.createElement("div");
    toolbar.id = "ui_inventory_toolbar";
    const search = document.createElement("input");
    search.type = "search";
    search.id = "ui_inventory_search";
    search.setAttribute("aria-label", "Search your inventory");
    search.placeholder = "Search items…";
    search.autocomplete = "off";

    const quality = document.createElement("select");
    quality.id = "ui_inventory_quality";
    quality.setAttribute("aria-label", "Filter by item quality");
    for (const band of qualityBands) {
      const option = document.createElement("option");
      option.value = band.id;
      option.textContent = band.label;
      quality.appendChild(option);
    }

    const count = document.createElement("output");
    count.id = "ui_inventory_match_count";
    count.setAttribute("role", "status");
    count.setAttribute("aria-live", "polite");

    const clear = document.createElement("button");
    clear.id = "ui_inventory_clear";
    clear.type = "button";
    clear.title = "Clear inventory search and quality filter";
    clear.setAttribute("aria-label", clear.title);
    clear.textContent = "×";

    toolbar.append(search, quality, count, clear);
    panel.insertBefore(toolbar, inventory);

    let scheduled = false;

    function updateRows() {
      scheduled = false;
      const classic = document.body.classList.contains("ui-classic");
      const term = classic ? "" : search.value.trim().toLocaleLowerCase();
      const band = qualityBands.find(entry => entry.id === quality.value) || qualityBands[0];
      let matched = 0;
      for (const row of inventory.children) {
        if (!row.classList.contains("inventory_item_control") &&
            !row.classList.contains("equipped_item_control")) continue;

        const name = row.querySelector(".item_name")?.textContent?.trim() || "";
        const rawQuality = row.getAttribute("data-item_quality");
        const value = rawQuality === null ? NaN : Number(rawQuality);
        row.dataset.uiQualityTier = qualityTier(value);
        const icon = categoryIcons.find(([pattern]) => pattern.test(name))?.[1] || defaultIcon(row);
        row.dataset.uiIcon = icon;

        const nameMatches = !term || name.toLocaleLowerCase().includes(term);
        const qualityMatches = classic || band.minimum === null ||
          (Number.isFinite(value) && value >= band.minimum);
        const show = nameMatches && qualityMatches;
        row.classList.toggle("ui-inventory-search-hidden", !show && !classic);
        if (show) matched++;
      }
      count.textContent = matched + " found";
    }

    function schedule() {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(updateRows);
    }

    search.addEventListener("input", schedule);
    quality.addEventListener("change", schedule);
    clear.addEventListener("click", () => {
      search.value = "";
      quality.value = "all";
      schedule();
      search.focus();
    });

    const rowsObserver = new MutationObserver(schedule);
    rowsObserver.observe(inventory, { childList: true, subtree: true });

    const modeObserver = new MutationObserver(() => {
      if (document.body.classList.contains("ui-classic")) {
        search.value = "";
        quality.value = "all";
      }
      schedule();
    });
    modeObserver.observe(document.body, { attributes: true, attributeFilter: ["class"] });

    schedule();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();