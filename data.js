'use strict';

const N = (zh, en) => ({ zh, en });

// I use the latest object art on cards, in bags, and on notebook pages.
const ASSETS = {
  mydei: 'IMG_0337.PNG', phainon: 'IMG_0338.PNG', cake: 'objects/golden-honeycake.webp', sword: 'objects/dawnmaker.webp',
  apples: 'objects/aedes-elysiae-apples.webp', baimi: 'objects/little-baimi.webp', bigye: 'objects/coco.webp', cookie: 'objects/chimera-cookie.webp',
  jar: 'objects/yellow-purple-jar.webp', salad: 'objects/salad.webp', dimi: 'objects/little-dimi.webp',
  milk: 'objects/goat-milk-can.webp', honey: 'objects/honey-stew.webp', crystal: 'objects/blood-crystal.webp',
  cup: 'objects/blood-crystal-cup.webp', ring: 'objects/signet-ring.webp',
  dictionary: 'objects/xuanfeng-dictionary.webp', dictionaryOpen: 'objects/xuanfeng-dictionary.webp',
  earring: 'objects/moon-earring.webp', libraryKey: 'objects/library-key.webp', spear: 'objects/spear.webp',
  woodenSword: 'objects/wooden-sword.webp', brokenDawn: 'objects/broken-dawn.webp', schedule: 'objects/daily-schedule.webp', blueSeal: 'objects/seal-plushies.webp',
  parcel: 'opening-parcel.png', openingBackground: 'opening-background.webp', curioOrb: 'curio-orb.png', curioFlash: 'curio-flash.webp',
  unreadEnvelope: 'unread-envelope.png', closedNotebook: 'closed-notebook.png', dialogueTrailblazer: 'dialogue-trailblazer.png',
  dialogueMydei: 'dialogue-mydei.png', dialoguePhainon: 'dialogue-phainon.png', notebookOpen: 'notebook-open.png',
  notebookPhotoFrame: 'notebook-photo-frame.png', notebookTapeOne: 'notebook-tape-one.png', notebookTapePair: 'notebook-tape-pair.png',
  gobletIcon: 'goblet-icon.png', sunIcon: 'sun-icon.png',
  hyacinth: 'objects/yellow-purple-hyacinth.webp', honeybrew: 'objects/wine-of-phagousa.webp', chefHat: 'objects/chef-hat.webp',
  uiMap: 'ui/map-icon.png', uiBook: 'ui/book-icon.png', uiHint: 'ui/hint-icon.png', uiLanguage: 'ui/language-tile.png',
  uiMydei: 'ui/mydei-icon.png', uiPhainon: 'ui/phainon-icon.png'
};

const PLACES = {
  flowerSea: { name: '花海', area: '斯缇科西亚', scene: 'flower-sea', views: { outside: { label: '花海', scene: 'flower-sea' } }, map: [13.16, 17.03] },
  hotel: { name: '谜境大饭店', area: '哀丽秘榭', scene: 'dreamscape-hotel', views: { outside: { label: '饭店', scene: 'dreamscape-hotel' } }, map: [83.62, 11.78] },
  wheatField: { name: '麦田', area: '哀丽秘榭', scene: 'wheat-field', views: { outside: { label: '麦田', scene: 'wheat-field' } }, map: [74, 25.52] },
  square: { name: '奥赫玛广场', area: '奥赫玛', scene: 'okhema-square', views: { outside: { label: '广场', scene: 'okhema-square' } }, map: [65.26, 48.95] },
  garden: { name: '生命花园', area: '奥赫玛', scene: 'life-garden', views: { outside: { label: '花园', scene: 'life-garden' } }, map: [75.59, 88.36] },
  bathhouse: { name: '黄金裔浴池', area: '奥赫玛', scene: 'golden-descendants-bathhouse', views: { outside: { label: '浴池', scene: 'golden-descendants-bathhouse' } }, map: [60.4, 89.69] },
  market: { name: '云石集市', area: '奥赫玛', scene: 'cloudstone-market', views: { outside: { label: '集市', scene: 'cloudstone-market' } }, map: [64.72, 75.28] },
  restaurant: { name: '云石餐厅', area: '奥赫玛', scene: 'cloudstone-restaurant', views: { outside: { label: '餐厅', scene: 'cloudstone-restaurant' } }, map: [55.18, 76.15] },
  phainonHome: { name: '白厄家里', area: '奥赫玛', scene: 'phainon-home', views: { outside: { label: '家里', scene: 'phainon-home' } }, map: [43.02, 64.34] },
  bedroom: { name: '万敌寝宫', area: '奥赫玛', scene: 'mydei-bedroom', views: { outside: { label: '寝宫', scene: 'mydei-bedroom' } }, map: [54.74, 63.6] },
  arena: { name: '悬锋竞技场', area: '悬锋城', scene: 'castrum-kremnos-arena', views: { outside: { label: '竞技场', scene: 'castrum-kremnos-arena' } }, map: [28.27, 66.57] },
  winery: { name: '酒庄', area: '斯缇科西亚', scene: 'winery', views: { outside: { label: '酒庄', scene: 'winery' } }, map: [13.48, 87.52] }
};

// I use the clean overhead images for the scene views.
const SCENE_ASSETS = {
  'flower-sea': 'flower-sea.webp', 'dreamscape-hotel': 'dreamscape-hotel.webp',
  'wheat-field': 'wheat-field.webp', 'okhema-square': 'okhema-square.png',
  'life-garden': 'life-garden.webp', 'golden-descendants-bathhouse': 'golden-descendants-bathhouse.png',
  'cloudstone-market': 'cloudstone-market.webp', 'cloudstone-restaurant': 'cloudstone-restaurant.webp',
  'phainon-home': 'phainon-home.webp', 'mydei-bedroom': 'mydei-bedroom.webp',
  'castrum-kremnos-arena': 'castrum-kremnos-arena.png', winery: 'winery.webp'
};

