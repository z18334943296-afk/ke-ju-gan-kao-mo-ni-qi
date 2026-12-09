"use strict";
// 仅生成展示标记，不改写游戏状态。
function artImage(file, alt, hero){
var height=/^seal-/.test(file)?120:file==="salon"?300:file==="study"?1170:hero?512:(/^exam-/.test(file)&&file!=="exam-hall"?300:360);
return '<img class="scene-art'+(hero?' start-hero':'')+'" src="assets/images/'+file+'.webp" alt="'+esc(alt)+'" width="'+(/^seal-/.test(file)?120:hero?1024:780)+'" height="'+height+'" '+(hero?'fetchpriority="high" loading="eager"':'loading="lazy" decoding="async"')+' onerror="this.hidden=true" />';
}
function vitalWarningHtml(){
if(!S||S.dead||["life","exam","career"].indexOf(S.phase)<0) return "";
var warnings=[];
if(S.tipo>0&&S.tipo<=5) warnings.push("体魄仅剩 "+S.tipo+"，已近耗尽");
if(S.xinjing>0&&S.xinjing<=5) warnings.push("心境仅剩 "+S.xinjing+"，已近崩摧");
return warnings.length?'<div class="vital-warning" role="status">'+warnings.join('；')+'。请优先调养，继续消耗可能结束本世。</div>':"";
}
/* ================= 顶栏 & 底栏 ================= */
function settlePendingDebt(){
if(!S || S.phase!=="life" || typeof S._debtBack!=="boolean") return;
var paid=S._debtBack; S._debtBack=null;
if(paid){
S.yinliang+=8;
S._debtNotice={title:"表兄还钱",msg:"秋后，表兄如约还了 8 两，连本带一封道谢的信。银两 +8。"};
} else {
var loss=Math.min(3,S.xinjing);S.xinjing-=loss;
S._debtNotice={title:"表兄的钱",msg:"秋后无音讯，表兄已搬去了外县。心境 -"+loss+"。"};
}
checkVitals();
}
function renderTop(){
var tb=$("topbar");
if(!S || S.phase==="start" || S.phase==="create"){ tb.innerHTML=""; return;}
var rankTxt = S.phase==="career"? "进士 · 任官第 "+Math.min(C?C.year+1:1,6)+" 年": RANKS[S.rank]+(S.injured?" · 带伤":"");
tb.innerHTML='<div class="topbar-in">'
+'<div class="seal">科举</div>'
+'<div class="who"><div class="nm">'+esc(S.name)+' <span class="small">'+S.age+' 岁</span></div>'
+'<div class="sub">'+rankTxt+' · '+esc(S.origin?S.origin.name:"")+' · 天赋「'+esc(S.talent?talentName():"")+'」</div></div>'
+'<span class="chip">银两 <b>'+S.yinliang+'</b></span>'
+'<span class="chip">声望 <b>'+S.shengwang+'</b></span>'
+'<span class="chip">人情 <b>'+S.renqing+'</b></span>'
+'<span class="chip">版本 <b>v'+esc(KJ_VERSION)+'</b></span>'
+'<span class="chip" id="btnBgm" onclick="toggleBgm()" style="cursor:pointer">'+(typeof bgmEnabled==="function"&&bgmEnabled()?"🔊":"🔇")+'</span>'
+'</div>'+vitalWarningHtml();
}
function renderThumb(){
var bar=$("thumbbar"), inner=$("thumbinner");
if(!S || S.phase!=="life"){ bar.style.display="none"; return;}
var ne=nextExam();
var btn="";
if(ne && ne.ok){
btn='<button class="examBtn" id="btnExam">入考场 · '+ne.exam.name+'</button>';
} else if(ne){
btn='<button class="examBtn" disabled>'+ne.exam.name+'：'+esc(ne.why)+'</button>';
} else {
btn='<button class="examBtn" disabled>已无科考 · 仕途在即</button>';
}
inner.innerHTML=btn
+'<button class="miniBtn" id="btnHall2">功名录</button>'
+'<button class="miniBtn" id="btnRestart2">重开</button>';
bar.style.display="flex";
var be=$("btnExam"); if(be) be.onclick=function(){ startExam(ne.exam);};
$("btnHall2").onclick=function(){ showHall();};
$("btnRestart2").onclick=function(){ confirmRestart();};
}
function confirmRestart(){
showModal("重开一生？","<p>当前的存档将被清空，另起一局。历代功名录会保留。</p>",
[{t:"作罢",fn:function(){ closeModal();}},
{t:"重开一生",cls:"primary",fn:function(){ clearSave(); closeModal(); newGame(); S.phase="create"; drawTalents(); render();}}]);
}
function showModal(title, bodyHtml, buttons){
var root=$("modalroot");
var btns=buttons.map(function(b,i){ return '<button class="btn '+(b.cls||"")+'" data-mi="'+i+'">'+b.t+'</button>';}).join("");
root.innerHTML='<div class="modal-veil"><div class="modal"><h2>'+title+'</h2>'+bodyHtml+'<div class="btnrow">'+btns+'</div></div></div>';
var nodes=root.querySelectorAll("[data-mi]");
for(var i=0;i<nodes.length;i++){ (function(idx){ nodes[idx].onclick=function(){ buttons[idx].fn();};})(i);}
}
function closeModal(){ $("modalroot").innerHTML="";}

/* ================= 渲染总入口 ================= */
function render(){
if(S && S.phase==="life") assignExamMeta();
renderTop(); renderThumb();
var app=$("app");
if(!S){ app.innerHTML=""; return;}
if(S.phase==="start") renderStart(app);
else if(S.phase==="create") renderCreate(app);
else if(S.phase==="life") renderLife(app);
else if(S.phase==="exam") renderExam(app);
else if(S.phase==="career") renderCareer(app);
else if(S.phase==="end") renderEnd(app);
var dismiss=$("btnDismissResult"); if(dismiss) dismiss.onclick=function(){S._result=null;save();render();};
var debtDismiss=$("btnDismissDebt"); if(debtDismiss) debtDismiss.onclick=function(){delete S._debtNotice;save();render();};
window.scrollTo(0,0);
}

