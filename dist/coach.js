const taskStart = Date.parse('2026-12-11T19:00:00+08:00');
const tasks = [
  {key:'careful',title:'仔细阅读',slot:'19:00–20:36',from:0,to:96,weight:40,goal:40,action:'drill:careful',tip:'做 4 轮双篇限时阅读，用剩余 16 分钟复盘错题。'},
  {key:'matching',title:'长篇匹配',slot:'20:36–21:36',from:96,to:156,weight:25,goal:30,action:'drill:matching',tip:'做 3 篇匹配，每篇 15 分钟，剩余 15 分钟回看关键词。'},
  {key:'writing',title:'作文与翻译',slot:'21:36–22:24',from:156,to:204,weight:20,goal:10,action:'writingBlock',tip:'先做 8 道作文审题，之后写 2 篇翻译。'},
  {key:'listen',title:'听力',slot:'22:24–23:00',from:204,to:240,weight:15,goal:12,action:'listeningBlock',tip:'练 12 道听力题，复听答错句子。'}
];
const causes = {
  vocab:'词汇不认识', locate:'定位错误', synonym:'同义替换没认出', grammar:'长难句看不懂',
  writing:'审题错误', inference:'推断超出原文', listen:'没听出关键信息', other:'其他'
};
const causeActions = {vocab:'causePractice:vocab',locate:'focus:D',synonym:'focus:S',grammar:'causePractice:grammar',
  writing:'practice:write',inference:'focus:I',listen:'listeningBlock',other:'redo'};
const writingTerms = new Set([
  'assess','perspective','priority','illustrate','propose','practical','appropriate','distinguish','evaluate','facilitate',
  'implement','interpret','justify','preserve','recommend','reinforce','relevant','verify','sustainable','address','contribute to'
]);

function taskKey(q) {
  if(q.kind==='careful'||q.kind==='attitude') return 'careful';
  if(q.kind==='matching') return 'matching';
  if(q.cat==='write'||q.cat==='translate') return 'writing';
  return q.cat==='listen'?'listen':null;
}
function noteSprint(q) {
  if(session?.trackSprint || (Date.now()>=taskStart && Date.now()<taskStart+240*60000)){
    if(taskKey(q)) state.sprintSeen[q.id]=true;
  }
}
function taskCount({key}) {
  const items=bank.filter(q=>taskKey(q)===key && state.sprintSeen[q.id]);
  if(key==='writing') return Math.min(8,items.filter(q=>q.cat==='write').length)+Math.min(2,items.filter(q=>q.cat==='translate').length);
  return items.length;
}
function activeTask(now=Date.now()) {
  const minute=(now-taskStart)/60000;
  return tasks.find(task=>minute>=task.from && minute<task.to);
}
function recommendation() {
  const counts={};
  for(const q of pending().filter(taskKey)){
    const cause=get(q.id).cause;
    if(Object.hasOwn(causes,cause)) counts[cause]=(counts[cause]||0)+1;
  }
  const top=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0];
  if(top) return {action:causeActions[top],text:`待复习题里「${causes[top]}」最多（${counts[top]} 题）。`};
  const types=['D','M','I','A','S'].map(type=>({
    type,count:pending().filter(q=>q.focus?.type===type).length
  })).sort((a,b)=>b.count-a.count);
  if(types[0].count) return {action:'focus:'+types[0].type,text:`待复习的阅读题中，${readingTypes[types[0].type]}最多。`};
  const weak=tasks.map(task=>{
    const items=bank.filter(q=>taskKey(q)===task.key);
    const count=items.reduce((sum,q)=>sum+get(q.id).attempts,0);
    const rate=accuracy(items);
    return {...task,count,rate,need:rate===null?0:(100-rate)*task.weight};
  }).filter(task=>task.count>=3 && task.rate<75).sort((a,b)=>b.need-a.need)[0];
  if(weak) return {action:weak.action,text:`${weak.title}是当前优先补练项，练习正确率 ${weak.rate}%。`};
  return {action:'drill:careful',text:'先做两篇仔细阅读。做完先复盘错题的位置和同义替换。'};
}
function sprintDashboard(full=false) {
  const next=recommendation();
  const active=activeTask();
  const done=tasks.reduce((sum,task)=>sum+Math.min(taskCount(task),task.goal)/task.goal*task.weight,0);
  return `<section class="panel"><h2>${full?'今晚冲刺 · 4 小时':'今晚 19:00–23:00 · 冲刺进度'}</h2>
  <p>完成度 <strong>${Math.floor(done)}%</strong><span data-sprint-phase>${active?' · 当前时段 '+active.title:''}</span> <span class="muted">北京时间</span></p>
  <progress max="100" value="${done}" aria-label="今晚冲刺完成度"></progress>
  ${tasks.map(task=>{
    const count=taskCount(task);
    const rate=accuracy(bank.filter(q=>taskKey(q)===task.key));
    return `<div class="sprint-task"><div class="row between"><strong>${task.title} · ${task.weight}%</strong><span>${task.slot}</span></div>
      <p class="muted">完成 ${Math.min(count,task.goal)}/${task.goal} 题 · 练习正确率 ${rate===null?'—':rate+'%'}</p>
      ${full?`<p>${task.tip}</p>${button(task.action,count?'继续'+task.title:'开始'+task.title,active===task?'primary':'')}`:''}
      </div>`;
  }).join('')}<p><strong>下一步</strong>　${next.text}</p>
  ${full&&!tasks.some(task=>task.action===next.action)?button(next.action,'练习建议专项','primary full'):''}</section>`;
}
function sprintMenu(){
  show('sprint',sprintDashboard(true)+`<section class="panel"><div class="actions">${button('errors','复盘错题')}${button('sources','官方样卷与资料')}</div></section>`);
  const phase=activeTask();
  timer=setInterval(()=>{
    if(activeTask()!==phase) sprintMenu();
  },30000);
}