// I place invisible click areas over the furniture and scene regions.
const SCENE_ZONES = {
  bedroom: [
    { id:'wardrobe', name:N('衣柜','Wardrobe'), x:40,y:23,w:17,h:9, note:N('衣柜里收拾得整整齐齐，连衣架都朝着同一个方向。','Everything in the wardrobe is neatly arranged, even the hangers face the same way.') },
    { id:'bed', name:N('床','Bed'), x:79,y:26,w:19,h:17, note:N('这是万敌的床，摸上去很柔软。','This is Mydei’s bed. The blanket feels soft to the touch.') },
    { id:'bedside', name:N('床头柜','Bedside table'), x:86,y:37,w:10,h:12, note:N('床头柜上还留着一点甜甜的气味。','A faint sweet smell lingers on the bedside table.') },
    { id:'windowsill', name:N('窗台','Windowsill'), x:67,y:10,w:25,h:9, objects:['cup'], note:N('窗台边留着一只血晶杯。','A Blood Crystal Cup rests by the windowsill.') },
    { id:'decorations', name:N('装饰品','Decorations'), x:42,y:48,w:17,h:12, note:N('两件小摆设挨在一起，像是特意配成一对的。','Two small decorations sit together as if they were chosen as a pair.') },
    { id:'chair', name:N('椅子','Chair'), x:73,y:54,w:12,h:10, note:N('椅背上有一道浅浅的磨痕。','There is a faint scuff on the back of the chair.') },
    { id:'desk', name:N('桌子','Table'), x:73,y:59,w:27,h:13, objects:['earring'], note:N('桌面擦得很干净，只有边角留着一点使用痕迹。','The tabletop is spotless except for a few worn edges.') },
    { id:'door', name:N('门','Door'), x:20,y:58,w:8,h:20, note:N('门把手被磨得很光滑。','The door handle has been polished smooth from use.') }
  ],
  phainonHome: [
    { id:'bed', name:N('床','Bed'), x:57,y:47,w:19,h:29, note:N('床铺得很平整，看起来像刚整理过。','The bed is neatly made, as if it was just straightened.') },
    { id:'display-cabinet', name:N('展示柜','Display cabinet'), x:31,y:31,w:32,h:17, objects:['jar'], note:N('柜子里陈列着白厄珍藏的“古董”。','The cabinet displays Phainon’s treasured “antique.”') },
    { id:'desk', name:N('书桌与抽屉','Desk and drawers'), x:58,y:73,w:30,h:16, objects:['libraryKey'], note:N('抽屉分门别类，里面大概藏着不少东西。','The drawers are carefully sorted and probably hold a few treasures.') },
    { id:'storage', name:N('收纳柜','Storage cabinet'), x:69,y:70,w:25,h:12, objects:['brokenDawn'], note:N('柜门有一道旧划痕，像是被什么锋利的东西擦过。','An old scratch runs across the cabinet door, as if something sharp brushed it.') },
    { id:'wall-display', name:N('靠墙摆放处','Wall display'), x:88,y:57,w:12,h:23, objects:['dawn'], note:N('墙边留出了刚好够放下一把大剑的位置。','There is just enough room here for a greatsword.') },
    { id:'schedule', name:N('墙上的作息表','Daily schedule'), x:91,y:44,w:10,h:22, objects:['schedule'], note:N('作息表写得密密麻麻，泡澡时间被圈了好几次。','The schedule is packed, and bath time has been circled more than once.') }
  ],
  hotel: [
    { id:'kitchen-counter', name:N('厨房膳台','Kitchen counter'), x:80,y:56,w:17,h:38, objects:['milk','salad'], note:N('膳台刚收拾过，闻起来像新鲜蔬菜。','The counter has just been cleaned and smells faintly of fresh vegetables.') },
    { id:'chef-hat', name:N('荣誉展示柜','Chef’s display case'), x:51,y:19,w:20,h:12, objects:['chefHat'], note:N('展示柜里陈列着饭店主厨的帽子，玻璃擦得一尘不染。','The hotel’s head chef hat sits in the display case, behind spotless glass.') },
    { id:'tables-upper', name:N('客用餐桌','Guest tables'), x:55,y:34,w:48,h:19, note:N('桌面摆得整齐，等着下一位客人入座。','The tables are set neatly for the next guests.') },
    { id:'tables-mid', name:N('客用餐桌','Guest tables'), x:20,y:57,w:20,h:19, note:N('桌面摆得整齐，等着下一位客人入座。','The tables are set neatly for the next guests.') },
    { id:'tables-lower', name:N('客用餐桌','Guest tables'), x:15,y:78,w:19,h:18, note:N('桌面摆得整齐，等着下一位客人入座。','The tables are set neatly for the next guests.') },
    { id:'serving-counter', name:N('传菜台','Serving counter'), x:89,y:39,w:13,h:10, note:N('传菜台上没有一道菜能停留超过几秒。','No dish stays on the serving counter for more than a few seconds.') },
    { id:'service-desk', name:N('点餐与服务台','Order and service desk'), x:16,y:94,w:22,h:9, note:N('铃铛轻轻一碰，就能让整间厨房都听见。','A light tap on the bell carries through the whole kitchen.') },
    { id:'entrance-rug', name:N('入口地毯','Entrance rug'), x:8,y:55,w:14,h:27, note:N('地毯边缘被踩得微微卷起。','The edge of the rug has curled up from all the foot traffic.') }
  ],
  market: [
    { id:'dictionary-stall', name:N('字典摊位','Dictionary stall'), x:44,y:34,w:23,h:18, objects:['dictionary'], note:N('摊位上最显眼的就是那本悬锋字典。','The Kremnoan dictionary is the most eye-catching thing at this stall.') },
    { id:'cat-stall', name:N('猫咪摊位','Cat stall'), x:43,y:58,w:19,h:17, companions:['baimi','dimi'], note:N('摊位下面传来两声轻轻的喵叫。','Two soft meows come from beneath the stall.') },
    { id:'other-booths', name:N('其他摊位','Other booths'), x:67,y:54,w:22,h:34, note:N('每个摊位都摆着不一样的小玩意。','Every booth has a different assortment of little things.') },
    { id:'main-way', name:N('集市主通道','Main aisle'), x:55,y:71,w:34,h:25, note:N('来往的人群把这条路踩得格外热闹。','The steady stream of visitors keeps this aisle lively.') },
    { id:'canopy', name:N('入口遮棚','Entrance canopy'), x:84,y:20,w:18,h:44, note:N('遮棚下比外面凉快一些。','It is a little cooler under the canopy.') },
    { id:'side-stall', name:N('侧边摊位','Side booth'), x:11,y:64,w:12,h:31, note:N('这个角落的摊位摆得很紧凑。','The booths in this corner are packed close together.') }
  ],
  square: [
    { id:'fountain', name:N('中央喷泉','Central fountain'), x:50,y:51,w:25,h:29, note:N('喷泉的水声盖过了广场上的交谈声。','The fountain’s water drowns out the conversations around the plaza.') },
    { id:'north-bench', name:N('北侧长椅','North bench'), x:50,y:35,w:18,h:8, note:N('长椅晒着太阳，坐起来暖暖的。','The bench is sun-warmed and pleasantly cozy.') },
    { id:'south-bench', name:N('南侧长椅','South bench'), x:50,y:77,w:18,h:8, note:N('有人在长椅边留下了一片花瓣。','Someone left a flower petal beside the bench.') },
    { id:'west-bench', name:N('西侧长椅','West bench'), x:30,y:55,w:10,h:22, note:N('长椅靠近喷泉，能听见水花落下的声音。','From this bench, you can hear the fountain splashing.') },
    { id:'east-bench', name:N('东侧长椅','East bench'), x:70,y:55,w:10,h:22, note:N('长椅靠近喷泉，能听见水花落下的声音。','From this bench, you can hear the fountain splashing.') },
    { id:'north-flowerbeds', name:N('花坛','Flowerbeds'), x:50,y:23,w:27,h:12, note:N('花坛里的花开得正好。','The flowers in the beds are in full bloom.') },
    { id:'south-flowerbeds', name:N('花坛','Flowerbeds'), x:50,y:78,w:27,h:12, note:N('花坛里的花开得正好。','The flowers in the beds are in full bloom.') }
  ],
  garden: [
    { id:'sunny-lawn', name:N('日照草坪','Sunny lawn'), x:50,y:50,w:63,h:48, companions:['bigye','honey'], note:N('比格椰和蜜果羹正趴在草坪上晒太阳。','Coco and Honey Stew are lounging in the sun.') },
    { id:'feeding-place', name:N('投喂处','Feeding spot'), x:75,y:64,w:21,h:17, objects:['cookie'], note:N('这里是给奇美拉准备零食的地方。','This is where snacks are left for the Chimeras.') },
    { id:'flowerbed-upper-left', name:N('花圃','Flowerbed'), x:29,y:36,w:25,h:19, note:N('花圃里种着几种不同的花。','Several kinds of flowers grow in this bed.') },
    { id:'flowerbed-upper-right', name:N('花圃','Flowerbed'), x:77,y:35,w:25,h:19, note:N('一阵风吹过，花朵轻轻晃了晃。','A breeze passes and the flowers sway gently.') },
    { id:'flowerbed-lower-left', name:N('花圃','Flowerbed'), x:31,y:76,w:27,h:20, note:N('这片花圃的颜色比其他地方更柔和。','The colors in this flowerbed are softer than the rest.') },
    { id:'path', name:N('弯曲步道','Curving path'), x:56,y:72,w:44,h:14, note:N('小路弯弯绕绕，散步时很容易忘记时间。','The winding path makes it easy to lose track of time.') }
  ],
  bathhouse: [
    { id:'double-bath', name:N('双人浴池','Double bath'), x:50,y:55,w:76,h:53, objects:['blueSeal'], note:N('浴池里的水温刚好，边上还留着两只海豹玩偶。','The bath is just the right temperature, with two seal plushies nearby.') },
    { id:'left-cabinet', name:N('更衣柜','Changing cabinet'), x:10,y:54,w:12,h:29, note:N('柜门上贴着一张写了名字的小纸条。','A small name label is stuck to the cabinet door.') },
    { id:'right-cabinet', name:N('更衣柜','Changing cabinet'), x:88,y:54,w:12,h:29, note:N('这个柜子里整齐地叠着浴巾。','Bath towels are neatly folded inside this cabinet.') },
    { id:'pool-seats-north', name:N('池边休息座','Poolside seats'), x:50,y:19,w:60,h:18, note:N('休息座上放着一条叠好的毛巾。','A neatly folded towel rests on the poolside seat.') },
    { id:'pool-seats-south', name:N('池边休息座','Poolside seats'), x:50,y:86,w:60,h:18, note:N('南侧的休息座晒着暖融融的阳光。','The south-side seats are warmed by the sun.') }
  ],
  arena: [
    { id:'arena-floor', name:N('竞技场地面','Arena floor'), x:50,y:55,w:68,h:49, objects:['crystal'], note:N('地面上还留着几道战斗留下的痕迹。','A few marks from past battles remain on the floor.') },
    { id:'spear-wall', name:N('靠墙置放处','Weapon rack'), x:91,y:53,w:12,h:38, objects:['spear'], note:N('长矛靠着墙，像是随时会被拿起。','A spear leans against the wall, ready to be picked up.') },
    { id:'stands', name:N('看台座位','Spectator seats'), x:50,y:14,w:56,h:9, note:N('看台正对着场地中央，是个看比赛的好位置。','The seats face the center of the arena, a good view for a match.') },
    { id:'track', name:N('环形跑道','Running track'), x:51,y:31,w:68,h:14, note:N('跑道沿着场地绕了一整圈。','The track runs all the way around the arena.') }
  ],
  restaurant: [
    { id:'tables', name:N('餐桌与椅子','Dining tables and chairs'), x:45,y:60,w:60,h:42, note:N('餐桌上还留着一点甜品的香气。','A hint of dessert still lingers around the tables.') },
    { id:'meal-counter', name:N('备餐长台','Prep counter'), x:52,y:26,w:61,h:14, note:N('长台上摆着刚准备好的餐具。','Freshly prepared tableware lines the counter.') },
    { id:'dessert-display', name:N('甜点展示台','Dessert display'), x:87,y:56,w:18,h:17, objects:['honeyCake'], note:N('玻璃柜里展示着今天的招牌甜点。','The glass case displays today’s signature dessert.') },
    { id:'cashier', name:N('收银与取餐台','Cashier and pickup counter'), x:89,y:23,w:17,h:18, note:N('取餐台边贴着一张手写的今日推荐。','A handwritten daily special is posted beside the pickup counter.') }
  ],
  wheatField: [
    { id:'crop-rows', name:N('麦田种植区','Crop rows'), x:48,y:48,w:67,h:35, note:N('麦穗随风起伏，像金色的波浪。','The wheat sways in the wind like golden waves.') },
    { id:'field-edge', name:N('田埂边的小木剑','Wooden sword by the field'), x:84,y:30,w:12,h:15, objects:['woodenSword'], note:N('田埂边的小木剑沾了些泥土。','The little wooden sword by the field has a bit of soil on it.') },
    { id:'apple-tree', name:N('苹果堆','Apple pile'), x:89,y:83,w:13,h:14, objects:['apples'], note:N('苹果堆里有几个还带着叶子。','A few apples in the pile still have leaves attached.') }
  ],
  flowerSea: [
    { id:'hyacinth-bed', name:N('风信子花田','Hyacinth bed'), x:28,y:37,w:25,h:20, objects:['hyacinth'], note:N('黄紫色的风信子在花田里格外显眼。','Yellow-and-purple hyacinths stand out among the flowers.') },
    { id:'lily-garden', name:N('百合花圃','Lily garden'), x:58,y:39,w:28,h:21, note:N('这里的百合开得安静又整齐。','The lilies here bloom in quiet, orderly rows.') },
    { id:'other-flowers', name:N('其他花圃','Other flowerbeds'), x:37,y:68,w:31,h:24, note:N('花海里还有许多不知名的小花。','Many tiny, unnamed flowers grow throughout the field.') }
  ],
  winery: [
    { id:'barrels', name:N('发酵桶','Fermentation barrels'), x:51,y:33,w:56,h:40, note:N('木桶里传来细微的咕嘟声。','A faint bubbling sound comes from the wooden barrels.') },
    { id:'rack', name:N('橡木橱架','Oak rack'), x:18,y:65,w:15,h:38, note:N('橱架上整齐地摆着几只空杯。','A few empty glasses are lined up on the rack.') },
    { id:'tasting-counter', name:N('品鉴台','Tasting counter'), x:53,y:88,w:51,h:15, note:N('这里是品尝新酿的地方。','This is where the newest batches are tasted.') },
    { id:'honeybrew', name:N('储藏架与备酒台','Storage and serving shelf'), x:82,y:63,w:31,h:19, objects:['honeybrew'], note:N('架子上摆着法吉娜蜜酿，香气很特别。','A bottle of Wine of Phagousa rests on the shelf, with a distinctive aroma.') }
  ]
};

