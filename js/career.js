"use strict";
/* 仕途：已出事件记录随存档持久化，旧档至少保留当前事件。 */
function migrateCareer(){
if(!C)return;
if(!Array.isArray(C.usedEv))C.usedEv=[];
C.usedEv=C.usedEv.filter(function(i){return Number.isInteger(i)&&i>=0&&i<CAREER_EVENTS.length;});
if(C.usedEv.indexOf(C.evIdx)<0)C.usedEv.push(C.evIdx);
if(!C.rankBonus)C.rankBonus={name:S.dianRank||"三甲同进士",zhengji:0,renmai:0};
}
function drawCareerEvent(){
var available=CAREER_EVENTS.map(function(_,i){return i;}).filter(function(i){return C.usedEv.indexOf(i)<0;});
C.evIdx=pick(available);C.usedEv.push(C.evIdx);
}
function startCareer(){
if(S.careerStarted&&C){S.phase="career";render();return;}
var name=S.dianRank||"三甲同进士",bonus={"状元":[8,8],"榜眼":[5,5],"探花":[5,3],"二甲进士":[3,0]}[name]||[0,0];
C={year:0,zhengji:clamp(30+Math.floor(S.shengwang/3)+bonus[0],0,100),qinglian:60,
renmai:clamp(20+S.renqing*3+Math.floor(S.shengwang/4)+bonus[1],0,100),usedEv:[],done:false,
rankBonus:{name:name,zhengji:bonus[0],renmai:bonus[1]},supportYear:-1,bribeYear:-1};
drawCareerEvent();S.phase="career";S.careerStarted=true;
logLine('<span class="yr">'+S.age+' 岁</span> 入仕。授外官一任，六年考成定终身。当年结下的人情 '+S.renqing+' 点，化作人脉根基。');
save();render();
}
function careerChoiceAllowed(c){return !c.need || Object.keys(c.need).every(function(k){return S[k]>=c.need[k];});}
function careerSupport(kind){
if(!C||C.done||S.phase!=="career")return;
var bribe=kind==="bribe",cost=bribe?10:kind==="soup"?8:5;
if((bribe?(C.bribeYear===C.year||C.qinglian>=25):C.supportYear===C.year)||S.yinliang<cost)return;
S.yinliang-=cost;
if(bribe){C.qinglian=clamp(C.qinglian+5,0,100);C.bribeYear=C.year;}
else {C.zhengji=clamp(C.zhengji+2,0,100);if(kind==="soup")C.qinglian=clamp(C.qinglian+3,0,100);C.supportYear=C.year;}
logLine('<span class="yr">仕途第 '+(C.year+1)+' 年</span> '+(bribe?'上下打点：银两 -10，清廉 +5。':kind==='soup'?'设粥厂：银两 -8，政绩 +2、清廉 +3。':'修缮衙署：银两 -5，政绩 +2。'));
save();render();
}
function resolveCareerChoice(index){
if(!C||C.done||S.phase!=="career")return;
var ev=CAREER_EVENTS[C.evIdx],choice=ev.choices[index];if(!choice||!careerChoiceAllowed(choice))return;
var msg=choice.fx();C.zhengji=clamp(C.zhengji,0,100);C.qinglian=clamp(C.qinglian,0,100);C.renmai=clamp(C.renmai,0,100);
S.age++;logLine('<span class="yr">仕途第 '+(C.year+1)+' 年</span> '+msg);S._result={title:"仕途第 "+(C.year+1)+" 年 · "+ev.title,msg:msg};C.year++;
if(C.qinglian<=0){endGame("获罪抄家","清廉见底，东窗事发");return;}
if(C.qinglian<25&&Math.random()<0.3){endGame("获罪抄家","御史风闻奏事");return;}
if(S.tipo<=0){endGame("病殁","积劳成疾");return;}
if(C.year>=6){finishCareer();return;}
drawCareerEvent();save();render();
}
function renderCareer(app){
if(!C){startCareer();return;}if(C.done)return;
migrateCareer();var ev=CAREER_EVENTS[C.evIdx],b=C.rankBonus;
app.innerHTML='<h2 class="center">仕途 · 第 '+(C.year+1)+' 年 / 共 6 年</h2>'+artImage('career','衙门大堂与石铺庭院')+'<div class="card"><div class="stats">'+statBar("政绩",C.zhengji)+statBar("清廉",C.qinglian)+statBar("人脉",C.renmai)+statBar("体魄",S.tipo)+'</div>'
+'<p class="small">银两 '+S.yinliang+' · 人情余 '+S.renqing+'（入仕时折入人脉，余下仍可用于门生故吏）</p>'
+'<p class="small">殿试名次加成：'+esc(b.name)+' 政绩+'+b.zhengji+'、人脉+'+b.renmai+'</p>'
+'<div class="btnrow"><button class="btn" id="btnRepair" '+(C.supportYear===C.year||S.yinliang<5?'disabled':'')+'>修缮衙署 · 5 两（政绩 +2）</button><button class="btn" id="btnSoup" '+(C.supportYear===C.year||S.yinliang<8?'disabled':'')+'>设粥厂 · 8 两（清廉 +3、政绩 +2）</button></div><p class="small">每年二选一，不占事件选择。</p>'
+(C.qinglian<25?'<p class="vital-warning">风声紧：清廉低于 25，每年有三成概率获罪。</p><button class="btn" id="btnBribe" '+(C.bribeYear===C.year||S.yinliang<10?'disabled':'')+'>上下打点 · 10 两（清廉 +5，每年一次）</button>':'')+'</div>'
+'<div class="card"><h2>'+ev.title+'</h2><p>'+ev.text+'</p><div class="choices">'+ev.choices.map(function(c,i){return '<button class="choice" data-cv="'+i+'" '+(careerChoiceAllowed(c)?'':'disabled')+'><span class="ct">'+c.t+'</span><span class="cd">'+c.d+'</span></button>';}).join('')+'</div></div>'+resultCardHtml()
+'<div class="card"><h2>官箴</h2><p class="dim">政绩 ≥ 75 且人脉 ≥ 55，可望拜相；政绩 ≥ 60 可至巡抚；清廉 ≥ 75 是清官致仕；清廉见底（≤ 0）或风声太紧，则获罪抄家。六年期满，尘埃落定。</p></div>';
app.querySelectorAll('[data-cv]').forEach(function(el){el.onclick=function(){resolveCareerChoice(+el.getAttribute('data-cv'));};});
$('btnRepair').onclick=function(){careerSupport('repair');};$('btnSoup').onclick=function(){careerSupport('soup');};var bb=$('btnBribe');if(bb)bb.onclick=function(){careerSupport('bribe');};
}
function finishCareer(){
C.done=true;var title,reason;
if(C.zhengji>=75&&C.renmai>=55){title="拜相";reason="位极人臣";}
else if(C.zhengji>=60){title="巡抚一方";reason="封疆大吏";}
else if(C.qinglian>=75){title="清官致仕";reason="两袖清风，百姓立碑";}
else if(C.zhengji>=40){title="平安致仕";reason="无大功，亦无大过";}
else {title="闲居终老";reason="宦海沉浮，归于平淡";}
endGame(title,reason);
}
