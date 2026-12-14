'use strict';
// A separate high-score game. Each route visits twelve unique stops.
const deliveries=[
 ['放人鸽子','stand someone up','set pigeons free','give someone wings'],
 ['说漏嘴','let it slip','leak a mouth','zip it up'],
 ['熬夜','stay up late','boil the night','turn in early'],
 ['吹牛','brag','blow a cow','whisper'],
 ['打破僵局','break the ice','break a cold box','hold your breath'],
 ['小菜一碟','a piece of cake','a plate of greens','a tough call'],
 ['出丑','make a fool of yourself','walk out ugly','make a good impression'],
 ['走后门办事','pull strings','open the back door','wait in line'],
 ['火上浇油','add fuel to the fire','cool things down','boil the oil'],
 ['我请客','It’s on me.','I eat guests.','Let’s split the bill.'],
 ['别泄密','Keep it secret.','Don’t spill the water.','Tell everyone.'],
 ['下倾盆大雨','pour with rain','rain from a pot','clear up'],
 ['开个玩笑','crack a joke','open a joke','get serious'],
 ['我懂了','I get it.','I have a head.','I give up.'],
 ['头疼的难题','a real headache','a head medicine','a lucky break'],
 ['碰巧遇见','run into','run away from','bump a chance'],
 ['白费力气','waste your effort','work in white','make progress'],
 ['不关我的事','None of my business.','My thing is open.','It’s my job.'],
 ['说到做到','keep your word','say it into doing','break a promise'],
 ['保持联系','stay in touch','hold the wire','lose contact'],
 ['别灰心','Keep your chin up.','Don’t turn gray.','Just give up.'],
 ['搞砸了','messed up','made a smash hit','cooked a mess'],
 ['挂断电话','hang up','hang a phone outside','pick up the phone'],
 ['祝你好运','Good luck!','Wish you good transport!','Better luck next time!']
];
const arcade=()=>`<div class="arcade"><div><h3>${icon('bolt',35)} 闪电直播 <small>最佳 ${save.best} 条</small></h3>
<p>60 秒 · 字幕快审</p>${btn('rush','开始直播 '+icon('play',26),'primary')}</div>
<div><h3>${icon('star',35)} 夜航快递 <small>最佳 ${save.air} 分</small></h3>
<p>12 站 · 限时投递</p>${btn('fly','立即起飞 '+icon('play',26),'green')}</div></div>`;
function takeOff(){
 run={mode:'air',ids:shuffle(deliveries.map((_,i)=>i)).slice(0,12),at:0,life:3,lane:1,points:0,streak:0,hits:0,top:0,miss:[]};
 setupRoute();
 go('play');radio.play('open');
}
function setupRoute(){
 const [cn,...options]=deliveries[run.ids[run.at]];
 run.cn=cn;run.correct=options[0];run.options=shuffle(options);
 run.elapsed=0;run.limit=6250-245*run.at;run.rest=0;run.boost=0;
 view.style.setProperty('--approach',(save.reduce?730:738)+'px');lastTick=performance.now();
}
function runway(){
 return `<div class="night"><header>${circle('pause','pause','暂停')}<h1>夜航快递　${num(run.at+1)} / 12</h1>
 <div class="spacer"></div><div class="lives">${[0,1,2].map(i=>`<span class="${i>=run.life?'spent':''}">${icon('heart',46)}</span>`).join('')}</div>
 <div class="score">${icon('bolt',30)}${run.streak} 连击<b>${run.points} 分</b></div>${soundButton()}</header>
 <div class="cargo">${run.cn}</div>
 <div class="tracktime"><div id="remaining"></div></div>
 ${run.options.map((opt,i)=>`<button data-act="lane:${i}" class="lane ${i===run.lane?'chosen':''}" style="top:${267+i*165}px" aria-label="航线 ${i+1} ${opt}"><kbd>${i+1}</kbd><b>${opt}</b></button>`).join('')}
 <div id="jet" style="top:${263+run.lane*165}px"><img src="art/plane.svg" alt="夜航纸飞机"></div>
 <div class="landing"><span id="callout">已送达　${run.hits} 件</span>${btn('dash',icon('bolt',29)+'冲刺','primary')}</div></div>`;
}
function switchLane(i){
 if(run.rest||run.boost||i<0||i>2)return;
 run.lane=i;$('jet').style.top=263+i*165+'px';
 document.querySelectorAll('.lane').forEach((el,j)=>el.classList.toggle('chosen',i===j));radio.play('tile');
}
function dash(){
 if(run.rest||run.boost)return;
 run.boost=1+Math.round(100*(1-run.elapsed/run.limit));
 $('jet').classList.add('boost');radio.play('open');
}
function land(){
 const success=run.options[run.lane]===run.correct;
 const gain=100+Math.max(0,run.boost-1)+run.streak*10;
 if(success){
  run.hits++;run.streak++;run.points+=gain;run.top=Math.max(run.top,run.streak);burst(416,340+run.lane*165,18);
 }else{
  run.life--;run.streak=0;run.miss.push(run.cn+' · '+run.correct);
 }
 radio.play(success?'yes':'no');
 run.rest=success?1310:2250;
 $('callout').textContent='晓燕老师　'+(success?pickLine(['这单挺稳，红笔都晕机了。','这一句准点到，你早八也这么准？','交给你吧，我去头等舱了。'],run.at)+' +'+gain:pickLine(['送错门了！该送 ','跑道都选歪了！该送 ','英文在隔壁等你呢！该送 '],run.at)+run.correct);
 document.querySelectorAll('.lane b').forEach((el,i)=>el.classList.add(run.options[i]===run.correct?'caught':run.lane===i?'missed':'dimmed'));
}
function airborne(delta){
 if(run.rest){
  run.rest=Math.max(0,run.rest-delta);
  if(!run.rest){
   if(++run.at===12||!run.life){
    save.air=Math.max(save.air,run.points);persist();radio.play(run.life?'win':'lose');go('end');
   }else{setupRoute();draw()}
  }
  return;
 }
 run.elapsed=Math.min(run.limit,run.elapsed+delta*(run.boost?35:1));
 const ratio=1-run.elapsed/run.limit;
 $('remaining').style.width=ratio*100+'%';
 view.style.setProperty('--approach',(save.reduce?730:738*ratio)+'px');
 if(!ratio)land();
}
function landing(){
 return `<div class="night"><div class="panel endbox"><small>夜航快递　最佳 ${save.air} 分</small>
 <h2>${run.life?'平安抵达！':'紧急迫降！'}</h2><div class="stats"><div>送达<b>${run.hits} / ${run.at}</b></div><div>最高连击<b>${run.top}</b></div><div>得分<b>${run.points}</b></div></div>
 <p>${run.miss.length?run.miss.join('<br>'):'12 件快递全部送到，今夜的星星都为你亮灯！'}</p>
 <footer>${btn('home','回到首页') }${btn('fly','再飞一趟 '+icon('play'),'primary')}</footer></div><img class="winner" src="art/plane.svg" alt="夜航纸飞机"></div>`;
}