// I keep their positions tied to the current place, so they stay put while I explore.
const CHARACTER_LAYOUTS = {
  'mydei-room-outside': 'right', 'mydei-room': 'split', 'phainon-home': 'split',
  restaurant: 'left', market: 'split', square: 'split', garden: 'left',
  bathhouse: 'right', arena: 'split', library: 'left',
  'hotel-kitchen': 'split', 'wheat-field': 'split'
};

function sceneCharacterLayout(scene) {
  return CHARACTER_LAYOUTS[scene] || 'left';
}

const OPENING_MESSAGE = {
  title: '开拓者的留言',
  body: '有段时间没见了，二位！我拿到一个有意思的东西，你俩估计会感兴趣，拿去玩吧，一周后再还我就行！'
};

const INTRO_DIALOGUE = [
  ['phainon', '搭档，这是寄了个什么过来？'],
  ['mydei', '看描述，像是天外的奇物。'],
  ['phainon', '我们会感兴趣？听上去很有意思！'],
  ['mydei', '我不觉得在没了解这东西是什么的前提下贸然触碰，会是明智的选择……'],
  ['phainon', '你不会是不敢吧？要比比吗，迈德漠斯？'],
  ['mydei', '幼稚的激将法。']
];

const NOTEBOOK_OPENING = '加深记忆最好的方法，就是忘掉它，再重新记起。';
const NOTEBOOK_PREMAP_DIALOGUE = [
  ['phainon', '这些零散的信息，是让我们去寻宝的意思吗？'],
  ['mydei', '去看看就知道了。']
];
const IDLE_HINT = '万敌和白厄打算去笔记本里记录的地方随处走走。';
const ACTIVE_HINT = '白厄和万敌需要补全笔记本中所有缺失的内容，找回他们的记忆。';

const ITEM_DIALOGUES = {
  phainon: [['phainon', '这是我的东西，可这和它有什么关系？'], ['mydei', '这是？'], ['phainon', '万敌？你不记得了？'], ['mydei', '有点麻烦了，似乎是记忆被影响了。'], ['phainon', '可翁法罗斯现在的信号情况不允许我们主动联系开拓者。'], ['mydei', '只能先走一步看一步了。']],
  mydei: [['mydei', '这是我的东西，可我怎么觉得少了点什么……'], ['phainon', '看着这个东西，我隐隐觉得我的记忆有某段空缺。'], ['mydei', '有点棘手，听上去我们的记忆被影响了。'], ['phainon', '可翁法罗斯现在的信号情况不允许我们主动联系开拓者。'], ['mydei', '只能先走一步看一步了。']],
  shared: [['phainon', '我居然不记得这个东西和我们有什么关系……'], ['mydei', '有点棘手，听上去我们的记忆被影响了。'], ['phainon', '可翁法罗斯现在的信号情况不允许我们主动联系开拓者。'], ['mydei', '只能先走一步看一步了。']]
};

const ENDING_COPY = ['恭喜！愿你们已经收获了独一无二的新回忆！', '此笔记本将作为纪念品保留。', '放心～不会再有任何奇怪的附加效果了～'];
const TRAILBLAZER_FOLLOWUP = ['啊啊啊啊！抱歉啊二位！我才发现我寄错快递了！', '我把我考试复习用的奇物寄给你们了！', '完'];

