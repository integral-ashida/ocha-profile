'use strict';
// 部屋の寸法、家具の位置と当たり判定。座標は絵の下辺中央。１ドットは人物と同じ。
// id は調べた回数を保存する名前。見た目は同じでも別の id を指定できる。
const House=(()=>{
 const rooms={},assets={};
 for(const key of 'boards panel column runner hem tapestry red blue open empty book glass landing'.split(' '))assets[key]='house/'+key+'.png';
 const add=(key,name,w,h,rug,tone,items)=>rooms[key]={key,name,w,h,rug,tone,items};
 function obj(key,x,y,w,d,name,id=key,extra={}){
    if(!['down','out','post'].includes(key))assets[key]='house/'+key+'.png';
    return {key,id,x,y,w,d,name,...extra}
 }
 const notebook=(x,y)=>obj('notebook',x,y,22,16,'自由帳','notebook',{kind:'notebook'});
 const windowAt=(x)=>obj('window',x,89,26,0,'窓','window'+x,{wall:true});
 const door=(x,where,name)=>obj('door',x,98,21,2,name,where,{to:where});
 const back=(x,b,to,name)=>obj('out',x,b,30,0,name,'out',{to,exit:true});
 const plant=(x,y)=>obj('hydra',x,y,13,11,'あじさい','hydra'+x);
 const fern=(x,y)=>obj('fern',x,y,10,10,'鉢植え','fern'+x);
 const bench=(x,y)=>obj('bench',x,y,31,13,'長椅子','bench'+x);
 const frame=(x,key='art')=>obj(key,x,56,18,0,'額縁',key+x,{wall:true});
 // 机と自由帳は１階と通路の先だけ。２階廊下に机は置かない。
 // 同じ階段なので、左壁からの位置と通れる幅は上下階で共有する。
 const stairX=46,passage=17;
 const meet={x:143,y:207,id:'sana',name:'さな',w:8,d:9};
 add('foyer','１階　玄関ホール',352,242,null,'#604030',[
   obj('stairs',stairX,121,23,26,'２階へ','stairs',{to:'hall',stair:true}),
   obj('mirror',104,109,20,11,'姿見'),
   door(176,'playroom','居間'),
   obj('clock',241,110,14,12,'振り子時計'),
   windowAt(301),
   bench(98,210),obj('bag',110,210,10,12,'ランドセル','bag',{lift:16}),
   plant(300,210),
   obj('out',176,242,26,0,'玄関の扉','entrance',{exit:true})
 ]);
 add('hall','２階　廊下',448,198,'runner','#273842',[
   windowAt(stairX),door(104,'study','書斎'),frame(164,'blossom'),
   door(224,'guest','客室'),frame(284,'land'),door(344,'music','音楽室'),
   windowAt(398),
   obj('down',stairX,198,23,0,'１階へ','down',{exit:true,to:'foyer',stair:true})
 ]);
 add('guest','２階　客室',312,219,'blue','#243453',[
   frame(46),frame(116,'blossom'),windowAt(183),
   obj('bed',46,147,23,46,'左のベッド','bedL'),obj('lamp',81,117,10,12,'読書灯'),
   obj('bed',116,147,23,46,'右のベッド','bedR'),
   obj('book',114,148,10,7,'絵本','storyBook',{lift:16}),
   obj('wardrobe',259,111,25,14,'クローゼット'),
   plant(45,195),back(156,219,'hall','廊下へ')
 ]);
 add('study','２階　書斎',282,215,'tapestry','#364039',[
   obj('books',49,106,32,9,'はしごのある本棚','books',{hide:true}),
   obj('shelf',114,106,32,9,'本棚','shelf',{hide:true}),
   windowAt(183),
   obj('globeStand',185,141,15,14,'地球儀','globe',{hide:true}),
   obj('chest',48,188,23,14,'戸棚','chest',{hide:true}),obj('bin',88,189,6,7,'くずかご'),
   back(141,215,'hall','廊下へ')
 ]);
 add('music','２階　音楽室',306,223,'red','#662e31',[
   frame(65,'portrait'),windowAt(126),
   obj('piano',65,132,34,27,'グランドピアノ','piano',{hide:true}),
   obj('stool',65,162,15,10,'演奏用の椅子'),
   obj('gram',178,119,17,13,'蓄音機'),obj('strings',268,130,20,13,'チェロとバイオリン'),
   obj('screen',249,196,37,9,'屏風','fold',{hide:true}),
   back(153,223,'hall','廊下へ')
 ]);
 add('playroom','１階　居間',286,236,'tapestry','#574833',[
   windowAt(46),frame(103,'land'),windowAt(171),frame(235,'fruit'),
   obj('tv',103,117,32,16,'テレビ'),fern(44,119),
   obj('coffee',103,162,24,14,'ローテーブル'),
   obj('sofa',103,207,43,21,'ソファ'),obj('floorlamp',41,197,9,9,'フロアランプ'),
   obj('chest',235,120,23,14,'戸棚'),obj('radio',225,120,9,7,'ラジオ','radio',{lift:38}),
   back(177,236,'foyer','玄関ホールへ')
 ]);
 // 鏡の奥。zones は床の輪郭 [左端,奥,右端,手前]。何もない範囲は黒く、歩けない。
 function other(id,name,w,h,tone,items,zones=null){
    add(id,name,w,h,null,tone,items);Object.assign(rooms[id],{shadow:true,zones})
 }
 const go=(x,to,name,k='oakDoor')=>obj(k,x,98,20,3,name,to,{to});
 const wall=(key,x,y,w,id,name)=>obj(key,x,y,w,0,name,id,{wall:true});
 const light=x=>wall('bracket',x,69,10,'sconce'+x,'壁の燭台');
 const win=x=>wall('mist',x,94,21,'mist'+x,'磨りガラス');
 // 西・東の開口部。xは外壁、yは通過できる帯の中心。横から入ると手前の間が見える。
 const side=(x,y,to,name,side=x?'right':'left')=>({key:'side',id:to,x,y,to,name,side,w:9,d:0,flat:true,exit:false});
 const up=(x,to)=>obj('stairs',x,121,23,25,'上り階段','stairs',{to,stair:true});
 const down=(x,h,to)=>obj('down',x,h,23,0,'下り階段','down',{exit:true,to,stair:true});
 for(const k of 'cap passWall nightWall flagstone parquet littleKey'.split(' '))assets[k]='house/'+k+'.png';
 // １階。短い通路を抜けると食堂、階段室、応接間の扉を一度に見渡せる。
 other('passage','鏡の奥の廊下',222,359,'#242238',[
    go(163,'atrium','奥の扉'),light(123),
    back(57,359,'foyer','玄関へ')
 ],[[108,96,222,245],[0,172,222,245],[0,172,114,359]]);
 other('atrium','１階　広間',372,231,'#342834',[
    go(50,'supper','食堂'),light(119),go(186,'pantry','階段室'),light(253),go(320,'parlor','応接間'),
    obj('cap',162,118,10,7,'緑の帽子','cap',{flat:true}),
    obj('pew',64,178,29,11,'長椅子','pew'),notebook(310,175),
    back(186,231,'passage','鏡の奥の廊下へ')
 ]);
 other('parlor','１階　応接間',254,221,'#442738',[
    light(51),wall('portrait',126,72,19,'portrait','肖像画'),win(205),
    obj('shelf',48,119,25,12,'本棚','stories'),
    obj('sofa',127,136,36,14,'ソファ','parlorSofa'),
    obj('gram',208,150,15,13,'蓄音機','parlorGram'),
    back(128,221,'atrium','広間へ')
 ]);
 other('supper','１階　食堂',308,297,'#422132',[
    win(62),win(246),wall('plaque',154,73,23,'menuCard','献立'),
    ...[0,1,2].flatMap(i=>[
      {key:'place',seat:i,id:'seat'+i,x:77+77*i,y:208,w:23,d:48,name:'人形'},
      {key:'plate',plate:i,id:'plate'+i,x:77+77*i,y:208,w:23,d:23,name:'皿',flat:true}
    ]),
    obj('littleKey',154,253,9,8,'小さな鍵','floorKey',{flat:true}),
    back(154,297,'atrium','広間へ')
 ]);
 other('pantry','１階　階段室',160,193,'#342835',[
    up(51,'upper'),light(116),back(111,193,'atrium','広間へ')
 ]);
 // ２階。左の窓を通って右の扉へ。奥の寝室までは曲がり角も脇道もない。
 other('upper','２階　踊り場',382,217,'#222339',[
    down(51,217,'pantry'),light(44),
    wall('wardrobe',112,96,25,'veil','クローゼット'),
    {key:'curtain26',id:'curtain26',x:203,y:97,w:29,d:0,h:81,wall:true,name:'カーテン'},light(265),go(328,'east','渡り廊下'),
    back(325,217,'vest','３階へ続く扉')
 ]);
 other('vest','２階　階段室',175,208,'#372e37',[
    obj('oakDoor',87,98,20,3,'３階への扉','three'),light(137),
    back(87,208,'upper','踊り場へ')
 ]);
 other('east','２階　渡り廊下',872,211,'#16213a',[
    light(53),win(146),wall('blossom',245,63,14,'floral','押し花'),win(345),
    light(445),wall('portrait',549,72,19,'portrait','肖像画'),win(649),light(719),
    go(790,'sick','寝室'),back(63,211,'upper','踊り場へ')
 ],[[0,96,872,179],[0,163,128,211]]);
 other('sick','２階　寝室',268,233,'#362433',[
    obj('bed',54,154,23,44,'ベッド','linen'),win(54),light(126),
    obj('chest',125,123,20,11,'引き出し','drawer'),
    go(207,'duty','奥の小部屋','door'),notebook(222,184),
    back(146,233,'east','廊下へ')
 ]);
 other('duty','２階　奥の小部屋',256,216,'#362534',[
    wall('plaque',64,94,39,'uniform','黒い服'),
    light(127),win(205),
    obj('bed',206,154,23,46,'寝台','cot'),
    obj('book',207,155,10,7,'日誌','diary',{lift:23}),
    obj('stool',46,166,15,10,'腰掛け','dutySeat'),
    back(128,216,'sick','寝室へ')
 ]);
 // 庭側の渡り廊下。上端の階段を昇るまで二階のまま。
 // 三階には三つの色ガラス。どの部屋から回ってもよい。
 rooms.vest.items[0].to='orangery27';
 rooms.vest.items[0].name='冬庭';
 const art=(id,x,y,w,h,d,name)=>({key:id,id,x,y,w:w/2,h,d,art:true,name,wall:!d});
 other('spine','２階　渡り廊下の奥',352,524,'#182136',[
    go(296,'kiln27','ガラス工房'),back(55,524,'wheel27','バラの温室へ')
 ],[[240,96,352,358],[0,269,352,358],[0,269,110,524]]);
 other('rose','３階　西の大窓',416,277,'#262337',[
    light(107),art('westRose',198,98,128,90,0,'ステンドグラス'),light(289),
    go(53,'basin25','水の音がする部屋'),up(359,'court'),
    side(0,192,'toys25','星の仕立て部屋'), side(416,178,'time25','時計の部屋'),
    notebook(198,198),down(296,277,'kiln27')
 ],[[0,96,416,231],[236,184,356,277]]);
 other('basin25','３階　水盤の間',283,231,'#152944',[
    light(47),win(121),light(201),
    art('wellMoon',120,149,80,52,17,'水盤'),side(283,155,'watch25','水道管の続く廊下'),
    back(61,231,'rose','大窓へ')
 ]);
 other('watch25','３階　水道の廊下',901,211,'#20283e',[
    side(0,155,'basin25','水盤の間'),
    ...[126,306,486,666].map((x,i)=>art('moonEye'+i,x,94,72,88,0,'丸窓')),
    art('moonTap1',216,124,36,38,10,'赤いバルブ'),art('moonTap2',576,124,36,38,10,'赤いバルブ'),
    art('moonRed',764,132,54,72,15,'だるま'),go(843,'moonPump','排水室')
 ]);
 other('moonPump','３階　排水室',288,241,'#243044',[
    light(42),light(247),art('moonPanel',144,114,104,90,10,'排水管'),
    back(144,241,'watch25','廊下へ')
 ]);

 // 星の仕立て部屋。両端の織機から、中央の刺繍枠へ。
 other('toys25','３階　星の仕立て部屋',376,274,'#32223e',[
   side(376,189,'rose','大窓へ'),side(0,157,'starSilk','金糸の小部屋'),
   light(43),art('starHoop',164,99,96,88,0,'刺繍枠'),go(290,'starNeedle','銀糸の小部屋'),
   light(338),art('starBridal',79,238,41,63,19,'赤い糸の人形'),back(237,274,'starVault','衣装部屋へ')
 ],[[0,96,376,213],[43,169,131,274],[183,185,291,274]]);
 other('starSilk','３階　金糸の小部屋',240,201,'#5b3622',[
   side(240,151,'toys25','仕立て部屋へ'),light(48),light(188),art('starSilkMill',118,126,70,87,18,'金の織機')
 ]);
 other('starNeedle','３階　銀糸の小部屋',262,257,'#162d44',[
   back(202,257,'toys25','仕立て部屋へ'),light(42),light(197),art('starNeedleMill',117,126,70,87,18,'銀の織機')
 ],[[0,96,262,197],[152,171,262,257]]);
 other('starVault','３階　衣装部屋',250,228,'#35182c',[
   go(124,'toys25','仕立て部屋へ'),art('starDress1',52,121,42,61,15,'仕立てた服'),
   art('starDress2',196,121,42,61,15,'仕立てた服'),art('starBrooch',124,184,38,37,20,'星のブローチ')
 ]);

 // 影時計。奥に温室、東に鳥小屋。来た扉から引き返せる。
 other('time25','３階　影時計の間',357,234,'#3e2431',[
   go(59,'sunGarden','花の温室'),light(118),
   art('sunCase',181,117,43,86,16,'影時計'),light(238),
   art('sunCuckoo',298,86,39,63,0,'鳩時計'),
   side(0,178,'rose','大窓へ'),side(357,155,'sunBird','鳥小屋')
 ]);
 other('sunGarden','３階　花の温室',303,230,'#263a35',[
   light(44),art('sunFlower',151,97,130,89,0,'花の窓'),light(253),
   art('sunPlant',230,169,46,57,14,'鉢植えの花'),
   back(69,230,'time25','影時計の間')
 ]);
 other('sunBird','３階　鳥小屋',332,226,'#33263b',[
   light(47),art('sunWing',166,98,157,89,0,'鳥の窓'),light(280),
   art('sunBirdcage',273,176,43,59,14,'小鳥の籠'),
   side(0,155,'time25','影時計の間')
 ]);

 // ４階。西は鏡が作られた日の屋敷。東は、きょうの朝。
 other('court','４階　子供部屋の前',448,282,'#422636',[
    side(0,162,'cot26','子供部屋'),win(66),light(123),
    art('lockWindow',215,97,124,90,0,'庭に面した窓'),light(304),
    side(448,161,'lane26','東の廊下'),notebook(265,179),
    down(359,282,'rose')
 ],[[0,96,448,216],[284,189,416,282]]);
 const diary=(id,x,y)=>art(id,x,y,46,41,18,'日記');
 other('cot26','４階　子供部屋',356,253,'#4c3440',[
   side(356,182,'court','窓の前へ'),art('blind26',65,93,66,76,0,'壁の窓'),
   obj('bed',65,172,25,65,'小さな寝台','cotBed'),light(124),
   diary('summerBook',166,151),go(275,'desk26','書斎'),
   art('rabbit26',105,205,21,28,10,'ぬいぐるみ'),obj('gram',219,117,14,13,'蓄音機','music26')
 ],[[0,96,356,214],[0,165,225,253]]);
 other('desk26','４階　父の書斎',368,252,'#242533',[
   back(275,252,'cot26','子供部屋へ'),side(0,163,'bay26','工作室'),
   obj('shelf',53,106,27,10,'本棚','archive26'),light(104),art('family26',164,76,59,56,0,'額縁'),
   art('mouth26',112,194,42,34,16,'黒い本'),art('bureau26',247,136,83,56,25,'机の引き出し'),
   obj('clock',325,112,14,12,'柱時計','fatherClock')
 ]);
 other('bay26','４階　工作室',274,236,'#292e36',[
   side(274,157,'desk26','書斎へ'),light(34),art('blueprint26',116,82,75,62,0,'断面図'),
   art('case26',121,159,67,40,24,'窓金具の箱'),obj('chest',223,119,21,17,'道具箱','wood26')
 ]);
 // 東廊下の底から北へ折れ、庭を見下ろす。来たときと同じ朝のほうへ。
 other('lane26','４階　東の廊下',639,369,'#28253a',[
    side(0,161,'court','窓の前へ'),art('glassA',78,96,74,83,0,'窓'),light(150),
    art('glassB',229,96,74,83,0,'窓'),light(300),art('glassC',377,96,74,83,0,'窓'),
    art('glassD',503,96,74,83,0,'窓'),light(589),
    side(639,308,'loft26','屋根裏へ'),art('redCord',597,218,17,66,9,'赤い紐')
 ],[[0,96,639,216],[477,186,639,369]]);
 other('loft26','４階　屋根裏',375,265,'#312932',[
    side(0,174,'lane26','東の廊下'),side(375,178,'watchRoom26','のぞき窓の部屋'),
    go(277,'porch25','風の吹く方へ'),light(221),
    art('ward26',81,116,59,82,15,'青い服の入った洋服だんす'),
    art('pin26',149,177,37,30,20,'裁縫箱'),art('shoe26',327,132,38,26,15,'外履き')
 ]);
 other('watchRoom26','４階　のぞき窓の部屋',302,225,'#362c48',[
    side(0,162,'loft26','屋根裏へ'),art('peephole',147,98,97,85,0,'庭を見下ろす窓'),light(64),
    diary('lastBook',78,157),art('chalk26',234,125,41,52,14,'落書き')
 ]);
 other('porch25','４階　風の吹く部屋',394,268,'#362536',[
   back(247,268,'loft26','屋根裏へ'),light(36),
   art('lastGlass',134,96,112,90,0,'大きな姿見'),light(222),go(307,'arch26','庭へ続く廊下'),
   back(105,268,'dressing25','鏡台のある部屋へ'),notebook(317,200)
 ]);
 other('dressing25','４階　鏡台の部屋',272,228,'#3c2844',[
   go(105,'porch25','風の吹く部屋へ'),light(42),art('etching25',183,81,60,55,0,'銅版画'),
   art('handGlass',227,142,38,30,14,'手鏡'),obj('pew',53,195,27,12,'長椅子','pew')
 ]);
 other('arch26','４階　窓廊下',720,245,'#40272b',[
   back(87,245,'porch25','姿見へ'),light(35),go(646,'outside25','玄関の扉'),
   art('rail26',350,96,418,83,0,'長い窓'),light(584)
 ],[[0,96,720,187],[0,151,156,245]]);
 const exit26=rooms.arch26.items.find(o=>o.id==='outside25');delete exit26.to;exit26.threshold=true;

 // ２階の冬庭。建物の外へ出る窓はどこにもない。
 other('orangery27','２階　冬庭',362,275,'#16352e',[
    back(173,275,'vest','階段室へ'),side(0,169,'fireBook27','園丁の読書室'),
    side(362,167,'paddock27','飼育小屋'),go(185,'wheel27','バラの温室'),
    art('coldL27',69,96,94,85,0,'樹影の窓'),art('coldR27',297,96,92,85,0,'樹影の窓'),
    light(129),light(239),notebook(106,194),
    art('planter27',292,205,60,47,21,'苗床')
 ],[[0,96,362,228],[66,171,250,275]]);
 other('fireBook27','２階　園丁の読書室',277,232,'#452e30',[
    art('shelf27',72,113,92,88,13,'園丁の本棚'),light(147),
    art('press27',216,81,55,58,0,'押し花の額'),
    art('matchbox27',177,177,63,41,22,'書き物机'),
    side(277,169,'orangery27','冬庭へ')
 ]);
 other('paddock27','２階　飼育小屋',326,236,'#45352a',[
    art('hay27',62,118,65,61,15,'干し草'),light(118),
    art('fence27',205,97,136,81,0,'板戸'),light(295),
    art('lala27',201,167,55,58,21,'アルパカ'),
    art('trough27',113,210,56,22,17,'空のえさ箱'),
    side(0,167,'orangery27','冬庭へ')
 ]);
 other('wheel27','２階　バラの温室',322,245,'#392135',[
    back(164,245,'orangery27','冬庭へ'),
    art('briar27',83,113,74,86,12,'茎で編まれたハンドル'),light(143),
    go(218,'spine','奥の渡り廊下'),light(286),
    side(322,165,'tool27','剪定室へ')
 ],[[0,96,322,203],[56,161,272,245]]);
 other('tool27','２階　剪定室',246,223,'#233635',[
    side(0,165,'wheel27','バラの温室へ'),
    art('peg27',75,93,90,73,0,'園芸道具'),light(147),
    art('cut27',197,125,54,86,16,'切り花のバケツ'),
    art('crate27',158,196,84,42,21,'苗木の箱')
 ]);


 // 大窓が開くと同じ階の小劇場に出る。入口には記録帳をひとつ。
 rooms.rose.items.push({...art('pearlHall27',198,98,126,86,0,'大窓の奥'),to:'pearlHall27',w:24});
 other('pearlHall27','３階　緞帳の廊下',346,258,'#482638',[
    side(0,160,'pearlSalon27','額のある部屋'),light(102),
    art('pearlFrame27',54,81,39,52,0,'小さな額'),go(167,'pearlDesk27','絵描きの部屋'),
    light(235),art('pearlShoes27',291,84,38,63,0,'踊り靴'),
    side(346,160,'pearlBox27','オルゴールの間'),notebook(235,187),
    back(166,258,'rose','大窓へ')
 ],[[0,96,346,211],[110,180,282,258]]);
 other('pearlDesk27','３階　絵描きの部屋',303,232,'#2c3641',[
    light(36),art('pearlStill27',101,100,71,83,0,'描きかけの絵'),
    art('pearlPalette27',214,136,70,47,20,'絵描きの手控え'),light(261),
    side(0,172,'pearlSalon27','額のある部屋'),back(157,232,'pearlHall27','廊下へ')
 ]);
 other('pearlSalon27','３階　額のある部屋',320,240,'#312039',[
    go(271,'pearlDesk27','絵描きの部屋'),side(320,185,'pearlHall27','廊下へ'),
    art('pearlLady27',140,96,82,92,0,'女性の肖像画'),light(67),light(211),
    art('pearlVase27',51,176,38,55,13,'白い花')
 ],[[0,96,320,208],[57,188,217,240]]);
 other('pearlBox27','３階　オルゴールの間',317,234,'#392938',[
    side(0,159,'pearlHall27','廊下へ'),light(43),light(267),
    art('pearlKeeper27',158,141,84,106,25,'オルゴールの踊り子'),
    art('pearlScore27',259,180,49,46,17,'楽譜')
 ]);

 // ガラス工房。奥に行くほど硝子の色がなくなる。
 other('kiln27','２階　ガラス工房',568,304,'#29273a',[
    back(75,304,'spine','渡り廊下へ'),notebook(121,214),
    art('furnace27',69,109,81,93,11,'消えた窯'),light(137),
    art('lamp27',183,96,43,83,0,'吊りランプ'),
    art('lampB27',330,96,43,83,0,'吊りランプ'),
    art('bench27',257,201,75,52,27,'ガラス細工の作業台'),
    art('mould27',426,142,52,44,20,'小さな型'),light(401),
    up(513,'rose')
 ],[[0,96,568,247],[0,184,170,304],[338,203,568,284]]);
 // 窓廊下と、かつて鏡の角度を調整した場所。床の上下を見せてから帰り道を開く。
 const archGate=rooms.arch26.items.find(a=>a.id==='outside25');
 Object.assign(archGate,{id:'lantern27',to:'lantern27',name:'採光室',threshold:false});
 const shut=rooms.court.items.find(o=>o.id==='mist66');
 Object.assign(shut,{key:'oakDoor',id:'lantern27',to:'lantern27',name:'採光室',wall:false,x:66,y:98,d:3,w:20});
 other('lantern27','４階　採光室',382,286,'#30263c',[
    back(307,286,'arch26','窓廊下へ'),back(66,286,'court','子供部屋の前へ'),
    light(36),light(232),art('shutter27',151,109,132,100,12,'天窓の鎧戸'),
    art('plan27',307,98,83,75,0,'断面図'),art('scope27',152,188,81,66,27,'傾いた鏡'),
    notebook(302,181)
 ],[[0,96,382,233],[0,168,125,286],[244,173,382,286]]);


 for(const r of Object.values(rooms))r.floor={'２':2,'３':3,'４':4}[r.name[0]]||1;
 function active(o,s){
   if(o.id==='pearlHall27'&&o.room==='rose')return !!s?.dusk?.unlatched;
   if(o.id==='westRose'&&s?.dusk?.unlatched)return false;
   if(o.id==='cap'&&s)return !s.dusk?.cap;
   if(o.id==='floorKey'&&s)return !!s.dusk?.turned&&!s.dusk.key&&!s.dusk.gone;
   return true
 }
 for(const m of Object.values(rooms)){
    for(const o of m.items)o.room=m.key;
    m.solid=m.items.filter(o=>o.id!=='smallChair'&&!o.track&&!o.flat&&!o.wall&&!o.exit&&!o.lift);
 }
 function blocked(m,x,y){
    if(x<19||x>m.w-19||y<104||y>m.h-7)return true;
    if(m.zones&&!m.zones.some(([l,t,r,b])=>x>=l+16&&x<=r-16&&y>=t+7&&y<=b-7))return true;
    return m.solid.some(o=>Math.abs(o.x-x)<o.w+6&&y>o.y-o.d-4&&y<o.y+5)
 }
 function distance(p,o){
   const ax=Math.abs(o.x-p.x);
   if(o.side)return Math.hypot(Math.max(0,ax-8),Math.max(0,Math.abs(o.y-p.y)-14));
   if(o.id==='westRose'&&p.y>142)return Infinity;
   // 調べる距離の基準を、椅子は背もたれ、料理は机の手前の縁に分ける。
   if(o.seat!=null){
     if(p.y>o.y-51||ax>30)return Infinity;
     return Math.hypot(Math.max(0,ax-13),o.y-50-p.y)
   }
   if(o.plate!=null){
     if(p.y<o.y-22||ax>35)return Infinity;
     return Math.hypot(Math.max(0,ax-23),Math.max(0,p.y-o.y))
   }
   const behindDesk=o.key==='window'&&rooms[o.room].items.some(item=>item.kind==='notebook'&&item.x===o.x);
   const edge=o.art?113:o.y===56||behindDesk?139:126;
   return Math.hypot(Math.max(0,Math.abs(o.x-p.x)-o.w),o.wall?Math.max(0,p.y-edge):Math.max(0,p.y-o.y,o.y-o.d-p.y))
 }
 function near(m,p,s){
   let choice=null,best=1e3;
   for(let o of m.items){
     if(!active(o,s))continue;
     if(o.id==='outside25'&&p.y>128)continue;
     if(o.stair&&(Math.abs(p.x-o.x)>passage||!o.exit&&p.y<o.y))continue;
     let d=distance(p,o);
     if(d>23)continue;
     const tx=o.x-p.x,ty=(o.wall?99:o.y-o.d*.5)-p.y;
     const dot={up:-ty,down:ty,left:-tx,right:tx}[p.dir];
     // 同じ窓の手前に物がある場合、正面は家具、離れた位置からは窓。
     const front=o.kind==='notebook'&&Math.abs(tx)<=o.w+1&&p.y>=o.y&&d<=20;
     const behind=o.wall&&p.dir==='up'&&Math.abs(tx)<=o.w&&m.solid.some(item=>
       Math.abs(item.x-o.x)<15&&p.y>=item.y+(item.kind==='notebook'?21:11));
     const seatMatch=o.seat!=null&&(p.dir!=='up'||s.dusk?.pick!=null);
     const portrait=o.id.startsWith('art')&&o.wall&&p.dir==='up'&&Math.abs(tx)<30&&p.y<=130;
     const board=o.wall&&Math.abs(tx)<o.w+2&&p.dir==='up'&&p.y<130;
     const score=board&&o.id==='menuCard'?-16:seatMatch?-15+Math.abs(tx)/100:portrait?-15:front?-3:o.lift&&Math.abs(tx)<=o.w+2&&dot>=0?-2:behind?-1:d+(dot<0?11:0)+(o.wall?10:0);
     if(score<best){best=score;choice=o}
   }
   return choice
 }
 function hit(m,x,y,images,s){
   return m.items.filter(o=>{
     if(!active(o,s))return false;
     if(o.side)return Math.abs(x-o.x)<=25&&Math.abs(y-o.y)<=31;
     if(o.id==='safeLight'&&Math.abs(o.x-x)<=15&&y>=o.y&&y<=o.y+21)return true;
     if(o.art)return Math.abs(x-o.x)<=o.w+4&&y>=o.y-o.h-3&&y<=o.y+4;
     if(o.key==='down')return Math.abs(x-o.x)<images.landing.width/2+2&&y>=o.y-20&&y<=o.y+24;
     if(o.seat!=null)return Math.abs(o.x-x)<=16&&y>=o.y-69&&y<o.y-35;
     if(o.plate!=null)return Math.abs(o.x-x)<=24&&y>=o.y-35&&y<=o.y+3;
     if(o.id==='cap')return Math.abs(o.x-x)<14&&y>=o.y-14&&y<=o.y+6;
     if(o.id==='floorKey')return Math.abs(o.x-x)<=17&&Math.abs(o.y-6-y)<=15;
     if(o.id==='uniform')return Math.abs(x-o.x)<=41&&y>=9&&y<97;
     if(o.id==='menuCard')return Math.abs(x-o.x)<=24&&y>=24&&y<76;
     if(o.id==='curtain26')return Math.abs(x-o.x)<=33&&y>=15&&y<=100;
     if(o.id==='veil')return Math.abs(x-o.x)<=29&&y>=24&&y<100;
     const im=images[o.key],h=o.exit?32:im.height,w=o.exit?o.w:im.width/2;
     const bottom=o.y-(o.lift||0)+(o.flat?17:0);
     return Math.abs(x-o.x)<w+3&&y>bottom-h-3&&y<bottom+(o.exit?36:4)
   }).sort((a,b)=>(b.lift||0)-(a.lift||0)||b.y-a.y)[0]
 }
 function look(m,s,o){
   let v=s.examined[m.key+'/'+o.id]||0;
   if(o.key==='wardrobe'&&o.id!=='veil'&&(s.found||s.opened))return 'open';
   if(o.key==='chest'&&v%2)return 'empty';
   const d=s.dusk;
   if(!d)return o.key;
   if(o.id==='drawer'&&d.seen['sick/drawer']%2)return 'empty';
   return o.key
 }
 return {meet,rooms,assets,blocked,near,hit,distance,look,active}
})();
