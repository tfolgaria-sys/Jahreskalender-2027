/* Chaos-Crew 7 — locally stored collections, settings and a short reaction game. */
(() => {
 'use strict';
 const el=id=>document.getElementById(id);
 const settingsDialog=el('settings-dialog'),album=el('crew-album'),motto=el('motto-dialog');
 const names=characters.map(c=>c.name);
 const monthsShort=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
 const secretDays=[11,19,7,23,14,9,25,17,5,21,13,28];
 let stars=new Set(),best=0,equipped={},legacyCrew=null;
 try{
  const saved=JSON.parse(localStorage.getItem('chaos-collection-v7')||'{}');
  stars=new Set((Array.isArray(saved.stars)?saved.stars:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<12));
  best=Number.isInteger(saved.best)?Math.max(0,Math.min(500,saved.best)):0;
  if(Array.isArray(saved.legacyCrew))legacyCrew=new Set(saved.legacyCrew.filter(n=>names.includes(n)));
  if(saved.equipped&&typeof saved.equipped==='object')for(const name of names)if(typeof saved.equipped[name]==='string')equipped[name]=saved.equipped[name];
 }catch{}
 function persist(){try{localStorage.setItem('chaos-collection-v7',JSON.stringify({stars:[...stars],best,equipped,legacyCrew:[...legacyCrew]}))}catch{}}
 if(!legacyCrew){legacyCrew=new Set([...seen].filter(i=>Number.isInteger(i)&&i>=0&&i<dates.length).map(i=>characters[(i*3+Math.floor(i/7))%7].name));persist()}
 function collected(){
  return new Set([...legacyCrew,...[...seen].filter(i=>Number.isInteger(i)&&i>=0&&i<dates.length).map(i=>characterFor(i).name)]);
 }
 const accessories=[
  {id:'hat',name:'Partyhut',icon:'🥳',unlocked:()=>collected().size>=3},
  {id:'crown',name:'Königskrone',icon:'👑',unlocked:()=>legacyCrew.size===7||collected().size===characters.length},
  {id:'star',name:'Zauberstern',icon:'🌟',unlocked:()=>stars.size>=3},
  {id:'medal',name:'Chaos-Medaille',icon:'🏅',unlocked:()=>best>=7}
 ];
 function accessoryFor(name){return accessories.find(a=>a.id===equipped[name]&&a.unlocked())}
 function showAccessory(parent,name){
  if(!parent)return;
  let badge=parent.querySelector('.crew-accessory'),item=accessoryFor(name);
  if(!item){if(badge)badge.remove();return}
  if(!badge){badge=document.createElement('span');badge.className='crew-accessory';badge.setAttribute('aria-hidden','true');parent.append(badge)}
  badge.textContent=item.icon;badge.title=item.name;
 }
 function syncAccessories(){
  showAccessory(el('daily-portrait').parentElement,characterFor(homeIndex).name);
  if(motto.open)showAccessory(el('character-frame'),characterFor(selected).name);
 }
 const achievements=[
  {icon:'☕',name:'Morgenmuffel-Profi',desc:'7 Tage entdeckt',done:()=>seen.size>=7},
  {icon:'🧠',name:'Professioneller Grübler',desc:'30 Tage entdeckt',done:()=>seen.size>=30},
  {icon:'💗',name:'Herzenssammler',desc:'10 Lieblingssprüche gespeichert',done:()=>favorites.size>=10},
  {icon:'✨',name:'Drei Chaoten',desc:'3 Figuren entdeckt · Partyhut',done:()=>collected().size>=3},
  {icon:'👑',name:'Komplette Crew',desc:'Alle 10 Figuren · Königskrone',done:()=>collected().size===characters.length},
  {icon:'🌟',name:'Sternenzauber',desc:'3 Geheimsterne · Zauberstern',done:()=>stars.size>=3},
  {icon:'🌌',name:'Sternenjäger',desc:'Alle 12 Geheimsterne gesammelt',done:()=>stars.size===12},
  {icon:'🏅',name:'Bruno-Bändiger',desc:'7 Punkte im Minispiel · Chaos-Medaille',done:()=>best>=7},
  {icon:'🏆',name:'Chaos-Legende',desc:'Alle 365 Tage entdeckt',done:()=>seen.size===365}
 ];
 function renderAlbum(){
  const unlocked=collected(),grid=el('crew-album-grid');grid.replaceChildren();
  el('crew-album-subtitle').textContent=unlocked.size===characters.length?'Die gesamte Chaos-Crew ist versammelt!':'Jeden Tag ein neuer Grund zum Grinsen.';
  el('crew-figure-progress').textContent=unlocked.size+'/'+characters.length+' Figuren';
  el('crew-star-progress').textContent=stars.size+'/12 Sterne';
  for(const char of characters){
   const open=unlocked.has(char.name),card=document.createElement('article');
   card.className='crew-sticker'+(open?'':' locked');card.style.setProperty('--sticker',char.tint);
   const img=document.createElement('div');img.className='crew-sticker-image';portrait(img,char,true);if(open)showAccessory(img,char.name);
   const label=document.createElement('strong');label.textContent=char.name;
   const state=document.createElement('small');state.textContent=open?'✓ Entdeckt':'Noch nicht entdeckt';
   card.append(img,label,state);
   if(open){
    const select=document.createElement('select');select.dataset.character=char.name;select.setAttribute('aria-label','Accessoire für '+char.name);
    const none=document.createElement('option');none.value='';none.textContent='Ohne Accessoire';select.append(none);
    for(const a of accessories){const opt=document.createElement('option');opt.value=a.id;opt.textContent=(a.unlocked()?a.icon:'🔒')+' '+a.name;opt.disabled=!a.unlocked();select.append(opt)}
    select.value=accessoryFor(char.name)?.id||'';
    select.addEventListener('change',()=>{if(select.value&&accessories.some(a=>a.id===select.value&&a.unlocked()))equipped[char.name]=select.value;else delete equipped[char.name];persist();showAccessory(img,char.name);syncAccessories()});
    card.append(select);
   }
   grid.append(card);
  }
  const starGrid=el('crew-stars');starGrid.replaceChildren();
  monthsShort.forEach((name,m)=>{
   const item=document.createElement('div');item.className='crew-star'+(stars.has(m)?' found':'');
   const icon=document.createElement('span');icon.textContent=stars.has(m)?'⭐':'☆';icon.setAttribute('aria-hidden','true');
   const label=document.createElement('span');label.textContent=name;label.style.fontSize='12px';
   item.setAttribute('aria-label',name+(stars.has(m)?' Stern gesammelt':' Stern noch verborgen'));item.append(icon,label);starGrid.append(item);
  });
  const list=el('crew-achievements');list.replaceChildren();
  for(const a of achievements){
   const done=a.done(),item=document.createElement('article');item.className='crew-achievement'+(done?' is-unlocked':'');
   const icon=document.createElement('span');icon.className='achievement-icon';icon.textContent=a.icon;
   const text=document.createElement('div'),title=document.createElement('strong'),desc=document.createElement('small');
   title.textContent=a.name;desc.textContent=a.desc;text.append(title,desc);
   const mark=document.createElement('span');mark.className='achievement-check';mark.textContent=done?'✓':'🔒';mark.setAttribute('aria-label',done?'Freigeschaltet':'Gesperrt');
   item.append(icon,text,mark);list.append(item);
  }
  el('crew-game-best').textContent=best;
 }
 function syncTreasure(){
  if(!motto.open)return;
  const d=dates[selected],m=d.getMonth(),secret=d.getDate()===secretDays[m];
  el('crew-treasure-row').hidden=!secret;
  el('crew-treasure').disabled=stars.has(m);
  el('crew-treasure').textContent=stars.has(m)?'⭐ Stern gesammelt':'⭐ Geheimfund einsammeln';
  el('crew-treasure-status').textContent=stars.has(m)?'Dieser Monatsstern gehört dir!':'Ein versteckter Monatsstern!';
 }
 el('crew-treasure').addEventListener('click',()=>{
  if(!motto.open)return;const d=dates[selected],m=d.getMonth();
  if(d.getDate()!==secretDays[m]||stars.has(m))return;
  stars.add(m);persist();syncTreasure();syncAccessories();
 });
 function openPanel(panel){
  if(panel.open)return;
  panel.showModal();document.body.style.overflow='hidden';panel.scrollTop=0;
 }
 function closePanel(panel){if(panel.open)panel.close()}
 el('settings-open').addEventListener('click',()=>openPanel(settingsDialog));
 el('settings-close').addEventListener('click',()=>closePanel(settingsDialog));
 settingsDialog.addEventListener('close',()=>{document.body.style.overflow='';window.ChaosVoice?.stopDialog();el('settings-open').focus({preventScroll:true})});
 function openAlbum(){renderAlbum();openPanel(album)}
 el('crew-album-open').addEventListener('click',openAlbum);el('nav-album').addEventListener('click',openAlbum);
 el('crew-album-close').addEventListener('click',()=>closePanel(album));
 album.addEventListener('close',()=>{finishGame(false);document.body.style.overflow='';const nav=matchMedia('(max-width:720px)').matches?'nav-album':'crew-album-open';el(nav).focus({preventScroll:true})});
 // Reaction game: 15 seconds, no penalties and no purchases.
 const tiles=[],gameGrid=el('crew-game-grid'),bruno=characters.find(c=>c.name==='Bruno');
 let running=false,active=-1,score=0,deadline=0,tickId=0,moveId=0;
 for(let i=0;i<9;i++){
  const tile=document.createElement('button');tile.type='button';tile.className='crew-game-tile';tile.disabled=true;tile.setAttribute('aria-label','Leeres Feld '+(i+1));
  tile.addEventListener('click',()=>{if(running&&Date.now()<deadline&&i===active){score++;el('crew-game-score').textContent=score;relocate()}});
  tiles.push(tile);gameGrid.append(tile);
 }
 function drawTiles(){
  tiles.forEach((tile,i)=>{
   const hit=running&&i===active;tile.classList.toggle('active',hit);tile.disabled=!running;
   tile.setAttribute('aria-label',hit?'Bruno fangen, Feld '+(i+1):'Leeres Feld '+(i+1));
   tile.replaceChildren();if(hit){const face=document.createElement('span');face.className='crew-game-face';portrait(face,bruno,true);tile.append(face)}
  });
 }
 function relocate(){
  if(!running)return;let n=Math.floor(Math.random()*8);if(n>=active&&active>=0)n++;if(active<0)n=Math.floor(Math.random()*9);active=n;drawTiles();
 }
 function tick(){
  const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));el('crew-game-time').textContent=left;if(left===0)finishGame(true);
 }
 function finishGame(completed){
  if(!running)return;
  running=false;clearInterval(tickId);clearInterval(moveId);active=-1;drawTiles();
  el('crew-game-start').textContent='Erneut spielen';
  if(completed){if(score>best){best=score;persist();renderAlbum()}el('crew-game-status').textContent=score>=7?'Bruno ist empört! '+score+' Punkte.':score+' Punkte. Bruno behauptet, er habe dich gewinnen lassen.'}
  else {el('crew-game-status').textContent='Spiel beendet.';el('crew-game-time').textContent='15'}
 }
 function startGame(){
  if(running){finishGame(false);return}
  score=0;active=-1;running=true;deadline=Date.now()+15000;
  el('crew-game-score').textContent='0';el('crew-game-time').textContent='15';el('crew-game-start').textContent='Spiel beenden';el('crew-game-status').textContent='Los! Fang Bruno!';
  relocate();tickId=setInterval(tick,100);moveId=setInterval(relocate,1100);
 }
 el('crew-game-start').addEventListener('click',startGame);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finishGame(false)});
 document.addEventListener('click',()=>{syncTreasure();syncAccessories()});
 new MutationObserver(()=>{syncTreasure();syncAccessories()}).observe(motto,{attributes:true,attributeFilter:['open']});
 new MutationObserver(()=>{syncTreasure();syncAccessories()}).observe(el('dialog-date'),{childList:true});
 syncAccessories();
})();