const OBJECTS = [
  { id: 'earring', name: '月亮形状的耳饰', asset: ASSETS.earring, location: 'bedroom', position: [73, 59], owner: 'mydei', pickOwner: 'phainon' },
  { id: 'cup', name: '血晶杯', asset: ASSETS.cup, location: 'bedroom', position: [43, 53], owner: 'mydei', pickOwner: 'phainon' },
  { id: 'honeyCake', name: '黄金蜜饼', asset: ASSETS.cake, location: 'restaurant', position: [55, 54], owner: 'shared', mode: 'order-dine', actionLabel: '点餐' },
  { id: 'crystal', name: '血晶', asset: ASSETS.crystal, location: 'arena', position: [40, 67], owner: 'mydei' },
  { id: 'milk', name: '羊奶罐', asset: ASSETS.milk, location: 'hotel', position: [72, 56], owner: 'mydei' },
  { id: 'ring', name: '印戒', asset: ASSETS.ring, location: 'square', position: [55, 59], owner: 'mydei', startInBag: true, anchored: true },
  { id: 'dictionary', name: '悬锋字典', asset: ASSETS.dictionaryOpen, location: 'market', position: [68, 57], owner: 'mydei', mode: 'purchase', actionLabel: '购买' },
  { id: 'libraryKey', name: '歌尔巴尼帕尔图书馆的钥匙', asset: ASSETS.libraryKey, location: 'phainonHome', position: [66, 64], owner: 'phainon', memoryLocation: 'phainonHome' },
  { id: 'spear', name: '长矛', asset: ASSETS.spear, location: 'arena', position: [77, 47], owner: 'mydei' },
  { id: 'salad', name: '沙拉', asset: ASSETS.salad, location: 'hotel', position: [38, 57], owner: 'phainon', mode: 'eat', actionLabel: '吃一口' },
  { id: 'woodenSword', name: '小木剑', asset: ASSETS.woodenSword, location: 'wheatField', position: [84, 30], owner: 'phainon', memoryLocation: 'arena' },
  { id: 'jar', name: '黄紫色陶罐', asset: ASSETS.jar, location: 'phainonHome', position: [34, 53], owner: 'phainon' },
  { id: 'brokenDawn', name: '破损的侵晨', asset: ASSETS.brokenDawn, location: 'phainonHome', position: [69, 70], owner: 'phainon' },
  { id: 'dawn', name: '侵晨', asset: ASSETS.sword, location: 'phainonHome', position: [88, 57], owner: 'phainon', memoryLocation: 'arena' },
  { id: 'schedule', name: '每日作息表', asset: ASSETS.schedule, location: 'phainonHome', position: [91, 44], owner: 'phainon', mode: 'view', actionLabel: '查看' },
  { id: 'cookie', name: '奇美拉饼干', asset: ASSETS.cookie, location: 'garden', position: [38, 71], owner: 'shared', mode: 'feed', actionLabel: '喂给奇美拉' },
  { id: 'blueSeal', name: '蓝色海豹和黄色海豹', asset: ASSETS.blueSeal, location: 'bathhouse', position: [50, 65], owner: 'shared' },
  { id: 'apples', name: '哀丽秘榭的苹果', asset: ASSETS.apples, location: 'wheatField', position: [69, 65], owner: 'shared' },
  { id: 'hyacinth', name: '黄紫色风信子', asset: ASSETS.hyacinth, location: 'flowerSea', owner: 'shared' },
  { id: 'honeybrew', name: '法吉娜蜜酿', asset: ASSETS.honeybrew, location: 'winery', owner: 'mydei', mode: 'purchase', actionLabel: '购买' },
  { id: 'chefHat', name: '厨师帽', asset: ASSETS.chefHat, location: 'hotel', owner: 'phainon' }
];

const COMPANIONS = [
  { id: 'baimi', name: '小白咪', asset: ASSETS.baimi, location: 'market', position: [27, 69] },
  { id: 'dimi', name: '小敌咪', asset: ASSETS.dimi, location: 'market', position: [40, 72] },
  { id: 'honey', name: '蜜果羹', asset: ASSETS.honey, location: 'garden', position: [63, 66] },
  { id: 'bigye', name: '比格椰', asset: ASSETS.bigye, location: 'garden', position: [76, 70] }
];

