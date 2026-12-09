async(page)=>{
const c=await page.context().browser().newContext({viewport:{width:390,height:844}}),p=await c.newPage(),tests=[],errors=[];
p.on('pageerror',e=>errors.push(e.message));const base='http://127.0.0.1:8776/';
function check(name,ok,details){if(!ok)throw Error(name+' '+JSON.stringify(details));tests.push({name,passed:true,details});}
const fixture=()=>p.evaluate(()=>{newGame();S.origin=ORIGINS[1];Object.assign(S,S.origin.init);S.prof=Object.fromEntries(Object.entries(S.origin.prof).map(([k,v])=>[k,v+5]));S.talent='wengu';S.name='回归书生';S.phase='life';assignExamMeta();render();});
const loadedArt=async(selector='img.scene-art:not([src*="seal-"])')=>{await p.locator(selector).first().scrollIntoViewIfNeeded();return p.locator(selector).first().evaluate(async el=>{try{await el.decode();}catch{}return {src:el.getAttribute('src'),loaded:el.complete&&el.naturalWidth>0,hidden:el.hidden,alt:el.alt,loading:el.loading,position:getComputedStyle(el).objectPosition,width:el.width,height:el.height};});};
try{
await p.goto(base);let hero=await loadedArt();check('开始页主视觉完整加载、底部裁切、优先加载',hero.loaded&&hero.src.endsWith('start-hero.webp')&&hero.position.includes('100%')&&hero.loading==='eager'&&hero.height>280,hero);
check('首图预加载及AI美术鸣谢',await p.locator('link[rel="preload"][as="image"]').count()===1&&(await p.locator('body').innerText()).includes('部分美术由 AI 生成'));

for(const file of ['start-hero','exam-hall','career','ending','exam-xian','exam-yuan','exam-xiang','exam-hui','exam-dian','journey','hall-of-fame']){const r=await p.request.get(base+'assets/images/'+file+'.webp');check('美术文件可访问 '+file,r.status()===200);}
await fixture();let summary=[];
for(let rank=0;rank<5;rank++){
 await p.evaluate(rank=>{S.rank=rank;S.phase='life';S.examMeta=null;assignExamMeta();startExam(EXAMS[rank]);if(EXAM.step==='travel'){EXAM.step='paper';render();}},rank);
 const art=await loadedArt();check('考试横幅 '+['县试','院试','乡试','会试','殿试'][rank],art.loaded&&art.src.endsWith(([2,3].includes(rank)?'cell-night':'exam-'+['xian','yuan','xiang','hui','dian'][rank])+'.webp'),art);
}
await p.evaluate(()=>{EXAM.step='travel';EXAM.travelEv=TRAVEL.find(e=>!/[夜雨]/.test(e.title));render();});let art=await loadedArt();check('赶考横幅',art.loaded&&art.src.endsWith('journey.webp'),art);
await fixture();await p.evaluate(()=>{S.rank=2;S.prof={jingyi:61,shifu:22,shiwu:30,zaxue:27};S.examMeta=null;assignExamMeta();startExam(EXAMS[2]);EXAM.mcqMax=92;EXAM.mcqEarn=80;EXAM.dzEarn=4;EXAM.essayPts=3;EXAM.presentMod=6;EXAM.detail=[{t:'诗赋·默写',earn:32,max:32},{t:'诗赋·默写',earn:24,max:24},{t:'经义·默写',earn:0,max:12},{t:'时务·默写',earn:12,max:12},{t:'杂学·默写',earn:12,max:12},{t:'对对子',earn:2,max:3},{t:'对对子',earn:2,max:3}];finishExam();});
art=await loadedArt();check('放榜横幅',art.loaded&&art.src.endsWith('herald.webp'),art);
let advice=await p.evaluate(()=>({advice:examStudyAdvice(),text:document.querySelector('.study-advice').innerText}));
check('落榜复盘区分失分经义与功底诗赋，并按加权分换算',advice.advice.subjects.join(',')==='经义'&&advice.advice.weak==='诗赋'&&Math.abs(advice.advice.mcqLoss-12/92*25)<1e-9&&advice.text.includes('3.3')&&advice.text.includes('策论 12.0'),advice);

let edge=await p.evaluate(()=>{const details=EXAM.detail,den=EXAM.mcqMax;EXAM.detail=[{t:'经义·默写',earn:0,max:10},{t:'时务·默写',earn:0,max:10}];EXAM.mcqMax=20;const tied=examStudyAdvice();EXAM.detail=[];const missing=examStudyAdviceHtml();EXAM.detail=[{t:'经义·默写',earn:20,max:20}];const perfect=examStudyAdviceHtml();EXAM.detail=details;EXAM.mcqMax=den;return {tied,missing,perfect};});
check('失分并列、旧明细缺失及默写全对均有准确提示',edge.tied.subjects.join(',')==='经义,时务'&&edge.missing.includes('明细不足')&&edge.perfect.includes('全部得分'),edge);
await fixture();let warnings=await p.evaluate(()=>{const out=[];for(const [hp,mood] of [[6,6],[5,6],[6,5],[1,1]]){S.tipo=hp;S.xinjing=mood;const before=JSON.stringify(S);render();out.push({hp,mood,text:document.querySelector('.vital-warning')?.innerText||'',unchanged:before===JSON.stringify(S)});}S.tipo=10;S.xinjing=10;render();return {out,recovered:!document.querySelector('.vital-warning')};});
check('低值5点提醒、6点不提醒、恢复后消失且不改变状态',!warnings.out[0].text&&warnings.out[1].text.includes('体魄仅剩 5')&&warnings.out[2].text.includes('心境仅剩 5')&&warnings.out[3].text.includes('心境仅剩 1')&&warnings.out.every(x=>x.unchanged)&&warnings.recovered,warnings);
await p.evaluate(()=>{S.tipo=4;S.xinjing=3;render();});
await fixture();await p.evaluate(()=>{S.rank=5;startCareer();});art=await loadedArt();check('仕途横幅',art.loaded&&art.src.endsWith('career.webp'),art);
await p.evaluate(()=>{S.tipo=3;render();});check('仕途也显示危急提醒',await p.locator('.vital-warning').count()===1);
await p.evaluate(()=>endGame('清官致仕','回归测试'));art=await loadedArt();check('结局横幅在文字上方，终局不显示危急提醒',art.loaded&&art.src.endsWith('homecoming.webp')&&await p.locator('.vital-warning').count()===0,art);
await p.locator('#btnHall3').click();art=await loadedArt('#modalroot img.scene-art');check('功名录横幅',art.loaded&&art.src.endsWith('hall-of-fame.webp'),art);await p.getByRole('button',{name:'关闭',exact:true}).click();
await fixture();const before=await p.evaluate(()=>{S.talent=TALENTS[0];const raw=JSON.stringify({version:2.4,S,C:null});localStorage.setItem(SAVE_KEY,raw);return {age:S.age,prof:S.prof,money:S.yinliang};});await p.reload();await p.getByRole('button',{name:'继续上一世'}).click();const after=await p.evaluate(()=>({age:S.age,prof:S.prof,money:S.yinliang,talent:S.talent,key:SAVE_KEY}));
check('旧v2.4存档迁移保持属性、存档键和天赋兼容',before.age===after.age&&before.money===after.money&&JSON.stringify(before.prof)===JSON.stringify(after.prof)&&after.talent==='guomu'&&after.key==='keju_lianjie_save_v1',{before,after});
await p.locator('#btnExam').click();await p.locator('[data-opt]').first().click();const examBefore=await p.evaluate(()=>({qi:EXAM.qi,earned:EXAM.mcqEarn,answered:EXAM.answered,focus:EXAM.exam.focusSub}));await p.reload();await p.getByRole('button',{name:'继续上一世'}).click();const examAfter=await p.evaluate(()=>({qi:EXAM.qi,earned:EXAM.mcqEarn,answered:EXAM.answered,focus:EXAM.exam.focusSub}));
check('考试封卷后刷新可续考，横幅不影响计分',JSON.stringify(examBefore)===JSON.stringify(examAfter)&&await p.locator('#btnNextQ').count()===1,{examBefore,examAfter});
for(const width of [320,390,1280]){await p.setViewportSize({width,height:844});const x=await p.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));check('页面无横向溢出 '+width,x.scroll<=x.width+1,x);}
const failed=await c.newPage();failed.on('pageerror',e=>errors.push(e.message));await failed.route('**/assets/images/**',r=>r.abort());await failed.goto(base);await failed.waitForFunction(()=>{const img=document.querySelector('img.scene-art');return img&&img.hidden;});let failure=await failed.locator('img.scene-art').evaluate(el=>({display:getComputedStyle(el).display,hidden:el.hidden}));await failed.getByRole('button',{name:'开启新的一生'}).click();check('首图请求失败时隐藏，游戏仍可开始',failure.hidden&&failure.display==='none'&&await failed.locator('[data-org]').count()===6,failure);
await failed.evaluate(()=>{newGame();S.origin=ORIGINS[1];Object.assign(S,S.origin.init);S.talent='wengu';S.phase='life';assignExamMeta();startExam(EXAMS[0]);});await failed.waitForFunction(()=>document.querySelector('img.scene-art')?.hidden);await failed.locator('[data-opt]').first().click();check('考试图加载失败仍可答题',await failed.locator('#btnNextQ').count()===1);
await failed.close();check('无页面脚本异常',errors.length===0,errors);
return {tests,errors,scope:'隔离浏览器上下文、定向角色与失败请求注入；不是真人通关或完整难度重测。'};
}finally{await c.close();}
}
