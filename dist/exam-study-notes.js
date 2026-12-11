// Independently written reading notes. A local question fingerprint and its
// supplied answer must match before these notes can be attached to a copy.
const matchingTopicsJune26 = [
  '因时差睡不着，在住处看星空','旅行目的及岛屿获得暗夜保护地资格','搭乘最后一段小飞机时的经历',
  '岛上基础设施及本地供电方式','自然环境、钓鱼和水上活动','当地人把这里与几十年前的另一座岛对照',
  '测光发现意外的远处光源','星空演示、星群和毛利传说','旅馆的餐食与住宿体验',
  '到岛中心温泉的徒步','陶艺工作室、岩池及观景地点','名人购置房产被拒'
];
const matchingNotesJune26 = {
  36:['df667d7c5bc94d9b','C','instantly to sleep','把「最后一段飞行」与前面漫长的航程分开。小飞机一段起飞后孩子很快睡着，直到降落。','slept throughout 对应入睡后一直到降落；last leg 指最后一程。','last leg|最后一程'],
  37:['b84f0fd7f60a5cdd','I','mouth-watering','找到作者实际下榻的旅馆。曾任厨师的经营者提供了让人垂涎的晚餐。','delicious 对应 mouth-watering。','mouth-watering|令人垂涎的'],
  38:['be2eef8789cdbe10','E','fantastic fishing spots','定位「人们为什么来」。同段罗列多种活动，明说吸引许多人的是钓点。','are attracted because of 对应 come for；sites 对应 spots。','spot|地点'],
  39:['c5919671ec144999','L','turned down','题干要找的是购房失败。辨认艺术家时留意原文具体身份是知名音乐人。','failed to purchase 对应购房申请被拒；turned down 表示拒绝。','turn down|拒绝'],
  40:['a5daa4d41c5924fc','A','terrible jetlag','先用时差和凌晨醒着定位，再核对从未见过那么壮观的星空这一评价。','unable to fall asleep after a long flight 对应 jetlag 使作者凌晨还很清醒。','jetlag|飞行时差反应'],
  41:['160819865d773393','F','a commune of artists','同时圈出另一座岛、年代、艺术家及离开城市的人。四条线索集中在当地人所作的类比里。','wished to stay away from city life 对应想逃离城市；类比的对象是几十年前的 Waiheke。','commune|群体共居的社区'],
  42:['5edeeb334ede00c3','J','Another highlight','时长与目的地必须同时命中。这里是一小时步行去岛中心的温泉。','one most memorable part 对应 another highlight；hot springs 对应 hot pools。','highlight|最精彩或难忘的部分'],
  43:['0960b423bc14ba72','B','Dark Sky Sanctuary status','定位官方身份授予。该段说明星空条件符合授予暗夜保护地称号的要求。','officially been recognized 对应 been awarded 特定资格。','award|授予资格或称号'],
  44:['858caa550ea6d603','D','rely on solar and wind','题干关心公共设施中的供电方式。岛民主要靠太阳能和风能自行供电。','no public power supply lines 对应没有公共设施且依赖当地能源。','rely on|依靠'],
  45:['236a5875f21933c2','G','coming from Fiji','测光的结果才是定位点。和位于南边的城市相比，北边远处岛屿造成的光污染反而更多。','it is strange 对应引语中的 odd；faraway island 具体是斐济。','light pollution|光污染']
};
const carefulNotesJune26 = {
  46:['e4aed8664d78bf0a','D','wallet can only stretch','审题重点是购物时发生的两难。','把 On the one hand 与 On the other hand 连起来：想给家人选好东西，预算又有上限。','the best food 对应作者讲的家庭餐桌上只想要最好的；wallet 能支撑的有限，对应 budget is limited。','dilemma|两难处境','A 只讲要不要吃有机食品，漏了为什么为难。','B 只讲钱能花到什么程度，漏了追求食物质量的一端。','C 自行肯定有机食品更好吃，首段没有这个判断。','D 同时保留质量追求和预算限制。'],
  47:['09c5976584821baf','A','clear-cut answer','问科学对有机食物是否更好能给怎样的结论。','第三段直接说明目前无法给出清楚的是非结论，具体取舍因产品而异。','no clear-cut answer → remains uncertain，保留「结论不确定」这个限定。','trade-off|取舍','A 对应能否更好没有明确结论。','B 只聚焦是否更健康，缩小了问题范围。','C 文中说营养相当，不能把营养差异当成这里悬而未决的中心。','D 原文未在这段预测有机会替代传统食物。'],
  48:['a57799952fddeca3','D','food-safety perspective','题干把比较限定在食品安全。','先圈题干 food safety，再辨认文中同一限定。作者在这个限定下说二者无显著差异。','no big difference → no substantial difference；perspective 明确比较的角度。','substantial|显著的','A 把安全比较改成检测规范，文中这里没有说规范不同。','B 农残是相邻信息，不等于从食品安全角度得出的结论。','C 即使有机种植也会使用农药，二分法与原文相反。','D 准确保留了比较范围和没有实质差异的结论。'],
  49:['3950bc9110d59b99','C','smaller environmental footprint','比较有机农业和传统农业对环境的影响。','以段首总体判断作为答案，留意 may，结论是可能影响更小。','smaller environmental footprint → may impact the environment less。','environmental footprint|环境足迹','A 蜜蜂减少与特定农药有关，作者说有机农户并未使用该类农药。','B 原文指从未用所指农药，选项却说尽量少用。','C 保留了总体判断以及可能性的语气。','D 原文说有机农业造成地下水污染的风险较低。'],
  50:['352061ac94613625','B','devoted as much research','问倡导者认为怎样可以改进产量与效率。','末段带条件。倡导者认为给有机农业更多研究和资金，两项指标都可能显著改善。','research and money 对应 research and investment；significantly 对应 remarkably。','yield|产量','A 作者写的条件是研究资金投入，没把技术出现与迅速增长作为条件。','B 表达了增加科研投入以及改善产量、效率。','C 没有提出巨大的健康收益这一结果。','D 环境代价的讨论在前面，末句没有把它作为这个主张。'],
  51:['1e191fd005a58720','A','The benefit may be short-lived','问一项研究对自私行为优势维持多久的发现。','连读研究发现与下一句的转折。自私在该研究中更有利，不过好处可能很短，长期合作优势来自另一项研究。','short-lived → in the short term。注意题干只问特定研究。','short-lived|短暂的','A 把优势与短期限定合在一起。','B 与该研究发现的优势方向相反。','C 改讲个人与集体利益方向，没有抓住研究给出的时间限定。','D 将另一项研究关于长期合作的结果错当成本研究结论。'],
  52:['4c7667a7fa404f00','B','genetic effects on behaviors','问双胞胎比较研究发现了什么。','文章以同卵和异卵双胞胎的基因相似程度差别来观察遗传对行为的影响。按四项选最接近的 B；原文支持明显影响，末段也承认环境作用。','evidence for genetic effects 对应基因特征与行为的关系。不能推出行为完全由基因决定。','identical twins|同卵双胞胎','A 混淆基因共享程度和拥有基因的数量。','B 最接近遗传对行为有显著影响的研究发现，不能扩大为单一决定。','C 识别生物根源是研究方向，不是此处双胞胎研究的具体发现。','D 原文没有简单把两类双胞胎分成彼此行为模式不同的两组。'],
  53:['808865130e091bb2','C','a gene linked to altruistic behavior','问作者团队具体识别了什么。','抓住 identified 的直接宾语：与利他行为相关的某个基因。随后讲的学龄前儿童是该基因一种变体的关联结果。','linked to → associated with；identify 的对象是 specific gene。','altruistic|利他的','A 把变体关联的一个行为现象当成识别的对象。','B 把一个基因泛化成决定行为的多项关键因素。','C 对应研究所找到的特定基因及其关联。','D 擅自扩大到人格形成的普遍机制。'],
  54:['93794e4f4929d0d4','A','first among relatives','问进化科学家对合作最初来源的推测。','找 first 与 relatives。原文以 may 表示推测，合作可能先出现于亲缘人群。','first among relatives → initially originated in individuals linked by blood。','evolve|演化','A 保留了起源、亲缘关系和不确定语气。','B 把族群变化后的互助扩展改成合作本身造成多元化。','C 改成建立亲属关系，原文谈已有亲缘人群中的起源。','D 把有更高生存机会夸大成保证达成目标。'],
  55:['f98db4f4998b4912','D','important determinants of cooperation','从末段推断人的合作倾向能否发展。','文化、学校与家庭教育会影响合作，加上作者否认行为完全是遗传决定，因此合作倾向可以培养。','schooling and parenting 是培养的具体环境；cultivated 是对这种影响的推断。','determinant|决定性影响因素','A 同卵双胞胎只是用来说明行为并非全由基因解释。','B 先天二分与基因和环境共同起作用不符。','C 忽略末段强调的环境作用。','D 从学校、家庭教育影响合作合理推出可以培养。']
};
async function applyCuratedExamNotes(paper) {
  if(examPaperId(paper)!=='2026-06-1') return;
  for(const section of paper.sections){
    if(section.part==='writing') continue;
    for(const q of section.questions){
      const row=(section.part==='matching'?matchingNotesJune26:carefulNotesJune26)[q.number];
      if(!row||q.optionsReasons.length||alphabet[q.answer]!==row[1]) continue;
      const compact=[q.prompt,...(q.options||[])].map(t=>t.toLowerCase().replace(/[^a-z0-9]/g,'')).join('|');
      const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(compact));
      const signature=Array.from(new Uint8Array(digest).slice(0,8),byte=>byte.toString(16).padStart(2,'0')).join('');
      if(signature!==row[0]) continue;
      const location=section.paragraphs.findIndex(paragraph=>paragraph.toLowerCase().includes(row[2].toLowerCase()));
      if(location<0 || section.part==='matching'&&(location!==q.answer||section.paragraphs.length!==matchingTopicsJune26.length)) continue;
      const paragraph=section.paragraphs[location];
      const evidence=splitSentences(paragraph).find(sentence=>sentence.toLowerCase().includes(row[2].toLowerCase()));
      const matching=section.part==='matching';
      const rationale=matching?row[3]:row[4];
      q.promptZh=q.promptZh||(matching?'题意线索　'+row[3]:row[3]);
      q.location=location;
      q.evidence=evidence || q.evidence;
      q.explanation=rationale;
      q.synonym=matching?row[4]:row[5];
      q.keywords=[(matching?row[5]:row[6]).split('|')];
      q.optionsReasons=matching?matchingTopicsJune26.map((topic,i)=>i===q.answer?rationale:
        `本段重点是「${topic}」，逐一核对题句后，关键事实落在 ${alphabet[q.answer]} 段。`):row.slice(7);
      q.noteOrigin='本项目原创解题笔记';
    }
  }
}
