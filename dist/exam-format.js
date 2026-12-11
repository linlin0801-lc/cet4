const examParts = {careful:'仔细阅读', matching:'长篇匹配', writing:'作文审题'};
const examPartByNumber = number => number<46?'matching':'careful';
const examText = value => typeof value==='string'?value.trim():'';
const examPaperId = ({year,month,set}) => `${year}-${String(month).padStart(2,'0')}-${set}`;
const examQuestionId = (paper,part,number) => 'past-'+examPaperId(paper)+'-'+part+'-'+number;
const readingNumber = '(3[6-9]|4[0-9]|5[0-5])';
const blankWrap = text => text.replace(/[\t \r\n]+/g,' ').trim();
const validLetter = value => /^[A-Z]$/.test(value);
const tidyPdfText = text => text.replace(/\r\n?/g,'\n').replace(/\f/g,'\n').replace(/\u00ad/g,'')
  .split('\n').map(line=>line.trim()).join('\n').trim();

function answerSheet(raw) {
  const text=tidyPdfText(raw);
  const key={};
  const notes={};
  function add(number,letter) {
    if(key[number] && key[number]!==letter) throw Error(`答案冲突：第 ${number} 题同时出现 ${key[number]} 和 ${letter}。`);
    key[number]=letter;
  }
  const pairs=new RegExp(`(?:^|[\\s，,;；])${readingNumber}\\s*[.．、:：)]?\\s*([A-Z])(?=$|[\\s，,;；.])`,'g');
  const explanation=new RegExp(`^${readingNumber}\\s*[.．、:：)]?\\s*([A-Z])\\s*[—–-]\\s*(.*)$`);
  const answerRows=new RegExp(`^\\s*(?:[1-5]?[0-9]\\s*[.．、:：)]?\\s*[A-Z]\\s*[,，;；.]*\\s*)+$`);
  const range=/^(?:答案\s*[:：]\s*)?(3[6-9]|4[0-9]|5[0-5])\s*[-–—]\s*(3[6-9]|4[0-9]|5[0-5])\s*[:：]?\s*([A-Z ,，;；]+)$/;
  let current=null;
  for(const row of text.split('\n')){
    const group=row.match(range);
    if(group){
      current=null;
      const from=Number(group[1]),to=Number(group[2]);
      const letters=group[3].replace(/[^A-Z]/g,'');
      if(to<from || letters.length!==to-from+1) throw Error(`第 ${from}–${to} 题的答案数量不符。`);
      [...letters].forEach((letter,i)=>add(from+i,letter));
      continue;
    }
    const detail=row.match(explanation);
    if(detail){
      const [,number,letter,body]=detail;
      add(number,letter);
      notes[number]=body;
      current=number;
    }else if(answerRows.test(row.replace(/^答案\s*[:：]\s*/,''))){
      current=null;
      for(const entry of row.replace(/^答案\s*[:：]\s*/,'').matchAll(pairs)) add(entry[1],entry[2]);
    }else if(row && current && !/^(?:Section|Passage|Part|答[案题]|第\d+页|全真|[0-9]+[.．、])/.test(row)){
      notes[current]+=' '+row;
    }else if(/^(?:Section|Passage|Part|答[案题]|全真)/.test(row)){
      current=null;
    }
  }
  const essay=text.match(/题目回顾\s*[:：]\s*([\s\S]+?)写作思路\s*[:：]\s*([\s\S]+?)参考范文\s*[:：]\s*([\s\S]+?)(?=^Part\s+II\b|(?![\s\S]))/m);
  return {key,notes,essay:essay?{prompt:blankWrap(essay[1]),explanation:blankWrap(essay[2]),model:blankWrap(essay[3])}:null};
}
function questionBlocks(text, pattern) {
  const hits=[...text.matchAll(pattern)];
  return hits.map((hit,i)=>({number:Number(hit[1]),index:hit.index,
    text:text.slice(hit.index+hit[0].length,hits[i+1]?.index ?? text.length).trim()}));
}
function parseCareful(passages, text, start, end) {
  const pattern=new RegExp(`^(${start===46?'4[6-9]|50':'5[1-5]'})[.．、)]\\s*`,'gm');
  const blocks=questionBlocks(text,pattern);
  if(!blocks.length) return;
  if(blocks.length!==5 || blocks.some((b,i)=>b.number!==start+i)) throw Error(`第 ${start}–${end} 题不连续，检查漏题或重题。`);
  const rawPassage=text.slice(0,blocks[0].index).replace(/^Questions\s+\d+\s*(?:to|[-–—])\s*\d+\s+are based on[^\n]*\n*/i,'').trim();
  const paragraphs=rawPassage.split(/\n[ \t]*\n+/).map(blankWrap).filter(Boolean);
  if(!paragraphs.length || rawPassage.length<120) throw Error(`缺少第 ${start}–${end} 题的原文。`);
  const questions=blocks.map(({number,text})=>{
    const opts=[...text.matchAll(/(?:^|[ \t])([A-D])[).）．、][ \t]*/gm)];
    if(opts.map(x=>x[1]).join('')!=='ABCD') throw Error(`第 ${number} 题缺选项或选项乱序，应该按 A、B、C、D 排列。`);
    const options=opts.map((m,i)=>blankWrap(text.slice(m.index+m[0].length,opts[i+1]?.index ?? text.length)));
    return {number,prompt:blankWrap(text.slice(0,opts[0].index)),options};
  });
  passages.push({part:'careful',title:start===46?'Passage One':'Passage Two',paragraphs,questions});
}
function parseExamText(raw) {
  const text=tidyPdfText(raw);
  const answerStart=text.search(/^.*(?:答案速查|参考答案\s*[（(]|Answer Key).*$/mi);
  const paper=answerStart>=0?text.slice(0,answerStart):text;
  const answer=answerSheet(answerStart>=0?text.slice(answerStart):'');
  const sections=[];
  const writing=paper.match(/^(?:Part\s+I\b[^\n]*Writing[^\n]*|写作)\s*\n([\s\S]*?)(?=^Part\s+II\b|^听力|^Part\s+III\b)/mi);
  if(writing){
    const prompt=blankWrap(writing[1]);
    if(prompt) sections.push({part:'writing',title:'Writing',questions:[{number:1,prompt}]});
  }
  const first46=paper.search(/^46[.．、)]\s*/m);
  const B=[...paper.matchAll(/^Section\s+B[^\n]*$/gmi)].at(-1);
  const C=[...paper.matchAll(/^Section\s+C[^\n]*$/gmi)].at(-1);
  if(B && (!C || C.index>B.index)){
    const textB=paper.slice(B.index+B[0].length,C?.index ?? paper.length);
    const blocks=questionBlocks(textB,/^(?:\d{1,2}[.．)]\s+)?(3[6-9]|4[0-5])[.．、)]\s*/gm);
    if(blocks.length){
      if(blocks.length!==10 || blocks.some((b,i)=>b.number!==36+i)) throw Error('长篇匹配应完整包含第 36–45 题。');
      const passage=textB.slice(0,blocks[0].index).trim();
      const letters=[...passage.matchAll(/^([A-Z])[)）.．]\s*/gm)];
      if(letters.length<3 || letters.map(x=>x[1]).join('')!==alphabet.slice(0,letters.length)) throw Error('长篇匹配段落标签缺失或乱序。');
      const heading=passage.slice(0,letters[0].index).trim().split('\n').filter(Boolean).at(-1);
      const paragraphs=letters.map((l,i)=>blankWrap(passage.slice(l.index+l[0].length,letters[i+1]?.index ?? passage.length)
        .replace(/\n\s*Statements\s*[:：]?\s*$/i,'')));
      sections.push({part:'matching',title:heading||'',paragraphs,questions:blocks.map(b=>({number:b.number,prompt:blankWrap(b.text)}))});
    }
  }
  if(first46>=0 || /^51[.．、)]\s*/m.test(paper)){
    const context=paper.slice(C?.index ?? 0);
    const runs=[...context.matchAll(/^(?:Passage\s+(One|Two)|Questions\s+(46|51)\s*(?:to|[-–—])\s*(?:50|55)\s+are based on[^\n]*)\s*$/gmi)];
    const one=runs.find(m=>/^one$/i.test(m[1])||m[2]==='46');
    const two=runs.find(m=>/^two$/i.test(m[1])||m[2]==='51');
    const cutoff=context.search(/^Part\s+IV\b|^Translation\s*$/mi);
    if(one) parseCareful(sections,context.slice(one.index+one[0].length,two?.index ?? (cutoff>=0?cutoff:undefined)),46,50);
    if(two) parseCareful(sections,context.slice(two.index+two[0].length,cutoff>=0?cutoff:undefined),51,55);
    if(!one&&!two) throw Error('找到了阅读题，但缺少 Passage One / Passage Two 段落标题。');
  }
  if(!sections.length) throw Error('未识别到阅读或作文。纸质扫描件请先转文字；也可以粘贴带题号和选项的 TXT。');
  return {sections,answer};
}
function mergeAnswers(...sheets) {
  const result={key:{},notes:{}};
  for(const sheet of sheets){
    for(const [number,letter] of Object.entries(sheet.key)){
      if(result.key[number]&&result.key[number]!==letter) throw Error(`第 ${number} 题的答案文件与原卷答案不一致。`);
      result.key[number]=letter;
    }
    Object.assign(result.notes,sheet.notes);
    if(sheet.essay) result.essay=sheet.essay;
  }
  return result;
}
function analysisFromFile(q,section,detail){
  if(!detail) return {};
  // Only highlight a source-backed exact excerpt. A printed paragraph number can
  // differ from the paragraph boundaries created by PDF text extraction.
  const excerpts=[...detail.matchAll(/[“"]([^“”"]{12,})[”"]/g)].map(match=>match[1].replace(/^[… .]+|[… .]+$/g,''));
  for(const quote of excerpts){
    const location=section.paragraphs.findIndex(p=>p.includes(quote));
    if(location>=0) return {location,evidence:quote,explanation:detail};
  }
  return {explanation:detail};
}
function normalizeExam(meta, sections, answers={key:{},notes:{}}) {
  const year=Number(meta.year),month=Number(meta.month),set=Number(meta.set);
  if(!Number.isInteger(year)||year<2000||year>2100||![3,6,9,12].includes(month)||![1,2,3,4,5].includes(set)) throw Error('请核对年份、考期和套卷编号。');
  if(!Array.isArray(sections)||!sections.length) throw Error('题库缺少 sections 数组。');
  const sourceUrl=httpsUrl(meta.sourceUrl);
  if(meta.sourceUrl && !sourceUrl) throw Error('题源链接须使用 HTTPS。');
  const paper={year,month,set,source:examText(meta.source),sourceUrl};
  const used=new Set();
  paper.sections=sections.map(section=>{
    const {part}=section;
    if(!Object.hasOwn(examParts,part)||!Array.isArray(section.questions)||!section.questions.length) throw Error('题型或题目数组无效。');
    let paragraphs,paragraphTranslations;
    if(part!=='writing'){
      if(!Array.isArray(section.paragraphs)||!section.paragraphs.length||section.paragraphs.length>26||
        !section.paragraphs.every(p=>examText(p))) throw Error('每个阅读分组都需要完整英文文章。');
      paragraphs=section.paragraphs.map(examText);
      if(part==='matching' && paragraphs.length<3) throw Error('长篇匹配缺少段落。');
      if(section.paragraphTranslations && (!Array.isArray(section.paragraphTranslations)||
        section.paragraphTranslations.length!==paragraphs.length||!section.paragraphTranslations.every(p=>examText(p)))) throw Error('全文中译需与所有英文段落逐一对应。');
      paragraphTranslations=section.paragraphTranslations?.map(examText)||[];
    }
    const questions=section.questions.map(input=>{
      const number=Number(input.number);
      if(!Number.isInteger(number) || (part==='writing'? number!==1 : number<36||number>55||examPartByNumber(number)!==part)) throw Error(`题号 ${input.number} 与题型不匹配。`);
      if(used.has(part+'-'+number)) throw Error(`原卷第 ${number} 题重复。`);
      used.add(part+'-'+number);
      const prompt=examText(input.prompt);
      if(!prompt) throw Error(`第 ${number} 题缺题干。`);
      const common={number,prompt,promptZh:examText(input.promptZh),explanation:examText(input.explanation),model:examText(input.model)};
      if(part==='writing'){
        const cue=phrase=>blankWrap(phrase).toLowerCase().replace(/[^a-z0-9]/g,'');
        const essay=answers.essay;
        if(essay&&cue(essay.prompt).length>45&&cue(prompt).includes(cue(essay.prompt))){
          common.explanation=common.explanation||essay.explanation;
          common.model=common.model||essay.model;
        }
        return common;
      }
      const options=part==='matching'?paragraphs.map((_,i)=>alphabet[i]+' 段'):
        Array.isArray(input.options)?input.options.map(examText):[];
      if(part==='careful' && (options.length!==4||options.some(x=>!x)||new Set(options).size!==4)) throw Error(`第 ${number} 题须保留四个不同的原选项。`);
      const explicit=Number.isInteger(input.answer)?alphabet[input.answer]:examText(input.answer).toUpperCase();
      if(input.answer!==undefined && input.answer!==null && !validLetter(explicit)) throw Error(`第 ${number} 题答案格式无效。`);
      const supplied=answers.key[number];
      if(explicit&&supplied&&explicit!==supplied) throw Error(`第 ${number} 题的内置答案与答案表不一致。`);
      const letter=explicit||supplied||'';
      const answer=letter?alphabet.indexOf(letter):null;
      if(letter&&(answer<0||answer>=options.length)) throw Error(`第 ${number} 题答案 ${letter} 超出原选项。`);
      const fromFile=analysisFromFile(input,{paragraphs},answers.notes[number]);
      let location=part==='matching'?answer:input.location ?? fromFile.location;
      const evidence=examText(input.evidence)||fromFile.evidence||'';
      if(evidence){
        const found=paragraphs.findIndex(p=>p.includes(evidence));
        if(found<0||Number.isInteger(location)&&location!==found) throw Error(`第 ${number} 题的定位原句与该段不一致。`);
        location=found;
      }
      if(location!==null&&location!==undefined&&(!Number.isInteger(location)||location<0||location>=paragraphs.length)) throw Error(`第 ${number} 题定位段落超出范围。`);
      const optionsZh=part==='matching'?options:examChoiceNotes(input.optionsZh,options.length,number,'选项中译');
      const optionsReasons=examChoiceNotes(input.optionsReasons,options.length,number,'逐项解析');
      const keywords=Array.isArray(input.keywords)?input.keywords.filter(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(examText)).map(pair=>pair.map(examText)):[];
      return {...common,options:part==='matching'?undefined:options,answer,location,evidence,optionsZh,optionsReasons,keywords,
        synonym:examText(input.synonym),explanation:common.explanation||fromFile.explanation||''};
    });
    return {part,title:examText(section.title),paragraphs,paragraphTranslations,questions};
  });
  return paper;
}
function examChoiceNotes(items,length,number,label){
  if(items===undefined) return [];
  if(!Array.isArray(items)||items.length!==length||!items.every(examText)) throw Error(`第 ${number} 题的${label}与选项数不符。`);
  return items.map(examText);
}
