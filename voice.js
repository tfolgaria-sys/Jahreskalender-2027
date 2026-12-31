/* V13 — exclusively pre-rendered German character voices. No device speech. */
(() => {
 'use strict';
 const el=id=>document.getElementById(id),n=window.ChaosNarration;
 const names=characters.map(c=>c.name),charField=el('voice-character'),autoField=el('voice-auto');
 let auto=true;try{auto=localStorage.getItem('chaos-auto-voice-v8')!=='off'}catch{}
 autoField.checked=auto;
 for(const name of names){const o=document.createElement('option');o.value=name;o.textContent=name;charField.append(o)}
 const controls={motto:el('dialog-speak'),banter:el('voice-banter-play'),preview:el('voice-preview')};
 const normal={motto:'Vorlesen',banter:'🔊 KI-Zwischenruf wiederholen',preview:'▶ Stimmprobe'},activeText={motto:'■ Stopp',banter:'■ Stopp',preview:'■ Stopp'};
 let pendingDay=false,welcomed=false,mode=null,generation=0,recorded=null,activeTarget=null,activeLine=null,watchdog=0;
 const reaction=(name,kind)=>window.ChaosReactionManifest?.[name]?.[kind]||null;
 function status(kind,text){if(kind==='memory')return;el(kind==='preview'?'voice-settings-status':'dialog-status').textContent=text}
 function syncButtons(){for(const [kind,b] of Object.entries(controls)){const active=mode===kind||mode==='auto'&&kind!=='preview';b.textContent=active?activeText[kind]:pendingDay&&kind==='motto'?'🔊 Ton starten':normal[kind];b.setAttribute('aria-pressed',String(active))}}
 function clearActive(){el('character-frame').classList.remove('comic-talking');if(activeTarget)window.ChaosRig?.setSpeaking(activeTarget,false);activeTarget=null;if(activeLine)activeLine.classList.remove('voice-active');activeLine=null}
 function stop(message=''){const prior=mode;generation++;clearTimeout(watchdog);n?.stop();if(recorded){recorded.onended=null;recorded.onerror=null;recorded.pause();recorded=null}clearActive();mode=null;el('voice-banter-stage').hidden=true;syncButtons();if(message&&prior)status(prior,message)}
 function activate(item){clearActive();if(item.kind==='home'){activeTarget=el('daily-portrait')}
 else if(['motto','intro','holiday'].includes(item.kind)){activeTarget=el('character-crop');el('character-frame').classList.add('comic-talking')}
 else if(item.kind==='banter'){el('voice-banter-stage').hidden=false;el('voice-banter-name').textContent=item.name;const ch=characters.find(c=>c.name===item.name);if(ch){activeTarget=el('voice-banter-portrait');portrait(activeTarget,ch)}activeLine=el('world-banter-lines').children[item.lineIndex]||null;activeLine?.classList.add('voice-active')}
 if(activeTarget)window.ChaosRig?.setSpeaking(activeTarget,true)}
 function playCues(items,kind){
  if(!el('world-sound').checked)return false;
  const list=items.filter(x=>x?.cue);
  if(!n?.capable()||!list.length){status(kind,'Keine passende KI-Aufnahme verfügbar. Der Text bleibt sichtbar.');return false}
  stop();mode=kind;const token=generation;syncButtons();status(kind,'KI-Stimme …');
  watchdog=setTimeout(()=>{if(token===generation)stop('KI-Aufnahme konnte nicht geladen werden.')},Math.max(30000,list.reduce((a,x)=>a+(x.cue.end-x.cue.start)*1000,0)+20000));
  // Each object is unique, so the precise cue identity maps to the correct figure/animation.
  const cues=list.map(x=>({...x.cue}));n.play(cues,c=>{if(token===generation){const item=list[cues.indexOf(c)];if(item)activate(item)}}).then(ok=>{if(token!==generation)return;stop();status(kind,ok?'':'KI-Aufnahme nicht verfügbar. Kein Wechsel zur Gerätestimme.')});return true
 }
 function dayCue(i){const d=dates[i],date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');return n?.cueFor(date,characterFor(i).name)}
 function banterItems(){return [...el('world-banter-lines').children].map((line,i)=>{const name=line.querySelector('b')?.textContent?.trim(),text=line.querySelector('span:last-child')?.textContent?.trim().replace(/^[„“"]|[„“"]$/g,''),cue=reaction(name,'banter');return {name,kind:'banter',lineIndex:i,cue:cue?.text===text?cue:null}}).filter(x=>x.cue)}
 function playDay(){pendingDay=false;syncButtons();if(!auto||!el('world-sound').checked)return;const name=characterFor(selected).name,holiday=window.ChaosHoliday?.isHoliday(selected)?reaction(name,'holiday'):null;playCues([{name,kind:'intro',cue:n?.cueFor('greeting',name)},{name,kind:'motto',cue:dayCue(selected)},{name,kind:'holiday',cue:holiday},...banterItems()],'auto')}
 function toggleMotto(){if(pendingDay){playDay();return}if(mode==='auto'||mode==='motto'){stop();return}playCues([{name:characterFor(selected).name,kind:'motto',cue:dayCue(selected)}],'motto')}
 function stopDialog(){pendingDay=false;stop()}
 function openDay(automatic=false){welcomed=true;window.ChaosWorld?.refresh();const scene=el('motto-scene');scene.classList.remove('comic-entry');void scene.offsetWidth;scene.classList.add('comic-entry');window.ChaosRig?.react(el('character-crop'),'entrance');syncBanter();if(!auto||!el('world-sound').checked)return;if(automatic){pendingDay=true;syncButtons()}else playDay()}
 function playRecording(name,kind,automatic=false){if(!el('world-sound').checked||!names.includes(name))return;if(mode===kind&&!automatic){stop();return}if(mode&&automatic)return;stop();mode=kind;const token=generation;syncButtons();try{const player=new Audio('assets/voices/'+name.toLowerCase()+'.mp3');recorded=player;player.preload='none';player.onended=()=>{if(token===generation)stop()};const failed=()=>{if(token===generation)stop('KI-Aufnahme konnte nicht geladen werden.')};player.onerror=failed;watchdog=setTimeout(failed,20000);const p=player.play();p?.catch(failed)}catch{stop('KI-Aufnahme konnte nicht geladen werden.')}}
 window.ChaosVoice={toggleMotto,stopDialog,openDay,isBusy:()=>!!mode,comment(name,text){if(!auto||!el('world-sound').checked)return;const cue=['wrong','match','win'].map(k=>reaction(name,k)).find(c=>c?.text===text);if(cue)playCues([{name,kind:'memory',cue}],'memory')},surprise(name,text,automatic=false){if(automatic&&(mode||pendingDay||!auto))return;playRecording(name,'surprise',automatic)}};
 controls.preview.addEventListener('click',()=>playRecording(charField.value,'preview'));
 charField.addEventListener('change',()=>{if(mode==='preview')stop()});
 el('voice-settings').addEventListener('toggle',()=>{if(!el('voice-settings').open&&mode==='preview')stop()});
 autoField.addEventListener('change',()=>{auto=autoField.checked;try{localStorage.setItem('chaos-auto-voice-v8',auto?'on':'off')}catch{}if(!auto)stopDialog()});
 el('world-sound').addEventListener('change',()=>{if(!el('world-sound').checked)stopDialog()});
 const lines=el('world-banter-lines');
 function syncBanter(){const visible=!lines.hidden&&lines.children.length>0;el('voice-banter-controls').hidden=!visible||!banterItems().length;if(!visible&&(mode==='banter'||mode==='auto'))stop()}
 controls.banter.addEventListener('click',()=>{if(pendingDay){playDay();return}if(mode==='auto'||mode==='banter'){stop();return}playCues(banterItems(),'banter')});
 new MutationObserver(syncBanter).observe(lines,{attributes:true,attributeFilter:['hidden'],childList:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopDialog()});
 el('motto-scene').addEventListener('click',()=>{if(pendingDay)playDay()});
 document.addEventListener('click',()=>{if(el('settings-dialog').open||el('crew-album').open){if(mode==='home'||mode==='surprise')stop();return}if(welcomed||el('motto-dialog').open||!auto||!el('world-sound').checked)return;welcomed=true;const name=characterFor(homeIndex).name;playCues([{name,kind:'home',cue:n?.cueFor('greeting',name)}],'home')});
 syncButtons();syncBanter();el('daily-home').classList.add('comic-home-entry');window.ChaosRig?.react(el('daily-portrait'),'entrance');
})();
