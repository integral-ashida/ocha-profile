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
 other('passage','石の通路',222,359,'#242238',[
    go(163,'atrium','奥の扉'),light(123),
    back(57,359,'foyer','玄関へ')
 ],[[108,96,222,245],[0,172,222,245],[0,172,114,359]]);
 other('atrium','１階　広間',372,231,'#342834',[
    go(50,'supper','食堂'),light(119),go(186,'pantry','階段室'),light(253),go(320,'parlor','応接間'),
    obj('cap',162,118,10,7,'緑の帽子','cap',{flat:true}),
    obj('pew',64,178,29,11,'長椅子','pew'),notebook(310,175),
    back(186,231,'passage','石の通路へ')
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
    wall('land',193,64,22,'landscape','風景画'),light(265),go(328,'east','渡り廊下'),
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
 rooms.vest.items[0].to='spine';
 rooms.vest.items[0].name='渡り廊下';
 other('spine','２階　渡り廊下の奥',352,620,'#182136',[
    up(296,'studio'),
    {id:'wetPane',key:'wetPane',name:'渡り廊下の写真',x:120,y:269,w:59,d:0,h:91,wall:true,art:true},
    back(55,620,'vest','階段室へ')
 ],[[240,96,352,358],[0,269,352,358],[0,269,110,620]]);
 const art=(id,x,y,w,h,d,name)=>({key:id,id,x,y,w:w/2,h,d,art:true,name,wall:!d});
 // 写真室と暗室には別々の方角から入る。階段の上には扉を置かない。
 other('studio','３階　撮影室',392,324,'#32253c',[
   side(0,186,'archive','写真室'),light(86),win(145),go(248,'bridge','６つの窓の扉'),light(319),
   art('tripod',135,152,42,49,18,'写真機'),art('manual',192,152,36,27,14,'幻灯の手引き'),
   side(392,180,'arc','焼付廊下'),down(296,324,'spine')
 ],[[55,96,350,240],[0,143,392,224],[236,202,350,324]]);
 other('arc','３階　焼付廊下',305,414,'#1b2637',[
   go(64,'projection','幻灯室'),light(106),
   side(305,248,'dark','暗室'),side(0,369,'studio','撮影室','left'),
   {id:'filmRack',key:'filmRack',x:167,y:205,w:30,h:54,d:0,art:true,wall:true,name:'干した写真'}
 ],[[0,96,128,292],[0,207,305,292],[99,207,211,414],[0,328,211,414]]);
 other('archive','３階　写真室',340,242,'#263340',[
   ...[0,1,2,3].map(i=>art('plate'+i,53+78*i,81,55,48,0,'青い鳥の写真')),
   art('lensCase',170,169,54,26,14,'真鍮の箱'),
   side(340,187,'studio','撮影室へ')
 ]);
 other('dark','３階　暗室',288,218,'#41222c',[
   art('filmLine',84,74,82,37,0,'干してある写真'),art('safeLight',210,65,22,33,0,'赤いランプ'),
   art('basin',78,142,54,34,18,'現像液'),art('fixer',150,142,54,34,18,'定着液'),
   obj('shelf',250,145,23,14,'作業日誌','ledger'),
   side(0,174,'arc','焼付廊下へ')
 ]);
 other('projection','３階　幻灯室',318,265,'#272335',[
    art('screenGlass',159,87,112,65,0,'白い幕'),light(43),light(275),
    art('lantern',159,193,46,35,17,'幻灯機'),
    obj('pew',48,199,27,12,'長椅子','audience'),notebook(263,186),
    back(159,265,'arc','焼付廊下へ')
 ]);
 other('bridge','３階　連絡廊下',784,224,'#28202e',[
    ...[0,1,2,3,4].map(i=>art('signal'+i,68+i*143,72,28,34,0,'撮影灯')),
    up(727,'four'),back(59,224,'studio','撮影室へ')
 ],[[0,96,784,177],[0,151,122,224]]);
 // ４階は西窓の光が入る長廊下をコの字に折る。南側は子ども部屋。
 other('four','４階　西日の間',600,422,'#553437',[
   side(0,155,'attic','物置'),art('sunset',171,94,110,86,0,'西の窓'),light(65),
   side(600,191,'row','鏡の廊下'),side(332,349,'nursery','子ども部屋'),
   notebook(93,273),obj('chest',396,174,20,12,'木箱','tools'),
   down(59,422,'bridge')
 ],[[0,96,250,231],[120,145,600,235],[0,96,146,422],[0,302,332,391]]);
 other('attic','４階　物置',286,227,'#403038',[
   art('sunset',143,94,110,86,0,'窓'),light(43),
   art('blind',235,98,53,79,0,'鉄の鎧戸'),
   obj('chest',57,155,21,14,'古い荷箱','luggage'),
   side(286,173,'four','西日の間へ')
 ]);
 other('nursery','４階　子ども部屋',306,238,'#43313b',[
   win(51),wall('art',142,73,24,'crayon','子どもの絵'),light(192),
   obj('bed',51,156,23,45,'小さなベッド','childBed'),
   art('littleCart',158,158,42,28,16,'木の手押し車'),
   obj('books',249,123,31,15,'絵本の棚','album'),
   side(0,194,'four','西日の間へ'),side(306,190,'dispatch','荷物室')
 ]);
 // 二つの籠は同じ綱の両端にある。裏階段と荷口の位置は上下階で合わせる。
 other('dispatch','４階　荷物室',376,267,'#39232e',[
    side(0,190,'nursery','子ども部屋'),light(37),
    art('liftSign',90,83,43,43,0,'荷札'),
    art('leftUpper',167,97,58,88,0,'左の籠'),art('rightUpper',235,97,58,88,0,'右の籠'),
    art('hoist',300,89,35,55,0,'巻き上げレバー'),light(346),
    down(317,267,'sorting')
 ]);
 other('sorting','３階　荷受け場',376,238,'#242535',[
    light(41),art('brake',92,89,34,54,0,'留め金'),
    art('leftLower',167,97,58,88,0,'左の籠'),art('rightLower',235,97,58,88,0,'右の籠'),
    up(317,'dispatch'),side(376,180,'printway','額縁の廊下'),
    art('docket',82,181,49,31,14,'受取帳')
 ]);
 other('printway','３階　額縁の廊下',564,264,'#332535',[
    side(0,155,'sorting','荷受け場'),
    ...[0,1,2].map(i=>art('proof'+i,90+i*95,84,56,65,0,'引き伸ばした写真')),
    light(354),go(505,'props','小道具室')
 ],[[0,96,391,186],[295,96,391,264],[295,188,564,264],[465,96,564,264]]);
 other('props','３階　小道具室',362,257,'#382542',[
   ...[0,1,2,3].map(i=>art('cabinet'+i,58+i*82,96,63,83,0,'ガラス戸のランプ')),
   art('flashStand',181,169,32,53,14,'撮影台'),
   back(181,257,'printway','額縁の廊下へ')
 ]);
 other('row','４階　鏡の廊下',1008,226,'#362431',[
   side(0,148,'four','西日の間へ'),light(35),
   ...[112,260,408,556,704,852].flatMap((x,i)=>[art('pane'+i,x,97,102,86,0,'古い鏡'),light(x+74)]).slice(0,-1),
   obj('chest',448,129,22,14,'倒れた箱','obstacle1'),
   obj('chest',685,191,22,14,'倒れた箱','obstacle2'),
   go(949,'glass','鏡の部屋')
 ],[[0,96,1008,198]]);
 other('glass','４階　鏡の部屋',310,238,'#372a35',[
   art('lastMirror',155,97,64,85,0,'姿見'),light(75),light(235),
   obj('stool',241,192,14,10,'重い丸椅子','smallChair'),
   {id:'floorPad',key:'floorPad',x:53,y:162,h:14,w:17,d:0,flat:true,art:true,name:'真鍮の踏み板'},
   art('wayOut',270,96,48,80,0,'出口'),

   back(155,238,'row','鏡の廊下へ')
 ]);
 other('original','４階　原板室',408,302,'#2d2130',[
   art('lightCut',54,84,22,28,0,'電源'),art('originalPlate',313,95,114,78,0,'夕暮れの原板'),
   obj('book',86,202,10,8,'撮影日誌','entryLog'),light(152),
   obj('shelf',200,166,22,13,'写真棚','spareCopies'),back(203,302,'four','西日の間へ')
 ]);
 // 西の窓は浅い引き戸。原板室から戻ったときだけ、窓の前に出る。
 for(const r of Object.values(rooms))r.floor={'２':2,'３':3,'４':4}[r.name[0]]||1;
 function active(o,s){
   if(o.id==='smallChair'&&s)return !s.dusk.stool&&!s.dusk.chairSet;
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
   if(o.id==='wetPane'||o.id==='filmRack')return Math.hypot(Math.max(0,ax-o.w),p.y-o.y);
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
