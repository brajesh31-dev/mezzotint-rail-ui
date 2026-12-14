import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import assert from 'node:assert/strict';

const root=resolve('.');
const browser=process.env.CHROME_PATH||process.env.CHROMIUM_BIN||'chromium';
const profile=await mkdtemp(join(tmpdir(),'mezzotint-browser-'));
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const server=createServer(async(req,res)=>{
  try{
    const pathname=new URL(req.url,'http://localhost').pathname;
    const file=resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
    if(!file.startsWith(root+sep))return res.writeHead(403).end();
    const types={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'};
    const bytes=await readFile(file);
    res.writeHead(200,{'Content-Type':types[file.split('.').at(-1)]||'text/plain'}).end(bytes);
  }catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const chrome=spawn(browser,['--no-sandbox','--headless','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']});
let stderr='',launchError,ws;
chrome.stderr.on('data',data=>{stderr=(stderr+data).slice(-4000);});
chrome.on('error',error=>{launchError=error;});
try{
  let port;
  for(let i=0;i<300 && !port;i++){
    if(launchError)throw launchError;
    if(chrome.exitCode!==null)throw Error('Chromium exited: '+stderr);
    await delay(100);
    port=(await readFile(join(profile,'DevToolsActivePort'),'utf8').catch(()=>'' )).split('\n')[0];
  }
  assert(port,'Chromium did not start: '+stderr);
  const [tab]=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok,fail)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',fail,{once:true});});
  let id=0;const queue=new Map(),exceptions=[];
  ws.addEventListener('message',event=>{
    const data=JSON.parse(event.data),slot=queue.get(data.id);
    if(data.method==='Runtime.exceptionThrown')exceptions.push(data.params.exceptionDetails.text);
    if(!slot)return;
    queue.delete(data.id);
    if(data.error)slot.reject(new Error(data.error.message));else slot.resolve(data.result);
  });
  const cdp=(method,params={})=>new Promise((resolve,reject)=>{
    queue.set(++id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));
  });
  const run=async expression=>{
    const r=await cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value;
  };
  const open=async path=>{
    await cdp('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+path});
    for(let i=0;i<100;i++){
      await delay(40);
      if(await run('location.pathname==='+JSON.stringify(path)+'&&document.readyState==="complete"'))return;
    }
    throw Error('Page never loaded: '+path);
  };
  await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride',{width:1240,height:960,deviceScaleFactor:1,mobile:false});
  await open('/');
  assert.equal(await run("['crop-chase','proof-rack','impression-ticket'].every(n=>!!document.querySelector('mezzotint-'+n)?.shadowRoot)"),true);
  await open('/crop-chase/');
  await cdp('Page.bringToFront');await cdp('Emulation.setFocusEmulationEnabled',{enabled:true});
  const setup=`window.crop=document.querySelector('mezzotint-crop-chase');window.shadow=crop.shadowRoot;
    window.plate=shadow.querySelector('.plate');window.outline=shadow.querySelector('.outline');
    window.proof=shadow.querySelector('.mini');window.flash=shadow.querySelector('.settle');window.left=shadow.querySelector('#left');
    window.events=[];
    for(const type of ['mezzotint-input','mezzotint-change','mezzotint-cancel'])
      crop.addEventListener(type,event=>events.push([type,event.detail,event.bubbles,event.composed]));
    window.pos=(x,y)=>{const q=new DOMPoint(x*7.2,y*3.8).matrixTransform(plate.getScreenCTM());return [q.x,q.y];};
    window.scrollPlate=()=>plate.scrollIntoView({block:'center'});
    window.attrs=()=>['x','y','width','height'].map(k=>+outline.getAttribute(k));
  `;
  await run(setup);
  assert.deepEqual(await run('crop.bounds'),{left:18,top:16,right:83,bottom:86});
  assert.deepEqual(await run('crop.toPixels(1000,1000)'),{x:180,y:160,width:650,height:700});
  assert.equal(await run("(window.copy=crop.bounds,copy.left=90,crop.bounds.left)"),18);
  const key=async(key,code,id)=>{
    for(const type of ['rawKeyDown','keyUp'])await cdp('Input.dispatchKeyEvent',{type,key,code,windowsVirtualKeyCode:id});
  };
  await run('left.focus()');await key('ArrowRight','ArrowRight',39);
  const keyboard={left:19,top:16,right:83,bottom:86};
  assert.deepEqual(await run('events'),[['mezzotint-input',keyboard,true,true],['mezzotint-change',keyboard,true,true]]);
  assert.equal(await run('left.getAttribute("aria-valuetext")'),'19 percent');
  await key('End','End',35);assert.equal(await run('crop.bounds.left'),75);
  await run("(crop.bounds={left:18,top:16,right:83,bottom:86},events.length=0,scrollPlate())");
  const mouse=async(type,[x,y],buttons)=>cdp('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons,clickCount:1});
  await mouse('mousePressed',await run('pos(18,16)'),1);
  assert.equal(await run('shadow.querySelector("section").dataset.grab'),'nw');
  assert.deepEqual(await run('crop.bounds'),{left:18,top:16,right:83,bottom:86});
  const desktop={left:34,top:27,right:83,bottom:86};
  // Headless Chrome may compress consecutive compositor pointer samples. Wait for
  // the observed application draft without bypassing the real pointer path.
  await mouse('mouseMoved',await run('pos(34,27)'),1);
  let seen=await run('crop.bounds');
  for(let sample=0;sample<12&&(seen.left!==desktop.left||seen.top!==desktop.top);sample++){
    await delay(40);
    if(sample%3===2)await mouse('mouseMoved',await run('pos(34,27)'),1);
    seen=await run('crop.bounds');
  }
  assert.deepEqual(seen,desktop);
  const expectedPixels=await run('[...Object.values(crop.toPixels(720,380))]');
  assert.deepEqual(await run('attrs()'),expectedPixels);
  assert.deepEqual(await run('proof.getAttribute("viewBox").split(" ").map(Number)'),expectedPixels);
  await mouse('mouseReleased',await run('pos(34,27)'),0);
  assert.deepEqual(await run('events'),[['mezzotint-input',desktop,true,true],['mezzotint-change',desktop,true,true]]);
  assert.equal(await run('flash.getAnimations().length'),1);
  if(process.env.DESKTOP_SHOT){
    const {data}=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    await import('node:fs/promises').then(fs=>fs.writeFile(process.env.DESKTOP_SHOT,Buffer.from(data,'base64')));
  }
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await open('/crop-chase/');await run(setup);await run('scrollPlate()');
  const touch=async(type,a,b)=>{
    const [x,y]=a===undefined?[]:await run('pos('+a+','+b+')');
    await cdp('Input.dispatchTouchEvent',{type,touchPoints:a===undefined?[]:[{x,y,id:0}]});
  };
  await touch('touchStart',83,86);await touch('touchMove',70,69);
  await run('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
  const draft={left:18,top:16,right:70,bottom:69},original={left:18,top:16,right:83,bottom:86};
  assert.deepEqual(await run('crop.bounds'),draft);
  await touch('touchCancel');
  assert.deepEqual(await run('crop.bounds'),original);
  assert.deepEqual(await run('events'),[['mezzotint-input',draft,true,true],['mezzotint-cancel',original,true,true]]);
  await run('events.length=0');
  await touch('touchStart',83,86);await touch('touchMove',72,65);await touch('touchEnd');
  const committed={left:18,top:16,right:72,bottom:65};
  assert.deepEqual(await run('crop.bounds'),committed);
  assert.deepEqual(await run('events'),[['mezzotint-input',committed,true,true],['mezzotint-change',committed,true,true]]);
  assert.equal(await run('shadow.getAnimations().length'),0);
  assert.equal(await run('document.documentElement.scrollWidth<=innerWidth'),true);
  assert.equal(await run('shadow.querySelector("[role=status]").textContent'),'Crop set. 54 percent wide, 49 percent tall.');
  const tapAt=async ([x,y])=>{
    await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:0}]});
    await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await delay(70);
  };
  const coords=`el=>(el.scrollIntoView({block:'center'}),[el.getBoundingClientRect().x+el.offsetWidth/2,el.getBoundingClientRect().y+el.offsetHeight/2])`;
  await open('/proof-rack/');
  assert.equal(await run('!!customElements.get("mezzotint-proof-rack")&&!customElements.get("mezzotint-crop-chase")'),true);
  await run(`window.rack=document.querySelector('mezzotint-proof-rack');window.rroot=rack.shadowRoot;
    window.rackEvents=[];rack.addEventListener('mezzotint-order',e=>rackEvents.push([e.detail,e.bubbles,e.composed]));
    window.domOrder=()=>[...rroot.querySelectorAll('li[data-id]')].map(l=>l.dataset.id);
    window.buttonOf=(id,dir)=>rroot.querySelector('li[data-id="'+id+'"] [data-direction="'+dir+'"]');
    window.firstArt=rroot.querySelector('li[data-id="bridge"] .preview').innerHTML;
    window.getCoords=${coords};
    window.focused=buttonOf('quay',-1);focused.focus();`);
  await key(' ','Space',32);
  const newOrder=['quay','bridge','mast'];
  assert.deepEqual(await run('rack.order'),newOrder);
  assert.deepEqual(await run('domOrder()'),newOrder);
  assert.equal(await run('rroot.activeElement===focused'),true);
  assert.equal(await run('focused.getAttribute("aria-disabled")'),'true');
  assert.deepEqual(await run('rackEvents'),[[{order:newOrder,moved:'quay',from:1,to:0},true,true]]);
  assert.match(await run('rroot.querySelector("[role=status]").textContent'),/Quay study is now 1 of 3/);
  await tapAt(await run('getCoords(buttonOf("bridge",1))'));
  assert.deepEqual(await run('rack.order'),['quay','mast','bridge']);
  assert.equal(await run('rroot.getAnimations().length'),0);
  await run('rack.order=["bridge","mast","quay"]');
  assert.equal(await run(`rroot.querySelector('li[data-id="bridge"] .preview').innerHTML===firstArt`),true);
  assert.equal(await run('rackEvents.length'),2);
  assert.equal(await run('document.documentElement.scrollWidth<=innerWidth'),true);

  if(process.env.RACK_SHOT){
    const {data}=await cdp('Page.captureScreenshot',{format:'png'});
    await import('node:fs/promises').then(fs=>fs.writeFile(process.env.RACK_SHOT,Buffer.from(data,'base64')));
  }
  await open('/impression-ticket/');
  assert.equal(await run('!!customElements.get("mezzotint-impression-ticket")&&!customElements.get("mezzotint-proof-rack")'),true);
  await run(`window.ticket=document.querySelector('mezzotint-impression-ticket');window.troot=ticket.shadowRoot;
    window.check=troot.querySelector('input');window.form=document.querySelector('form');
    window.ticketEvents=[];ticket.addEventListener('mezzotint-ticket',e=>ticketEvents.push([e.detail,e.bubbles,e.composed]));
    window.getCoords=${coords};check.focus();`);
  assert.equal(await run('form.checkValidity()'),false);
  assert.equal(await run('new FormData(form).has("queue")'),false);
  await key(' ','Space',32);
  assert.equal(await run('ticket.queued&&form.checkValidity()'),true);
  assert.equal(await run('new FormData(form).get("queue")'),'plate-07');
  assert.deepEqual(await run('ticketEvents'),[[{queued:true,value:'plate-07'},true,true]]);
  await run('form.reset()');
  assert.equal(await run('ticket.queued'),false);
  assert.equal(await run('ticketEvents.length'),1);
  await tapAt(await run('getCoords(check)'));
  assert.equal(await run('new FormData(form).get("queue")'),'plate-07');
  assert.equal(await run('(getComputedStyle(troot.querySelector(".seal")).opacity,troot.getAnimations().length)'),0);
  await run('ticket.setAttribute("disabled","")');
  assert.equal(await run('check.disabled'),true);
  assert.equal(await run('new FormData(form).has("queue")'),false);
  assert.equal(await run('document.documentElement.scrollWidth<=innerWidth'),true);

  await cdp('Emulation.setDeviceMetricsOverride',{width:1080,height:960,deviceScaleFactor:1,mobile:false});
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:false});
  await open('/impression-ticket/');
  const stamp=await run(`(()=>{
    const control=document.querySelector('mezzotint-impression-ticket'),root=control.shadowRoot;
    const press=root.querySelector('.press'),seal=root.querySelector('.seal');
    const first=getComputedStyle(press).transform;
    getComputedStyle(seal).opacity;root.querySelector('input').click();getComputedStyle(seal).opacity;
    const p=press.getAnimations()[0],a=seal.getAnimations().find(x=>x.transitionProperty==='opacity');
    if(!p||!a)return null;
    p.pause();a.pause();p.currentTime=120;a.currentTime=120;
    const down=getComputedStyle(press).transform,unmarked=Number(getComputedStyle(seal).opacity);
    p.currentTime=263;a.currentTime=263;
    const marked=Number(getComputedStyle(seal).opacity);
    p.finish();a.finish();
    return {moved:down!==first,unmarked,marked};
  })()`);
  assert.ok(stamp?.moved&&stamp.unmarked===0&&stamp.marked>0,'Stamp motion leads the deposited print');
  assert.deepEqual(exceptions,[]);
  if(process.env.SCREENSHOT){
    const {data}=await cdp('Page.captureScreenshot',{format:'png'});
    await import('node:fs/promises').then(fs=>fs.writeFile(process.env.SCREENSHOT,Buffer.from(data,'base64')));
  }
  console.log('Verified gallery and isolated crop editor: programmatic and pixel geometry, native keyboard clamp, pointer draft/commit, crop proof, focus-retaining proof order, form submission/reset/required/disabled, stamp timing, mobile touch, and reduced motion.');
}finally{
  ws?.close();
  if(chrome.exitCode===null)chrome.kill();
  server.close();
  await delay(180);
  await rm(profile,{recursive:true,force:true,maxRetries:3});
}
