'use strict';
// Synthesised jingles and a 16-bar swing loop, with no external audio files.
const radio=(()=>{
 let ctx,fx,music,bus,next=0,tick=0;
 const notes=[72,76,79,81,83,84,86,88,91];
 const line=[2,,3,2,0,,,1,2,,4,,3,,,0,1,,2,0,1,,,2,3,,5,,,3,,,
  4,,3,,2,0,,2,3,,,5,6,,5,,4,,2,1,2,,3,,,0,,,2,,,,];
 function tone(note,duration,vol,at,type='sine',channel=fx,slide){
  if(!ctx)return;
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;
  o.frequency.setValueAtTime(440*2**((note-69)/12),at);
  if(slide)o.frequency.exponentialRampToValueAtTime(slide,at+duration);
  g.gain.setValueAtTime(.0001,at);
  g.gain.exponentialRampToValueAtTime(vol,at+.009);
  g.gain.exponentialRampToValueAtTime(.0001,at+duration);
  o.connect(g);g.connect(channel);o.start(at);o.stop(at+duration+.03);
 }
 function sequence(){
  if(!ctx||ctx.state!=='running'||save.mute||document.hidden||save.music===0)return;
  const fast=typeof run!=='undefined' && ['rush','air'].includes(run?.mode), step=fast?.109:.147;
  if(next<ctx.currentTime)next=ctx.currentTime+.03;
  while(next<ctx.currentTime+.18){
   const beat=tick%16,bar=Math.floor(tick/16)%8;
   const [low,mid,high]=[[48,64,71],[45,64,67],[41,60,69],[43,62,65],[40,59,67],[45,60,67],[38,60,65],[43,62,65]][bar];
   const when=next+(tick%2?.021:0);
   if(beat%4===0)tone(low+(beat===8?7:0),.41,.21,when,'triangle',music);
   if([2,7,10,14].includes(beat))for(let n of [mid,high])tone(n,.225,.068,when,'sine',music);
   if(beat%8===0)tone(44,.13,.2,when,'sine',music,40);
   if(beat%4===2)tone(98,.055,.019,when,'square',music,380);
   const n=line[tick%64];
   if(n!==undefined && (tick%256<128||fast))tone(notes[n]-(tick%128>=64?12:0),.38,.085,when,'triangle',music);
   next+=step;tick++;
  }
 }
 function mix(){
  if(!ctx)return;
  const set=(g,v)=>g.gain.setTargetAtTime(v,ctx.currentTime,.03);
  set(bus,save.mute||document.hidden?0:.8);
  set(fx,save.sfx/100);set(music,save.music/100*(document.getElementById('layer').childElementCount?.44:.82));
 }
 function unlock(){
  if(!window.AudioContext)return;
  if(!ctx){
   ctx=new AudioContext();bus=ctx.createGain();fx=ctx.createGain();music=ctx.createGain();
   fx.connect(bus);music.connect(bus);bus.connect(ctx.destination);mix();setInterval(sequence,60);
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }
 function play(name){
  if(!ctx||save.mute)return;
  const tunes={tap:[76,83],tile:[81],yes:[72,76,79,84],no:[54,47],aid:[77,74,72],open:[65,69,72,77],win:[72,76,79,84,79,84,88,91],lose:[67,64,62,60],combo:[72,76,79,83,86,91],tick:[88]};
  const arr=tunes[name]||tunes.tap;
  arr.forEach((n,i)=>tone(n,arr.length>2?.29:.15,.22,ctx.currentTime+.006+i*(arr.length>5?.084:.055),name==='no'?'sawtooth':'triangle'));
 }
 return {unlock,mix,play};
})();