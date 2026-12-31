/* Private vacation dates live only in this browser. No calendar credentials or dates in the repository. */
(() => {
 'use strict';
 const el=id=>document.getElementById(id),key='chaos-private-holidays-v10';
 let days=new Set();
 const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 function parseDate(s){if(!/^2027-\d\d-\d\d$/.test(s))return null;const [y,m,d]=s.split('-').map(Number),x=new Date(y,m-1,d);return iso(x)===s?x:null}
 function parse(value){
  const out=new Set();
  for(const entry of value.trim().split(/[\s,;]+/).filter(Boolean)){
   const shorthand=entry.match(/^(2027-\d\d-\d\d)-(\d\d-\d\d)$/);
   const parts=shorthand?[shorthand[1],'2027-'+shorthand[2]]:entry.split('..');if(parts.length>2)return null;const a=parseDate(parts[0]),b=parts.length===2?parseDate(parts[1]):a;if(!a||!b||b<a)return null;
   for(let d=new Date(a);d<=b;d.setDate(d.getDate()+1))out.add(iso(d));
  }return out;
 }
 const jokes=[
  'Der Alltag darf heute gern eine Abwesenheitsnotiz schreiben.',
  'Meine To-do-Liste ist im Urlaub. Ich unterstütze ihre Entscheidung.',
  'Der einzige wichtige Termin: gute Laune mit Aussicht auf noch bessere Laune.',
  'Arbeit ist heute ein fernes Gerücht. Genau wie mein Wecker.',
  'Ich habe mich für Entspannung qualifiziert. Weiterbildung: Nichtstun mit Stil.',
  'Die Crew hat beschlossen, dass Müßiggang eine anerkannte Kompetenz ist.',
  'Wenn der Strand ruft, wird das Büro höflich auf stumm geschaltet.',
  'Heute wird höchstens der Kühlschrank organisatorisch umstrukturiert.',
  'Der innere Schweinehund ist jetzt offiziell Urlaubsleiter.',
  'Diese Freizeit ist genehmigt. Von mir, dem einzig zuständigen Entscheidungsgremium.',
  'Ich habe heute viel vor: vor allem keine Eile.',
  'Bruno plant die Weltherrschaft. Ich plane die nächste Pause. Richtig priorisiert.',
  'Erholung ist keine Ausrede. Sie ist eine ziemlich gute Idee.',
  'Der Kalender hat frei. Ich übrigens auch. Was für ein Zufall.',
  'Ich bin unproduktiv und erstaunlich zufrieden. Das muss die Freiheit sein.',
  'Wem die Zeit davonläuft, der darf ihr im Urlaub einfach hinterherwinken.',
  'Die einzige Schichtarbeit heute: Sonnencreme auftragen und nachcremen.',
  'Die wichtige Frage des Tages: Käse oder Kuchen? Diego beantragt beides.',
  'Der Ernst des Lebens hat heute leider keinen Termin erhalten.',
  'Heute darf das Leben passieren, ohne dass wir ihm einen Projektplan verpassen.',
  'Urlaubsweisheit: Die schönen Tage sind keine Generalprobe für den Alltag.'
 ];
 const add=(d,n)=>{let x=new Date(d);x.setDate(x.getDate()+n);return x};
 function runFor(d){if(!days.has(iso(d)))return null;let start=new Date(d),end=new Date(d);while(days.has(iso(add(start,-1))))start=add(start,-1);while(days.has(iso(add(end,1))))end=add(end,1);const offset=Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(start.getFullYear(),start.getMonth(),start.getDate()))/86400000),length=Math.round((Date.UTC(end.getFullYear(),end.getMonth(),end.getDate())-Date.UTC(start.getFullYear(),start.getMonth(),start.getDate()))/86400000)+1;return {offset,length,start,end}}
 function reply(i){const d=dates[i],period=runFor(d);if(!period)return '';if(d.getDay()===5)return 'Urlaub UND Freitag frei? Stimmungsmeike hat gerade die doppelte Portion gute Laune bestellt!';return jokes[(period.offset+Math.floor(i/31)*7)%jokes.length]}
 function formatRanges(){const sorted=[...days].sort(),parts=[];for(let i=0;i<sorted.length;){let start=sorted[i],end=start;i++;while(i<sorted.length&&iso(add(parseDate(end),1))===sorted[i])end=sorted[i++];parts.push(start===end?start:start+'..'+end)}return parts.join('\n')}
 window.ChaosHoliday={merge(values){for(const value of values)if(parseDate(value))days.add(value);save();render()},reply,isHoliday:i=>!!dates[i]&&days.has(iso(dates[i]))};
 function save(){try{localStorage.setItem(key,JSON.stringify([...days].sort()))}catch{}}
 function render(){
  dates.forEach((d,i)=>{const active=days.has(iso(d)),b=buttons[i];b.classList.toggle('private-holiday',active);b.setAttribute('aria-label',d.toLocaleDateString('de-DE',{dateStyle:'full'})+(active?' · Urlaub':''));});
  el('holiday-count').textContent=days.size?days.size+' Urlaubstage lokal hinterlegt':'Noch keine Urlaubstage hinterlegt';
  el('holiday-input').value=formatRanges();
  el('holiday-legend').hidden=!days.size;
  const todayDate=iso(new Date()),upcoming=[...days].sort().find(d=>d>=todayDate);
  el('holiday-next').textContent=upcoming?'Nächster freier Tag: '+parseDate(upcoming).toLocaleDateString('de-DE',{day:'numeric',month:'long'}):'';
  syncDay();
 }
 function syncDay(){
  const d=dates[selected],period=runFor(d),holiday=!!period,box=el('holiday-motto');
  box.hidden=!holiday;box.replaceChildren();if(holiday){let h=document.createElement('strong');h.textContent='🏖 Urlaubstag '+(period.offset+1)+' von '+period.length;let p=document.createElement('p');p.textContent=reply(selected);box.append(h,p);const reaction=window.ChaosReactionManifest?.[characterFor(selected).name]?.holiday;if(reaction){const extra=document.createElement('p');extra.textContent=reaction.text;box.append(extra)}}
  el('motto-scene').classList.toggle('holiday-scene',holiday);
  el('daily-home').classList.toggle('holiday-home',days.has(iso(dates[homeIndex])));
 }
 try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))days=new Set(saved.filter(d=>parseDate(d)))}catch{}
 const fragment=new URLSearchParams(location.hash.slice(1));if(fragment.has('urlaub')){const imported=parse(fragment.get('urlaub'));if(imported){days=new Set([...days,...imported]);save();try{history.replaceState(null,'',location.pathname+location.search)}catch{}}}
 el('holiday-save').addEventListener('click',()=>{const parsed=parse(el('holiday-input').value);if(!parsed){el('holiday-status').textContent='Bitte Datum als 2027-MM-TT oder Zeitraum als 2027-MM-TT..2027-MM-TT bzw. 2027-MM-TT-MM-TT eingeben.';return}days=parsed;save();render();el('holiday-status').textContent='Privat auf diesem Gerät gespeichert.'});
 el('holiday-clear').addEventListener('click',()=>{days.clear();save();render();el('holiday-status').textContent='Lokale Urlaubstage entfernt.'});
 new MutationObserver(syncDay).observe(el('dialog-date'),{childList:true});
 render();
})();



