"use strict";
/* ================= 生活（年度行动） ================= */
function statBar(lab, val){
var cls = val<=15?"crit":(val<=35?"warn":"");
return '<div class="stat"><span class="lab">'+lab+'</span><div class="bar"><i class="'+cls+'" style="width:'+clamp(val,0,100)+'%"></i></div><span class="val">'+Math.round(val)+'</span></div>';
}
function renderLife(app){
var ne=nextExam();
var focusTxt="—";
if(ne){ focusTxt=ne.exam.focusSub||"（开考前公布）";}
var profHtml=SUBJECTS.map(function(nm){
var k=SUBKEY[nm], v=Math.round(S.prof[k]);
var isFocus = ne && ne.exam.focusSub===nm;
return '<div class="prof'+(isFocus?" focus":"")+'"><div class="pn">'+nm+(isFocus?" · 本场重点":"")+'</div><div class="pv">'+v+'</div><div class="pbar"><i style="width:'+v+'%"></i></div></div>';
}).join("");
var examInfo="";
if(ne){
var hint = S.tempHint? S.tempHint[ne.exam.id]: null;
examInfo='<div class="card"><h2>下一场：'+ne.exam.name+'（取「'+ne.exam.title+'」）</h2>'
+'<p>重点科目：<b style="color:var(--red)">'+(ne.exam.focusSub||"未定")+'</b>（该科题目分量加倍） · 录取线：'+(ne.exam.id==="dian"?"按名次定一甲二甲":ne.exam.pass+" 分")+'</p>'
+'<p>主考性情：'+(hint? '只探得风声——在「<b>'+hint[0]+'</b>」与「<b>'+hint[1]+'</b>」之间，未有准信。': '<b>未明</b>，且无处可买。')+'声望达 40、或结交文友时，或能探得这点模糊风声（两个候选，作不得准）。策论主要看时务功底：投对性情只 +4 分，投错 −1 分，策论满分 15 分。</p>'
+'<p class="dim">本世已应试 '+S.examsTaken+' 次（五场正考，落榜可重考）。题库优先不重复：已抽走选择题 '+(S.usedQ?S.usedQ.length:0)+' 道、对子 '+(S.usedDuizi?S.usedDuizi.length:0)+' 联、策论 '+(S.usedCelun?S.usedCelun.length:0)+' 题；题池耗尽后轮换，考场不显示正确答案。</p>'
+(ne.ok? '<p class="dim">今年开考。用页面底部朱砂大按钮「入考场」赴考。</p>' : '<p class="dim">'+esc(ne.why)+'。先读书，把功底磨上去。</p>')
+ mockHtml(ne.exam)
+'</div>';
} else {
examInfo='<div class="card"><h2>金榜题名</h2><p>五关已过，进士及第。接下来是六年仕途——政绩、清廉、人脉，决定你最终的归宿。</p><div class="btnrow"><button class="btn primary block" id="btnCareer">入仕为官</button></div></div>';
}
var injuredHtml = S.injured? '<div class="card" style="border-color:var(--red)"><h2 style="color:var(--red)">带伤在身</h2><p>'+esc(S.injuryReason||"旧伤未愈")+'。带伤赴考临场大打折扣，平日行动收益也受影响。用「调养」把伤养好，别硬撑。</p></div>': "";
var debtHtml=S._debtNotice?'<div class="card"><h2>'+esc(S._debtNotice.title)+'</h2><p>'+esc(S._debtNotice.msg)+'</p><button class="btn" id="btnDismissDebt">知道了</button></div>':"";


var terms=masterTerms();
var acts=[
{ id:"study", t:"苦读", d:"自选主科和另一科兼修 +4。同科连续苦读：首年 100%、次年 80%、三年起 65%，换科重置。耗体魄与心境。", sub:true},
{ id:"pen", t:"练字", d:"临帖一年。文采 +，卷面先声夺人，心境微涨。", fx:function(){ var g=ri(6,8); if(S.talent==="miaobi") g=Math.round(g*1.4); if(S.talent==="tiebi") g=Math.round(g*1.3); S.wencai=clamp(S.wencai+g,0,100); S.prof.shifu=clamp(S.prof.shifu+2,0,100); S.xinjing=clamp(S.xinjing+1,0,100); return "临帖一年，笔下渐有筋骨。文采 +"+g+"，诗赋 +2。";}},
{ id:"master", t:"拜师", d:"束脩 "+terms.cost+" 两，学识增长、自选一科功底 +"+terms.gain+"、声望 +2。", need:{yinliang:terms.cost}, master:true},
{ id:"copy", t:"抄书赚钱", d:"为书肆抄书一年。银两 +5~8，学识微涨，熬眼睛耗体魄。", fx:function(){ var g=ri(5,8); S.yinliang+=g; S.xueshi=clamp(S.xueshi+1,0,100); S.tipo=clamp(S.tipo-3,0,100); return "抄了一年书，眼睛发酸，钱袋鼓了。银两 +"+g+"，学识 +1，体魄 -3。";}},
{ id:"friends", t:"结交文友", d:"诗会文社走动一年。声望 +，心境 +，或得人情；运气好还能探得主考性情。", fx:function(){ var g=ri(3,5); if(S.talent==="linglong") g=Math.round(g*1.5); S.shengwang+=g; S.xinjing=clamp(S.xinjing+3,0,100); var extra=""; if(Math.random()<(S.talent==="linglong"?0.8:0.55)){ S.renqing+=1; extra+="席间结下一份善缘，人情 +1。";} var ne2=nextExam(); if(ne2 &&!(S.tempHint&&S.tempHint[ne2.exam.id]) && Math.random()<0.5){ makeTempHint(ne2.exam); extra+=" 有文友含糊透露：本场主考的性情只在两个路数之间，未有准信——见考试信息。";} return "一年诗酒文会，名声渐起。声望 +"+g+"，心境 +3。"+extra;}},
{ id:"rest", t:"调养", d:"停课将息一年。体魄 +，心境 +，可治好身上的伤。", fx:function(){ var g=ri(10,13); if(S.talent==="jianlang") g=Math.round(g*1.4); S.tipo=clamp(S.tipo+g,0,100); S.xinjing=clamp(S.xinjing+8,0,100); var healed=""; if(S.injured){ S.injured=false; S.injuryReason=""; healed="身上的伤也养好了，整个人松快下来。";} return "一年粗茶淡饭、早睡早起。体魄 +"+g+"，心境 +8。"+healed;}}
,{id:"consult",t:"登门求教",d:"耗人情 1，自选一科功底 +8、声望 +1，不耗体魄/心境；占用一年行动。",consult:true}
];
var actHtml=acts.map(function(a,i){
var dis = a.consult?S.renqing<1:a.need && S.yinliang<a.need.yinliang;
return '<button class="choice" data-act="'+i+'" '+(dis?"disabled":"")+'><span class="ct">'+a.t+(a.need?'<span class="tag gold">需银 '+a.need.yinliang+' 两</span>':"")+(dis?'<span class="tag red">'+(a.consult?"人情不足":"银两不足")+'</span>':"")+'</span><span class="cd">'+a.d+'</span></button>';
}).join("");
var studyRow="";
if(S._studyPick){
studyRow='<div class="card"><h3>'+(S._studyMain?'选择兼修科目（不可与主科相同）':'选定学习科目')+'</h3>'+artImage(S._masterPick?'academy':'study',S._masterPick?'竹窗书院中名师与弟子讲学':'书生在窗下挑灯苦读').replace('scene-art','scene-art study-scene')+'<div class="choices">'
+ SUBJECTS.filter(function(nm){return SUBKEY[nm]!==S._studyMain;}).map(function(nm){ var k=SUBKEY[nm]; return '<button class="choice" data-sub="'+k+'"><span class="ct">'+nm+'（当前 '+Math.round(S.prof[k])+'）</span><span class="cd">'+subDesc(k)+'</span></button>';}).join("")
+'</div><div class="btnrow"><button class="btn ghost" id="btnCancelStudy">作罢</button></div></div>';
}
app.innerHTML=
'<div class="card"><h2>'+S.age+' 岁 · '+rankLine()+'</h2>'
+'<div class="stats">'
+ statBar("学识",S.xueshi)+statBar("文采",S.wencai)+statBar("体魄",S.tipo)+statBar("心境",S.xinjing)
+'</div>'
+'<h3>四科功底 <span class="small">（底蕴 '+diyuan()+' / 40：四科功底直接占总分 40 分，还决定默写、对子、策论的根基——背答案背不出功底）</span></h3>'
+'<div class="profgrid">'+profHtml+'</div>'
+'<p class="small" style="margin-top:8px">单科功底 ≥ 55，考场上可「翻检记忆」划掉一个错误选项（每场 '+(S.talent==="wengu"?3:2)+' 次）。</p>'
+'</div>'
+ injuredHtml + debtHtml + examInfo
+'<div class="card"><h2>这一年，做什么？</h2><div class="choices">'+actHtml+'</div>'+studyRow+'</div>'
+ resultCardHtml()
+'<div class="card"><h2>岁月记</h2><div class="logbox">'+(S.log.length? S.log.map(function(l){return "<div>"+l+"</div>";}).join(""): '<span class="dim">尚无记录。</span>')+'</div></div>';
/* 绑定 */
var nodes=app.querySelectorAll("[data-act]");
for(var i=0;i<nodes.length;i++){ (function(el){ el.onclick=function(){
var a=acts[+el.getAttribute("data-act")];
if(a.consult){if(S.renqing<1)return; S._consultPick=true; S._masterPick=false; S._studyMain=null; S._studyPick=true; render();return;}
S._consultPick=false; S._studyMain=null;
if(a.master){ S._masterPick=true; S._studyPick=true; render(); return;}
if(a.sub){ S._masterPick=false; S._studyPick=true; render(); return;}
doYear(a.fx, a.t);
};})(nodes[i]);}
var subs=app.querySelectorAll("[data-sub]");
for(var j=0;j<subs.length;j++){ (function(el){ el.onclick=function(){
var k=el.getAttribute("data-sub");
if(S._consultPick){S._consultPick=false;S._studyPick=false;doConsult(k);}
else if(S._masterPick){S._masterPick=false;S._studyPick=false;doMaster(k);}
else if(!S._studyMain){S._studyMain=k;render();}
else {var main=S._studyMain;S._studyMain=null;S._studyPick=false;doStudy(main,k);}
};})(subs[j]);}
var cs=$("btnCancelStudy"); if(cs) cs.onclick=function(){ S._studyPick=false; S._masterPick=false; S._consultPick=false; S._studyMain=null; render();};
var bm=$("btnMock"); if(bm) bm.onclick=function(){ doMock();};
/* v2：花 1 点人情打探主考性情的入口已彻底取消 */
var bc2=$("btnCareer"); if(bc2) bc2.onclick=function(){ startCareer();};
}
function keyName(k){ for(var nm in SUBKEY) if(SUBKEY[nm]===k) return nm; return k;}
function subDesc(k){
return { jingyi:"四书五经，科场第一根本。", shifu:"诗律词赋，卷面文采所系。", shiwu:"时政得失，策论的根基。", zaxue:"天文算学农医，无所不包。"}[k];
}
function rankLine(){
var ne=nextExam();
if(!ne) return "进士及第";
return RANKS[S.rank]+" · 下一场 "+ne.exam.name;
}
function resultCardHtml(){
if(!S._result) return "";
var r=S._result;
return '<div class="card result-card" style="border-color:var(--gold)"><h2>'+esc(r.title)+'</h2>'+((r.title||'').indexOf('结交文友')>=0?artImage('salon','茶楼雅集中书生结交文友'):'')+'<p class="result-message">'+r.msg+'</p><button class="btn" id="btnDismissResult">知道了</button></div>';
}
function mockHtml(exam){
var canMock = S.mockUsedYear!==S.age && (S.shengwang>=60 || S.yinliang>=4);
var info="";
if(S.mockInfo && S.mockInfo.forExam===exam.id && S.mockUsedYear===S.age && S.mockInfo.low!==undefined){
info='<p>模考参考区间：<b style="color:var(--red)">'+S.mockInfo.low+'–'+S.mockInfo.high+' 分</b>（录取线 '+exam.pass+'）。最弱一科：<b>'+S.mockInfo.weak+'</b>——考官评语：'+S.mockInfo.comment+'</p><p class="dim">'+fluctuationText(S.mockInfo)+'</p>';
}
return '<div style="margin-top:10px;border-top:1px dashed var(--line);padding-top:10px">'
+'<b>书院模考</b> <span class="small">声望达 60 免束脩，否则花 4 两；按真题规格模拟一场，按历次答题记录给出参考区间、指出最弱科目。每岁一次。</span>'
+ info
+'<div class="btnrow">'
+'<button class="btn" id="btnMock" '+(canMock?"":"disabled")+'>'+(S.mockUsedYear===S.age?"今年已模考":(S.shengwang>=60?"书院敬重名士，免束脩":S.yinliang<4?"银两不足（需 4 两）":"参加模考 · 4 两"))+'</button>'
+'' 
+'</div></div>';
}
function fluctuationText(prediction){
if(!prediction.fluctuations) return "";
var f=prediction.fluctuations;
return "参考波动：默写约 ±"+f.mcq.sd.toFixed(1)+" 分，呈卷约 ±"+f.present.sd.toFixed(1)+" 分，策论约 ±"+f.essay.sd.toFixed(1)+" 分（各为一倍标准差，不是上下限；不直接相加）。";
}
function doMock(){
var ne=nextExam(); if(!ne) return;
if((S.shengwang<60 && S.yinliang<4) || S.mockUsedYear===S.age) return;
if(S.shengwang<60) S.yinliang-=4; S.mockUsedYear=S.age;
var prediction=estimateScore(ne.exam), est=prediction.est;
var weak=weakestSubject();
var comment = est>=ne.exam.pass+8? "底子扎实，临场莫失手即可。": (est>=ne.exam.pass? "在线上下，胜负只在临场一念。": (est>=ne.exam.pass-10? "尚差一口气，重点补「"+weak+"」。":"差得还远，莫要存侥幸，先补「"+weak+"」。"));
S.mockInfo={ forExam:ne.exam.id, est:est, low:prediction.low, high:prediction.high, weak:weak, comment:comment,fluctuations:prediction.fluctuations};
S._result={ title:"模考结果 · "+ne.exam.name, msg:"夫子批完卷子，参考区间 <b>"+prediction.low+"–"+prediction.high+"</b> 分（线 "+ne.exam.pass+"）。最弱一科是「"+weak+"」。“"+comment+"” "+prediction.rateSource+"。"+prediction.details+" "+fluctuationText(prediction)};
logLine('<span class="yr">'+S.age+' 岁</span> 参加书院模考（'+ne.exam.name+'），参考区间 '+prediction.low+'–'+prediction.high+'，弱科「'+weak+'」。');
save(); render();
}
function makeTempHint(exam){
/* v2：性情只能探得模糊风声——真性情与另一个路数混在一起，作不得准，更买不到 */
if(!S.tempHint) S.tempHint={};
if(S.tempHint[exam.id]) return;
var others=TEMPS.filter(function(t){ return t!==exam.temp;});
S.tempHint[exam.id]=shuffle([exam.temp, pick(others)]);
}
function weakestSubject(){
var best=null, bv=1e9;
for(var nm in SUBKEY){ var v=S.prof[SUBKEY[nm]]; if(v<bv){ bv=v; best=nm;}}
return best;
}
function estimateScore(exam,assumedRate){
var used=[S.usedQ.slice(),S.usedDuizi.slice(),S.usedCelun.slice()], qs;
try { qs=buildQuestions(exam).mcq; }
finally { S.usedQ=used[0];S.usedDuizi=used[1];S.usedCelun=used[2]; }
var max=qs.reduce(function(n,q){return n+[0,8,12,16][q.d]*(q.focus?2:1);},0);
var history=S.answerStats||{}, totals={right:0,total:0};
Object.keys(history).forEach(function(k){totals.right+=history[k].right;totals.total+=history[k].total;});
var pooled=(totals.right+0.6)/(totals.total+1);
var dist=[{score:0,p:1}];
qs.forEach(function(q){
var h=S.answerStats&&S.answerStats[q.sub];
var rate=assumedRate!==undefined?assumedRate:(h?(h.right+6*pooled)/(h.total+6):pooled);
var w=[0,8,12,16][q.d]*(q.focus?2:1)/max*25, next=[];
dist.forEach(function(x){next.push({score:x.score,p:x.p*(1-rate)},{score:x.score+w,p:x.p*rate});});dist=next;
});
var hint=S.tempHint&&S.tempHint[exam.id], candidates=hint||TEMPS;
var config=presentConfig(exam,S.injured), gold=config.gold, ok=config.ok;
var timing=[{v:6,p:gold/50},{v:3,p:(ok-gold)/50},{v:-3,p:14/50},{v:-6,p:(50-ok-14)/50}];
var outcomes=[], parts={mcq:dist,essay:candidates.map(function(t){return {score:essayPoints(candidates[0],t,55),p:1/candidates.length};}),present:timing.map(function(t){var v=t.v;if(S.talent==="linwei"&&v<0)v=Math.ceil(v/2);if(S.talent==="tiebi")v+=3;return {score:v,p:t.p};})};
function moments(a){var mean=a.reduce(function(n,x){return n+x.score*x.p;},0);return {mean:mean,sd:Math.sqrt(a.reduce(function(n,x){return n+(x.score-mean)*(x.score-mean)*x.p;},0))};}
var fluctuations={mcq:moments(parts.mcq),essay:moments(parts.essay),present:moments(parts.present)};
dist.forEach(function(x){candidates.forEach(function(temp){timing.forEach(function(t){
var present=t.v; if(S.talent==="linwei"&&present<0)present=Math.ceil(present/2);
if(S.talent==="tiebi")present+=3;
var injury=S.injured?(S.talent==="linwei"?-4:-8):0;
var essay=essayPoints(candidates[0],temp,55);
outcomes.push({score:clamp(Math.round(diyuan()+x.score+20/3+essay)+present+injury+(S.phase==="exam"?(S._travelMod||0):0),0,100),p:x.p/candidates.length*t.p});
});});});
outcomes.sort(function(a,b){return a.score-b.score;});
function quantile(q){var p=0;for(var i=0;i<outcomes.length;i++){p+=outcomes[i].p;if(p>=q)return outcomes[i].score;}return outcomes[outcomes.length-1].score;}
var overall=moments(outcomes);
return {low:quantile(0.1),high:quantile(0.9),est:overall.mean,sd:overall.sd,fluctuations:fluctuations,rateSource:totals.total?"根据历次答题估计；某科记录较少时参考全科表现":"无答题记录：暂按六成正确率，仅供参考；区间上沿不是成绩上限",details:"工整对子保底；策论按风声候选或三类性情；呈卷含 -6 至 +6，并计天赋修正；假定指针停点均匀。赶考前不预知途中损益，实际答题、赶考和呈卷会使分数变化。"};
}

