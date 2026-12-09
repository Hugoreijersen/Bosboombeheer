// De Bosboom — "Wie is thuis?": de drie bomen.
function tree(kind,c,season){
  const trunk = kind==="eik" ? `<path d="M26 74 Q25 60 29 47 L35 47 Q39 60 38 74 Z" fill="var(--bark)"/>`
    : kind==="iep" ? `<path d="M30 74 L30 45 Q30 41 24 35" stroke="var(--bark)" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 74 L34 45 Q34 41 40 35" stroke="var(--bark)" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="30.5" y="44" width="3" height="30" fill="var(--bark)"/>`
    : `<path d="M30 74 Q30 48 31.2 28 L32.8 28 Q34 48 34 74 Z" fill="var(--birch-bark)" stroke="rgba(90,74,56,.25)" stroke-width="1"/><g stroke="#6b5844" stroke-width="1.5" opacity=".55" stroke-linecap="round"><line x1="30.4" y1="40" x2="33.6" y2="40"/><line x1="30.6" y1="52" x2="33.2" y2="52"/><line x1="31" y1="63" x2="34" y2="63"/></g>`;
  const canopy = kind==="eik" ? `<g fill="${c}"><circle cx="32" cy="29" r="19"/><circle cx="15" cy="37" r="12"/><circle cx="49" cy="37" r="12"/><circle cx="23" cy="19" r="11"/><circle cx="41" cy="19" r="11"/></g>`
    : kind==="iep" ? `<g fill="${c}"><circle cx="32" cy="19" r="13"/><circle cx="18" cy="24" r="10"/><circle cx="46" cy="24" r="10"/><circle cx="26" cy="35" r="8"/><circle cx="38" cy="35" r="8"/></g>`
    : `<g fill="${c}"><ellipse cx="32" cy="22" rx="11" ry="15"/><circle cx="32" cy="9" r="8"/><circle cx="22" cy="27" r="6.5" opacity=".85"/><circle cx="42" cy="27" r="6.5" opacity=".85"/></g>`;
  let content;
  if(season==="winter"){
    const branches = kind==="eik" ? `<path d="M32 47 L20 30 M20 30 L12 24 M20 30 L22 18 M32 47 L44 30 M44 30 L52 24 M44 30 L42 18 M32 47 L32 22"/>`
      : kind==="iep" ? `<path d="M32 40 L22 22 M22 22 L16 14 M32 40 L42 22 M42 22 L48 14 M32 40 L32 12"/>`
      : `<path d="M32 28 L25 14 M32 28 L39 14 M32 28 L32 7 M32 20 L24 16 M32 20 L40 16"/>`;
    const snow = `<g fill="#ffffff"><circle cx="20" cy="29" r="2.4"/><circle cx="44" cy="29" r="2.4"/><circle cx="32" cy="16" r="2.4"/></g><ellipse cx="32" cy="73" rx="17" ry="3" fill="#ffffff" opacity=".92"/>`;
    content = `${trunk}<g stroke="var(--bark)" stroke-width="2.3" fill="none" stroke-linecap="round">${branches}</g>${snow}`;
  } else if(season==="lente"){
    content = `${trunk}${canopy}<g fill="#f4c6d6"><circle cx="22" cy="20" r="2.4"/><circle cx="41" cy="22" r="2.4"/><circle cx="32" cy="13" r="2.4"/><circle cx="28" cy="31" r="2"/><circle cx="38" cy="30" r="2"/></g>`;
  } else { content = `${trunk}${canopy}`; }
  return `<svg width="58" height="68" viewBox="0 0 64 76" aria-hidden="true">${content}</svg>`;}


