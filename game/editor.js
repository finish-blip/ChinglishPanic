'use strict';
const encodeText=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shorten=(s,n=30)=>s.length>n?s.slice(0,n-1)+'…':s;
const clean=t=>t.normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9%'\u3400-\u9fff]+/gu,' ').trim();
const wordBreak=new Intl.Segmenter('en',{granularity:'word'});
const wordsOf=t=>[...wordBreak.segment(t)].filter(i=>i.isWordLike).map(i=>i.segment);
const markCache=new Map();
function checkpoints(q,t){
 if(!q.tags)return [];
 if(!markCache.has(q.key)){
  markCache.set(q.key,q.tags.split(';').map(row=>{
   const [name,items]=row.split(':');
   const forms=items.split('|');
   const variants=forms.map(s=>s.replace('*','[a-z]*')).join('|');
   return {name,clue:forms[0].replace('*',''),re:new RegExp("(?:^| )("+variants+")(?= |'|$)")};
  }));
 }
 return markCache.get(q.key).map(({name,clue,re})=>({name,clue,hit:t.match(re)?.[1]||''}));
}
// Match exact stretches of the player's writing. A local editor can recognize cues,
// but cannot certify translation quality. Never present coverage as a CET grade.
const redPen=[
 [/\b(?:the )?last day of my life\b/i,'期末大片','放下笔，先把片尾字幕撤了。考完还有下学期。','期末考试可以直接说 finals。','续集预定成功。'],
 [/\b(?:my |the )?(?:school)?bag (?:is )?(?:studies|studying|learns|attends|sits|occupies)(?: here)?\b/i,'书包保研','书包全勤，你偶尔来看看它。保研名额我到底填谁？','用 leave a bag on a chair to save a seat 能把占座说清楚。','书包的学分转回你名下了。'],
 [/\b(?:occupy|grab|rob|steal|fight for) (?:a |the )?(?:seat|chair)s?\b/i,'图书馆风云','这座位争得挺有气势。要不要把借阅证换成地契？','中性表达可以用 save a seat。提前预约用 book a seat。','座位纠纷调解成功。'],
 [/\b(?:four[- ]?grade|six[- ]?grade|four six English|four and six)\b/i,'等级迷宫','四级和六级中间那个五级，是你们寝室自己办的吧？','大学英语四、六级考试常写 CET-4 和 CET-6。','考场号对了。'],
 [/\b(?:roll inside|inside roll|inner roll|involution king|volume king)\b/i,'宿舍卷王','你这一个卷字翻完，英语老师和烘焙老师都来了。','过度竞争可以按语境用 intense competition 或 a rat race。','卷子终于摊平了。'],
 [/\b(?:early eight|morning eight class|eight early)\b/i,'早八幸存者','你七点五十九睁眼的时候，这句英语是不是也刚醒？','早八可以写 an 8 a.m. class。','这回不用踩铃了。'],
 [/\b(?:hang(?:ed)? (?:a |the )?(?:subject|course|class)|gua ke)\b/i,'挂科现场','课程被你挂哪儿了？辅导员正搬着梯子找呢。','“挂科”可以说 fail a course。','梯子还给后勤了。'],
 [/\b(?:play (?:my |the |a )?(?:mobile )?phone|play with (?:the |my )?cellphone)\b/i,'手机乐队','play 后面跟个手机，你是打算拿它弹校歌吗？','睡前看手机可写 check my phone 或 use my phone。','校歌演奏结束。'],
 [/\b(?:sleep late late|stay night|cultivate immortality|boil (?:the )?night)\b/i,'熬夜炼丹','一熄灯整栋楼都开始修仙，早八点名倒是没人会瞬移。','熬夜用 stay up late，通宵用 pull an all-nighter。','仙班散会。'],
 [/\b(?:second hand man|two hand market|two hands market|second hands|double hand)\b/i,'二手文学','毕业甩卖连手都论双出了？把毕业证给我拿稳了。','二手市场可以写 a secondhand market 或 a flea market。','手保住了。'],
 [/\b(?:small forest|little forest|little woods)\b/i,'人名绿化','小林第一天报到，工位上怎么长出一片防护林？','姓氏保留拼音，这里用 Lin 或 Xiao Lin。','小林领到工牌了。'],
 [/\b(?:telephone eats|hand machine)\b/i,'掌上机械','我就看个手机，怎么还得带扳手？','手机可以说 phone 或 smartphone。','工具箱收好了。'],
 [/\b(?:hometown words|home language words|village words|local mouth)\b/i,'乡音外卖','你老家按字发货？说慢点，我还得给每个字填籍贯。','这里的家乡话可以写 local dialect。','户口本还给老乡了。'],
 [/\b(?:old books? (?:are |is )?sick|cure (?:the )?books?|fix (?:the )?old paper|ancient book hospital)\b/i,'古籍门诊','古籍挂号了，人工智能坐诊。请问医保报不报这页纸？','修复古籍常用 restore ancient books。','古籍出院了。'],
 [/\b(?:many many people|a lot a lot of|so so so many)\b/i,'人数统计','你这几个词一个比一个忙，人口普查都没这么累。','人很多可以写 a large crowd，场地很挤可以用 packed。','统计局下班了。'],
 [/\b(?:open (?:a |the )?meeting|open (?:the )?conference)\b/i,'开会开箱','开会开得像拆快递。谁签收？','举行会议用 hold a meeting。open a meeting 也可特指宣布开会。','胶带拆完了。'],
 [/\b(?:social cow|social fear|society death|social dead)\b/i,'社交事故','你这句社交半径挺大，把生物学院都卷进来了。','按具体语境用 outgoing、socially anxious 或 embarrassed。','社交圈恢复正常。'],
 [/\b(?:money bag|money package|wallet cry|wallet is crying|eat dirt|eat soil)\b/i,'钱包告急','饭卡还剩多少你直说，别老给钱包安排哭戏。','预算吃紧可以写 be on a tight budget 或 be short of money。','饭卡到账了。'],
 [/\b(?:buy buy buy|cut (?:my |your )?hands?|double eleven|eleven eleven)\b/i,'购物节编导','购物车那点剧情，给你写出了年度连续剧的气势。','购物节可以用 shopping festival，双十一也常称 Singles’ Day。','购物车清空了。'],
 [/\b(?:AI is my (?:father|dad|mom|mother)|chatgpt (?:help|save)|dear chatgpt|ask chatgpt)\b/i,'外援申请','外援都写进答卷了，署名栏要不要给它留个位子？','点明技术具体做了什么，例如 AI helps restore damaged pages。','外援坐回观众席。'],
 [/\b(?:hot water cures?|drink more hot water|drink hot water)\b/i,'万能处方','这句话我上回在校医院也听过，你们共用一个题库吗？','关心他人也可以具体说 Take care of yourself. 或 Get some rest.','保温杯合上了。'],
 [/\b(?:on\s+(?:a\s+|the\s+)?horse(?:back)?|by horse|ride (?:a )?horse|horse (?:up|back)|ma shang)\b/i,'骑马上岸','你人还没到，马先到宿舍楼下了。宿管问它几班的。','“马上”说的是时间。快到了可以说 I’ll be there in a minute.','上回那匹马算是下班了。'],
 [/\b(?:good\s+good\s+study|day\s+day\s+up|study\s+study\s+hard)\b/i,'复读机成精','这四个词我全教过，排成队怎么开始跳广播操了？','“天天进步”可以写 make progress every day。','复读机终于没电了。'],
 [/\b(?:you can[, ]+you up|no can[, ]+no bb|no zuo no die)\b/i,'弹幕上岸','这句要是印在答题卡上，监考老师得先给你点个赞再收卷。','想说“你来试试”，可以用 Give it a try. 或 Go ahead.','弹幕收回去了。'],
 [/\b(?:people\s+(?:mountain|hill)s?[, ]+people\s+sea|person mountain)\b/i,'人文地理','我问你有多少人，你给我画了张等高线图。','“人山人海”可以说 a sea of people 或 the place was packed。','地理卷终于交对考场了。'],
 [/\b(?:eight|8)\s*folds?\b|\b80\s*(?:%|percent)\s*off\b/i,'老板连夜赶来','原价一百，你这一笔下去只收二十。老板已经骑共享单车追你了。','打八折付 80%，省 20%，写 20% off。','财务撤回了辞职信。'],
 [/\b(?:little|small|morning) swallow\b/i,'姓名被放飞','好好一个点名册，被你写成了春季观鸟指南。','人名按题意写拼音。姓在前，Liu Xiaoyan。','点名册上的同学回来了。'],
 [/\b(?:open a small difference|open small differences?|small mistake in class)\b/i,'数学跨考','谁把高数卷混进翻译题了？这点差值，要不要我再求个导？','上课走神可以写 let your mind wander 或 zone out。','高数老师回自己教室了。'],
 [/\b(?:add (?:a )?class|plus class|add work|jia ban)\b/i,'再来一节','人都毕业了，你还替老板排了节晚自习。','“加班”是 work overtime，也可以说 work late。','下班铃总算响对了。'],
 [/\b(?:big pressure|pressure (?:is|was) (?:very )?big|pressure is large|ya li shan da)\b/i,'物理系特招','你这一写，我得先问单位是帕还是千帕。','感到压力大可以写 be under a lot of stress。','压力表可以还给实验室了。'],
 [/\b(?:book law|write law)\b/i,'法外狂笔','练个毛笔字，写到第三行已经在起草民法典了。','“书法”用 calligraphy。','法学院撤回了录取通知。'],
 [/\b(?:old people garden|old age garden|old man park|old people park)\b/i,'园林规划','老人想找个能住的地方，你给安排了一张公园长椅。','提供护理的养老机构可以用 nursing home。','长椅总算换成了床。'],
 [/\b(?:dragon ship day|dragon boat day|rice corners?|rice balls?)\b/i,'节日串台','端午这张卷子一交，元宵节都探头看了一眼。','端午节常写 the Dragon Boat Festival，粽子可用 zongzi。','节日终于对上了日历。'],
 [/\b(?:iron road|high iron|fast iron)\b/i,'钢铁直男','这列车还没发车，先被你送进炼钢厂了。','高铁可用 high-speed rail 或 high-speed trains。','列车终于驶出了钢厂。'],
 [/\b(?:red wine green|green head|eat melon|eat watermelons? online|melon eating)\b/i,'吃瓜群众','别人围观热点，你的围观群众倒先补好了维生素。','“围观”可按语境写 follow the drama 或 watch from the sidelines。','瓜摊收了。'],
 [/\b(?:water army|keyboard man|keyboard warrior man)\b/i,'赛博兵法','我只让你看条评论，你把一整部网络武侠都写出来了。','雇来发帖的人可以描述为 paid commenters。','评论区终于消停了。'],
 [/\b(?:touch fish|touching fish|摸鱼|mo yu)\b/i,'带薪垂钓','上班的工位让你写出了一股海鲜市场的鲜味。','上班摸鱼可以写 slack off at work。','鱼已经放生了。'],
 [/\b(?:i very like|i very love|i very want|very very very)\b/i,'副词插队','very 这么爱往动词前头挤，食堂打饭也没见它这么积极。','修饰 like 一类动词可以用 really，比如 I really like it.','副词终于排对了队。'],
 [/\b(?:can able to|more better|more easier|more cheaper|very better|must to|should to|can to|will to|didn't went|didn't slept)\b/i,'语法超载','这个位置明明只有一张椅子，你硬是塞了两个人。','检查重复比较级、情态动词后的动词原形，以及 did 后的动词形式。','多占的那张座位腾出来了。'],
 [/\b(?:no have|have no money money|i am agree|i am go|he go to|she go to|i am very pressure|many money|many informations|informations|advices)\b/i,'搭配事故','我拿红笔轻轻碰了这儿一下，整句就开始掉零件。','先确认主语和动词的搭配。money、information、advice 通常不可数。','零件装回去了。'],
 [/\b(?:computer brain|machine brain|electric brain|artificial stupid|artificial wisdom)\b/i,'科技民俗','听着像科幻片里的祖传秘方，工程师看完想改行。','“人工智能”用 artificial intelligence，计算机用 computer。','工程师又回来上班了。'],
 [/\b(?:you have suffered|hard bitter|eat bitter|eat hardship|eat vinegar|eat money)\b/i,'万物皆可吃','你这张卷子我得拿筷子批。','表达感谢可以说 Thanks for your hard work. “吃苦”可说 endure hardship。','筷子我放下了。'],
 [/\b(?:long time no see|add oil|give you some color|lose face on the floor|how are you i am fine)\b/i,'课本彩蛋','这句一出来，教室后排的磁带机自动开始倒带。','有些直译已经成为惯用表达，仍要看它和题目是否搭得上。','磁带换面了。'],
 [/\b(?:wo ai|zhong guo|xue sheng|da xue|da xue sheng|bu zhi dao|ying yu|ni hao|xiao ming|gao tie|mei you|yi si|ce shi|wo bu hui|pin yin)\b/i,'拼音接管','声母韵母都到齐了，隔壁普通话考场正在到处找你。','专名可以保留拼音，动作和关系尽量用英文表达。','输入法切回来了。'],
 [/\b(?:whatever|idk|i don['’]?t know|i have no idea|i give up|help me|sorry teacher|please give me|pass me please|just kill me)\b/i,'考场求生','求情信写得倒是挺流畅，要不把这份语言天赋挪两行给题目？','先找一个你认识的名词，再给它配上一个动作。','求情信我先压在卷子底下。'],
 [/\b(?:as we all know|with the (?:rapid )?development of|it is universally acknowledged that|nowadays with)\b/i,'祖传开场白','这一句我闭着眼都能默写，下一句总该轮到你发挥了吧？','核对原文有没有这一层背景。开头可以直接写核心人物或事物。','模板退场了。']
];
function pickLine(lines,n){return lines[n%lines.length]}
const sentenceBreak=new Intl.Segmenter('en',{granularity:'sentence'});
function paragraphNotes(q,answer){
 const seen=new Set();
 return [...sentenceBreak.segment(answer)].filter(s=>s.segment.trim()).map(({segment},i)=>{
  const part=segment.trim(),total=wordsOf(part).length;
  const cues=checkpoints(q,clean(part)).filter(c=>c.hit&&!seen.has(c.name));
  cues.forEach(c=>seen.add(c.name));
  const slip=redPen.find(([re])=>re.test(part));
  let note;
  if(slip)note=slip[3];
  else if(/(?:^|\s)i(?:\s|$)/.test(part))note='小写的 i 站起来，第一人称要大写。';
  else if(/^[a-z]/.test(part))note='句首字母还在睡觉，检查一下大小写。';
  else if(total>35)note='这一口气读了 '+total+' 个词。找找并列或转折的地方，看看能不能拆句。';
  else if(!/[.!?。！？][”’"']?$/.test(part))note='句末标点也得交卷，别留它在考场里。';
  else if(cues.length)note='读到了“'+cues.map(c=>c.name).join('、')+'”。'+pickLine(['再看一下谁做了什么。','把时态和原文的时间对一对。','留意它和前后句的关系。','语序可以换，因果别掉个头。'],i);
  else if(/\b(but|however|although|yet)\b/i.test(part))note='这里有转折，留意两边的意思是否形成对照。';
  else if(/\b(because|as a result|therefore|since)\b/i.test(part))note='这里有因果连接，核对原文是否也有因果。';
  else note=pickLine(['核对这一句有没有加进题干外的细节。','这句的主语能追溯到原文哪个人或事物？','再读一次，把时间和地点对一对。'],i);
  return `<div class="marginLine"><b>${i+1}</b><span>${encodeText(part)}<em>${note}</em></span></div>`;
 }).join('');
}
function bestCue(hits,seed){
 const best=Math.max(...hits.map(c=>c.hit.length));
 return pickLine(hits.filter(c=>c.hit.length>=Math.max(1,best-2)),seed);
}
function assess(q,raw,serial=0,previous=null){
 const text=raw.trim(),t=clean(text),words=wordsOf(t),latin=words.filter(w=>/[a-z]/.test(w));
 const exact=t===clean(q.en);
 const checks=checkpoints(q,t),hits=checks.filter(a=>a.hit),misses=checks.filter(a=>!a.hit);
 const mistakes=redPen.map(([test,tag,line,tip,after])=>{
  const m=text.match(test);return m?{phrase:m[0],tag,line,tip,after}:null;
 }).filter(Boolean);
 const seed=serial+[...text].reduce((a,c)=>(a*31+c.codePointAt(0))%10007,0);
 const isNeg=s=>/\b(?:no|never|cannot|not|without|hardly|\w+n't)\b/.test(s);
 const crossed=!q.level&&!exact&&(
  (q.other&&t===clean(q.other))||(q.bad&&t===clean(q.bad))||
  /\b(?:not|never|cannot|\w+n't)\b/.test(t)&&!isNeg(clean(q.en))&&![43,61,62,66,68,70,71].includes(q.id)||
  q.id===84&&/\b(?:eighty|80)\s*(?:percent|per cent|%) off/.test(t)||
  q.id===48&&t!=='liu xiaoyan'
 );
 const repeated=text.match(/\b([a-z]+)(?:[,\s]+\1\b)+/i);
 const mixed=text.match(/[\u3400-\u9fff]+/u);
 const keyboard=/^(?:qwerty|asdf|zxcv|abcde)|([a-z])\1{4}|^[^aeiouy\s]{6,}$/i.test(t);
 const thin=!latin.length||keyboard||new Set(latin).size===1&&q.id!==48;
 const context=checks.length>0&&hits.length===checks.length&&!crossed&&!thin;
 const picked=mistakes[0],rank=serial%4;
 const chunk=latin.filter(w=>w.length>=4&&!['this','that','they','have','with','from','there','will','about','some'].includes(w));
 const standout=chunk.sort((a,b)=>b.length-a.length)[0]||latin[0]||text;
 let phrase,tag,body,suggestion='',after='';
 if(picked&&!exact){
  ({phrase,tag,line:body,tip:suggestion,after}=picked);
  if(rank===1)body='同学，先别急着交卷。'+body;
  if(rank===2)body='我把眼镜擦了两遍。'+body;
  if(rank===3)body='后排别笑，我念原句。'+body;
 }else if(thin){
  phrase=shorten(text,18);tag='惜字如金';
  body=pickLine(['你把整句浓缩成一粒胶囊，我还得找杯水才能读。','这点墨水，够我在卷角签个姓。名呢？','你这句是按字收费的吗？账单拿来，老师给你报销。','键盘辛苦了，意思还在上铺睡觉。'],rank);
 }else if(mixed||repeated){
  phrase=(mixed||repeated)[0];tag=mixed?'双语接力':'人形复读机';
  body=mixed?'这里刚过海关，一脚又踩回了中文系。你这句还挺恋家。':'你这儿的单词在开同学会？来一次就够点名了。';
  suggestion=mixed?'保留专名时，可以加一句简短的英文说明。':'重读一下重复的词，看看是不是手快多敲了一次。';
 }else if(crossed){
  phrase=shorten(text,34);tag='剧情反转';
  body='单词看着挺眼熟，合在一起怎么把原文的剧情改了？';
  suggestion=q.note;
 }else if(context||exact){
  phrase=hits.length?bestCue(hits,seed).hit:standout;
  tag=exact?'撞脸参考译文':'红笔失业';
  body=pickLine(['连这个点都照顾到了。我红笔帽刚拔下来，又给你摁回去了。','这几个词很有分寸。上回谁说自己只会写 Dear Li Hua 的？','我已经把“注意审题”写了一半，愣是给你擦了。','讲台给你。我去最后一排借支笔，顺便听听你怎么想的。'],rank);
 }else if(q.key==='custom'){
  phrase=standout;tag='全寝首创';
  body=pickLine(['这词谁教你的？先别供出来，我怕一查整寝都得来上课。','你们宿舍门牌号报一下。下次出卷，阅读理解就用你这段。','这词我先抄黑板上，明早八点请你来答辩。','这句你敢念完，我就敢把它当听力最后一题。'],rank);
 }else if(!hits.length){
  phrase=standout;tag='跨专业选手';
  body=pickLine(['这词在你的卷子里气场两米八，题目里的主角却没分到台词。','你这一个词单独拎出来挺有故事。跟原文的关系，咱再攀一攀？','这词来试镜可以，别把原文挤出镜头。','我沿着这个词找了半天，题干在反方向招手。'],rank);
 }else{
  phrase=bestCue(hits,seed).hit;tag='还有下半场';
  body=pickLine(['这块我认出来了。剩下那位同学，是没搭上你这趟校车吗？','开头点到名了，后排有个意思还藏在书包里。','这个词能上桌。旁边那把空椅子，你打算留给谁？','这个点保住了。别急着收笔，我这儿还空着一格。'],rank);
 }
 if(!exact&&q.level&&latin.length<20)body+=' 这还是个开头吧？';
 if(!suggestion)suggestion=misses.length?'再核对“'+misses[0].name+'”。参考表达里有 '+misses[0].clue+'。':q.note||'对照参考译文，留心动作的先后顺序和句子之间的关系。';
 if(q.id===73&&/\bon my way\b/i.test(text)&&!picked){
  phrase=text.match(/\bon my way\b/i)[0];
  suggestion='on my way 表示已经在路上。想强调很快到，还可以加 I’ll be there soon.';
 }
 if(picked?.tag==='老板连夜赶来'&&/fold/i.test(phrase)){
  body='外套八道褶，柜台改卖百褶裙了。';suggestion='折扣看省下的比例，打八折用 20% off。';
 }
 phrase=text.toLowerCase().includes(phrase.toLowerCase())?text.slice(text.toLowerCase().indexOf(phrase.toLowerCase()),text.toLowerCase().indexOf(phrase.toLowerCase())+phrase.length):text.slice(0,24);
 const clip=shorten(phrase,34);
 const n=checks.length;
 const sparks=(!exact&&picked?46:0)+Math.min(24,Math.max(0,mistakes.length-1)*12)+(mixed?14:0)+(repeated?16:0);
 const heat=Math.min(100,thin&&!picked?4:Math.round(8+sparks+Math.min(20,new Set(latin).size*2)+(crossed?14:0)+(!exact&&!hits.length&&!thin?9:0)));
 const delta=previous?hits.length-previous.count:0;
 const reply=previous?.after&&!text.toLowerCase().includes(previous.phrase.toLowerCase())?previous.after:'';
 if(mistakes.length>=2)body='“'+shorten(mistakes[1].phrase,16)+'”也来了？这两个能写进同一句，你们寝室的英语是合租的吗？';
 return {key:q.key,text,clip,phrase,after,tag,heat,notes:mistakes.slice(0,5),count:hits.length,n,checks,delta,retake:!!previous,
         roast:'“'+clip+'”？'+reply+body,suggestion,polarity:crossed};
}

// Quick reactions stay short so that rapid play remains uninterrupted.
function quip(q,said,ok,skip=false){
 const n=q.id+save.hits+save.wrong.length;
 const phrase=shorten(said||q.en,23);
 if(skip)return pickLine(['又递小纸条？这次我签字，下回你自己来。','红笔今天兼职救生圈。你可欠我一句英文。','你倒是会分工，难词归我，分数归你？'],n);
 if(ok)return pickLine(['“'+phrase+'”过了！今天谁把词典背进来了？','“'+phrase+'”稳了。红笔白带了。','“'+phrase+'”可以。讲台给你，我坐后排。','“'+phrase+'”拿捏了，我连挑刺都要加班。'],n);
 return pickLine(['“'+phrase+'”？台本要报警了。','“'+phrase+'”？你把这句送错考场了。','“'+phrase+'”？字母都在，意思请了假。','“'+phrase+'”？你这句得挂个失物招领。'],n);
}
