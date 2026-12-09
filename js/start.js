"use strict";
/* ================= 开始页 ================= */
function renderStart(app){
var h=hall();
var hallHtml = h.length? h.slice(0,5).map(function(e){
return '<div class="hallitem"><span><b>'+esc(e.name)+'</b> · '+esc(e.origin)+'</span><span>'+esc(e.ending)+'（'+e.age+' 岁）</span></div>';
}).join(""): '<p class="dim">尚无功名留录。你的第一世，从八岁开始。</p>';
var versionSeen=false;
try{versionSeen=localStorage.getItem("keju_start_version_seen")===KJ_VERSION;}catch(e){}
app.innerHTML='<section class="kj-start"><div class="kj-hero">'+artImage('start-hero','书生挑灯夜读，窗外远山如墨',true)+'<span class="kj-ver">v'+esc(KJ_VERSION)+'</span></div>'
+'<div class="kj-body"><header class="kj-heading"><div class="kj-title-row"><h1 class="kj-title">科举赶考</h1><span class="kj-seal">科举</span></div><p class="kj-subtitle">模 拟 器</p></header>'
+'<p class="small center">先辈余荫：学识 +'+ancestorLegacy().xueshi+'</p>'
+'<div class="kj-actions">'
+(hasSave()? '<button class="btn gold block" id="btnContinue">继续上一世</button>':"")
+'<button class="btn primary block" id="btnNew">开启新的一生</button></div>'
+'<div class="kj-group"><p class="kj-hook">挥笔生花问桀骜，也敢与月争高。</p><details class="kj-rules"><summary>玩法说明 ▾</summary>'+"<p>八岁开蒙，四科功底——<b>经义、诗赋、时务、杂学</b>——要一科一科地磨。县试、院试、乡试、会试、殿试，五关一关比一关难；赶考路上涉水遇盗，带伤进场更是常事。</p><p>这不是点点就赢的游戏。考场之上<b>不当场判卷、不显示正确答案</b>，想靠多考几次背下答案过关，行不通了：五场正考加上落榜重考，<b>题目优先不重复</b>，题库备了 120 道选择题、24 联对子、14 道策论，题池耗尽后重新轮换。总分里<b>四科功底直接占 40 分</b>，还决定默写、对子、策论的根基——功底不够，答案背得再熟也过不了线。</p><p>落榜不可怕，可怕的是连落三榜——心境垮了，人就散了。</p>"+'</details></div>'
+'<div class="kj-group kj-history"><button class="kj-capsule" id="btnVersions">版本记录'+(versionSeen?'':'<span class="kj-dot" aria-label="有新版记录"></span>')+'</button></div>'
+'<div class="kj-group"><h2 class="kj-group-title">历 代 功 名 录</h2>'+hallHtml+'<button class="kj-capsule" id="btnStartHall">查看全部功名录</button></div>'
+'<footer class="kj-credits"><p>部分美术由 AI 生成</p><p>进度保存在本机浏览器里，关掉页面下次还能接着读。</p></footer></div></section>';
$("btnVersions").onclick=function(){showModal("版本记录 · v"+KJ_VERSION,KJ_VERSION_HISTORY,[{t:"关闭",fn:closeModal}]);try{localStorage.setItem("keju_start_version_seen",KJ_VERSION);}catch(e){}var dot=app.querySelector(".kj-dot");if(dot)dot.remove();};
$("btnStartHall").onclick=showHall;
var bn=$("btnNew"); if(bn) bn.onclick=function(){ clearSave(); newGame(); S.phase="create"; drawTalents(); render();};
var bc=$("btnContinue"); if(bc) bc.onclick=function(){ if(load()){ render();}};
}

