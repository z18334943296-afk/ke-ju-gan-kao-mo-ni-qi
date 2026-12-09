const fs=require('fs'),vm=require('vm'),assert=require('assert');
const path=require('path'),root=path.resolve(__dirname,'..');
const html=fs.readFileSync(root+'/index.html','utf8');
const modules=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(p=>!['js/audio.js','js/main.js'].includes(p));
const source=modules.map(p=>fs.readFileSync(path.join(root,p),'utf8')).join('\n').replace('var acts=[','var acts=globalThis.__acts=[');
let seed=1;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const elements=new Map(),storage=new Map();
function el(id){if(!elements.has(id))elements.set(id,{innerHTML:'',style:{},querySelectorAll:()=>[],classList:{add(){}},getAttribute(){return '';}});return elements.get(id);}
const ctx=vm.createContext({console,Math:Object.assign(Object.create(Math),{random}),localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},document:{getElementById:el,querySelectorAll:()=>[]},window:{scrollTo(){}},setTimeout(){},performance:{now:()=>0},requestAnimationFrame(){}});
vm.runInContext(source,ctx);vm.runInContext('render=()=>{};saveReal=save;',ctx);
vm.runInContext("function legacySecondary(k){var a=Object.keys(S.prof).sort(function(a,b){return S.prof[a]-S.prof[b];});return a[1]===k?a[0]:a[1];}",ctx);
const run=s=>vm.runInContext(s,ctx); const tests=[];
function test(name,fn){fn();tests.push({name,passed:true});}
function setup(origin=1,talent='guomu'){run(`newGame();S.origin=ORIGINS[${origin}];Object.assign(S,S.origin.init);S.prof=Object.fromEntries(Object.entries(S.origin.prof).map(([k,v])=>[k,v+5]));S.talent=${JSON.stringify(talent)};S.name='测试';S.phase='life';assignExamMeta();renderLife(document.getElementById('app'));`);}
test('旧对象天赋迁移及名称',()=>{setup();run(`S.talent=TALENTS[0];save();load();`);assert.equal(ctx.S.talent,'guomu');assert.equal(run('talentName()'),'过目不忘');});
test('妙笔/铁笔/博雅/硬朗/玲珑/温故/临危效果',()=>{
 const rand=ctx.Math.random;ctx.Math.random=()=>0.5;
 setup(1,'miaobi');run(`showEvent=()=>{};var old=S.prof.shifu;doStudy('shifu',legacySecondary('shifu'));`);assert.equal(ctx.S.prof.shifu-run('old'),17);
 setup(1,'boya');run(`var old=S.prof.shiwu;doStudy('shiwu',legacySecondary('shiwu'));`);assert.equal(ctx.S.prof.shiwu-run('old'),17);
 setup(1,'tiebi');run(`var old=S.wencai;__acts[1].fx();`);assert.equal(ctx.S.wencai-run('old'),9);
 setup(1,'jianlang');run(`var old=S.tipo;__acts[5].fx();`);assert.equal(ctx.S.tipo-run('old'),17);
 setup(1,'linglong');run(`var old=S.shengwang;__acts[4].fx();`);assert.equal(ctx.S.shengwang-run('old'),6);
 setup(1,'wengu');run(`startExam(EXAMS[0]);`);assert.equal(ctx.EXAM.memUses,3);
 setup(1,'linwei');run(`S.injured=true;startExam(EXAMS[0]);EXAM.mcqMax=1;EXAM.mcqEarn=1;EXAM.essayPts=15;finishExam();`);assert.equal(ctx.EXAM.breakdown.injPen,-4);
 ctx.Math.random=rand;
});
test('过目不忘收益/卷王体耗和心境',()=>{setup();run(`Math.random=()=>0.5;S.tipo=80;S.xinjing=80;S._pendingEvent=null;showEvent=()=>{};var old=S.prof.jingyi;doStudy('jingyi',legacySecondary('jingyi'));`);assert.equal(ctx.S.prof.jingyi-run('old'),16);run(`S.talent='juanwang';S.tipo=80;S.xinjing=80;doStudy('jingyi',legacySecondary('jingyi'));`);assert.equal(ctx.S.tipo,77);assert.equal(ctx.S.xinjing,80);ctx.Math.random=random;});
test('考试对象/赶路函数恢复/运行字段过滤',()=>{setup();run(`S.rank=1;assignExamMeta();startExam(EXAMS[1]);EXAM._t0=123;EXAM._ceDom=[1];save();EXAM=null;load();`);assert.equal(typeof ctx.EXAM.travelEv.choices[0].fx,'function');const d=JSON.parse(storage.get(run('SAVE_KEY')));assert(!('_t0' in d.EXAM));assert(!('_ceDom' in d.EXAM));});
test('缺失考试现场按快照精确回滚',()=>{setup();run(`S.usedQ=[1,2,3];S.usedDuizi=[2];S.usedCelun=[1];S.examsTaken=2;startExam(EXAMS[0]);var d=JSON.parse(localStorage.getItem(SAVE_KEY));delete d.EXAM;localStorage.setItem(SAVE_KEY,JSON.stringify(d));load();`);assert.equal(ctx.S.phase,'life');assert.equal(ctx.S.examsTaken,2);assert.deepEqual(Array.from(ctx.S.usedQ),[1,2,3]);assert.deepEqual(Array.from(ctx.S.usedDuizi),[2]);});
test('v2.1旧考试存档释放最后5/2/1题',()=>{setup();run(`S.phase='exam';S.examsTaken=2;S.usedQ=[1,2,3,4,5,6];S.usedDuizi=[1,2,3];S.usedCelun=[1,2];localStorage.setItem(SAVE_KEY,JSON.stringify({S:S,C:null}));load();`);assert.equal(ctx.S.phase,'life');assert.equal(ctx.S.examsTaken,1);assert.deepEqual(Array.from(ctx.S.usedQ),[1]);assert.deepEqual(Array.from(ctx.S.usedCelun),[1]);});
test('放榜快照/风声保留/重复结算拦截',()=>{setup();run(`makeTempHint(EXAMS[0]);startExam(EXAMS[0]);var focus=EXAM.exam.focusSub, hint=JSON.stringify(S.tempHint), meta=JSON.stringify(S.examMeta);EXAM.mcqEarn=0;EXAM.mcqMax=1;EXAM.essayPts=0;finishExam();finishExam();`);assert.equal(ctx.EXAM.exam.focusSub,run('focus'));assert.equal(JSON.stringify(ctx.S.tempHint),run('hint'));assert.equal(JSON.stringify(ctx.S.examMeta),run('meta'));assert.equal(ctx.S.totalFails,1);assert(ctx.EXAM.failDmg>=5&&ctx.EXAM.failDmg<=6);});
test('拜师自选/起始功底/策论分数/模考不消耗题库',()=>{setup();assert.equal(ctx.S.prof.jingyi,25);const old=ctx.S.prof.shiwu;run(`doMaster('shiwu');`);assert.equal(ctx.S.prof.shiwu,old+6);run(`S.prof.shiwu=100;`);assert.equal(run(`essayPoints('务实','务实')`),15);assert.equal(run(`essayPoints('务实','严苛')`),10);const used=JSON.stringify(ctx.S.usedQ);run('var pred=estimateScore(EXAMS[0]);');assert.equal(JSON.stringify(ctx.S.usedQ),used);assert(run('pred.low<=pred.est && pred.est<=pred.high'));});