const M = (id, title, location, recollection, notes, dialogue, requirements = {}) => ({ id, title, location, recollection, notes, dialogue, ...requirements });
const MEMORIES = [
  M('earring', '月亮形状的耳饰', 'bedroom', '在最初的轮回里，万敌的耳饰还不是现在这只蓝宝石耳坠，而是一个月亮形状的耳坠。与白厄相熟后，白厄送了万敌现在这只耳坠作为礼物，万敌才换下原先的耳饰。白厄拿起耳坠放在眼前比划，像是在比划重新看到万敌戴上它的样子。', [['phainon', '我希望我的目光能永远追随着你。']], [['phainon', '你当初有没有看出来我送这只耳坠的原因？'], ['mydei', '当然看出来了。'], ['phainon', '那你居然没有拒绝我？在我看来，我当时怀着这样的心情送耳饰给你，你大概会觉得冒犯吧？'], ['mydei', '我没说过么？你的眼睛很纯净，令人安心，这就是我没有拒绝的原因。']], { objectIds: ['earring'], view: 'outside' }),
  M('cup', '血晶杯', 'bedroom', '白厄曾听闻悬锋人有战前痛饮鲜血的传统，为此他专门问过万敌。万敌不语，将一杯鲜红的液体推到他面前，示意他尝尝。白厄一脸僵硬地喝下后，才发现是甜甜的石榴汁。不过万敌本人更喜欢石榴汁与羊奶的搭配，虽然这样搭配起来会让液体呈现粉红色，似乎有损他坚毅硬朗的形象。白厄拿起窗台上的血晶杯，看到里面没喝完的羊奶石榴汁。', [['phainon', '粉粉的很少女心，而且意外的很好喝！'], ['mydei', '哼，你还算有品位。']], [['mydei', '都说了少看些野史。'], ['phainon', '明明听起来非常有道理！']], { objectIds: ['cup'], view: 'outside' }),
  M('honeyCake', '黄金蜜饼', 'restaurant', '云石餐厅新推出的甜品“黄金蜜饼”深受万敌的喜爱，因此，当云石餐厅邀请他成为星推官时万敌没有拒绝。从那以后，黄金蜜饼也成了万敌最爱吃的甜品之一。', [['phainon', '那张海报也太耀眼了！'], ['mydei', '我只是觉得蜜饼很美味而已……']], [['phainon', '又打包了两份，今天忙完回去吃？']], { itemActions: ['cake-order', 'cake-dine'] }),
  M('crystal', '血晶', 'arena', '二人并肩作战的记忆数不胜数，可那漫天的血晶从天而降依旧让白厄印象深刻。', [['phainon', '将体内的血液凝结成晶体，还是会痛的吧……'], ['mydei', '别把我想得太软弱，救世主。'], ['phainon', '我知道你很坚强，可也要爱护自己的身体，就当是为了我，好么？'], ['mydei', '嗯……']], [['phainon', '怎么不是从天而降？'], ['mydei', '此城本就为我所有，岂有不走正门的道理？']], { objectIds: ['crystal'] }),
  M('milk', '羊奶罐', 'hotel', '在迷路谜境和白厄比赛厨艺期间，白厄不小心将他做的坏事说漏嘴了。他曾偷偷地往万敌的羊奶罐里加糖，导致万敌明明坚持健身，一个月后体重不减反增。', [['phainon', '其实胖了一点之后手臂捏起来的手感更好了！要是其他地方也能给我捏捏就好了。'], ['mydei', '收起你龌龊的想法，否则晚饭没你的份。']], [['mydei', '没有下次！'], ['phainon', '对不起嘛——']], { objectIds: ['milk'] }),
  M('ring', '印戒', 'square', '万敌的印戒曾落入冥海。在上一世临别前，白厄将印戒交还给他，只是只字不提这件事是否是他做的。尽管没有明说，答案二人已经心知肚明了。', [], [['mydei', '谢谢，它对我来说很重要。'], ['phainon', '你知道的，你我之间不必道谢。']], { objectIds: ['ring'] }),
  M('dictionary', '悬锋字典', 'market', '万敌总爱说悬锋字典里没有这个词，没有那个词，白厄便质疑过悬锋字典里到底有没有字。', [['mydei', '我重申一次，真正的悬锋字典不长这样。']], [['phainon', '怎么只有一页写了HKS？'], ['mydei', '买到盗版了。']], { itemActions: ['dictionary-buy'] }),
  M('libraryKey', '歌尔巴尼帕尔图书馆的钥匙', 'phainonHome', '上一世，万敌说若有来世，邀请白厄去他的图书馆看看。如今翁法罗斯一片祥和，白厄再次忐忑地提起过这份来世图书馆的约定，并将其作为他的心愿。万敌坦然地表示，他既然发出了邀请，图书馆的大门就始终为他敞开，钥匙也早就交到了白厄手中。', [['mydei', '我予以你的诺言，无论过了多少世都作数。'], ['phainon', '万敌，谢谢，一如既往。'], ['mydei', '你说过的，你我之间，不必道谢。']], [['mydei', '自信点，救世主，我既已发出邀请，就绝不会食言。']], { objectIds: ['libraryKey'], itemActions: ['library-enter'] }),
  M('spear', '长矛', 'arena', '除了近身搏斗，万敌最擅长的武器就是长矛。上一世镇守悬锋城时，因悬锋城没有万维网覆盖，万敌所有的传信都只能靠投掷绑着写了字的布条的长矛到奥赫玛来实现。', [['phainon', '这么远距离！如此精准的投掷！迈德漠斯还是太厉害了！']], [['phainon', '我知道你想和我说说话，但我一开门迎面就是一只飞来的长矛还是太吓人了！'], ['mydei', '是我没控制好力道……']], { objectIds: ['spear'] }),
  M('salad', '沙拉', 'hotel', '白厄酷爱沙拉，很难想象一个肌肉如此坚实的男人，平日里最常吃的是纯素、只有番茄和生菜的沙拉。连他担任谜境大饭店的主厨期间，推出的招牌菜都是沙拉。', [['phainon', '沙拉，沙拉，沙拉就是最好吃的食物！']], [['mydei', '你是什么食草动物么？'], ['phainon', '可是沙拉真的很好吃啊！']], { itemActions: ['salad-eat'] }),
  M('woodenSword', '小木剑', 'arena', '这是白厄小时候练剑用的第一把木剑。他从小就喜欢剑术，更是想着长大了要去崇尚武艺的悬锋城拜师学艺。命运弄人，他的理想落空，但幸好现在，万敌可以天天陪他切磋。', [], [['phainon', '再来切磋一把？'], ['mydei', '乐意奉陪。']], { objectIds: ['woodenSword'] }),
  M('jar', '黄紫色陶罐', 'phainonHome', '白厄的一大爱好就是收集古董，这个黄紫色陶罐更是他的挚爱之一。尽管因为他总是看走眼，买了不少假货回家，但他仍然乐此不疲。', [['mydei', '且不谈这陶罐的真假，这配色是认真的吗？'], ['phainon', '不好看吗！']], [['phainon', '你看！这个成色！一定是难得一见的孤品！'], ['mydei', '你认真的吗……']], { objectIds: ['jar'] }),
  M('brokenDawn', '破损的侵晨', 'phainonHome', '每一世，万敌都会把自己的弱点告诉白厄，也仅会告诉白厄一人。所以每一次，当他被那黑袍剑士从弱点处杀死时，他就明白了一切。可他没有责怪，没有怨恨，他了解白厄，他明白白厄也在痛苦着，而他会一如既往地信任他所认可的那个救世主。', [['mydei', '放下悔恨吧，新兵。']], [['phainon', '抱歉....迈德漠斯......'], ['mydei', '我说过，新兵，即使要再轮回上千亿次，我仍会将自己的弱点托付给你。我从不后悔自己的决定，也从不怀疑你予我的忠诚。']], { objectIds: ['brokenDawn'] }),
  M('dawn', '侵晨', 'arena', '侵晨是白厄最常用的武器，一把一人高的大剑。在白厄惊人的力量加持下，他单手就能拿着它横扫千军。', [], [['mydei', '要比试吗？'], ['phainon', '求之不得！']], { objectIds: ['dawn'] }),
  M('schedule', '每日作息表', 'phainonHome', '白厄的一天总是很充实，他尤其喜欢泡澡，且每天要雷打不动地拉着万敌一起去泡澡。哪怕时间已经到了晚上十一点，他也会把睡梦中的万敌拉起来去浴场。', [['phainon', '泡澡能洗去一整天的疲惫！'], ['mydei', '再打扰我睡觉你永远一个人泡吧。']], [['mydei', '说了多少次，不要这么晚了还来找我泡澡。'], ['phainon', '求求你了——']], { itemActions: ['schedule-view'] }),
  M('cookie', '奇美拉饼干', 'garden', '白厄最近迷上了奇美拉饼干，明明是给奇美拉做的小零食，在白厄尝起来却异常地美味，比万敌每天给他做的饭菜还好吃几倍。', [['phainon', '我后来才知道，是迈德漠斯故意把饭做难吃的！太过分了！'], ['mydei', '哼。']], [['mydei', '但凡你少惹我，自然能享受正常的饭菜。'], ['phainon', '我那明明是关心你！']], { itemActions: ['cookie-feed'] }),
  M('chimeras', '比格椰和蜜果羹', 'garden', '比格椰的外形和性格酷似白厄，蜜果羹的外形和性格酷似万敌。这两只小奇美拉的关系格外亲近，每天都形影不离。直到有一天，万敌看到白厄将蜜果羹举得高高的，随后一边把脸埋进蜜果羹的肚子里，一边说着蜜果羹太可爱了，真想吃掉它。万敌吓得一把将蜜果羹抱到怀里，随后毫不留情地狠狠拽了一把白厄的呆毛。', [['phainon', '哦，蜜果羹，我的蜜果羹！']], [['mydei', '不许再说这种让人误会的话。'], ['phainon', '只是开玩笑啦！']], { companionIds: ['bigye', 'honey'] }),
  M('cats', '小白咪和小敌咪', 'garden', '这是开拓者之前送来的新生物，长得酷似他俩的两只小猫，关系和比格椰还有蜜果羹一样亲近，只是不喜欢待在生命花园，经常自己出去探险，还闯了不少祸。', [['phainon', '可爱是非常可爱啦，就是不要每天乱窜和捣蛋就更好了！'], ['mydei', '它俩和某人着实很像，精力都过于旺盛。']], [['phainon', '真有活力啊！'], ['mydei', '也挺不让人省心的。']], { companionIds: ['baimi', 'dimi'] }),
  M('seals', '蓝色海豹和黄色海豹', 'bathhouse', '二人泡澡时常常把蓝色海豹和黄色海豹小玩偶放在浴池里。它们会随着水流撞到一起又弹开，长得十分可爱。它们还见证了二人的高温浴池挑战，结局是万敌完胜。', [['phainon', '我下次不会再热晕过去了！我进步了！'], ['mydei', '我拭目以待。']], [['phainon', '凶手是…迈德漠斯…….'], ['mydei', '大方认输吧，救世主。']], { objectIds: ['blueSeal'] }),
  M('apples', '哀丽秘榭的苹果', 'wheatField', '哀丽秘榭的苹果丰收后，万敌前去助力白厄直播卖货。只是二人直播着，直播着，不知是谁先开始的，比上了用头掰苹果。开了二十几个苹果仍胜负难分时，飞快滚动的直播弹幕引起了白厄的注意，二人这才重新回到正事上。', [['phainon', '下次来比比徒手劈西瓜！'], ['mydei', '比就比。']], [['phainon', '下次我可不会再让着你了！'], ['mydei', '哼。']], { objectIds: ['apples'] }),
  M('hyacinth', '黄紫色风信子', 'flowerSea', '万敌曾经连着两周败在白厄手里，白厄为此得意了许久，并委托朋友帮忙带一束黄紫色风信子。他记得这束花的花语是失败再重来。可万敌家图书馆里记载着，黄紫色风信子的花语是——甘拜下风。', [['phainon', '我怎么会记错！'], ['mydei', '多读点书吧，救世主。']], [['mydei', '我就当你是心甘情愿的认输了。'], ['phainon', '怎么这样！']], { objectIds: ['hyacinth'], objectOwners: { hyacinth: 'mydei' } }),
  M('honeybrew', '法吉娜蜜酿', 'winery', '万敌不喜饮酒，一方面是认为这样的行为对身体不好，更多的则是因为他不胜酒力。在某次白厄带着蜜酿登门拜访后，二人的醉态让他实在不想再回忆。', [['phainon', '万敌喝醉后问什么答什么！'], ['mydei', 'HKS！救世主你没完了！']], [['phainon', '下次我们少喝点！一定没问题的！'], ['mydei', '不会再有下次了。']], { itemActions: ['honeybrew-buy'] }),
  M('chefHat', '谜境大饭店主厨厨师帽', 'hotel', '二人曾轮流担任谜境大饭店的主厨，这顶厨师帽就是当初留下的。每次轮换主厨后，给对方打下手期间，总会有人不服气地一直拌嘴，但手上的活儿没慢过。围观过后厨争斗的朋友们都说，场面混乱得根本没人插得进嘴，又丝毫不影响出餐效率。', [['phainon', '其实我不介意是做主厨还是副厨啦，和万敌一起做饭一直都很有趣！']], [['mydei', '要不要再比一次？'], ['phainon', '求之不得，上次没分出胜负我可还惦记着呢～']], { objectIds: ['chefHat'] })
];

// Before I find an item, I show up to three clues on its notebook page.
// After the memory comes back, I show the item's image, name, and place.
const NOTEBOOK_CLUES = {
  earring: ['image'], cup: ['location'], honeyCake: ['name'], crystal: ['image','location'], milk: ['image','name'],
  ring: ['location','name'], dictionary: ['image'], libraryKey: ['location'], spear: ['name'], salad: ['image','location'],
  woodenSword: ['image','name'], jar: ['location','name'], brokenDawn: ['image'], dawn: ['location'], schedule: ['name'],
  cookie: ['image','location'], chimeras: ['image','name'], cats: ['location','name'], seals: ['image'], apples: ['name'],
  hyacinth: ['image','location'], honeybrew: ['image','name'], chefHat: ['location','name']
};

