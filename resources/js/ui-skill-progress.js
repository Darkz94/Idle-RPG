/* Skill progression presentation: read original rendered values; never calculate or grant rewards. */
(() => {
  "use strict";
  const ROW = ".skill_div[data-skill]";
  function nativeText(el) {
    if (!el) return "";
    const clone = el.cloneNode(true);
    for (const br of clone.querySelectorAll("br")) br.replaceWith("\n");
    return clone.textContent.replace(/\n[ \t]*\n[ \t]*\n/g,"\n\n").trim();
  }
  function snapshot(row) {
    const bar=row?.querySelector(".skill_bar_max");
    const tip=bar?.querySelector(".skill_tooltip");
    if(!bar||!tip||tip.children.length<6) return null;
    const name=nativeText(bar.querySelector(".skill_bar_name"));
    const progress=nativeText(bar.querySelector(".skill_bar_xp"));
    if(!name||!progress) return null;
    const milestone=nativeText(tip.children[5]);
    const match=milestone.match(/^lvl\s+(\d+)\s*:/i);
    const capped=bar.classList.contains("skill_bar_capped");
    return {
      name,progress,capped,xp:nativeText(tip.children[0]),
      gain:nativeText(tip.children[1]),description:nativeText(tip.children[2]),
      effect:nativeText(tip.children[3]),earned:nativeText(tip.children[4]),
      milestone,nextLevel:match?match[1]:null,
      summary:match?"Next milestone: Lv "+match[1]:capped?"Max level":"Skill details"
    };
  }
  function init() {
    const list=document.getElementById("skill_list");
    if(!list||document.getElementById("ui_skill_details"))return;
    const dialog=document.createElement("dialog");
    dialog.id="ui_skill_details";dialog.setAttribute("aria-labelledby","ui_skill_title");
    const title=document.createElement("h2");title.id="ui_skill_title";
    const sections=document.createElement("div");sections.className="ui_skill_sections";
    const values={};
    for(const [id,label] of [
      ["progress","Current progression"],["xp","XP towards next level"],
      ["gain","XP gain and cost scaling"],["effect","Current effect"],
      ["earned","Unlocked milestone rewards"],["milestone","Next milestone"],
      ["description","About this skill"]
    ]){
      const section=document.createElement("section");
      const heading=document.createElement("h3");heading.textContent=label;
      const value=document.createElement("div");value.className="ui_skill_value";
      section.append(heading,value);sections.appendChild(section);values[id]={section,value};
    }
    const note=document.createElement("p");note.className="ui_skill_note";
    note.textContent="These values come directly from the game. Unrevealed milestone rewards remain hidden.";
    const close=document.createElement("button");close.type="button";close.className="ui_skill_close";close.textContent="Close";
    close.addEventListener("click",()=>dialog.close());
    dialog.append(title,note,sections,close);document.body.appendChild(dialog);
    let selected=null;
    function put(el,text){if(el.textContent!==text)el.textContent=text;}
    function show(data) {
      put(title,data.name);
      const fields={
        progress:data.progress,xp:data.xp,gain:data.gain,effect:data.effect,
        earned:data.earned||"No milestone rewards displayed yet.",
        milestone:data.milestone||(data.capped?"Maximum level reached.":"No further milestone displayed."),
        description:data.description
      };
      for(const key of Object.keys(fields)){
        values[key].section.hidden=!fields[key];
        put(values[key].value,fields[key]);
      }
    }
    function refresh() {
      if(document.body.classList.contains("ui-classic")){if(dialog.open)dialog.close();return;}
      for(const row of list.querySelectorAll(ROW)){
        const bar=row.querySelector(".skill_bar_max");
        const tip=bar?.querySelector(".skill_tooltip");
        const name=bar?.querySelector(".skill_bar_name")?.textContent.trim();
        const progress=bar?.querySelector(".skill_bar_xp")?.textContent.trim();
        if(!bar||!tip||tip.children.length<6||!name||!progress)continue;
        const next=tip.children[5].textContent.trim().match(/^lvl\s+(\d+)\s*:/i);
        const label=next?"Next milestone: Lv "+next[1]+" · Details":bar.classList.contains("skill_bar_capped")?"Max level · Details":"Skill details";
        let button=bar.querySelector(".ui_skill_more");
        if(!button){
          button=document.createElement("button");button.type="button";button.className="ui_skill_more";
          button.addEventListener("click",event=>{
            event.preventDefault();event.stopPropagation();
            if(document.body.classList.contains("ui-classic")||!list.contains(row))return;
            const current=snapshot(row);if(!current)return;
            selected=row;show(current);if(!dialog.open)dialog.showModal();
          });
          // Original engine indexes the first three bar children. Append only after them.
          bar.appendChild(button);
        }
        put(button,label);
        const aria="View progression and milestones for "+name;
        if(button.getAttribute("aria-label")!==aria)button.setAttribute("aria-label",aria);
      }
      if(dialog.open&&selected){
        if(!list.contains(selected)){dialog.close();selected=null;}
        else {const data=snapshot(selected);if(data)show(data);}
      }
    }
    let pending=false;
    function schedule(){
      if(pending)return;pending=true;
      requestAnimationFrame(()=>{pending=false;refresh();});
    }
    new MutationObserver(records=>{
      if(records.some(r=>{
        const node=r.target.nodeType===1?r.target:r.target.parentElement;
        return !node?.closest(".ui_skill_more");
      })) schedule();
    }).observe(list,{childList:true,characterData:true,subtree:true});
    new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:["class"]});
    dialog.addEventListener("close",()=>{selected=null;});
    refresh();
  }
  if(typeof module!=="undefined"&&module.exports)module.exports={snapshot,nativeText};
  else if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();