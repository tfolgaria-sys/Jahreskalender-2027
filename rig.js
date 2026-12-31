/* Chaos-Crew 5 — lightweight 2D rig using the original portrait pixels.
   No image downloads beyond the two existing local assets; no third-party service. */
(function(){
 'use strict';
 const rigs=new WeakMap();
 const configs={
  Bob:{eyes:[[108,416,24,27],[161,415,19,25]],parts:[[81,315,30,66,'ear'],[160,319,29,60,'ear']],mouth:[143,448,27,17]},
  'Trixie-Belle':{eyes:[[232,406,20,25],[290,407,23,26]],parts:[[220,329,19,36,'ear'],[324,332,20,36,'ear']],mouth:[254,449,35,16]},
  Bert:{eyes:[[406,446,19,22],[467,446,20,22]],parts:[[375,424,24,48,'gill'],[532,424,26,48,'gill']],mouth:[441,474,39,13]},
  Spike:{crop:[486,50,304,507],polygon:[[486,229],[555,229],[557,50],[755,50],[763,228],[790,238],[790,266],[748,278],[746,315],[753,346],[727,369],[731,445],[706,493],[704,557],[578,557],[578,375],[559,367],[559,316],[486,312]],eyes:[[613,174,42,45],[697,179,45,46]],parts:[[548,276,60,37,'wing'],[743,275,40,31,'wing'],[607,92,42,43,'antenna'],[699,94,42,43,'antenna']],mouth:[663,245,48,23]},
  Bite:{crop:[748,82,286,469],polygon:[[788,82],[960,82],[973,230],[1034,229],[1034,304],[992,328],[1001,445],[968,500],[969,551],[832,551],[832,507],[813,492],[770,448],[760,344],[748,319],[750,277],[787,275]],eyes:[[839,196,29,32],[896,195,34,36]],parts:[[773,294,24,22,'wing'],[991,275,36,39,'wing'],[830,120,33,40,'antenna'],[908,124,32,40,'antenna']],mouth:[877,246,52,21]},
  Bruno:{eyes:[[395,492,58,66],[602,477,58,68]],parts:[[795,225,231,236,'pinwheel']],mouth:[488,610,111,72]},
  Papagei:{eyes:[[354,203,10,11]],parts:[[339,238,17,25,'wing']],mouth:[374,206,9,13]}
 };
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const unit=n=>clamp(n,-1,1);
 function polygon(points,crop){
  const [x,y,w,h]=crop;
  return 'polygon('+points.map(([a,b])=>((a-x)/w*100).toFixed(2)+'% '+((b-y)/h*100).toFixed(2)+'%').join(',')+')';
 }
 // Each localized patch samples from the unmodified source, avoiding seams at its edge.
 function makePatch(feature,crop,W,H,type){
  const [cx,cy,rx,ry]=feature,[x,y,w,h]=crop;
  const u=(cx-x)*W/w,v=(cy-y)*H/h,a=rx*W/w,b=ry*H/h;
  const l=clamp(Math.floor(u-a),0,W),t=clamp(Math.floor(v-b),0,H),r=clamp(Math.ceil(u+a)+1,0,W),bottom=clamp(Math.ceil(v+b)+1,0,H);
  if(r<=l||bottom<=t||a<1||b<1)return null;
  const ww=r-l,hh=bottom-t,N=ww*hh,dx=new Float32Array(N),dy=new Float32Array(N),weights=new Float32Array(N),blinkMap=new Float32Array(N);
  for(let j=0;j<hh;j++)for(let i=0;i<ww;i++){
   const k=j*ww+i,xx=(l+i-u)/a,yy=(t+j-v)/b;
   dx[k]=xx;dy[k]=yy;
   if(type==='eye'){
    if(Math.abs(xx)<1&&Math.abs(yy)<1){
     const edge=clamp((1-Math.abs(xx))/.27,0,1),xmask=edge*edge*(3-2*edge);
     weights[k]=xmask;
     blinkMap[k]=Math.sign(yy)*(1-Math.pow(1-Math.abs(yy),6))-yy;
    }
   }else{
    const rad=xx*xx+yy*yy;
    if(type==='pinwheel'){const edge=clamp((1-Math.sqrt(rad))/.24,0,1);weights[k]=edge*edge*(3-2*edge)}else weights[k]=rad<1?Math.pow(1-rad,1.35):0;
   }
  }
  return {type,u,v,a,b,l,t,w:ww,h:hh,dx,dy,weights,blinkMap};
 }
 function renderPatch(ctx,base,p,amp,speaking=false){
  const dst=p.buffer||(p.buffer=ctx.createImageData(p.w,p.h));
  const src=base.data,out=dst.data,W=base.width,H=base.height;
  for(let j=0;j<p.h;j++)for(let i=0;i<p.w;i++){
   const k=j*p.w+i,x=p.l+i,y=p.t+j,weight=p.weights[k],xx=p.dx[k],yy=p.dy[k],index=k*4;
   if(weight<=0||Math.abs(amp)<.001){
    const from=(y*W+x)*4;out[index]=src[from];out[index+1]=src[from+1];out[index+2]=src[from+2];out[index+3]=src[from+3];continue;
   }
   let sx=x,sy=y;
   if(p.type==='eye')sy+=p.b*p.blinkMap[k]*weight*amp;
   else if(p.type==='mouth'){
    if(speaking){sy-=yy*p.b*.62*weight*amp;sx+=xx*p.a*.11*weight*amp}else{sy+=(-yy*.26+Math.abs(xx)*.29)*p.b*weight*amp;sx-=xx*p.a*.07*weight*amp;}
   }else if(p.type==='wing')sy-=p.b*.38*amp*weight;
   else if(p.type==='gill'){sx-=p.a*.19*amp*weight;sy-=p.b*.22*amp*weight}
   else if(p.type==='ear'||p.type==='antenna'){sx-=p.a*.35*amp*weight*(.7-.3*yy);sy+=p.b*.075*amp*weight}
   else if(p.type==='pinwheel'){
    const angle=.17*amp*weight,c=Math.cos(angle),s=Math.sin(angle),a=x-p.u,b=y-p.v;
    sx=p.u+a*c+b*s;sy=p.v-a*s+b*c;
   }
   sx=clamp(sx,0,W-1);sy=clamp(sy,0,H-1);
   const x0=Math.floor(sx),y0=Math.floor(sy),x1=Math.min(W-1,x0+1),y1=Math.min(H-1,y0+1),xf=sx-x0,yf=sy-y0;
   const a=(y0*W+x0)*4,b=(y0*W+x1)*4,c=(y1*W+x0)*4,d=(y1*W+x1)*4;
   for(let q=0;q<4;q++)out[index+q]=Math.round((src[a+q]*(1-xf)+src[b+q]*xf)*(1-yf)+(src[c+q]*(1-xf)+src[d+q]*xf)*yf);
  }
  ctx.putImageData(dst,p.l,p.t);
 }
 function buildPatches(cfg,crop,W,H){
  return [...cfg.eyes.map(f=>makePatch(f,crop,W,H,'eye')),...cfg.parts.map(f=>makePatch(f,crop,W,H,f[4])),makePatch(cfg.mouth,crop,W,H,'mouth')].filter(Boolean);
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const dlg=()=>document.getElementById('motto-dialog');
 function allowed(target){
  if(document.hidden||reduced.matches||document.documentElement.dataset.worldMotion==='off'||!target.isConnected)return false;
  const modal=dlg();
  if(target.id==='voice-banter-portrait')return !!modal?.open&&!document.getElementById('voice-banter-stage')?.hidden;
  return target.id==='character-crop'?!!modal?.open:!modal?.open;
 }
 function stop(r){if(r.raf)cancelAnimationFrame(r.raf);r.raf=0;if(r.canvas)r.canvas.hidden=true}
 function dispose(r){stop(r);clearTimeout(r.timer);r.dead=true}
 function plan(r){clearTimeout(r.timer);if(!r.dead)r.timer=setTimeout(()=>{if(allowed(r.target)&&!r.raf&&!r.speaking)play(r,'idle');plan(r)},1600+Math.random()*3200)}
 function amplitude(type,mode,t){
  const pulse=Math.sin(Math.PI*t),blink=Math.max(0,1-Math.abs(t-.34)/.17);
  if(type==='eye')return (mode==='tired'?Math.max(0,1-Math.abs(t-.5)/.42):blink)*.97;
  if(type==='mouth')return (mode==='good'||mode==='entrance'?1:mode==='tap'?.92:mode==='thoughtful'?.32:mode==='annoyed'?-.45:0)*pulse;
  if(mode==='idle')return Math.sin(t*Math.PI*3)*.52*pulse;
  return Math.sin(t*Math.PI*(mode==='annoyed'?7:mode==='entrance'?6:4))*(mode==='annoyed'||mode==='entrance'?1:mode==='tired'?.25:.9)*pulse;
 }
 function play(r,mode){
  if(!r.ready||r.speaking||!allowed(r.target))return;
  stop(r);r.canvas.hidden=false;
  const start=performance.now(),duration=mode==='tired'?1250:mode==='idle'?950:mode==='entrance'?1550:1250;
  let previous=-Infinity;
  function tick(now){
   if(r.dead||!allowed(r.target)){stop(r);return}
   const t=Math.min(1,(now-start)/duration);
   if(t>=1){stop(r);return}
   if(now-previous>=38){
    previous=now;
    r.ctx.putImageData(r.base,0,0);
    for(const p of r.patches){const amount=amplitude(p.type,mode,t)*(p.type==='eye'?r.blinkStrength:1);if(Math.abs(amount)>.01)renderPatch(r.ctx,r.base,p,amount)}
   }
   r.raf=requestAnimationFrame(tick);
  }
  r.raf=requestAnimationFrame(tick);
 }
 function mount(target,char,img){
  const old=rigs.get(target);if(old)dispose(old);
  const cfg=configs[char.name];if(!cfg)return;
  const parent=target.parentElement;parent?.classList.toggle('rig-full',!!cfg.crop);
  const crop=cfg.crop||(char.bruno?[0,0,1024,1024]:char.crop);
  if(cfg.crop){
   const [x,y,w,h]=crop,maxW=Math.max(60,parent.clientWidth-10),maxH=Math.max(60,parent.clientHeight-10);
   const scale=Math.min(maxW/w,maxH/h);
   target.style.width=w*scale+'px';target.style.height=h*scale+'px';target.style.clipPath=polygon(cfg.polygon,crop);
   img.style.width=1034/w*100+'%';img.style.left=-x/w*100+'%';img.style.top=-y/h*100+'%';
  }
  const r={target,ready:false,dead:false,raf:0,timer:0,blinkStrength:char.name==='Spike'||char.name==='Bite'?.72:.87};rigs.set(target,r);
  function ready(){
   if(r.dead||!img.naturalWidth)return;
   try{
    const [x,y,w,h]=crop,displayW=parseFloat(target.style.width)||target.clientWidth||w,displayH=parseFloat(target.style.height)||target.clientHeight||h;
    const pixelScale=Math.min(1.65,window.devicePixelRatio||1,360/Math.max(displayW,displayH));
    const W=Math.max(1,Math.round(displayW*pixelScale)),H=Math.max(1,Math.round(displayH*pixelScale));
    const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;canvas.className='crew-rig-canvas';canvas.setAttribute('aria-hidden','true');canvas.hidden=true;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return;
    ctx.drawImage(img,x,y,w,h,0,0,W,H);
    r.base=ctx.getImageData(0,0,W,H);r.ctx=ctx;r.canvas=canvas;r.patches=buildPatches(cfg,crop,W,H);
    target.append(canvas);r.ready=true;plan(r);if(r.speaking)talk(r);else if(r.pending){const action=r.pending;r.pending=null;play(r,action)}
   }catch{/* Original image remains as fallback. */}
  }
  if(img.complete&&img.naturalWidth)ready();else img.addEventListener('load',ready,{once:true});
 }
 function react(target,mode='tap'){window.ChaosExtras?.react(target,mode);const r=rigs.get(target);if(r){if(r.ready)play(r,mode);else r.pending=mode}}
 // Approximate speech articulation based on word boundaries and a rhythmic fallback.
 function talk(r){
  if(!r.ready||!r.speaking||!allowed(r.target))return;
  stop(r);r.canvas.hidden=false;
  const start=performance.now();let last=-Infinity;
  function tick(now){
   if(r.dead||!r.speaking||!allowed(r.target)){stop(r);return}
   if(now-last>=38){
    last=now;r.ctx.putImageData(r.base,0,0);
    const elapsed=(now-start)/1000, since=Math.max(0,(now-(r.boundary||start))/1000);
    const rhythm=.32+.32*Math.sin(elapsed*20)+.23*Math.sin(elapsed*32);
    const attack=Math.max(0,1-since/.19)*.36;
    const strength=clamp(rhythm+attack,.05,.95);
    for(const p of r.patches){if(p.type==='mouth')renderPatch(r.ctx,r.base,p,strength,true);else if(p.type==='eye'){const blink=Math.max(0,1-Math.abs(elapsed%3.2-2.8)/.13);if(blink>.01)renderPatch(r.ctx,r.base,p,blink*r.blinkStrength)}else{const sway=Math.sin(elapsed*6)*.44+Math.sin(elapsed*11)*.16;renderPatch(r.ctx,r.base,p,sway)}}
   }
   r.raf=requestAnimationFrame(tick);
  }
  r.raf=requestAnimationFrame(tick);
 }
 function setSpeaking(target,active){window.ChaosExtras?.speak(target,active);
  const r=rigs.get(target);if(!r)return;
  r.speaking=!!active;
  if(active){r.boundary=performance.now();talk(r)}else stop(r);
 }
 function speechPulse(target){const r=rigs.get(target);if(r&&r.speaking){r.boundary=performance.now();if(!r.raf)talk(r)}}
 function unmount(target){const r=rigs.get(target);if(r){dispose(r);rigs.delete(target)}}
 window.ChaosRig={mount,react,setSpeaking,speechPulse,unmount};
 document.addEventListener('click',e=>{if(e.target.closest('#character-frame'))react(document.getElementById('character-crop'),'tap');});
 document.addEventListener('change',e=>{if(e.target.id==='mood-select'&&e.target.value)react(document.getElementById('character-crop'),e.target.value);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const id of ['daily-portrait','character-crop','voice-banter-portrait']){const r=rigs.get(document.getElementById(id));if(r)stop(r)}});
})();




