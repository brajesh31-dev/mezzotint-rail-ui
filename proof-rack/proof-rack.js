const tag="mezzotint-proof-rack";
const defaults=[
 {id:"bridge",label:"Bridge impression",note:"Warm copper ink"},
 {id:"quay",label:"Quay study",note:"Drypoint trial"},
 {id:"mast",label:"Mast proof",note:"Deep black ink"}
];
const images=[
 'M11 37Q30 30 48 34M9 22L49 16M14 21V35M26 20q8-6 15-2V35M47 16V31M11 42l10-4m5 2l9-4m4 1l9-3',
 'M4 38L15 34L20 37L32 32L40 35L56 25M10 29L14 20L24 17L24 34M29 29V12L36 6L43 12V33M31 14H41M31 18H41M31 22H41',
 'M6 35L28 41L45 33L53 34M25 9V39M26 11L42 30H26M22 15L13 32H22M40 12L43 9L47 11M4 45l12-4m10 4l7-3m9-1l10-2'
];
const plate=(index)=>`<svg viewBox="0 0 60 52" aria-hidden="true"><path d="M5 5H53L56 8V46L53 49H5L2 46V8Z" fill="#d1a874" stroke="#8e654d"/><path d="M8 9H51L53 11V44L50 46H8L6 44V12Z" fill="#e5c89d" stroke="#9a7457" stroke-width=".55"/><path d="${images[index%images.length]}" stroke="#71503d" stroke-width=".8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 12l8-2m-7 5l7-2m-5 3l4-1 M42 10l5-2m-3 5l5-2m-5 5l5-2" stroke="#825d49" stroke-opacity=".49" stroke-width=".52"/></svg>`;

