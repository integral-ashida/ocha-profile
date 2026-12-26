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
    obj('book',207,155,10,7,'置き手紙','diary',{lift:23}),
    obj('stool',46,166,15,10,'腰掛け','dutySeat'),
    back(128,216,'sick','寝室へ')
 ]);
 // 庭側の渡り廊下。上端の階段を昇るまで二階のまま。
 // 三階には三つの色ガラス。どの部屋から回ってもよい。
 rooms.vest.items[0].to='spine';
 rooms.vest.items[0].name='渡り廊下';
 const art=(id,x,y,w,h,d,name)=>({key:id,id,x,y,w:w/2,h,d,art:true,name,wall:!d});
 other('spine','２階　渡り廊下の奥',352,524,'#182136',[
    up(296,'rose'),back(55,524,'vest','階段室へ')
 ],[[240,96,352,358],[0,269,352,358],[0,269,110,524]]);
 // 西回廊の吹き抜けを挟んで走る。空き缶は蹴っても道を塞がない。
 other('rose','３階　吹き抜けの回廊',792,341,'#262337',[
    light(34),art('height31',67,96,18,92,0,'柱の傷'),
    art('stars31',200,93,195,83,0,'影絵の壁'),
    {...art('can31',200,153,28,24,0,'ブリキの缶'),flat:true,wall:false},
    ...[-1,1].map(side31=>({...art('emptyTin31'+(side31<0?'L':'R'),200+side31*60,153,18,18,0,'空き缶'),side31,flat:true,wall:false})),
    art('score31',370,85,69,47,0,'黒板'),
    go(469,'basin25','子守部屋へ'),
    light(502),art('westRose',578,98,128,90,0,'ステンドグラス'),light(669),
    {...up(739,'court'),name:'木の扉',y:101,d:5,w:21},side(792,173,'time25','雨の昇降口'),
    notebook(552,246),down(620,341,'spine'),
    {...art('balcony29',287,274,98,28,0,'吹き抜けの手すり'),flat:true},
    light(316)
 ],[[0,96,792,186],[0,96,310,204],[0,135,146,341],
    [0,265,673,341],[435,96,675,341],[440,96,792,243]]);
 // 奥の寝室。出入口とスタンドと鏡台を同時に見渡せる。
 other('basin25','３階　子守部屋',303,248,'#4b3040',[
   {...win(49),track:true,wall:false}, art('tune31',58,132,54,54,19,'オルゴールの箱'),
   art('sisters31',149,85,48,61,0,'親子の絵'),
   {...art('watch25',242,98,47,84,2,'奥の寝室'),to:'watch25'},
   obj('pew',146,146,30,11,'長椅子','cushion31'),
   art('rock31',246,181,50,47,18,'木馬'),
   back(61,248,'rose','吹き抜けの回廊へ')
 ],[[0,96,303,200],[0,175,138,248]]);
 other('watch25','３階　夜の寝室',406,277,'#332840',[
   art('cloth31',53,95,65,83,0,'厚いカーテン'),
   obj('bed',52,152,23,45,'寝台','quilt31'),
   art('bed31',103,128,36,54,16,'枕もとの台'),
   art('lamp31',158,174,29,76,13,'電気スタンド'),
   art('cup31',230,110,54,77,13,'衣装戸棚'),
   art('sill31',337,120,65,102,18,'鏡台'),
   art('keys31',251,234,53,36,15,'小さなピアノ'),
   back(157,277,'basin25','子守部屋へ')
 ],[[0,96,406,215],[101,184,374,251],[101,218,211,277]
 ]);


 // 雨の日の迎え。庭へ下りる階段の脇には長靴と傘立て。
 other('time25','３階　雨の昇降口',426,302,'#312439',[
   side(0,178,'rose','吹き抜けの回廊へ'),light(101),
   art('sunLocker31',150,116,61,62,16,'靴箱'),
   art('sunDrawing31',221,83,55,40,0,'クレヨンの絵'),
   art('sunCan31',286,118,29,48,13,'傘立て'),
   obj('pew',112,208,29,11,'長椅子','sunSeat31'),
   art('sunGutter31',318,232,60,40,39,'排水溝'),
   side(426,164,'sunPorch31','迎え廊下'),
   down(283,302,'orangery27')
 ],[[77,96,330,229],[0,141,172,218],[202,128,426,201],[218,174,364,302]]);
 other('sunPorch31','３階　迎え廊下',732,264,'#142439',[
   side(0,148,'time25','雨の昇降口'),
   art('sunGate31',82,97,94,86,0,'すりガラスの戸'),
   ...[226,391,555].map((x,j)=>art('sunRain31'+j,x,96,136,84,0,'廊下の窓')),
   art('sunAwning31',672,108,81,93,9,'ひさし'),
   art('sunPrint31',659,171,36,32,9,'小さな長靴'),
 ],[[0,96,732,189],[140,131,437,243],[361,136,589,221],[515,130,732,264]]);
 // 床の雨だまりを一番下の層に描くための印。調べる対象は水たまりごとに別々。
 for(const [i,x,y] of [[0,232,142],[1,412,188],[2,554,143]]){
    rooms.sunPorch31.items.push({...art('sunPool31'+i,x,y,53,32,14,'水たまり'),flat:true});
 }

 // ４階。西は鏡が作られた日の屋敷。東は、きょうの朝。
 // 回り廊下。柵の中に、階下で光を戻した三色の窓。
 other('court','４階　子供部屋の前',458,324,'#33233a',[
    side(0,265,'cot26','子供部屋'),win(66),light(123),
    art('lockWindow',215,97,124,90,0,'子供部屋前の両開き窓'),light(304),
    art('gallery29',187,249,74,18,5,'吹き抜け'),art('paper29',94,244,21,26,11,'折り紙'),
    side(458,151,'lane26','東の廊下'),notebook(299,208),
    down(359,324,'rose')
 ],[[0,96,458,184],[0,122,114,324],[0,244,458,324],[262,129,458,324]]);
 other('cot26','４階　子供部屋',356,253,'#4c3440',[
   side(356,182,'court','窓の前へ'),art('blind26',65,93,66,76,0,'壁の窓'),
   obj('bed',65,172,25,65,'小さな寝台','cotBed'),light(124),
   art('sketch32',166,151,46,41,18,'クレヨン画'),go(275,'desk26','書斎'),
   art('rabbit26',105,205,21,28,10,'ぬいぐるみ'),obj('gram',219,117,14,13,'蓄音機','music26')
 ],[[0,96,356,214],[0,165,225,253]]);
 // 左の窓際は父の作業場。本棚の周りに切りくずが散っている。
 other('desk26','４階　父の書斎',572,296,'#2a2636',[
   back(462,296,'cot26','子供部屋へ'),
   light(34),art('blueprint26',105,82,75,62,0,'金具の図面'),win(182),
   art('case26',96,163,67,40,24,'窓金具の箱'),obj('chest',189,125,21,17,'道具箱','wood26'),
   obj('shelf',270,179,27,10,'本棚','archive26'),light(333),
   art('family26',397,76,59,56,0,'額縁'),
   art('bureau26',471,136,83,56,25,'机の引き出し'),
   obj('clock',541,112,14,12,'柱時計','fatherClock')
 ],[[314,96,572,242],[0,96,228,251],[0,168,452,232],[403,163,521,296]]);


 // 東廊下の底から北へ折れ、庭を見下ろす。来たときと同じ朝のほうへ。
 other('lane26','４階　東の廊下',639,369,'#28253a',[
    side(0,161,'court','窓の前へ'),art('glassA',78,96,74,83,0,'窓'),light(150),
    art('glassB',229,96,74,83,0,'窓'),light(300),art('glassC',377,96,74,83,0,'窓'),
    art('glassD',503,96,74,83,0,'窓'),light(589),
    side(639,308,'loft26','屋根裏へ')
 ],[[0,96,639,216],[477,186,639,369]]);
 other('loft26','４階　屋根裏',375,235,'#312932',[
    side(0,174,'lane26','東の廊下'),
    go(277,'watchRoom26','奥の扉'),light(221),
    art('ward26',81,116,59,82,15,'青い服の入った洋服だんす'),
    art('pin26',149,177,37,30,20,'裁縫箱'),art('shoe26',327,132,19,16,9,'外履き')
 ],[[0,96,375,197],[86,151,280,235]]);
 other('watchRoom26','４階　のぞき窓の部屋',380,272,'#362c48',[
    back(76,272,'loft26','屋根裏へ'),side(380,174,'porch25','風の吹く部屋へ'),art('peephole',147,98,97,85,0,'庭を見下ろす窓'),light(64),
    art('cloth32',36,149,32,25,10,'ハンカチ'),art('tape35',264,136,49,46,14,'テレビとビデオデッキ')
 ],[[0,96,380,212],[0,181,153,272]]);
 other('porch25','４階　風の吹く部屋',394,268,'#362536',[
   side(0,172,'watchRoom26','のぞき窓の部屋へ'),light(36),
   art('lastGlass',134,96,112,90,0,'大きな姿見'),light(222),go(307,'arch26','窓の廊下へ'),
   back(105,268,'dressing25','衣装部屋へ'),notebook(317,193)
 ],[[0,96,394,227],[42,174,195,268]]);
 other('dressing25','４階　衣装部屋',272,228,'#3c2844',[
   {...art('panel48',43,98,44,79,0,'壁の継ぎ目'),to:'lining48'},
   go(105,'porch25','風の吹く部屋へ'),art('walk32',165,82,66,59,0,'色鉛筆の絵'),
   art('mitten32',231,146,42,78,14,'古いコート'),obj('pew',53,195,27,12,'長椅子','pew')
 ]);
 // 衣装部屋の壁一枚を隔てた窓の裏側。廊下には通り抜けられない。
 other('lining48','４階　窓の裏',378,261,'#281c30',[
   art('reverse48',187,96,209,84,0,'横長の窓'),
   art('cord48',322,96,25,79,0,'カーテンの引き手'),back(61,261,'dressing25','衣装部屋へ')
 ],[[0,96,378,181],[0,154,131,261]]);
 // 柱の先で二度曲がり、見覚えのある玄関に足を踏み入れる。
 // 入口の間を挟み、１階の家具を X=924-x に反転させて置く。
 other('arch26','４階　窓廊下の奥',924,376,'#302233',[
   back(85,376,'porch25','姿見へ'),light(68),
   art('rail26',350,96,418,83,0,'長い窓'),
   art('echoStair31',878,121,46,90,26,'階段'),
   obj('mirror',820,109,20,11,'姿見','mirror31'),
   obj('door',748,98,21,2,'渡り廊下','lantern27',{to:'lantern27'}),
   obj('clock',683,110,14,12,'柱時計','echoClock31'),
   art('amber31',623,89,59,69,0,'窓'),
   obj('bench',826,210,31,13,'長椅子','echoBench31'),
   obj('bag',814,210,10,12,'ランドセル','bag31',{lift:16}),
   obj('hydra',624,210,13,11,'あじさい','echoFlower31')
 ],[[0,96,560,187],[0,146,153,376],[456,124,560,351],
    [456,265,795,351],[701,195,795,351],[572,96,924,242]]);

 // 冬庭は裏階段の下。ガラス張りの渡りの向こうが飼育小屋。
 // 東の扉だけが蔓に覆われている。光の当たる床を辿ると来た階段へ戻る。
 other('orangery27','２階　冬庭',733,365,'#2d3d35',[
    art('hay27',62,118,65,61,15,'牧草'),light(118),
    art('fence27',205,97,136,81,0,'板戸'),light(284),
    art('lala27',235,180,44,55,20,'アルパカ'),
    art('trough27',117,200,56,22,17,'飼い葉桶'),
    art('crate27',209,317,64,41,18,'鉢の箱'),
    art('pass29',375,274,140,94,6,'ガラスの渡り'),
    art('planter27',545,335,60,47,21,'苗床'),
    go(498,'kiln27','ガラス工房'),up(566,'time25'),light(614),
    art('shelf27',672,109,92,88,13,'園丁の本棚'),
    art('matchbox27',652,216,63,41,22,'書き物机'),notebook(491,221)
 ],[[0,96,302,233],[164,182,302,365],[164,268,611,365],[448,184,611,365],[448,96,733,247]]);

 // ランプの光が作る影。奥の戸棚には、子供部屋で使う針の残り。
 other('kiln27','２階　ガラス工房',568,304,'#29273a',[
    back(75,304,'orangery27','冬庭へ'),notebook(121,214),
    art('furnace27',69,109,81,93,11,'消えた窯'),light(137),
    art('lamp27',183,96,43,83,0,'吊りランプ'),
    art('lampB27',330,96,43,83,0,'吊りランプ'),
    art('bench27',257,201,75,52,27,'ガラス細工の作業台'),
    art('mould27',426,142,52,44,20,'小さな型'),light(401),
    art('cache28',509,114,48,54,12,'針箱')
 ],[[0,96,568,247],[0,184,170,304],[338,203,568,284]]);
 // 子供部屋へ続く渡り廊下。旧セーブの部屋 ID と机の位置はそのまま。
 const shut=rooms.court.items.find(o=>o.id==='mist66');
 Object.assign(shut,{key:'oakDoor',id:'lantern27',to:'lantern27',name:'渡り廊下',wall:false,x:66,y:98,d:3,w:20});
 other('lantern27','４階　渡り廊下',382,286,'#30263c',[
    back(307,286,'arch26','窓廊下へ'),back(66,286,'court','子供部屋の前へ'),
    light(36),win(134),light(232),art('family26',307,81,59,56,0,'額縁'),
    notebook(302,181)
 ],[[0,96,382,233],[0,168,125,286],[244,173,382,286]]);


 for(const r of Object.values(rooms))r.floor={'２':2,'３':3,'４':4}[r.name[0]]||1;
 function active(o,s){
   if(o.side31)return !!s?.dusk?.spill31&&(s.dusk.kick31||1)===o.side31;
   if(o.id==='cap'&&s)return !s.dusk?.cap;
   if(o.id==='floorKey'&&s)return !!s.dusk?.turned&&!s.dusk.key&&!s.dusk.gone;
   return true
 }
 for(const m of Object.values(rooms)){
    for(const o of m.items)o.room=m.key;
    m.solid=m.items.filter(o=>o.id!=='smallChair'&&!o.track&&!o.flat&&!o.wall&&!o.exit&&!o.lift);
 }
 function blocked(m,x,y,s){
    if(x<19||x>m.w-19||y<104||y>m.h-7)return true;
    if(m.zones&&!m.zones.some(([l,t,r,b])=>x>=l+16&&x<=r-16&&y>=t+7&&y<=b-7))return true;
    return m.solid.some(o=>Math.abs(o.x-x)<o.w+6&&y>o.y-o.d-4&&y<o.y+5)
 }
 function distance(p,o){
   const ax=Math.abs(o.x-p.x);
   if(o.id==='can31'||o.side31)return Math.hypot(Math.max(0,ax-9),Math.max(0,Math.abs(p.y-153)-7));
   if(o.id==='balcony29')return p.y<268?Infinity:Math.hypot(Math.max(0,ax-105),Math.abs(p.y-274));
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
     const score=o.id==='lala27'&&p.dir==='up'&&Math.abs(tx)<=13&&p.y>=o.y?-5:board&&o.id==='menuCard'?-16:seatMatch?-15+Math.abs(tx)/100:portrait?-15:front?-3:o.lift&&Math.abs(tx)<=o.w+2&&dot>=0?-2:behind?-1:d+(dot<0?11:0)+(o.wall?10:0);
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
 // 帰路でだけ共有する出口。照のひと言、地図と明かりが同じ戸を指す。
 const returnPath={
   lantern27:['court','子供部屋前','こっち　子供部屋の前につながってる'],
   court:['rose','３階へ','右の階段から　風が来てる'],
   rose:['spine','２階へ','机の右に　下りる階段があったよ'],
   spine:['vest','階段室','この廊下の先　踊り場に出るよね'],
   vest:['upper','踊り場','あの扉の先だよ　１階に下りる階段'],
   upper:['pantry','１階へ','左の階段だ'],
   pantry:['atrium','広間','この先　食堂の前だよ'],
   atrium:['passage','鏡の廊下','あの廊下を曲がったところだよね　鏡'],
   passage:['foyer','鏡の階段','あそこだ　あの階段　覚えてる'],
   foyer:['entrance','玄関の外','手　つないで帰ろ']
 };
 function wayHome(s){
    if(!s.dusk?.dawn27||s.room==='foyer'&&!s.dusk.escaped27)return null;
    const turn=returnPath[s.room];
    if(!turn)return null;
    const gate=rooms[s.room].items.find(o=>(o.to||o.id)===turn[0]);
    return gate?{gate,name:turn[1],line:turn[2]}:null
 }
 return {meet,rooms,assets,blocked,near,hit,distance,look,active,wayHome}
})();
