'use strict';
// Index order follows the original 96 scripts. Each point accepts multiple phrasings.
const shortTags=`记者会:press conference|news conference|press briefing|media briefing;即将:about to|soon|shortly|any minute|just going to|almost|momentarily;开始:start*|begin*|open*|kick off
双方:two sides|both sides|parties|they;交换:exchang*|shar*|swap*;意见:view*|opinion*|idea*|thought*
提案:proposal|bill|motion|plan;仍然:still|ongoing|continue*;讨论:discuss*|debate*|consider*
新规:new rules|new regulations|new policy|new law;生效:effect|effective|force|apply;明年:next year|following year
记者:reporter|journalist|correspondent;提问:ask*|rais*|pos*;尖锐:tough|sharp|pointed|difficult|hard|challenging|probing
需要:need|must|have to|should;核实:check*|verif*|confirm*|validate;消息:report|news|story|information
会议:meeting|conference;推迟:postpone*|put off|reschedule*|push*|delay*;周五:friday
公众:public|people|citizen*|everyone;有权:right|entitled;知情:know|inform*|information
声明:statement|announcement|declaration;引发:spark*|trigger*|cause*|provoke*|lead*|led|stir*;争论:debate*|controversy|discussion*|argument*
双方:both|sides|parties|they;达成:reached|came|arrived|agreed|achieved;共识:consensus|agreement|agreed|common ground
委员会:committee|board|council;征求:seek*|ask*|collect*|gather*|solicit*|invit*;意见:feedback|opinion*|input|comment*
政策:policy|measure*;旨在:aim*|intend*|designed|goal|purpose;减少浪费:reduce waste|cut waste|less waste|reducing waste|minimize waste|prevent waste
社区:community|neighborhood|neighbourhood|local;食堂:canteen|cafeteria|dining hall|kitchen;新开:new|open*|recent*
地铁:subway|metro|underground|tube;更:more|easier|simpler;方便:convenient|easier|simpler|convenience
桥:bridge;缩短:cut|short*|reduc*|less|sav*;通勤:commut*|travel time
镇:town|village;建造:built|build*|construct*|opened;养老院:nursing home|care home|retirement home|senior home|home for the elderly
道路:road|street;施工:construction|repair*|work*|being built
送餐:deliver*|bring*;食物:meal*|food|lunch*|dinner*;到家:home*|doorstep*|door to door
更多:more|increas*;乡村:village*|rural|countryside;宽带:broadband|high speed internet
居民:resident*|people|locals;预约:appointment*|reserv*|book*;在线:online|internet|web
诊所:clinic|doctor*;接诊:sees|see|treat*|open|accept*|patient*;周末:weekend*
村庄:village|rural;饮用水:water;安全提升:safer|improv*|better
线路:route|line;缓解:eas*|reliev*|reduc*|cut|alleviat*;拥堵:congestion|jam*|traffic
城市:city|town;改善:improv*|upgrad*|enhanc*|better;公共服务:public service*|social service*
数据:data|file*|information;存储:stor*|sav*|kept|host*;云:cloud
照片:photo*|image|picture;人工智能:ai|artificial intelligence;生成:generat*|creat*|made|make*|produc*
模型:model|ai;有时:sometimes|occasionally|at times|can;编造:make*|made up|invent*|fabricat*|hallucinat*
先:first|before*;备份:back up|backup|copy;文件:file*|document*
软件:app*|program|software;太多:too much|excessive|a lot;内存:memory|ram
信号:signal|connection;微弱:poor|weak|bad|slow;卡住:froze*|freez*|stuck|buffer*|stop*|lag*
电池:battery;续航:last*|run*|work*|power*;全天:all day|a day|whole day|full day|entire day|24 hours
应用:app*|software|program;语音:voice|speech|dictation;输入:input|type|typing|dictation
算法:algorithm*;放大:amplif*|reinforc*|increas*|worsen*|magnif*;偏见:bias*|prejudice*
我们:we|our;保护:protect*|safeguard*|respect|secure;隐私:privacy|personal information
旧:old*|legacy|outdated;设备:device*|equipment|computer*|hardware;运行:run*|support*|work*|compatible
工程师:engineer*|developer*;修复:fix*|resolv*|repair*|solv*;故障:bug*|error*|glitch*|problem*|fault*|issue*
今晚:tonight|this evening;舞狮:lion dance|lion dancing
张贴:put up|putting up|hung|hang*|post*|paste*;春联:couplet*|chunlian
她:she;学习:learn*|stud*;剪纸:paper cutting|papercutting|paper cut*
端午:dragon boat festival|duanwu;粽子:zongzi|rice dumpling*;吃:eat*|enjoy*|have
手艺:craft*|skill*|art*;传承:pass*|hand*|inherit*;世代:generation*|centur*
博物馆:museum;公众:public|everyone|all|visitor*;免费:free*|no charge|no cost
灯笼:lantern*;照亮:lit|light*|brighten*|illuminat*;街道:street|road
书法:calligraphy;练习:practic*|practis*|stud*|learn*;从小:child*|young|little|kid
演员:actor*|performer*|cast|singer*;后台:backstage|behind the scenes;化妆:makeup|make up
游客:tourist*|visitor*|traveler*|traveller*;体验:tri*|try*|experienc*|participat*|learn*;茶艺:tea
一起:we|together;猜:guess*|solv*|figur*|answer*;灯谜:riddle*
古镇:town|village;保留:keep*|kept|preserv*|retain*|maintain*;风貌:character|appearance|charm|look|style|features
姓在前:liu xiaoyan;名连写:xiaoyan
明天:tomorrow;参加:tak*|sit*|have|doing;考试:exam*|test
否定:don't|do not|never|stop|avoid;开小差:wander*|daydream*|distract*|zone out|lose focus;课堂:class*|lesson*
形式:open book;考试:exam*|test
上交:hand in|turn in|submit*;小组:group|team;作业:project|assignment|homework|work
课程:course|class;抢手:demand|popular|sought after|competitive
老师:teacher*|professor*|instructor*;鼓励:encourag*|inspir*|urge*;独立:ourselves|independent*|on our own
图书馆:library;延长:extend*|longer|increas*|later;时间:hours|time|open
准备:prepar*|studying|ready;研究生:postgrad*|grad*|master*;考试:exam*|test*
从不:never|always;准时:late|on time|punctual*;上课:class|school|lesson*
上周:last week|past week;春季:spring;郊游:outing|trip|excursion|picnic
努力:hard|diligent*|work hard;进步:progress|improv*|better;每天:every day|daily|day by day|each day
压力:stress*|pressure|overwhelmed;最近:lately|recent*|these days|been|nowadays
不要:don't|do not|stop|never;苛刻:hard|harsh|strict|tough|critical;自己:yourself
需要:need|want|could use;独处:myself|alone|own|space|solitude|privacy
呼吸:breath*|inhal*;慢慢来:take your time|slow*|relax|easy|no rush
骄傲:proud|pride;为你:you|your
紧张:nervous|anxious|tense|uneasy;有点:little|bit|slightly|somewhat|kind of
求助:help|support|assistance;无妨:no shame|nothing|not|isn't|okay|ok|fine|normal|shouldn't
学习:learn*|trying;设定:set*|establish*|draw*;界限:boundar*|limit*|line
失败:failure|mistake|setback|fail*;不能:cannot|can't|doesn't|not|never|won't;定义:define*|determine*|who you are
没:didn't|not|poor*|bad*|couldn't;睡觉:sleep|slept;昨晚:last night
终于:finally|eventually|at last;勇气:courage|brave|dare*|nerve;开口:speak*|talk|say|voice|spoke
我们:we|everyone;值得:deserve*|worth*;善意:kind*|well|respect
感谢:thank*|appreciate*;工作:work*|effort*|done|did;今天:today
我:i|me;即将抵达:be there|arriv*|coming|on my way|be right over|get there;马上:minute|second|moment|soon|right|shortly|almost|on my way|immediately|in a bit
请求:can|could|would|will|please;帮忙:favor|favour|hand|help;我:me|i
今天:today|tonight;需要:have to|need|must|got to;加班:overtime|late|extra hours
见面:meet*|get together|reschedule|rain check;改天:another|later|other time|different|rain check|reschedule
请:please|kindly;附件:attach*|enclosed|file*
饭钱:dinner|meal|lunch|food|treat|pay*;我请:on me|my treat|i'll pay|i will pay|let me|my shout|buy you|my guest
会议:meeting|conference;提前:earlier|moved up|forward|advanced;一小时:an hour|one hour|1 hour|sixty minutes
抱歉:sorry|pardon|apolog*;没听清:catch|hear|repeat|say that again|missed
他:he|him;好相处:easy|great|nice|friendly|approachable;相处:get along|get on|work with|friendly|approachable
同意:all right|alright|ok*|sure|go ahead|fine;试试:try|give it a go|go ahead|give it a shot
跟进:follow up|look into|check|handle;下班前:before|end of|by tonight;工作:work|leave|day|office|tonight
外套:coat|jacket|overcoat;折扣:20% off|twenty percent off|20 percent off|twenty per cent off|20% discount|80% of|20 percent discount|save 20%
钱:money|cash|broke|funds;快用完:running out|low|almost|nearly|running short|broke|left
比较:shop around|compare|check|look around;购买:buy*|purchase|shopping|shop around
生活:live|living|spend*;收支:means|income|earn*|afford|budget
手机:phone*|mobile*|smartphone*;划算:value|worth|bargain|affordable|deal;价格:money|price|bargain|deal|cost
运费:shipping|delivery|postage|freight;包含:include*|cover*|free|part of;价格:price|cost|total|free
存钱:sav*|putting aside;电脑:computer|laptop|pc
物价:prices|price*;逐渐:gradual*|slow*|stead*;上涨:ris*|increas*|going up|climbing
申请:request*|want|ask*|like|apply*|get;退款:refund*|money back
销售:sales|revenue;翻倍:doubl*|twice|twofold|100%;今年:this year
开支:expens*|cost|spending|purchase;超出:over|exceed*|beyond|more;预算:budget*
网购:online shopping|shopping online|e commerce|online purchases;改变:chang*|alter*|transform*|reshape*;消费习惯:habit*|spending|behavior|behaviour|how we spend`.split('\n');
const freestyle = bank.map(q=>({...q,key:'s'+q.id,title:shows[q.show].title,tags:shortTags[q.id]}));
const assignments = [...freestyle,...examPapers];
const taskOf=key=>assignments.find(t=>t.key===key);
