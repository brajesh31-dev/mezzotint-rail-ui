const tag="mezzotint-crop-chase";
const sides=["left","top","right","bottom"];
const corners=["nw","ne","se","sw"];
const size=[720,380],gap=8;
const clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
const atlasInk=Array.from({length:48},(_,i)=>{
 const y=30+i*4.7;
 return `<path d="M0 ${y} Q175 ${y-i*.25} 355 ${y+6} T721 ${y-1}" opacity="${i%7===0?.44:.19}"/>`;
}).join("");
const tideMarks=Array.from({length:40},(_,i)=>{
 const j=(i*143)%621,x=38+j,y=238+(i*51)%143,l=9+(i*17)%71;
 return `<path d="M${x} ${y}q${l*.45} -${2+i%3} ${l} 0" opacity="${i%5===0?.69:.26}"/>`;
}).join("");
const brickMarks=Array.from({length:27},(_,i)=>{
 const x=82+i*20.6;return `<path d="M${x} 139l${5+i%4} 13M${x+6} 150l4 7"/>`;
}).join("");
const grips=corners.map(c=>`<g class="grip ${c}" data-handle="${c}">
  <circle r="24" fill="transparent"/><g class="lift"><path d="M-12 -12H12L15 -8V9L11 13H-12L-15 9V-8Z" fill="#965239" stroke="#f5d2a2" stroke-width="1.2"/><path d="M-7 5V-6H5" fill="none" stroke="#ffe1ac" stroke-width="1.4"/><circle cx="7.7" cy="6" r="1.6" fill="#623320"/></g></g>`).join("");

