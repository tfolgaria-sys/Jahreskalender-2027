/* Chaos-Crew 6 — device speech, configurable character profiles, queued dialogues.
   No API key, account or prerecorded voice assets; browser/OS availability varies. */
(() => {
 'use strict';
 const el=id=>document.getElementById(id);
 const synth=window.speechSynthesis;
 const Speech=window.SpeechSynthesisUtterance;
 const supported=!!synth&&typeof Speech==='function';
 const profiles={
  Bob:{pitch:.85,rate:.86,description:'Ruhig, trocken und gemütlich.',sample:'Ich könnte heute Großes vollbringen. Aber die Couch hat ein überzeugendes Gegenangebot.'},
  'Trixie-Belle':{pitch:1.3,rate:1.02,description:'Hell, optimistisch und ein bisschen frech.',sample:'Alles wird gut! Und falls nicht, streuen wir einfach ein bisschen Glitzer darüber.'},
  Bert:{pitch:.75,rate:.78,description:'Tiefgründig, sanft und nachdenklich.',sample:'Manchmal ist der Umweg der schönste Teil des Weges. Vor allem, wenn dort Kuchen steht.'},
  Spike:{pitch:1.1,rate:1.12,description:'Schnell, spitz und trocken.',sample:'Ich würde ja etwas Nettes sagen. Aber dann wäre das Gespräch direkt langweilig.'},
  Bite:{pitch:.65,rate:.85,description:'Tief, gemütlich und genüsslich zynisch.',sample:'Ich nehme das Leben nicht zu ernst. Es nimmt mich schließlich auch nicht ernst.'},
  Bruno:{pitch:1.35,rate:1.08,description:'Energiegeladen, herrisch und herrlich übertrieben.',sample:'Ich bin hier der Boss! Alle anderen haben das nur noch nicht mitbekommen.'},
  Papagei:{pitch:1.55,rate:1.2,description:'Hell, schnell und vorlaut.',sample:'Ich sage nur, was alle denken. Und sicherheitshalber wiederhole ich es auch noch mal.'}
 };
 const names=Object.keys(profiles),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 let saved={};
 try{const x=JSON.parse(localStorage.getItem('chaos-voices-v6')||'{}');if(x&&typeof x==='object')saved=x}catch{}
 const settings={};
 for(const name of names){
  const p=profiles[name],s=saved[name]||{};
  settings[name]={pitch:typeof s.pitch==='number'&&Number.isFinite(s.pitch)?clamp(s.pitch,.5,1.8):p.pitch,rate:typeof s.rate==='number'&&Number.isFinite(s.rate)?clamp(s.rate,.65,1.35):p.rate,uri:typeof s.uri==='string'?s.uri:''};
 }
 function save(){try{localStorage.setItem('chaos-voices-v6',JSON.stringify(settings))}catch{}}
 let voices=[];
 function updateVoices(){
  try{voices=supported?synth.getVoices().filter(v=>/^de(?:-|_|$)/i.test(v.lang||'')).sort((a,b)=>Number(b.localService)-Number(a.localService)||a.name.localeCompare(b.name,'de')):[]}catch{voices=[]}
  populateVoiceChoices();
 }
 function automaticVoice(name){
  const local=voices.filter(v=>v.localService),pool=local.length?local:voices;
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
 let generation=0,mode=null,activeTarget=null,activeLine=null,watchdog=0,utterances=[];
 const controls={motto:el('dialog-speak'),banter:el('voice-banter-play'),preview:el('voice-preview')};
 const normal={motto:'Vorlesen',banter:'🔊 Dialog anhören',preview:'▶ Stimmprobe'};
 const activeText={motto:'■ Stopp',banter:'■ Dialog stoppen',preview:'■ Stopp'};
 function syncButtons(){
  for(const [key,btn] of Object.entries(controls)){
   btn.textContent=mode===key?activeText[key]:normal[key];btn.setAttribute('aria-pressed',String(mode===key));
  }
 }
 function clearActive(){
  if(activeTarget)window.ChaosRig?.setSpeaking(activeTarget,false);
  activeTarget=null;
  if(activeLine)activeLine.classList.remove('voice-active');
  activeLine=null;
 }
 function stop(message=''){
  const prior=mode;++generation;clearTimeout(watchdog);watchdog=0;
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
  if(kind==='motto'){activeTarget=el('character-crop')}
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
  if(mode===kind){stop();return}
  if(!supported){writeStatus(kind,'Sprachwiedergabe wird auf diesem Gerät nicht unterstützt. Die Texte bleiben lesbar.');return}
  if(!items.length)return;
  stop();mode=kind;const token=generation;syncButtons();writeStatus(kind,'');
  try{
   utterances=items.map((item,index)=>{
    const u=new Speech(item.text),p=settings[item.name],v=voiceFor(item.name);
    u.lang=v?.lang||'de-DE';if(v)u.voice=v;u.pitch=p.pitch;u.rate=p.rate;u.volume=1;
    u.onstart=()=>{
     if(token!==generation)return;
     activate(item,kind,index);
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
 function toggleMotto(){const name=characterFor(selected).name;startQueue([{name,text:fullMotto(selected)}],'motto')}
 function stopDialog(){if(mode)stop()}
 window.ChaosVoice={toggleMotto,stopDialog};
 controls.preview.addEventListener('click',()=>{const name=charField.value;startQueue([{name,text:profiles[name].sample}],'preview')});
 charField.addEventListener('change',()=>{if(mode==='preview')stop();syncProfile()});
 voiceField.addEventListener('change',()=>{settings[charField.value].uri=voiceField.value;save();if(mode==='preview')stop()});
 for(const type of ['pitch','rate'])el('voice-'+type).addEventListener('input',e=>{settings[charField.value][type]=Number(e.target.value);save();el('voice-'+type+'-label').textContent=Number(e.target.value).toFixed(2).replace('.',',')+(type==='rate'?'×':'')});
 el('voice-reset').addEventListener('click',()=>{if(mode==='preview')stop();const name=charField.value,p=profiles[name];settings[name]={pitch:p.pitch,rate:p.rate,uri:''};save();syncProfile();writeStatus('preview','Standard für '+name+' wiederhergestellt.')});
 el('voice-settings').addEventListener('toggle',()=>{if(!el('voice-settings').open&&mode==='preview')stop()});
 const lines=el('world-banter-lines');
 function syncBanter(){
  const visible=!lines.hidden&&lines.children.length>0;
  el('voice-banter-controls').hidden=!visible;
  if(!visible&&mode==='banter')stop();
 }
 controls.banter.addEventListener('click',()=>{
  const items=[...lines.children].map(line=>({name:line.querySelector('b')?.textContent?.trim(),text:line.querySelector('span')?.textContent?.trim().replace(/^[„“"]|[„“"]$/g,'')})).filter(item=>profiles[item.name]&&item.text);
  startQueue(items,'banter');
 });
 new MutationObserver(syncBanter).observe(lines,{attributes:true,attributeFilter:['hidden'],childList:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode)stop()});
 if(supported){if(synth.addEventListener)synth.addEventListener('voiceschanged',updateVoices);else synth.onvoiceschanged=updateVoices}
 else {el('voice-settings-status').textContent='Dieser Browser bietet keine Sprachwiedergabe.';controls.preview.disabled=true;controls.banter.disabled=true;controls.motto.disabled=true}
 updateVoices();syncProfile();syncButtons();syncBanter();
})();