/* ================= 创建角色 ================= */
function drawTalents(){
S.talentPool=shuffle(TALENTS).slice(0,3);
}
function renderCreate(app){
var step =!S.origin? 1: (!S.talent? 2: 3);
var html='<h1 class="title" style="font-size:34px">投 胎</h1><div class="rule"><span>第 '+step+' 步</span></div>';
if(step===1){
html+='<div class="card"><h2>选一户人家出生</h2><p class="dim">出身决定你的起跑线：银钱、藏书、声望、人情，各有各的难处。</p><div class="choices">'
+ ORIGINS.map(function(o,i){
return '<button class="choice" data-org="'+i+'"><span class="ct">'+o.name+'</span>'
+'<span class="cd">'+o.desc+'</span>'
+'<span class="cd">学识 '+o.init.xueshi+' · 文采 '+o.init.wencai+' · 体魄 '+o.init.tipo+' · 心境 '+o.init.xinjing+' · 银两 '+o.init.yinliang+' · 声望 '+o.init.shengwang+' · 人情 '+o.init.renqing+'</span>'
+'<span class="cd">经义 '+(o.prof.jingyi+5)+' · 诗赋 '+(o.prof.shifu+5)+' · 时务 '+(o.prof.shiwu+5)+' · 杂学 '+(o.prof.zaxue+5)+' ｜ '+o.trait+'</span></button>';
}).join("")
+'</div></div>';
} else if(step===2){
html+='<div class="card"><h2>抓周定天赋</h2><p class="dim">三件抓周物，选一件带走。'+(S.talentRolls>0?'（可换一批，还剩 '+S.talentRolls+' 次）':"（已不可再换）")+'</p><div class="choices">'
+ S.talentPool.map(function(t,i){
return '<button class="choice" data-tal="'+i+'"><span class="ct">'+t.name+'</span><span class="cd">'+t.desc+'</span></button>';
}).join("")
+'</div>'
+(S.talentRolls>0? '<div class="btnrow"><button class="btn" id="btnReroll">换一批（剩 '+S.talentRolls+' 次）</button></div>':"")
+'</div>';
} else {
html+='<div class="card"><h2>取名</h2><p class="dim">出身：'+S.origin.name+' · 天赋：'+talentName()+'</p>'
+'<input type="text" id="inpName" maxlength="6" placeholder="输入姓名，如：沈砚秋" value="'+esc(S.name)+'">'
+'<div class="btnrow"><button class="btn" id="btnRandName">随机一名</button><button class="btn primary" id="btnBegin">八岁开蒙，开始读书</button></div></div>';
}
app.innerHTML=html;
var orgs=app.querySelectorAll("[data-org]");
for(var i=0;i<orgs.length;i++){ (function(el){ el.onclick=function(){
var o=ORIGINS[+el.getAttribute("data-org")]; S.origin=o;
S.xueshi=clamp(o.init.xueshi+(S.legacyXueshi||0),0,100); S.wencai=o.init.wencai; S.tipo=o.init.tipo; S.xinjing=o.init.xinjing;
S.yinliang=o.init.yinliang; S.shengwang=o.init.shengwang; S.renqing=o.init.renqing;
S.prof={ jingyi:o.prof.jingyi, shifu:o.prof.shifu, shiwu:o.prof.shiwu, zaxue:o.prof.zaxue};
for(var pk in S.prof) S.prof[pk]=clamp(S.prof[pk]+5,0,100);
render();
};})(orgs[i]);}
var tals=app.querySelectorAll("[data-tal]");
for(var j=0;j<tals.length;j++){ (function(el){ el.onclick=function(){
S.talent=S.talentPool[+el.getAttribute("data-tal")].id; if(!S.name) S.name=pick(NAMES); render();
};})(tals[j]);}
var rr=$("btnReroll"); if(rr) rr.onclick=function(){ if(S.talentRolls>0){ S.talentRolls--; drawTalents(); render();}};
var rn=$("btnRandName"); if(rn) rn.onclick=function(){ S.name=pick(NAMES); render();};
var bg=$("btnBegin"); if(bg) bg.onclick=function(){
var v=$("inpName").value.trim(); S.name=v||pick(NAMES);
S.phase="life";
logLine('<span class="yr">'+S.age+' 岁</span> '+esc(S.name)+' 出生于'+S.origin.name+'，天赋「'+talentName()+'」。束脩已备，开蒙读书。');
save(); render();
};
}