export class ProofRack extends HTMLElement{
 #list;#state;#items=[...defaults];#focusMotion=matchMedia("(prefers-reduced-motion: reduce)");
 constructor(){
  super();
  const root=this.attachShadow({mode:"open"});
  root.innerHTML=`<style>
    :host{display:block;min-width:0;color:#f1e0c4;font:15px/1.45 system-ui,sans-serif}
    section{background:linear-gradient(135deg,#40342e,#292323);border:1px solid #886d59;border-radius:1rem;overflow:hidden;box-shadow:0 1rem 2.1rem #2f231b27}
    header{padding:.85rem clamp(.7rem,3vw,1.25rem);display:flex;justify-content:space-between;gap:.3rem .8rem;align-items:baseline;flex-wrap:wrap;border-bottom:1px solid #80654e;background:#3c302b}
    h2{font:600 1.28rem Georgia,serif;margin:0}.instruction{font:700 .7rem ui-monospace,monospace;letter-spacing:.08em;color:#e0b990}
    ol{min-height:3rem;list-style:none;margin:.05rem 0;padding:.75rem clamp(.7rem,3vw,1.25rem) 1rem;display:grid;gap:.5rem}
    li{min-width:0;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:.42rem .65rem;padding:.45rem .52rem;border:1px solid #8a6954;border-radius:.45rem;background:linear-gradient(120deg,#49392f,#302825)}
    .preview{width:clamp(2.7rem,8vw,4.5rem)}.preview svg{display:block;width:100%;height:auto}
    strong,small{display:block;overflow-wrap:anywhere}small{color:#e1bd9b}
    .positions{display:flex;gap:.34rem;align-items:center}.number{min-width:1.4rem;color:#e7c49c;font:700 .73rem ui-monospace,monospace}
    button{min-width:44px;min-height:44px;color:#ffe4b8;background:#533c31;border:1px solid #ac805f;border-radius:.39rem;font:760 .9rem system-ui,sans-serif;cursor:pointer}
    button:focus-visible{outline:2px solid #ffe3ae;outline-offset:3px}
    button[aria-disabled=true]{color:#b8a58d;border-color:#806c5b;cursor:default}
    .empty{padding:.5rem}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    @media(max-width:420px){li{grid-template-columns:auto minmax(0,1fr)}.positions{grid-column:2;justify-content:flex-end}}
  </style><section><header><h2>Proof Rack</h2><span class="instruction">TOP TO BOTTOM · PRINT ORDER</span></header><ol role="list"></ol><span role="status" class="sr"></span></section>`;
  this.#list=root.querySelector("ol");this.#state=root.querySelector('[role="status"]');
  this.#list.addEventListener("click",event=>{
   const button=event.target.closest("button");
   if(!button||button.getAttribute("aria-disabled")==="true")return;
   const row=button.closest("li");
   this.#moveUser(row.dataset.id,+button.dataset.direction,button);
  });
  this.#render();
 }
 get items(){return this.#items.map(item=>({...item}));}
 set items(items){
  if(!Array.isArray(items))return;
  const keys=new Set();this.#items=[];
  for(const item of items){
   if(!item||typeof item.id!=="string"||!item.id||keys.has(item.id)||typeof item.label!=="string"||!item.label)continue;
   keys.add(item.id);this.#items.push({id:item.id,label:item.label,note:String(item.note??"")});
   if(this.#items.length===12)break;
  }
  this.#render();
 }
 get order(){return this.#items.map(item=>item.id);}
 set order(order){
  if(!Array.isArray(order)||order.length!==this.#items.length||new Set(order).size!==this.#items.length)return;
  const records=order.map(id=>this.#items.find(item=>item.id===id));
  if(records.some(item=>!item))return;
  this.#items=records;this.#render();
 }
 #render(){
  this.#list.replaceChildren(...this.#items.map(item=>{
   const row=document.createElement("li"),title=document.createElement("strong"),note=document.createElement("small");
   const intro=document.createElement("div"),art=document.createElement("span"),controls=document.createElement("div"),number=document.createElement("span");
   row.dataset.id=item.id;art.className="preview";art.innerHTML=plate([...item.id].reduce((sum,c)=>sum+c.codePointAt(0),0));
   title.textContent=item.label;note.textContent=item.note;intro.append(title,note);
   controls.className="positions";number.className="number";number.setAttribute("aria-hidden","true");controls.append(number);
   for(const dir of [-1,1]){
    const button=document.createElement("button");button.type="button";button.dataset.direction=String(dir);button.textContent=dir<0?"↑":"↓";
    button.setAttribute("aria-label",`Move ${item.label} ${dir<0?"up":"down"}`);
    controls.append(button);
   }
   row.append(art,intro,controls);return row;
  }));
  if(!this.#items.length){
   const empty=document.createElement("li");empty.className="empty";empty.textContent="No proofs to order.";this.#list.append(empty);
  }
  this.#syncButtons();
 }
 #syncButtons(){
  [...this.#list.querySelectorAll("li[data-id]")].forEach((row,index)=>{
   row.querySelector(".number").textContent=String(index+1).padStart(2,"0");
   row.querySelector('[data-direction="-1"]').setAttribute("aria-disabled",String(index===0));
   row.querySelector('[data-direction="1"]').setAttribute("aria-disabled",String(index===this.#items.length-1));
  });
 }
 #moveUser(id,delta,button){
  const from=this.#items.findIndex(item=>item.id===id),to=from+delta;
  if(from<0||to<0||to>=this.#items.length)return;
  const rows=[...this.#list.children],focus=this.shadowRoot.activeElement===button;
  rows.forEach(node=>node.getAnimations().forEach(a=>a.cancel()));
  const prior=new Map(rows.map(node=>[node,node.getBoundingClientRect().y]));
  const [item]=this.#items.splice(from,1);this.#items.splice(to,0,item);
  this.#list.insertBefore(rows[from],delta<0?rows[to]:rows[to].nextElementSibling);
  this.#syncButtons();
  if(focus)button.focus({preventScroll:true});
  if(!this.#focusMotion.matches){
   rows.forEach(node=>{
    const change=prior.get(node)-node.getBoundingClientRect().y;
    if(change)node.animate([{transform:`translateY(${change}px)`},{transform:"translateY(0)"}],{duration:295,easing:"cubic-bezier(.19,.74,.28,1)"});
   });
  }
  this.#state.textContent=`${item.label} is now ${to+1} of ${rows.length}.`;
  this.dispatchEvent(new CustomEvent("mezzotint-order",{detail:{order:this.order,moved:id,from,to},bubbles:true,composed:true}));
 }
}
if(!customElements.get(tag))customElements.define(tag,ProofRack);
