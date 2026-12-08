"use strict";
/* ================= 仕途 ================= */
function startCareer(){
C={ year:0,
zhengji: 30 + Math.floor(S.shengwang/3),
qinglian: 60,
renmai: 20 + S.renqing*3 + Math.floor(S.shengwang/4),
evIdx: ri(0, CAREER_EVENTS.length-1), done:false};
S.phase="career"; S.careerStarted=true;
logLine('<span class="yr">'+S.age+' 岁</span> 入仕。授外官一任，六年考成定终身。当年结下的人情 '+S.renqing+' 点，化作人脉根基。');
save(); render();
}
function renderCareer(app){
if(!C){ startCareer(); return;}
if(C.done){ render(); return;}
var ev=CAREER_EVENTS[C.evIdx % CAREER_EVENTS.length];
app.innerHTML=artImage('career','衙门大堂与石铺庭院')+'<div class="card"><h2>仕途 · 第 '+(C.year+1)+' 年 / 共 6 年</h2>'
+'<div class="stats">'
+ statBar("政绩",C.zhengji)+statBar("清廉",C.qinglian)+statBar("人脉",C.renmai)+statBar("体魄",S.tipo)
+'</div>'
+'<p class="small">银两 '+S.yinliang+' · 人情余 '+S.renqing+'（已折入人脉）</p></div>'
+'<div class="card"><h2>'+ev.title+'</h2><p>'+ev.text+'</p><div class="choices">'
+ ev.choices.map(function(c,i){ return '<button class="choice" data-cv="'+i+'"><span class="ct">'+c.t+'</span><span class="cd">'+c.d+'</span></button>';}).join("")
+'</div><div id="cvResult"></div></div>'
+ resultCardHtml()
+'<div class="card"><h2>官箴</h2><p class="dim">政绩 ≥ 75 且人脉 ≥ 55，可望拜相；政绩 ≥ 60 可至巡抚；清廉 ≥ 75 是清官致仕；清廉见底（≤ 0）或风声太紧，则获罪抄家。六年期满，尘埃落定。</p></div>';
var nodes=app.querySelectorAll("[data-cv]");
for(var i=0;i<nodes.length;i++){ (function(el){ el.onclick=function(){
var c=ev.choices[+el.getAttribute("data-cv")];
var msg=c.fx();
C.zhengji=clamp(C.zhengji,0,100); C.qinglian=clamp(C.qinglian,0,100); C.renmai=clamp(C.renmai,0,100);
S.age++;
logLine('<span class="yr">仕途第 '+(C.year+1)+' 年</span> '+msg);
S._result={ title:"仕途第 "+(C.year+1)+" 年 · "+ev.title, msg:msg};
C.year++;
/* 获罪判定 */
if(C.qinglian<=0){ endGame("获罪抄家","清廉见底，东窗事发"); return;}
if(C.qinglian<25 && Math.random()<0.3){ endGame("获罪抄家","御史风闻奏事"); return;}
if(S.tipo<=0){ endGame("病殁","积劳成疾"); return;}
if(C.year>=6){ finishCareer(); return;}
C.evIdx = (C.evIdx + ri(1, CAREER_EVENTS.length-1)) % CAREER_EVENTS.length;
save(); render();
};})(nodes[i]);}
}
function finishCareer(){
C.done=true;
var title, reason;
if(C.zhengji>=75 && C.renmai>=55){ title="拜相"; reason="位极人臣";}
else if(C.zhengji>=60){ title="巡抚一方"; reason="封疆大吏";}
else if(C.qinglian>=75){ title="清官致仕"; reason="两袖清风，百姓立碑";}
else if(C.zhengji>=40){ title="平安致仕"; reason="无大功，亦无大过";}
else { title="闲居终老"; reason="宦海沉浮，归于平淡";}
endGame(title, reason);
}