function readingGroupPool(mode) {
  const groups=new Map();
  for(const q of builtIn){
    if(q.kind!==mode || !q.fresh) continue;
    if(!groups.has(q.groupId)) groups.set(q.groupId,[]);
    groups.get(q.groupId).push(q);
  }
  return [...groups.values()].filter(group=>group.length===(mode==='careful'?5:10));
}
function chooseReadingGroups(mode) {
  const score=group=>group.reduce((sum,q)=>sum+Number(!state.sprintSeen[q.id])*100+Number(!get(q.id).attempts)*10-Number(get(q.id).attempts),0);
  return readingGroupPool(mode).sort((a,b)=>score(b)-score(a)).slice(0,mode==='careful'?2:1).flat();
}
function beginDrill(mode) {
  const old=state.drills[mode];
  if(old && !old.completed && old.deadline<=Date.now()){
    return finishDrill(mode);
  }
  if(!old || old.completed){
    const items=chooseReadingGroups(mode);
    state.drills[mode]={ids:items.map(q=>q.id),index:0,answers:{},deadline:Date.now()+(mode==='careful'?20:15)*60000};
    save();
  }
  const round=state.drills[mode];
  start(round.ids.map(id=>questionsById.get(id)),mode==='careful'?'仔细阅读限时':'长篇匹配限时',false,
    {drill:mode,trackSprint:view==='sprint' || round.trackSprint});
  if(session.trackSprint && !round.trackSprint){round.trackSprint=true;save();}
}
function finishDrill(mode) {
  const round=state.drills[mode];
  if(!round) return readingMenu();
  round.completed=true;
  save();
  const items=round.ids.map(id=>questionsById.get(id));
  const done=items.filter(q=>Object.hasOwn(round.answers,q.id));
  const correct=done.filter(q=>round.answers[q.id]===q.answer);
  const label=mode==='past'?'历年卷限时':mode==='careful'?'仔细阅读':'长篇匹配';
  const wrong=done.filter(q=>round.answers[q.id]!==q.answer);
  const skipped=items.filter(q=>!Object.hasOwn(round.answers,q.id));
  show('drillDone',`<section class="panel"><h1>${label} · 本轮结果</h1>
    <p>答对 <strong>${correct.length}/${items.length}</strong> · 已答 ${done.length} 题 · 未答 ${skipped.length} 题</p>
    <p>已答题正确率 ${done.length?Math.round(correct.length/done.length*100)+'%':'—'}</p>
    <div class="actions">${mode==='past'?button('exam','回真题题库','primary'):button('drill:'+mode,'开始下一组','primary')}${button('errors','打开错题本')}${button('sprint','回今晚计划')}</div>
    ${wrong.length?`<details><summary>本轮错题 · ${wrong.length}</summary>${wrong.map(q=>linkedQuestion(q,'')).join('')}</details>`:''}
    ${skipped.length?`<details><summary>未答题 · ${skipped.length}</summary>${skipped.map(q=>linkedQuestion(q,'')).join('')}</details>`:''}</section>`);
}
function drillNav() {
  if(!session.drill) return '';
  const round=state.drills[session.drill];
  return `<div class="question-jump" aria-label="跳转到题目">${session.items.map((q,i)=>{
    const done=Object.hasOwn(round.answers,q.id);
    return `<button class="${done?'answered':''}" aria-label="第 ${i+1} 题${done?'，已答':''}" ${i===session.index?'aria-current="step"':''} data-action="jump:${i}">${i+1}</button>`;
  }).join('')}</div>`;
}
function jumpQuestion(index) {
  if(!session?.drill || !Number.isInteger(index) || index<0 || index>=session.items.length) return;
  state.drills[session.drill].index=index;
  save();
  question();
}
function timedClock() {
  const round=state.drills[session.drill];
  const remaining=Math.max(0,Math.ceil((round.deadline-Date.now())/1000));
  if(!remaining) return finishDrill(session.drill);
  document.querySelector('#clock').textContent=`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`;
}
function focusPractice(type) {
  const pool=bank.filter(q=>q.focus?.type===type);
  start(ordered(pool).slice(0,12),type==='S'?'阅读同义替换':readingTypes[type]);
}
function writingBlock() {
  const select=(cat,count)=>ordered(bank.filter(q=>q.cat===cat))
    .sort((a,b)=>Number(!!state.sprintSeen[a.id])-Number(!!state.sprintSeen[b.id])).slice(0,count);
  start([...select('write',8),...select('translate',2)],'今晚作文与翻译',false,{trackSprint:true});
}
function listeningBlock() {
  const pool=bank.filter(q=>q.cat==='listen'&&q.fresh);
  const items=[...pool].sort((a,b)=>Number(!!state.sprintSeen[a.id])-Number(!!state.sprintSeen[b.id])||get(a.id).attempts-get(b.id).attempts);
  start(items.slice(0,12),'今晚听力',false,{trackSprint:true});
}
function causePicker(q) {
  const current=get(q.id).cause;
  return `<label for="mistakeCause">这题为什么做错</label>
    <select id="mistakeCause"><option value="">选择错因</option>${Object.entries(causes).map(([key,label])=>`<option value="${key}" ${current===key?'selected':''}>${label}</option>`).join('')}</select>`;
}
function savedTerm(word,meaning) {
  return state.savedTerms.some(term=>term.word===word && term.meaning===meaning);
}
function toggleTerm(index) {
  const pair=session.items[session.index].keywords?.[index];
  if(!pair) return;
  const [word,meaning]=pair;
  const stored=savedTerm(word,meaning);
  state.savedTerms=stored ? state.savedTerms.filter(term=>term.word!==word||term.meaning!==meaning)
    : [...state.savedTerms,{word,meaning}];
  save();
  const control=document.querySelector(`[data-action="term:${index}"]`);
  control.setAttribute('aria-pressed',String(!stored));
  control.textContent=stored?'收藏生词':'已收藏';
}
function openPassage(index) {
  const passage=document.querySelector('#readingPassage');
  if(!passage) return;
  passage.open=true;
  const target=index==='evidence' ? document.querySelector('#evidence') :
    Number.isInteger(Number(index)) ? document.getElementById('para-'+Number(index)) : passage;
  (target||passage).scrollIntoView({block:'start'});
}
function highlightedParagraph(q,text,index,answered) {
  if(!answered || index!==q.location) return safe(text);
  if(q.evidence){
    const start=text.indexOf(q.evidence);
    if(start>=0) return safe(text.slice(0,start))+`<mark id="evidence">${safe(q.evidence)}</mark>`+safe(text.slice(start+q.evidence.length));
  }
  if(!q.focus) return `<mark id="evidence">${safe(text)}</mark>`;
  const selected=new Set(q.focus.evidenceIndices);
  return splitSentences(text).map((sentence,i)=>selected.has(i)
    ? `<mark${i===q.focus.evidenceIndices[0]?' id="evidence"':''}>${safe(sentence)}</mark>`
    : safe(sentence)).join(' ');
}
function readingPassage(q,answered) {
  return `<details id="readingPassage" open><summary>阅读原文</summary>
    <div class="paragraph-jump" aria-label="原文和题目导航">${button('backQuestion','去题目')}${q.paragraphs.map((_,i)=>button('paragraph:'+i,alphabet[i]+' 段')).join('')}</div>
    <div class="passage">${q.paragraphs.map((p,i)=>`<p id="para-${i}" lang="en"><strong>${alphabet[i]}.</strong> ${highlightedParagraph(q,p,i,answered)}</p>${q.past&&answered&&state.examBilingual&&q.paragraphTranslations[i]?`<p class="muted">${safe(q.paragraphTranslations[i])}</p>`:''}`).join('')}</div>
    ${button('backQuestion','回到题目','full')}</details>`;
}
function evidenceNotes(q) {
  if(!Number.isInteger(q.location)) return q.past?'<p>尚无可核对的原文定位。</p>':'';
  const evidence=q.focus ? splitSentences(q.paragraphs[q.location]).filter((_,i)=>q.focus.evidenceIndices.includes(i)).join(' ') : '';
  return `<div class="evidence"><h3>原文定位 · ${alphabet[q.location]} 段</h3>
    ${evidence?`<p lang="en"><mark>${safe(evidence)}</mark></p>`:''}
    <h3>${q.focus?.type==='I'||q.focus?.type==='M'||q.focus?.type==='A'?'原文依据与选项':'关键词与同义替换'}</h3>
    ${q.focus?`<p lang="en"><strong>${safe(q.focus.original)}</strong> → <strong>${safe(q.focus.equivalent)}</strong></p>`:`<p>题句 <strong lang="en">${safe(q.prompt)}</strong></p>`}
    ${q.synonym?`<p>${safe(q.synonym)}</p>`:''}
    ${q.optionsReasons[q.answer]?`<p>${safe(q.optionsReasons[q.answer])}</p>`:''}${button('paragraph:evidence','跳回高亮原文')}</div>`;
}

