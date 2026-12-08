"use strict";
/* ================= 开始页 ================= */
function renderStart(app){
var h=hall();
var hallHtml = h.length? h.slice(0,5).map(function(e){
return '<div class="hallitem"><span><b>'+esc(e.name)+'</b> · '+esc(e.origin)+'</span><span>'+esc(e.ending)+'（'+e.age+' 岁）</span></div>';
}).join(""): '<p class="dim">尚无功名留录。你的第一世，从八岁开始。</p>';
app.innerHTML=artImage('start-hero','书生挑灯夜读，窗外远山如墨',true)+
'<h1 class="title">科举赶考</h1><p class="subtitle">模 拟 器</p><p class="center" style="margin:4px 0 0"><span class="chip">版本 <b>v2.6</b> · 当前版本</span></p>'
+'<div class="rule"><span>十年寒窗</span></div>'
+'<div class="card"><p>八岁开蒙，四科功底——<b>经义、诗赋、时务、杂学</b>——要一科一科地磨。县试、院试、乡试、会试、殿试，五关一关比一关难；赶考路上涉水遇盗，带伤进场更是常事。</p>'
+'<p>这不是点点就赢的游戏。考场之上<b>不当场判卷、不显示正确答案</b>，想靠多考几次背下答案过关，行不通了：五场正考加上落榜重考，<b>题目优先不重复</b>，题库备了 72 道选择题、16 联对子、10 道策论，题池耗尽后重新轮换。总分里<b>四科功底直接占 40 分</b>，还决定默写、对子、策论的根基——功底不够，答案背得再熟也过不了线。</p>'
+'<p>落榜不可怕，可怕的是连落三榜——心境垮了，人就散了。</p>'
+'<p class="dim">进度保存在本机浏览器里，关掉页面下次还能接着读。</p></div>'
+'<div class="card"><h2>版本 v2.6 <span class="tag red">当前版本</span></h2>'
+'<p><b>v2.6 · 水墨场景与备考提示。</b>新增开始页、五场考试、赶考、仕途与结局场景；落榜复盘区分本场默写失分和功底弱项，体魄或心境不高于 5 时醒目提醒。图片加载失败仍可正常游玩，数值与 BGM 沿用 v2.5。</p>'
+'<p><b>v2.5 · 历史代码拆分与 BGM。</b>代码按功能拆分成多个文件（js/ 与 css/），玩法、数值、文案不变；新增 BGM《Guzheng Morning》（Antti Luode，CC BY 3.0）与顶栏音量开关，首次点按后开始播放。</p>'
+'<p><b>v2.4 · 历史试玩问题修复。</b>修正还钱状态栏滞后、讲学补错科、作答后翻检记忆白扣次数；补齐呈卷说明、逐题得分与实际进益明细，结果卡可关闭；更正落榜和结局文案。成长、录取线及对子得分规则沿用 v2.3。</p>'
+'<p><b>v2.3 · 历史成长与备考。</b>苦读随功名提高，兼修弱科；前三场过关获得学识与四科奖励，秀才后拜师更省银、指点更多。乡试与会试重考改为两年，模考显示区间与波动拆解。县试 44、院试 50、乡试 55、会试 60 分。</p>'
+'<p><b>v2.2 · 历史修复与平衡。</b>天赋恢复生效，考试可续存，放榜信息锁定；苦读与调养增强、拜师自选科目、落榜惩罚降低，模考显示参考区间。县试 44、院试 53、乡试 61、会试 70 分；殿试按 52 / 70 / 78 / 85 分定名次。</p>'
+'<p><b>v2.1 · 年龄放宽。</b>应试年龄两头都松了绑：下限各降 2 岁——县试 8 岁、院试 10 岁、乡试 13 岁、会试与殿试 16 岁即可应考，少年得志不再被年纪卡住；上限由 60 岁延至 75 岁，未中举人者也能多熬五届乡试、会试，大器晚成有了指望。</p>'
+'<p><b>v2 · 历史更新。</b>考场不再当场判卷，题库扩充为 72 道选择题、16 联对子、10 道策论；底蕴权重提高到 40 分，取消购买主考确切性情。当前数值以 v2.6 和各场说明为准。</p>'
+'<p class="dim">版本号规则：小改动、小 bug、小修复走小数点版本（如 v2.1、v2.2）；玩法与平衡大改直接升大版本号（如 v3、v4）。旧存档可照常读档，自动补上新版的已抽题记录，不坏档。</p></div>'
+'<div class="btnrow">'
+(hasSave()? '<button class="btn gold block" id="btnContinue">继续上一世</button>':"")
+'<button class="btn primary block" id="btnNew">开启新的一生</button></div>'
+'<div class="card"><h2>历代功名录</h2>'+hallHtml+'</div>'
+'<p class="small center dim">部分美术由 AI 生成</p>';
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
S.xueshi=o.init.xueshi; S.wencai=o.init.wencai; S.tipo=o.init.tipo; S.xinjing=o.init.xinjing;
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

