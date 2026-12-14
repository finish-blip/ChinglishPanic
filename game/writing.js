'use strict';
// Solo drafts and the radio campaign use independent progress. Room entries stay
// in memory behind a pass screen until everyone has submitted.
const roomNames=['靠门下铺','靠窗上铺','靠窗下铺','靠门上铺'];
const freeModes={short:'短句开麦',four:'四级整段',six:'六级整段',room:'宿舍互坑'};
const openings=[
 '同学，今天你说了算。我只负责把你发明的英语记进校史。',
 '先声明，红笔是公家的。今天用完几支都算我的。',
 '你们寝室上次把“八折”翻成了“八道褶”。店长现在还在熨衣服。',
 '稿费按字算，笑出声的部分算工伤。'
];
const inkwell=()=>save.ink??={mode:'short',key:'s73',drafts:{},history:[],turn:0,collect:[],topic:-1};
let pen=null;
function openWriting(){
 const data=inkwell();
 pen={mode:data.mode,key:data.key,topic:data.topic,phase:'write',players:3,entries:[],previous:null};
 if(!taskOf(pen.key)||!freeModes[pen.mode]||pen.mode==='room')Object.assign(pen,{mode:'short',key:'s73',topic:-1});
 go('writing');focusPaper();
}
function focusPaper(){
 const area=$('translation');
 if(!area||popup)return;
 area.focus({preventScroll:true});
 area.setSelectionRange(area.value.length,area.value.length);
}
function repaintPen(){
 draw();persist();
 if(pen.phase==='write')focusPaper();
}
function group(){return pen.mode==='room'}
function paperOf(r){
 return r.key==='custom'?{key:'custom',title:'寝室出题',cn:r.custom,en:'',note:'这份卷子交给全寝公审。'}:taskOf(r.key);
}
function limitFor(q){return q.level?2600:480}
function collection(){
 const s=inkwell();
 return nav('名场面 · 红笔档案','book','inkReturn')+`<div class="wall">
 <div class="wallbar">累计交卷 ${s.turn} 次　·　收集 ${s.collect.length} 种评语</div>
 ${!s.history.length?'<h2>红笔还没开张</h2>':s.history.map((r,i)=>`<button class="archiveRow" data-act="inkRecall:${i}"><span>${r.tag}</span><span>${encodeText(shorten(r.text,73))}</span><b>${icon('bolt',24)} ${r.heat}</b>${icon('right',27)}</button>`).join('')}</div>`;
}
function pool(mode=pen.mode,topic=pen.topic){
 const level=mode==='four'?4:mode==='six'?6:0;
 return assignments.filter(q=>(q.level||0)===level&&(topic<0||q.show===topic));
}
function pickTask(mode=pen.mode,topic=pen.topic,key=''){
 if(mode!==pen.mode){pen.own=false;pen.custom=''}
 const choices=pool(mode,topic);
 const candidates=choices.filter(q=>q.key!==pen.key);
 const selected=taskOf(key)||shuffle(candidates)[0]||choices[0];
 Object.assign(pen,{mode,topic,key:selected.key,phase:mode==='room'?'setup':'write',result:null,previous:null,entries:[],award:null});
 if(!group())Object.assign(inkwell(),{key:pen.key,mode,topic});
 repaintPen();
}
function soloDraft(){
 const box=$('translation');
 if(!box||page!=='writing')return;
 if(!group()){
  inkwell().drafts[pen.key]=box.value;
  persist();
 }
 $('countWords').textContent=wordsOf(box.value).length+' 词';
 $('handIn').disabled=!box.value.trim();
}
function submitPaper(){
 if(pen.phase!=='write'||!$('translation'))return;
 const q=taskOf(pen.key),s=inkwell(),text=$('translation').value.trim().slice(0,limitFor(q));
 if(!text)return;
 const prompt=group()&&pen.custom?paperOf({key:'custom',custom:pen.custom}):q;
 const result=assess(prompt,text,s.turn++,pen.previous);
 if(prompt.key==='custom')result.custom=pen.custom;
 if(!s.collect.includes(result.tag))s.collect.push(result.tag);
 pen.previous=null;
 if(group()){
  result.author=pen.entries.length;
  pen.entries.push(result);
  pen.phase='sealed';
  if(pen.entries.length===pen.players){
   pen.entries=shuffle(pen.entries);
   // Publish all manuscripts in the same order as the anonymous reveal.
   s.history.unshift(...pen.entries);
   pen.index=0;pen.phase='reveal';
  }
 }else{
  s.history.unshift(result);
  delete s.drafts[pen.key];pen.result=result;pen.phase='marked';
 }
 s.history=s.history.slice(0,50);
 radio.play(pen.phase==='marked'?'combo':'open');repaintPen();
 if(pen.phase==='marked')burst(973,215,24);
}
function introBand(){
 return `<header>${circle('inkLeave','back','返回电台')}<h1>${icon('mic',36)}四六级翻译局</h1>
 <nav class="inkTabs">${Object.entries(freeModes).map(([m,t])=>`<button data-act="inkMode:${m}" aria-pressed="${pen.mode===m}">${t}</button>`).join('')}</nav>
 <div class="spacer"></div>${btn('inkHall',icon('trophy',26)+'名场面','archiveBtn')}${soundButton()}</header>`;
}
function teacher(line,effect=''){
 return `<div class="inkTeacher ${effect}">${hero()}</div><aside class="speech ${line.length>59?'longSpeech':''}"><b>晓燕老师</b><p aria-live="polite">${encodeText(line)}</p></aside>`;
}
function setTopic(){
 return `<select class="inkSelect" id="topicPick" aria-label="题目主题"><option value="-1">八大主题混出</option>${shows.map(s=>`<option value="${s.id}" ${s.id===pen.topic?'selected':''}>${s.topic}</option>`).join('')}</select>`;
}
function writeView(q){
 const draft=group()?'':inkwell().drafts[q.key]||'';
 const room=group(),locked=room&&pen.phase!=='setup';
 const level=q.level?'CET-'+q.level+'　模拟卷':'自由译';
 const info=locked?'第 '+(pen.entries.length+1)+' 位　'+roomNames[pen.entries.length]:room?'宿舍出题人':level+'　'+(q.level?q.title:shows[q.show].topic);
 const tip=locked?'前一位的卷子已经上锁。你们寝室今天能不能出本词典，就看你了。':
  pen.previous?'上次你写的“'+pen.previous.clip+'”，我已经拿红笔圈起来了。今天能平反吗？':
  room?'同一道题，四张嘴，五种英语。今晚谁能保住英语课代表的位子？':
  q.level?'听说你背了三十个万能开头。让它们在走廊等着，我先看你自己的句子。':
  q.id===73?'就这么四个字。说吧，今天你打算坐什么交通工具到我这儿？':pickLine(openings,q.id+inkwell().turn);
 const switcher=locked?'':(room?btn('inkCustom',pen.own?'题库':'自拟题',pen.own?'flip primary':'flip'):'')+(room&&pen.own?'':setTopic()+(pool().length>1?btn('inkChange',icon('undo',25)+'换题','flip'):''));
 return `${introBand()}${teacher(tip)}
 <section class="examDesk ${q.level?'passage':''}">
 <div class="paperTop"><b>${info}</b><div class="spacer"></div>${switcher}</div>
 ${room&&pen.own&&!locked?`<textarea id="roomTopic" aria-label="自拟中文题目" maxlength="52" placeholder="今晚的翻译题…">${encodeText(pen.custom||'')}</textarea>`:`<div class="original">${encodeText(room&&pen.custom?pen.custom:q.cn)}</div>`}
 ${room&&!locked?`<div class="roomChoice"><strong>参赛人数</strong><nav class="inkTabs">${[2,3,4].map(n=>`<button data-act="inkPlayers:${n}" aria-pressed="${pen.players===n}">${n} 人</button>`).join('')}</nav></div>
 <footer>${btn('inkBegin',icon('play')+'第一位开写','primary')}</footer>`:
 `<div class="paperLabel"><b>${room?'匿名答卷':'我的译文'}</b><span id="countWords">${wordsOf(draft).length} 词</span></div>
 <textarea id="translation" lang="en" aria-label="我的译文" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" maxlength="${limitFor(q)}" placeholder="${room?'Dear roomies, …':q.level?'…':'I…'}">${encodeText(draft)}</textarea>
 <footer>${!room?`<span class="draftState">${pen.previous?'重译稿':'草稿'} · ${temporary?'本局':'本地'}保存</span>`:`<span>密封卷　${pen.entries.length+1} / ${pen.players}</span>`}
 <button class="btn primary" id="handIn" data-act="inkSubmit" ${!draft.trim()?'disabled':''}>${room?'封卷':pen.previous?'再批一次':'交给晓燕老师'} ${icon('right')}</button></footer>`}
 </section>`;
}
function markText(result){
 const pos=result.text.toLowerCase().indexOf(result.phrase.toLowerCase());
 if(pos<0)return encodeText(result.text);
 const end=pos+result.phrase.length;
 return encodeText(result.text.slice(0,pos))+'<mark>'+encodeText(result.text.slice(pos,end))+'</mark>'+encodeText(result.text.slice(end));
}
function markedView(r){
 const q=paperOf(r),reveal=pen.phase==='reveal',archive=pen.phase==='recall';
 const change=r.retake?`<small>${r.delta>0?'+':''}${r.delta} 点</small>`:'';
 const name=reveal?'匿名卷 '+String.fromCharCode(65+pen.index):r.retake?'重译回合':'批卷现场';
 const bottom=reveal?btn('inkReveal',pen.index+1===pen.players?'全寝票选':'揭晓下一份','primary'):
 archive?btn('inkHall',icon('back',26)+'返回档案')+btn('inkTry','挑战这题','primary'):
 btn('inkRewrite',icon('undo',26)+'我不服，重写')+btn('inkMore',icon('fast',27)+'下一题','primary');
 return `${introBand()}${teacher(r.roast,'inkStamp')}
 <section class="examDesk report">
 <div class="reportHead"><span>${name}</span><b>${r.n?icon('check',27)+' 信息点 '+r.count+' / '+r.n+' '+change:'宿舍原创题'}</b><i>${icon('bolt',28)} 整活热度 ${r.heat}</i></div>
 <div class="markedBody" tabindex="0">
 <div class="proof"><b>${encodeText(q.level?'CET-'+q.level+' · '+q.title:q.cn)}</b><strong>${r.tag}</strong></div>
 <div class="myLine">${markText(r)}</div>
 <div class="ticks">${r.checks.map(c=>`<span class="${c.hit?'seen':''}" title="${encodeText(c.hit||c.clue)}">${c.hit?'✓':'○'} ${c.name}</span>`).join('')}</div>
 <div class="redNote">${encodeText(r.suggestion)}</div>
 ${r.notes.slice(1).map(n=>`<div class="redNote">“${encodeText(n.phrase)}”　${n.line} ${n.tip}</div>`).join('')}
 ${q.level?`<p class="recap">${q.cn}</p>`:''}
 ${q.en?`<b class="example">参考译文</b><div class="exampleLine">${q.en}</div>`:''}
 ${q.level?`<b class="example" id="lineNotes">晓燕老师 · 逐句批注</b>${paragraphNotes(q,r.text)}`:''}
 </div>
 <footer>${btn('inkPoster',icon('star',25)+'存梗图','posterBtn')}${q.level?btn('inkLines',icon('book',24)+'逐句批注'):''}<div class="spacer"></div>${bottom}</footer></section>`;
}
function partyBlock(){
 const voting=pen.phase==='vote',won=pen.phase==='winner',r=pen.entries[pen.award];
 if(!voting&&!won)return `<div class="blind panel"><h2>第 ${pen.entries.length} 份答卷已封存</h2><div class="seal">${icon('book',80)} TOP SECRET</div>
 <p>下一位　${roomNames[pen.entries.length]}</p>${btn('inkBegin','轮到我了 '+icon('right'),'primary')}</div>`;
 return `<div class="verdict"><h2>${voting?'全寝票选 · 今晚的神翻译':icon('trophy',53)+' 本寝译王　'+roomNames[r.author]}</h2>
 <div class="votes">${pen.entries.map((e,i)=>`<button data-act="inkVote:${i}" ${won?'disabled':''} class="${won&&pen.award===i?'champ':''}"><b>${won?roomNames[e.author]:'匿名卷 '+String.fromCharCode(65+i)}</b>
 <span>${encodeText(e.text)}</span><i>${won?e.tag:'投一票'}</i></button>`).join('')}</div>
 <footer>${won?btn('inkPoster',icon('star',24)+'存梗图')+btn('inkChange','再来一局','primary'):btn('inkReplay','重听吐槽')}</footer></div>`;
}
function writing(){
 if(pen.phase==='hall')return collection();
 if(pen.phase==='reveal')return markedView(pen.entries[pen.index]);
 if(pen.phase==='marked'||pen.phase==='recall')return markedView(pen.phase==='recall'?pen.recalled:pen.result);
 if(['sealed','vote','winner'].includes(pen.phase))return introBand()+partyBlock();
 return writeView(taskOf(pen.key));
}
function activeParty(){return group()&&!['setup','winner','hall','recall'].includes(pen.phase)}
function inkAction(name,value){
 if(name==='inkLeave'||name==='inkMode'||name==='inkHall'){
  if(activeParty()&&name!=='inkLeave'){notify('本局还未揭晓');return}
  if(activeParty()){modal('inkQuit');return}
 }
 const n=Number(value);
 switch(name){
 case 'inkLeave':
  if(pen.phase==='hall'){pen.phase=pen.resumePhase;repaintPen()}
  else if(pen.phase==='recall'){pen.phase='hall';repaintPen()}
  else go('home');break;
 case 'inkMode':
  if(pen.mode!==value||!['write','setup'].includes(pen.phase))pickTask(value,pen.topic);
  break;
 case 'inkChange':pen.own=false;pen.custom='';pickTask();break;
 case 'inkCustom':pen.own=!pen.own;pen.custom='';repaintPen();$('roomTopic')?.focus();break;
 case 'inkSubmit':submitPaper();break;
 case 'inkLines':{
  const body=document.querySelector('.markedBody');
  const y=$('lineNotes').offsetTop-body.offsetTop;
  body.scrollTo({top:body.scrollTop>=Math.min(y,body.scrollHeight-body.clientHeight)-3?0:y,behavior:save.reduce?'instant':'smooth'});
  break;
 }
 case 'inkRewrite':
  pen.previous=pen.result;inkwell().drafts[pen.key]=pen.result.text;pen.phase='write';
  repaintPen();break;
 case 'inkMore':pickTask(pen.mode,pool().length===1?-1:pen.topic);break;
 case 'inkHall':
  if(!['hall','recall'].includes(pen.phase))pen.resumePhase=pen.phase;
  pen.phase='hall';repaintPen();break;
 case 'inkReturn':pen.phase=pen.resumePhase;repaintPen();break;
 case 'inkRecall':pen.phase='recall';pen.recalled=inkwell().history[n];repaintPen();break;
 case 'inkTry':{
  if(pen.recalled.custom){pickTask('room');pen.own=true;pen.custom=pen.recalled.custom;repaintPen();break}
  const q=taskOf(pen.recalled.key);
  pickTask(!q.level?'short':q.level===4?'four':'six',-1,q.key);break;
 }
 case 'inkPlayers':pen.players=n;repaintPen();break;
 case 'inkBegin':
  if(pen.own&&!pen.custom){notify('还差一道题');$('roomTopic')?.focus();return}
  pen.phase='write';repaintPen();break;
 case 'inkReveal':if(++pen.index===pen.players)pen.phase='vote';repaintPen();break;
 case 'inkReplay':pen.index=0;pen.phase='reveal';repaintPen();break;
 case 'inkVote':
  if(pen.phase!=='vote')return;
  pen.award=n;pen.phase='winner';repaintPen();radio.play('win');burst(800,200,66);break;
 case 'inkPoster':poster(pen.phase==='winner'?pen.entries[pen.award]:pen.phase==='reveal'?pen.entries[pen.index]:pen.phase==='recall'?pen.recalled:pen.result);break;
 }
}
document.addEventListener('input',e=>{
 if(e.target.id==='translation')soloDraft();
 if(e.target.id==='roomTopic')pen.custom=e.target.value.trim().replace(/\s+/g,' ');
});
document.addEventListener('change',e=>{
 if(e.target.id==='topicPick')pickTask(pen.mode,Number(e.target.value));
});

