// Each entry points to the sentence(s) inside the existing answer paragraph.
// D: detail, M: main idea, I: inference, S: meaning in context.
const focusRows = [
'D2|extra work for their staff|more work for staff;D3|at a fixed time every evening|regular collections;D3|ask nearby farms to donate vegetables|increase the supply of vegetables',
'D2|recording more words helped students understand more|taking more notes improved understanding;D2|explain ideas in their own words|explain ideas;D2|pause from time to time and write a short summary|stop occasionally and summarize',
'D2|care for the ground|look after beds;D2|afraid of doing something wrong in front of their neighbors|feared making visible mistakes;D12|small jobs without a long-term commitment|jobs on different schedules;D1|a wider range of residents|a more varied group of people;M12|drew a wider range of residents|growing participation',
'D3|routine reports were being finished later|regular reports took longer to complete;D3|remembering what one was doing|reconstructing the task;I34|latest acceptable reply time|which messages could reasonably wait;D1|received fast help|without slowing urgent support;M23|an agreed part of the process|common expectations make delayed replies workable',
'D4|the largest share of waste|the largest amount of waste;I23|the same fixed serving and different appetites|the serving exceeded what some wanted;D3|serve each customer twice|double their service work;D2|the promise of a free refill|get extra food without paying;M123|without the risk of staying hungry|a low-risk choice',
'D2|feel familiar and mistaken for learning|familiarity is confused with actual learning;D3|the same total amount of time|the same total study time;D2|practiced recalling the words|the recall group;D23|lists as a source of feedback|check your attempts after recalling;I23|bring a word to mind appears to strengthen memory|a more demanding activity may improve later recall',
'D1|find waiting more comfortable|improve passengers’ comfort while waiting;D2|shaded after lunch and exposed at ten|shade at the same stop could change;D3|a fence and a wide road separated the park|physically separated from the passengers;D2|newly planted trees take years|could not offer much shade immediately;M12|what people actually experience|real user experience',
'D2|asks owners to stay at the worktable|involves the owners in the examination;I23|provides a lesson even if the lamp cannot be fixed|an unsuccessful repair can teach a lesson;D2|felt able to describe what had gone wrong|could explain the fault;D1|cannot replace professional repairs|not a substitute for skilled work;M3|turns a product failure into an occasion for learning|build practical understanding',
'D1|a new road surface|a different road surface;D3|platforms striking the pavement|platforms hitting the road;D2|without changing their schedule|required no change to the delivery schedule;D3|reduced the number of very loud moments|extremely loud episodes less frequent;M23|more disturbing than the average level alone would suggest|averages can conceal disruptive events',
'D23|medically accurate but not easy to use|trouble using medically correct instructions;I23|reading words differed from knowing how to act|repeating terms did not guarantee understanding;D12|a short answer appeared first|a direct answer preceded details;D3|interpreted it in conflicting ways|drew inconsistent meanings;M2|make the intended decision after reading|judge clarity by whether readers can act',
'D3|handled school tasks well but could not last a morning|worked well but had weak batteries;D12|special equipment and parts not guaranteed|special tools and uncertain availability;D2|estimated the cost over several years|cost over a number of years;D1|software is no longer supported|end of support for its software;I23|before a product enters the classroom|at the time of purchase',
'D2|brighter in photographs|photographs showing a brighter trail;D3|adjacent shadows appear deeper|nearby shadows look darker;D1|shields that directed light downwards|shields to send light toward the ground;D2|changes in ground level|differences in ground height;M2|from maximum brightness to useful visibility|brightness versus useful visibility',
'D2|remembered the activity without describing the idea|participation without understanding the science;D1|what they expected to happen|what they thought would happen;D3|describing what they saw|putting observations into words;D1|some needed labels, others benefited from a question|different aids depending on the display;M2|connect an observation to an explanation|turn an activity into a chance to understand',
'I23|signs stayed in place for weeks, even on dry days|warning remained even when the road was dry;D3|additional travel time required by the higher route|extra time expected for the higher route;D23|associated rain rather than seawater with flooding|flooding required recent rainfall;D2|a time, an alternative and a recognizable cause|actionable details that made it credible;I23|what changes from day to day|reflect when and why conditions change',
'D2|no email address or did not want reminders|lacked an address or did not want reminders;D12|required home address and optional email looked alike|an optional field looked required;D3|distinguish a choice from an omission|whether no reminder was a deliberate choice;D1|the number of usable email addresses increased|more addresses that could actually be used;I3|confusion or deliberately expressed preference|one outcome can have multiple reasons',
'D3|observing how the equipment was used|observe how refrigeration equipment was being used;D23|saved walking time while moving stock|save time while carrying stock;D1|prepare a complete load while the door remained closed|gather several boxes before opening;D3|energy use fell in both shops|electricity use dropped;D3|everyday work versus condition of a machine|operating habits versus equipment problems',
'D2|rose in good weather and fell in autumn|increased in favorable weather but did not last;D23|a broad avenue with heavy traffic|a busy crossing;D3|did not wait at so many busy junctions|less time waiting at crowded intersections;D12|notice crossings, bike parking and lighting|learn practical details of the route;M23|an incentive and a feasible way to act|a reward with a workable option',
'D1|not enough applicants for entry-level jobs|trouble finding candidates for basic positions;D34|listed them as hobbies with little about responsibilities|described activities without stating responsibilities;D12|check a sample order and explain their response|demonstrate how to handle a task;D3|owners still made their own decisions|shops’ authority over hiring;S2|transferred from one setting to another|used effectively in a different situation',
'D2|inspection, packaging, and transport|additional handling and transportation;D23|no information on how the garment would sit|could not tell which size would fit;D3|a similar item they already owned|a similar garment at home;D1|fewer customers ordered several sizes|multiple-size orders became less common;I23|carefully planned to deal with uncertainty|deliberate responses to limited information',
'I3|no obvious place for an unusual condition|omit unusual problems outside fixed categories;D2|did not fit the usual categories|not covered by existing categories;D2|could see whether it led to another inspection or action|whether and how an observation was acted on;D12|some became new items|turned into regular checklist items;M3|current knowledge can improve with unusual observations|consistency while remaining open to new evidence',
'D23|whether silence meant they had not followed|whether lack of speaking meant lack of understanding;D2|used the central concept correctly|showed a good grasp of the material;D3|two examples differed in the overlooked feature|compared examples focused on the overlooked difference;D12|did not replace spoken discussion|supplemented spoken discussion;M2|readiness to speak differs from evidence of learning|one measure can reflect willingness as well as learning',
'D2|a prediction was “wrong” when a day stayed dry|wrong simply because no rain fell;D1|most of the day would be rainy|rain would last most of the day;D1|relevant time window and when plans were affected|time window and implications for plans;I3|remain uncertain while providing guidance|guide an action even if uncertain;M12|make the limits visible and connect to a decision|limits and decision-making value clearer'
];