function doMaster(k){
var terms=masterTerms();
if(S.yinliang<terms.cost || !Object.prototype.hasOwnProperty.call(S.prof,k)) return;
resetStudyStreak();
S.yinliang-=terms.cost; var g=ri(5,7)+(S.origin.id==="shuxiang"?2:0);
var gain=Math.min(terms.gain,100-S.prof[k]);
S.xueshi=clamp(S.xueshi+g,0,100);S.prof[k]+=gain;S.shengwang+=2;
advanceYear("名师指点：学识 +"+g+"，"+keyName(k)+" +"+gain+"，声望 +2，银两 -"+terms.cost+"。","拜师 · "+keyName(k));
}
function resetStudyStreak(){S.lastStudySub=null;S.studyStreak=0;}
function doConsult(k){
if(S.renqing<1 || !Object.prototype.hasOwnProperty.call(S.prof,k))return;
resetStudyStreak();S.renqing--;var gain=Math.min(8,100-S.prof[k]);S.prof[k]+=gain;S.shengwang++;
advanceYear("登门求教："+keyName(k)+" +"+gain+"，声望 +1，人情 -1。","登门求教");
}
function doStudy(k,secondary){
if(!Object.prototype.hasOwnProperty.call(S.prof,k)) return;
if(!Object.prototype.hasOwnProperty.call(S.prof,secondary)||secondary===k)return;
S.studyStreak=S.lastStudySub===k?(S.studyStreak||0)+1:1;S.lastStudySub=k;
var factor=S.studyStreak===1?1:S.studyStreak===2?0.8:0.65;
var g=ri(10,13)+studyLevel()*GROWTH.studyStep;
if(S.talent==="guomu") g=Math.round(g*1.3);
if(S.talent==="miaobi" && k==="shifu") g=Math.round(g*1.4);
if(S.talent==="boya" && (k==="zaxue"||k==="shiwu")) g=Math.round(g*1.4);
if(S.talent==="nangying" && S.tipo>=20) g=Math.round(g*1.15);
g=Math.round(g*factor);
if(S.injured) g=Math.max(2, Math.round(g*0.7));
g=Math.min(g,100-S.prof[k]);
var sideGain=Math.min(4,100-S.prof[secondary]);
S.prof[k]+=g;S.prof[secondary]+=sideGain;
S.xueshi=clamp(S.xueshi+2,0,100);
var tipoCost = S.talent==="juanwang"? 3:2;
S.tipo=clamp(S.tipo-tipoCost,0,100);
if(S.talent!=="juanwang") S.xinjing=clamp(S.xinjing-2,0,100);
var msg="这一年主攻「"+keyName(k)+"」功底 +"+g+"，兼修「"+keyName(secondary)+"」+"+sideGain+"，学识 +2。体魄 -"+tipoCost+(S.talent==="juanwang"?"":"，心境 -2")+"。";
advanceYear(msg,"苦读 · "+keyName(k));
}
function grantExamReward(id){
var reward=GROWTH.rewards[id]||0;
if(!reward) return null;
var actual={xueshi:Math.min(reward,100-S.xueshi),prof:{}};S.xueshi+=actual.xueshi;
Object.keys(S.prof).forEach(function(k){actual.prof[k]=Math.min(reward,100-S.prof[k]);S.prof[k]+=actual.prof[k];});
logLine('<span class="yr">'+S.age+' 岁</span> 过关进益：学识与四科各增长至多 '+reward+' 点（上限 100）。');
return {amount:reward,actual:actual};
}

