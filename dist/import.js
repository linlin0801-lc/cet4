const textOnly = value => typeof value==='string' ? value.trim() : '';
const lines = value => value.trim().split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
function httpsUrl(value) {
  try {
    const url=new URL(value);
    return url.protocol==='https:' ? url.href : '';
  } catch { return ''; }
}
function answerNumber(value) {
  if(Number.isInteger(value)) return value;
  const letter=textOnly(value).toUpperCase();
  return /^[A-Z]$/.test(letter) ? alphabet.indexOf(letter) : -1;
}
function validateQuestion(input) {
  if(!input || typeof input!=='object' || typeof input.cat!=='string' || !Object.hasOwn(labels,input.cat)) throw Error('请选择正确的题型。');
  const {cat}=input;
  const prompt=textOnly(input.prompt);
  const promptZh=textOnly(input.promptZh);
  const title=textOnly(input.title);
  const explanation=textOnly(input.explanation);
  const source=textOnly(input.source);
  const sourceUrl=httpsUrl(input.sourceUrl);
  if(!prompt || prompt.length>6000) throw Error('请填写 6000 字以内的题干。');
  if(input.sourceUrl && !sourceUrl) throw Error('来源链接须使用 HTTPS。');
  if(input.isPastExam && (!source || !sourceUrl)) throw Error('真题须注明年份、场次和可核对的 HTTPS 来源。');
  const result={cat,title,prompt,explanation,source,sourceUrl,isPastExam:input.isPastExam===true,fresh:true};
  if(cat==='translate'){
    const model=textOnly(input.model);
    if(!model || !explanation) throw Error('翻译题须填写参考译文和解析。');
    return {...result,model};
  }
  const options=Array.isArray(input.options) ? input.options.map(textOnly) : [];
  const optionsZh=Array.isArray(input.optionsZh) ? input.optionsZh.map(textOnly) : [];
  const optionsReasons=Array.isArray(input.optionsReasons) ? input.optionsReasons.map(textOnly) : [];
  const answer=answerNumber(input.answer);
  if(!promptZh || options.length<2 || options.length>26 || new Set(options).size!==options.length ||
     answer<0 || answer>=options.length || optionsZh.length!==options.length ||
     optionsReasons.length!==options.length || ![...options,...optionsZh,...optionsReasons].every(Boolean)){
    throw Error('选择题须提供题干中译、2–26 个不同选项、每项中译与解析，以及有效答案。');
  }
  Object.assign(result,{promptZh,options,optionsZh,optionsReasons,answer,optionLang:cat==='write'?'zh-CN':'en'});
  if(cat==='read'){
    const paragraphs=Array.isArray(input.paragraphs) ? input.paragraphs.map(textOnly) : [];
    const paragraphTranslations=Array.isArray(input.paragraphTranslations) ? input.paragraphTranslations.map(textOnly) : [];
    const location=input.location;
    if(paragraphs.length){
      if(paragraphs.length>26 || paragraphs.length!==paragraphTranslations.length ||
         ![...paragraphs,...paragraphTranslations].every(Boolean) || !Number.isInteger(location) ||
         location<0 || location>=paragraphs.length) throw Error('阅读原文须配齐段落译文及定位段落下标。');
      const keywords=Array.isArray(input.keywords) ? input.keywords
        .filter(pair=>Array.isArray(pair)&&pair.length===2).map(pair=>pair.map(textOnly)).filter(pair=>pair.every(Boolean)) : [];
      Object.assign(result,{paragraphs,paragraphTranslations,location,keywords,
        sentence:textOnly(input.sentence),grammar:textOnly(input.grammar)});
    }
    result.kind=input.kind==='matching'?'matching':'careful';
  }
  if(cat==='listen'){
    const audio=httpsUrl(input.audio);
    if(input.audio && !audio) throw Error('听力音频链接须使用 HTTPS。');
    const script=textOnly(input.script);
    const translation=textOnly(input.translation);
    const location=textOnly(input.location);
    if(script && (!translation || !location || !script.includes(location))) throw Error('听力原文须配全文中译与原文中的定位短语。');
    Object.assign(result,{script,translation,location,audio});
  }
  return result;
}
function splitOptions(rows) {
  return rows.map(line=>line.replace(/^[A-Z][.、)）]\s*/i,'').split('|').map(textOnly));
}
function fromRows(fields, rows) {
  if(rows.some(row=>row.length!==3)) throw Error('每个选项占一行，依次用 | 分隔原文、中译与解析。');
  return {...fields,options:rows.map(row=>row[0]),optionsZh:rows.map(row=>row[1]),optionsReasons:rows.map(row=>row[2])};
}
function parsePasted(input) {
  return input.trim().split(/\r?\n\s*\r?\n/).map((block,i)=>{
    const [category,prompt,promptZh,...tail]=lines(block);
    const cat=Object.keys(labels).find(key=>key===category || labels[key]===category);
    if(cat==='translate') return {cat,prompt,model:promptZh,explanation:tail.join('\n')};
    const answer=tail.pop()?.match(/^答案\s*[:：]\s*([A-Z])$/i)?.[1];
    if(!answer) throw Error(`第 ${i+1} 题须以「答案：B」这类答题行结尾。`);
    return fromRows({cat,prompt,promptZh,answer},splitOptions(tail));
  });
}
function questionSignature(q) {
  return JSON.stringify([q.cat,q.prompt,q.options,q.paragraphs,q.script,q.model]);
}

