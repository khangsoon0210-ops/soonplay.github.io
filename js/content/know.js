// Questions about what this person loves and used to do. They are the expert here.
// One line each: question ; right answer ; wrong ; wrong ; little fact.  "English|中文"
import { B, opt, pick, fresh, choices } from './kit.js';
const b = s => B(...s.split('|'));
const pack = (id, text) => text.trim().split('\n').map((l, i) => { const [q, ok, w1, w2, fact] = l.split(' ; ').map(s => b(s.trim())); return { id: `${id}-${i}`, q, ok, wrong: [w1, w2], fact }; });

export const HOBBY = {
  cook: pack('cook', `
What makes bread dough rise?|发面靠什么？ ; Yeast|酵母 ; Pepper|胡椒 ; Vinegar|醋 ; Give it a warm place and some time.|放在暖和的地方，等一等就发了。
What is tofu made from?|豆腐是用什么做的？ ; Soybeans|黄豆 ; Rice|大米 ; Milk|牛奶 ; Soak, grind, boil, then set.|泡、磨、煮，再点卤。
You are steaming fish. What helps with the smell?|蒸鱼时，放什么去腥？ ; Ginger|姜 ; Sugar|糖 ; Jam|果酱 ; A few slices are enough.|几片就够香。
The soup is too salty. What do you do?|汤太咸了，怎么办？ ; Add some water|加点水 ; Add more salt|再加盐 ; Turn off the light|关灯 ; A piece of tofu or potato is good in it too.|放点豆腐或土豆也不错。
Which one do we peel before eating?|哪一样要剥皮才吃？ ; Banana|香蕉 ; Bread|面包 ; Cake|蛋糕 ; Easy with no knife.|不用刀，最方便。`),
  garden: pack('garden', `
Which plant needs very little water?|哪种植物最不需要浇水？ ; Cactus|仙人掌 ; Rice|水稻 ; Lotus|荷花 ; It stores water inside.|它自己会存水。
What do bees take from flowers?|蜜蜂到花里采什么？ ; Nectar|花蜜 ; Leaves|叶子 ; Seeds|种子 ; They turn it into honey.|回去酿成蜂蜜。
What colour is a tomato before it is ripe?|番茄还没熟是什么颜色？ ; Green|绿色 ; Blue|蓝色 ; Black|黑色 ; Then the sun does its work.|晒够太阳就红了。
The leaves are drooping and the soil is dry. What now?|叶子垂下来，土也干了，怎么办？ ; Water it|浇水 ; Cut it down|砍掉 ; Move it to a drawer|放进抽屉 ; It often perks up in an hour or two.|过一两个小时，常常就精神了。
Which flower turns to face the sun?|哪种花会朝着太阳？ ; Sunflower|向日葵 ; Rose|玫瑰 ; Lily|百合 ; Young ones follow it all day.|小的时候，整天跟着太阳转。`),
  music: pack('music', `
Do, re, mi, fa… what comes next?|哆、来、咪、发……下一个是？ ; Sol|唆 ; La|拉 ; Do|哆 ; Sing it through once?|要不要唱一遍？
Which instrument has two strings?|哪种乐器只有两根弦？ ; Erhu|二胡 ; Guitar|吉他 ; Piano|钢琴 ; Two strings, so much feeling.|两根弦，能拉出好多感情。
Who sang "The Moon Represents My Heart"?|《月亮代表我的心》最有名的是谁唱的？ ; Teresa Teng|邓丽君 ; Bruce Lee|李小龙 ; Yao Ming|姚明 ; Shall we play it today?|今天放来听听？
Which one do you blow into?|哪一种是用嘴吹的？ ; Flute|笛子 ; Drum|鼓 ; Violin|小提琴 ; Bamboo ones sound lovely.|竹笛的声音特别好听。
What colours are piano keys?|钢琴的键是什么颜色？ ; Black and white|黑色和白色 ; Red and green|红色和绿色 ; All blue|全是蓝色 ; Eighty-eight of them.|一共八十八个。`),
  ball: pack('ball', `
How many players does one football team have on the pitch?|足球场上，一队有几个人？ ; 11|11个 ; 5|5个 ; 20|20个 ; Ten and a goalkeeper.|十个人加一个守门员。
Who may use their hands in the penalty area?|在禁区里，谁可以用手？ ; The goalkeeper|守门员 ; The striker|前锋 ; Everyone|每个人 ; Everyone else, feet only.|其他人只能用脚。
What does a red card mean?|红牌是什么意思？ ; Leave the pitch|罚下场 ; Take a rest|休息一下 ; One more goal|多得一分 ; Two yellows make a red.|两张黄牌就是一张红牌。
How often is the World Cup held?|世界杯几年一次？ ; Every 4 years|4年 ; Every year|1年 ; Every 10 years|10年 ; Which one do you remember best?|你最记得哪一届？
How long is a normal match?|一场比赛正常踢多久？ ; 90 minutes|90分钟 ; 20 minutes|20分钟 ; 5 hours|5小时 ; Two halves of 45.|上下半场各45分钟。`),
  travel: pack('travel', `
Which country has the Great Wall?|长城在哪个国家？ ; China|中国 ; France|法国 ; Egypt|埃及 ; You need good shoes for it.|去爬要穿双好鞋。
Where is the Eiffel Tower?|埃菲尔铁塔在哪里？ ; Paris|巴黎 ; Tokyo|东京 ; Beijing|北京 ; It is lit up at night.|晚上会亮灯。
Which country has Mount Fuji?|富士山在哪个国家？ ; Japan|日本 ; Thailand|泰国 ; Canada|加拿大 ; Snow on top for much of the year.|山顶大半年都有雪。
Where would you see the great pyramids?|想看大金字塔，要去哪里？ ; Egypt|埃及 ; England|英国 ; Singapore|新加坡 ; More than 4,000 years old.|已经四千多年了。
What do you need to fly to another country?|坐飞机出国，一定要带什么？ ; Passport|护照 ; Umbrella|雨伞 ; Pillow|枕头 ; Check the date on it too.|也要看看有没有过期。`),
  games: pack('games', `
How many people play a table of mahjong?|一桌麻将几个人打？ ; 4|4个 ; 2|2个 ; 7|7个 ; East, south, west, north.|东南西北，刚好四个。
In Chinese chess, how does the horse move?|中国象棋里，马怎么走？ ; In an L shape|走"日"字 ; Straight ahead only|只走直线 ; It never moves|从来不动 ; Watch out for a blocked leg.|小心"蹩马腿"。
How many cards in a pack, without the jokers?|一副扑克牌，去掉大小王有几张？ ; 52|52张 ; 30|30张 ; 100|100张 ; Four suits of thirteen.|四种花色，每种十三张。
What colours are the stones in Go?|围棋的棋子是什么颜色？ ; Black and white|黑和白 ; Red and blue|红和蓝 ; Gold and green|金和绿 ; Black goes first.|黑棋先走。
What lies across the middle of a Chinese chess board?|中国象棋棋盘中间是什么？ ; A river|河 ; A mountain|山 ; A bridge|桥 ; 'The river of Chu and the border of Han.'|楚河汉界。`),
  fish: pack('fish', `
What do you put on the hook?|鱼钩上要放什么？ ; Bait|鱼饵 ; A button|纽扣 ; A leaf|树叶 ; A worm works well.|蚯蚓就很好用。
The float goes under. What does it mean?|浮漂往下沉，是什么意思？ ; A fish is biting|鱼上钩了 ; It is lunch time|该吃午饭了 ; The rod is broken|鱼竿坏了 ; Now, gently does it.|稳住，慢慢来。
Which one lives in a river?|哪一种住在河里？ ; Carp|鲤鱼 ; Whale|鲸鱼 ; Octopus|章鱼 ; It leaps the dragon gate, they say.|鲤鱼跳龙门。
What does a good fisherman need most?|钓鱼最需要什么？ ; Patience|耐心 ; A loud voice|大嗓门 ; A fast car|快车 ; And a cup of tea.|再加一杯茶。`),
  craft: pack('craft', `
What goes through the eye of a needle?|针眼里穿的是什么？ ; Thread|线 ; Rope|绳子 ; Wire|电线 ; Good light makes it easier.|光线好，穿针就容易。
Where does wool come from?|羊毛是从哪里来的？ ; Sheep|羊 ; Cotton plants|棉花 ; Ducks|鸭子 ; A warm coat for them, then for us.|先暖羊，再暖人。
Which little creature makes silk?|丝绸是什么小虫吐的丝？ ; Silkworm|蚕 ; Ant|蚂蚁 ; Butterfly|蝴蝶 ; It eats mulberry leaves.|它吃桑叶。
A button has come off. What do you need?|扣子掉了，需要什么？ ; Needle and thread|针和线 ; Hammer|锤子 ; Glue for wood|木工胶 ; Two minutes and it is done.|两分钟就缝好。`),
  animals: pack('animals', `
Which animal carries a hump across the desert?|沙漠里，背上有驼峰的是？ ; Camel|骆驼 ; Horse|马 ; Cow|牛 ; It can go days without water.|好几天不喝水也行。
Which bird is awake at night?|哪种鸟晚上不睡觉？ ; Owl|猫头鹰 ; Rooster|公鸡 ; Pigeon|鸽子 ; It can turn its head very far round.|它的头能转好大一圈。
A dog wags its tail. How does it feel?|狗摇尾巴，通常是什么心情？ ; Happy|高兴 ; Thirsty|口渴 ; Sleepy|想睡 ; Somebody just came home.|准是有人回家了。
Which one grows up to be a frog?|哪一个长大会变青蛙？ ; Tadpole|蝌蚪 ; Chick|小鸡 ; Kitten|小猫 ; First the back legs, then the front.|先长后腿，再长前腿。
Which one comes first in the Chinese zodiac?|十二生肖排第一的是？ ; Rat|鼠 ; Dragon|龙 ; Pig|猪 ; It rode over on the ox, the story goes.|听说它是坐在牛背上赢的。`),
  story: pack('story', `
What does the Monkey King fight with?|孙悟空用什么兵器？ ; A golden staff|金箍棒 ; A bow|弓箭 ; An umbrella|雨伞 ; It can shrink to the size of a needle.|能变得像绣花针一样小。
Whose place in the army did Mulan take?|花木兰代替谁去当兵？ ; Her father's|父亲 ; Her teacher's|老师 ; The emperor's|皇帝 ; Twelve years away from home.|一去就是十二年。
What was the Titanic?|"泰坦尼克号"是什么？ ; A ship|轮船 ; A train|火车 ; A hotel|酒店 ; Many people cried at that film.|看那部电影，好多人都哭了。
Who was the little man with a bowler hat, a cane and funny shoes?|戴圆帽、拿手杖、走路很好笑的是谁？ ; Charlie Chaplin|卓别林 ; Bruce Lee|李小龙 ; Albert Einstein|爱因斯坦 ; No words needed.|不说话也逗人笑。`),
};
export const JOB = {
  teacher: pack('teacher', `
Your class starts at 8:00 and lasts 40 minutes. When does it end?|你的课8:00开始，上40分钟，几点下课？ ; 8:40|8:40 ; 9:30|9:30 ; 8:10|8:10 ; Then ten minutes of noise.|然后走廊上吵十分钟。
What do you write with on the blackboard?|在黑板上写字用什么？ ; Chalk|粉笔 ; A brush and paint|油漆刷 ; A key|钥匙 ; White dust on every sleeve.|袖子上总是白白的。
A pupil is sitting alone and crying. What first?|有个学生坐着哭，先怎么做？ ; Sit down and listen|坐下来听他说 ; Give more homework|多给点作业 ; Walk past|走过去不理 ; Children remember that for life.|孩子会记一辈子。
30 pupils, and 4 are absent. How many are here?|全班30人，4个没来，来了几个？ ; 26|26个 ; 34|34个 ; 20|20个 ; You always knew who was missing.|少了谁，你一眼就知道。`),
  office: pack('office', `
Your meeting is at 3 and takes one hour. When are you free?|会议3点开始，开一小时，几点有空？ ; 4 o'clock|4点 ; 2 o'clock|2点 ; 7 o'clock|7点 ; If nobody talks too long.|只要没人讲太久。
You are posting a letter. What must go on the envelope?|寄信时，信封上一定要有什么？ ; Address and stamp|地址和邮票 ; A photo|照片 ; Your shoe size|鞋子尺码 ; And post it before five.|赶在五点前寄。
Which holds papers together?|哪一样能把纸夹在一起？ ; Paper clip|回形针 ; Teaspoon|茶匙 ; Comb|梳子 ; There is always one in the drawer.|抽屉里总有一个。
Someone is angry on the phone. What helps most?|电话里有人很生气，怎么做最好？ ; Stay calm and listen|冷静听他说 ; Shout louder|比他更大声 ; Hang up|挂掉 ; You have done that many times.|这种事你见多了。`),
  shop: pack('shop', `
A customer buys something for 35 and gives you 50. How much change?|客人买了35块的东西，给你50块，找多少？ ; 15|15 ; 25|25 ; 5|5 ; Quick as ever.|还是那么快。
You sell 100 worth of goods with 10% off. What is the price?|100块的货打九折，卖多少？ ; 90|90 ; 10|10 ; 110|110 ; A good price brings them back.|价钱公道，客人会再来。
A customer walks in. What comes first?|客人走进店里，先做什么？ ; Say hello|打招呼 ; Close the shop|关店 ; Count the money|数钱 ; A smile costs nothing.|笑一笑，不花钱。
You bought it for 8 and sold it for 12. How much did you make?|8块进货，12块卖出，赚多少？ ; 4|4 ; 20|20 ; 8|8 ; Before rent, of course.|还没算房租呢。`),
  driver: pack('driver', `
The light turns yellow and you are far from the line. What do you do?|黄灯亮了，你离停车线还远，怎么做？ ; Slow down and stop|减速停车 ; Speed up|加速冲过去 ; Sound the horn|按喇叭 ; Better one minute late.|宁等一分钟。
The fuel needle points to E. What now?|油表指到E，怎么办？ ; Fill up|去加油 ; Wash the car|洗车 ; Turn up the radio|开大收音机 ; E is for empty.|E就是没油了。
You feel a flat tyre. What is safest?|感觉爆胎了，怎样最安全？ ; Slow down and pull over|慢慢靠边停 ; Brake as hard as you can|急刹车 ; Keep going|继续开 ; Hazard lights on.|记得打双闪。
What do you check before changing lanes?|变换车道前，先看什么？ ; Mirrors|后视镜 ; The clock|时钟 ; Your phone|手机 ; And a quick look over the shoulder.|再转头看一眼。`),
  factory: pack('factory', `
The machine is jammed. What do you do first?|机器卡住了，第一步做什么？ ; Switch it off|关掉电源 ; Put a hand in|把手伸进去 ; Kick it|踢一脚 ; Safety before speed.|安全第一。
Your shift is 8 hours and starts at 7. When do you finish?|7点上班，做8小时，几点下班？ ; 3 in the afternoon|下午3点 ; Noon|中午12点 ; 9 at night|晚上9点 ; Then home for a rest.|回家好好休息。
What protects your ears from the noise?|机器太吵，用什么保护耳朵？ ; Ear plugs|耳塞 ; Gloves|手套 ; A hat|帽子 ; The best ones you forget you are wearing.|戴久了都忘了。
One box holds 12. How many in 2 boxes?|一箱装12个，两箱有几个？ ; 24|24个 ; 14|14个 ; 36|36个 ; You must have counted thousands.|你数过的，何止几千。`),
  farm: pack('farm', `
Which crop grows standing in water?|哪种庄稼种在水田里？ ; Rice|水稻 ; Wheat|小麦 ; Peanuts|花生 ; Every grain is hard work.|粒粒皆辛苦。
When do we plant, and when do we harvest?|什么时候播种，什么时候收割？ ; Plant in spring, harvest in autumn|春天种，秋天收 ; Plant in winter, harvest next day|冬天种，明天收 ; Any time at all|随便什么时候 ; The land keeps its own clock.|土地有自己的时间。
Dark clouds, and the grain is drying outside. What now?|乌云来了，谷子还晒在外面，怎么办？ ; Bring it in|赶快收进来 ; Water it|再浇点水 ; Take a nap|睡个午觉 ; Everybody runs!|全家一起跑！
Which animal used to pull the plough?|以前耕田靠什么动物？ ; Buffalo or ox|水牛或黄牛 ; Duck|鸭子 ; Cat|猫 ; It knew the field as well as you.|它跟你一样熟那块地。`),
  chef: pack('chef', `
What does your wok need before the food goes in?|下菜之前，锅要先怎样？ ; To be hot|烧热 ; To be frozen|冰一冰 ; To be painted|上油漆 ; Then you hear it sing.|一下锅就"唰"的一声。
Four tables order 3 dishes each. How many dishes?|四桌客人，每桌3道菜，一共几道？ ; 12|12道 ; 7|7道 ; 34|34道 ; And all at once.|还都一起来。
You have cut raw chicken. What before the vegetables?|切完生鸡肉，切菜之前先做什么？ ; Wash the knife and board|洗刀和砧板 ; Nothing|什么都不用 ; Add sugar|加糖 ; A clean kitchen is a safe one.|厨房干净，吃得放心。
How do you know the taste is right?|怎么知道味道对不对？ ; Taste it|尝一口 ; Weigh it|称一称 ; Take a photo|拍张照片 ; No book can do that for you.|书上可教不了。`),
  care: pack('care', `
What do you do before touching a patient?|碰病人之前，先做什么？ ; Wash your hands|洗手 ; Eat lunch|吃午饭 ; Turn off the light|关灯 ; It saves more lives than we think.|这一步救过很多人。
Which temperature is normal for a person?|正常体温大约是多少？ ; About 37°C|大约37度 ; About 20°C|大约20度 ; About 45°C|大约45度 ; Higher than 38 is a fever.|超过38度就是发烧。
A patient is frightened. What helps most?|病人很害怕，怎么做最好？ ; Hold their hand and explain|握住手，慢慢解释 ; Leave the room|走出去 ; Talk faster|说快一点 ; That was half the job.|这也是治病。
A medicine is due every 8 hours. How many times a day?|药每8小时吃一次，一天几次？ ; 3|3次 ; 8|8次 ; 1|1次 ; Even in the night.|夜里也不能漏。`),
  build: pack('build', `
What tells you if a shelf is level?|怎么知道架子平不平？ ; A spirit level|水平尺 ; A thermometer|温度计 ; A calendar|日历 ; Watch the little bubble.|看中间那个小气泡。
What goes between the bricks?|砖头和砖头之间用什么粘？ ; Mortar|水泥砂浆 ; Butter|黄油 ; Sand only|只用沙子 ; Row by row, up it goes.|一排一排往上砌。
What do you put on before going on site?|进工地之前，先戴什么？ ; A helmet|安全帽 ; A tie|领带 ; Earrings|耳环 ; No helmet, no entry.|不戴帽，不进场。
You need to cut a board of 100 cm in half. Where?|一块100厘米的木板，对半锯，量到哪里？ ; 50 cm|50厘米 ; 25 cm|25厘米 ; 80 cm|80厘米 ; Measure twice, cut once.|量两次，锯一次。`),
  home: pack('home', `
Five people at home, two eggs each. How many eggs?|家里五个人，每人两个蛋，要几个？ ; 10|10个 ; 7|7个 ; 25|25个 ; And one always wants more.|总有人还想再来一个。
You have finished ironing. What must you do?|衣服烫完了，一定要做什么？ ; Unplug the iron|拔掉熨斗插头 ; Leave it on the shirt|放在衣服上 ; Water it|给它浇水 ; Good habits keep a home safe.|好习惯，家才平安。
White clothes and a new red shirt. How do you wash them?|白衣服和新的红衣服，怎么洗？ ; Separately|分开洗 ; All together|一起洗 ; In the oven|放进烤箱 ; Or everyone wears pink.|不然全家都穿粉红色。
Guests are coming at 6 and dinner takes 2 hours. When do you start?|客人6点到，做饭要2小时，几点开始？ ; 4 o'clock|4点 ; 8 o'clock|8点 ; 6 o'clock|6点 ; You had it all in your head.|这些全在你心里。`),
};
const ask = (skill, item, level, rng, lead) => ({ id: item.id, kind: 'choice', skill, lead, ask: item.q, done: item.fact, hint: B('Read the answers once more. One of them just feels right.', '再看一遍答案，哪个感觉最对？'),
  options: choices(opt(item.ok), item.wrong.map(w => opt(w)), Math.min(level, 2), rng) });