function doYear(fx, title){
resetStudyStreak();
var r=applyFx(fx);
advanceYear(r.msg, title);
}
function advanceYear(msg, title){
delete S._debtNotice;
logLine('<span class="yr">'+S.age+' 岁</span> '+msg);
S._result={ title:S.age+" 岁 · "+title, msg:msg};
/* 冷却递减 */
for(var k in S.cooldown){ if(S.cooldown[k]>0) S.cooldown[k]--;}
/* 为下一场考试定重点科目与主考（每岁刷新未考的） */
assignExamMeta();
S.age++;
/* 随机事件 45% */
if(Math.random()<0.45 &&!S.dead){
var weighted=[]; EVENTS.forEach(function(e){var w=e.title==="名士讲学"?3:e.title==="书肆发现残卷"?2:1;for(var j=0;j<w;j++)weighted.push(e);});
var ev=pick(weighted); S._pendingEvent=ev;
} else { S._pendingEvent=null;}
/* 终局检查 */
if(S.tipo<=0){ endGame("病殁","积劳成疾");}
else if(S.xinjing<=0){ endGame("弃笔归乡","心境崩摧");}
else if(S.age>=75 && S.rank<3){ endGame("落第终老","七十五无功名");}
save(); render();
if(S._pendingEvent && S.phase==="life"){ showEvent(S._pendingEvent); S._pendingEvent=null;}
}
function assignExamMeta(){
if(S.phase==="exam") return;
var ne=null;
for(var i=0;i<EXAMS.length;i++){ if(S.rank===EXAMS[i].needRank){ ne=EXAMS[i]; break; } }
if(!ne) return;
if(!S.examMeta || S.examMeta.rank!==S.rank){
S.examMeta={ rank:S.rank, focus:pick(SUBJECTS), temp:pick(TEMPS) };
if(S.tempHint) delete S.tempHint[ne.id];
}
ne.focusSub=S.examMeta.focus; ne.temp=S.examMeta.temp;
/* v2.2：声望 40 可探得两个候选，仍不直接透露性情。 */
if(S.shengwang>=40) makeTempHint(ne);
}
function showEvent(ev){
var resolved=false;
var btns=ev.choices.map(function(c,i){
var dis = c.need && S.yinliang<c.need.yinliang;
return { t:c.t+(dis?"（银两不足）":""), cls: i===0?"primary":"", dis:dis, fn:function(){
if(dis || resolved) return;
resolved=true; closeModal();
var r=applyFx(c.fx);
settlePendingDebt();
logLine('<span class="yr">'+S.age+' 岁</span> '+r.msg);
S._result={ title:ev.title, msg:r.msg};
if(S.tipo<=0 && S.phase==="life") endGame("病殁","积劳成疾");
else if(S.xinjing<=0 && S.phase==="life") endGame("弃笔归乡","心境崩摧");
save(); render();
}};
});
var scene=ev.title==="名士讲学"?'academy':ev.title==="文友论战"?'salon':null;
var body=(scene?artImage(scene,scene==='academy'?'书院内名士讲学':'文友在茶楼中论道'):'')+'<p>'+ev.text+'</p>' + ev.choices.map(function(c,i){ return '<p class="dim">'+(i+1)+'. '+esc(c.t)+'——'+esc(c.d)+'</p>';}).join("");
showModal(ev.title, body, btns.filter(function(b){ return!b.dis || true;}));
/* 禁用银两不足的按钮 */
var nodes=$("modalroot").querySelectorAll("[data-mi]");
btns.forEach(function(b,i){ if(b.dis && nodes[i]){ nodes[i].disabled=true;}});
}