const readingTypes = {D:'细节题', M:'主旨题', I:'推断题', A:'态度题', S:'同义替换'};
const splitSentences = paragraph => paragraph.replace(/([.!?])\s+(?=[A-Z“"‘])/g,'$1\n').split('\n');
const focusById = new Map();
focusRows.forEach((row,i)=>row.split(';').forEach((entry,j)=>{
  const [key, original, equivalent] = entry.split('|');
  const id = i<2 ? `r${i}-${j}` : `careful-${String(i-1).padStart(2,'0')}-${j+1}`;
  focusById.set(id,{type:key[0], evidenceIndices:[...key.slice(1)].map(n=>Number(n)-1), original,equivalent});
}));

// Four additional attitude questions use the original passages and their verified context.
const attitudeRows = [
[2,3,'23','What is the author’s attitude toward relying on individual willpower to manage interruptions?','作者对靠个人意志力应付打扰持什么态度？',
  'did not depend on each employee','doubts that willpower alone is enough',
  'Doubtful that it is sufficient on its own.|怀疑单靠意志力足够。|末段把成效归因于团队约定，并明确排除各自努力忽略消息是成因。',
  'Confident that it works better than clear rules.|确信它比清晰规则更有效。|末段表明起作用的是共同流程，不是个体控制。',
  'Uninterested in how workers manage messages.|对员工如何处理消息不感兴趣。|整篇文章都在解释消息安排怎样影响工作。',
  'Certain that employees cannot focus under any arrangement.|确信任何安排下员工都无法专注。|新安排下报告更早提交，说明改善是可能的。'],
[6,3,'13','How does the author view the value of the repair café?','作者怎样看待维修咖啡馆的价值？',
  'cannot replace professional repairs; an occasion for learning','useful for learning, with limits',
  'Useful for learning, though its role has limits.|有助于学习，但作用有边界。|结尾先承认不能代替专业维修，再肯定它能把故障变成学习机会。',
  'A complete replacement for professional repairs.|可以完全取代专业维修。|结尾直接说涉及安全时不能取代专业维修。',
  'Worthwhile only when an object is fixed.|只有修好物品时才有用。|文章用坏灯线说明修不好也能学到东西。',
  'Too specialized for ordinary items.|对普通物品而言过于专业。|开头的台灯、收音机正是普通家庭物品。'],
[10,3,'12','How does the author assess the trail lighting project after the redesign?','作者如何评价重新设计后的步道照明？',
  'fewer complaints about glare; useful visibility','approves of the more targeted approach',
  'Positively, because it improved visibility with fewer complaints about glare.|持肯定态度，因为它改善了实用能见度并减少了眩光投诉。|末段用更少的眩光投诉和稳定的夜间使用量说明恰当照明的价值。',
  'Negatively, because evening use fell sharply.|持否定态度，因为夜间使用量锐减。|末段明确写 no substantial decline。',
  'Enthusiastically, because maximum brightness was achieved.|热情肯定，因为达到了最大亮度。|设计目标已从亮度最大化改为实用可见度。',
  'Indifferently, because the project made no measurable change.|态度冷淡，因为项目没有任何可测变化。|末段给出眩光投诉这一比较结果。'],
[20,3,'12','Which best describes the forecasters’ attitude toward uncertainty?','哪项最能描述预报员对不确定性的态度？',
  'make the limits of the available information visible','acknowledge and explain uncertainty',
  'They accept it and want its limits understood.|他们接受不确定性，希望听众理解信息的边界。|结尾明确说目的不是消除不确定性，而是让信息的局限清楚可见。',
  'They regard it as proof that forecasts are useless.|他们把不确定性视为预报无用的证据。|文章说不确定的预报仍可提供决策帮助。',
  'They believe it should be hidden from listeners.|他们认为应该向听众隐瞒这种不确定性。|让信息局限可见与隐瞒方向相反。',
  'They are confident it can be eliminated by stating a time window.|他们相信注明时段就能消除不确定性。|注明时段让信息更可用，不会消除概率预报的不确定性。']
];

const matchingAdditions = [
[['The map treats the recorded conditions as temporary observations.','地图把记录的状况视为特定时间的观察结果。',7,'at a given time → temporary observations。地图记录特定时间的观察，并不保证未来情况一样。'],['Public amenities were located on the online map.','网上地图标出了公共便利设施的位置。',4,'benches, drinking fountains and sheltered places → public amenities。']],
[['A more flexible loan system uses two choices for return times.','更灵活的借用制度提供两个归还时段。',4,'choose one of two return windows → two choices for return times。'],['Participants first learn how to use equipment before borrowing it.','参加者在借用设备之前先学习操作。',2,'attend a short demonstration before taking an item home → learn how to use equipment first。']],
[['Two food options were used in a trial to speed up service.','加快供餐的试行措施用了两种菜品。',2,'an express counter for two dishes → two food options to speed up service。'],['A communication campaign showed how much work went into a meal.','宣传活动展示了一餐饭背后付出的劳动量。',6,'the sequence of work behind a single lunch → how much work went into a meal。']],
[['The actual starting points of many late journeys differed from initial expectations.','不少深夜行程的出发地点与最初预期不同。',0,'the heaviest use came from a hospital and a distribution centre，预期却是影院和餐厅附近最忙。'],['Some low-ridership services remained because passengers had limited alternatives.','部分客流较少的线路因为乘客可选方式有限而保留下来。',7,'kept services that looked quiet; few alternatives → low-ridership services remained for lack of alternatives。']],
[['An analysis found that pressure on seats fell after a short period.','分析发现，短期过后座位需求下降。',0,'demand was high during one week, then fell → pressure on seats fell after a short period。'],['Obtaining a seat and finishing a class were counted separately.','获得名额和完成课程分别统计。',7,'reported how many seats were filled and tracked how many completed → counted separately。']],
[['The growers aimed to protect a supply for a regular food stall.','种植者希望保住定期食品摊点的供应。',0,'cut water use without reducing that supply，指不减少每周摊点的蔬菜供应。'],['Other gardeners were encouraged to use locally appropriate tests.','其他园丁被鼓励采用适合当地情况的测试。',7,'repeat the tests appropriate to their own circumstances → use locally appropriate tests。']],
[['A committee wanted exchange to work without direct family coordination.','委员会希望家庭无需私下协调也能交换校服。',0,'without requiring families to arrange a private exchange → without direct family coordination。'],['Two schools shared volunteer training without combining their stocks.','两所学校共享志愿者培训，同时各自保留库存。',7,'share training while keeping their collections separate，直接对应。']],
[['People added details missing from printed captions.','人们补充了印刷说明中没有的细节。',0,'details that were never printed beneath photographs → details missing from printed captions。'],['Visitor counts were less important than whether the collection elicited contributions.','比起参观人数，更重要的是馆藏是否促成新的贡献。',7,'prompted more stories and comments even if visitors did not rise → elicited contributions。']],
[['A survey first compared the physical settings rather than personal routines.','调查先比较建筑环境，之后才看个人习惯。',0,'how the buildings differed before looking at individual habits → compare physical settings first。'],['A local route should be studied before committing to physical changes.','作出设施改动之前应先观察当地动线。',7,'observe local patterns before equipment is ordered → study a local route before physical changes。']],
[['The lecturer checked practical use after the projects left the classroom.','老师在作品离开教室后检查了实际使用情况。',0,'returned after a month to describe how often they used their designs → checked practical use。'],['Handling objects moved viewers’ attention from appearance toward function.','亲手操作物品让参观者从关注外观转向关注功能。',7,'shifted from how it looked to what they could do with it → from appearance toward function。']]
];

const synonymRows = [
[1,3,'1','What is closest in meaning to “drew a wider range of residents”?','“drew a wider range of residents”最接近哪个意思？','drew a wider range of residents','attracted a more diverse group of residents',
 'Attracted a more diverse group of residents.|吸引了更多不同类型的居民。|drew 在此指吸引，a wider range 强调居民群体更加多样。',
 'Provided more land to each resident.|向每位住户分配更多土地。|range 修饰 residents，和每户土地面积无关。',
 'Drew a picture covering a wide area.|画了一张覆盖范围广的图。|draw 的宾语是参加的人，不能在此理解为画图。',
 'Attracted only a larger number of experienced gardeners.|只吸引了更多有经验的园丁。|range 侧重种类更多，原文还提到新人可以学习。'],
[2,2,'34','Which phrase restates “the latest acceptable reply time”?','哪个短语改写了“the latest acceptable reply time”？','the latest acceptable reply time','the deadline for an acceptable response',
 'The deadline for an acceptable response.|最晚可以接受的答复时间。|latest acceptable 是仍可接受的最晚点，reply 就是 response。',
 'The time when a message was originally sent.|一条消息最早发出的时间。|reply 发生在发出消息以后，原文讨论回复时限。',
 'The delay after a deadline has already passed.|错过截止时间后的延误。|这里指截止时点本身，而非之后延误了多久。',
 'The quickest possible response to any message.|每条消息所能获得的最快答复。|latest 与 quickest 的时间方向相反。'],
[4,2,'23','What does “bring a word to mind” mean in the passage?','文中的“bring a word to mind”是什么意思？','bring a word to mind','retrieve the word from memory',
 'Retrieve the word from memory.|从记忆中主动想起这个词。|上一句用 recalling 描述同一行为，强调主动提取。',
 'Recognize the word on a printed list.|在印刷清单里认出这个词。|末句把 recognizing 与主动想起作区分。',
 'Translate the word aloud into another language.|大声把这个词译成另一种语言。|测试要求记住单词，没有规定口译。',
 'Copy the word several times while looking at it.|看着这个词反复抄写。|抄写依赖眼前原词，回忆要求从记忆提取。'],
[7,1,'1','What does “short, sharp increases” describe here?','这里的“short, sharp increases”描述什么？','short, sharp increases','brief, sudden rises in noise',
 'Brief, sudden rises in noise.|短暂突然的噪声上升。|short 对应 brief，sharp 描述变化很突然，increases 表示上升。',
 'A steady level of noise most of the day.|持续大半天的稳定噪声。|steady 与 sharp increases 不同，原文并列区分了两者。',
 'A series of gradual decreases at dawn.|黎明时一连串缓慢下降。|increases 是上升，sharp 也不是渐变。',
 'A change in the pitch of all traffic sounds.|所有交通声音音调的改变。|根据上下文测量的是噪声程度，未讨论音调。'],
[8,2,'3','Which expression restates “interpreted it in conflicting ways”?','哪个表达改写了“interpreted it in conflicting ways”？','interpreted it in conflicting ways','understood the image in incompatible ways',
 'Understood the image in incompatible ways.|对图片的理解彼此矛盾。|interpreted 是怎样理解，conflicting 表示解读不一致。',
 'Found the image unattractive for the same reason.|出于同一理由认为图片不好看。|原文说即使图很吸引人，理解冲突也会被删。',
 'Agreed completely on what the image meant.|完全同意图片表达的意思。|agreed completely 与 conflicting 正好相反。',
 'Copied the image in several artistic styles.|用几种艺术风格复制了图片。|interpret 在此指理解含义，没有复制活动。'],
[11,3,'2','What does “the criterion remained the same” indicate?','“the criterion remained the same”表示什么？','the criterion remained the same','the standard for judging a change did not vary',
 'The standard for judging a change did not vary.|衡量改动的标准没有变。|criterion 指衡量标准，remained the same 指没有变化。',
 'The exhibits all used the same solution.|展品全都用了同一种解决方案。|原文明确说方案 varied，标准相同不等于做法相同。',
 'The equipment remained in exactly the same place.|设备还在完全相同的位置。|criterion 不是设备位置，文章讲教学效果。',
 'The visitors were always asked exactly the same question.|来访者回答的题始终完全一样。|文章统一的是能否连接观察与解释，没有规定使用相同问题。'],
[12,3,'2','Which word is closest in meaning to “credible” in the passage?','文中的“credible”与哪个词最接近？','more credible','more believable',
 'Believable.|可信的。|提供具体时间、备选线路和原因，使警告更值得相信。',
 'Predictable.|可预测的。|文中说更可信的是警告信息，并没有改写洪水的可预测程度。',
 'Profitable.|有利可图的。|标志用于安全判断，文章没有讨论利润。',
 'Permanent.|永久的。|可信不等于常设，旧标志放置太久反而容易被忽视。'],
[14,3,'3','What does “the condition of a machine” refer to here?','这里的“the condition of a machine”指什么？','the condition of a machine','the physical state of the equipment',
 'The physical state of the equipment.|设备本身的状况。|原文区分日常操作造成的能耗，以及机器自身状态造成的能耗。',
 'A rule that workers must follow while stocking.|员工补货时必须遵守的规则。|condition 可表示条件，但 of a machine 在此是机器状态。',
 'The price of buying a replacement unit.|更换设备需要的购买价格。|费用在决策中有用，但 condition 不是价格。',
 'The number of machines a shop keeps in stock.|店里库存机器的数量。|原文关注设备运转与能源损耗，不是在数设备库存。']
];
