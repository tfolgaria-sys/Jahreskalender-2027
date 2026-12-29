/* V11 — precise cue-based playback of pre-rendered voice banks.
   AudioContext is resumed inside the user's gesture, before any network wait.
   Only the current character's compressed bank is downloaded, no API key. */
(() => {
 'use strict';
 const manifest=window.ChaosNarrationManifest||{greetings:{},days:{}};
 const Audio=window.AudioContext||window.webkitAudioContext;
 let context=null,active=null,sequence=0;
 const buffers=new Map();
 function stop(){sequence++;if(active){const prev=active;active=null;try{prev.source.stop()}catch{}prev.done(false)}}
 function cueFor(key,name){const c=key==='greeting'?manifest.greetings[name]:manifest.days[key];return c&&c.name===name?c:null}
 async function bufferFor(file){
  if(buffers.has(file)){const b=buffers.get(file);buffers.delete(file);buffers.set(file,b);return b}
  const response=await fetch(file,{cache:'force-cache'});if(!response.ok)throw Error('voice bank missing');
  const data=await response.arrayBuffer(),b=await context.decodeAudioData(data);
  buffers.set(file,b);while(buffers.size>3)buffers.delete(buffers.keys().next().value);return b;
 }
 function capable(){return typeof Audio==='function'}
 async function play(cues,onStart=()=>{}){
  if(!capable()||!cues.length)return false;
  stop();const token=sequence;
  try{
   context=context||new Audio();const unlock=context.resume();if(unlock)await unlock;
   if(context.state!=='running'||token!==sequence)return false;
   for(const cue of cues){
    const b=await bufferFor(cue.file);if(token!==sequence||cue.start<0||cue.end<=cue.start||cue.end>b.duration+.1)return false;
    const complete=await new Promise(resolve=>{
     const src=context.createBufferSource();src.buffer=b;src.connect(context.destination);
     const state={source:src,done:resolve};active=state;
     src.onended=()=>{try{src.disconnect()}catch{}if(active===state){active=null;resolve(token===sequence)}};
     onStart(cue);try{src.start(0,cue.start,Math.min(cue.end,b.duration)-cue.start)}catch{active=null;try{src.disconnect()}catch{}resolve(false)}
    });if(!complete||token!==sequence)return false;
   }
   return true;
  }catch{return false}
 }
 window.ChaosNarration={capable,cueFor,play,stop,count:Object.keys(manifest.days).length};
})();
