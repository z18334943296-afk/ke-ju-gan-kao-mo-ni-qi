"use strict";
/* ================= 考试配置 ================= */
// v2.3 初测参数；后续只按验收规则增强成长，不再降低录取线。
var GROWTH={studyStep:3,rewards:{xian:5,yuan:8,xiang:10}};
function studyLevel(){ return Math.min(S.rank,4); }
function masterTerms(){ return S.rank>=2?{cost:4,gain:8}:{cost:6,gain:6}; }
var EXAMS = [
{ id:"xian", name:"县试", needRank:0, minAge:8, cycle:1, pass:44, travel:false, gainRank:1, title:"童生"},
{ id:"yuan", name:"院试", needRank:1, minAge:10, cycle:2, pass:50, travel:true, gainRank:2, title:"秀才"},
{ id:"xiang", name:"乡试", needRank:2, minAge:13, cycle:2, pass:55, travel:true, gainRank:3, title:"举人"},
{ id:"hui", name:"会试", needRank:3, minAge:16, cycle:2, pass:60, travel:true, gainRank:4, title:"贡士"},
{ id:"dian", name:"殿试", needRank:4, minAge:16, cycle:1, pass:0, travel:false, gainRank:5, title:"进士"}
];
function examById(id){ for(var i=0;i<EXAMS.length;i++) if(EXAMS[i].id===id) return EXAMS[i]; return null;}
/* 考试年份：以年龄计。第N级考试在 (age % cycle === cycleOffset) 的年份举行，简化为冷却年数 */
function nextExam(){
/* 返回当前可考的下一场考试（若今年可考） */
for(var i=0;i<EXAMS.length;i++){
var e=EXAMS[i];
if(S.rank===e.needRank){
if(S.age<e.minAge) return { exam:e, ok:false, why:"年纪尚幼，"+e.minAge+" 岁方可应"+e.name};
var cd = S.cooldown[e.id]||0;
if(cd>0) return { exam:e, ok:false, why:e.name+"未开考，尚需等待 "+cd+" 年"};
return { exam:e, ok:true};
}
}
return null;
}

/* ================= 状态 ================= */
var SAVE_KEY="keju_lianjie_save_v1", HALL_KEY="keju_lianjie_hall_v1";
var S=null, C=null, EXAM=null;
var NAMES=["沈砚秋","顾临川","陆青崖","苏晚亭","程默之","江枫渔","林晏清","许衡之","唐栖梧","叶问渠"];

