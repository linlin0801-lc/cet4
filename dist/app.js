const app = document.querySelector('#app');
const exam = Date.parse('2026-12-12T09:00:00+08:00');
const categories = Object.keys(labels);
const base = [35,30,15,15,5];
const storeKey = 'cet4-sprint-v1';
const empty = {items:{}, drafts:{}, mock:null, favorites:[], custom:[]};
let state;
try { state = {...empty,...JSON.parse(localStorage.getItem(storeKey))}; } catch { state = empty; }
let session = null;
let view = 'home';
let timer;
const button = (action, label, cls='') => `<button class="${cls}" data-action="${action}">${label}</button>`;
const safe = value => String(value ?? '').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let bank, questionsById;
function indexBank() {
  bank = [...builtIn,...state.custom];
  questionsById = new Map(bank.map(q=>[q.id,q]));
}
indexBank();
let migrated=false;
for(const stats of Object.values(state.items)){
  if(!stats.misses || Object.hasOwn(stats,'streak')) continue;
  // Cleared v1 errors establish only one consecutive correct attempt.
  stats.streak=stats.due ? 0 : 1;
  stats.due=stats.due || 1;
  migrated=true;
}
const get = id => state.items[id] || {attempts:0, right:0, misses:0, due:0,streak:0};
const accuracy = items => {
  const total = items.reduce((sum,q)=>sum+get(q.id).attempts,0);
  const right = items.reduce((sum,q)=>sum+get(q.id).right,0);
  return total ? Math.round(right/total*100) : null;
};
const pending = () => bank.filter(q=>get(q.id).due).sort((a,b)=>get(b.id).misses-get(a.id).misses);
function save() {
  try { localStorage.setItem(storeKey,JSON.stringify(state)); return true; }
  catch { document.querySelector('#offline').textContent = '本机存储不可用'; return false; }
}
function record(q, right) {
  const old = get(q.id);
  const streak = right ? (old.due ? (old.streak || 0)+1 : old.streak || 0) : 0;
  state.items[q.id] = {
    ...old, attempts:old.attempts+1, right:old.right+Number(right), misses:old.misses+Number(!right), streak,
    due:right ? (streak>=3 ? 0 : old.due) : Date.now(),
    lastWrong:right ? old.lastWrong || old.due || 0 : Date.now()
  };
  save();
}
function distribution() {
  const weights = categories.map((cat,i)=>{
    const items = bank.filter(q=>q.cat===cat);
    const observed = accuracy(items);
    return base[i]*(observed===null ? 1 : .65+(100-observed)/100);
  });
  const total = weights.reduce((sum,n)=>sum+n,0);
  const normalized = weights.map(n=>n/total*100);
  const rounded = normalized.map(Math.floor);
  const remainder = 100-rounded.reduce((sum,n)=>sum+n,0);
  normalized.map((n,i)=>i).sort((a,b)=>(normalized[b]-rounded[b])-(normalized[a]-rounded[a]))
    .slice(0,remainder).forEach(i=>rounded[i]++);
  return rounded;
}
function countdown() {
  const minutes = Math.ceil((exam-Date.now())/60000);
  if(minutes<=0) return '考试时间已到';
  if(minutes>=2880) return `还有 ${Math.floor(minutes/1440)} 天 ${Math.floor(minutes%1440/60)} 小时`;
  return `不足 48 小时 · ${Math.floor(minutes/60)} 小时 ${minutes%60} 分`;
}
function show(next, html, move=true) {
  clearInterval(timer);
  view=next;
  app.innerHTML=html;
  document.querySelectorAll('nav button').forEach(b=>{
    if(b.dataset.action===next) b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
  });
  if(move){ window.scrollTo(0,0); app.focus({preventScroll:true}); }
}
function home() {
  const seen = bank.filter(q=>get(q.id).attempts).length;
  const score = accuracy(bank);
  const plan = distribution();
  const minutesLeft = Math.max(0, Math.floor((exam-Date.now())/60000));
  const budget = Math.min(240,Math.floor(minutesLeft/4));
  const budgetMinutes = plan.map(p=>Math.floor(p*budget/100));
  budgetMinutes[plan.indexOf(Math.max(...plan))] += budget-budgetMinutes.reduce((sum,n)=>sum+n,0);
  show('home',`<section class="hero"><p class="tag">目标 425 · 考前抢分模式</p><p>距离考试</p><h1 class="deadline">${countdown()}</h1><p>优先掌握高频考点，集中练习拿分。</p>${button('start','立即刷题','full')}</section>
  <section class="panel stats" aria-label="学习进度"><span><b>${seen}/${bank.length}</b>刷题进度</span><span><b>${score===null?'—':score+'%'}</b>正确率</span><span><b>${pending().length}</b>待复习错题</span></section>
  <section class="panel"><h2>建议复习时间分配</h2><p class="muted">${budget ? `建议安排约 ${budget} 分钟，比例随答题结果更新。` : '以下比例会随答题结果更新。'}</p>${categories.map((cat,i)=>`<div class="plan"><span>${labels[cat]}</span><progress value="${plan[i]}" max="100" aria-label="${labels[cat]} ${plan[i]}%"></progress><strong>${plan[i]}%</strong></div>${budget ? `<small>约 ${budgetMinutes[i]} 分钟</small>` : ''}`).join('')}</section>
  <section class="panel"><h2>训练入口</h2><div class="grid">${[['vocab','高频刷题'],['listen','听力专项'],['write','作文审题'],['errors','错题重练'],['quick','考前速记'],['mock','限时模拟'],['read','阅读专项'],['translate','翻译专项'],['bed','睡前复习'],['sources','真题与官方资料']].map(([a,b])=>button(a,b,'shortcut')).join('')}</div></section>
  <p class="footer muted">原创四级模拟 · 考试倒计时按北京时间 12 月 12 日 09:00 计算</p>`);
  timer=setInterval(()=>{ const display=document.querySelector('.deadline'); if(display) display.textContent=countdown(); },15000);
}
function ordered(items) {
  return [...items].sort((a,b)=>Number(Boolean(get(b.id).due))-Number(Boolean(get(a.id).due)) ||
    Number(Boolean(get(a.id).attempts))-Number(Boolean(get(b.id).attempts)) || get(b.id).misses-get(a.id).misses);
}
function start(items,title,mock=false) {
  if(!items.length || !items[0]) return;
  session={items,title,index:0,attempts:0,right:0,response:null,mock,added:new Set()};
  question();
}
function mockMenu() {
  if(state.mock && state.mock.deadline<=Date.now()) return results();
  show('mock',`<section class="panel"><h1>限时模拟</h1><p>15 分钟完成 20 道客观题，训练阅读、听力、词汇和审题。到时自动交卷，未答计入失分。听力播放计入时间。</p><p class="muted">只含客观训练题，分数为 710 分制非官方练习折算。作文成文和翻译不计入。</p>${button('mockStart',state.mock?'继续模拟':'开始模拟','primary full')}${state.mock?button('finishMock','提前交卷','full'):''}</section>`);
}
function mockStart() {
  if(!state.mock){
    const ids = ['l0-0','l0-1','l2-0','l2-1','l4-0','l4-1','r0-0','r0-1','r0-2','r2-0','r2-2','r2-3','r2-4','r2-1','v3','v15','v42','w6','w10','w22'];
    state.mock={ids,index:0,answers:{},deadline:Date.now()+15*60000};
    save();
  }
  if(state.mock.deadline<=Date.now()) return results();
  start(state.mock.ids.map(id=>questionsById.get(id)),'限时模拟',true);
}
function results() {
  if(!state.mock) return mockMenu();
  const {ids,answers}=state.mock;
  const items=ids.map(id=>questionsById.get(id));
  const rows=categories.map(cat=>{
    const group=items.filter(q=>q.cat===cat);
    return {cat,total:group.length,right:group.filter(q=>answers[q.id]===q.answer).length};
  }).filter(row=>row.total);
  const right=rows.reduce((sum,row)=>sum+row.right,0);
  const weakest=[...rows].sort((a,b)=>a.right/a.total-b.right/b.total)[0];
  state.mock=null;
  save();
  show('mock',`<section class="panel"><h1>模拟结果</h1><p><strong>${Math.round(710*right/items.length)} / 710</strong> · 非官方练习折算</p><p>${right} / ${items.length} 题正确，作答 ${Object.keys(answers).length} 题。</p>${rows.map(r=>`<p>${labels[r.cat]}　${r.right}/${r.total} · ${Math.round(100*r.right/r.total)}%</p>`).join('')}<p>本次优先补练：${labels[weakest.cat]}。</p><div class="actions">${button(weakest.cat,'继续专项','primary')}${button('errors','复习错题')}${button('home','回到首页')}</div></section>`);
}
function clock() {
  const seconds=Math.max(0,Math.ceil((state.mock.deadline-Date.now())/1000));
  if(!seconds) return results();
  const el=document.querySelector('#clock');
  if(el) el.textContent=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
}
function question(move=true) {
  if(session.mock){
    if(state.mock.deadline<=Date.now() || state.mock.index>=session.items.length) return results();
    session.index=state.mock.index;
    const id=session.items[session.index].id;
    session.response=Object.hasOwn(state.mock.answers,id) ? state.mock.answers[id] : null;
  }
  const q=session.items[session.index];
  const response=session.response;
  const answered=response!==null;
  const audio=q.audio ? `<audio controls preload="none" src="${safe(q.audio)}" aria-label="${safe(q.title || q.prompt)}音频"></audio>`
    : q.cat==='vocab' || q.script ? button('speak','播放发音')+'<span id="speechStatus" class="muted" role="status"></span>' : '';
  const intro=q.cat==='listen'
    ? `<p class="muted">先预读选项，再播放音频。</p>${q.audio?'<label for="speed">播放倍速 </label><select id="speed"><option value="0.75">0.75×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option></select>':''}${audio}`
    : q.paragraphs ? `<details open><summary>阅读原文</summary><div class="passage">${q.paragraphs.map((p,i)=>`<p lang="en">${alphabet[i]}. ${answered && i===q.location ? `<mark>${safe(p)}</mark>` : safe(p)}</p>`).join('')}</div></details>`
    : q.cat==='vocab' ? `${audio}<p class="muted">${safe(q.instruction || '选出正确选项。')}</p>` : '';
  const options=q.options ? q.options.map((option,i)=>`<button lang="${q.optionLang}" ${answered?'disabled':''} class="option ${answered&&i===q.answer?'right':answered&&i===response?'wrong':''}" data-action="answer:${i}">${alphabet[i]}. ${safe(option)}</button>`).join('') : '';
  const draft = q.cat==='translate' ? `<label for="draft">写下你的译文</label><textarea id="draft" data-draft="${safe(q.id)}" placeholder="输入英文译文，也可先在心里翻译"></textarea>` : '';
  const right= q.options ? response===q.answer : response==='know';
  const reasons=q.options ? `<section class="analysis"><h3>逐项解析</h3>
    <p><strong>题干中译</strong>　${safe(q.promptZh)}</p>
    <ol class="explanations">${q.options.map((option,i)=>`<li><strong>${alphabet[i]}. ${safe(q.optionsZh[i])} · ${i===q.answer?'正确':'错误'}</strong><p>${safe(q.optionsReasons[i])}</p></li>`).join('')}</ol></section>` : '';
  const readingNotes=q.paragraphs ? `<p>答案定位　${alphabet[q.location]} 段</p>
    <details><summary>全文翻译</summary>${q.paragraphTranslations.map((p,i)=>`<p>${alphabet[i]}. ${safe(p)}</p>`).join('')}</details>
    ${q.keywords?.length?`<details><summary>重点单词与短语</summary><ul>${q.keywords.map(([word,meaning])=>`<li><strong lang="en">${safe(word)}</strong>　${safe(meaning)}</li>`).join('')}</ul></details>`:''}
    ${q.sentence?`<details><summary>长难句解析</summary><p lang="en">${safe(q.sentence)}</p><p>${safe(q.grammar)}</p></details>`:''}` : '';
  const feedback=answered ? `<div id="feedback" tabindex="-1" class="feedback ${response==='reveal'?'':right?'right':'wrong'}">
  <h3>${q.options ? right?'答对了':response==='unknown'?'已标为不认识':response==='know'?'已标为认识':'正确答案 '+alphabet[q.answer] : '参考译文'}</h3>
  ${q.model?`<p lang="en">${safe(q.model)}</p>`:''}${q.explanation?`<p>${safe(q.explanation)}</p>`:''}
  ${q.script?`<p>答案定位 <mark lang="en">${safe(q.location)}</mark></p><details><summary>听力原文与中文翻译</summary><p class="long" lang="en">${safe(q.script)}</p><p class="long">${safe(q.translation)}</p></details>`:''}
  ${readingNotes}${reasons}</div>`:'';
  const actions = q.cat==='translate' && response==='reveal'
    ? button('judge:know','掌握了','primary')+button('judge:unknown','还需练习')
    : answered ? button('next',session.index===session.items.length-1?'完成本轮':'下一题','primary full')
    : q.cat==='translate' ? button('judge:reveal','查看参考译文','primary full')
    : q.cat==='vocab'&&!session.mock&&!get(q.id).due ? button('judge:know','认识')+button('judge:unknown','不认识') : '';
  const favorite=state.favorites.includes(q.id);
  show('question',`<section class="panel"><div class="question-meta"><span>${session.title} · ${session.index+1}/${session.items.length}</span>${session.mock?'<strong id="clock" class="deadline"></strong>':`<span>${q.isPastExam?'用户导入真题':q.custom?'自建题':'原创练习'}</span>`}</div>
  ${q.title?`<h2>${safe(q.title)}</h2>`:''}${q.source?`<p class="muted source-link">来源　${q.sourceUrl?`<a href="${safe(q.sourceUrl)}" target="_blank" rel="noopener noreferrer">${safe(q.source)}</a>`:safe(q.source)}</p>`:''}
  <div class="row between"><span class="muted">${get(q.id).due?`待复习 · 连续答对 ${get(q.id).streak || 0}/3`:''}</span><button class="favorite" data-action="favorite" aria-pressed="${favorite}">${favorite?'已收藏':'收藏本题'}</button></div>
  ${intro}<p class="en" lang="${q.cat==='translate'?'zh-CN':'en'}"><strong>${safe(q.prompt)}</strong></p>${draft}${options}${feedback}<div class="actions">${actions}</div>
  ${session.mock?button('finishMock','提前交卷'):''}</section>`,move);
  const field=document.querySelector('#draft');
  if(field) field.value=state.drafts[q.id] || '';
  if(!move) {
    const feedbackPanel=document.querySelector('#feedback');
    feedbackPanel?.focus();
  }
  if(session.mock){clock(); if(view==='question') timer=setInterval(clock,250);}
}
function answer(response) {
  if(!session || view!=='question') return;
  if(session.mock && Date.now()>=state.mock.deadline) return results();
  if(session.response!==null && session.response!=='reveal') return;
  const q=session.items[session.index];
  session.response=response;
  if(response!=='reveal'){
    const right=response===q.answer || response==='know';
    if(session.mock) state.mock.answers[q.id]=response;
    record(q,right);
    session.attempts++;
    session.right+=Number(right);
    if(!right && !session.mock && q.cat==='vocab' && !session.added.has(q.id)){
      session.added.add(q.id);
      session.items.push(q);
    }
  }
  question(false);
}
function nextQuestion() {
  if(session.mock){state.mock.index++;save();return question();}
  session.index++;
  session.response=null;
  if(session.index<session.items.length) return question();
  show('done',`<section class="panel"><h1>本轮完成</h1><p>掌握或答对 ${session.right}/${session.attempts} 次 · 待复习 ${pending().length} 题</p><div class="actions">${button('start','继续刷题','primary')}${button('errors','只刷错题')}${button('home','回到首页')}</div></section>`);
}
function library() {
  show('all',`<section class="panel"><h1>专项训练</h1><div class="grid">${categories.map(cat=>button(cat,`${labels[cat]} · ${bank.filter(q=>q.cat===cat).length}题`,'shortcut')).join('')}${button('template','作文模板','shortcut')}${button('translateNotes','翻译句型','shortcut')}${button('mock','限时模拟','shortcut')}${button('sources','真题与官方资料','shortcut')}${button('import','添加题目','shortcut')}</div></section>
  <section class="panel"><h2>练习方式</h2><div class="grid">${button('fresh','新题优先','shortcut')}${button('random','随机刷题','shortcut')}${button('unlearned','未掌握词汇','shortcut')}${button('favorites','收藏题目','shortcut')}</div></section>`);
}
function readingMenu() {
  const options = [['careful','仔细阅读'],['matching','长篇匹配']];
  show('read',`<section class="panel"><h1>阅读专项</h1><div class="grid">${options.map(([kind,label])=>button('reading:'+kind,label,'shortcut')).join('')}</div></section>`);
}
function sources() {
  const syllabus='https://cet.neea.edu.cn/res/Home/1704/55b02330ac17274664f06d9d3db8249d.pdf';
  show('sources',`<section class="panel"><h1>真题与官方资料</h1>
    <p>教育部教育考试院发布的四级笔试样卷、参考答案和评分样例，可在联网时打开。</p>
    <div class="stack sources">
      <a href="${syllabus}#page=150" target="_blank" rel="noopener noreferrer">官方四级笔试样卷（2016 年修订版）</a>
      <a href="${syllabus}#page=162" target="_blank" rel="noopener noreferrer">官方样卷听力录音稿</a>
      <a href="${syllabus}#page=168" target="_blank" rel="noopener noreferrer">官方样卷参考答案</a>
      <a href="${syllabus}#page=202" target="_blank" rel="noopener noreferrer">官方作文评分样例</a>
      <a href="${syllabus}#page=208" target="_blank" rel="noopener noreferrer">官方翻译评分样例</a>
    </div>
    <p>内置题库为原创四级模拟题。如你有合法使用的真题，可在「添加题目」里录入题目、年份、场次和来源。导入后会显示「用户导入真题」。</p>
    ${button('import','添加有来源的题目','primary full')}</section>`);
}
function notes() {
  show('quick',`<section class="panel"><h1>考前速记</h1><div class="stack">
  <p><strong>阅读</strong>　先看题干，圈名词、时间、数字。定位后读前后一句，核对同义替换与范围。</p>
  <p><strong>听力</strong>　先扫选项差异。转折、改期和原因后面留意关键信息。</p>
  <p><strong>作文</strong>　先圈文体、主题、任务动词。whether 表示讨论是否；suggest ways 要交代做法。</p>
  <p><strong>翻译</strong>　先写主语、动词、宾语，再补时间、原因和目的。</p>
  </div><div class="actions">${button('template','作文模板')}${button('translateNotes','翻译句型')}</div></section>
  <section class="panel"><h2>高频词与替换</h2>${[1,4,8,11,12,13,15,18,22,25,26,30,32,39,42,46,50,51,53,57].map(i=>`<p><strong lang="en">${words[i][0]}</strong> · ${words[i][1]}<br><span class="muted" lang="en">${words[i][2]}</span></p>`).join('')}${button('vocab','开始词汇训练','primary full')}</section>`);
}
function templates() {
  show('template',`<section class="panel"><h1>作文模板与套用</h1>
  <details open><summary>议论文 · 观点、原因、结论</summary><p lang="en">In my view, [your position]. One reason is that [reason]. For example, [a concrete example]. Therefore, [conclusion or action].</p><p>第一句直答题目，第二句解释原因，第三句举一个具体例子。</p></details>
  <details><summary>建议类 · 问题、措施、预期结果</summary><p lang="en">Many students find it difficult to [problem]. To deal with this problem, they can [action 1]. It also helps to [action 2]. These steps can help them [result].</p></details>
  <details><summary>邮件 · 目的、细节、结束语</summary><p lang="en">Dear [name],<br>I am writing to [purpose]. [Add the date, location, reason or what you want the reader to do.] Thank you for your time.<br>Best regards,<br>[your name]</p><p>邀请用 invite you to，感谢用 thank you for，致歉用 apologize for。</p></details>
  <details><summary>通知 · 活动、时间地点、参与方式</summary><p lang="en">A [type of event] will be held at [place] on [date]. It will start at [time]. Anyone interested can [how to sign up]. Please bring [required items].</p></details>
  <details><summary>叙事 · 背景、经过、收获</summary><p lang="en">Last [time], I faced a challenge when [situation]. At first, [difficulty]. I decided to [action]. In the end, [result]. This experience taught me that [lesson].</p></details>
  <p>替换表达：important → essential（强调必不可少）；help → make it easier to；many → a growing number of（强调数量在增长）。</p></section>
  <section class="panel"><h2>套用练习</h2><p lang="en">Suggest ways for college students to manage their time effectively.</p><p>写出一个问题和两条措施。每条措施用一个具体动作。</p><label for="draft">我的作文草稿</label><textarea id="draft" data-draft="essay"></textarea>
  <details><summary>参考段落</summary><p lang="en">Many college students find it difficult to finish several assignments in the same week. To deal with this problem, they can list all deadlines on Sunday and start with the task that is due first. It also helps to turn off phone notifications while studying. These steps can help them use their time more effectively.</p></details>
  ${button('write','练习作文审题','primary full')}</section>`);
  document.querySelector('#draft').value=state.drafts.essay || '';
}
function translationNotes() {
  show('translateNotes',`<section class="panel"><h1>翻译基础句型</h1>${bank.filter(q=>q.cat==='translate').map(({title,prompt,model,explanation})=>`<details><summary>${safe(title || '翻译练习')}</summary><p>${safe(prompt)}</p><p lang="en">${safe(model)}</p><p>${safe(explanation)}</p></details>`).join('')}${button('translate','开始翻译','primary full')}</section>`);
}
function linkedQuestion(q, info) {
  return `<button class="option" data-action="single:${safe(q.id)}"><small>${labels[q.cat]}${info?' · '+info:''}</small><br>${safe(q.prompt)}</button>`;
}
function errors() {
  const items=pending();
  const history=bank.filter(q=>get(q.id).misses).sort((a,b)=>(get(b.id).lastWrong || get(b.id).due)-(get(a.id).lastWrong || get(a.id).due));
  show('errors',`<section class="panel"><h1>错题本</h1><p>${items.length?`待复习 ${items.length} 题，连续答对 3 次后标记为已掌握。`:'目前没有待复习错题。答错或标为不认识后会自动加入。'}</p>
  ${items.length?button('redo','只刷错题','primary full'):button('start','立即刷题','primary full')}
  ${items.map(q=>linkedQuestion(q,`累计错 ${get(q.id).misses} 次 · 连续答对 ${get(q.id).streak || 0}/3`)).join('')}</section>
  ${history.length?`<section class="panel"><details><summary>历史错题 · ${history.length} 题</summary>
  ${history.map(q=>linkedQuestion(q,`${get(q.id).due?'待掌握':'已掌握'} · 累计错 ${get(q.id).misses} 次`)).join('')}</details></section>`:''}`);
}
function favorites() {
  const items=state.favorites.map(id=>questionsById.get(id)).filter(Boolean);
  show('favorites',`<section class="panel"><h1>收藏题目</h1>${items.length
    ? button('favoritePractice','练习收藏','primary full')+items.map(q=>linkedQuestion(q,'')).join('')
    : '<p>答题时可点击「收藏本题」，在这里集中复习。</p>'}</section>`);
}
function toggleFavorite() {
  const q=session.items[session.index];
  const active=state.favorites.includes(q.id);
  state.favorites=active ? state.favorites.filter(id=>id!==q.id) : [...state.favorites,q.id];
  save();
  const control=document.querySelector('.favorite');
  control.setAttribute('aria-pressed',String(!active));
  control.textContent=active?'收藏本题':'已收藏';
}
function speak() {
  const status=document.querySelector('#speechStatus');
  const q=session.items[session.index];
  if(!('speechSynthesis' in window)) {status.textContent='此浏览器无法朗读。';return;}
  const utterance=new SpeechSynthesisUtterance(q.script || q.prompt);
  utterance.lang='en-US';
  utterance.onstart=()=>status.textContent='';
  utterance.onerror=()=>status.textContent='无法朗读，请检查设备英语语音是否可用。';
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}
function shuffle(items) {
  const copy=[...items];
  for(let i=copy.length-1;i>0;i--){
    const position=Math.floor(Math.random()*(i+1));
    [copy[i],copy[position]]=[copy[position],copy[i]];
  }
  return copy;
}
function freshBatch() {
  const unseen=bank.filter(q=>!get(q.id).attempts);
  const items=unseen.length ? unseen : bank;
  const picks=categories.flatMap(cat=>items.filter(q=>q.cat===cat)
    .sort((a,b)=>Number(Boolean(b.fresh))-Number(Boolean(a.fresh))).slice(0,3));
  start(picks,'新题优先');
}
function unlearned() {
  const items=ordered(bank.filter(q=>q.cat==='vocab'&&(get(q.id).due || !get(q.id).right)));
  if(items.length) start(items.slice(0,30),'未掌握词汇');
  else show('vocab',`<section class="panel"><h1>未掌握词汇</h1><p>词汇已全部练过，当前没有待掌握词汇。</p>${button('vocab','复习词汇','primary full')}</section>`);
}
document.addEventListener('click',event=>{
  const action=event.target.closest('button[data-action]')?.dataset.action;
  if(!action) return;
  const [name,value]=action.split(':');
  const routes={
    home,all:library,errors,quick:notes,template:templates,translateNotes:translationNotes,
    answer:()=>answer(Number(value)),judge:()=>answer(value),next:nextQuestion,
    redo:()=>start(ordered(pending()),'错题重练'),single:()=>start([questionsById.get(value)],view==='favorites'?'收藏题目':view==='import'?'自建题':'错题重练'),
    mock:mockMenu,mockStart,finishMock:results,
    sources, import:manageQuestions, favorites, favorite:toggleFavorite, fresh:freshBatch, unlearned, speak,
    random:()=>start(shuffle(bank).slice(0,15),'随机刷题'),
    favoritePractice:()=>start(state.favorites.map(id=>questionsById.get(id)).filter(Boolean),'收藏题目'),
    reading:()=>start(ordered(bank.filter(q=>q.kind===value)),value==='matching'?'长篇匹配':'仔细阅读'),
    start:()=>{
      const picks=categories.map((cat,i)=>({cat,weight:distribution()[i]})).sort((a,b)=>b.weight-a.weight);
      const items=picks.flatMap(({cat},i)=>ordered(bank.filter(q=>q.cat===cat)).slice(0,[3,3,2,1,1][i]));
      start(items,'立即刷题');
    },
    bed:()=>{
      const items=ordered(bank.filter(q=>q.cat==='vocab'||q.cat==='write'));
      start(items.slice(0,8),'睡前复习');
    }
  };
  if(categories.includes(name)){
    if(name==='read') return readingMenu();
    if(name==='write'||name==='translate'){
      const total=bank.filter(q=>q.cat===name).length;
      show(name,`<section class="panel"><h1>${labels[name]}</h1><p>${name==='write'?`${total} 道审题训练，覆盖议论文、建议、通知、邮件与叙事。`:`${total} 道翻译练习，先试译，再按参考译文自评。`}</p><div class="actions">${button('practice:'+name,'开始专项','primary')}${button(name==='write'?'template':'translateNotes',name==='write'?'作文模板':'基础句型')}</div></section>`);
    }else start(ordered(bank.filter(q=>q.cat===name)),labels[name]);
  }else if(name==='practice'&&categories.includes(value)) start(ordered(bank.filter(q=>q.cat===value)),labels[value]);
  else routes[name]?.();
});
document.addEventListener('change',event=>{
  if(event.target.id==='speed') document.querySelector('audio').playbackRate=Number(event.target.value);
});
document.addEventListener('input',event=>{
  const id=event.target.dataset.draft;
  if(id){state.drafts[id]=event.target.value;save();}
});
if(migrated) save();
home();
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready)
    .then(()=>{const indicator=document.querySelector('#offline');if(indicator.textContent==='四级48小时冲刺') indicator.textContent='离线题库已就绪';})
    .catch(()=>{document.querySelector('#offline').textContent='在线练习';});
}