test('v2.3 功名逐级加成/副科/主科满值',()=>{
const rand=ctx.Math.random;ctx.Math.random=()=>0;
for(let rank=0;rank<5;rank++){
 setup(1,'wengu');run(`S.rank=${rank};S.prof={jingyi:10,shifu:20,shiwu:30,zaxue:40};doStudy('jingyi',legacySecondary('jingyi'));`);
 assert.equal(ctx.S.prof.jingyi,20+rank*ctx.GROWTH.studyStep);assert.equal(ctx.S.prof.shifu,24);assert.equal(ctx.S.prof.shiwu,30);
}
setup(1,'wengu');run(`S.prof={jingyi:100,shifu:10,shiwu:20,zaxue:30};doStudy('jingyi',legacySecondary('jingyi'));`);assert.equal(ctx.S.prof.jingyi,100);assert.equal(ctx.S.prof.shiwu,24);assert.equal(ctx.S.prof.shifu,10);
ctx.Math.random=rand;
});
test('v2.3 过关奖励只发一次/判分前属性快照',()=>{
for(const [i,id] of ['xian','yuan','xiang'].entries()){
 setup();run(`S.rank=${i};assignExamMeta();startExam(EXAMS[${i}]);EXAM.mcqEarn=1;EXAM.mcqMax=1;EXAM.dzEarn=6;EXAM.essayPts=15;EXAM.presentMod=6;var oldProf=JSON.parse(JSON.stringify(S.prof));var oldXs=S.xueshi;finishExam();`);
 assert(ctx.EXAM.passed);assert.equal(ctx.EXAM.reward.amount,ctx.GROWTH.rewards[id]);assert.equal(ctx.S.prof.jingyi-run('oldProf.jingyi'),ctx.GROWTH.rewards[id]);assert.equal(ctx.S.xueshi-run('oldXs'),ctx.GROWTH.rewards[id]);assert.deepEqual(JSON.stringify(ctx.EXAM.profAtFinish),JSON.stringify(run('oldProf')));
 const xs=ctx.S.xueshi;run('finishExam();');assert.equal(ctx.S.xueshi,xs);
}
setup();run(`S.xueshi=99;S.prof.jingyi=99;grantExamReward('xiang');`);assert.equal(ctx.S.xueshi,100);assert.equal(ctx.S.prof.jingyi,100);
});
test('v2.3 秀才后拜师/练字/冷却/分数线',()=>{
setup();run(`S.rank=2;var old=S.prof.shiwu;var silver=S.yinliang;doMaster('shiwu');`);assert.equal(ctx.S.prof.shiwu-run('old'),8);assert.equal(run('silver')-ctx.S.yinliang,4);
setup();const old=ctx.S.prof.shifu;run('__acts[1].fx();');assert.equal(ctx.S.prof.shifu-old,2);
assert.deepEqual(Array.from(ctx.EXAMS,x=>x.cycle),[1,2,2,2,1]);assert.deepEqual(Array.from(ctx.EXAMS,x=>x.pass),[44,50,55,60,0]);
});
test('v2.3 模考波动拆解与期望有限/题池不变',()=>{
setup();const pools=JSON.stringify([ctx.S.usedQ,ctx.S.usedDuizi,ctx.S.usedCelun]);run('var pred=estimateScore(EXAMS[0]);');assert.equal(JSON.stringify([ctx.S.usedQ,ctx.S.usedDuizi,ctx.S.usedCelun]),pools);
assert(run('Number.isFinite(pred.est)&&Number.isFinite(pred.sd)&&pred.low<=pred.high&&pred.fluctuations.mcq.sd>0&&pred.fluctuations.present.sd>0&&pred.fluctuations.essay.sd>0'));
});

fs.writeFileSync(__dirname+"/regression-legacy-results.json",JSON.stringify({tests},null,2));console.log(JSON.stringify({count:tests.length,tests},null,2));