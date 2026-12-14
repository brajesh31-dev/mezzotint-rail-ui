const tag="mezzotint-impression-ticket";
const ribs=Array.from({length:15},(_,i)=>`<path d="M118 ${71+i*8}q122 -6 284 0" opacity="${i%3?.36:.66}"/>`).join("");
export class ImpressionTicket extends HTMLElement{
 static formAssociated=true;
 static observedAttributes=["queued","value","required","disabled"];
 #internals;#input;#face;#caption;#initial;#reduce=matchMedia("(prefers-reduced-motion: reduce)");
 constructor(){
  super();
  this.#internals=this.attachInternals();
  const root=this.attachShadow({mode:"open"});
  root.innerHTML=`<style>
    :host{display:block;min-width:0;color:#eee0c5;font:15px/1.45 system-ui,sans-serif}
    section{overflow:hidden;border:1px solid #997c66;border-radius:1rem;background:linear-gradient(135deg,#43352d,#2b2526);box-shadow:0 1rem 2.15rem #422c242b}
    .bay{padding:.4rem .45rem 0;background:#322a26}.bay svg{display:block;width:100%;height:auto;max-height:309px}
    .seal{opacity:0;transform-origin:center;transform-box:fill-box;transform:scale(.86);transition:opacity 175ms,transform 190ms}
    [data-queued] .seal{opacity:.88;transform:scale(1);transition-delay:165ms}
    .main{padding:.75rem clamp(.75rem,4vw,1.25rem) 1rem}
    .bar{display:flex;justify-content:space-between;gap:.35rem 1rem;align-items:baseline;flex-wrap:wrap}
    h2{font:600 1.23rem Georgia,serif;margin:0}.read{color:#edc49b;font:700 .75rem/1.4 ui-monospace,monospace;letter-spacing:.07em}
    label{display:inline-flex;gap:.5rem;align-items:center;min-height:44px;font-weight:710;color:#f2dcb9}
    input{width:1.18rem;height:1.18rem;accent-color:#e2a679;margin:0}
    input:focus-visible{outline:2px solid #ffe1a6;outline-offset:4px}
    label:has(input:disabled){opacity:.62}
    small{display:block;color:#dcc2a2}
    @media(prefers-reduced-motion:reduce){.seal{transition:none!important}}
  </style><section><div class="bay"><svg viewBox="0 0 590 276" aria-hidden="true"><defs>
    <linearGradient id="slab" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#635547"/><stop offset=".6" stop-color="#3c3633"/><stop offset="1" stop-color="#2e2928"/></linearGradient>
    <linearGradient id="sand" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ebd0a3"/><stop offset=".48" stop-color="#d3ac84"/><stop offset="1" stop-color="#b08d6d"/></linearGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="1" y2=".8"><stop stop-color="#e0aa77"/><stop offset=".28" stop-color="#986c50"/><stop offset=".64" stop-color="#5d4c43"/><stop offset="1" stop-color="#967254"/></linearGradient>
    <clipPath id="ticket"><path d="M97 57H481L502 78V211L483 231H96L78 213V77Z"/></clipPath>
  </defs>
  <path d="M61 30H526L554 58V226L525 252H64L38 227V57Z" fill="#292623" stroke="#aa8f70" stroke-width="1.4"/><path d="M66 37H521L545 61V224L521 246H67L45 224V61Z" fill="url(#slab)" stroke="#d0a67d" stroke-opacity=".59"/>
  <path d="M97 57H481L502 78V211L483 231H96L78 213V77Z" fill="url(#sand)" stroke="#694a3b" stroke-width="3"/>
  <path d="M102 64H478L495 81V208L480 223H102L85 208V80Z" fill="none" stroke="#866247" stroke-opacity=".66" stroke-width=".9"/>
  <g clip-path="url(#ticket)" fill="none" stroke="#94714f" stroke-opacity=".46" stroke-width=".7">${ribs}</g>
  <path d="M104 91H235M104 102H224M105 192H176M105 200H183M104 208H163M423 189H483M451 198H484M444 207H484" stroke="#8d6248" stroke-opacity=".61" stroke-width="1.2"/>
  <path d="M105 109H482V178H105Z" fill="none" stroke="#93684c" stroke-dasharray="2 5" stroke-width=".9"/>
  <text x="116" y="137" fill="#74533f" font-family="monospace" font-size="10" letter-spacing="1.25">QUEUE TICKET</text><text x="117" y="156" fill="#93674c" font-family="monospace" font-size="8" letter-spacing=".88">PRESS / 07</text>
  <g class="seal">
    <path d="M253 114H379L392 124V153L379 166H253L241 154V126Z" fill="#ba664e" fill-opacity=".24" stroke="#854734" stroke-width="2"/>
    <path d="M257 120H374L386 128V151L376 160H257L247 152V129Z" fill="none" stroke="#975444" stroke-width=".95" stroke-dasharray="1.8 2.6"/>
    <text x="316" y="143" text-anchor="middle" fill="#804835" font-family="monospace" font-weight="700" letter-spacing="2.1" font-size="13">QUEUED</text>
    <path d="M276 150H355" stroke="#925340" stroke-opacity=".68" stroke-width="1.1"/>
  </g>
  <g class="press">
    <path d="M301 20H334L338 30V79L332 88H302L297 79V31Z" fill="url(#steel)" stroke="#f1c297" stroke-width="1.23"/>
    <path d="M305 34V70M310 37V70" stroke="#f7d0a4" stroke-opacity=".44" stroke-width="1.15"/>
    <path d="M262 74H374L385 84V101L375 109H261L250 102V83Z" fill="url(#steel)" stroke="#e2bc91" stroke-width="1.35"/>
    <path d="M263 84H372M259 99H377" stroke="#432e2d" stroke-opacity=".63" stroke-width="1.55"/>
    <path d="M264 108H372V113H264Z" fill="#4d3731" stroke="#c08e6a" stroke-width=".9"/>
  </g>
  <g fill="#382b28" stroke="#d3aa83"><circle cx="61" cy="62" r="3.2"/><circle cx="530" cy="62" r="3.2"/><circle cx="61" cy="225" r="3.2"/><circle cx="530" cy="225" r="3.2"/></g>
  <text x="295" y="267" text-anchor="middle" font-family="monospace" font-size="9" letter-spacing="1.75" fill="#dec0a0">PROOF ON FILE / PRESS IMPRESSION</text>
  </svg></div><div class="main">
   <div class="bar"><h2>Impression Ticket</h2><output class="read" aria-hidden="true"></output></div>
   <label><input type="checkbox" aria-describedby="ticket-hint"><slot name="label">Queue this proof</slot></label>
   <small id="ticket-hint">Only checked tickets are included when the enclosing form is submitted.</small>
  </div></section>`;
  this.#input=root.querySelector("input");this.#face=root.querySelector("section");this.#caption=root.querySelector("output");
  this.#input.addEventListener("change",()=>{
   this.queued=this.#input.checked;
   if(this.queued&&!this.#reduce.matches){
    const press=root.querySelector(".press");
    press.getAnimations().forEach(m=>m.cancel());
    press.animate([{transform:"translateY(0)"},{transform:"translateY(38px)",offset:.39},{transform:"translateY(38px)",offset:.54},{transform:"translateY(0)"}],{duration:475,easing:"cubic-bezier(.3,.72,.34,1)"});
   }
   this.dispatchEvent(new CustomEvent("mezzotint-ticket",{bubbles:true,composed:true,detail:{queued:this.queued,value:this.value}}));
  });
 }
 connectedCallback(){this.#initial??=this.queued;this.#sync();}
 attributeChangedCallback(){this.#sync();}
 formDisabledCallback(){this.#sync();}
 formResetCallback(){this.queued=this.#initial??false;}
 formStateRestoreCallback(saved){this.queued=typeof saved==="string";}
 get value(){return this.getAttribute("value")??"proof";}
 set value(raw){this.setAttribute("value",String(raw));}
 get queued(){return this.hasAttribute("queued");}
 set queued(raw){this.toggleAttribute("queued",Boolean(raw));}
 #sync(){
  const checked=this.queued,disabled=this.matches(":disabled")||this.hasAttribute("disabled");
  this.#input.checked=checked;this.#input.disabled=disabled;this.#input.required=this.hasAttribute("required");
  this.#face.toggleAttribute("data-queued",checked);
  this.#caption.value=checked?"QUEUED":"NOT QUEUED";
  this.#internals.setFormValue(checked?this.value:null);
  if(this.hasAttribute("required")&&!checked&&!disabled)this.#internals.setValidity({valueMissing:true},"Queue this proof before submitting.",this.#input);
  else this.#internals.setValidity({});
 }
}
if(!customElements.get(tag))customElements.define(tag,ImpressionTicket);
