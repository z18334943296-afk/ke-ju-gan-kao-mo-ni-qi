"use strict";
/* ================= 结局 ================= */
var ENDING_TEXT={
"病殁":"积劳成疾，药石无灵。书案上的卷子写了一半，墨迹未干，人已长辞。这一世的功名，停在了未完的那一页。",
"弃笔归乡":"又是一个放榜日。你站在榜下很久，忽然把笔折了。回乡的路上你想通了：有些门，敲一辈子也敲不开。余生，你在村口的老槐树下教孩子认字。",
"落第终老":"七十五岁了。最后一场考试，你连考棚的门槛都迈得费劲。这一生考了又落、落了又考，终究没等到自己的名字。乡里人提起你，会说：那是个读书读了一辈子的人。",
"归乡设馆":"你回到家乡，办起一间私塾。束脩收得极低，穷孩子没钱，拿两个鸡蛋也行。三十年后，你的学生里出了两个举人、一个进士——他们回来磕头时，你正在给新学生讲「学而时习之」。",
"获罪抄家":"东窗事发。锁链声响起的那个清晨，你忽然想起少年时在破庙里温书的夜晚。抄没家产的清单上，排在第一位的，是你那套《四书集注》。",
"拜相":"六年考成之后又是多年经营，你一步步走到了文臣的顶点。入阁那日，你回头望了一眼来路：破庙的火光、渡口的冷水、榜下的眼泪——都在身后了。",
"巡抚一方":"你外放巡抚，总督一省军政。治河、赈灾、清盐政，当年策论里写的字，一句句都变成了要做的事。百姓说你是个好官，这比圣旨更重。",
"清官致仕":"致仕那日，你只有两口箱子：一箱书，一箱换洗衣裳。百姓在城门口跪送十里，抬着一块「清风两袖」的匾。你这一生没攒下银子，攒下了人心。",
"平安致仕":"你平平稳稳做满了任期，无大功无大过，致仕回乡。含饴弄孙之余，你把这一生的科场见闻写成一本薄薄的册子，留给孙辈看。",
"闲居终老":"仕途平淡收场。你回乡买了几亩薄田，读书种地，偶尔给子侄讲讲当年赶考路上的盗匪与风雪。故事讲到最后，总要叹一句：也不算白活。"
};
function endGame(title, reason){
if(S.dead) return;
S.dead=true; S.phase="end"; S.ending={ title:title, reason:reason, age:S.age};
addHall({ name:S.name, origin:S.origin? S.origin.name:"", ending:title, rank:S.rank, dianRank:S.dianRank||null, age:S.age, date:new Date().toISOString().slice(0,10)});
clearSave();
render();
}
function lifeSummaryText(){
var rankTxt = S.dianRank? "殿试钦点「"+S.dianRank+"」": "止步于「"+RANKS[S.rank]+"」";
return S.name+"，"+(S.origin?S.origin.name:"")+"出身，天赋「"+(S.talent?talentName():"")+"」。八岁开蒙，一生应试 "+S.examsTaken+" 场，最高卷面 "+S.bestScore+" 分，"+rankTxt+"。"+S.age+" 岁结局：——"+(S.ending?S.ending.reason:"")+"。";
}
function endingDescription(title){
if(title!=="落第终老") return ENDING_TEXT[title]||"";
if(!S.examsTaken) return "七十五岁了。这一生未曾踏入考场，书案和岁月陪你走到了暮年。没有科场成败，这也是你自己走过的一生。";
return "七十五岁了。你这一生应试 "+S.examsTaken+" 场，落榜 "+S.totalFails+" 次，最终功名「"+RANKS[S.rank]+"」。科场之路到此落幕，余生留在故乡，将所学传给后辈。";
}
function renderEnd(app){
var e=S.ending||{title:"—",reason:""};
var careerHtml = C? '<div>仕途六年：政绩 '+Math.round(C.zhengji)+' · 清廉 '+Math.round(C.qinglian)+' · 人脉 '+Math.round(C.renmai)+'</div>':"";
app.innerHTML=artImage(/致仕|归乡|闲居/.test(e.title)?'homecoming':'ending',/致仕|归乡|闲居/.test(e.title)?'夕阳下归乡的老人，门楼红灯映路':'书生仰望金榜，红绸随风飘动')+'<div class="rule"><span>功 名 录</span></div>'
+'<div class="endcard"><div class="small">'+esc(S.name)+' · '+(S.origin?esc(S.origin.name):"")+' · 天赋「'+(S.talent?esc(talentName()):"")+'」</div>'
+'<div class="rank">'+e.title+'</div>'
+'<div class="small">'+e.reason+' · 享年/终年 '+S.age+' 岁</div>'
+'<div class="life"><p>'+endingDescription(e.title)+'</p>'
+'<div>一生应试 '+S.examsTaken+' 场 · 最高卷面 '+S.bestScore+' 分 · 最终功名 '+(S.dianRank? S.dianRank: RANKS[S.rank])+'</div>'
+ careerHtml
+'<div>四科功底：经义 '+Math.round(S.prof.jingyi)+' · 诗赋 '+Math.round(S.prof.shifu)+' · 时务 '+Math.round(S.prof.shiwu)+' · 杂学 '+Math.round(S.prof.zaxue)+'</div>'
+'</div></div>'
+'<div class="btnrow"><button class="btn gold" id="btnCopy">复制功名录</button><button class="btn" id="btnHall3">历代功名录</button><button class="btn primary" id="btnAgain">再来一世</button></div>'
+'<div class="card"><h2>这一生的岁月记</h2><div class="logbox" style="max-height:340px">'+S.log.slice().reverse().map(function(l){return "<div>"+l+"</div>";}).join("")+'</div></div>';
$("btnCopy").onclick=function(){
var txt=""+lifeSummaryText();
function done(){ toast("功名录已复制");}
if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(done, function(){ fallbackCopy(txt); done();});}
else { fallbackCopy(txt); done();}
};
$("btnHall3").onclick=function(){ showHall();};
$("btnAgain").onclick=function(){ newGame(); S.phase="create"; drawTalents(); render();};
}
function fallbackCopy(txt){
var ta=document.createElement("textarea"); ta.value=txt; ta.style.position="fixed"; ta.style.opacity="0";
document.body.appendChild(ta); ta.select();
try{ document.execCommand("copy");}catch(e){}
document.body.removeChild(ta);
}
function showHall(){
var h=hall();
var body = h.length? h.map(function(e){
return '<div class="hallitem"><span><b>'+esc(e.name)+'</b> · '+esc(e.origin)+'</span><span>'+esc(e.ending)+'（'+e.age+' 岁）</span></div>';
}).join(""): '<p class="dim">尚无记录。</p>';
showModal("历代功名录", artImage("hall-of-fame","文昌塔与石牌坊立于江水雾山之间")+body, [{ t:"关闭", fn:function(){ closeModal();}}]);
}

