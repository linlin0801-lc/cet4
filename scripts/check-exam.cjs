const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const context=vm.createContext({URL});
const run=source=>vm.runInContext(source,context);
run("const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ'; const httpsUrl=value=>value?.startsWith('https://')?value:'';");
for(const name of ['exam-format','exam-catalog']) {
  run(fs.readFileSync(path.join(__dirname,'../dist',name+'.js'),'utf8'));
}
const article='The archive records each observation with a place and a time. Volunteers return to the same location to compare changes across the seasons. The archive is free to use.';
const matching=['A) The first team measures the trees.','B) The second team checks the stream.','C) A third team talks with visitors.'].join('\n');
const matched=Array.from({length:10},(_,i)=>`${i+1}. ${36+i}. Original matching statement ${i+1}.`).join('\n');
const careful=(start)=>Array.from({length:5},(_,i)=>`${i+start}. Which original observation was recorded in item ${i+start}?\nA) Winter.\nB) Spring, then summer.\nC) Autumn.\nD) A later time.`).join('\n\n');
context.paper=`Part I Writing (30 minutes)
Directions: Write a short explanation of an observation.
Part II Listening Comprehension
Section B
Section C
Part III Reading Comprehension
Section B
Archive notes
${matching}

Statements:
${matched}
Section C
Passage One
${article}

${careful(46)}
Passage Two
${article}

${careful(51)}
Part IV Translation
答案速查（第1套）
33. G 34. I 35. C 36. C 37. A 38. C 39. C
40 C 41 C 42 C 43 C 44 C 45 C
46 B 47 D 48 A 49 B 50 A 51 B 52 B 53 B 54 B 55 B`;
const parsed=run("const parsed=parseExamText(paper); parsed");
assert.deepEqual(Array.from(parsed.sections,s=>s.part),['writing','matching','careful','careful']);
assert.equal(parsed.answer.key[36],'C');
assert.equal(parsed.sections[2].questions[0].options[1],'Spring, then summer.');
assert.equal(parsed.sections[1].questions[0].prompt,'Original matching statement 1.');
assert.equal(parsed.sections[1].paragraphs[2],'A third team talks with visitors.');
assert.throws(()=>run("parseExamText(paper.replace('A) Winter.', 'B) Winter.'))"),/缺选项|乱序/);
assert.throws(()=>run(String.raw`answerSheet('46 A 47 B\n46 B')`),/答案冲突/);
assert.throws(()=>run("mergeAnswers(parsed.answer,answerSheet('46 A'))"),/不一致/);
const result=run(`const meta={year:2026,month:6,set:1}; normalizeExam(meta,parsed.sections,parsed.answer)`);
assert.equal(result.sections[1].questions[0].location,2);
assert.equal(result.sections[2].questions[0].answer,1);
assert.throws(()=>run("normalizeExam(meta,parsed.sections,{key:{36:'D'},notes:{}})"),/超出原选项/);
assert.throws(()=>run("normalizeExam(meta,[...parsed.sections,parsed.sections[2]],parsed.answer)"),/重复/);
assert.equal(run("normalizeExam(meta,parsed.sections).sections[2].questions[0].answer"),null);
assert.equal(run('examCatalog.length'),35);
assert.equal(run('examCatalog.filter(p=>p.year>=2024).length'),15);
assert.equal(run('new Set(examCatalog.map(examPaperId)).size'),35);
console.log('Exam parser, original sequence and options, duplicates, conflicting or absent answers, and 35 source records verified.');
