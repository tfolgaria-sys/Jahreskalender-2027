/* V10: lightweight surprise theatre, no extra image downloads or tracking. */
(() => {
 'use strict';
 const el=id=>document.getElementById(id),dialog=el('motto-dialog'),field=el('chaos-mode');
 const acts=[
  ['Bob','💤','Pssst! Ich arbeite an meiner Schlafqualität. Das ist Vollzeit.','sleep'],
  ['Trixie-Belle','✨','Glitzeralarm! Ich habe die Realität farblich optimiert.','spark'],
  ['Bert','🫧','Blubb. Ich wollte etwas Tiefgründiges sagen, aber ich bin abgetaucht.','float'],
  ['Spike','⚡','Einspruch! Ich weiß nur noch nicht, wogegen.','fly'],
  ['Bite','🍪','Wer hat hier den letzten Keks gegessen? Ich ermittle gegen mich selbst.','bounce'],
  ['Bruno','👑','ACHTUNG! Ungeplante Weltherrschaft. Bitte kurz applaudieren.','boss'],
  ['Papagei','❗','KRAAA! Alle mal herhören! Ich habe… vergessen, was ich sagen wollte.','fly'],
  ['Diego','🧀','KÄÄÄSE! Mein innerer Hai hat die Snack-Abteilung gefunden.','swim'],
  ['Rico','🫧','Ich sehe das aus zwei Richtungen. Aus beiden sieht es nach Chaos aus.','swim'],
  ['Meike','🪩','Musik an, Stress aus! Wer braucht schon einen Anlass?','dance']
 ];
 let mode='wild',timer=0,hideTimer=0,shown=null,last=-1,armed=false,lastDay=-1,found=new Set();
 try{let s=localStorage.getItem('chaos-surprise-mode-v10');if(['wild','normal','off'].includes(s))mode=s;found=new Set(JSON.parse(localStorage.getItem('chaos-surprise-found-v10')||'[]').filter(x=>acts.some(a=>a[0]===x)))}catch{}
 field.value=mode;
 const counter=el('chaos-surprise-count');
 function save(){try{localStorage.setItem('chaos-surprise-mode-v10',mode);localStorage.setItem('chaos-surprise-found-v10',JSON.stringify([...found]))}catch{}counter.textContent=found.size+'/'+acts.length+' überraschende Auftritte entdeckt'}
 function hide(){clearTimeout(hideTimer);if(shown){window.ChaosExtras?.unmount(shown.querySelector('.chaos-face'));shown.remove();shown=null}}
 function allowed(){return mode!=='off'&&!document.hidden&&!el('settings-dialog').open&&!el('crew-album').open}
 function schedule(delay){clearTimeout(timer);if(mode!=='off')timer=setTimeout(()=>{if(allowed())appear();schedule(mode==='wild'?14000+Math.random()*13000:65000+Math.random()*35000)},delay)}
 function appear(force=false){
  if(!allowed()||shown)return;
  const i=force&&dialog.open&&dates[selected].getDay()===5?9:Math.floor(Math.random()*acts.length);
  const n=i===last?(i+1)%acts.length:i;last=n;
  const [name,emoji,line,action]=acts[n],char=characters.find(c=>c.name===name);
  const aside=document.createElement('aside');aside.className='chaos-cameo chaos-'+action;aside.style.setProperty('--cameo',char.tint);aside.setAttribute('aria-label','Überraschung von '+name);
  const face=document.createElement('span');face.className='chaos-face';portrait(face,char,true);
  const bubble=document.createElement('div');bubble.className='chaos-cameo-copy';
  const title=document.createElement('strong');title.textContent=emoji+' '+name;
  const text=document.createElement('p');text.textContent=line;
  const dismiss=document.createElement('button');dismiss.type='button';dismiss.className='chaos-cameo-close';dismiss.setAttribute('aria-label','Überraschung schließen');dismiss.textContent='×';dismiss.addEventListener('click',hide);
  const speak=document.createElement('button');speak.type='button';speak.className='chaos-cameo-speak';speak.textContent='🔊 Anhören';speak.addEventListener('click',()=>window.ChaosVoice?.surprise(name,line));
  bubble.append(title,text,speak);aside.append(face,bubble,dismiss);
  if(mode==='wild'&&Math.random()<.48){const rival=acts[(n+1+Math.floor(Math.random()*(acts.length-1)))%acts.length];const reply=document.createElement('div');reply.className='cameo-counter';const f=document.createElement('span');f.className='counter-face';portrait(f,characters.find(c=>c.name===rival[0]),true);const t=document.createElement('span');t.textContent=rival[0]+': '+['Moment! Ich war noch nicht fertig!','Und ich soll der Chaot sein?!','Das ist eine sehr kreative Ausrede.','Wer hat hier das Drehbuch verloren?'][n%4];reply.append(f,t);aside.append(reply);}
  (dialog.open?dialog:document.body).append(aside);shown=aside;found.add(name);save();
  if(armed&&!window.ChaosVoice?.isBusy()){window.ChaosWorld?.effect('figure');window.ChaosVoice?.surprise(name,line,true)}
  hideTimer=setTimeout(hide,mode==='wild'?10500:8500);
 }
 field.addEventListener('change',()=>{mode=field.value;hide();save();schedule(7000)});
 el('chaos-preview').addEventListener('click',()=>{if(mode==='off'){mode='wild';field.value=mode;save()}el('settings-dialog').close();setTimeout(()=>appear(true),300)});
 document.addEventListener('click',()=>{armed=true},{once:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){hide();clearTimeout(timer)}else schedule(6000)});
 new MutationObserver(()=>{hide();if(dialog.open&&lastDay!==selected){lastDay=selected; schedule(mode==='wild'?6500:20000)}else if(!dialog.open){lastDay=-1;schedule(11000)}}).observe(dialog,{attributes:true,attributeFilter:['open']});
 // On date changes inside the same modal, reset the brief surprise timer.
 new MutationObserver(()=>{if(dialog.open&&selected!==lastDay){lastDay=selected;hide();schedule(mode==='wild'?6500:20000)}}).observe(el('dialog-date'),{childList:true});
 save();schedule(9500);
})();