export class CropChase extends HTMLElement{
 #rect={left:18,top:16,right:83,bottom:86};#drag=null;#pending=null;
 #panel;#plate;#mask;#outline;#set;#preview;#handles;#inputs;#label;#values;#badge;
 #reduce=matchMedia("(prefers-reduced-motion: reduce)");
 constructor(){
  super();
  const root=this.attachShadow({mode:"open"});
  root.innerHTML=`<style>
   :host{display:block;min-width:0;color:#f0e1c5;font:15px/1.45 system-ui,sans-serif}
   section{overflow:hidden;background:linear-gradient(150deg,#39332c,#2a2323);border:1px solid #8e7560;border-radius:1rem;box-shadow:0 1rem 2.5rem #34282124}
   .work{background:#24231f;padding:.6rem .75rem .3rem}
   svg{display:block;width:100%;height:auto}.plate{touch-action:none;cursor:crosshair;user-select:none}
   .grip{cursor:grab}.plate.active,.plate.active .grip{cursor:grabbing}
   .lift{transform-origin:center;transform-box:fill-box;transition:transform 160ms cubic-bezier(.2,1.19,.35,1)}
   [data-grab=nw] .nw .lift,[data-grab=ne] .ne .lift,[data-grab=se] .se .lift,[data-grab=sw] .sw .lift{transform:scale(1.27) rotate(-10deg)}
   .rules{opacity:.63;transition:opacity 130ms}[data-grab] .rules{opacity:1}
   .contents{padding:.72rem clamp(.7rem,4vw,1.25rem) 1rem}
   .bar{display:flex;justify-content:space-between;flex-wrap:wrap;align-items:baseline;gap:.3rem 1rem;margin-bottom:.62rem}
   h2{font:600 1.22rem Georgia,serif;margin:0}.reading{color:#f0cda0;font:700 .75rem/1.4 ui-monospace,monospace;letter-spacing:.06em}
   .tools{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:clamp(.55rem,3vw,1.2rem);align-items:start}
   .inputs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.25rem .7rem}
   label{display:flex;justify-content:space-between;color:#f6e2bb;font-weight:700;font-size:.85rem;gap:.3rem}
   input{width:100%;display:block;min-height:44px;accent-color:#e3ad7d;margin:0}
   input:focus-visible{outline:2px solid #ffe4ab;outline-offset:3px}
   .proof{margin:0;color:#ead0a8;font:700 .67rem ui-monospace,monospace;letter-spacing:.055em}
   .proof svg{max-height:125px;min-height:72px;margin-top:.36rem;background:#e1c39a;border:1px solid #a88b68}
   .hint{display:block;color:#e8d5b5;margin-top:.5rem}
   .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
   @media(max-width:32rem){.tools{grid-template-columns:1fr}.proof svg{max-width:14rem}}
   @media(prefers-reduced-motion:reduce){.lift,.rules{transition:none}}
  </style><section><div class="work"><svg viewBox="0 0 720 380" class="plate" aria-hidden="true"><defs>
   <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f0d7ae"/><stop offset=".54" stop-color="#d4b68c"/><stop offset="1" stop-color="#ac8c68"/></linearGradient>
   <linearGradient id="tide" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a08462"/><stop offset=".36" stop-color="#c0a17b"/><stop offset="1" stop-color="#ddc299"/></linearGradient>
   <pattern id="press-hatch" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 1l5-5M0 7l7-7" stroke="#f0caa1" stroke-opacity=".3" stroke-width=".6"/></pattern>
   <g id="engraving">
    <rect x="0" y="0" width="720" height="380" fill="url(#paper)"/>
    <g stroke="#604b3a" stroke-width=".57" fill="none">${atlasInk}</g>
    <path d="M0 187C68 170 82 176 129 157C199 143 217 180 258 169C313 154 352 193 392 171C431 154 450 159 489 178C560 172 571 134 624 155C659 165 689 146 720 160V243H0Z" fill="#948062" stroke="#665139" stroke-width="1.3"/>
    <path d="M0 204C78 187 133 190 173 182C227 170 246 200 292 190C331 177 375 196 399 184C450 164 483 191 530 177C583 163 634 185 720 180V254H0Z" fill="#7a674e" stroke="#5d4836" stroke-width="1"/>
    <path d="M0 224Q121 201 240 228T465 225T720 208V380H0Z" fill="url(#tide)"/>
    <g stroke="#554838" stroke-width=".75" fill="none">${tideMarks}</g>
    <path d="M65 166L65 258H99V215Q103 192 145 191Q192 193 191 217V251H223V209Q228 190 285 188Q341 192 345 210V241H371V208Q377 187 427 183Q481 186 486 205V236H514V199Q516 182 561 177Q609 178 613 197V227H641V133L596 129L71 147Z" fill="#a58a66" stroke="#55402e" stroke-width="2"/>
    <path d="M70 148L644 127L650 140L643 153L68 171Z" fill="#8e6d4d" stroke="#4c3829" stroke-width="1.4"/>
    <path d="M70 153L645 132M70 165L643 147" fill="none" stroke="#d1ad7f" stroke-width="1.2"/>
    <g stroke="#5c4633" stroke-opacity=".83" stroke-width=".8" fill="none">${brickMarks}</g>
    <path d="M101 215Q104 191 145 189Q192 191 194 219M222 212Q227 188 286 186Q343 189 348 213M372 209Q379 184 428 181Q483 184 489 205M515 201Q521 179 562 175Q610 176 616 199" fill="none" stroke="#e2c08d" stroke-width="1.2"/>
    <path d="M112 263L124 255L153 256L166 262L152 268H126Z M366 278L378 268L415 269L425 280L411 285H379Z" fill="#62503b" stroke="#4e3e2e" stroke-width=".9"/>
    <path d="M142 255V232L159 251H143 M399 269V237L419 263H401" fill="#ead3a3" stroke="#564131" stroke-width=".9"/>
    <path d="M483 100Q497 88 510 96Q516 89 526 91 M525 81Q535 70 545 76Q552 70 562 74 M541 110Q546 101 553 105Q560 100 571 103" fill="none" stroke="#574035" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M0 330L23 328L54 336L93 331L121 343L149 349L187 349L211 359L252 366L302 360L346 375H0Z M568 380L582 346L604 318L638 322L667 308L720 291V380Z" fill="#897154" stroke="#584235"/>
    <g stroke="#45372a" stroke-opacity=".68" stroke-width="1" fill="none"><path d="M21 341l17 31m-6-36l19 29m-3-28l27 39m-7-38l26 37m2-33l24 34m-1-31l21 32m15-24l16 22m16-23l18 21m373 4l27-40m-17 45l33-50m-16 49l30-49m-11 50l36-59m-16 59l36-64m-14 65l27-67m-7 67l31-77m-7 77l25-57"/></g>
    <rect x="1" y="1" width="718" height="378" fill="none" stroke="#6e5140" stroke-width="1.8"/>
   </g>
  </defs>
  <use href="#engraving"/>
  <path class="veil" fill="#2f2522" fill-opacity=".62" fill-rule="evenodd"/>
  <path class="rules" fill="none" stroke="#fff5ca" stroke-width="1.2" stroke-dasharray="1 7"/>
  <rect class="outline" fill="none" stroke="#ffddb1" stroke-width="2.2"/>
  <rect class="settle" fill="none" stroke="#fff2c6" opacity="0" stroke-width="4"/>
  ${grips}
  </svg></div><div class="contents">
  <div class="bar"><h2>Crop Chase</h2><output class="reading" aria-hidden="true"></output></div>
  <div class="tools"><div class="inputs">${sides.map(edge=>`<div><label for="${edge}">${edge.charAt(0).toUpperCase()+edge.slice(1)} <span aria-hidden="true"></span></label><input type="range" id="${edge}" step="1" aria-describedby="crop-hint"></div>`).join("")}</div>
  <figure class="proof" aria-hidden="true"><figcaption>TRIMMED PROOF</figcaption><svg class="mini" preserveAspectRatio="xMidYMid meet"><use href="#engraving"/></svg></figure></div>
  <small class="hint" id="crop-hint">Drag a copper corner, or use the four edge sliders. At least 8% of the plate remains in each direction.</small>
  <span class="sr" role="status"></span></div></section>`;
  this.#panel=root.querySelector("section");this.#plate=root.querySelector(".plate");
  this.#mask=root.querySelector(".veil");this.#outline=root.querySelector(".outline");this.#set=root.querySelector(".settle");
  this.#preview=root.querySelector(".mini");this.#label=root.querySelector(".reading");this.#badge=root.querySelector('[role="status"]');
  this.#handles=corners.map(c=>root.querySelector("."+c));this.#values=sides.map(edge=>root.querySelector('label[for="'+edge+'"] span'));
  this.#inputs=sides.map(side=>root.querySelector("#"+side));
  this.#inputs.forEach((input,i)=>{
   input.addEventListener("input",()=>{
     this.#pending??=this.bounds;
     this.#edge(sides[i],input.valueAsNumber);
   });
   input.addEventListener("change",()=>this.#finishPending());
   input.addEventListener("blur",()=>this.#finishPending());
  });
  this.#plate.addEventListener("pointerdown",event=>this.#start(event));
  this.#plate.addEventListener("pointermove",event=>this.#advance(event));
  this.#plate.addEventListener("pointerup",event=>this.#end(event,false));
  this.#plate.addEventListener("pointercancel",event=>this.#end(event,true));
  this.#plate.addEventListener("lostpointercapture",event=>this.#end(event,true));
  this.#render();
 }
 disconnectedCallback(){if(this.#drag)this.#end({pointerId:this.#drag.id},true);}
 get bounds(){return {...this.#rect};}
 set bounds(next){
  if(!next||!sides.every(key=>Number.isFinite(next[key])))return;
  const left=clamp(Math.round(next.left),0,100-gap),top=clamp(Math.round(next.top),0,100-gap);
  this.#rect={left,top,right:clamp(Math.round(next.right),left+gap,100),bottom:clamp(Math.round(next.bottom),top+gap,100)};
  this.#render();
 }
 toPixels(width,height){
  if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)return null;
  const {left,top,right,bottom}=this.#rect;
  return {x:left*width/100,y:top*height/100,width:(right-left)*width/100,height:(bottom-top)*height/100};
 }
 #limits(side){
  const {left,top,right,bottom}=this.#rect;
  return side==="left"?[0,right-gap]:side==="top"?[0,bottom-gap]:side==="right"?[left+gap,100]:[top+gap,100];
 }
 #edge(side,value,emit=true){
  if(!Number.isFinite(value))return;
  const target=clamp(Math.round(value),...this.#limits(side));
  if(this.#rect[side]===target)return;
  this.#rect[side]=target;
  if(emit){this.#render();this.#emit("mezzotint-input");}
 }
 #finishPending(){const before=this.#pending;this.#pending=null;this.#commit(before);}
 #start(event){
  if(this.#drag||event.button!==0||!event.isPrimary)return;
  const handle=event.target.closest("[data-handle]")?.dataset.handle;
  if(!handle)return;
  this.#finishPending();this.#drag={id:event.pointerId,handle,before:this.bounds};
  this.#panel.dataset.grab=handle;this.#plate.classList.add("active");
  this.#plate.setPointerCapture(event.pointerId);event.preventDefault();
 }
 #advance(event){
  if(event.pointerId!==this.#drag?.id)return;
  const screen=this.#plate.getScreenCTM();if(!screen)return;
  const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(screen.inverse());
  const {handle}=this.#drag;
  const before=this.bounds;
  this.#edge(handle.endsWith("w")?"left":"right",p.x*100/size[0],false);
  this.#edge(handle.startsWith("n")?"top":"bottom",p.y*100/size[1],false);
  if(sides.some(side=>before[side]!==this.#rect[side])){this.#render();this.#emit("mezzotint-input");}
 }
 #end(event,cancelled){
  if(event.pointerId!==this.#drag?.id)return;
  const {before}=this.#drag;
  if(!cancelled)this.#advance(event);
  this.#drag=null;delete this.#panel.dataset.grab;this.#plate.classList.remove("active");
  if(cancelled){
   const changed=sides.some(side=>before[side]!==this.#rect[side]);
   this.bounds=before;if(changed)this.#emit("mezzotint-cancel");
  }else this.#commit(before);
 }
 #commit(before){
  if(!before||sides.every(side=>before[side]===this.#rect[side]))return;
  if(!this.#reduce.matches){
   this.#set.getAnimations().forEach(animation=>animation.cancel());
   this.#set.animate([{opacity:.82},{opacity:0}],{duration:290,easing:"ease-out"});
  }
  const {left,top,right,bottom}=this.#rect;this.#badge.textContent=`Crop set. ${right-left} percent wide, ${bottom-top} percent tall.`;
  this.#emit("mezzotint-change");
 }
 #emit(type){this.dispatchEvent(new CustomEvent(type,{detail:this.bounds,bubbles:true,composed:true}));}
 #render(){
  const {x,y,width,height}=this.toPixels(...size),r=x+width,b=y+height;
  this.#mask.setAttribute("d",`M0 0H720V380H0Z M${x} ${y}H${r}V${b}H${x}Z`);
  for(const node of [this.#outline,this.#set])for(const [key,value] of Object.entries({x,y,width,height}))node.setAttribute(key,String(value));
  this.#preview.setAttribute("viewBox",`${x} ${y} ${width} ${height}`);
  this.#plate.querySelector(".rules").setAttribute("d",`M${x+width/3} ${y}V${b} M${x+width*2/3} ${y}V${b} M${x} ${y+height/3}H${r} M${x} ${y+height*2/3}H${r}`);
  [[x,y],[r,y],[r,b],[x,b]].forEach(([a,c],i)=>this.#handles[i].setAttribute("transform",`translate(${a} ${c})`));
  this.#inputs.forEach((input,i)=>{
   const key=sides[i],value=this.#rect[key],[min,max]=this.#limits(key);
   input.min=min;input.max=max;input.value=value;input.setAttribute("aria-valuetext",value+" percent");
   this.#values[i].textContent=value+"%";
  });
  this.#label.value=`${this.#rect.right-this.#rect.left}% W × ${this.#rect.bottom-this.#rect.top}% H`;
 }
}
if(!customElements.get(tag))customElements.define(tag,CropChase);
