/* Chaos-Welt 4.0 — locally stored settings; no network or tracking. */
(() => {
 'use strict';
 const el=id=>document.getElementById(id);
 const root=document.documentElement;
 const dialog=el('motto-dialog');
 const seasonNames={spring:['🌸','Frühling'],summer:['☀️','Sommer'],autumn:['🍂','Herbst'],winter:['❄️','Winter']};
 const lightNames={morning:'· Sonnenaufgang',day:'· Tageslicht',evening:'· Sonnenuntergang',night:'· Sternennacht'};
 const seasonFor=m=>m>=2&&m<=4?'spring':m>=5&&m<=7?'summer':m>=8&&m<=10?'autumn':'winter';
 const lightFor=h=>h>=5&&h<9?'morning':h>=9&&h<17?'day':h>=17&&h<21?'evening':'night';
 const defaults={season:'auto',light:'auto',motion:true,sound:true};
 let prefs={...defaults};
 try {
  const stored=localStorage.getItem('chaos-world-v7');
  const saved=JSON.parse(stored||localStorage.getItem('chaos-world-v4')||'{}');
  if(saved&&typeof saved==='object'){
   if(saved.season==='auto'||Object.hasOwn(seasonNames,saved.season))prefs.season=saved.season;
   if(saved.light==='auto'||Object.hasOwn(lightNames,saved.light))prefs.light=saved.light;
   if(stored&&typeof saved.motion==='boolean')prefs.motion=saved.motion;
   if(stored&&typeof saved.sound==='boolean')prefs.sound=saved.sound;
  }
 }catch{}
 function persist(){try{localStorage.setItem('chaos-world-v7',JSON.stringify(prefs))}catch{}}
 persist(); // Once on v7: effects enabled, subsequent choices preserved.
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const mobile=matchMedia('(max-width:720px)');
 const fields={season:el('world-season'),light:el('world-light'),motion:el('world-motion'),sound:el('world-sound')};
 fields.season.value=prefs.season;fields.light.value=prefs.light;fields.motion.checked=prefs.motion;fields.sound.checked=prefs.sound;
 const layerPage=el('world-page-particles'),layerDialog=el('world-dialog-particles');
 function effectiveDate(){return dialog.open?dates[selected]:currentView==='month'?new Date(year,shownMonth,1):dates[homeIndex]}
 function particleLayer(layer,season,light,count){
  const key=season+'|'+light+'|'+count;
  if(layer.dataset.key===key)return;
  layer.dataset.key=key;
  const frag=document.createDocumentFragment();
  for(let i=0;i<count;i++){
   const p=document.createElement('span');
   const star=light==='night'&&i%5===0;
   p.className='world-particle world-particle-'+(star?'star':season);
   const size=star?5+Math.random()*5:season==='winter'?4+Math.random()*9:season==='summer'?8+Math.random()*15:8+Math.random()*10;
   const duration=season==='summer'?12+Math.random()*10:10+Math.random()*13;
   p.style.setProperty('--x',(Math.random()*100).toFixed(2)+'%');
   p.style.setProperty('--sz',size.toFixed(1)+'px');
   p.style.setProperty('--duration',duration.toFixed(2)+'s');
   p.style.setProperty('--delay',(-Math.random()*duration).toFixed(2)+'s');
   p.style.setProperty('--drift',(Math.random()*100-50).toFixed(1)+'px');
   p.style.setProperty('--rotation',(Math.random()*420-210).toFixed(0)+'deg');
   if(season==='summer'&&star){p.style.bottom='auto';p.style.top='-28px'}
   frag.append(p);
  }
  layer.replaceChildren(frag);
 }
 const banters=[
  [['Bob','Heute nehme ich mir Zeit für mich.'],['Bruno','Gut. Meine Aufgaben erledigen sich dann vermutlich in deiner Freizeit.']],
  [['Trixie-Belle','Jeder von uns ist einzigartig!'],['Spike','Zum Glück. Ich käme mit zwei von dir nicht klar.']],
  [['Bert','Stille kann manchmal die beste Antwort sein.'],['Papagei','Das ist eine interessante Theorie. Ich werde sie nicht ausprobieren.']],
  [['Bite','Ich habe meine Komfortzone verlassen.'],['Bob','Wohin?'],['Bite','Ins Bett. Die Couch war zu unbequem.']],
  [['Bruno','Ich bin ein geborener Anführer.'],['Spike','Du führst bisher hauptsächlich Selbstgespräche.']],
  [['Papagei','Ich sage nur, was alle denken.'],['Bert','Das Problem ist eher, dass du es dreimal sagst.']],
  [['Bob','Gute Vorsätze sind doch ein Anfang.'],['Bite','Meiner war, weniger anzufangen. Läuft.']],
  [['Spike','Realismus ist gescheiterter Optimismus.'],['Trixie-Belle','Und Sarkasmus ist Optimismus mit schlechtem Empfang.']],
  [['Bert','Nicht alles, was glänzt, ist Gold.'],['Bruno','Deshalb habe ich mein Windrad noch nicht verkauft.']],
  [['Trixie-Belle','Man muss auch mal loslassen.'],['Bob','Meine Decke ist davon ausdrücklich ausgenommen.']],
  [['Bite','Ich kenne meine Grenzen.'],['Spike','Du kennst vor allem die Öffnungszeiten der Küche.']],
  [['Papagei','Ich habe eine völlig neue Perspektive.'],['Bruno','Du sitzt auf dem Schrank.']],
  [['Bruno','Heute wird Geschichte geschrieben.'],['Bert','Hoffentlich mit Radiergummi.']],
  [['Bob','Manchmal reicht ein kleiner Schritt.'],['Trixie-Belle','Absolut! Aber bitte mit Glitzer.']]
 ];
 let lastDialogIndex=-1;
 function renderBanter(){
  const target=el('world-banter-lines');
  const friday=dates[selected].getDay()===5;
  const sharkChat=[
   [['Diego','Käääse! Ist das heute ein offizielles Tagesmotto?'],['Rico','Nur wenn du anschließend auch die Flossen bewegst.']],
   [['Rico','Ich habe eine ganz andere Perspektive.'],['Diego','Solange die Perspektive Käse enthält, bin ich dabei.']],
   [['Diego','Ich schwimme heute gegen den Stress.'],['Rico','Sehr gut. Der Stress schwimmt sowieso in die falsche Richtung.']]
  ];
  const fridayChats=[
   [['Bruno','Moment! Wer hat genehmigt, dass Meike freitags frei hat?'],['Meike','ICH! Musik an, Chef aus!'],['Diego','Käääse für alle!']],
   [['Rico','Meike, ist das heute wieder eine Tanzveranstaltung?'],['Meike','Natürlich! Freitag ist ein großartiger Tag!'],['Bob','Ich tanze innerlich mit.']],
   [['Spike','Freitag frei? Das klingt verdächtig nach guter Laune.'],['Meike','Erwischt! Und zwar ohne schlechtes Gewissen.'],['Rico','Hai five!']]
  ];
  const base=friday?fridayChats[Math.floor(selected/7)%fridayChats.length]:selected%3===0?sharkChat[Math.floor(selected/3)%sharkChat.length]:banters[((selected*5)+Math.floor(selected/14))%banters.length];
  const lead=characterFor(selected).name;
  const interrupters=characters.filter(c=>c.name!==lead&&!base.some(([n])=>n===c.name));
  const interrupter=interrupters[(selected+Math.floor(selected/7))%interrupters.length];
  const retorts=['Moment mal! Wer hat hier eigentlich das letzte Wort?','Halt! Ich war noch nicht fertig mit Zuhören.','Äh, ja. Kann ich jetzt auch was sagen?','Einspruch! Obwohl ich keine Ahnung habe, wogegen.','Pssst! Ich habe gerade einen Gedanken. Selten genug.','Und ich? Ich wurde offensichtlich wieder nicht gefragt.','Also wirklich! Ich komme mir hier vor wie in einer Talkshow.'];
  const spoken=window.ChaosReactionManifest?.[interrupter.name]?.banter;
  const lines=[...base,[interrupter.name,spoken?.text||retorts[selected%retorts.length]]];
  if(el('chaos-mode').value==='wild'){const other=characters.filter(c=>c.name!==lead&&!lines.some(([n])=>n===c.name));if(other.length)lines.push([other[selected%other.length].name,['Ich habe offiziell nichts verstanden. Weiter so!','Kann jemand Kekse zu diesem Drama reichen?','Das hätte auch eine E-Mail sein können. Zum Glück nicht.'][selected%3]]);}
  const frag=document.createDocumentFragment();
  for(const [name,quote] of lines){
   const line=document.createElement('p');line.className='world-banter-line comic-interjection';line.style.setProperty('--comic-delay',(0.55+frag.childNodes.length*.32)+'s');line.style.setProperty('--comic-tint',characters.find(c=>c.name===name).tint);
   const label=document.createElement('b');label.textContent=name;
   const body=document.createElement('span');body.textContent='„'+quote+'“';
   const face=document.createElement('span');face.className='comic-mini-face';portrait(face,characters.find(c=>c.name===name),true);line.append(face,label,body);frag.append(line);
  }
  target.replaceChildren(frag);
 }
 function resetBanter(){
  el('world-banter-lines').hidden=true;

 }
 function eventFor(d){
  const m=d.getMonth(),n=d.getDate();
  if(m===0&&n===1)return '🎉 Neujahr und MEIKE FREI! Die Discokugel eröffnet 2027.';
  if(d.getDay()===5)return '🪩 MEIKE FREI! Stimmungsmeike übernimmt den großartigen Freitag.';
  if(m===3&&n===1)return '🤡 1. April: Heute ist sogar die Wahrheit verdächtig.';
  if(m===9&&n===31)return '🎃 Halloween: Die Crew ist heute offiziell unheimlich.';
  if(m===11&&n>=24&&n<=26)return '🎄 Weihnachten: Frieden auf Erden. Bei Bruno noch in Bearbeitung.';
  if(m===11&&n===31)return '🎆 Silvester: Glückwunsch, du hast das Jahr überlebt!';
  if(d.getDay()===5&&n===13)return '👀 Freitag, der 13.: Bruno behauptet, alles unter Kontrolle zu haben.';
  return '';
 }
 function refresh(){
  const date=effectiveDate();
  const season=prefs.season==='auto'?seasonFor(date.getMonth()):prefs.season;
  const light=prefs.light==='auto'?lightFor(new Date().getHours()):prefs.light;
  const animate=prefs.motion&&!reduce.matches&&!document.hidden;
  root.dataset.season=season;root.dataset.worldLight=light;root.dataset.worldMotion=animate?'on':'off';
  el('world-season-icon').textContent=seasonNames[season][0];
  el('world-season-label').textContent=seasonNames[season][1];
  el('world-time-label').textContent=lightNames[light];
  el('daily-home').dataset.crew=characterFor(homeIndex).name.toLowerCase();
  el('character-frame').dataset.crew=characterFor(selected).name.toLowerCase();
  particleLayer(layerPage,season,light,animate&&!dialog.open?(mobile.matches?18:28):0);
  particleLayer(layerDialog,season,light,animate&&dialog.open?12:0);
  if(dialog.open){
   if(lastDialogIndex!==selected){renderBanter();el('world-banter-lines').hidden=false;lastDialogIndex=selected}
   const event=eventFor(dates[selected]);el('world-event').hidden=!event;el('world-event').textContent=event;
  }else if(lastDialogIndex!==-1){lastDialogIndex=-1;resetBanter()}
 }
 // Locally synthesized short UI sound effects, not songs. Sound is opt-in.
 let audioCtx;
 async function fx(kind){
  if(!prefs.sound)return;
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  try{
   audioCtx=audioCtx||new Audio();
   if(audioCtx.state==='suspended')await audioCtx.resume();
   if(audioCtx.state!=='running')return;
   const t=audioCtx.currentTime,osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),filter=audioCtx.createBiquadFilter();
   const char=characterFor(selected).name;
   const hover=kind==='figure';const buzz=hover&&(char==='Spike'||char==='Bite');
   osc.type=buzz?'triangle':'sine';
   osc.frequency.setValueAtTime(buzz?160:hover?410:560,t);
   osc.frequency.exponentialRampToValueAtTime(buzz?240:hover?210:330,t+.12);
   filter.type='lowpass';filter.frequency.value=buzz?520:1600;
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.065,t+.018);gain.gain.exponentialRampToValueAtTime(.0001,t+.16);
   osc.connect(filter);filter.connect(gain);gain.connect(audioCtx.destination);osc.start(t);osc.stop(t+.18);
   osc.onended=()=>{osc.disconnect();filter.disconnect();gain.disconnect()};
  }catch{}
 }
 for(const [key,input] of Object.entries(fields)){
  input.addEventListener('change',()=>{
   prefs[key]=input.type==='checkbox'?input.checked:input.value;persist();refresh();
   if(key==='sound'&&prefs.sound)fx('pop');
  });
 }

 document.addEventListener('click',e=>{
  if(e.target.closest('#character-frame'))fx('figure');
  else if(e.target.closest('.day,#daily-discover,#prev-day,#next-day,#nav-random,#random,#today,#settings-open,#crew-album-open,#nav-album,#crew-treasure,#crew-game-start,.crew-game-tile'))fx('pop');
  refresh();
 });
 document.addEventListener('change',e=>{if(e.target===el('month-picker'))refresh()});
 el('calendar').addEventListener('touchend',refresh,{passive:true});
 dialog.addEventListener('close',refresh);
 new MutationObserver(refresh).observe(dialog,{attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',refresh);
 for(const q of [reduce,mobile]){if(q.addEventListener)q.addEventListener('change',refresh);else if(q.addListener)q.addListener(refresh)}
 window.ChaosWorld={refresh,effect:fx};
 setInterval(()=>{if(!document.hidden)refresh()},60000);
 refresh();
})();






