'use strict';
const $=id=>document.getElementById(id);
const stage=$('stage'),view=$('screen'),layer=$('layer'),nativeHost=window.chrome?.webview;
const STORAGE='chinglish-panic-1';
let save={stars:Array(8).fill(0),high:Array(8).fill(0),wrong:[],best:0,air:0,combo:0,fixed:0,hits:0,rushes:0,master:0,resume:null,mute:false,sfx:75,music:45,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches};
let temporary=false;
try{
 const data=JSON.parse(localStorage.getItem(STORAGE)||'null');
 if(data && data.stars?.length===8 && Array.isArray(data.wrong))Object.assign(save,data);
}catch(e){temporary=true}
let page='home',popup='',run=null,pending=0,bookPage=0,lastTick=0,timerToast,pausedFrom='',feedback='',rushUntil=0;
const num=n=>String(n).padStart(2,'0');
const sumStars=()=>save.stars.reduce((a,b)=>a+b,0);
const completed=()=>save.stars.filter(Boolean).length;
function notify(msg){
 clearTimeout(timerToast);$('toast').textContent=msg;$('toast').className='show';
 timerToast=setTimeout(()=>$('toast').className='',2050);
}
function persist(){
 if(page==='play'&&run?.mode==='story')save.resume=run;
 try{localStorage.setItem(STORAGE,JSON.stringify(save))}
 catch(e){if(!temporary)notify('本机未能保存进度，本次仍可继续游玩');temporary=true}
}
function shuffle(items){
 const a=[...items];
 for(let n=a.length-1;n>0;n--){const k=Math.floor(Math.random()*(n+1));[a[k],a[n]]=[a[n],a[k]]}
 return a;
}
const current=()=>bank[run.ids[run.at]];
const kind=()=>run.mode==='rush'?'judge':run.mode==='review'&&current().kind==='judge'?'pick':current().kind;
const isDone=()=>run.at+1>=run.ids.length||run.life===0;
const achievements=()=>[
 ['第一次开麦','成功播出第 1 条字幕','mic',save.hits>=1],
 ['三连妙译','连续答对 3 题','bolt',save.combo>=3],
 ['救场专家','在任意一期节目获得三星','star',save.stars.includes(3)],
 ['完美直播','单期 12 题全对','trophy',save.master>0],
 ['知错就改','纠正 3 条错题','book',save.fixed>=3],
 ['手速担当','闪电直播答对 20 题','clock',save.best>=20],
 ['全频段主播','通过全部 8 期节目','radio',completed()===8],
 ['金话筒','收集全部 24 颗星','trophy',sumStars()===24]
];
function changeStats(fn){
 const before=achievements();fn();
 const awards=achievements().filter((row,i)=>row[3]&&!before[i][3]);
 if(awards.length)notify('解锁成就  ★  '+awards.map(x=>x[0]).join(' · '));
}
function go(dest){
 page=dest;popup='';if(page!=='play'&&page!=='end')run=null;
 layer.innerHTML='';view.inert=false;radio.mix();draw();
}
function modal(type){
 if(type==='settings')pausedFrom=popup;
 popup=type;view.inert=!!type;layer.innerHTML=type?dialog(type):'';radio.mix();
 lastTick=performance.now();
}
function startStory(n,force=false){
 if(save.resume&&!force){
  if(save.resume.show===n){run=save.resume;go('play');return}
  pending=n;modal('replace');return;
 }
 // Keep the opening script of each show, reshuffle the remaining scripts by type.
 const groups=['pick','judge','order'].map(t=>shuffle(bank.filter(q=>q.show===n&&q.kind===t).map(q=>q.id)));
 const start=n*12;groups[0]=[start,...groups[0].filter(x=>x!==start)];
 const ids=Array.from({length:12},(_,i)=>groups[[0,1,0,2][i%4]].shift());
 begin('story',ids,n);
}
function begin(mode,ids,show=0){
 run={mode,show,ids,at:0,life:3,help:2,hits:0,streak:0,top:0,points:0,history:[],ms:60000};
 feedback='';lastTick=performance.now();prepare();go('play');persist();radio.play('open');
}
function prepare(){
 const q=current();run.answer=null;run.built=[];
 if(kind()==='order'){
  run.options=shuffle(q.pieces);
  if(run.options.join(' ')===q.en)run.options.push(run.options.shift());
 }else if(kind()==='judge'){
  run.claim=Math.random()<.5?q.en:(Math.random()<.5?q.bad:q.other);
  run.options=[true,false];
 }else run.options=shuffle([q.en,q.bad,q.other]);
}
function tile(i){
 if(run.built.includes(i))return;
 run.built.push(i);radio.play('tile');draw();persist();
}
function respond(n){
 const q=current(),mode=run.mode,k=kind(),aid=n===-1;
 if(run.answer||aid&&(mode!=='story'||!run.help)||!aid&&(k==='order'?run.built.length!==4:n<0||n>=run.options.length))return;
 const said=aid?'':k==='order'?run.built.map(i=>run.options[i]).join(' '):k==='judge'?run.claim:run.options[n];
 const right=!aid&&(k==='judge'?(n===0)===(q.en===said):q.en===said);
 let gained=0,healed=false;
 changeStats(()=>{
  if(right){
   run.hits++;run.streak++;save.hits++;
   run.top=Math.max(run.top,run.streak);save.combo=Math.max(save.combo,run.top);
   gained=100+Math.min(5,run.streak-1)*20;run.points+=gained;
   if(mode==='story'&&run.streak%3===0&&run.life<3){run.life++;healed=true}
   if(mode!=='rush'&&save.wrong.includes(q.id)){
    save.wrong=save.wrong.filter(id=>id!==q.id);save.fixed++;
   }
  }else{
   run.streak=0;
   if(!save.wrong.includes(q.id))save.wrong.unshift(q.id);
   if(aid)run.help--;
   else if(mode==='story')run.life--;
   else if(mode==='rush')run.ms=Math.max(0,run.ms-3000);
  }
 });
 run.history.push(right?'yes':aid?'aid':'no');
 radio.play(right?(run.streak%3===0?'combo':'yes'):aid?'aid':'no');
 if(mode==='rush'){
  run.lastBite=quip(q,run.claim,right);
  feedback=right?'播对了！ '+run.streak+' 连击':'误判！扣 3 秒';
  rushUntil=performance.now()+780;
  run.at++;
  if(run.ms<=0||run.at===run.ids.length){finish();return}
  prepare();draw();persist();return;
 }
 run.answer={aid,right,gained,healed,said,n,bite:quip(q,k==='judge'&&n===1?'退回 '+said:said,right,aid)};draw();persist();
 if(right)burst(435,323,run.streak%3===0?34:15);
}
function next(){
 if(!run.answer)return;
 if(isDone()){finish();return}
 run.at++;prepare();draw();persist();
}
function finish(){
 if(page!=='play')return;
 page='end';run.win=run.life>0;run.stars=run.win?1+(run.hits>=10)+(run.hits===12):0;
 changeStats(()=>{
  if(run.mode==='story'){
   const n=run.show;save.resume=null;
   run.newFinal=completed()===7&&!save.stars[n]&&run.win;
   save.high[n]=Math.max(save.high[n],run.points);
   save.stars[n]=Math.max(save.stars[n],run.stars);
   if(run.hits===12)save.master++;
  }
  if(run.mode==='rush'){
   run.record=run.hits>save.best;save.best=Math.max(save.best,run.hits);save.rushes++;
  }
 });
 persist();go('end');radio.play(run.win?'win':'lose');
 if(run.win)burst(800,320,66);
}
function timer(){
 if(page!=='play'||popup)return;
 if(run.mode==='air'){
  const t=performance.now(),delta=t-lastTick;lastTick=t;airborne(Math.max(0,delta));return;
 }
 if(run.mode!=='rush')return;
 const t=performance.now(),before=Math.ceil(run.ms/1000);
 run.ms=Math.max(0,run.ms-(t-lastTick));lastTick=t;
 if(!run.ms){finish();return}
 if($('bar'))$('bar').style.width=run.ms/600+'%';
 if($('clock'))$('clock').textContent=Math.ceil(run.ms/1000)+' s';
 if(t>=rushUntil&&$('flash'))$('flash').textContent='';
 if(before<=6&&before!==Math.ceil(run.ms/1000))radio.play('tick');
}
function pump(){timer();requestAnimationFrame(pump)}
requestAnimationFrame(pump);
function burst(x,y,total){
 if(save.reduce)return;
 for(let i=0;i<total;i++){
  const p=document.createElement('i'),a=Math.random()*Math.PI*2,d=110+Math.random()*(total>35?850:260);
  p.style.cssText=`left:${x}px;top:${y}px;--x:${d*Math.cos(a)}px;--y:${d*Math.sin(a)+72}px;background:${['#ff4339','#ffd51f','#39dbaa','#fff8db'][i%4]};animation-duration:${.42+Math.random()*.65}s`;
  $('fx').append(p);setTimeout(()=>p.remove(),1200);
 }
}
async function full(){
 try{
  if(nativeHost)nativeHost.postMessage('fullscreen');
  else if(document.fullscreenElement)await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
 }catch(e){notify('当前窗口不支持全屏')}
}
function action(a){
 if(!a)return;
 if(page==='play'&&!popup&&(run.mode==='rush'||run.mode==='air')){
  const at=run.at;
  timer();
  if(page!=='play'||at!==run.at)return;
 }
 let [name,value]=a.split(':');const i=Number(value);
 radio.unlock();
 if(!['ans','tile','undo','submit','aid','sound'].includes(name))radio.play('tap');
 if(name==='write'){openWriting();return}
 if(name.startsWith('ink')&&page==='writing'){inkAction(name,value);return}
 switch(name){
 case 'start':startStory(save.resume?.show??Math.max(0,save.stars.findIndex(s=>!s)));break;
 case 'episode':startStory(i);break;
 case 'replace':startStory(pending,true);break;
 case 'home':case 'shows':case 'medals':go(name);break;
 case 'book':bookPage=i||0;go('book');break;
 case 'review':if(save.wrong.length)begin('review',shuffle(save.wrong));else go('book');break;
 case 'rework':begin('review',[i]);break;
 case 'settings':case 'rushInfo':case 'pause':modal(name);break;
 case 'close':modal(popup==='settings'?pausedFrom:'');break;
 case 'fly':takeOff();break;
 case 'lane':switchLane(i);break;
 case 'dash':dash();break;
 case 'rush':begin('rush',shuffle(bank.map(q=>q.id)));break;
 case 'ans':respond(i);break;
 case 'tile':tile(i);break;
 case 'undo':run.built.splice(value===undefined?-1:i,1);radio.play('tap');draw();persist();break;
 case 'submit':respond(0);break;
 case 'aid':respond(-1);break;
 case 'next':next();break;
 case 'sound':
  save.mute=!save.mute;radio.mix();radio.play('tap');persist();
  document.querySelectorAll('[data-act="sound"]').forEach(b=>b.outerHTML=soundButton());break;
 case 'reduce':
  save.reduce=!save.reduce;stage.classList.toggle('reduce',save.reduce);persist();
  layer.innerHTML=dialog(popup);break;
 case 'full':full();break;
 case 'exit':nativeHost?.postMessage('exit');break;
 }
}
function back(){
 if(popup){action('close');return}
 if(page==='writing'){action('inkLeave');return}
 if(page==='play')action('pause');
 else if(page!=='home')action('home');
 else action('settings');
}
function resize(){
 stage.style.setProperty('--zoom',Math.min(innerWidth/1600,innerHeight/900));
}
window.addEventListener('resize',resize);resize();
stage.addEventListener('click',e=>{
 const target=e.target.closest('button[data-act]');
 if(target&&!target.disabled&&(!popup||layer.contains(target)))action(target.dataset.act);
});
stage.addEventListener('input',e=>{
 const k=e.target.dataset.volume;
 if(k){save[k]=+e.target.value;$(k+'Vol').textContent=save[k]+'%';radio.mix();persist()}
});
window.addEventListener('pointerdown',()=>radio.unlock(),{once:true});
window.addEventListener('keydown',e=>{
 if(e.isComposing||e.keyCode===229)return;
 if(e.target.id==='roomTopic'){if(e.key==='Escape')back();return}
 if(e.target.id==='translation'){
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!e.repeat){e.preventDefault();action('inkSubmit')}
  if(e.key==='Escape'){e.preventDefault();back()}
  return;
 }
 if(e.target.tagName==='SELECT')return;
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 const k=e.key.toLowerCase();
 const fire=(act)=>{e.preventDefault();action(act)};
 if(k==='f'||k==='f11'){fire('full');return}
 if(k==='m'){fire('sound');return}
 if(k==='escape'){e.preventDefault();back();return}
 if(!popup&&page==='play'&&run.mode==='air'&&k===' '){fire('dash');return}
 if(e.target.matches('input,button:focus-visible')&&(k==='enter'||k===' '))return;
 if(popup){
  if(k==='enter'&&popup==='rushInfo')fire('rush');
  else if(k==='enter'&&popup==='pause')fire('close');
  return;
 }
 if(page==='home'&&k==='enter'){fire('write');return}
 if(page==='end'&&k==='enter'){fire(document.querySelector('.endbox .primary')?.dataset.act);return}
 if(page!=='play')return;
 if(k==='p'){fire('pause');return}
 if(run.mode==='air'){
  if(k==='arrowup')fire('lane:'+(run.lane-1));
  if(k==='arrowdown')fire('lane:'+(run.lane+1));
  if('123'.includes(k))fire('lane:'+(Number(k)-1));
  return;
 }
 if(run.answer){if(k==='enter'||k===' ')fire('next');return}
 const i='1234'.includes(k)?+k-1:['a','b','c','d'].indexOf(k);
 if(i>=0&&i<run.options.length)fire((kind()==='order'?'tile:':'ans:')+i);
 if(k==='h'&&run.mode==='story'&&run.help)fire('aid');
 if(kind()==='order'&&k==='backspace')fire('undo');
 if(kind()==='order'&&k==='enter'&&run.built.length===4)fire('submit');
});
function suspend(){
 if(page==='play'&&!popup)modal('pause');
 radio.mix();
}
document.addEventListener('visibilitychange',()=>document.hidden?suspend():radio.mix());
window.addEventListener('blur',suspend);
window.addEventListener('pagehide',persist);
stage.classList.toggle('reduce',save.reduce);go('home');
if(temporary)notify('当前为临时模式，关闭窗口后进度可能丢失');