// A postcard is rendered locally. Text is painted as text, never interpolated into markup.
function poster(r){
 const q=paperOf(r),canvas=document.createElement('canvas');
 canvas.width=1080;canvas.height=1200;
 const c=canvas.getContext('2d');
 const navy='#101933';
 function rect(color,x,y,w,h){
  c.fillStyle=color;c.fillRect(x,y,w,h);
 }
 function print(text,size,x,y,color,width=920,limit=2){
  c.font='900 '+size+'px "Microsoft YaHei",Arial,sans-serif';c.fillStyle=color;
  let lines=[],line='';
  for(const ch of text.replace(/\s+/g,' ')){
   if(c.measureText(line+ch).width>width){lines.push(line);line=''}
   line+=ch;
  }
  lines.push(line);
  lines.slice(0,limit).forEach((part,i)=>{
   if(i===limit-1&&lines.length>limit)part=part.slice(0,-2)+'…';
   c.fillText(part,x,y+i*size*1.36,width);
  });
 }
 rect(navy,0,0,1080,1200);rect('#51cbf4',13,13,1054,1174);
 for(let i=0;i<1080;i+=19)for(let j=18;j<1183;j+=19)if(i+j<415||i+j>1810)rect('#24a8e0',i,j,6,6);
 rect(navy,56,80,977,1052);rect('#fffbee',47,68,977,1050);
 rect(navy,47,68,977,131);
 print('别再直译！',72,79,159,'#ffda32');
 print('FM 98.5  /  翻译名场面',37,563,148,'white');
 print(q.level?'CET-'+q.level+'  '+q.title:q.cn,44,95,281,navy,873,2);
 rect('#ffdc38',83,373,896,236);
 print(r.text,54,106,443,navy,851,3);
 rect('#ef4635',94,654,250,69);
 print('晓燕老师',42,126,705,'white');
 print(r.tag,43,389,708,'#b82222');
 print(r.roast,41,97,785,navy,866,5);
 print((r.n?'信息点  '+r.count+' / '+r.n:'宿舍原创题')+'      整活热度  '+r.heat,34,98,1073,'#1f627e');
 const link=document.createElement('a');link.download='Chinglish-'+q.key+'-'+Date.now()+'.png';
 link.href=canvas.toDataURL('image/png');document.body.append(link);link.click();link.remove();
}