// --- Vruchten in de boom: een partner (Yuzu in de Eik) met een eigen thuis/weg ---
// Tik op de boom zelf = de partner wisselt; de rest van de tegel wisselt de bewoner.
// De vruchten staan in een eigen laag, zodat ze niet mee vergrijzen als de bewoner weg is.
// Waar ze hangen (viewBox 64x76): in de kruin, of in de winter aan de kale takken [x, y, steeltje].
const FRUIT_SPOTS={
  eik:{blad:[[17,40,0],[47,38,0],[33,27,0]],kaal:[[12,31,3],[52,31,3],[42,25,3]]},
  iep:{blad:[[18,28,0],[46,28,0],[32,20,0]],kaal:[[16,21,3],[48,21,3],[22,29,3]]},
  berk:{blad:[[22,30,0],[42,30,0],[32,14,0]],kaal:[[25,21,3],[39,21,3],[24,23,3]]},
};
// Per seizoen: lente klein met bloesem, zomer citroengeel, herfst rijp goud (en eentje gevallen), winter met een sneeuwkapje.
const YUZU_SEASON={
  lente:{r:4.4,g:["#fdf9c4","#eee75a","#c9c21c"],edge:"#b5ae16"},
  zomer:{r:5.6,g:["#fff6b0","#ffd83a","#e2a307"],edge:"#cf9405"},
  herfst:{r:5.8,g:["#ffe9a0","#ffc21a","#e08a00"],edge:"#c97a00"},
  winter:{r:4.6,g:["#fff6b0","#ffd83a","#e2a307"],edge:"#cf9405"},
};
const YUZU_GREY={g:["#f1eee6","#d6d0c3","#b9b2a3"],edge:"#a9a293"};
let fruitUid=0;
function yuzuFruit(x,y,r,on,season,stem){
  const id="yz"+(fruitUid++), c=on?YUZU_SEASON[season]:YUZU_GREY;
  // hobbelige schil: een cirkel met een kleine golf erin
  let d="";for(let i=0;i<=36;i++){const a=i/36*Math.PI*2,rr=r*(1+0.035*Math.sin(a*9)+0.025*Math.sin(a*5+1));d+=(i?"L":"M")+(x+rr*Math.cos(a)).toFixed(2)+" "+(y+rr*0.94*Math.sin(a)).toFixed(2);}
  const leaf=on?"#6fae55":"#bdb6a7";
  return `<defs><radialGradient id="${id}" cx="36%" cy="32%" r="72%"><stop offset="0" stop-color="${c.g[0]}"/><stop offset=".55" stop-color="${c.g[1]}"/><stop offset="1" stop-color="${c.g[2]}"/></radialGradient></defs>`
    +(stem?`<path d="M${x} ${y-r*.9} L${x} ${y-r*.9-stem}" stroke="var(--bark)" stroke-width="${(r*.18).toFixed(2)}" stroke-linecap="round"/>`:"")
    +`<path d="${d}Z" fill="url(#${id})" stroke="${c.edge}" stroke-width="${(r*.07).toFixed(2)}"/>`
    +`<ellipse cx="${x-r*.35}" cy="${y-r*.35}" rx="${r*.32}" ry="${r*.2}" fill="#fff" opacity="${on?.75:.5}" transform="rotate(-30 ${x-r*.35} ${y-r*.35})"/>`
    +`<path d="M${x} ${y-r*.85} C${x+r*.3} ${y-r*1.45},${x+r*.95} ${y-r*1.45},${x+r*1.15} ${y-r*1.15} C${x+r*.75} ${y-r*.8},${x+r*.3} ${y-r*.75},${x} ${y-r*.85}Z" fill="${leaf}"/>`
    +(season==="winter"?`<ellipse cx="${x-r*.2}" cy="${y-r*.82}" rx="${r*.55}" ry="${r*.22}" fill="#fff"/>`:"");
}
const sparkle=(x,y,s)=>`<path d="M${x} ${y-s}Q${x} ${y} ${x+s} ${y}Q${x} ${y} ${x} ${y+s}Q${x} ${y} ${x-s} ${y}Q${x} ${y} ${x} ${y-s}Z" fill="#fff" stroke="#f2c21b" stroke-width=".5"/>`;
const blossom=(x,y)=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-1.6" rx="1.1" ry="1.6" fill="#fffdf5" stroke="#eadfc4" stroke-width=".3" transform="rotate(${a})"/>`).join("")}<circle r=".8" fill="#f2c21b"/></g>`;
function fruitLayer(kind,season,on){
  const spots=(FRUIT_SPOTS[kind]||FRUIT_SPOTS.eik)[season==="winter"?"kaal":"blad"], r=YUZU_SEASON[season].r;
  let out=spots.map(([x,y,st])=>yuzuFruit(x,y,r,on,season,st)).join("");
  if(on){
    const [a,,c]=spots;
    out+=sparkle(c[0]+7,c[1]-5,2.4)+sparkle(a[0]-5,a[1]-6,1.8);
    if(season==="lente") out+=blossom(a[0]+7,a[1]-1)+blossom(spots[1][0]-7,spots[1][1]-2);
    if(season==="herfst") out+=yuzuFruit(45,71,3.4,true,"herfst",0);
  }
  return `<svg class="fruit-svg" width="58" height="68" viewBox="0 0 64 76" aria-hidden="true">${out}</svg>`;
}
const partnerOf=p=>(state.partners||[]).find(x=>x.resident===nameToId(p.name));
function togglePartner(pt){ pt.is_home=!pt.is_home; renderTrees(); persistPartner(pt); }