const pasteExample = `vocab
allocate
分配（时间或资源）
A. set aside | 拨出、留出 | 指为某用途拨出资源，与 allocate 在此处同义。
B. set out | 出发、着手 | 表示开始行动，不涉及分配。
C. set back | 耽搁 | 表示导致进度延迟。
D. set up | 建立 | 表示建立机构或安排设备。
答案：A`;

function manageQuestions() {
  show('import',`<section class="panel"><h1>添加题目</h1><p>自建题保存在这台设备。选择题请填写中译和每个选项的解析。</p>
  <p id="importStatus" role="status"></p>
  <details open><summary>手动新增一题</summary><form id="manualQuestion" class="stack import-form">
  <label>题型 <select name="cat">${Object.entries(labels).map(([cat,label])=>`<option value="${cat}">${label}</option>`).join('')}</select></label>
  <label>题干 <textarea name="prompt" required></textarea></label>
  <div id="manualChoices" class="stack">
    <label>题干中文 <textarea name="promptZh"></textarea></label>
    <label>选项 <textarea name="options" placeholder="每行填写：选项 | 中文 | 解析"></textarea></label>
    <label>正确答案字母 <input name="answer" placeholder="如 B" maxlength="1" size="4"></label>
  </div>
  <details id="manualReading"><summary>阅读原文与定位（可选）</summary>
    <label>英文原文，每段一行 <textarea name="paragraphs"></textarea></label>
    <label>中文译文，每段一行 <textarea name="paragraphTranslations"></textarea></label>
    <label>定位段落字母 <input name="readingLocation" maxlength="1" size="4"></label>
  </details>
  <details id="manualListening" hidden><summary>听力原文与音频（可选）</summary>
    <label>音频 HTTPS 链接 <input name="audio" type="url"></label>
    <label>英文录音稿 <textarea name="script"></textarea></label>
    <label>中文译文 <textarea name="translation"></textarea></label>
    <label>答案定位短语 <input name="listeningLocation"></label>
  </details>
  <label id="manualTranslation" hidden>参考译文 <textarea name="model"></textarea></label>
  <label>补充解析（翻译题必填） <textarea name="explanation"></textarea></label>
  <details><summary>来源与真题标注</summary>
    <label>来源或考试年月、场次 <input name="source"></label>
    <label>出处 HTTPS 链接 <input name="sourceUrl" type="url"></label>
    <label><input type="checkbox" name="isPastExam"> 这是我有合法使用权的真题</label>
  </details>
  <button class="primary" type="submit">保存单题</button></form></details>

  <details><summary>批量粘贴</summary><form id="pasteQuestions" class="stack import-form">
    <p>每题空一行。首行填题型代码，接下来填题干、中译、选项与答案。翻译题依次填写 translate、中文题干、参考译文、解析。</p>
    <p class="muted">题型代码：vocab、write、read、listen、translate</p>
    <label>批量题目 <textarea name="paste" placeholder="${safe(pasteExample)}" required></textarea></label>
    <details><summary>查看粘贴示例</summary><pre>${safe(pasteExample)}</pre></details>
    <button class="primary" type="submit">添加粘贴的题目</button></form></details>

  <details><summary>导入 JSON 文件</summary><form id="fileQuestions" class="stack import-form">
    <p>支持题目数组或带 questions 数组的对象。答案填字母或从 0 开始的下标。阅读原文、听力音频及真题来源可一并导入。</p>
    <details><summary>查看 JSON 示例和可选字段</summary>
    <pre>${safe(JSON.stringify(parsePasted(pasteExample)[0],null,2))}</pre>
    <p>阅读可填 paragraphs、paragraphTranslations、location（从 0 起）、keywords（中英文两列，英文在前）、sentence、grammar、kind（careful 或 matching）。</p>
    <p>听力可填 audio（HTTPS）、script、translation、location（原文中的定位短语）。翻译题填 model 和 explanation。</p>
    <p>真题另填 isPastExam: true、source（年份、场次和出处）以及 sourceUrl（HTTPS）。</p></details>
    <label>选择 JSON 文件 <input name="file" type="file" accept="application/json,.json" required></label>
    <button class="primary" type="submit">导入题库</button></form></details>
  </section><section class="panel"><h2>我的自建题</h2><div id="customQuestions"></div></section>`);
  updateCustomList();
}
function updateCustomList() {
  const target=document.querySelector('#customQuestions');
  if(!target) return;
  target.innerHTML=state.custom.length
    ? [...state.custom].reverse().map(q=>linkedQuestion(q,q.isPastExam?'用户导入真题':'自建题')).join('')
    : '<p class="muted">添加的题目会显示在这里。</p>';
}
function addQuestions(inputs) {
  if(!Array.isArray(inputs) || !inputs.length) throw Error('没有找到可导入的题目。');
  const known=new Set(bank.map(questionSignature));
  const added=[];
  inputs.forEach((input,i)=>{
    let q;
    try { q=validateQuestion(input); }
    catch(error) { throw Error(`第 ${i+1} 题：${error.message}`); }
    const signature=questionSignature(q);
    if(known.has(signature)) return;
    known.add(signature);
    added.push({...q,id:'custom-'+crypto.randomUUID(),custom:true});
  });
  if(!added.length) return 0;
  const prior=state.custom;
  state.custom=[...prior,...added];
  if(!save()){
    state.custom=prior;
    throw Error('本机存储空间不足，导入的题目尚未保存。');
  }
  indexBank();
  return added.length;
}
document.addEventListener('submit',async event=>{
  const form=event.target;
  if(!['manualQuestion','pasteQuestions','fileQuestions'].includes(form.id)) return;
  event.preventDefault();
  const status=document.querySelector('#importStatus');
  const fields=Object.fromEntries(new FormData(form));
  const submit=form.querySelector('[type=submit]');
  submit.disabled=true;
  try {
    let inputs;
    if(form.id==='manualQuestion'){
      fields.isPastExam=fields.isPastExam==='on';
      if(fields.cat==='read'){
        fields.paragraphs=lines(fields.paragraphs);
        fields.paragraphTranslations=lines(fields.paragraphTranslations);
        fields.location=answerNumber(fields.readingLocation);
      } else if(fields.cat==='listen') {
        fields.location=fields.listeningLocation;
      }
      inputs=[fields.cat==='translate' ? fields : fromRows(fields,splitOptions(lines(fields.options)))];
    } else if(form.id==='pasteQuestions') {
      inputs=parsePasted(fields.paste);
    } else {
      if(!fields.file?.size) throw Error('请选择 JSON 文件。');
      let payload;
      try { payload=JSON.parse(await fields.file.text()); }
      catch { throw Error('文件不是有效的 JSON。'); }
      inputs=Array.isArray(payload)?payload:payload?.questions;
    }
    const count=addQuestions(inputs);
    status.textContent=`已添加 ${count} 题。${inputs.length>count?`跳过 ${inputs.length-count} 道重复题。`:''}`;
    updateCustomList();
    form.reset();
    if(form.id==='manualQuestion') updateManual(form);
  } catch(error) {
    status.textContent=error.message;
  } finally {
    submit.disabled=false;
    status.scrollIntoView({block:'nearest'});
  }
});
function updateManual(form) {
  const cat=form.elements.cat.value;
  form.querySelector('#manualChoices').hidden=cat==='translate';
  form.querySelector('#manualTranslation').hidden=cat!=='translate';
  form.querySelector('#manualReading').hidden=cat!=='read';
  form.querySelector('#manualListening').hidden=cat!=='listen';
}
document.addEventListener('change',event=>{
  if(event.target.name==='cat'&&event.target.form?.id==='manualQuestion') updateManual(event.target.form);
});
