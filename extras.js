/* V9 — original user-supplied sprite sheet, rendered by CSS without altering the characters. */
(() => {
 const source='assets/haie.jpg';
 const sets={
  Diego:{asset:source,size:[2400,1792],frames:{neutral:[70,42,480,326],good:[70,670,480,275],laugh:[675,670,465,275],thoughtful:[70,372,480,298],annoyed:[70,945,480,265],snack:[70,1210,480,280],tired:[70,1491,480,295]}},
  Rico:{asset:source,size:[2400,1792],frames:{neutral:[1875,35,450,334],good:[1300,674,445,270],laugh:[1290,40,450,329],thoughtful:[1300,370,445,300],annoyed:[1300,945,445,266],snack:[1300,1210,445,280],tired:[1300,1490,425,295]}},
  Meike:{asset:'assets/meike.jpg',size:[1199,1312],frames:{neutral:[0,0,1199,1312]}}
 };
 const states=new WeakMap(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const allow=()=>!reduced.matches&&!document.hidden&&document.documentElement.dataset.worldMotion!=='off';
 function frame(r,key){
  const [x,y,w,h]=r.cfg.frames[key]||r.cfg.frames.neutral,[W,H]=r.cfg.size;
  r.sprite.style.setProperty('--sw',W/w*100+'%');r.sprite.style.setProperty('--sh',H/h*100+'%');
  r.sprite.style.setProperty('--sx',(W===w?0:x/(W-w)*100)+'%');r.sprite.style.setProperty('--sy',(H===h?0:y/(H-h)*100)+'%');
  // Keep the frame aspect ratio; no stretching of the original character.
  r.sprite.style.aspectRatio=w+'/'+h;
 }
 function unmount(target){const r=states.get(target);if(!r)return;clearInterval(r.timer);clearTimeout(r.revert);states.delete(target);target.classList.remove('special-target','special-mini','special-react','special-speaking');delete target.dataset.special;}
 function mount(target,char,mini){
  unmount(target);window.ChaosRig?.unmount?.(target);
  const cfg=sets[char.name];if(!cfg)return false;
  target.parentElement?.classList.remove('rig-full');
  target.classList.add('special-target');target.classList.toggle('special-mini',mini);target.dataset.special=char.name.toLowerCase();
  const sprite=document.createElement('span');sprite.className='special-sprite';sprite.style.backgroundImage='url("'+cfg.asset+'")';sprite.setAttribute('role','img');sprite.setAttribute('aria-label',char.name);
  target.replaceChildren(sprite);
  if(!mini){const [, ,w,h]=cfg.frames.neutral,mobile=matchMedia('(max-width:600px)').matches;let mw=mobile?174:212,mh=mobile?155:222;if(target.id==='daily-portrait'||target.id==='voice-banter-portrait'){mw=Math.min(mw,Math.max(60,target.parentElement.clientWidth-8));mh=Math.min(mh,Math.max(60,target.parentElement.clientHeight-8))}const scale=Math.min(mw/w,mh/h);target.style.width=w*scale+'px';target.style.height=h*scale+'px';target.style.clipPath='none';target.style.borderRadius='8px'}
  const r={cfg,sprite,target,speaking:false,step:0};states.set(target,r);frame(r,'neutral');
  if(!mini&&char.name!=='Meike'){r.timer=setInterval(()=>{if(!target.isConnected){unmount(target);return}if(!allow()||target.id==='character-crop'&&!document.getElementById('motto-dialog').open||target.id==='daily-portrait'&&document.getElementById('motto-dialog').open||target.id==='voice-banter-portrait'&&document.getElementById('voice-banter-stage').hidden)return;if(r.speaking)frame(r,++r.step%2?'laugh':'neutral');else if(!r.revert){const moods=['neutral','good','neutral','thoughtful','snack','neutral'];frame(r,moods[Math.floor(r.step++/5)%moods.length])}},320)}
  return true;
 }
 function react(target,key){const r=states.get(target);if(!r||!allow())return;clearTimeout(r.revert);frame(r,key==='tap'?'snack':key==='entrance'?'good':key);target.classList.remove('special-react');void target.offsetWidth;target.classList.add('special-react');r.revert=setTimeout(()=>{r.revert=0;frame(r,'neutral');target.classList.remove('special-react')},1350)}
 function speak(target,on){const r=states.get(target);if(!r)return;r.speaking=on;target.classList.toggle('special-speaking',on);if(!on)frame(r,'neutral')}
 window.ChaosExtras={sets,mount,unmount,react,speak};
})();