function talentName(){
var t=TALENTS.find(function(t){ return t.id===S.talent; }); return t?t.name:"";
}
function ancestorLegacy(){
var h=hall(),excluded=["病殁","弃笔归乡","落第终老","归乡设馆"];
return {xueshi:Math.min(6,h.filter(function(e){return e.ending&&excluded.indexOf(e.ending)<0;}).length*2),rerolls:h.some(function(e){return e.dianRank==="状元"||e.ending==="状元";})?3:2};
}
function newGame(){
var legacy=ancestorLegacy();
S={
phase:"create", name:"", origin:null, talent:null, talentRolls:legacy.rerolls, legacyXueshi:legacy.xueshi, lastStudySub:null, studyStreak:0, talentPool:[],
age:8, xueshi:10, wencai:8, tipo:20, xinjing:20, yinliang:10, shengwang:0, renqing:0,
prof:{ jingyi:8, shifu:5, shiwu:5, zaxue:5},
rank:0, injured:false, failStreak:0, totalFails:0,
cooldown:{}, mockUsedYear:-1, mockInfo:null, tempHint:{},
usedQ:[], usedDuizi:[], usedCelun:[],
log:[], dead:false, ending:null, _travelMod:0, _debtBack:null, examMeta:null,
examsTaken:0, bestScore:0, careerStarted:false
};
for(var ei=0;ei<EXAMS.length;ei++){ EXAMS[ei].focusSub=null; EXAMS[ei].temp=null; }
C=null; EXAM=null;
}
function save(){
try{
var stored=EXAM?JSON.parse(JSON.stringify(EXAM,function(k,v){
return ["_t0","_pos","_ceDom","travelEv"].indexOf(k)>=0?undefined:v;
})):null;
localStorage.setItem(SAVE_KEY,JSON.stringify({version:KJ_VERSION,S:S,C:C,EXAM:stored}));
}catch(e){}
}
function load(){
try{
var raw=localStorage.getItem(SAVE_KEY); if(!raw) return false;
var d=JSON.parse(raw); if(!d||!d.S) return false;
S=d.S; C=d.C||null; EXAM=d.EXAM||null;
if(S.talent && typeof S.talent==="object") S.talent=S.talent.id;
if(!S.usedQ) S.usedQ=[]; if(!S.usedDuizi) S.usedDuizi=[]; if(!S.usedCelun) S.usedCelun=[];
if(!S.tempHint) S.tempHint={};
if(!S.lastStudySub) S.lastStudySub=null; if(!Number.isFinite(S.studyStreak)) S.studyStreak=0;
if(C) migrateCareer();
if(EXAM && !Number.isFinite(EXAM.dyAtEntry)) EXAM.dyAtEntry=EXAM.breakdown?EXAM.breakdown.dy:diyuan();
if(EXAM){
EXAM.travelEv=TRAVEL[EXAM.travelIndex];
if(EXAM.step==="travel" && !EXAM.travelEv) EXAM=null;
}
if(S.phase==="exam" && !EXAM){
var b=S._examBackup;
S.phase="life"; S.examsTaken=b?b.examsTaken:Math.max(0,(S.examsTaken||0)-1);
if(b){ S.usedQ=b.usedQ; S.usedDuizi=b.usedDuizi; S.usedCelun=b.usedCelun; }
else {
// v2.1 没有逐场快照，只能释放末尾本场所用的 5/2/1 道题。
S.usedQ=S.usedQ.slice(0,Math.max(0,S.usedQ.length-5));
S.usedDuizi=S.usedDuizi.slice(0,Math.max(0,S.usedDuizi.length-2));
S.usedCelun=S.usedCelun.slice(0,Math.max(0,S.usedCelun.length-1));
}
S._travelMod=0; delete S._examBackup;
S._result={title:"考试存档已恢复",msg:"旧存档缺少试卷，本场已取消，回退日常并退回应试次数及本场题目；未判落榜。"};
}
settlePendingDebt();
save(); return true;
}catch(e){ return false; }
}
function clearSave(){ try{ localStorage.removeItem(SAVE_KEY);}catch(e){}}
function hall(){
try{ return JSON.parse(localStorage.getItem(HALL_KEY)||"[]");}catch(e){ return [];}
}
function addHall(entry){
var h=hall(); h.unshift(entry); h=h.slice(0,20);
try{ localStorage.setItem(HALL_KEY, JSON.stringify(h));}catch(e){}
}

function injure(reason){
S.injured=true; S.injuryReason=reason;
}
function profAvg(){ return (S.prof.jingyi+S.prof.shifu+S.prof.shiwu+S.prof.zaxue)/4;}
function diyuan(){
/* 底蕴（v2 加重）：四科功底占八成，学识文采只占两成，折算 0-40，直接计入总分 */
return Math.round((S.xueshi*0.12 + S.wencai*0.08 + profAvg()*0.80)/100*40*10)/10;
}
function logLine(html){
S.log.unshift(html); if(S.log.length>60) S.log.length=60;
}
function applyFx(fn){
var before={ tipo:S.tipo, xinjing:S.xinjing, yinliang:S.yinliang};
var msg=fn();
checkVitals();
return { msg:msg, before:before};
}
function checkVitals(){
if(S.phase!=="life" && S.phase!=="career") return;
if(S.tipo<=0 &&!S.dead){ endGame("病殁","积劳成疾");}
else if(S.xinjing<=0 &&!S.dead){ endGame("弃笔归乡","心境崩摧");}
}

