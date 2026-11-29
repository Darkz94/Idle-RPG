/* Equipment comparison. Read-only snapshot of the game's own inventory tooltips. */
(() => {
  "use strict";
  const ROW = ".inventory_item_control, .equipped_item_control";
  function candidate(row) {
    return row.classList.contains("inventory_item_control") &&
      !row.classList.contains("equipped_item_control") &&
      !row.classList.contains("item_to_trade") &&
      row.classList.contains("character_item_equippable") &&
      !!row.getAttribute("data-item_slot");
  }
  function equippedFor(rows, slot) {
    return Array.from(rows).find(row => row.classList.contains("equipped_item_control") &&
      !row.classList.contains("item_to_trade") && row.getAttribute("data-item_slot") === slot);
  }
  function details(row) {
    if (!row) return null;
    const name = row.querySelector(".item_name")?.textContent?.trim() || "Unnamed item";
    const tip = row.querySelector(".item_tooltip");
    const copy = tip?.cloneNode(true);
    if (copy) for (const br of copy.querySelectorAll("br")) br.replaceWith("\n");
    return {name, text: copy?.textContent?.trim() || "Item details unavailable."};
  }
  function init() {
    const list = document.getElementById("inventory_content_div");
    if (!list || document.getElementById("ui_equipment_compare")) return;
    const dialog = document.createElement("dialog");
    dialog.id = "ui_equipment_compare";
    dialog.setAttribute("aria-labelledby","ui_compare_title");
    const title = document.createElement("h2");
    title.id = "ui_compare_title";
    title.textContent = "Equipment comparison";
    const subtitle = document.createElement("p");
    subtitle.className = "ui_compare_note";
    subtitle.textContent = "Item stats shown as provided by the game. No equipment changes are made.";
    const columns = document.createElement("div");
    columns.className = "ui_compare_columns";
    function makeColumn(label) {
      const card = document.createElement("section");
      card.className = "ui_compare_card";
      const header = document.createElement("h3");
      header.textContent = label;
      const name = document.createElement("strong");
      const body = document.createElement("div");
      body.className = "ui_compare_details";
      card.append(header,name,body);
      columns.appendChild(card);
      return {name,body};
    }
    const current = makeColumn("Currently equipped");
    const next = makeColumn("Selected item");
    const close = document.createElement("button");
    close.type = "button";
    close.className = "ui_compare_close";
    close.textContent = "Close";
    close.addEventListener("click", () => dialog.close());
    dialog.append(title,subtitle,columns,close);
    document.body.appendChild(dialog);
    function show(column,item) {
      column.name.textContent = item?.name || "No equipped item shown";
      column.body.textContent = item?.text || "There is no matching equipped row available. Equipped tools may not appear in this list.";
    }
    function open(row) {
      if (document.body.classList.contains("ui-classic") || !list.contains(row) || !candidate(row)) return;
      const slot = row.getAttribute("data-item_slot");
      title.textContent = "Compare equipment — " + slot;
      show(current,details(equippedFor(list.querySelectorAll(ROW),slot)));
      show(next,details(row));
      if (!dialog.open) dialog.showModal();
    }
    function refresh() {
      for (const row of list.querySelectorAll(ROW)) {
        const existing = row.querySelector(".ui_compare_button");
        if (!candidate(row)) { if (existing) existing.remove(); continue; }
        if (existing) continue;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "ui_compare_button";
        button.textContent = "Compare";
        button.setAttribute("aria-label","Compare this item with currently equipped equipment");
        button.addEventListener("click",event => {
          event.preventDefault();
          event.stopPropagation();
          open(row);
        });
        row.appendChild(button);
      }
    }
    let queued = false;
    const observer = new MutationObserver(() => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(() => {queued = false; refresh();});
      }
    });
    observer.observe(list,{childList:true,subtree:true,attributes:true,attributeFilter:["class","data-item_slot"]});
    const mode = new MutationObserver(() => {
      if (document.body.classList.contains("ui-classic") && dialog.open) dialog.close();
    });
    mode.observe(document.body,{attributes:true,attributeFilter:["class"]});
    refresh();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();