const ICON_LABELS = { map: '地图', book: '笔记本', mydeiBag: '万敌的背包', phainonBag: '白厄的背包', hint: '提示' };

// I keep the English copy here and use the game's English names for places and characters.
// I translate story-only props directly.
const EN = {
  places: {
    bedroom: { name: "Mydei's Chambers", area: 'Okhema', views: { outside: 'Chambers' } },
    phainonHome: { name: "Phainon's Home", area: 'Okhema', views: { outside: 'At Home' } },
    restaurant: { name: 'Marmoreal Diner', area: 'Okhema', views: { outside: 'Diner' } },
    market: { name: 'Marmoreal Market', area: 'Okhema', views: { outside: 'Market' } },
    square: { name: 'Kephale Plaza', area: 'Okhema', views: { outside: 'Plaza' } },
    garden: { name: 'Garden of Life', area: 'Okhema', views: { outside: 'Garden' } },
    bathhouse: { name: 'Marmoreal Palace', area: 'Okhema', views: { outside: 'Bathhouse' } },
    arena: { name: 'Kremnos Arena', area: 'Castrum Kremnos', views: { outside: 'Arena' } },
    hotel: { name: 'The Chrysos Maze Grand Hotel', area: 'Aedes Elysiae', views: { outside: 'Hotel' } },
    wheatField: { name: 'Wheat Field', area: 'Aedes Elysiae', views: { outside: 'Field' } },
    flowerSea: { name: 'Flower Sea', area: 'Styxia', views: { outside: 'Flower Sea' } },
    winery: { name: 'Winery', area: 'Styxia', views: { outside: 'Winery' } }
  },
  objects: {
    earring: { name: 'Moon-Shaped Earring' }, cup: { name: 'Blood Crystal Cup' }, honeyCake: { name: 'Golden Honeycake', actionLabel: 'Order' },
    crystal: { name: 'Blood Crystal' }, milk: { name: 'Goat Milk Can' }, ring: { name: 'Signet Ring' },
    dictionary: { name: 'Kremnoan Dictionary', actionLabel: 'Buy' }, libraryKey: { name: 'Key to the Gibranipar Library' }, spear: { name: 'Spear' },
    salad: { name: 'Salad', actionLabel: 'Take a Bite' }, woodenSword: { name: 'Little Wooden Sword' }, jar: { name: 'Yellow-and-Purple Jar' },
    brokenDawn: { name: 'Broken Dawnmaker' }, dawn: { name: 'Dawnmaker' }, schedule: { name: 'Daily Schedule', actionLabel: 'View' },
    cookie: { name: 'Chimera Cookie', actionLabel: 'Feed to a Chimera' }, blueSeal: { name: 'Blue and Yellow Seal Plushies' },
    apples: { name: 'Aedes Elysiae Apples' },
    hyacinth: { name: 'Yellow-and-Purple Hyacinth' }, honeybrew: { name: 'Wine of Phagousa', actionLabel: 'Buy' },
    chefHat: { name: 'Head Chef’s Hat' }
  },
  companions: { baimi: 'Snowy', dimi: 'Honey', honey: 'Honey Stew', bigye: 'Coco' },
  openingMessage: {
    title: "A Message from the Trailblazer",
    body: "It's been a while, you two! I found something interesting that I think you'll like. Take it and have some fun. Just send it back in a week!"
  },
  notebookOpening: "The best way to deepen a memory is to forget it, then remember it again.",
  endingCopy: ['Congratulations! May you have made a few memories that belong only to the two of you.', 'Keep this notebook as a keepsake.', 'Do not worry. There will be no more strange side effects~'],
  trailblazerFollowup: ['Ahhh! I am so sorry, you two! I just realized I sent the wrong package!', 'I sent you the Curio I use to study for exams!', 'The End'],
  idleHint: 'Mydei and Phainon are free to wander through the places recorded in the notebook.',
  activeHint: 'Phainon and Mydei need to fill in every blank in the notebook and recover their memories.',
  iconLabels: { map: 'Map', book: 'Notebook', mydeiBag: "Mydei's Bag", phainonBag: "Phainon's Bag", hint: 'Hint' },
  ui: {
    openPackage: 'Open parcel', viewCurio: 'View Curio', noticeTitle: 'A Message from the Trailblazer', tapContinue: 'Tap to continue',
    time: 'Time:', set: 'Set', countdown: 'Countdown:', oneWeek: 'One week', previousPage: 'Previous page', nextPage: 'Next page',
    notebookTitle: "The Spirithief's Prank", completed: 'The End', inside: 'Go inside', outside: 'Go outside', newMemory: 'View new memory',
    gameTools: 'Game tools', map: 'Map', week: 'One week', objectCount: 'Objects:', memoryCount: 'Memories:', closeMap: 'Close map',
    mapAreas: 'Okhema · Castrum Kremnos · Aedes Elysiae', close: 'Close', hint: 'Hint', resetProgress: 'Reset progress',
    cancel: 'Cancel', confirmReset: 'Confirm reset', resetQuestion: 'This will erase all progress. Start over from the parcel?',
    itemCount: 'Objects', memoryCountShort: 'Memories', allValidItems: 'Select all items that can be put down', giveTo: 'Give to ',
    drop: 'Drop', bulkActions: 'Select items', release: 'Put down ', restoreLocation: 'Return to the item\'s original location to put it down.',
    chooseObject: 'Select item', needsOriginalPlace: 'Return to the original location', dineWithMydei: 'Dine in with Mydei',
    orderCake: 'Order a Golden Honeycake', phainonHold: 'Phainon carries it', mydeiHold: 'Mydei carries it', putInPhainonBag: "Put in Phainon's Bag", putInMydeiBag: "Put in Mydei's Bag",
    whoToHold: 'Who should carry it?', continueWriting: 'Continue writing', closeNotebook: 'Close notebook', enterLibrary: 'Enter the Library',
    poseEarring: 'Phainon holds up the moon earring to compare it', earringPoseCaption: 'He holds the earring up before his eyes',
    held: 'Carrying: ', companionAlready: ' is already carrying a little one.', ranHome: 'A little one ran back to the Garden of Life.',
    orderDone: 'Order placed. Let\'s dine together when Mydei is free.', chooseToEat: 'Eat a bite', feedChimera: 'Feed to a Chimera',
    view: 'View', buy: 'Buy', pickUp: 'Pick up', carry: 'Carry', honeybrewPurchased: 'Wine of Phagousa purchased.',
    noUnusualEffects: 'Don\'t worry, there won\'t be any more strange side effects~'
  },
  memories: {
    earring: {
      title: 'The Moon Earring',
      recollection: 'In the earliest cycle, Mydei wore a moon-shaped earring instead of the blue gemstone one he wears now. After he and Phainon grew close, Phainon gave him the current earring, and Mydei put the old one away. Phainon lifts the moon earring before his eyes, as if picturing Mydei wearing it again.',
      notes: [['phainon', 'I hope my gaze can follow you forever.']]
    },
    cup: {
      title: 'Pomegranate Juice and Goat Milk',
      recollection: 'Phainon had heard that the people of Kremnos drank blood before battle, so he asked Mydei about it. Mydei said nothing and pushed a cup of bright red liquid toward him. Phainon drank it stiffly, only to find that it was sweet pomegranate juice. Mydei prefers it mixed with goat milk, even if the resulting pink drink seems at odds with his tough image. When Phainon picks up the Blood Crystal Cup from the windowsill, he finds some of the pomegranate-and-goat-milk drink still inside.',
      notes: [['phainon', 'It is so pink and girly, and surprisingly good!'], ['mydei', 'Hmph. At least you have some taste.']]
    },
    honeyCake: {
      title: 'Golden Honeycake',
      recollection: 'Mydei took a liking to the new Golden Honeycake at the Marmoreal Diner. When the diner invited him to promote it, he accepted. Since then, it has become one of his favorite desserts.',
      notes: [['phainon', 'That poster is dazzling!'], ['mydei', 'I only said the honey cake was delicious...']]
    },
    crystal: {
      title: 'A Rain of Blood Crystals',
      recollection: 'Phainon has countless memories of fighting side by side with Mydei, but the rain of blood crystals falling from the sky still stands out in his mind.',
      notes: [['phainon', 'It must hurt to turn your own blood into crystals...'], ['mydei', 'Do not mistake me for someone fragile, Savior.'], ['phainon', 'I know how strong you are, but you still have to take care of yourself. Do it for me, at least?'], ['mydei', 'Mm...']]
    },
    milk: {
      title: 'Sugar in the Goat Milk',
      recollection: 'While competing in the kitchen at The Chrysos Maze Grand Hotel, Phainon accidentally let it slip: He used to sneak sugar into Mydei’s goat milk. Mydei kept training, but after a month his weight had gone up instead of down.',
      notes: [['phainon', 'Your arms are even nicer to squeeze now that you have a little extra weight! I wish I could squeeze you somewhere else, too.'], ['mydei', 'Keep those thoughts to yourself, or you are not getting dinner.']]
    },
    ring: {
      title: 'The Returned Signet Ring',
      recollection: 'Mydei’s signet ring once sank into the Sea of Souls. Before they parted in the previous life, Phainon returned it to him without ever admitting whether he had been the one to find it. Neither of them needed to say the answer aloud.',
      notes: []
    },
    dictionary: {
      title: 'The Kremnoan Dictionary',
      recollection: 'Mydei is always saying that the Kremnoan dictionary has no such word, or no such other word. Phainon once wondered whether the dictionary had any words in it at all.',
      notes: [['mydei', 'I will say it again: This is not what a real Kremnoan dictionary looks like.']]
    },
    libraryKey: {
      title: 'A Promise About the Library',
      recollection: 'In a previous life, Mydei invited Phainon to visit his library if they ever had another chance. Now, with Amphoreus at peace, Phainon nervously brings up that promise again and makes it his wish. Mydei calmly tells him that once an invitation has been given, the library will always be open to him. He has already placed the key in Phainon’s hands.',
      notes: [['mydei', 'The promise I gave you will stand, no matter how many lives pass.'], ['phainon', 'Thank you, Mydei. As always.'], ['mydei', 'You said it yourself: There is no need for thanks between us.']]
    },
    spear: {
      title: 'A Spear Through the Door',
      recollection: 'Aside from close combat, Mydei’s greatest strength is the spear. In a previous life, while guarding Castrum Kremnos, he had no network coverage. To send Phainon a message, he had to throw a spear with a strip of writing tied to it all the way to Okhema.',
      notes: [['phainon', 'From that distance, with that kind of accuracy... Mydeimos really is incredible!']]
    },
    salad: {
      title: 'Phainon’s Salad',
      recollection: 'Phainon loves salad. It is hard to imagine that a man with muscles like his most often eats a plain vegan salad of only tomatoes and lettuce. Even as head chef at The Chrysos Maze Grand Hotel, he made salad the signature dish.',
      notes: [['phainon', 'Salad, salad, salad is the best food in the world!']]
    },
    woodenSword: {
      title: 'His First Wooden Sword',
      recollection: 'This was the first wooden sword Phainon used to practice as a child. He loved swordplay and dreamed of going to the martial city of Castrum Kremnos to train when he grew up. Fate had other plans. At least now, Mydei can spar with him every day.',
      notes: []
    },
    jar: {
      title: 'The Yellow-and-Purple Jar',
      recollection: 'Phainon loves collecting antiques, and this yellow-and-purple jar is one of his favorites. He often mistakes fakes for genuine pieces, but that has never stopped him from collecting.',
      notes: [['mydei', 'Even setting authenticity aside, are you serious about this color scheme?'], ['phainon', 'What? You do not like it?']]
    },
    brokenDawn: {
      title: 'The Broken Dawnmaker',
      recollection: 'In every life, Mydei tells Phainon his weakness, and only Phainon. Each time the black-robed swordmaster kills him through that weakness, Mydei understands. He never blames or resents Phainon. He knows Phainon is suffering too, and keeps trusting the Savior he chose to believe in.',
      notes: [['mydei', 'Let go of your regret, recruit.']]
    },
    dawn: {
      title: 'Dawnmaker',
      recollection: 'Dawnmaker is Phainon’s most-used weapon: a greatsword as tall as a person. With Phainon’s immense strength behind it, he can sweep through the battlefield with one hand.',
      notes: []
    },
    schedule: {
      title: 'The Daily Schedule',
      recollection: 'Phainon’s days are always full. He especially loves bathing and insists that Mydei join him every day. Even at eleven at night, he will drag Mydei out of bed and take him to the bathhouse.',
      notes: [['phainon', 'A bath washes away the whole day’s fatigue!'], ['mydei', 'Wake me up again and you can bathe alone forever.']]
    },
    cookie: {
      title: 'Chimera Cookies',
      recollection: 'Phainon has recently become obsessed with Chimera Cookies. They are meant as little treats for Chimeras, but he finds them unbelievably delicious—several times better than the meals Mydei makes for him.',
      notes: [['phainon', 'I found out later that Mydei was making the food bad on purpose! That is so unfair!'], ['mydei', 'Hmph.']]
    },
    chimeras: {
      title: 'The Two Little Chimeras',
      recollection: 'Coco looks and acts a lot like Phainon, while Honey Stew is much like Mydei. The two Chimeras are inseparable. One day, Mydei saw Phainon lift Honey Stew high, bury his face in its belly, and say it was so cute he wanted to eat it. Alarmed, Mydei pulled Honey Stew into his arms and gave Phainon’s cowlick a hard tug.',
      notes: [['phainon', 'Oh, Honey Stew, my Honey Stew!']]
    },
    cats: {
      title: 'Snowy and Honey',
      recollection: 'The Trailblazer had sent them two new little cats who look like the two of them. They are as close as Coco and Honey Stew, but they dislike staying in the Garden of Life. They often go exploring on their own and get into all sorts of trouble.',
      notes: [['phainon', 'They are adorable, but I wish they would stop running around and getting into trouble every day!'], ['mydei', 'They remind me of someone. All that energy is exhausting.']]
    },
    seals: {
      title: 'Seals in the Bath',
      recollection: 'Phainon and Mydei often leave their little blue and yellow seal toys in the bath. The current carries them together, then sends them drifting apart. They even witnessed the pair’s high-temperature bath challenge, which Mydei won by a landslide.',
      notes: [['phainon', 'I will not pass out from the heat next time! I am improving!'], ['mydei', 'I look forward to seeing it.']]
    },
    apples: {
      title: 'Apples from Aedes Elysiae',
      recollection: 'When the apples were ready for harvest in Aedes Elysiae, Mydei went to help Phainon sell them on stream. Somewhere along the way, they started competing to break apples with their heads. After more than twenty apples and no clear winner, Phainon noticed the rapidly scrolling comments, and the two finally returned to the sale.',
      notes: [['phainon', 'Next time, let us try splitting watermelons with our bare hands!'], ['mydei', 'You are on.']]
    },
    hyacinth: {
      title: 'Yellow-and-Purple Hyacinth',
      recollection: 'Mydei had lost to Phainon for two weeks in a row, and Phainon had been pleased with himself for quite a while. He asked a friend to bring him a bouquet of yellow-and-purple hyacinths. He remembered their flower language as “fail, then try again.” But Mydei’s home library says the flower language of yellow-and-purple hyacinths is “I concede defeat.”',
      notes: [['phainon', 'How could I have remembered it wrong!'], ['mydei', 'Read a few more books, Savior.']]
    },
    honeybrew: {
      title: 'Wine of Phagousa',
      recollection: 'Mydei does not like drinking. Partly, he thinks it is bad for the body, but mostly, he cannot hold his liquor. After Phainon once came by with a bottle of honeybrew, the drunken state they ended up in was something Mydei would rather not remember.',
      notes: [['phainon', 'When Mydei gets drunk, he answers every question!'], ['mydei', 'HKS! Savior, are you ever going to stop?!']]
    },
    chefHat: {
      title: 'The Chrysos Maze Grand Hotel Head Chef’s Hat',
      recollection: 'They took turns serving as head chef at The Chrysos Maze Grand Hotel, and this hat was left behind from those days. Whenever one took over and the other helped, they would bicker stubbornly, but never slow their hands. Friends watching the kitchen rivalry said the scene was so chaotic no one could get a word in, yet service never slowed down.',
      notes: [['phainon', 'I really do not mind being head chef or sous-chef. Cooking with Mydei is always fun!']]
    }
  },
  lines: {
    '搭档，这是寄了个什么过来？': 'Partner, what did they send us?',
    '看描述，像是天外的奇物。': 'From the description, it sounds like a Curio from beyond the stars.',
    '我们会感兴趣？听上去很有意思！': 'Something we might like? Sounds interesting!',
    '我不觉得在没了解这东西是什么的前提下贸然触碰，会是明智的选择……': 'Touching it before we know what it is hardly seems wise...',
    '你不会是不敢吧？要比比吗，迈德漠斯？': 'You are not scared, are you? Want to make a bet, Mydeimos?',
    '幼稚的激将法。': 'A childish provocation.',
    '这些零散的信息，是让我们去寻宝的意思吗？': 'Are these scattered clues telling us to go on a treasure hunt?',
    '去看看就知道了。': 'We will find out when we look.',
    '这是我的东西，可这和它有什么关系？': 'This belongs to me, but what does it have to do with this?',
    '这是？': 'This is...?', '万敌？你不记得了？': 'Mydei? You do not remember?',
    '有点麻烦了，似乎是记忆被影响了。': 'This is troublesome. It seems our memories have been affected.',
    '可翁法罗斯现在的信号情况不允许我们主动联系开拓者。': 'But the signal across Amphoreus is too weak for us to contact the Trailblazer ourselves.',
    '只能先走一步看一步了。': 'We will have to take things as they come.',
    '这是我的东西，可我怎么觉得少了点什么……': 'This belongs to me, but why does it feel like something is missing...?',
    '看着这个东西，我隐隐觉得我的记忆有某段空缺。': 'Looking at this, I can feel a gap in my memories.',
    '有点棘手，听上去我们的记忆被影响了。': 'This is troubling. It seems our memories have been affected.',
    '我居然不记得这个东西和我们有什么关系……': 'I cannot believe I do not remember what this has to do with us...',
    '你当初有没有看出来我送这只耳坠的原因？': 'Did you figure out why I gave you that earring back then?',
    '当然看出来了。': 'Of course I did.',
    '那你居然没有拒绝我？在我看来，我当时怀着这样的心情送耳饰给你，你大概会觉得冒犯吧？': 'And you still did not turn me down? I thought you might find it presumptuous of me to give you an earring with those feelings behind it.',
    '我没说过么？你的眼睛很纯净，令人安心，这就是我没有拒绝的原因。': 'Have I never told you? Your eyes are so clear, so reassuring. That is why I accepted.',
    '都说了少看些野史。': 'I told you to stop reading so many dubious histories.',
    '明明听起来非常有道理！': 'But it sounded so convincing!',
    '又打包了两份，今天忙完回去吃？': 'I got two more to go. Shall we have them when we are done today?',
    '怎么不是从天而降？': 'Why would they not fall from the sky?',
    '此城本就为我所有，岂有不走正门的道理？': 'This city is mine. Why would I not enter through the front gate?',
    '你的皮肤也不差，为什么总盯着我的看。': 'Your skin is not bad either. Why are you always staring at mine?',
    '我就当是你在夸奖我了！': 'I will take that as a compliment!',
    '得寸进尺。': 'Do not push your luck.',
    '是陪伴我很久的武器兼伙伴。': 'It has been a weapon and a companion for a long time.',
    '我就不是伙伴了吗！': 'And I am not your companion?',
    '没有下次！': 'Do not do it again!', '对不起嘛——': 'I am sorry—',
    '谢谢，它对我来说很重要。': 'Thank you. It means a lot to me.',
    '万敌，这朵风信子送给你。': 'Mydei, I picked this hyacinth for you.',
    '我会好好收着。': 'I will take good care of it.',
    '你喜欢这个颜色吗？': 'Do you like the color?',
    '是你挑的，我自然喜欢。': 'You picked it, so of course I like it.',
    '闻起来甜甜的，回去要不要一起尝尝？': 'It smells sweet. Shall we try it together when we get back?',
    '既然买了，自然会给你留一杯。': 'Since we bought it, I will save you a glass.',
    '这瓶法吉娜蜜酿，是我们在酒庄挑的。': 'We chose this bottle of Wine of Phagousa at the winery.',
    '我记得，回去就开它！': 'I remember. Let us open it when we get back!',
    '我以前真的每天都在厨房里忙到这么晚吗？': 'Was I really in the kitchen this late every day?',
    '你每次都说最后一道菜，结果总还有下一道。': 'You always said it was the last dish. Then there was one more.',
    '这顶帽子是我当主厨时留下的。': 'I kept this hat from my days as head chef.',
    '你做的菜，我到现在还记得。': 'I still remember the dishes you made.',
    '你知道的，你我之间不必道谢。': 'You know there is no need to thank me.',
    '怎么只有一页写了HKS？': 'Why is HKS written on only one page?', '买到盗版了。': 'You bought a counterfeit.',
    '我予以你的诺言，无论过了多少世都作数。': 'The promise I gave you will stand, no matter how many lives pass.',
    '万敌，谢谢，一如既往。': 'Thank you, Mydei. As always.',
    '你说过的，你我之间，不必道谢。': 'You said it yourself: There is no need for thanks between us.',
    '自信点，救世主，我既已发出邀请，就绝不会食言。': 'Have some confidence, Savior. I gave you my word, and I will keep it.',
    '这么远距离！如此精准的投掷！迈德漠斯还是太厉害了！': 'From that distance, with that kind of accuracy... Mydeimos really is incredible!',
    '我知道你想和我说说话，但我一开门迎面就是一只飞来的长矛还是太吓人了！': 'I know you wanted to talk, but opening the door to a spear flying straight at me is terrifying!',
    '是我没控制好力道……': 'I misjudged the force...',
    '你是什么食草动物么？': 'Are you some kind of herbivore?', '可是沙拉真的很好吃啊！': 'But salad is really delicious!',
    '再来切磋一把？': 'One more spar?', '乐意奉陪。': 'Gladly.',
    '且不谈这陶罐的真假，这配色是认真的吗？': 'Never mind whether the jar is real. Are you serious about these colors?',
    '不好看吗！': 'You do not think it looks good?',
    '你看！这个成色！一定是难得一见的孤品！': 'Look at the finish! This has to be a one-of-a-kind antique!',
    '你认真的吗……': 'You cannot be serious...',
    '抱歉....迈德漠斯......': 'I am sorry... Mydeimos...',
    '我说过，新兵，即使要再轮回上千亿次，我仍会将自己的弱点托付给你。我从不后悔自己的决定，也从不怀疑你予我的忠诚。': 'I told you, recruit: Even if we had to repeat this cycle a trillion times, I would still entrust you with my weakness. I have never regretted that choice, and I have never doubted your loyalty to me.',
    '要比试吗？': 'Want to spar?', '求之不得！': 'I would love to!',
    '说了多少次，不要这么晚了还来找我泡澡。': 'How many times do I have to tell you not to drag me to the bath this late?',
    '求求你了——': 'Please—', '但凡你少惹我，自然能享受正常的饭菜。': 'If you would stop provoking me, you could enjoy a normal meal.',
    '我那明明是关心你！': 'I was only looking out for you!', '哼。': 'Hmph.',
    '哦，蜜果羹，我的蜜果羹！': 'Oh, Honey Stew, my Honey Stew!',
    '不许再说这种让人误会的话。': 'Do not say things that could be misunderstood.', '只是开玩笑啦！': 'I was only joking!',
    '可爱是非常可爱啦，就是不要每天乱窜和捣蛋就更好了！': 'They are adorable, but I wish they would stop sneaking around and causing trouble every day!',
    '它俩和某人着实很像，精力都过于旺盛。': 'They remind me of someone. Far too much energy.',
    '真有活力啊！': 'They have so much energy!', '也挺不让人省心的。': 'They are quite a handful, too.',
    '我下次不会再热晕过去了！我进步了！': 'I will not pass out from the heat next time! I am improving!',
    '我拭目以待。': 'I look forward to seeing it.', '凶手是…迈德漠斯…….': 'The culprit is... Mydeimos...',
    '大方认输吧，救世主。': 'Just admit defeat, Savior.', '下次来比比徒手劈西瓜！': 'Next time, let us try splitting watermelons with our bare hands!',
    '比就比。': 'You are on.', '下次我可不会再让着你了！': 'I will not go easy on you next time!',
    '我希望我的目光能永远追随着你。': 'I hope my gaze can follow you forever.',
    '我就当你是心甘情愿的认输了。': 'I will take it that you conceded willingly, then.',
    '怎么这样！': 'How could you do that to me!',
    '下次我们少喝点！一定没问题的！': 'Next time, we will drink a little less! It will be fine!',
    '不会再有下次了。': 'There will not be a next time.',
    '要不要再比一次？': 'Shall we have another competition?',
    '求之不得，上次没分出胜负我可还惦记着呢～': 'Gladly! I have been thinking about our last match since we never settled the winner~'
  }
};
