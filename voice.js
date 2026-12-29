/* Chaos-Crew 6 — device speech, configurable character profiles, queued dialogues.
   No API key, account or prerecorded voice assets; browser/OS availability varies. */
(() => {
 'use strict';
 const el=id=>document.getElementById(id);
 const synth=window.speechSynthesis;
 const Speech=window.SpeechSynthesisUtterance;
 const supported=!!synth&&typeof Speech==='function';
 const oldDefaults={Bob:[.85,.86],'Trixie-Belle':[1.3,1.02],Bert:[.75,.78],Spike:[1.1,1.12],Bite:[.65,.85],Bruno:[1.35,1.08],Papagei:[1.55,1.2]};
 const profiles={
  Bob:{pitch:.68,rate:.79,description:'Tiefer, gemütlicher Comic-Brummbär.',sample:'Ich könnte heute Großes vollbringen. Aber die Couch hat ein überzeugendes Gegenangebot.'},
  'Trixie-Belle':{pitch:1.78,rate:1.15,description:'Quietschvergnügt, glitzernd und frech.',sample:'Alles wird gut! Und falls nicht, streuen wir einfach ein bisschen Glitzer darüber.'},
  Bert:{pitch:1.13,rate:.71,description:'Verträumt, weich und genüsslich langsam.',sample:'Manchmal ist der Umweg der schönste Teil des Weges. Vor allem, wenn dort Kuchen steht.'},
  Spike:{pitch:1.44,rate:1.37,description:'Nervöser, schneller Schnaken-Schnatterer.',sample:'Ich würde ja etwas Nettes sagen. Aber dann wäre das Gespräch direkt langweilig.'},
  Bite:{pitch:.48,rate:.94,description:'Tiefer Comic-Bass mit trockenem Humor.',sample:'Ich nehme das Leben nicht zu ernst. Es nimmt mich schließlich auch nicht ernst.'},
  Bruno:{pitch:1.62,rate:1.25,description:'Kleiner, aufgeregter Boss mit großen Ansagen.',sample:'Ich bin hier der Boss! Alle anderen haben das nur noch nicht mitbekommen.'},
  Papagei:{pitch:1.94,rate:1.45,description:'Quiekender, vorlauter Turbo-Papagei.',sample:'Ich sage nur, was alle denken. Und sicherheitshalber wiederhole ich es auch noch mal.'},
  Diego:{pitch:1.56,rate:1.16,description:'Fröhlicher, blubbernder Käse-Hai.',sample:'Käääse! Äh, ich meine natürlich: Was gibt es heute Schönes?'},
  Rico:{pitch:.96,rate:.98,description:'Neugieriger, gemütlicher Hammerhai.',sample:'Ich sehe das aus zwei Richtungen. Und beide führen zum Käse.'},
  Meike:{pitch:1.48,rate:1.24,description:'Lebendige, fröhliche Stimmungsmeike.',sample:'Jaaaa! Freitags frei! Musik an, Stress aus!'}
 };
 const names=Object.keys(profiles),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 let saved={},migrating=false,auto=true,style='natural';
 try{style=localStorage.getItem('chaos-voice-style-v10')==='comic'?'comic':'natural'}catch{}
 try{const v8=localStorage.getItem('chaos-voices-v8');migrating=!v8;const x=JSON.parse(v8||localStorage.getItem('chaos-voices-v6')||'{}');auto=localStorage.getItem('chaos-auto-voice-v8')!=='off';if(x&&typeof x==='object')saved=x}catch{}
 const settings={};
 for(const name of names){
  const p=profiles[name],s=saved[name]||{};
  settings[name]={pitch:typeof s.pitch==='number'&&Number.isFinite(s.pitch)?(migrating&&s.pitch===oldDefaults[name]?.[0]?p.pitch:clamp(s.pitch,.45,2)):p.pitch,rate:typeof s.rate==='number'&&Number.isFinite(s.rate)?(migrating&&s.rate===oldDefaults[name]?.[1]?p.rate:clamp(s.rate,.6,1.5)):p.rate,uri:typeof s.uri==='string'?s.uri:''};
 }
 function save(){try{localStorage.setItem('chaos-voices-v8',JSON.stringify(settings))}catch{}}
 save();
 const styleField=el('voice-style');styleField.value=style;styleField.addEventListener('change',()=>{style=styleField.value;try{localStorage.setItem('chaos-voice-style-v10',style)}catch{}if(mode)stop()});
 const autoField=el('voice-auto');autoField.checked=auto;
 autoField.addEventListener('change',()=>{auto=autoField.checked;try{localStorage.setItem('chaos-auto-voice-v8',auto?'on':'off')}catch{}if(!auto&&(mode==='auto'||mode==='surprise'))stop()});
 el('world-sound').addEventListener('change',()=>{if(!el('world-sound').checked&&(mode==='auto'||mode==='surprise'))stop()});
 let voices=[];
 function updateVoices(){
  try{voices=supported?synth.getVoices().filter(v=>/^de(?:-|_|$)/i.test(v.lang||'')).sort((a,b)=>Number(b.localService)-Number(a.localService)||Number(/premium|enhanced|erweitert|hochwertig|siri/i.test(b.name))-Number(/premium|enhanced|erweitert|hochwertig|siri/i.test(a.name))||a.name.localeCompare(b.name,'de')):[]}catch{voices=[]}
  populateVoiceChoices();
 }
 function automaticVoice(name){
  const local=voices.filter(v=>v.localService),available=local.length?local:voices,quality=available.filter(v=>/premium|enhanced|erweitert|hochwertig|siri/i.test(v.name)),pool=style==='natural'&&quality.length?quality:available;
  return pool.length?pool[names.indexOf(name)%pool.length]:null;
 }
 function voiceFor(name){return voices.find(v=>v.voiceURI===settings[name].uri)||automaticVoice(name)}
 const charField=el('voice-character'),voiceField=el('voice-choice');
 for(const name of names){const o=document.createElement('option');o.value=name;o.textContent=name;charField.append(o)}
 charField.value='Bob';
 function populateVoiceChoices(){
  const name=charField.value||'Bob',choice=settings[name]?.uri||'';
  voiceField.replaceChildren();
  const auto=document.createElement('option');auto.value='';const v=automaticVoice(name);auto.textContent=v?'Automatisch · '+v.name:'Automatisch · Gerätestandard';voiceField.append(auto);
  for(const item of voices){const o=document.createElement('option');o.value=item.voiceURI;o.textContent=item.name+' ('+item.lang+')'+(item.localService?' · lokal':'');voiceField.append(o)}
  if(choice&&!voices.some(v=>v.voiceURI===choice)){const o=document.createElement('option');o.value=choice;o.textContent='Gespeicherte Stimme (hier nicht verfügbar)';voiceField.append(o)}
  voiceField.value=choice;
 }
 function syncProfile(){
  const name=charField.value||'Bob',s=settings[name];
  el('voice-pitch').value=s.pitch;el('voice-rate').value=s.rate;
  el('voice-pitch-label').textContent=s.pitch.toFixed(2).replace('.',',');
  el('voice-rate-label').textContent=s.rate.toFixed(2).replace('.',',')+'×';
  el('voice-profile').textContent=profiles[name].description;
  populateVoiceChoices();
 }
 function writeStatus(where,text){el(where==='preview'?'voice-settings-status':'dialog-status').textContent=text}
 let recorded=null,pendingDay=false,welcomed=false,generation=0,mode=null,activeTarget=null,activeLine=null,watchdog=0,utterances=[];
 const recordings=Object.fromEntries(names.map(name=>[name,'assets/voices/'+name.toLowerCase()+'.mp3']));
 const controls={motto:el('dialog-speak'),banter:el('voice-banter-play'),preview:el('voice-preview')};
 const normal={motto:'Vorlesen',banter:'🔊 Dialog wiederholen',preview:'▶ Stimmprobe'};
 const activeText={motto:'■ Stopp',banter:'■ Dialog stoppen',preview:'■ Stopp'};
 function syncButtons(){
  for(const [key,btn] of Object.entries(controls)){
   const active=mode===key||(mode==='auto'&&key!=='preview');btn.textContent=active?activeText[key]:pendingDay&&key==='motto'?'🔊 Ton starten':normal[key];btn.setAttribute('aria-pressed',String(active));
  }
 }
 function clearActive(){
  el('character-frame').classList.remove('comic-talking');
  if(activeTarget)window.ChaosRig?.setSpeaking(activeTarget,false);
  activeTarget=null;
  if(activeLine)activeLine.classList.remove('voice-active');
  activeLine=null;
 }
 function stop(message=''){
  const prior=mode;++generation;clearTimeout(watchdog);watchdog=0;window.ChaosNarration?.stop();
  if(recorded){recorded.pause();recorded.onended=null;recorded.onerror=null;recorded=null}
  clearActive();mode=null;utterances=[];
  el('voice-banter-stage').hidden=true;syncButtons();
  if(prior&&supported){try{synth.cancel()}catch{}}
  if(prior&&message)writeStatus(prior,message);
 }
 function deadline(token,ms){
  clearTimeout(watchdog);
  watchdog=setTimeout(()=>{if(token===generation&&mode)stop('Die Sprachwiedergabe wurde vom Gerät nicht gestartet oder unterbrochen. Bitte prüfe die verfügbaren Stimmen.')},ms);
 }
 function activate(item,kind,index){
  clearActive();
  if(kind==='home'){activeTarget=el('daily-portrait');}
  else if(kind==='motto'||kind==='intro'){activeTarget=el('character-crop');el('character-frame').classList.add('comic-talking');}
  else if(kind==='banter'){
   const stage=el('voice-banter-stage');stage.hidden=false;
   el('voice-banter-name').textContent=item.name;
   const ch=characters.find(c=>c.name===item.name),target=el('voice-banter-portrait');
   if(ch){portrait(target,ch);activeTarget=target}
   const lines=el('world-banter-lines').children;activeLine=lines[index]||null;if(activeLine)activeLine.classList.add('voice-active');
  }
  if(activeTarget)window.ChaosRig?.setSpeaking(activeTarget,true);
 }
 // Queue all utterances directly from the user's tap; this avoids needing
 // a second browser permission/activation for each reply on touch devices.
 function startQueue(items,kind){
  if(mode===kind&&kind!=='auto'){stop();return}
  if(!supported){writeStatus(kind,'Sprachwiedergabe wird auf diesem Gerät nicht unterstützt. Die Texte bleiben lesbar.');return}
  if(!items.length)return;
  stop();mode=kind;const token=generation;syncButtons();writeStatus(kind,'');
  try{
   utterances=items.map((item,index)=>{
    const u=new Speech(item.text),p=settings[item.name],v=voiceFor(item.name);
    u.lang=v?.lang||'de-DE';if(v)u.voice=v;const flavor=item.kind==='intro'?1.06:item.kind==='banter'?(index%2?1.06:.96):1;
    u.pitch=style==='natural'?clamp(1+(p.pitch-1)*.34,.83,1.23):clamp(p.pitch*flavor,.45,2);u.rate=style==='natural'?clamp(1+(p.rate-1)*.45,.87,1.14):clamp(p.rate*(item.kind==='banter'?1.06:1),.6,1.5);u.volume=.9;
    u.onstart=()=>{
     if(token!==generation)return;
     activate(item,item.kind||kind,item.lineIndex??index);
     deadline(token,Math.max(15000,item.text.length*180/p.rate+8000));
    };
    u.onboundary=()=>{if(token===generation&&activeTarget)window.ChaosRig?.speechPulse(activeTarget)};
    u.onend=()=>{
     if(token!==generation)return;
     clearActive();if(index===items.length-1){stop();writeStatus(kind,'Wiedergabe beendet.')}else deadline(token,12000);
    };
    u.onerror=()=>{
     if(token!==generation)return;
     stop('Vorlesen derzeit nicht verfügbar. Prüfe die deutsche Systemstimme oder wähle eine andere Stimme.');
    };
    return u;
   });
   deadline(token,12000);
   // Keep references until onend to avoid premature collection in WebKit.
   for(const u of utterances)synth.speak(u);
  }catch{stop('Die Sprachwiedergabe konnte nicht gestartet werden.')}
 }
 function toggleMotto(){if(pendingDay){playDay();return}if(mode==='auto'||mode==='motto'){stop();return}
  const name=characterFor(selected).name;
  if(tryNarration(name,selected,'motto',false))return;
  startQueue([{name,text:fullMotto(selected)}],'motto')
 }
 function stopDialog(){pendingDay=false;if(mode)stop();else syncButtons()}
 function animateEntry(){
  const scene=el('motto-scene');scene.classList.remove('comic-entry');void scene.offsetWidth;scene.classList.add('comic-entry');
  window.ChaosRig?.react(el('character-crop'),'entrance');
 }
 function banterItems(){return [...el('world-banter-lines').children].map((line,i)=>({name:line.querySelector('b')?.textContent?.trim(),text:line.querySelector('span:last-child')?.textContent?.trim().replace(/^[„“"]|[„“"]$/g,''),kind:'banter',lineIndex:i})).filter(item=>profiles[item.name]&&item.text)}
 function greetingFor(name){return name==='Meike'?'Was gibbet es?! Freitag frei!':'Was gibbet es?!'}
 function localHolidayReply(i,name){const text=window.ChaosHoliday?.reply(i);return text?[{name,text,kind:'motto'}]:[]}
 function tryNarration(name,i,kind,withGreeting){
  const n=window.ChaosNarration;if(style!=='natural'||!n?.capable())return false;
  const d=dates[i],date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const g=withGreeting?n.cueFor('greeting',name):null,m=n.cueFor(date,name);
  if(!g&&!m)return false;
  const tail=kind==='auto'?[...localHolidayReply(i,name),...banterItems()]:voiceComment(i)?[{name,text:voiceComment(i),kind:'motto'}]:[];
  const fallback=[...(withGreeting?[{name,text:greetingFor(name),kind:'intro'}]:[]),{name,text:quotes[i],kind:'motto'},...tail];
  const remaining=[...(withGreeting&&!g?[{name,text:greetingFor(name),kind:'intro'}]:[]),...(!m?[{name,text:quotes[i],kind:'motto'}]:[]),...tail];
  // Never play the motto before a missing greeting; fallback to the old sequence for that case.
  if(withGreeting&&!g)return false;
  stop();mode=kind;const token=generation;syncButtons();writeStatus(kind,'KI-Stimme …');deadline(token,45000);
  n.play([g,m].filter(Boolean),cue=>{if(token===generation)activate({name},cue.key==='greeting'?'intro':'motto',0)}).then(ok=>{
   if(token!==generation)return;
   stop();const items=ok?remaining:fallback;
   if(supported&&items.length)startQueue(items,kind);else writeStatus(kind,ok?'Wiedergabe beendet.':'KI-Stimme konnte nicht gestartet werden.');
  });
  return true;
 }
 function playDay(){
  pendingDay=false;syncButtons();if(!auto||!el('world-sound').checked)return;
  const name=characterFor(selected).name;
  if(tryNarration(name,selected,'auto',true))return;
  if(supported)startQueue([{name,text:greetingFor(name),kind:'intro'},{name,text:quotes[selected],kind:'motto'},...localHolidayReply(selected,name),...banterItems()],'auto');
 }
 function openDay(automatic=false){
  welcomed=true;window.ChaosWorld?.refresh();animateEntry();syncBanter();
  el('motto-scene').querySelector('.comic-greeting span').textContent=characterFor(selected).name==='Meike'?'Freitag frei! Was gibbet es?':'Was gibbet es?';
  if(!auto||!el('world-sound').checked||(!supported&&!window.ChaosNarration?.capable()))return;
  if(automatic){pendingDay=true;syncButtons();return}
  playDay();
 }
 function playRecording(name,text,kind,automatic=false){
  if(mode===kind&&!automatic){stop();return}
  if(mode&&automatic)return;
  if(style!=='natural'||!recordings[name]||typeof Audio!=='function'){
   if(supported)startQueue([{name,text}],kind);return;
  }
  stop();mode=kind;const token=generation;syncButtons();
  try{
   const player=new Audio(recordings[name]);recorded=player;player.preload='none';
   const failed=()=>{if(token!==generation)return;stop();if(!automatic&&supported)startQueue([{name,text}],kind)};
   player.onended=()=>{if(token===generation)stop()};player.onerror=failed;
   deadline(token,15000);
   const p=player.play();if(p&&typeof p.catch==='function')p.catch(failed);
  }catch{if(token===generation){stop();if(!automatic&&supported)startQueue([{name,text}],kind)}}
 }
 window.ChaosVoice={toggleMotto,stopDialog,openDay,isBusy:()=>!!mode,surprise:(name,text,automatic=false)=>{
  if((automatic&&(mode||pendingDay||!auto))||!el('world-sound').checked)return;
  playRecording(name,text,'surprise',automatic)
 }};
 controls.preview.addEventListener('click',()=>{const name=charField.value;playRecording(name,profiles[name].sample,'preview')});
 charField.addEventListener('change',()=>{if(mode==='preview')stop();syncProfile()});
 voiceField.addEventListener('change',()=>{settings[charField.value].uri=voiceField.value;save();if(mode==='preview')stop()});
 for(const type of ['pitch','rate'])el('voice-'+type).addEventListener('input',e=>{settings[charField.value][type]=Number(e.target.value);save();el('voice-'+type+'-label').textContent=Number(e.target.value).toFixed(2).replace('.',',')+(type==='rate'?'×':'')});
 el('voice-reset').addEventListener('click',()=>{if(mode==='preview')stop();const name=charField.value,p=profiles[name];settings[name]={pitch:p.pitch,rate:p.rate,uri:''};save();syncProfile();writeStatus('preview','Standard für '+name+' wiederhergestellt.')});
 el('voice-settings').addEventListener('toggle',()=>{if(!el('voice-settings').open&&mode==='preview')stop()});
 const lines=el('world-banter-lines');
 function syncBanter(){
  const visible=!lines.hidden&&lines.children.length>0;
  el('voice-banter-controls').hidden=!visible;
  if(!visible&&(mode==='banter'||mode==='auto'))stop();
 }
 controls.banter.addEventListener('click',()=>{if(pendingDay){playDay();return}if(mode==='auto'){stop();return}startQueue(banterItems(),'banter')});
 new MutationObserver(syncBanter).observe(lines,{attributes:true,attributeFilter:['hidden'],childList:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode)stop()});
 if(supported){if(synth.addEventListener)synth.addEventListener('voiceschanged',updateVoices);else synth.onvoiceschanged=updateVoices}
 else {el('voice-settings-status').textContent='Dieser Browser bietet keine Sprachwiedergabe.';controls.banter.disabled=true;controls.motto.disabled=!window.ChaosNarration?.capable()}
 el('motto-scene').addEventListener('click',()=>{if(pendingDay)playDay()});
 document.addEventListener('click',e=>{
  if(el('settings-dialog').open||el('crew-album').open){if(mode==='home'||mode==='surprise')stop();return}
  if(welcomed||el('motto-dialog').open||!auto||!supported||!el('world-sound').checked)return;
  welcomed=true;const name=characterFor(homeIndex).name,n=window.ChaosNarration,cue=style==='natural'&&n?.capable()?n.cueFor('greeting',name):null;
  if(!cue){startQueue([{name,text:'Was gibbet es?!',kind:'home'}],'home');return}
  stop();mode='home';const token=generation;deadline(token,15000);n.play([cue],()=>{if(token===generation)activate({name},'home',0)}).then(ok=>{if(token!==generation)return;stop();if(!ok&&supported)startQueue([{name,text:'Was gibbet es?!',kind:'home'}],'home')});
 });
 updateVoices();syncProfile();syncButtons();syncBanter();
 const home=el('daily-home');home.classList.add('comic-home-entry');window.ChaosRig?.react(el('daily-portrait'),'entrance');
})();




