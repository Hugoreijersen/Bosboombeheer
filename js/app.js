// De Bosboom — opslaan, inladen en live bijwerken. Praat alleen via db.* (js/db.js).

// --- wie is thuis ---
async function persistHome(name){
  await db.update("residents",{id:nameToId(name)},{is_home:state.home[name],away_label:state.home[name]?"":(state.away[name]||"")}).catch(showError);
}
// Partners (Yuzu): alleen thuis/weg, los van de bewoner.
async function persistPartner(pt){ await db.update("partners",{id:pt.id},{is_home:pt.is_home}).catch(showError); }
async function persistAway(name,label){ await db.update("residents",{id:nameToId(name)},{away_label:label}).catch(showError); }

// --- eten, schoonmaak, lijsten ---
const mealKey=(off,d)=>toInput(weekDateOff(d,off));
async function persistMeal(name,off,d){
  const wk=W(off);
  await db.upsert("meals",{day:mealKey(off,d),resident_id:nameToId(name),status:wk.status[name][d]||"",guests:wk.guests[name][d]||0},["day","resident_id"]).catch(showError);
}
const idOrNull=p=>p.then(r=>r?r.id:null).catch(e=>{showError(e);return null;});
// De server zet zelf de naam van wie ingelogd is bij een opmerking; we sturen hem mee zodat het scherm meteen klopt.
const persistNoteAdd=(off,d,author,text)=>idOrNull(db.insert("day_notes",{day:mealKey(off,d),author,text}));
async function persistNoteEdit(id,text){ if(id) await db.update("day_notes",{id},{text}).catch(showError); }
async function persistNoteDel(id){ if(id) await db.remove("day_notes",{id}).catch(showError); }
async function persistChore(id,fields){ await db.update("chores",{id},fields).catch(showError); }
// Elke "Klaar" komt in het logboek, zodat de statistieken weten wie er schoonmaakte.
// De server zet zelf wie het deed (wie ingelogd is) en de datum van vandaag.
async function logChore(c,doneBy){ await db.insert("chore_log",{chore_id:c.id,task:c.task,done_by:nameToId(doneBy),done_at:toInput(TODAY)}).catch(showError); }
const persistShopAdd=text=>idOrNull(db.insert("shopping",{text}));
async function persistShopToggle(id,done){ if(id) await db.update("shopping",{id},{done}).catch(showError); }
async function persistShopEdit(id,text){ if(id) await db.update("shopping",{id},{text}).catch(showError); }
async function persistShopDel(id){ if(id) await db.remove("shopping",{id}).catch(showError); }
const persistRecipeAdd=r0=>idOrNull(db.insert("recipes",{title:r0.title,time_min:r0.time?parseInt(r0.time,10):null,ingredients:r0.ing,steps:r0.steps}));
async function persistRecipeEdit(r0){ if(r0.id) await db.update("recipes",{id:r0.id},{title:r0.title,time_min:r0.time?parseInt(r0.time,10):null,ingredients:r0.ing,steps:r0.steps}).catch(showError); }
async function persistRecipeDel(id){ if(id) await db.remove("recipes",{id}).catch(showError); }
const persistQuoteAdd=(text,author)=>idOrNull(db.insert("quotes",{text,author}));
async function persistQuoteEdit(id,text,author){ if(id) await db.update("quotes",{id},{text,author}).catch(showError); }
async function persistQuoteDel(id){ if(id) await db.remove("quotes",{id}).catch(showError); }

// --- alles inladen ---
function applyResidents(rows){ rows.forEach(r=>{const nm=idToName(r.id);state.home[nm]=r.is_home;state.away[nm]=r.away_label||"";}); }
function applyPartners(rows){ state.partners=rows.map(r=>({id:r.id,name:r.name,resident:r.resident_id,fruit:r.fruit,is_home:!!r.is_home})); }
const loadPartners=()=>db.list("partners",{order:"name"}).catch(e=>{console.warn("partners",e);return [];});
async function loadAll(){
  const [res,pts,meals,notes,ch,clog,sh,rec,q]=await Promise.all([
    db.list("residents",{order:"sort"}),
    loadPartners(),
    db.list("meals"),
    db.list("day_notes",{order:"created_at"}),
    db.list("chores",{order:"sort"}),
    db.list("chore_log",{order:["done_at","created_at"],desc:true,limit:60}).catch(e=>{console.warn("chore_log",e);return [];}),
    db.list("shopping",{order:"created_at"}),
    db.list("recipes",{order:"created_at"}),
    db.list("quotes",{order:"created_at",desc:true}),
    ...modules.map(m=>m.load().catch(e=>console.warn(m.name,e))),
  ]);
  applyResidents(res); applyPartners(pts);
  state.weeks={};
  const place=(dstr)=>{const d=fromInput(dstr);const td=Math.round((d-SUN0)/DAY);const off=Math.floor(td/7);return {wk:W(off),di:td-off*7};};
  meals.forEach(m=>{const{wk,di}=place(m.day);if(di<0||di>6)return;wk.status[idToName(m.resident_id)][di]=m.status||"";wk.guests[idToName(m.resident_id)][di]=m.guests||0;});
  notes.forEach(n=>{const{wk,di}=place(n.day);if(di<0||di>6)return;wk.dayNotes[di].push({text:n.text,by:n.author,id:n.id});});
  state.choreLog=clog.map(l=>({chore:l.chore_id,task:l.task,by:idToName(l.done_by),at:fromInput(l.done_at)}));
  state.chores=ch.map(c=>({id:c.id,task:c.task,ritme:c.ritme,who:c.who,last:fromInput(c.last_done)}));
  state.shopping=sh.map(s=>({id:s.id,text:s.text,done:s.done}));
  state.recipes=rec.map(r=>({id:r.id,title:r.title,time:r.time_min==null?"":String(r.time_min),ing:r.ingredients||[],steps:r.steps||""}));
  state.quotes=q.map(x=>({id:x.id,text:x.text,by:x.author,date:fmt(new Date(x.created_at))}));
}

function renderAll(){
  renderTrees(); if(!paneWeek.hidden) buildWeek(); else renderEditor("day");
  renderChores(); renderShop(); renderRecipes(); renderQuotes(); renderQOTD();
  modules.forEach(m=>{try{m.render();}catch(e){console.error(m.name,e);}});
}

// --- live: wijzigingen van anderen binnenhalen ---
// Tijdens typen wachten we even, zodat je invoer niet weggegooid wordt.
let syncTimer=null;
function syncFromDb(){ clearTimeout(syncTimer); syncTimer=setTimeout(async()=>{ if(typing()) return syncFromDb(); await loadAll(); renderAll(); },300); }
async function reloadResidents(){
  if(typing() && document.activeElement.classList.contains("away")) return;
  const [res,pts]=await Promise.all([db.list("residents",{order:"sort"}),loadPartners()]);
  applyResidents(res); applyPartners(pts); renderTrees();
}
function subscribeLive(){
  db.subscribe("residents",reloadResidents);
  db.subscribe("partners",reloadResidents);
  const tables=new Set(["meals","day_notes","chores","chore_log","shopping","recipes","quotes"]);
  modules.forEach(m=>(m.tables||[]).forEach(t=>tables.add(t)));
  tables.forEach(t=>db.subscribe(t,syncFromDb));
}

// Elke minuut opnieuw tekenen: "in gebruik tot 21:30" en "vanavond" blijven zo kloppen.
setInterval(()=>{ if(!typing()) modules.forEach(m=>{try{m.render();}catch(e){}}); },60000);
