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
   const parts=entry.split('..');if(parts.length>2)return null;const a=parseDate(parts[0]),b=parts.length===2?parseDate(parts[1]):a;if(!a||!b||b<a)return null;
   for(let d=new Date(a);d<=b;d.setDate(d.getDate()+1))out.add(iso(d));
  }return out;
 }
 function save(){try{localStorage.setItem(key,JSON.stringify([...days].sort()))}catch{}}
 function render(){
  dates.forEach((d,i)=>{const active=days.has(iso(d)),b=buttons[i];b.classList.toggle('private-holiday',active);b.setAttribute('aria-label',d.toLocaleDateString('de-DE',{dateStyle:'full'})+(active?' · Urlaub':''));});
  el('holiday-count').textContent=days.size?days.size+' Urlaubstage lokal hinterlegt':'Noch keine Urlaubstage hinterlegt';
  el('holiday-input').value=[...days].sort().join(', ');
  el('holiday-legend').hidden=!days.size;
  const todayDate=iso(new Date()),upcoming=[...days].sort().find(d=>d>=todayDate);
  el('holiday-next').textContent=upcoming?'Nächster freier Tag: '+parseDate(upcoming).toLocaleDateString('de-DE',{day:'numeric',month:'long'}):'';
  syncDay();
 }
 function syncDay(){
  const holiday=days.has(iso(dates[selected]));el('holiday-motto').hidden=!holiday;el('holiday-motto').textContent=holiday?'🏖 Urlaub! Die Arbeit hat Sendepause.':'';el('daily-home').classList.toggle('holiday-home',days.has(iso(dates[homeIndex])));
 }
 try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))days=new Set(saved.filter(d=>parseDate(d)))}catch{}
 const fragment=new URLSearchParams(location.hash.slice(1));if(fragment.has('urlaub')){const imported=parse(fragment.get('urlaub'));if(imported){days=new Set([...days,...imported]);save();try{history.replaceState(null,'',location.pathname+location.search)}catch{}}}
 el('holiday-save').addEventListener('click',()=>{const parsed=parse(el('holiday-input').value);if(!parsed){el('holiday-status').textContent='Bitte Datum als 2027-MM-TT oder Zeitraum mit zwei Punkten eingeben.';return}days=parsed;save();render();el('holiday-status').textContent='Privat auf diesem Gerät gespeichert.'});
 el('holiday-clear').addEventListener('click',()=>{days.clear();save();render();el('holiday-status').textContent='Lokale Urlaubstage entfernt.'});
 new MutationObserver(syncDay).observe(el('dialog-date'),{childList:true});
 render();
})();
