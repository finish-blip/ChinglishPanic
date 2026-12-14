'use strict';
const icon=(name,size=32)=>`<svg class="icon i-${name}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${['star','heart','play','bolt'].includes(name)?'currentColor':'none'}" stroke="currentColor" stroke-width="${2.45}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name]}</svg>`;
const btn=(action,body,css='',label='',disabled=false)=>`<button data-act="${action}" class="btn ${css}" ${label?'aria-label="'+label+'" title="'+label+'"':''} ${disabled?'disabled':''}>${body}</button>`;
const circle=(action,symbol,label)=>btn(action,icon(symbol,33),'circle',label);
const soundButton=()=>circle('sound',save.mute?'mute':'sound',save.mute?'打开声音 (M)':'静音 (M)');
const logo=()=>`<div class="fm">${icon('radio',37)}<b>燕子电台</b><i>FM 98.5</i></div>`;
const hero=()=>`<div class="hero"><img class="bird" src="art/bird.svg" alt="燕老师"><img class="desk" src="art/desk.svg" alt=""></div>`;
const starArt=`<svg viewBox="0 0 80 90"><path d="M40 4Q43 39 76 45Q44 48 40 86Q36 49 4 45Q37 39 40 4" fill="#ffe438" stroke="#101933" stroke-width="6" stroke-linejoin="round"/></svg>`;
const paper=`<svg viewBox="0 0 130 150" stroke-linejoin="round" stroke-linecap="round"><path d="M12 26L96 6Q96 46 123 118L32 145Q25 73 12 26Z" fill="#fffcee" stroke="#142142" stroke-width="6"/><path d="M32 64l44-12M35 80l52-14M41 94l28-8M45 109l54-13" stroke="#71a4c4" stroke-width="6"/><path d="M56 15l40 44M91 7L64 65" stroke="#ff4630" stroke-width="8"/></svg>`;
const plane=`<svg viewBox="0 0 180 114" stroke="#101933" stroke-width="5" stroke-linejoin="round"><path d="M3 52L175 4 63 109 48 68Z" fill="#feffed"/><path d="M48 68L175 4 68 78 63 109Z" fill="#87cbe7"/><path d="M68 78L175 4 101 102Z" fill="#fdfef2"/></svg>`;
const deco=()=>`<div class="deco" aria-hidden="true">${[[69,447,66],[767,313,54],[1438,472,59],[1455,540,26],[1189,51,48],[690,737,56],[27,408,28],[892,44,33]].map(([x,y,w],i)=>`<i style="left:${x}px;top:${y}px;width:${w}px;animation-delay:-${i*.38}s">${starArt}</i>`).join('')}<i style="left:748px;top:76px;width:142px;rotate:-17deg">${plane}</i><i style="left:1482px;top:284px;width:124px;rotate:30deg">${paper}</i><i style="left:-29px;top:572px;width:129px;rotate:-25deg">${paper}</i></div>`;
const nav=(title,symbol,back='home')=>`<header>${circle(back,'back','返回 (Esc)')}<h1>${icon(symbol,42)}${title}</h1><div class="spacer"></div>${soundButton()}${circle('settings','gear','设置')}</header>`;
function menu(){
 return `${deco()}${hero()}<div class="top">${logo()}${btn('start',icon('mic',27)+(save.resume?'继续直播':'经典电台'),'classic')}<div class="spacer"></div>${soundButton()}${circle('full','full','切换全屏 (F)')}${circle('settings','gear','游戏设置')}</div>
 <img class="title" src="art/title.svg" alt="别再直译！ Chinglish Panic!">
 <div class="actions">
 ${btn('write',icon('play',46)+'<span>自由翻译</span>'+icon('fast',42),'primary start')}
 <div class="menurow">${btn('shows',icon('grid')+'节目单') }${btn('book',icon('book')+'错题本'+(save.wrong.length?'<em>'+save.wrong.length+'</em>':''))}${btn('medals',icon('trophy')+'成就')}</div>
 </div>
 ${btn('rushInfo',icon('bolt',37)+'街机挑战','red rushlink')}`;
}
function draw(){
 view.className=page;
 view.innerHTML=({home:menu,shows:episodes,medals,book,play:live,end:results,writing})[page]();
}
const stars=(count,size=34)=>`<span class="rating">${[0,1,2].map(i=>`<i class="${i<count?'lit':''}">${icon('star',size)}</i>`).join('')}</span>`;
const chips=rows=>rows.map(([symbol,v])=>`<span class="chip">${icon(symbol,31)} ${v}</span>`).join('');
function episodes(){
 return `${nav('节目单','grid')}<div class="sub">本季八期节目<span class="spacer"></span>${chips([['radio',completed()+' / 8'],['star',sumStars()+' / 24']])}</div>
 <div class="grid">${shows.map((s,i)=>btn('episode:'+i,`<span class="cover" style="--cover:${s.color}"><i>FM ${num(i+1)}</i>${icon(s.icon,64)}<b>${s.title}</b></span><span class="topic">${s.topic}</span><span class="marks">${stars(save.stars[i])}<span>${save.resume?.show===i?'继续直播':save.high[i]?save.high[i]+' 分':'开播 '+icon('right',22)}</span></span>`,'tape')).join('')}</div>`;
}
function medals(){
 const items=achievements(),n=items.filter(x=>x[3]).length;
 return `${nav('电台成就','trophy')}<div class="sub">已点亮 ${n} / 8 枚徽章<div class="spacer"></div>${chips([['check',save.hits+' 条正确'],['bolt',save.combo+' 连击'],['book',save.fixed+' 次纠错']])}</div><div class="grid">
 ${items.map(([a,b,c,d],i)=>`<div class="badge panel ${d?'got':''}"><div style="--cover:${shows[i].color}">${icon(c,58)}</div><b>${a}</b><p>${b}</p><small>${d?'已获得':'待解锁'}</small></div>`).join('')}</div>`;
}
function book(){
 const count=save.wrong.length,pages=Math.ceil(count/4);
 if(!count)return nav('错题本','book')+hero()+`<div class="empty panel"><h2>${icon('check',56)} 当前没有错题</h2><p>今晚的台本干干净净，红笔可以收起来了。</p>${btn('shows','去选节目 '+icon('right'),'primary')}</div>`;
 bookPage=Math.min(pages-1,bookPage);
 return nav('错题本','book')+`<div class="sub">还有 ${count} 条字幕待纠正<span class="spacer"></span>${btn('review',icon('play')+'全部重练','primary')}</div>
 <div class="pages">${save.wrong.slice(bookPage*4,bookPage*4+4).map(id=>{
 const q=bank[id];return `<div class="entry panel"><div><span>${q.cn}</span><b>${q.en}</b><p>${q.note}</p></div>${btn('rework:'+id,'重练'+icon('undo',25))}</div>`
 }).join('')}</div>
 <div class="pager">${btn('book:'+(bookPage-1),icon('back',26),'','上一页',!bookPage)} ${bookPage+1} / ${pages} ${btn('book:'+(bookPage+1),icon('right',26),'','下一页',bookPage+1===pages)}</div>`;
}
function dialog(type){
 if(type==='inkQuit')return `<div class="shade"><div class="panel modal" role="dialog"><h2>提前散场？</h2><p>本局进度将结束，尚未揭晓的密封卷不会保留。</p><footer>${btn('close','继续本局','primary')}${btn('home','退出')}</footer></div></div>`;
 const pair=(x,y)=>`<div class="pair"><span>${x}</span>${y}</div>`;
 const key=type==='settings'?'设置':type==='rushInfo'?'街机挑战':type==='pause'?'暂停直播':type==='replace'?'换个频道？':'直播暂停';
 let body='';
 if(type==='settings'){
 body=pair('所有声音',soundButton())+[['music','背景音乐'],['sfx','音效']].map(([k,n])=>pair(n,`<input type="range" min="0" max="100" value="${save[k]}" aria-label="${n}" data-volume="${k}"><small id="${k}Vol">${save[k]}%</small>`)).join('')+
 pair('减少动态效果',btn('reduce',icon(save.reduce?'toggle':'off',38),save.reduce?'green':'',save.reduce?'已开启':'已关闭'))+
 `<footer>${btn('full',icon('full')+'切换全屏')}${nativeHost&&page==='home'?btn('exit',icon('exit')+'退出游戏','red'):''}${btn('close','完成','primary')}</footer>`;
 }else if(type==='pause'){
 const detail=run.mode==='story'?shows[run.show].title:run.mode==='rush'?'闪电直播':run.mode==='air'?'夜航快递':'错题重练';
 const progress=run.mode==='rush'?Math.ceil(run.ms/1000)+' 秒':(run.at+1)+' / '+run.ids.length;
 body=`<div class="record">${detail}　${progress}　${run.mode==='rush'?run.hits+' 条':run.points+' 分'}</div>
 <div class="stack">${btn('close',icon('play')+'继续','primary')}${btn('settings',icon('gear')+'设置')}${btn('home',icon('home')+(run.mode==='story'?'保存并返回首页':'结束本局'))}</div>`;
 }else if(type==='rushInfo'){
 body=arcade();
 }else body=`<p>第 ${num(save.resume.show+1)} 期还没播完。切换节目会覆盖本次进度，历史得分、星星和错题会保留。</p><footer>${btn('close','先不换')}${btn('replace','切换节目','primary')}</footer>`;
 return `<div class="shade"><div role="dialog" aria-modal="true" aria-label="${key}" class="panel modal">${circle('close','close','关闭')}<h2>${key}</h2>${body}</div></div>`;
}
function choices(q,k){
 if(k==='pick')return `<div class="choices">${run.options.map((s,i)=>btn('ans:'+i,`<kbd>${'ABC'[i]}</kbd><span>${s}</span>`,'choice')).join('')}</div>`;
 if(k==='judge')return `<div class="claim">${run.claim}</div><div class="judge">${btn('ans:0','<kbd>A</kbd>'+icon('check',40)+'播出','green')}${btn('ans:1','<kbd>B</kbd>'+icon('close',40)+'退回','red')}</div>`;
 return `<div class="built">${run.built.length?run.built.map((i,n)=>btn('undo:'+n,run.options[i],'placed','点按撤回')).join(''):'＋　　＋　　＋　　＋'}</div>
 <div class="tiles">${run.options.map((s,i)=>btn('tile:'+i,`<kbd>${i+1}</kbd>${s}`,'tile','',run.built.includes(i))).join('')}</div>
 <div class="send">${btn('undo',icon('undo',24)+'撤回','','',!run.built.length)}${btn('submit','确认播出 '+icon('right',26),'primary','',run.built.length!==4)}</div>`;
}
function reveal(q,k,a){
 const detail=a.aid?'已加入错题本':a.right?(a.healed?'连击恢复一颗心':run.streak+' 连击')+'　+'+a.gained:run.mode==='story'?'信号 -1':'再练一次就好';
 return `<div class="reveal ${a.aid?'saved':a.right?'correct':'incorrect'}">
 <div class="resultline">${icon(a.aid?'hint':a.right?'check':'close',38)} ${a.aid?'燕老师救场':a.right?'播出成功！':'译文翻车！'}<span>${detail}</span></div>
 <strong>${q.en}</strong>
 ${k==='judge'?`<small>这句应当${run.claim===q.en?'播出':'退回'} · ${run.claim}</small>`:!a.right&&!a.aid?`<small>你的译文 · ${a.said}</small>`:''}
 <p>${q.note}</p></div><div class="forward">${btn('next',(isDone()?'查看结果':'下一条')+icon('right'),'primary')}</div>`;
}
function live(){
 if(run.mode==='air')return runway();
 const q=current(),s=shows[q.show],a=run.answer,k=kind(),rush=run.mode==='rush',story=run.mode==='story';
 const title=story?s.title:rush?'闪电直播':'错题重练';
 const label={pick:'选出最贴切的译文',judge:'这条译文能播吗？',order:'拼出正确的英文'}[k];
 const tip=a?(a.aid?'我先替你接住这句，记得回错题本练一遍！':a.right?['说得漂亮！下一条，咱们接着来！','这句话顺耳，听众都把音量调大了！','连击！我这支红笔都快闲出墨了！'][Math.min(2,run.streak-1)]:'先别急着扣笔帽，这句我有话要说。'):rush?'秒针在追你，直译机也在追你！':story&&run.at===0?s.intro:k==='order'?'这句台词摔成了四块。等你修好，我就开麦！':k==='judge'?'直译机刚把台本递过来，这回它有把握吗？':run.mode==='review'?'这句有点眼熟，上次就是它捣的乱！':run.streak>=2?'好节奏！听众已经跟着你的声音打起了拍子。':'找准原意。直译机最喜欢把词一个一个拆开！';
 return `<header>${circle('pause','pause','暂停 (Esc)')}<h1>${icon(story?s.icon:rush?'bolt':'book',41)}${story?'第 '+num(s.id+1)+' 期　':''}${title}</h1>
 <div class="spacer"></div>${story?`<div class="lives">${[0,1,2].map(i=>`<span class="${run.life<=i?'spent':''}">${icon('heart',46)}</span>`).join('')}</div>`:''}
 ${rush?`<div class="clock">${icon('clock',39)}<span id="clock">${Math.ceil(run.ms/1000)} s</span></div>`:''}
 <div class="score">${icon('bolt',31)}${run.streak} 连击<b>${rush?run.hits+' 条':String(run.points).padStart(4,'0')+' 分'}</b></div>${soundButton()}</header>
 <div class="studio ${a?a.right?'cheer':'oops':''}">${hero()}</div>
 <div class="talk bite"><b>晓燕老师</b><p>${a?.bite||run.lastBite||tip}</p></div>
 <div class="sheet panel">
 <div class="rail"><span class="tag">${icon(k==='judge'?'radio':k==='pick'?'mic':'grid',28)}${label}</span>
 ${rush?`<div class="progress"><i id="bar" style="width:${run.ms/600}%"></i></div>`:`<div class="steps">${run.ids.length===12?run.ids.map((_,i)=>`<i class="${run.history[i]||(run.at===i?'now':'')}"></i>`).join(''):''}</div><b>${num(run.at+1)} / ${run.ids.length}</b>`}</div>
 <div class="prompt ${q.cn.length>20?'long':''}">${q.cn}</div>
 ${a?reveal(q,k,a):choices(q,k)}
 </div>
 <div class="bottom">${story&&!a?btn('aid',icon('hint',30)+'燕老师救场 × '+run.help,'primary','跳过本题，不扣心，不得分 (H)',!run.help):''}<span>${a?(a.right?'收听率上升':'已收录到错题本'):rush?'<b id="flash">'+(performance.now()<rushUntil?feedback:'')+'</b>':k==='order'?'词块 '+run.built.length+' / 4':s.topic}</span></div>
 <div class="onair"><i></i> ON AIR</div>`;
}
function results(){
 if(run.mode==='air')return landing();
 const {mode,show,hits,points,history,win,top,record,newFinal}=run,s=shows[show];
 const story=mode==='story',rush=mode==='rush',title=rush?(record?'刷新纪录！':'闪电收麦！'):!story?'复习完毕！':!win?'信号中断！':newFinal?'全频道通关！':hits===12?'完美直播！':'直播成功！';
 const detail=rush?'本轮误判 '+(history.length-hits)+' 次，个人最佳 '+save.best+' 条。误判的句子可以在错题本重练。':!story?(save.wrong.length?'错题本还剩 '+save.wrong.length+' 条，随时可以再试。':'错题本清空啦，红笔可以休息一会儿了！'):!win?'三颗心用完了。燕老师已经整理好台本，等你再次开麦。':newFinal?'八盏播音灯同时亮起。直译机递来一张小纸条，上面只有一句漂亮的英文。Thank you for listening.':s.outro;
 const again=rush?'rush':story?'episode:'+show:save.wrong.length?'review':'shows';
 const nextShow=save.stars.findIndex(x=>!x);
 return `${deco()}${hero()}<div class="panel endbox">
 <small>${story?'第 '+num(show+1)+' 期　'+s.title:rush?'60 秒闪电直播':'错题重练'}</small>
 <h2>${title}</h2>
 ${story?stars(run.stars,78):icon(rush?'bolt':'book',74)}
 <div class="stats"><div>答对<b>${hits} / ${history.length}</b></div><div>最高连击<b>${top}</b></div><div>${rush?'最佳记录':'得分'}<b>${rush?save.best:points}</b></div></div>
 <p>${rush&&run.lastBite?'晓燕老师　'+run.lastBite+'<br>':''}${detail}</p><footer>${btn('home',icon('home'),'','首页')}${btn('book',icon('book')+'错题本')}${btn(again,story&&!win?'重试':!story&&!rush&&!save.wrong.length?'节目单':'再来一次',story&&win&&nextShow>=0?'':'primary')}${story&&win&&nextShow>=0?btn('episode:'+nextShow,'下一期 '+icon('right'),'primary'):''}</footer></div>`;
}
