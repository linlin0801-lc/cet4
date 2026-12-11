const examFilter={year:'',month:'',set:'',part:''};
let examPreview=null;
let examSetup=null;
const examLabel = paper => `${paper.year} 年 ${paper.month} 月 · 第 ${paper.set} 套`;
const examLink = (href,label) => `<a href="${safe(href)}" target="_blank" rel="noopener noreferrer">${safe(label)}</a>`;
const paperMatches = paper => ['year','month','set'].every(key=>!examFilter[key] || String(paper[key])===examFilter[key]);
const examMatch = q => q.past && paperMatches(q.past)&&(!examFilter.part||examFilter.part===q.past.part);
const canPractice = q => !q.options || Number.isInteger(q.answer);
const fullAnalysis = q => !!(q.explanation && q.synonym && Number.isInteger(q.location) && q.keywords?.length &&
  q.optionsReasons?.length===q.options.length && q.optionsReasons.every(Boolean));
const examOptions = (name,items) => `<label>${{year:'年份',month:'月份',set:'套卷',part:'题型'}[name]}<select name="${name}"><option value="">全部</option>${items.map(([value,label])=>
  `<option value="${value}" ${String(value)===examFilter[name]?'selected':''}>${label}</option>`).join('')}</select></label>`;

function expandExamPapers(papers) {
  return papers.flatMap(paper=>paper.sections.flatMap((section,group)=>section.questions.map(q=>{
    const cat=section.part==='writing'?'write':'read';
    const options=section.part==='matching'?section.paragraphs.map((_,i)=>alphabet[i]+' 段'):q.options;
    return {...q,id:examQuestionId(paper,section.part,q.number),cat,kind:'past-exam',optionLang:section.part==='matching'?'zh-CN':'en',
      options,optionsZh:q.optionsZh||[],optionsReasons:q.optionsReasons||[],
      title:section.title,paragraphs:section.paragraphs,paragraphTranslations:section.paragraphTranslations||[],
      groupId:examPaperId(paper)+'-'+group,source:paper.source,sourceUrl:paper.sourceUrl,custom:true,
      past:{year:paper.year,month:paper.month,set:paper.set,part:section.part,confirmed:q.confirmedAnswer===true}
    };
  })));
}
function examDesk() {
  const records=bank.filter(examMatch);
  const ready=records.filter(canPractice);
  const graded=ready.filter(q=>q.options);
  const review=ready.filter(q=>get(q.id).due);
  const years=[...new Set([...examCatalog.map(x=>x.year),...state.pastPapers.map(x=>x.year)])].sort((a,b)=>b-a);
  const existing=state.drills.past&&!state.drills.past.completed;
  const cards=examCatalog.filter(paperMatches).map(paper=>{
    const links=paper.links;
    return `<article class="exam-card"><h3>${examLabel(paper)}</h3><div class="row">
    ${links.nju?examLink(links.nju+(examFilter.part==='writing'?'#writing':examFilter.part?'#reading':''),'南大原题与 PDF'):''}
    ${links.guojiya?examLink(links.guojiya,'过级鸭原题')+examLink(links.guojiya+'?layout=pdf','PDF 预览')+examLink(links.guojiya+'/answers','参考答案'):''}
    ${links.burning?examLink(links.burning,'英语真题在线'):''}</div>
    ${button('examImport:'+examPaperId(paper),'导入我的副本')}</article>`;
  }).join('');
  const info=records.length?`<p>本机 ${records.length} 题 · 可练 ${ready.length} 题 · 待练错题 ${review.length} 题 · 阅读完整解析 ${graded.filter(fullAnalysis).length} 题</p>`:
    '<p>选一套原题在线看，或下载合法取得的原卷和答案文件后导入。个人题库现在为空。</p>';
  show('exam',`<section class="panel"><h1>历年真题</h1>
    <form id="examFilters" class="exam-filters">
    ${examOptions('year',years.map(y=>[y,y+' 年']))}${examOptions('month',[3,6,9,12].map(m=>[m,m+' 月']))}
    ${examOptions('set',[1,2,3,4,5].map(n=>[n,'第 '+n+' 套']))}${examOptions('part',Object.entries(examParts))}
    </form>${info}
    ${records.length?'':`<p><strong>先练 2026 年 6 月第 1 套</strong>。在南大页面下载真题和答案解析两个 PDF，导入后自动匹配 20 道阅读题的原创逐项讲解。</p>
      <div class="row">${examLink('https://eol.nju.edu.cn/cet4/papers/202606-1.html','下载该卷的两个 PDF')}${button('examImport:2026-06-1','导入第 1 套')}</div>`}
    <div class="actions">
    ${button('examImport','导入 PDF / TXT / JSON','primary')}${ready.length?button('examNew','优先练未做'):''}
    ${graded.length?button('examRandom','随机组卷')+button('examTimed',existing?'续做真题限时':'限时组卷'):existing?button('examTimed','续做真题限时'):''}
    ${review.length?button('examRedo','只练真题错题'):''}</div>
    ${records.length?`<details><summary>本机题目 · ${records.length} 道</summary>${records.map(q=>
      `<button class="option" data-action="examSingle:${q.id}"><small>${examLabel(q.past)} · ${examParts[q.past.part]} · 第 ${q.number} 题${canPractice(q)?'':' · 缺答案'}</small><br>${safe(q.prompt)}</button>`).join('')}</details>`:''}
  </section><section class="panel"><h2>原题与答案入口</h2>
    <p>目录收录来源网站标注的 35 个套卷入口。三站套卷编号可能不同，请用同一来源的原卷和答案核对。
    ${examFilter.part?'外部页面仍可打开整套试卷。':''}</p>
    <p class="muted">南大目录标明题目版权归考试机构。英语真题在线部分页面可能需要登录。其他来源的授权及答案由来源方提供，站内未复制卷面。</p>
    ${cards||'<p>当前条件下没有已登记的外部卷面链接。</p>'}
    <details><summary>来源说明</summary><div class="stack sources">
      ${examLink('https://eol.nju.edu.cn/cet4/','南京大学真题目录及版权说明')}
      ${examLink('https://zhenti.burningvocabulary.cn/htmls/oua.html','英语真题在线用户协议')}
      ${examLink('https://www.guojiya.cn/exam/cet4/downloads','过级鸭 PDF 目录')}
      ${examLink('https://www.wehuster.com/cet4','WeHuster（核查时未能访问）')}
    </div></details></section>`);
}
function examImport(paperId) {
  examPreview=null;
  examSetup=examCatalog.find(p=>examPaperId(p)===paperId);
  const source=examSetup?.links.nju || examSetup?.links.guojiya || examSetup?.links.burning || '';
  const schema={year:2026,month:6,set:1,source:'填写合法来源',sourceUrl:'https://example.org/paper',
    sections:[{part:'careful', title:'Passage One',paragraphs:['Fill in original paragraphs.'],
      paragraphTranslations:['逐段中文翻译'],questions:[{number:46,prompt:'Original question.',
        promptZh:'题干中译',options:['Original A','Original B','Original C','Original D'],
        optionsZh:['选项 A 中译','选项 B 中译','选项 C 中译','选项 D 中译'],answer:'D',location:0,evidence:'Fill in original paragraphs.',
        explanation:'根据原文说明为什么选 D',synonym:'列出原文与正确选项的同义替换',optionsReasons:['A 的问题','B 的问题','C 的问题','D 的依据'],keywords:[['phrase','释义']]}]}]};
  show('examImport',`<section class="panel"><h1>导入个人真题</h1>
    <p>原卷、答案和解析只在这台设备处理。PDF 须有可选取的文本。首次导入前请核对原卷的考期和套卷。</p>
    ${source?`<p>${examLink(source,'打开这一套原卷及下载入口')}</p>`:''}
    <form id="examFiles" class="stack import-form">
    <div class="exam-filters">
    <label>年份<input name="year" inputmode="numeric" value="${examSetup?.year||2026}" required></label>
    <label>月份<select name="month">${[3,6,9,12].map(n=>`<option value="${n}" ${n===(examSetup?.month||6)?'selected':''}>${n} 月</option>`).join('')}</select></label>
    <label>套卷<select name="set">${[1,2,3,4,5].map(n=>`<option value="${n}" ${n===(examSetup?.set||1)?'selected':''}>第 ${n} 套</option>`).join('')}</select></label></div>
    <label>题源 HTTPS 链接<input name="sourceUrl" type="url" value="${safe(source)}"></label>
    <label>原卷文件<input name="paper" type="file" accept=".pdf,.txt,.json,application/pdf,text/plain,application/json"></label>
    <details><summary>直接粘贴 TXT 原题</summary><label>原始文本<textarea name="raw" placeholder="保留 Section B / C、Passage One / Two 及原始题号。"></textarea></label></details>
    <label>答案解析文件（可选）<input name="answers" type="file" accept=".pdf,.txt,application/pdf,text/plain"></label>
    <label>另贴答案表（可选）<textarea name="key" placeholder="例如 36 C 37 I 38 E 或 46. D 47. A"></textarea></label>
    <button class="primary" type="submit">检查题卷并预览</button></form>
    <p id="examStatus" role="status" aria-live="polite"></p><div id="examPreview"></div>
    <details><summary>JSON 格式与详细解析字段</summary>
    <p>支持一个原卷对象。matching 使用标号顺序的 paragraphs 和 36–45 题，选项对应段落。writing 用第 1 题及英文原题，可附 promptZh、explanation、model。答案段落下标从 0 开始。</p>
    <pre>${safe(JSON.stringify(schema,null,2))}</pre></details>
    ${button('exam','回真题目录')}</section>`);
}
async function readExamFile(file) {
  if(!file?.size) return '';
  if(!file.name.toLowerCase().endsWith('.pdf')) return file.text();
  const lib=await import('./vendor/pdf.min.mjs');
  lib.GlobalWorkerOptions.workerSrc=new URL('vendor/pdf.worker.min.mjs',location.href).href;
  const task=lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,
    cMapUrl:new URL('vendor/cmaps/',location.href).href,cMapPacked:true,disableFontFace:true,useWasm:false});
  try{
    const pdf=await task.promise;
    const result=[];
    for(let n=1;n<=pdf.numPages;n++){
      const page=await pdf.getPage(n);
      const content=await page.getTextContent();
      let line='',previous=null;
      for(const item of content.items){
        if(!('str' in item)) continue;
        const y=item.transform[5], size=item.height || 10, x=item.transform[4];
        if(previous && startsPdfLine(previous,y,size,x)){
          result.push(line.trim());
          line='';
          if(Math.abs(y-previous.y)>Math.max(24,Math.max(previous.size,size)*2.3)) result.push('');
        }
        if(line && item.str && !line.endsWith(' ') && !item.str.startsWith(' ') && x>previous.x+previous.width+2) line+=' ';
        line+=item.str;
        previous={y,size,x,width:item.width,end:item.hasEOL};
      }
      if(line.trim()) result.push(line.trim());
    }
    const text=result.join('\n').trim();
    if(!text) throw Error('该 PDF 没有可提取的文字层。请先转文字，再导入 TXT。');
    return text;
  }finally{await task.destroy();}
}
function startsPdfLine(previous,y,size,x) {
  const moved=Math.abs(y-previous.y)>Math.min(size,previous.size)*.38;
  return moved || (previous.end && x<previous.x);
}
function examSignature(q) {
  return blankWrap(q.prompt).toLowerCase()+'\u0000'+(q.options||[]).map(o=>blankWrap(o).toLowerCase()).join('\u0000');
}
function mergeExamPaper(existing,added) {
  if(!existing) return {paper:added,repeats:0};
  let repeats=0;
  const sections=existing.sections.map(section=>({...section,questions:[...section.questions]}));
  for(const introduced of added.sections){
    const original=sections.find(s=>s.part===introduced.part&&s.questions.some(q=>introduced.questions.some(r=>r.number===q.number)));
    if(!original){sections.push(introduced);continue;}
    if((original.paragraphs||[]).map(blankWrap).join(' ')!==(introduced.paragraphs||[]).map(blankWrap).join(' ')) throw Error('同一套卷的原文与本机版本不同。请检查题源和套卷编号。');
    if(introduced.paragraphTranslations?.length && !original.paragraphTranslations?.length &&
       introduced.paragraphs.length===original.paragraphs.length) original.paragraphTranslations=introduced.paragraphTranslations;
    for(const q of introduced.questions){
      const index=original.questions.findIndex(o=>o.number===q.number);
      if(index<0){original.questions.push(q);continue;}
      const old=original.questions[index];
      if(examSignature(old)!==examSignature(q)) throw Error(`同套第 ${q.number} 题与本机卷面不同。`);
      if(Number.isInteger(old.answer)&&Number.isInteger(q.answer)&&old.answer!==q.answer) throw Error(`同套第 ${q.number} 题的答案冲突，原有进度已保留。`);
      const additions=Object.fromEntries(Object.entries(q).filter(([key,value])=>{
        if(value===null||value===undefined||value===''||Array.isArray(value)&&!value.length) return false;
        if(key==='location' && introduced.paragraphs.length!==original.paragraphs.length) return false;
        return true;
      }));
      if(additions.evidence && original.paragraphs){
        const location=original.paragraphs.findIndex(p=>p.includes(additions.evidence));
        if(location>=0) additions.location=location;
        else delete additions.evidence;
      }
      original.questions[index]={...old,...additions};
      repeats++;
    }
  }
  return {paper:{...existing,source:added.source||existing.source,sourceUrl:added.sourceUrl||existing.sourceUrl,
    confirmed:existing.confirmed||added.confirmed,sections},repeats};
}
function previewExam(paper) {
  const qs=expandExamPapers([paper]);
  const missing=qs.filter(q=>q.options&&!canPractice(q));
  const complete=qs.filter(q=>q.options&&fullAnalysis(q));
  const internal=new Set();
  const duplicates=qs.filter(q=>{
    const signature=examSignature(q);
    const repeated=internal.has(signature);
    internal.add(signature);
    return repeated;
  });
  if(duplicates.length) throw Error('同卷检测到相同题干及选项，请核对原题。');
  const existing=state.pastPapers.find(p=>examPaperId(p)===examPaperId(paper));
  const result=mergeExamPaper(existing,paper);
  const overlaps=new Set(bank.filter(q=>q.past&&examPaperId(q.past)!==examPaperId(paper)).map(examSignature));
  const repeatedElsewhere=qs.filter(q=>overlaps.has(examSignature(q)));
  examPreview={...result,id:examPaperId(paper),checkedQuestions:new Set(qs.map(q=>q.id))};
  document.querySelector('#examPreview').innerHTML=`<section class="exam-preview"><h2>${examLabel(paper)} · 导入预览</h2>
  <p>${qs.length} 题 · 缺答案 ${missing.length} 题 · 阅读完整解析 ${complete.length} 题 · 同卷合并 ${result.repeats} 题</p>
  ${repeatedElsewhere.length?`<p>和其他套卷有 ${repeatedElsewhere.length} 道同内容题，保留各自的原卷编号。</p>`:''}
  ${missing.length?`<p>以下题号暂不可评分：${missing.map(q=>q.number).join('、')}。可在补齐答案后用同一原卷再次导入。</p>`:''}
  <details><summary>核对题号、题干、选项和答案</summary>${qs.map(q=>`<p><strong>第 ${q.number} 题</strong> ${safe(q.prompt)}</p>
  ${q.options?`<p>${q.options.map((option,i)=>alphabet[i]+'. '+safe(option)).join('<br>')}</p><p>答案 ${alphabet[q.answer]||'待提供'}</p>`:''}`).join('')}</details>
  <label><input type="checkbox" id="confirmExamSource"> 我已用同一来源核对原卷和答案</label>
  <div class="actions">${button('examSave','保存到本机','primary')}</div></section>`;
}
function persistExam() {
  if(!examPreview) return;
  const {id,paper,checkedQuestions}=examPreview;
  const confirmed=document.querySelector('#confirmExamSource').checked;
  const prior=state.pastPapers;
  const stored={...paper,sections:paper.sections.map(section=>({...section,questions:section.questions.map(q=>
    confirmed&&checkedQuestions.has(examQuestionId(paper,section.part,q.number))&&Number.isInteger(q.answer)
      ? {...q,confirmedAnswer:true} : q)}))};
  state.pastPapers=[...prior.filter(p=>examPaperId(p)!==id),stored];
  if(!save()){state.pastPapers=prior;document.querySelector('#examStatus').textContent='本机空间不足，原有学习记录已保留。';return;}
  indexBank();
  examPreview=null;
  examFilter.year=String(paper.year);
  examFilter.month=String(paper.month);
  examFilter.set=String(paper.set);
  examDesk();
}
document.addEventListener('submit',async event=>{
  const form=event.target;
  if(form.id!=='examFiles') return;
  event.preventDefault();
  const out=document.querySelector('#examStatus');
  const submit=form.querySelector('button[type=submit]');
  const preview=document.querySelector('#examPreview');
  const fields=Object.fromEntries(new FormData(form));
  examPreview=null;
  preview.textContent='';
  submit.disabled=true;
  out.textContent='正在这台设备读取文件…';
  try{
    const raw=(await readExamFile(fields.paper))||fields.raw;
    if(!raw.trim()) throw Error('请选择原卷或粘贴文本。');
    const supplied=mergeAnswers(answerSheet(await readExamFile(fields.answers)),answerSheet(fields.key));
    const formatJSON=fields.paper.name.toLowerCase().endsWith('.json')||raw.trimStart().startsWith('{');
    const data=formatJSON?JSON.parse(raw):parseExamText(raw);
    const meta={...fields,source:fields.paper.name||'粘贴的原卷'};
    if(formatJSON){
      for(const name of ['year','month','set','source','sourceUrl']) if(data[name]) meta[name]=data[name];
    }
    const paper=normalizeExam(meta,data.sections,mergeAnswers(data.answer||{key:{},notes:{}},supplied));
    await applyCuratedExamNotes(paper);
    if(!out.isConnected) return;
    previewExam(paper);
    out.textContent='已检查题号、选项及提供的答案。请在预览中核对 PDF 提取结果。';
  }catch(error){
    out.textContent=`导入暂停。${error.message}`;
  }finally{submit.disabled=false;}
});
document.addEventListener('change',event=>{
  const select=event.target;
  if(select.form?.id==='examFilters'){
    examFilter[select.name]=select.value;
    examDesk();
    document.querySelector(`#examFilters select[name="${select.name}"]`)?.focus();
  }
});
function examPractice(mode) {
  const available=bank.filter(q=>examMatch(q)&&canPractice(q));
  if(mode==='new') return start(ordered(available).sort((a,b)=>Number(!!get(a.id).attempts)-Number(!!get(b.id).attempts)).slice(0,20),'历年卷 · 未做优先');
  if(mode==='redo') return start(ordered(available.filter(q=>get(q.id).due)),'历年卷 · 错题重练');
  let round=state.drills.past;
  if(mode==='timed'&&round&&!round.completed){
    if(round.deadline<=Date.now()) return finishDrill('past');
    return start(round.ids.map(id=>questionsById.get(id)).filter(Boolean),'历年卷 · 限时组卷',false,{drill:'past'});
  }
  const keyed=available.filter(q=>q.options);
  const groups=new Map();
  for(const q of keyed){
    if(!groups.has(q.groupId)) groups.set(q.groupId,[]);
    groups.get(q.groupId).push(q);
  }
  const ranked=shuffle([...groups.values()]).sort((a,b)=>a.filter(q=>get(q.id).attempts).length/a.length-b.filter(q=>get(q.id).attempts).length/b.length);
  const matching=ranked.find(group=>group[0].past.part==='matching');
  const careful=ranked.filter(group=>group[0].past.part==='careful').slice(0,2);
  const items=[...(matching||[]),...careful.flat()];
  if(!items.length) return examDesk();
  if(mode!=='timed') return start(items,'历年卷 · 随机组卷');
  const minutes=(matching?15:0)+(careful.length*10);
  round={ids:items.map(q=>q.id),index:0,answers:{},deadline:Date.now()+minutes*60000};
  state.drills.past=round;
  save();
  start(items,'历年卷 · 限时组卷',false,{drill:'past'});
}
function examSingle(id) {
  const q=questionsById.get(id);
  if(!canPractice(q)){
    return show('examMaterial',`<section class="panel"><h1>第 ${q.number} 题 · 答案待补</h1>
      <p>这道题保存了原卷文字。附上答案并重新导入同套试卷后即可作答。</p>
      ${q.paragraphs.map(p=>`<p lang="en">${safe(p)}</p>`).join('')}<p lang="en">${safe(q.prompt)}</p>
      ${q.options.map((option,i)=>`<p lang="en">${alphabet[i]}. ${safe(option)}</p>`).join('')}
      ${button('examImport:'+examPaperId(q.past),'重新导入答案与原卷','primary')}${button('exam','回真题目录')}</section>`);
  }
  start([q],'历年卷 · 原题练习');
}
