/* V14 — one playful, non-interactive sticker per page launch. */
(() => {
 'use strict';
 const names=['Bob','Trixie-Belle','Bert','Spike','Bite','Bruno','Papagei','Diego','Rico','Meike'];
 const sides=['left','right','top','bottom'];
 const pick=(a)=>a[Math.floor(Math.random()*a.length)];
 const name=pick(names),side=pick(sides);
 const source='assets/launch-stickers/'+name.toLowerCase()+'.webp';
 let shown=false,finished=false;
 function show(){
  if(shown||finished||document.hidden)return;
  shown=true;
  const node=document.createElement('div');node.className='launch-sticker';node.dataset.side=side;node.dataset.character=name;node.setAttribute('aria-hidden','true');
  node.style.setProperty('--along',(23+Math.random()*54).toFixed(1)+'%');
  node.style.backgroundImage='url('+source+')';
  // With the daily motto already open, attach inside its top layer.
  const motto=document.getElementById('motto-dialog');
  (motto?.open?motto:document.body).append(node);
  let timer=0;
  function clean(){if(finished)return;finished=true;clearTimeout(timer);node.remove();document.removeEventListener('visibilitychange',onVisibility);motto?.removeEventListener('close',clean)}
  function onVisibility(){if(document.hidden)clean()}
  // Pointer events are disabled; the calendar remains usable.
  node.addEventListener('animationend',clean,{once:true});
  motto?.addEventListener('close',clean,{once:true});
  document.addEventListener('visibilitychange',onVisibility);
  timer=setTimeout(clean,2050);
 }
 const img=new Image();
 img.addEventListener('load',()=>{if(document.hidden){const visible=()=>{if(!document.hidden){document.removeEventListener('visibilitychange',visible);show()}};document.addEventListener('visibilitychange',visible)}else show()},{once:true});
 img.addEventListener('error',()=>{finished=true},{once:true});
 img.src=source;
})();
