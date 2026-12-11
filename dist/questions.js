const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const choices = (correct, alternatives, index) => {
  const answer = (index * 7 + Math.floor(index / 4)) % 4;
  const options = [...alternatives];
  options.splice(answer, 0, correct);
  return {answer, options};
};
const writingGroups = [
  [0,4,12,19,23,24,28], [1,6,8,14,15,18,21,29], [2,10,16,20,26], [3,7,13,22,27], [5,9,11,17,25]
];

function vocabQuestions(entries, fresh) {
  return entries.map(([word, meaning, synonym, synonymZh = meaning], i) => {
    const useSynonym = i % 3 === 1;
    const column = useSynonym ? 2 : 1;
    const correct = entries[i][column];
    const candidates = (fresh ? [3,8,15,21,29,36,47] : [5,17,31,39,47])
      .map(n=>entries[(i+n)%entries.length]);
    const alternatives = [...new Set(candidates.map(entry=>entry[column]))]
      .filter(value=>value!==correct).slice(0,3);
    const {answer,options} = choices(correct, alternatives, i);
    const translation = option => {
      if(!useSynonym) return option;
      if(option===correct) return synonymZh;
      const entry = candidates.find(row=>row[2]===option);
      return entry[3] || entry[1];
    };
    return {
      id:fresh ? 'core-'+String(i+1).padStart(3,'0') : 'v'+i,
      cat:'vocab', prompt:word, promptZh:meaning, fresh, instruction:useSynonym?'选出最接近的英文意思。':'选出正确的中文释义。',
      audio:fresh ? null : 'audio/v'+i+'.mp3',
      explanation:`${word}：${meaning}。同义表达：${synonym}。`,
      answer, options, optionsZh:options.map(translation), optionLang:useSynonym?'en':'zh-CN',
      optionsReasons:options.map((option,j)=>j===answer
        ? `${word} 在这个义项表示「${meaning}」，与「${translation(option)}」对应。`
        : `「${translation(option)}」${useSynonym?`是 ${option} 的意思，`:'，'}与 ${word} 的「${meaning}」义项不同。`)
    };
  });
}
function readingQuestions(group, fresh, kind) {
  const {questions,...passage}=group;
  return questions.map((q,i)=>{
    const options=q.options || group.paragraphs.map((_,n)=>alphabet[n]+' 段');
    const id=q.id || group.id+'-'+(i+1);
    const focus=q.focus || focusById.get(id);
    return {...passage,...q,id,groupId:group.id,cat:'read',fresh,options,kind,focus,
      optionsZh:q.optionsZh || options,optionLang:q.options?'en':'zh-CN'};
  });
}
function completeMatching(group,i) {
  const questions=matchingAdditions[i].map(([prompt,promptZh,answer,correctReason])=>({
    prompt,promptZh,answer,location:answer,correctReason,
    optionsReasons:group.passageParagraphTopics.map((topic,n)=>n===answer?correctReason:
      `本段侧重「${topic}」。题句的信息在 ${alphabet[answer]} 段。`)
  }));
  return readingQuestions({...group,questions:[...group.questions,...questions]},true,'matching');
}
function focusQuestions(rows,type,kind) {
  return rows.flatMap(([passageNumber,location,indices,prompt,promptZh,original,equivalent,...rows])=>{
    const group=extraReading[passageNumber-1];
    const id=kind+'-'+passageNumber;
    const correct=(passageNumber+1)%4;
    const options=[...rows.slice(1)];
    options.splice(correct,0,rows[0]);
    const details=options.map(row=>row.split('|'));
    return readingQuestions({...group,questions:[{id,prompt,promptZh,location,answer:correct,
      options:details.map(x=>x[0]),optionsZh:details.map(x=>x[1]),optionsReasons:details.map(x=>x[2]),
      focus:{type,original,equivalent,evidenceIndices:[...indices].map(n=>Number(n)-1)}}]},true,kind);
  });
}
function listeningQuestions(group, fresh) {
  return group.questions.map((q,i)=>{
    const {questions, ...script} = group;
    return {...script, ...q, id:q.id || group.id+'-'+(i+1), cat:'listen', fresh, optionLang:'en'};
  });
}
const builtIn = [
  ...vocabQuestions(words,false),
  ...writing.map(([prompt, meaning, explanation], i)=>{
    const group = writingGroups.find(values=>values.includes(i));
    const alternatives = group.filter(j=>j!==i).slice(0,3).map(j=>writing[j][1]);
    const {answer,options} = choices(meaning,alternatives,i);
    const keyword = explanation.split(' = ')[0];
    return {id:'w'+i,cat:'write',prompt,promptZh:meaning,explanation:`${meaning}。审题线索：${explanation}。`,
      answer, options, optionsZh:options, optionLang:'zh-CN',
      optionsReasons:options.map((option,j)=>j===answer
        ? `题干要求「${meaning}」，从 ${keyword} 可以识别任务，选项保留了主题和任务。`
        : `这一项要求「${option}」，题干要求的是「${meaning}」，任务或主题不符。`)
    };
  }),
  ...listening.flatMap(([title,script,translation,questions],i)=>listeningQuestions({
    id:'legacy-listen-'+i,title,script,translation,audio:`audio/l${i}.mp3`,
    questions:questions.map(([prompt,options,answer,location,explanation],j)=>{
      const [promptZh,optionsZh,optionsReasons] = legacyListening[i][j];
      return {id:`l${i}-${j}`,prompt,promptZh,options,optionsZh,answer,location,explanation,optionsReasons};
    })
  },false)),
  ...reading.flatMap(([title,paragraphs,questions,sentence,grammar],i)=>{
    const {paragraphTranslations,keywords,details,topics} = legacyReading[i];
    return readingQuestions({id:'legacy-reading-'+i,title,paragraphs,sentence,grammar,paragraphTranslations,keywords,
      questions:questions.map(([prompt,options,answer,location,explanation],j)=>{
        const [promptZh,optionsZh,reasons] = details[j];
        const optionsReasons = reasons || topics.map((topic,n)=>n===answer
          ? explanation : `这一段主要讲「${topic}」，对应线索在 ${alphabet[location]} 段。`);
        return {id:`r${i}-${j}`,prompt,promptZh,options,optionsZh,answer,location,explanation,optionsReasons};
      })
    },false,i<2?'careful':'matching');
  }),
  ...translations.map(([title,prompt,model,explanation],i)=>({id:'t'+i,cat:'translate',title,prompt,model,explanation})),
  ...vocabQuestions(extraWords,true),
  ...extraWriting.map(q=>({...q,cat:'write',fresh:true,optionLang:'zh-CN'})),
  ...extraListening.flatMap(group=>listeningQuestions(group,true)),
  ...extraReading.flatMap(group=>readingQuestions(group,true,'careful')),
  ...extraMatching.flatMap(completeMatching),
  ...focusQuestions(attitudeRows,'A','attitude'),
  ...focusQuestions(synonymRows,'S','paraphrase'),
  ...extraTranslations.map(q=>({...q,cat:'translate',fresh:true}))
];
