const labels = {read:'阅读理解',listen:'听力训练',vocab:'高频词汇',write:'作文与审题',translate:'翻译'};
const words = `access|获得或使用的机会|availability
afford|负担得起|have enough money for
approach|方法|method
assess|评估|evaluate
assume|假定|suppose
available|可获得的|accessible
benefit|益处|advantage
challenge|挑战|difficulty
claim|声称|assert
conduct|开展|carry out
consequence|后果|result
consume|消耗|use up
contribute to|促成|help bring about
decline|下降|decrease
demand|需求|need
despite|尽管|in spite of
encounter|遇到|come across
encourage|鼓励|motivate
ensure|确保|make certain
essential|必不可少的|necessary
evidence|证据|proof
expand|扩大|extend
factor|因素|element
frequent|频繁的|often occurring
impact|影响|effect
imply|暗示|suggest indirectly
indicate|表明|show
issue|问题|problem
maintain|维持|keep
obtain|获得|acquire
occur|发生|happen
participate|参加|take part
perspective|观点|point of view
prevent|阻止|stop
priority|优先事项|top concern
promote|促进|encourage
provide|提供|supply
reduce|减少|cut down
rely on|依赖|depend on
replace|取代|take the place of
require|需要|need
respond to|回应|react to
significant|显著的|noticeable
solution|解决办法|way to solve a problem
tend to|往往会|be likely to
vary|变化|differ
illustrate|举例说明|explain with examples
compare|比较|examine similarities and differences
discuss|讨论|examine in detail
propose|提出建议|put forward
advantages and disadvantages|利与弊|pros and cons
measure|措施|action
declared|宣布了|announced
delay|推迟|put off
reserve|预订|book
refund|退款|money returned
available seats|空位|seats that can be booked
misleading|误导性的|giving the wrong idea
efficient|高效的|productive with little waste
practical|实用的|useful in real situations`.split('\n').map(x=>x.split('|'));