const treesEl=document.getElementById("trees");
const mandarinKey="bosboom-mandarijn-home";
function getMandarinHome(){
  try{
    const value=localStorage.getItem(mandarinKey);
    return value === "1" || value === "true";
  }catch(e){
    return false;
  }
}
function setMandarinHome(next){
  state.home.Mandarijn = Boolean(next);
  try{localStorage.setItem(mandarinKey, next ? "1" : "0");}catch(e){}
}
function toggleMandarinHome(){
  setMandarinHome(!state.home.Mandarijn);
  renderTrees();
}
function toggleHome(name){ if(state.home[name]){state.home[name]=false;state.away[name]="";} else {state.home[name]=true;} renderTrees(); persistHome(name); }
function renderTrees(){
  treesEl.innerHTML="";
  people.forEach(p=>{const card=document.createElement("div");card.className="tree-card";card.dataset.home=String(state.home[p.name]);
    card.setAttribute("role","button");card.tabIndex=0;card.setAttribute("aria-pressed",String(state.home[p.name]));
    const pt=partnerOf(p);
    if(pt){
      card.innerHTML=`<div class="tree-art" role="button" tabindex="0" aria-pressed="${pt.is_home}" aria-label="${esc(pt.name)} is ${pt.is_home?"thuis":"weg"}; tik op de boom om te wisselen">${tree(p.tree,p.color,season)}<div class="fruit-layer">${fruitLayer(p.tree,season,pt.is_home)}</div></div>`
        +`<span class="tree-name">${p.name}${pt.is_home?`<span class="partner-name"><span class="plus"> + </span><span class="partner-gold">${esc(pt.name)}</span></span>`:""}</span>`;
      const art=card.querySelector(".tree-art");
      art.addEventListener("click",e=>{e.stopPropagation();togglePartner(pt);});
      art.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();togglePartner(pt);}});
    } else card.innerHTML=`${tree(p.tree,p.color,season)}<span class="tree-name">${p.name}</span>`;
    card.addEventListener("click",()=>toggleHome(p.name));
    card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();toggleHome(p.name);}});
    if(state.home[p.name]){const pill=document.createElement("span");pill.className="status-pill";pill.textContent="thuis";card.appendChild(pill);}
    else{const inp=document.createElement("input");inp.className="away";inp.type="text";inp.placeholder="weg";inp.value=state.away[p.name]||"";
      ["click","mousedown","keydown"].forEach(ev=>inp.addEventListener(ev,e=>e.stopPropagation()));
      inp.addEventListener("input",()=>state.away[p.name]=inp.value);
      inp.addEventListener("change",()=>persistAway(p.name,inp.value));card.appendChild(inp);}
    if(p.name==="Berk"){
      const mandarinBox=document.createElement("div");
      mandarinBox.className=`mandarin-box${state.home.Mandarijn ? " on" : ""}`;
      mandarinBox.innerHTML=`<svg class="mandarin-fruit" width="24" height="24" viewBox="0 0 40 40" aria-hidden="true">
        <g fill="${state.home.Mandarijn ? "#d98b2d" : "#d7d1c5"}">
          <circle cx="20" cy="20" r="11"/>
          <circle cx="16" cy="15" r="2.2" fill="rgba(255,255,255,.45)"/>
          <circle cx="23" cy="24" r="2.2" fill="rgba(255,255,255,.45)"/>
          <path d="M20 5 L22 11 L18 11 Z" fill="#5f8f4b"/>
          <path d="M20 3 C22 7, 24 8, 26 8" stroke="#5f8f4b" stroke-width="1.5" fill="none" stroke-linecap="round"/>
          <path d="M20 3 C18 7, 16 8, 14 8" stroke="#5f8f4b" stroke-width="1.5" fill="none" stroke-linecap="round"/>
        </g>
      </svg><div class="mandarin-status">${state.home.Mandarijn ? "thuis" : "weg"}</div>`;
      mandarinBox.addEventListener("click",e=>{e.stopPropagation();toggleMandarinHome();});
      mandarinBox.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();toggleMandarinHome();}});
      mandarinBox.setAttribute("role","button");mandarinBox.tabIndex=0;mandarinBox.setAttribute("aria-pressed",String(state.home.Mandarijn));
      card.appendChild(mandarinBox);
      card.classList.add("berk-has-mandarijn");
    }
    treesEl.appendChild(card);});
}
state.home.Mandarijn = getMandarinHome();
renderTrees();