const writingSignals = [
  [/for and against|advantages and disadvantages|one advantage and one challenge/i,'正反两面都要覆盖'],
  [/whether|to what extent/i,'判断是否或在多大程度上成立'],
  [/give (your )?reasons|explain why/i,'说明原因或给出论据'],
  [/illustrate|include (a|one) concrete example|give (an|one) example/i,'用例子把观点说具体'],
  [/propose|suggest|recommend/i,'提出具体做法或建议'],
  [/describe/i,'交代对象、情境或经历'],
  [/compare|contrast/i,'按同一维度对比'],
  [/a notice/i,'通知要核对活动、时间地点和参与方式'],
  [/an email|a letter/i,'邮件或信件要核对收件人和写信目的'],
  [/explain how|explaining how/i,'说明具体过程或方法']
];
function writingNotes(q) {
  const signals=writingSignals.flatMap(([pattern,meaning])=>{
    const found=q.prompt.match(pattern);
    return found ? [`<li><strong lang="en">${safe(found[0])}</strong>　${meaning}</li>`] : [];
  });
  const key=signals.length?`<ul>${signals.join('')}</ul>`:`<p>${safe(q.optionsReasons[q.answer])}</p>`;
  return `<section class="evidence"><h3>审题关键词与任务</h3>${key}${button('template','查看套用模板与范文')}</section>`;
}
