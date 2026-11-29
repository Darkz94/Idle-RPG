/* Optional activity queue. Uses only the game's existing activity UI; no rewards or save writes. */
(() => {
  "use strict";
  const KEY = "idle-rpg.activity-plan.v1";
  const MAX = 3;
  const DURATIONS = [1, 5, 10, 15, 30, 60];
  function validEntry(e) {
    return e && typeof e.id === "string" && e.id.length > 0 && e.id.length <= 200 &&
      typeof e.name === "string" && e.name.length <= 200 &&
      typeof e.location === "string" && e.location.length > 0 && e.location.length <= 200 &&
      DURATIONS.includes(e.minutes);
  }
  function readPlan(storage) {
    try {
      const data = JSON.parse(storage.getItem(KEY) || "[]");
      return Array.isArray(data) ? data.filter(validEntry).slice(0, MAX) : [];
    } catch (_) { return []; }
  }
  function ratio(text) {
    const m = String(text || "").match(/^\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
    return m && +m[2] > 0 ? +m[1] / +m[2] : NaN;
  }
  function remainingLabel(ms) {
    const sec = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2,"0");
  }
  function makeController(env, plan) {
    let queue = plan.filter(validEntry).slice(0,MAX);
    let active = null;
    let state = "paused";
    let message = queue.length ? "Plan restored. Start manually when ready." : "Add activities to create a plan.";
    function notify() { env.update({queue:queue.slice(), active, state, message}); }
    function persist() { env.persist(queue.slice()); }
    function pause(reason) {
      active = null; state = "paused"; message = reason; notify();
    }
    function add(entry) {
      if (state === "running" || queue.length >= MAX || !validEntry(entry)) return false;
      if (queue.length && queue[0].location !== entry.location) {
        message = "Clear the existing plan before adding activities from another location.";
        notify(); return false;
      }
      queue.push(entry); persist(); message = "Activity added."; notify(); return true;
    }
    function remove(index) {
      if (state === "running" || !Number.isInteger(index) || index < 0 || index >= queue.length) return;
      queue.splice(index,1); persist(); message = "Plan updated."; notify();
    }
    function clear() {
      if (state === "running") return;
      queue=[]; persist(); message="Plan cleared."; notify();
    }
    function begin() {
      if (!queue.length) return pause("No queued activities.");
      const reason = env.check(queue[0], true);
      if (reason) return pause(reason);
      const entry=queue[0];
      let marker;
      try { marker=env.start(entry); }
      catch (_) { return pause("The game could not start this activity. Check availability and equipment."); }
      if (!marker) return pause("Activity did not start. Check availability, season and equipment.");
      state="running"; active={entry,marker,remaining:entry.minutes*60000,last:env.now()};
      message="Running " + entry.name; notify();
    }
    function start() {
      if (state !== "running") begin();
    }
    function tick() {
      if (state !== "running" || !active) return;
      const reason=env.check(active.entry,false);
      if (reason) return pause(reason);
      if (env.marker() !== active.marker) return pause("Activity ended or changed. Review the plan before restarting.");
      const now=env.now(), delta=now-active.last;
      if (!Number.isFinite(delta) || delta<0 || delta>2500)
        return pause("Timer interrupted. Resume manually.");
      active.last=now; active.remaining-=delta;
      if (active.remaining>0) {notify();return;}
      const finished=active;
      active=null;
      try {
        if (!env.finish(finished.marker)) return pause("Could not verify activity completion. Check the game before restarting.");
      } catch (_) { return pause("Could not finish the activity. Check the game before restarting."); }
      queue.shift();persist();
      if (!queue.length) {state="paused";message="Queue complete.";notify();return;}
      begin();
    }
    return {add,remove,clear,start,tick,pause,snapshot:()=>({queue:queue.slice(),state,active,message})};
  }
  function init() {
    const footer=document.getElementById("bottom_panel_div");
    const actions=document.getElementById("location_actions_div");
    if (!footer || !actions || document.getElementById("ui_queue_button")) return;
    const byId=id=>document.getElementById(id);
    const shown=el=>!!el && getComputedStyle(el).display!=="none" &&
      getComputedStyle(el).visibility!=="hidden";
    const location=()=>byId("location_name_span")?.textContent.trim() || "";
    const marker=()=>{
      const end=actions.querySelector("#action_end_div");
      return end && /^end_activity\(\);?$/.test((end.getAttribute("onclick")||"").trim()) ? end : null;
    };
    const eligible=()=>Array.from(actions.querySelectorAll(".activity_div.start_activity[data-activity]"))
      .filter(row=>!row.classList.contains("activity_unavailable") &&
        /^start_activity\(this\.getAttribute\(['"]data-activity['"]\)\);?$/.test((row.getAttribute("onclick")||"").trim()));
    const find=entry=>eligible().find(row=>row.getAttribute("data-activity")===entry.id);
    const rowName=row=>{
      const copy=row.cloneNode(true);
      copy.querySelectorAll(".job_tooltip,.item_tooltip,.gathering_tooltip,#gathering_tooltip,.material-icons").forEach(el=>el.remove());
      return copy.textContent.trim().replace(/\s+/g," ").slice(0,200) || row.getAttribute("data-activity");
    };
    function check(entry, starting) {
      if (document.hidden) return "Paused while the browser tab is hidden.";
      if (document.body.classList.contains("ui-classic")) return "Paused in Classic UI.";
      if (shown(byId("loading_screen"))) return "Wait until the game has loaded.";
      if (location() !== entry.location) return "Location changed. Return to the queued location to restart.";
      if (shown(byId("combat_div"))) return "Paused in combat.";
      if (["trade_div","storage_div","crafting_window"].some(id=>shown(byId(id))))
        return "Paused while trading, crafting or using storage.";
      if (!shown(actions)) return "Activity screen is unavailable.";
      const hp=ratio(byId("character_health_value")?.textContent);
      const stamina=ratio(byId("character_stamina_value")?.textContent);
      if (!Number.isFinite(hp) || hp<0.5) return "Paused: health below 50% or unavailable.";
      if (!Number.isFinite(stamina) || stamina<0.2) return "Paused: stamina below 20% or unavailable.";
      if (starting && (marker() || byId("action_status_div") || !find(entry)))
        return "Finish the current activity or open normal location actions. This activity may be unavailable.";
      return "";
    }
    const button=document.createElement("button");
    button.id="ui_queue_button";button.type="button";button.textContent="Activity queue";
    footer.insertBefore(button,byId("repo_link"));
    const dialog=document.createElement("dialog");
    dialog.id="ui_activity_queue";dialog.setAttribute("aria-labelledby","ui_queue_title");
    dialog.innerHTML='<h2 id="ui_queue_title">Activity queue</h2><p class="ui_queue_hint">Up to three activities at your current location. Durations are real-time minutes while the queue is active. The queue never travels or earns offline rewards.</p><div class="ui_queue_form"><label>Activity<select id="ui_queue_activity"></select></label><label>Duration<select id="ui_queue_duration"></select></label><button type="button" id="ui_queue_add">Add</button></div><ol id="ui_queue_list"></ol><p id="ui_queue_status" role="status"></p><div class="ui_queue_controls"><button type="button" id="ui_queue_start">Start queue</button><button type="button" id="ui_queue_pause">Pause</button><button type="button" id="ui_queue_clear">Clear</button><button type="button" id="ui_queue_close">Close</button></div><p class="ui_queue_hint">Pause stops automation, not the current game activity. Finish it normally before restarting. Interrupted activities remain in the plan. Plans are stored on this browser and never auto-resume.</p>';
    document.body.appendChild(dialog);
    const activity=byId("ui_queue_activity"),duration=byId("ui_queue_duration"),list=byId("ui_queue_list"),status=byId("ui_queue_status");
    for (const min of DURATIONS) {
      const opt=document.createElement("option");opt.value=String(min);opt.textContent=min+" min";duration.appendChild(opt);
    }
    duration.value="5";
    let priorSignature="";
    let priorStatus="";
    function choices() {
      const previous=activity.value;
      activity.replaceChildren();
      for(const row of eligible()) {
        const opt=document.createElement("option");opt.value=row.getAttribute("data-activity");opt.textContent=rowName(row);
        activity.appendChild(opt);
      }
      if(Array.from(activity.options).some(x=>x.value===previous)) activity.value=previous;
      if(!activity.options.length) {
        const opt=document.createElement("option");opt.value="";opt.textContent="No available activities";activity.appendChild(opt);
      }
    }
    function render(view) {
      const running=view.state==="running";
      button.textContent=running?"Queue: "+remainingLabel(view.active?.remaining ?? 0):"Activity queue"+(view.queue.length?" ("+view.queue.length+")":"");
      const description=view.message+(running?" · "+remainingLabel(view.active?.remaining ?? 0)+" remaining":"");
      if(description!==priorStatus){status.textContent=description;priorStatus=description;}
      const signature=JSON.stringify([view.queue,running]);
      if(signature!==priorSignature) {
        priorSignature=signature;
        list.replaceChildren();
        if(!view.queue.length) {const li=document.createElement("li");li.textContent="No activities queued.";list.appendChild(li);}
        view.queue.forEach((entry,i)=>{
          const li=document.createElement("li");
          const label=document.createElement("span");label.textContent=entry.name+" — "+entry.minutes+" min · "+entry.location;
          const remove=document.createElement("button");remove.type="button";remove.textContent="Remove";remove.disabled=running;
          remove.addEventListener("click",()=>controller.remove(i));li.append(label,remove);list.appendChild(li);
        });
      }
      activity.disabled=running;duration.disabled=running;
      byId("ui_queue_add").disabled=running||view.queue.length>=MAX||!activity.value;
      byId("ui_queue_start").disabled=running||!view.queue.length;
      byId("ui_queue_pause").disabled=!running;
      byId("ui_queue_clear").disabled=running||!view.queue.length;
    }
    let storage;try{storage=window.localStorage;}catch(_){}
    const controller=makeController({
      update:render,
      persist:plan=>{try{storage?.setItem(KEY,JSON.stringify(plan));}catch(_){}},
      check, marker, now:()=>performance.now(),
      start(entry) {
        const row=find(entry);
        if (!row || marker() || byId("action_status_div")) return null;
        row.click();
        return marker();
      },
      finish(end) {
        if(marker()!==end) return false;
        end.click();
        return !marker();
      }
    },readPlan(storage));
    button.addEventListener("click",()=>{choices();render(controller.snapshot());if(!dialog.open)dialog.showModal();});
    activity.addEventListener("change",()=>render(controller.snapshot()));
    byId("ui_queue_add").addEventListener("click",()=>{
      const row=eligible().find(r=>r.getAttribute("data-activity")===activity.value);
      if (!row || !location()) {choices();render(controller.snapshot());return;}
      controller.add({id:activity.value,name:rowName(row),location:location(),minutes:Number(duration.value)});
    });
    byId("ui_queue_start").addEventListener("click",()=>{controller.start();if(controller.snapshot().state==="running")dialog.close();});
    byId("ui_queue_pause").addEventListener("click",()=>{controller.pause("Paused manually. Finish the current activity before restarting.");choices();render(controller.snapshot());});
    byId("ui_queue_clear").addEventListener("click",()=>controller.clear());
    byId("ui_queue_close").addEventListener("click",()=>dialog.close());
    document.addEventListener("visibilitychange",()=>{if(document.hidden&&controller.snapshot().state==="running")controller.pause("Paused while the browser tab is hidden.");});
    document.addEventListener("click",event=>{
      if(!event.isTrusted||controller.snapshot().state!=="running")return;
      if(event.target.closest("#ui_activity_queue,#ui_queue_button"))return;
      if(event.target.closest("#location_actions_div,#location_name_div,#ui_mode_toggle,#load_from_file_button,#crafting_window,#trade_div,#storage_div,.item_use_button,.equip_item_button,.unequip_item_button"))
        controller.pause("Paused by manual game interaction. Review the plan before restarting.");
    },true);
    byId("saved_file_input")?.addEventListener("change",()=>{controller.pause("Save imported. The old plan has been cleared.");controller.clear();});
    new MutationObserver(()=>{
      if(document.body.classList.contains("ui-classic")){
        if(controller.snapshot().state==="running")controller.pause("Paused in Classic UI.");
        if(dialog.open)dialog.close();
      }
    }).observe(document.body,{attributes:true,attributeFilter:["class"]});
    let lastChoices="";
    setInterval(()=>{
      controller.tick();
      if(dialog.open&&controller.snapshot().state!=="running"){
        const current=eligible().map(r=>r.getAttribute("data-activity")).join("|");
        if(current!==lastChoices){lastChoices=current;choices();render(controller.snapshot());}
      }
    },500);
    choices();render(controller.snapshot());
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports={makeController,validEntry,readPlan,ratio,remainingLabel};
  } else if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();