const writing = `Write an essay on the importance of developing good reading habits.|培养良好阅读习惯的重要性|importance = 重要性
Discuss the advantages and disadvantages of taking online courses.|讨论上网课的利弊|advantages and disadvantages = 利弊
Suggest ways for college students to manage their time effectively.|为大学生有效管理时间提出方法|suggest ways = 建议方法
Write a letter to invite your classmates to a weekend volunteering activity.|写信邀请同学参加周末志愿活动|invite somebody to = 邀请某人参加
Explain why learning from mistakes is valuable.|说明为什么从错误中学习有价值|explain why = 解释原因
Describe a challenge you faced and how you overcame it.|描述面对过的挑战和克服它的经过|overcame = 克服
Discuss whether part-time jobs benefit college students.|讨论兼职是否有益于大学生|whether = 是否
Write a notice about a lecture on environmental protection.|写一则有关环保讲座的通知|notice = 通知
Share your views on the use of smartphones in class.|分享对课堂上使用智能手机的看法|share your views = 分享观点
Compare studying alone with studying in groups.|比较独自学习和小组学习|compare A with B = 比较两者
Propose measures to reduce food waste on campus.|提出减少校园食物浪费的措施|propose measures = 提出措施
Describe a person who has influenced your choice of major.|描述影响你选专业的人|influenced = 影响了
Discuss the role of sports in maintaining mental health.|讨论运动在维持心理健康方面的作用|role = 作用
Write an email to thank a friend for helping you prepare for an interview.|写邮件感谢朋友帮你准备面试|thank somebody for doing = 感谢某人做了某事
Explain how young people can preserve traditional culture.|说明年轻人怎样保护传统文化|preserve = 保护
Discuss the effects of short videos on students’ attention.|讨论短视频对学生注意力的影响|effects on = 对……的影响
Give advice to a freshman who is having difficulty making friends.|给交友有困难的大一新生提建议|freshman = 大一新生
Describe a useful skill you learned outside the classroom.|描述在课堂外学到的一项实用技能|outside the classroom = 课堂外
Discuss whether public transport should be free for students.|讨论公共交通是否应该对学生免费|free for = 对……免费
Illustrate the value of teamwork with an example from your own experience.|用个人经历中的事例说明团队合作的价值|illustrate with an example = 举例说明
Write a proposal for starting a book exchange program in your dormitory.|写一份在宿舍开展图书交换计划的提案|proposal = 提案
Discuss how artificial intelligence may change the way students learn.|讨论人工智能可能怎样改变学生的学习方式|the way students learn = 学生的学习方式
Write a letter of complaint about noise in the library.|写一封关于图书馆噪音的投诉信|complaint = 投诉
Explain why setting realistic goals matters.|解释设定切合实际的目标为什么重要|matters = 有关系、很重要
Discuss the benefits of taking regular breaks while studying.|讨论学习时定期休息的益处|regular breaks = 定期休息
Describe a change that has improved life in your neighborhood.|描述给社区生活带来改善的变化|neighborhood = 社区
Suggest ways of encouraging students to use reusable cups.|提出鼓励学生使用可重复利用杯子的方法|reusable = 可重复使用的
Write an email to apologize for missing a group meeting.|写邮件为缺席小组会议而道歉|apologize for = 为……道歉
Discuss the relationship between sleep and learning efficiency.|讨论睡眠与学习效率的关系|relationship between = 两者的关系
Explain what students can do to identify misleading information online.|说明学生可以怎样识别网上的误导性信息|identify misleading information = 识别误导性信息`.split('\n').map(x=>x.split('|'));
const translations = [
['端午节','端午节是中国的传统节日。许多地方的人们会吃粽子、看龙舟比赛。','The Dragon Boat Festival is a traditional Chinese festival. In many places, people eat zongzi and watch dragon boat races.','a traditional Chinese festival：一个中国传统节日。不会译粽子可用 rice dumplings。'],
['城市交通','近年来，越来越多的城市建设了地铁。地铁让市民出行更加方便。','In recent years, more and more cities have built subway systems. The subway makes it easier for residents to get around.','make it easier for somebody to do：让某人更容易做某事。'],
['移动支付','在中国，人们可以用手机支付日常开支。这种支付方式既快捷又方便。','In China, people can use their phones to pay for everyday purchases. This way of paying is both fast and convenient.','both A and B：既 A 又 B。'],
['教育资源','为了让更多学生获得优质教育，一些学校在网上提供免费课程。','To give more students access to quality education, some schools offer free courses online.','give somebody access to：让某人有机会使用或获得。'],
['社区图书馆','社区图书馆不仅借出书籍，还举办各种活动。许多家长周末带孩子来这里阅读。','Community libraries not only lend books but also organize a variety of activities. Many parents bring their children here to read on weekends.','lend 表示借出。not only A but also B：不仅 A 还 B。'],
['绿色能源','随着技术的发展，越来越多的家庭开始利用太阳能来发电。','With the development of technology, more and more families are using solar energy to generate electricity.','With the development of ...：随着……的发展。'],
['乡村旅游','乡村旅游为当地居民提供了更多就业机会，也让游客了解当地文化。','Rural tourism provides more job opportunities for local residents and helps visitors learn about local culture.','provide something for somebody：为某人提供某物。'],
['中国茶','中国人种茶和饮茶已有很长的历史。如今，茶仍是人们日常生活的一部分。','People in China have grown and drunk tea for a long time. Today, tea is still part of daily life.','have done ... for a long time：某事已持续很久。']
];
const listening = [
['校园讲座','The talk on campus gardening was originally scheduled for Thursday evening. Because the main hall is closed for repairs, the talk will now take place on Friday afternoon in Room twelve. Students who have already registered do not need to sign up again. However, they should bring their student cards because the building is usually closed to visitors.','校园园艺讲座原定周四晚上举行。由于大厅维修，讲座改到周五下午，在12号教室举行。已报名的学生无需重新报名，但应带学生证，因为这栋楼通常不向访客开放。',[
['When will the talk take place?',['Thursday evening','Friday afternoon','Friday evening','Saturday afternoon'],1,'will now take place on Friday afternoon','原先时间是诱饵。now 标出改期后的时间。'],
['What should registered students bring?',['A visitor pass','A gardening tool','A student card','A new registration form'],2,'they should bring their student cards','already registered 的人无需再次报名，但需要带证件。']]],
['社区维修','The neighborhood bicycle workshop opened last spring. It offers free help to people who want to fix their own bikes. The volunteers show visitors how to check their brakes and find holes in tires. The main aim is to teach basic skills, so the volunteers ask each visitor to do the work rather than waiting for someone else to repair the bike.','社区自行车维修工坊去年春天开张。想自己修自行车的人可以免费求助。志愿者教大家检查刹车并找到轮胎上的破洞。工坊的主要目的是传授基本技能，所以志愿者让来访者亲自动手。',[
['What is the main purpose of the workshop?',['To sell cheap bicycles','To collect used tires','To recruit professional mechanics','To teach basic repair skills'],3,'The main aim is to teach basic skills','main aim 和 main purpose 都指主要目的。'],
['What are visitors asked to do?',['Repair their bikes themselves','Wait for someone to do the repair','Bring spare brakes','Pay for a skills test'],0,'ask each visitor to do the work','最后一句明确让来访者自己动手。']]],
['实习交通','When Mia began her internship, she drove to work every day. Then the company raised the parking fee, and she decided to try the bus. The journey takes ten minutes longer, but she can use that time to read. After a month, she found that she was spending less money and arriving at work in a better mood.','米娅刚开始实习时每天开车上班。后来公司提高停车费，她决定试试坐公交车。路上多花十分钟，但她可以利用这段时间阅读。一个月后，她发现自己的花销减少了，到公司时心情也更好。',[
['What made Mia try taking the bus?',['A change in office hours','A move to a new office','An increase in the parking fee','A free bus pass'],2,'the company raised the parking fee','raised 对应 an increase in。通勤略慢是换交通方式之后的感受。'],
['What did Mia discover after a month?',['She spent less on travel','Her trip became ten minutes shorter','She had less time to read','She preferred driving in the morning'],0,'she was spending less money','spend less 对应减少花销。']]],
['早餐计划','Our university tested a low-cost breakfast program this term. At first, the cafe prepared two hundred breakfasts every morning, but many were left over. A survey showed that students wanted to order in advance because they had little time before class. The cafe then allowed orders through its website. Within two weeks, the number of unsold meals fell by half.','学校本学期试行平价早餐计划。起初咖啡馆每天早上做两百份，很多卖不掉。调查显示学生因为课前时间紧，希望能提前预订。咖啡馆随后开通网上预订。两周内，未售出的早餐减半。',[
['Why did students want to order ahead?',['They wanted a larger meal','They had little time before class','They found the prices too high','They wished to change the menu'],1,'because they had little time before class','order ahead = order in advance，原因紧接 because。'],
['What happened after the cafe began taking online orders?',['Prices went up','The cafe stopped selling breakfast','Students ordered twice as many meals','The number of unsold meals dropped'],3,'the number of unsold meals fell by half','fell by half = 减少一半。原文没有交代销量翻倍。']]],
['图书归还通知','This is a message from the city library. The book return box on King Street will be unavailable this weekend while a new entrance is being built. Readers can return books at the railway station instead. The machine there is available all day and night. If a book is due this weekend, readers may also keep it until Monday without paying a late fee.','这里是市图书馆。由于正在修建新入口，国王街的还书箱本周末无法使用。读者可以去火车站还书，那里的机器全天开放。本周末到期的图书也可以留到周一，无须缴纳逾期费。',[
['Where can readers return books this weekend?',['At the new library entrance','At the railway station','At the King Street return box','At the city hall'],1,'return books at the railway station instead','instead 标出替代地点。'],
['What may readers do with books due this weekend?',['Keep them until Monday without a fee','Return them only after Monday','Pay a fee to renew them','Send them to the library by mail'],0,'keep it until Monday without paying a late fee','without paying a late fee = 无须缴纳逾期费。']]]
];
const reading = [
['仔细阅读 · 社区冰箱',[
'A community fridge is a refrigerator that neighbors can use to share food. In one town, volunteers set up a fridge outside a shopping center. They hoped that local stores would donate food that was still safe to eat but unlikely to sell before closing time.',
'At first, few shop owners took part. They were worried that donations would mean extra work for their staff. Volunteers responded by visiting each store at a fixed time every evening. Once owners realized that they only had to put the food in a separate box, more of them joined.',
'The project still faces a challenge. On some days the fridge is full of bread but contains little fresh food. The volunteers are now asking nearby farms to donate vegetables. They also post a list of what is available each morning so people can decide whether a visit is worthwhile.'
],[
['Why were shop owners reluctant to participate at first?',['They had no food left over','They expected more work for staff','They doubted people would take the food','They considered the fridge too far away'],1,1,'extra work → more work。A 把卖不完误读成无剩余；C、D 原文未提。'],
['What made it easier for stores to donate?',['Volunteers arranged regular collections','Stores paid for outdoor fridges','Farms collected the leftover food','Shoppers packed the food'],0,1,'at a fixed time every evening → regular collections。C 把第三段的农场错配到收货环节。'],
['What change are the volunteers trying to make?',['Ask stores to sell more bread','Stop posting daily lists','Move the fridge inside the shopping center','Increase the supply of vegetables'],3,2,'asking nearby farms to donate vegetables → increase the supply of vegetables。A 与面包过剩相反，B 与原文相反。']
], 'Once owners realized that they only had to put the food in a separate box, more of them joined.','Once 引导时间状语从句，that 引导 realized 的宾语从句。店主意识到只需把食物放进单独的箱子后，参与的店主就变多了。'],
['仔细阅读 · 记笔记',[
'Many students type their notes because they can record a lecture quickly. Researchers at a small college wondered whether recording more words actually helped students understand more. They asked two groups to attend the same talk, one using laptops and the other writing by hand.',
'A week later, both groups did equally well on questions about simple facts. But the students who wrote by hand performed better on questions that required them to explain ideas in their own words. The researchers noticed that these students had written fewer words and had often summarized what they heard.',
'The researchers did not conclude that all laptops should be banned. They suggested that students who prefer typing try pausing from time to time and writing a short summary. The habit of selecting important ideas may matter more than the device used to record them.'
],[
['What question did the researchers investigate?',['Which laptop was easiest to use','Whether lectures should be shorter','Whether taking more notes improved understanding','How quickly teachers could speak'],2,0,'recording more words → taking more notes。研究的结果变量是理解程度，速度只是打字的优势。'],
['Which questions did handwriting help with?',['Questions about simple dates','Questions requiring students to explain ideas','Questions asking students to list facts','Questions about how to use a device'],1,1,'in their own words → 自己解释。简单事实题两组表现相同。'],
['What do the researchers recommend to students who type?',['Type every word','Borrow someone else’s notes','Avoid lectures with difficult ideas','Stop occasionally and summarize'],3,2,'pausing from time to time → stop occasionally。A 与选取重点相反。']
], 'The habit of selecting important ideas may matter more than the device used to record them.','used to record them 是过去分词短语，修饰 device。挑选重要观点的习惯可能比记录这些观点所用的设备更重要。'],
['长篇匹配 · 校园二手交易',[
'Students often leave useful items behind when they move out. A group of volunteers noticed that tables, lamps and even unopened notebooks were piling up near rubbish bins. They decided to create a campus exchange desk before the end of the year.',
'The first exchange event attracted many donors but few buyers. Organizers discovered that they had chosen the same date as a major examination. The following year they ran the event on a Saturday after most exams had finished.',
'Some items, such as old fans and radios, did not work. To make them useful again, the team worked with engineering students. Visitors could learn to repair their items instead of immediately throwing them away.',
'The team initially stored items in a small room. It soon ran out of space. A nearby school then offered an empty classroom, and the team agreed to give unsold school supplies to that school.',
'Organizers found that posting pictures with sizes and prices helped buyers decide before visiting. Since then, they have put these details on a simple website.'
],[
['Which paragraph mentions a clash with an examination?',null,1,1,'the same date as a major examination → a clash with an examination。A 提到 end of the year，但没有说撞考试。'],
['Which paragraph describes teaching visitors to fix broken goods?',null,2,2,'learn to repair → learn to fix。D 解决的是空间不足。'],
['Which paragraph describes help with a shortage of storage space?',null,3,3,'ran out of space → shortage of storage space。教室是找到的存储空间。'],
['Which paragraph mentions giving buyers information in advance?',null,4,4,'posting pictures with sizes and prices → information in advance。before visiting 是定位点。'],
['Which paragraph explains why the exchange was started?',null,0,0,'useful items ... piling up near rubbish bins 是创办交换站的起因。']
], 'A nearby school then offered an empty classroom, and the team agreed to give unsold school supplies to that school.','and 连接两个分句。附近一所学校提供了空教室，团队答应把未售出的学习用品给那所学校。'],
['长篇匹配 · 公园里的树',[
'In a survey, many residents said they avoided the park at noon during summer because its paths had very little shade. The city decided to plant more trees along the paths that visitors used most.',
'Planting the same kind of tree everywhere seemed cheap. However, a local expert explained that a single disease could spread quickly if all the trees were alike. The city chose six kinds of trees instead.',
'New trees usually need more water than mature ones. The parks department placed a small bag around each young tree. Water leaked from the bag slowly, keeping the soil moist for several hours.',
'Volunteers used to count only the trees that had been planted. They now check every spring to see how many are still alive. The results help the city find areas where trees are more likely to survive.'
],[
['Which paragraph mentions reducing the risk of disease?',null,1,1,'a single disease could spread → risk of disease。种六种树可以降低同一种病害影响整片树的风险。'],
['Which paragraph describes a change in how success is measured?',null,3,3,'used to count ... now check ... alive：指标从种了多少变成活了多少。'],
['Which paragraph explains how young trees get water?',null,2,2,'water leaked from the bag slowly：水从袋子缓慢渗出。'],
['Which paragraph gives a reason people avoided the park?',null,0,0,'because its paths had very little shade：因为缺少树荫。']
], 'The results help the city find areas where trees are more likely to survive.','where 引导定语从句，修饰 areas。结果帮助市政府找到树木更容易存活的区域。']
];
