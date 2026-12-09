"use strict";
/* ================= 考试引擎 ================= */
function buildQuestions(exam){
var lvl = EXAMS.indexOf(exam); /* 0..4 */
var targetD = [1,2,2,3,3][lvl];
var focus=exam.focusSub;
if(!S.usedQ) S.usedQ=[]; if(!S.usedDuizi) S.usedDuizi=[]; if(!S.usedCelun) S.usedCelun=[];
function availIdx(arr, used){ var r=[]; for(var i=0;i<arr.length;i++) if(used.indexOf(i)<0) r.push(i); return r; }
function pickQ(sub, td){
var idxs=availIdx(QUESTIONS, S.usedQ).filter(function(i){ return QUESTIONS[i].sub===sub;});
if(!idxs.length){ S.usedQ=S.usedQ.filter(function(u){ return QUESTIONS[u].sub!==sub;}); idxs=availIdx(QUESTIONS, S.usedQ).filter(function(i){ return QUESTIONS[i].sub===sub;}); }
idxs.sort(function(a,b){ return Math.abs(QUESTIONS[a].d-td)-Math.abs(QUESTIONS[b].d-td) || Math.random()-0.5;});
var qi=idxs[0]; S.usedQ.push(qi); return QUESTIONS[qi];
}
function withShuffled(q){
var idx=q.opts.map(function(_,i){ return i;});
idx=shuffle(idx);
/* 注意：不出 src 讲义——考场不显示正确答案与讲义 */
return { sub:q.sub, d:q.d, q:q.q,
opts: idx.map(function(i){ return q.opts[i];}),
ans: idx.indexOf(q.ans), focus: q.sub===focus};
}
var qs=[];
/* 每场 5 道选择题：重点科 2 道，其余三科各 1 道。七场共需 35 道，题库 72 道足够全程不重复 */
var qa=pickQ(focus, targetD); if(qa) qs.push(withShuffled(qa));
var qb=pickQ(focus, Math.min(3,targetD+1)); if(qb) qs.push(withShuffled(qb));
var others=shuffle(SUBJECTS.filter(function(x){ return x!==focus;}));
for(var oi=0; oi<others.length; oi++){ var qo=pickQ(others[oi], targetD); if(qo) qs.push(withShuffled(qo)); }
qs=shuffle(qs);
/* 对子 2 联：全程不重复 */
var dzIdx=availIdx(DUIZI, S.usedDuizi);
if(dzIdx.length<2){ S.usedDuizi=[]; dzIdx=availIdx(DUIZI, S.usedDuizi); }
dzIdx=shuffle(dzIdx).slice(0,2);
dzIdx.forEach(function(i){ S.usedDuizi.push(i); });
var dz=dzIdx.map(function(i){ var d=DUIZI[i];
var kinds=[{k:"good",t:d.good},{k:"neat",t:d.neat},{k:"bad",t:d.bad}];
return { duizi:true, up:d.up, opts:shuffle(kinds)};
});
/* 策论 1 题：全程不重复 */
var ceIdx=availIdx(CELUN, S.usedCelun);
if(!ceIdx.length){ S.usedCelun=[]; ceIdx=availIdx(CELUN, S.usedCelun); }
var ci=pick(ceIdx); S.usedCelun.push(ci);
return { mcq:qs, duizi:dz, celun:CELUN[ci]};
}
function startExam(exam){
S._examBackup={examsTaken:S.examsTaken,usedQ:S.usedQ.slice(),usedDuizi:S.usedDuizi.slice(),usedCelun:S.usedCelun.slice()};
S._travelMod=0;
EXAM={ exam:JSON.parse(JSON.stringify(exam)), hint:S.tempHint[exam.id]?S.tempHint[exam.id].slice():null, step: exam.travel? "travel":"paper",
travelEv: pick(TRAVEL), data: buildQuestions(exam),
qi:0, memUses: (S.talent==="wengu"?3:2), elim:{}, answered:false,
mcqEarn:0, mcqMax:0, dzEarn:0, essayPts:null, essayNote:"", presentMod:null, presentDone:false,
detail:[], dyAtEntry:diyuan()};
EXAM.travelIndex=TRAVEL.indexOf(EXAM.travelEv);
S.phase="exam"; S.examsTaken++;
save(); render();
}
function renderExam(app){
var e=EXAM.exam;
var scene=EXAM.step==="travel"?(EXAM.travelEv&&/夜|雨/.test(EXAM.travelEv.title)?'post-station':'journey'):EXAM.step==="result"?'herald':/^(xiang|hui)$/.test(e.id)?'cell-night':'exam-'+e.id;
var sceneAlt=EXAM.step==="travel"?'书生挑担行走在山间赶考路上':EXAM.step==="result"?'报录人敲锣，街头红榜揭晓':e.name+'考场水墨风景';
var seals='<div class="exam-seals" aria-label="五试进度">'+EXAMS.map(function(x,i){return artImage('seal-'+x.id,x.name+(S.rank>i?'已通过':'未通过')).replace('scene-art','scene-art'+(S.rank>i?' passed':''));}).join('')+'</div>';
var head=seals+'<h2 class="center">'+e.name+'</h2>'+artImage(scene,sceneAlt)+'<div class="examhead"><div class="et">'+e.name+'</div>'
+'<p class="small">重点科目：<b style="color:var(--red)">'+e.focusSub+'</b>（分量加倍） · 主考性情：'
+(EXAM.hint? '风声在「'+EXAM.hint[0]+'」「'+EXAM.hint[1]+'」之间': '未明')+' · 底蕴 '+EXAM.dyAtEntry+' / 40（进场时锁定）'
+(S.injured? ' · <b style="color:var(--red)">带伤赴考</b>':"")+'</p></div>';
if(EXAM.step==="travel"){ renderTravel(app,head); resumeTravel(); return; }
if(EXAM.step==="paper") return renderPaper(app, head);
if(EXAM.step==="present") return renderPresent(app, head);
if(EXAM.step==="essay") return renderEssay(app, head);
if(EXAM.step==="result") return renderExamResult(app, head);
}
function renderTravel(app, head){
var ev=EXAM.travelEv;
app.innerHTML=head+'<div class="card"><h2>赶考 · '+ev.title+'</h2><p>'+ev.text+'</p><div class="choices">'
+ ev.choices.map(function(c,i){
var dis=c.need && S.yinliang<c.need.yinliang;
return '<button class="choice" data-tv="'+i+'" '+(dis?"disabled":"")+'><span class="ct">'+c.t+(dis?'<span class="tag red">银两不足</span>':"")+'</span><span class="cd">'+c.d+'</span></button>';
}).join("")
+'</div><div id="tvResult"></div></div>';
var nodes=app.querySelectorAll("[data-tv]");
for(var i=0;i<nodes.length;i++){ (function(el){ el.onclick=function(){
if(EXAM.travelDone) return;
var c=ev.choices[+el.getAttribute("data-tv")];
var msg=c.fx(); EXAM.travelDone=true; EXAM.travelMsg=msg;
logLine('<span class="yr">'+S.age+' 岁</span> '+msg);
save(); renderTop();
$("tvResult").innerHTML='<div class="explain"><b>结果</b>　'+msg+'</div><div class="btnrow"><button class="btn primary block" id="btnToPaper">进考场，领卷</button></div>';
var all=app.querySelectorAll("[data-tv]"); for(var j=0;j<all.length;j++) all[j].disabled=true;
el.classList.add("picked");
$("btnToPaper").onclick=function(){ EXAM.step="paper"; save(); render();};
};})(nodes[i]);}
}
function resumeTravel(){
if(!EXAM.travelDone) return;
document.querySelectorAll("[data-tv]").forEach(function(b){ b.disabled=true; });
$("tvResult").innerHTML='<div class="explain">'+esc(EXAM.travelMsg)+'</div><button class="btn primary block" id="btnToPaper">进考场，领卷</button>';
$("btnToPaper").onclick=function(){EXAM.step="paper";save();render();};
}
function currentPaperItem(){
var items=EXAM.data.mcq.map(function(q){ return {type:"mcq", q:q};})
.concat(EXAM.data.duizi.map(function(d){ return {type:"duizi", q:d};}));
return items[EXAM.qi]||null;
}
function renderPaper(app, head){
var item=currentPaperItem();
if(!item){ EXAM.step="present"; render(); return;}
var total=EXAM.data.mcq.length+EXAM.data.duizi.length;
var prog='<p class="small">笔试 · 第 '+(EXAM.qi+1)+' / '+total+' 题 · 翻检记忆剩余 '+EXAM.memUses+' 次</p>';
if(item.type==="mcq"){
var q=item.q;
var dName=["","易","中","难"][q.d];
var canMem = S.prof[SUBKEY[q.sub]]>=55 && EXAM.memUses>0 &&EXAM.elim[EXAM.qi]===undefined &&!EXAM.answered;
app.innerHTML=head+'<div class="qcard">'+prog
+'<div class="qmeta"><span class="tag gold">'+q.sub+'</span><span class="tag">难度 · '+dName+'</span>'
+(q.focus? '<span class="tag red">重点科目 · 分量加倍</span>':"")+'</div>'
+'<div class="qtext">'+q.q.replace("____",'<span class="blank">＿＿＿＿</span>')+'</div>'
+'<div class="choices">'
+ q.opts.map(function(o,i){
var elimd = EXAM.elim[EXAM.qi]===i;
return '<button class="choice'+(elimd?" eliminated":"")+'" data-opt="'+i+'" '+(EXAM.answered?"disabled":"")+'><span class="ct">'+["甲","乙","丙","丁"][i]+'．'+o+'</span></button>';
}).join("")
+'</div><div id="qResult"></div>'
+ (canMem? '<div class="btnrow"><button class="btn" id="btnMem">翻检记忆（'+q.sub+'功底 '+Math.round(S.prof[SUBKEY[q.sub]])+' ≥ 55，划掉一个错项）</button></div>':"")
+'</div>';
bindMcq(app, q);
} else {
var d=item.q;
app.innerHTML=head+'<div class="qcard">'+prog
+'<div class="qmeta"><span class="tag gold">对对子</span><span class="tag">诗赋</span><span class="tag red">绝妙达标 3 分 · 工整 2 分</span></div>'
+'<div class="qtext">上联：'+d.up+'</div>'
+'<p class="dim">选下联。「绝妙」在文采 + 诗赋 × 0.6 ≥ 42 时得 3 分，不足时得 1 分；「工整」得 2 分；败笔 0 分。</p>'
+'<div class="choices">'
+ d.opts.map(function(o,i){
return '<button class="choice" data-dz="'+i+'" '+(EXAM.answered?"disabled":"")+'><span class="ct">'+o.t+'</span></button>';
}).join("")
+'</div><div id="qResult"></div></div>';
bindDuizi(app, d);
}
if(EXAM.answered){ $("qResult").innerHTML='<div class="verdict">已作答 · 封卷</div>'+nextQuestionBtn(); bindNext(); }
}
function nextQuestionBtn(){
return '<div class="btnrow"><button class="btn primary block" id="btnNextQ">下一题</button></div>';
}
function bindNext(){
var b=$("btnNextQ"); if(b) b.onclick=function(){ EXAM.qi++; EXAM.answered=false; save(); render();};
}
function bindMcq(app, q){
var mem=$("btnMem");
if(mem) mem.onclick=function(){
if(!EXAM || EXAM.step!=="paper" || EXAM.answered || EXAM.memUses<=0 || EXAM.elim[EXAM.qi]!==undefined || S.prof[SUBKEY[q.sub]]<55) return;
var wrong=[]; q.opts.forEach(function(_,i){ if(i!==q.ans) wrong.push(i);});
EXAM.elim[EXAM.qi]=pick(wrong); EXAM.memUses--; save(); render();
toast("翻检记忆：划掉了一个错项");
};
var nodes=app.querySelectorAll("[data-opt]");
for(var i=0;i<nodes.length;i++){ (function(el){ el.onclick=function(){
if(EXAM.answered) return; EXAM.answered=true;
if(mem) mem.disabled=true;
var idx=+el.getAttribute("data-opt");
var base=[0,8,12,16][q.d];
var max=base*(q.focus?2:1);
var earn=0;
if(idx===q.ans){ earn=max;}
EXAM.mcqEarn+=earn; EXAM.mcqMax+=max;
EXAM.detail.push({ t:q.sub+"·默写", earn:earn, max:max});
if(!S.answerStats) S.answerStats={};
var stat=S.answerStats[q.sub]||(S.answerStats[q.sub]={right:0,total:0});
stat.total++; if(idx===q.ans) stat.right++;
save();
var all=app.querySelectorAll("[data-opt]");
for(var j=0;j<all.length;j++){ all[j].disabled=true; }
el.classList.add("picked");
$("qResult").innerHTML='<div class="verdict">已作答 · 封卷</div><p class="dim">考场规矩：交卷前不判对错、不示答案、不给讲义。这一题究竟如何，放榜时一并核算——靠当场对答案、回头背题过关的路，已经堵死了。</p>'+nextQuestionBtn();
bindNext();
};})(nodes[i]);}
}
function bindDuizi(app, d){
var nodes=app.querySelectorAll("[data-dz]");
for(var i=0;i<nodes.length;i++){ (function(el){ el.onclick=function(){
if(EXAM.answered) return; EXAM.answered=true;
var o=d.opts[+el.getAttribute("data-dz")];
var pts=0, note="";
if(o.k==="good"){
var power=S.wencai + S.prof.shifu*0.6;
if(power>=42){ pts=3; note="绝妙！文采与诗赋功底都跟得上，这联出得起。";}
else { pts=1; note="心向绝妙，功力未逮——对仗虽巧，气韵差了一截，得 1 分。下回先练诗赋。";}
} else if(o.k==="neat"){ pts=2; note="工整稳妥，2 分落袋。";}
else { pts=0; note="败笔。意境与上联全不相属，0 分。";}
EXAM.dzEarn+=pts;
EXAM.detail.push({ t:"对对子", earn:pts, max:3}); save();
var all=app.querySelectorAll("[data-dz]"); for(var j=0;j<all.length;j++) all[j].disabled=true;
el.classList.add("picked");
$("qResult").innerHTML='<div class="verdict">已作答 · 封卷</div><p class="dim">对得妙不妙，考官心里有数，放榜时一并核算。考场之上，不当场分晓，也不出讲义。</p>'+nextQuestionBtn();
bindNext();
};})(nodes[i]);}
}
function presentConfig(exam,injured){
var i=EXAMS.findIndex(function(e){return e.id===exam.id;});if(i<0)i=0;
return {period:[1350,1200,1050,950,850][i]*(injured?0.7:1),gold:injured?Math.max(3,[9,8,7,6,5][i]-4):[9,8,7,6,5][i],ok:injured?Math.max(10,[22,20,19,17,16][i]-6):[22,20,19,17,16][i]};
}
function renderPresent(app, head){
var injured=S.injured;
var config=presentConfig(EXAM.exam,injured);
var goldW = config.gold; /* 金区半宽 % */
var okW = config.ok; /* 良区半宽 % */
var c=50;
var talentNote=S.talent==="tiebi"?"（铁笔银钩另 +3，揭榜合计 "+((EXAM.presentMod||0)+3)+"）":(S.talent==="linwei"&&EXAM.presentMod<0?"（临危不乱：负分减半已计入）":"");
app.innerHTML=head+'<div class="qcard"><p class="small">呈卷 · 临场</p>'
+'<h2 style="margin:4px 0">呈卷定时</h2>'
+'<p style="line-height:1.85">卷子写完，还要呈到主考案前。手稳心定，正中金区 +6 分，良区 +3 分；偏离良区会扣 3 分，落在两端扣 6 分。'
+(injured? '<b style="color:var(--red)">你带伤在身，手微微发抖，金区更窄，指针也更快。</b>':"")+(S.talent==="tiebi"?"铁笔银钩另加 3 分，揭榜时一并计入。":(S.talent==="linwei"?"临危不乱会将呈卷负分减半。":""))+'</p>'
+'<div class="timing"><div class="track">'
+'<div class="zone-bad" style="left:0;width:'+(c-okW-14)+'%"></div>'
+'<div class="zone-bad" style="left:'+(c+okW+14)+'%;width:'+(100-(c+okW+14))+'%"></div>'
+'<div class="zone-ok" style="left:'+(c-okW)+'%;width:'+(okW*2)+'%"></div>'
+'<div class="zone-gold" style="left:'+(c-goldW)+'%;width:'+(goldW*2)+'%"></div>'
+'<div class="needle" id="needle" style="left:0%"></div>'
+'</div><div class="tlabels"><span>失手</span><span>仓促</span><span>稳妥</span><span>正中</span><span>稳妥</span><span>仓促</span><span>失手</span></div></div>'
+'<div id="presentResult">'
+(EXAM.presentDone
? '<div class="verdict '+(EXAM.presentMod>=3?"ok":(EXAM.presentMod<0?"no":""))+'">临场修正 '+(EXAM.presentMod>=0?"+":"")+EXAM.presentMod+talentNote+'</div><div class="btnrow"><button class="btn primary block" id="btnToEssay">呈卷已毕 · 写策论</button></div>'
: '<div class="btnrow"><button class="btn primary block" id="btnStop">呈 卷</button></div>')
+'</div></div>';
var be=$("btnToEssay"); if(be) be.onclick=function(){ EXAM.step="essay"; save(); render();};
if(!EXAM.presentDone){
var period = config.period; /* 半程毫秒 */
EXAM._t0=performance.now(); EXAM._pos=0;
var needle=$("needle");
function frame(now){
if(!EXAM || EXAM.step!=="present" || EXAM.presentDone) return;
var t=((now-EXAM._t0)%(period*2))/(period*2);
var pos = t<0.5? t*2: 2-t*2;
EXAM._pos=pos;
if(needle) needle.style.left=(pos*100)+"%";
requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
$("btnStop").onclick=function(){
EXAM.presentDone=true;
var p=EXAM._pos*100, dist=Math.abs(p-50);
var mod;
if(dist<=goldW) mod=6; else if(dist<=okW) mod=3; else if(dist<=okW+14) mod=-3; else mod=-6;
if(S.talent==="linwei" && mod<0) mod=Math.ceil(mod/2);
EXAM.presentMod=mod;
save(); render();
};
}
}
function essayPoints(style,temp,need){
if(style==="华丽") return S.wencai>=(need||55)?clamp(Math.round(S.wencai/100*9)+2,0,15):Math.max(0,Math.round(S.wencai/100*9)-3);
return clamp(Math.round(S.prof.shiwu/100*11)+(style===temp?4+(S.talent==="lingxi"?2:0):-1),0,15);
}
function renderEssay(app, head){
var ce=EXAM.data.celun, e=EXAM.exam;
var hint=EXAM.hint;
app.innerHTML=head+'<div class="qcard"><p class="small">策论 · 一题定乾坤（满分 15 · 以时务功底为主）</p>'
+'<div class="qtext" style="font-size:16.5px">'+ce.topic+'</div>'
+'<p class="dim">主考性情：'+(hint? '风声只在「<b>'+hint[0]+'</b>」与「<b>'+hint[1]+'</b>」之间，作不得准。': '<b>未明</b>，无处可买。')+'策论满分 15：先看时务功底（0–11 分），投对性情再 +4 分，投错 −1 分。华丽险策只看文采，文采 &lt; 55 强写要吃亏。</p>'
+'<div class="choices">'
+ shuffle(ce.opts).map(function(o,i){
return '<button class="choice" data-ce="'+i+'" data-style="'+o.style+'" data-need="'+(o.needWencai||0)+'"><span class="ct">'+o.t+'</span><span class="cd">'+o.d+'</span></button>';
}).join("")
+'</div><div id="ceResult"></div></div>';
/* 注意：shuffle 后需保留映射——改用 EXAM 存储 */
var nodes=app.querySelectorAll("[data-ce]");
/* 重新按 DOM 顺序读取选项数据 */
var domOpts=[];
for(var i=0;i<nodes.length;i++){
domOpts.push({ style:nodes[i].getAttribute("data-style"), need:+nodes[i].getAttribute("data-need")});
}
EXAM._ceDom=domOpts;
for(var j=0;j<nodes.length;j++){ (function(el, idx){ el.onclick=function(){
if(EXAM.essayPts!==null) return;
var o=EXAM._ceDom[idx], temp=e.temp, pts, note;
pts=essayPoints(o.style,temp,o.need);
note="策论已封卷，时务功底与行文路数得分放榜核算。";

EXAM.essayPts=pts; EXAM.essayNote=note; save();
var all=app.querySelectorAll("[data-ce]"); for(var k=0;k<all.length;k++) all[k].disabled=true;
el.classList.add("picked");
$("ceResult").innerHTML='<div class="verdict">策论已封卷</div><p style="line-height:1.85">'+note+'</p>'
+'<div class="btnrow"><button class="btn primary block" id="btnResult">揭 榜</button></div>';
$("btnResult").onclick=function(){ finishExam();};
};})(nodes[j], j);}
if(EXAM.essayPts!==null){
nodes.forEach(function(b){b.disabled=true;});
$("ceResult").innerHTML='<div class="verdict">策论已封卷</div><button class="btn primary block" id="btnResult">揭 榜</button>';
$("btnResult").onclick=function(){finishExam();};
}
}
function finishExam(){
if(EXAM.step==="result") return;
var e=EXAM.exam;
var mcqPart = EXAM.mcqMax>0? (EXAM.mcqEarn/EXAM.mcqMax)*25: 0;
var dzPart = (EXAM.dzEarn/6)*10;
var essay = EXAM.essayPts||0;
var dy = EXAM.dyAtEntry; /* 0-40，四科功底占八成，是总分大头 */
var score = Math.round(mcqPart + dzPart + essay + dy); /* 满分 90，另加呈卷临场等修正 */
var present = EXAM.presentMod||0;
if(S.talent==="tiebi") present+=3;
var injPen = S.injured? (S.talent==="linwei"? -4: -8): 0;
var travel = S._travelMod||0;
var total = clamp(score + present + injPen + travel, 0, 100);
EXAM.finalScore=total;
EXAM.profAtFinish=JSON.parse(JSON.stringify(S.prof));
EXAM.breakdown={ mcq:Math.round(mcqPart*10)/10, dz:Math.round(dzPart*10)/10, essay:essay, dy:dy, present:present, injPen:injPen, travel:travel};
S.bestScore=Math.max(S.bestScore, total);
EXAM.step="result";
/* 结算 */
if(e.id==="dian"){
var rankName = total>=85? "状元": total>=78? "榜眼": total>=70? "探花": total>=52? "二甲进士": "三甲同进士";
EXAM.passed=true; EXAM.rankName=rankName;
S.rank=5; S.failStreak=0; S.dianRank=rankName;
logLine('<span class="yr">'+S.age+' 岁</span> 殿试得 '+total+' 分，钦点！');
} else if(total>=e.pass){
EXAM.passed=true;
S.rank=e.gainRank; S.failStreak=0;
EXAM.reward=grantExamReward(e.id);
logLine('<span class="yr">'+S.age+' 岁</span> '+e.name+'得 '+total+' 分（线 '+e.pass+'），高中！得功名「'+e.title+'」。');
} else {
EXAM.passed=false;
S.failStreak++; S.totalFails++;
S.cooldown[e.id]=e.cycle;
var dmg=ri(5,6);
S.xinjing=clamp(S.xinjing-dmg,0,100);
EXAM.failDmg=dmg;
logLine('<span class="yr">'+S.age+' 岁</span> '+e.name+'得 '+total+' 分（线 '+e.pass+'），落榜。连落 '+S.failStreak+' 榜，心境 -'+dmg+'。');
}
save(); render();
}
function paperDetailsHtml(){
return '<details class="paper-details"><summary>逐题得分明细</summary><p class="small">默写按难度与重点科目加权，原始得分 ÷ 总权重 × 25；对子原始分 ÷ 6 × 10。</p>'+EXAM.detail.map(function(d,i){return '<p>第 '+(i+1)+' 题 · '+esc(d.t)+'：'+d.earn+' / '+d.max+'</p>';}).join("")+'</details>';
}
function examStudyAdvice(){
var prof=EXAM.profAtFinish||S.prof, weak=SUBJECTS[0], losses={}, known=0;
SUBJECTS.forEach(function(n){losses[n]=0;if(prof[SUBKEY[n]]<prof[SUBKEY[weak]])weak=n;});
(EXAM.detail||[]).forEach(function(d){
var sub=SUBJECTS.find(function(n){return d.t===n+"·默写";});
if(!sub||!Number.isFinite(d.max)||!Number.isFinite(d.earn)||d.max<=0)return;
known+=d.max;losses[sub]+=Math.max(0,d.max-d.earn);
});
var maxLoss=Math.max.apply(null,SUBJECTS.map(function(n){return losses[n];}));
var most=maxLoss>0?SUBJECTS.filter(function(n){return Math.abs(losses[n]-maxLoss)<1e-9;}):[];
var complete=EXAM.mcqMax>0&&Math.abs(known-EXAM.mcqMax)<1e-6;
return {weak:weak,subjects:most,mcqLoss:EXAM.mcqMax>0?maxLoss/EXAM.mcqMax*25:0,known:known,complete:complete,
coupletLoss:Math.max(0,10-EXAM.breakdown.dz),essayLoss:Math.max(0,15-EXAM.breakdown.essay)};
}
function examStudyAdviceHtml(){
var a=examStudyAdvice(), detail;
if(!a.known)detail="本场默写明细不足，暂不判断失分科目";
else if(!a.subjects.length)detail=a.complete?"本场默写全部得分，没有失分科目":"已记录的默写没有失分，部分旧明细缺失";
else detail=(a.complete?"本场默写":"已记录默写")+"失分最多："+a.subjects.join('、')+"（各约 "+a.mcqLoss.toFixed(1)+" 分）";
return '<div class="study-advice"><p><b>'+esc(detail)+'</b>；功底最弱：'+a.weak+'。</p><p>其他题型距满分：对子 '+a.coupletLoss.toFixed(1)+' 分、策论 '+a.essayLoss.toFixed(1)+' 分。请同时复习失分科目和补足功底，体魄或心境不足时先调养。</p><p class="small">模考区间跨过录取线仍有落榜风险，呈卷、伤势和赶考修正另见上方明细。</p></div>';
}
function renderExamResult(app, head){
var e=EXAM.exam, b=EXAM.breakdown;
var passed=EXAM.passed, paperProf=EXAM.profAtFinish||S.prof;
var html=head+'<div class="card"><h2 class="center" style="font-size:24px;color:'+(passed?"var(--good)":"var(--bad)")+'">'
+(e.id==="dian"? "殿试 · "+EXAM.rankName: (passed? e.name+" · 高中":""+e.name+" · 落榜"))+'</h2>'
+'<p class="center" style="font-size:30px;font-weight:900;margin:6px 0">'+EXAM.finalScore+' <span class="small">分</span></p>'
+(e.id!=="dian"? '<p class="center dim">录取线 '+e.pass+' 分</p>':"")
+'<div class="logbox" style="max-height:none">'
+'<div>默写填空：'+b.mcq+' / 25</div>'
+'<div>对对子：'+b.dz+' / 10（原始分 '+EXAM.dzEarn+' / 6 × 10）</div>'
+'<div>策论：'+b.essay+' / 15 —— '+esc(EXAM.essayNote)+'</div>'
+'<div>四科功底底蕴：'+b.dy+' / 40（经义 '+Math.round(paperProf.jingyi)+' · 诗赋 '+Math.round(paperProf.shifu)+' · 时务 '+Math.round(paperProf.shiwu)+' · 杂学 '+Math.round(paperProf.zaxue)+'——功底是大头，背答案顶不上）</div>'
+'<div>呈卷临场：'+(b.present>=0?"+":"")+b.present+(b.travel? ' · 赶考修正 '+(b.travel>=0?"+":"")+b.travel:"")+(b.injPen? ' · 带伤赴考 '+b.injPen:"")+'</div>'
+'</div>';
html+=paperDetailsHtml();
if(!passed && e.id!=="dian"){
html+=examStudyAdviceHtml();
html+='<p>落榜了。下科 '+e.name+' 在 '+e.cycle+' 年后。心境受损 '+EXAM.failDmg+' 点（本次心境受损，调养后可再战）。'
+(S.failStreak===2? '<b style="color:var(--red)">再落一榜，便是三连落第——人生的岔路口。</b>':(S.failStreak>=3?'<b style="color:var(--red)">已三连落第，回到日常后决定去留。</b>':""))+'</p>';
}
if(EXAM.reward){
var actual=EXAM.reward.actual;
html+='<p>本次过关进益：学识 +'+actual.xueshi+'；'+Object.keys(actual.prof).map(function(k){return keyName(k)+' +'+actual.prof[k];}).join('、')+'。各项上限 100，本卷按奖励前功底计分。</p>';
} else if(passed){ html+='<p class="dim">过关进益仅在县试、院试、乡试通过后发放；本场不另加学识或功底。</p>'; }
if(passed && e.id!=="dian"){
html+='<p>放榜之日，鞭炮声里你的名字被唱了三遍。新功名：<b>'+e.title+'</b>。下一场考试的重点科目与主考性情，将另行打探。</p>';
}
if(e.id==="dian"){
html+='<p>金殿唱名，你的名字响彻大殿：<b>'+EXAM.rankName+'</b>。十年寒窗，到此为止。接下来，是六年仕途。</p>';
}
html+='<div class="btnrow"><button class="btn primary block" id="btnBackLife">'+(e.id==="dian"?"入仕之前 · 回顾此生":"回到日常")+'</button></div></div>';
app.innerHTML=html;
$("btnBackLife").onclick=function(){
S.examMeta=null; delete S._examBackup;
EXAM=null;
if(S.failStreak>=3){
/* 人生岔路口 */
S.phase="life"; save(); render();
showModal("三连落第 · 人生岔路口",
"<p>三榜连落。窗下十年的书，一摞一摞码在墙角，像一场不肯醒的梦。今夜你必须选一条路：</p>",
[ { t:"归乡设馆，收束此生", fn:function(){
closeModal(); endGame("归乡设馆","三连落第后归乡");
}},
{ t:"烧卷再战", cls:"primary", fn:function(){
S.xinjing=clamp(S.xinjing+15,0,45); S.failStreak=0;
logLine('<span class="yr">'+S.age+' 岁</span> 三连落第之夜，你把旧卷付之一炬，立誓再战。保留所学，心境 +15（上限 45）。');
closeModal(); save(); render(); toast("烧卷再战 · 心境重整");
}}]);
return;
}
if(S.xinjing<=0){ endGame("弃笔归乡","心境崩摧"); return;}
S.phase = (S.rank>=5)? "life":"life";
settlePendingDebt();
save(); render();
};
}