export function hobby({ loves = [], want, seen, level, rng }) {
  const keys = want ? [want] : loves.filter(k => HOBBY[k]), all = (keys.length ? keys : Object.keys(HOBBY)).flatMap(k => HOBBY[k].map(x => ({ ...x, id: 'hob-' + x.id })));
  return ask('knowledge', fresh(all, seen, rng), level, rng);
}
export function job({ work, seen, level, rng }) {
  if (!JOB[work]) return null;
  return ask('knowledge', fresh(JOB[work].map(x => ({ ...x, id: 'job-' + x.id })), seen, rng), level, rng);
}

// "What was this for?" Old things wake old memories.
const OLD = [
  ['🧮', 'The abacus|算盘', 'Adding up money|算账', ['Cooking rice|煮饭', 'Combing hair|梳头'], 'Click, click, and the sum was done.|噼里啪啦，账就算好了。'],
  ['☎️', 'The telephone with a cord|有线电话', 'Talking to people far away|跟远方的人说话', ['Weighing fruit|称水果', 'Boiling water|烧水'], 'You could not walk off with it.|拿着它可走不远。'],
  ['📻', 'The radio|收音机', 'Hearing news and songs|听新闻、听歌', ['Keeping food cold|冷藏食物', 'Drying clothes|烘衣服'], 'The whole family sat around it.|全家人围着听。'],
  ['📼', 'The video tape|录像带', 'Watching films at home|在家看电影', ['Taping up boxes|封箱子', 'Playing cards|打牌'], 'And rewinding it afterwards!|看完还要倒带！'],
  ['📷', 'The film camera|胶卷相机', 'Taking photos|拍照', ['Telling the time|看时间', 'Lighting a fire|点火'], '36 pictures, so you chose carefully.|一卷36张，舍不得乱拍。'],
  ['🏮', 'The oil lamp|油灯', 'Giving light at night|晚上照明', ['Washing dishes|洗碗', 'Making calls|打电话'], 'Homework by a small flame.|就着一点火光写作业。'],
  ['🪭', 'The hand fan|扇子', 'Keeping cool|扇凉', ['Writing letters|写信', 'Cutting paper|剪纸'], 'Summer nights outside, before air-con.|没有空调的夏夜，坐在门口乘凉。'],
  ['✉️', 'The letter|信', 'Sending news to family|给家人报平安', ['Wrapping fish|包鱼', 'Cleaning windows|擦窗'], 'You waited weeks for a reply.|等回信要等好几个星期。'],
  ['🧵', 'Needle and thread|针线', 'Mending clothes|补衣服', ['Mending the roof|补屋顶', 'Tuning a piano|调钢琴'], 'New for three years, old for three, patched for three more.|新三年，旧三年，缝缝补补又三年。'],
  ['📺', 'The black-and-white television|黑白电视机', 'Watching shows with the neighbours|跟邻居一起看节目', ['Baking bread|烤面包', 'Ironing shirts|烫衣服'], 'One set, and half the street came to watch.|一家有电视，半条街都来看。'],
  ['🚲', 'The big old bicycle|二八自行车', 'Going to work, with the family on the back|上班，后座还载着家人', ['Mixing cement|拌水泥', 'Catching fish|捕鱼'], 'Everything you owned could ride on it.|什么东西都能往上面放。'],
  ['📠', 'The typewriter|打字机', 'Typing letters|打信件', ['Playing tunes|放音乐', 'Making noodles|压面条'], 'Tap, tap, ding!|嗒嗒嗒，叮！'],
  ['🎞️', 'The outdoor film show|露天电影', 'Watching films under the stars|在星空下看电影', ['Growing rice|种稻子', 'Fixing shoes|修鞋'], 'You carried your own stool.|自己搬小板凳去占位子。'],
  ['⚖️', 'The balance scale|天平秤', 'Weighing things|称重量', ['Playing music|放音乐', 'Heating the room|取暖'], 'A fair trader kept it level.|做买卖，最讲公道。'],
];
export function oldies({ seen, level, rng }) {
  const [pic, name, ok, wrong, fact] = fresh(OLD.map((o, i) => Object.assign([...o], { id: 'old-' + i })), seen, rng), i = OLD.findIndex(o => o[0] === pic);
  return { id: 'old-' + i, kind: 'choice', skill: 'knowledge', pic, big: b(name), ask: B('What did we use it for?', '这是用来做什么的？'), hint: B('Think of the house you grew up in. Where did it stand?', '想想小时候的家，它放在哪里？'), done: b(fact), options: choices(opt(b(ok)), wrong.map(w => opt(b(w))), Math.min(level, 2), rng) };
}
